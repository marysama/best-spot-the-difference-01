"use strict";
/* Twinframe Atelier — game logic.
   Two near-identical procedural pictures side by side. Click either frame
   where the twin changed: markers ring the spot on both pictures, the
   counter of differences left ticks down, combos reward fast finds,
   wrong taps cost time, and three hints per level pulse one hiding place. */
(function () {
  const TF = window.TF;
  const W = TF.PICTURE_W, H = TF.PICTURE_H;
  const $ = function (id) { return document.getElementById(id); };

  const cvL = $("cv-left"), cvR = $("cv-right");
  const ctxL = cvL.getContext("2d"), ctxR = cvR.getContext("2d");
  const offL = document.createElement("canvas"); offL.width = W; offL.height = H;
  const offR = document.createElement("canvas"); offR.width = W; offR.height = H;

  const params = new URLSearchParams(location.search);
  const SHOT_LEVELS = { "1": 13, "2": 15, "3": 16, "4": 14 };
  const shotMode = params.get("shot");
  const testMode = params.get("test") === "1";

  /* ---------- persistent progress ---------- */
  const SAVE_KEY = "twinframe-atelier-v1";
  let save = { unlocked: 1, stars: {}, best: {}, sound: true };
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) save = Object.assign(save, JSON.parse(raw));
  } catch (e) { /* private mode: play without saving */ }
  function persist() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* ignore */ }
  }
  TF.sound.setEnabled(save.sound !== false);

  /* ---------- state ---------- */
  const state = {
    level: null, levelNo: 1, playing: false, paused: false, over: false,
    found: 0, score: 0, combo: 0, bestCombo: 0, mistakes: 0,
    hints: 3, timeLeft: 0, timeTotal: 0, lastTickSecond: -1,
    hintDiff: null, hintUntil: 0,
    particles: [], flashes: [], markersBorn: {},
    crosshair: { side: "left", x: W / 2, y: H / 2, visible: false },
    lens: false, lensPos: null, startedAt: 0,
  };

  function fmtTime(sec) {
    sec = Math.max(0, Math.ceil(sec));
    return Math.floor(sec / 60) + ":" + String(sec % 60).padStart(2, "0");
  }
  function setMessage(text, cls) {
    const m = $("message");
    m.textContent = text;
    m.className = cls || "";
  }
  let toastTimer = 0;
  function toast(text) {
    const t = $("toast");
    t.textContent = text; t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 2400);
  }

  /* ---------- level lifecycle ---------- */
  function startLevel(n, opts) {
    opts = opts || {};
    state.levelNo = n;
    state.level = TF.buildLevel(n);
    state.playing = true; state.paused = false; state.over = false;
    state.found = 0; state.score = 0; state.combo = 0; state.bestCombo = 0;
    state.mistakes = 0; state.hints = 3;
    state.timeTotal = state.level.spec.seconds;
    state.timeLeft = state.timeTotal;
    state.hintDiff = null; state.particles = []; state.flashes = [];
    state.markersBorn = {}; state.lastTickSecond = -1;
    state.startedAt = performance.now();
    TF.paintPicture(offL.getContext("2d"), state.level, "original");
    TF.paintPicture(offR.getContext("2d"), state.level, "twin");
    $("level-kicker").textContent = "Level " + n + " of " + TF.TOTAL_LEVELS;
    $("level-name").textContent = state.level.spec.theme.name;
    hideOverlay();
    if (opts.prefind) {
      state.level.diffs.slice(0, opts.prefind).forEach(function (d) {
        d.found = true; state.found++; state.markersBorn[d.id] = 0;
      });
      state.score = opts.score || 0;
      state.combo = opts.combo || 0;
      if (opts.timeLeft != null) state.timeLeft = opts.timeLeft;
    }
    syncHud();
    setMessage(state.level.diffs.length + " differences are hiding in the twin. Click either frame where they changed.");
    draw(performance.now());
  }

  function remaining() { return state.level.diffs.length - state.found; }

  function syncHud() {
    $("hud-remaining").textContent = remaining();
    $("hud-total").textContent = "/ " + state.level.diffs.length;
    $("hud-time").textContent = fmtTime(state.timeLeft);
    $("hud-score").textContent = state.score.toLocaleString("en-GB");
    const comboEl = $("hud-combo");
    comboEl.innerHTML = "combo &times;" + (1 + Math.min(state.combo, 8));
    comboEl.className = "hud-sub" + (state.combo >= 2 ? " hot" : "");
    let hearts = "";
    for (let i = 0; i < 5; i++) hearts += i < 5 - state.mistakes ? "&#10084;" : '<span class="lost">&#10084;</span>';
    $("hud-hearts").innerHTML = hearts;
    $("hint-count").textContent = state.hints;
    $("btn-hint").disabled = state.hints <= 0 || state.over;
    const fill = $("time-fill");
    fill.style.width = Math.max(0, (state.timeLeft / state.timeTotal) * 100) + "%";
    fill.className = state.timeLeft <= 15 ? "low" : "";
    fill.id = "time-fill";
    const dots = $("found-dots");
    dots.innerHTML = "";
    state.level.diffs.forEach(function (d) {
      const i = document.createElement("i");
      if (d.found) i.className = "found";
      dots.appendChild(i);
    });
  }

  /* ---------- marking a difference ---------- */
  function markAt(side, x, y) {
    if (!state.playing || state.paused || state.over) return;
    TF.sound.unlock();
    let best = null, bestDist = Infinity;
    state.level.diffs.forEach(function (d) {
      if (d.found) return;
      const dx = d.x - x, dy = d.y - y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= d.r && dist < bestDist) { best = d; bestDist = dist; }
    });
    if (best) {
      best.found = true;
      state.found++;
      state.combo++;
      state.bestCombo = Math.max(state.bestCombo, state.combo);
      const gained = 100 + Math.min(state.combo - 1, 8) * 25;
      state.score += gained;
      state.markersBorn[best.id] = performance.now();
      if (state.hintDiff === best) state.hintDiff = null;
      burst(best.x, best.y);
      TF.sound.play("found", state.combo);
      setMessage(best.label + " +" + gained + " — " + remaining() + " to go.", "good");
      syncHud();
      if (remaining() === 0) winLevel();
    } else {
      state.mistakes++;
      state.combo = 0;
      state.score = Math.max(0, state.score - 25);
      state.timeLeft = Math.max(0, state.timeLeft - 3);
      state.flashes.push({ side: side, x: x, y: y, born: performance.now() });
      const frame = side === "left" ? $("frame-left") : $("frame-right");
      frame.classList.remove("shake"); void frame.offsetWidth; frame.classList.add("shake");
      TF.sound.play("wrong");
      setMessage("Nothing changed there. −3 seconds — look again, compare both frames.", "bad");
      syncHud();
      if (state.timeLeft <= 0) loseLevel();
    }
  }

  function burst(x, y) {
    const colours = ["#f2b134", "#e4572e", "#1b998b", "#f6a8c1", "#ffd98e"];
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2 + Math.random() * 0.3;
      const sp = 1.2 + Math.random() * 3.2;
      state.particles.push({
        x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.1,
        life: 1, colour: colours[i % colours.length], r: 3 + Math.random() * 4,
      });
    }
  }

  function useHint() {
    if (!state.playing || state.paused || state.over || state.hints <= 0) return;
    const open = state.level.diffs.filter(function (d) { return !d.found; });
    if (!open.length) return;
    state.hints--;
    state.score = Math.max(0, state.score - 150);
    state.hintDiff = open[Math.floor(Math.random() * open.length)];
    state.hintUntil = performance.now() + 2600;
    TF.sound.play("hint");
    setMessage("A golden pulse marks one hiding place on the original. −150 points.");
    syncHud();
  }

  function starsFor() {
    const timeFrac = state.timeLeft / state.timeTotal;
    if (state.mistakes === 0 && timeFrac > 0.35) return 3;
    if (state.mistakes <= 2 && timeFrac > 0.15) return 2;
    return 1;
  }

  function winLevel() {
    state.over = true; state.playing = false;
    const timeBonus = Math.round(state.timeLeft) * 10;
    state.score += timeBonus;
    const stars = starsFor();
    const n = state.levelNo;
    save.stars[n] = Math.max(save.stars[n] || 0, stars);
    save.best[n] = Math.max(save.best[n] || 0, state.score);
    save.unlocked = Math.max(save.unlocked, Math.min(n + 1, TF.TOTAL_LEVELS));
    persist();
    TF.sound.play("win");
    ["frame-left", "frame-right"].forEach(function (id) {
      const f = $(id); f.classList.remove("celebrate"); void f.offsetWidth; f.classList.add("celebrate");
    });
    state.level.diffs.forEach(function (d) { burst(d.x, d.y); });
    syncHud();
    const last = n >= TF.TOTAL_LEVELS;
    showOverlay(
      '<p class="ov-kicker">Level ' + n + " complete</p>" +
      "<h2>Every difference found</h2>" +
      '<div class="ov-stars">' + [1, 2, 3].map(function (i) {
        return '<span class="' + (i <= stars ? "on" : "") + '">&#9733;</span>';
      }).join("") + "</div>" +
      '<div class="ov-stats">' +
      "<div><b>" + state.score.toLocaleString("en-GB") + "</b><span>Score</span></div>" +
      "<div><b>+" + timeBonus + "</b><span>Time bonus</span></div>" +
      "<div><b>&times;" + (1 + Math.min(state.bestCombo, 8)) + "</b><span>Best combo</span></div>" +
      "<div><b>" + state.mistakes + "</b><span>Mistakes</span></div></div>" +
      '<div class="ov-buttons">' +
      '<button class="big-btn" data-act="replay">Replay</button>' +
      '<button class="big-btn" data-act="map">Level map</button>' +
      (last ? '<button class="big-btn primary" data-act="map">You finished all 60 levels</button>'
            : '<button class="big-btn primary" data-act="next">Next level &rarr;</button>') +
      "</div>"
    );
  }

  function loseLevel() {
    state.over = true; state.playing = false;
    TF.sound.play("lose");
    syncHud();
    showOverlay(
      '<p class="ov-kicker">Time up</p>' +
      "<h2>" + remaining() + " still hiding</h2>" +
      '<p class="lead">The twin keeps its secrets this time. The same picture waits for you — ' +
      "every level is seeded, so a retry paints the identical scene.</p>" +
      '<div class="ov-stats">' +
      "<div><b>" + state.found + " / " + state.level.diffs.length + "</b><span>Found</span></div>" +
      "<div><b>" + state.score.toLocaleString("en-GB") + "</b><span>Score</span></div></div>" +
      '<div class="ov-buttons">' +
      '<button class="big-btn" data-act="map">Level map</button>' +
      '<button class="big-btn primary" data-act="replay">Try again</button></div>'
    );
  }

  /* ---------- overlays ---------- */
  function showOverlay(html) {
    $("overlay-card").innerHTML = html;
    $("overlay").hidden = false;
    const first = $("overlay-card").querySelector(".big-btn.primary, .big-btn");
    if (first) first.focus();
  }
  function hideOverlay() { $("overlay").hidden = true; }

  function showTitle() {
    state.playing = false;
    const totalStars = Object.values(save.stars).reduce(function (a, b) { return a + b; }, 0);
    showOverlay(
      '<p class="ov-kicker">A spot-the-difference atelier</p>' +
      "<h2>Twinframe Atelier</h2>" +
      '<p class="lead">Two near-identical paintings, side by side. Somewhere in the twin, ' +
      "objects have vanished, appeared, changed colour, grown, shrunk, moved or switched their lights. " +
      "Find every change before the clock runs out.</p>" +
      '<div class="howto">' +
      "<div><b>1. Compare</b><p>Scan both frames. Click either picture exactly where they differ — a ring marks the spot on both.</p></div>" +
      "<div><b>2. Chain combos</b><p>Fast finds build a combo multiplier. A wrong tap costs 3 seconds and breaks the chain.</p></div>" +
      "<div><b>3. Paint 60 levels</b><p>Six worlds, up to 12 differences each, seeded so every retry is the same picture. Earn 3 stars a level.</p></div>" +
      "</div>" +
      (totalStars ? '<p class="lead" style="margin-top:14px">&#9733; ' + totalStars + " stars collected &middot; level " + save.unlocked + " unlocked</p>" : "") +
      '<div class="ov-buttons">' +
      '<button class="big-btn" data-act="map">Level map</button>' +
      '<button class="big-btn primary" data-act="play">Play level ' + Math.min(save.unlocked, TF.TOTAL_LEVELS) + "</button></div>"
    );
  }

  function showMap() {
    state.playing = false;
    let grid = "";
    for (let n = 1; n <= TF.TOTAL_LEVELS; n++) {
      const locked = n > save.unlocked;
      const stars = save.stars[n] || 0;
      grid += '<button data-level="' + n + '"' + (locked ? " disabled" : "") +
        (n === state.levelNo ? ' class="current"' : "") +
        ' title="Level ' + n + " — " + TF.levelSpec(n).theme.name + '">' + n +
        "<small>" + (locked ? "&#128274;" : "&#9733;".repeat(stars)) + "</small></button>";
    }
    showOverlay(
      '<p class="ov-kicker">Six worlds &middot; sixty paintings</p>' +
      "<h2>Level map</h2>" +
      '<p class="lead">Harbor, forest, market, koi garden, snow village, oasis — then again, harder: ' +
      "more differences, less time.</p>" +
      '<div class="level-grid">' + grid + "</div>" +
      '<div class="ov-buttons"><button class="big-btn primary" data-act="resume">Back to the picture</button></div>'
    );
  }

  function showPause() {
    showOverlay(
      '<p class="ov-kicker">Paused</p><h2>Tea break</h2>' +
      '<p class="lead">The clock is stopped and the twin is not going anywhere.</p>' +
      '<div class="ov-buttons">' +
      '<button class="big-btn" data-act="map">Level map</button>' +
      '<button class="big-btn" data-act="replay">Restart level</button>' +
      '<button class="big-btn primary" data-act="resume">Keep looking</button></div>'
    );
  }

  $("overlay-card").addEventListener("click", function (ev) {
    const lvl = ev.target.closest("[data-level]");
    if (lvl) { TF.sound.play("click"); startLevel(parseInt(lvl.dataset.level, 10)); return; }
    const btn = ev.target.closest("[data-act]");
    if (!btn) return;
    TF.sound.play("click");
    const act = btn.dataset.act;
    if (act === "play") startLevel(Math.min(save.unlocked, TF.TOTAL_LEVELS));
    else if (act === "next") startLevel(Math.min(state.levelNo + 1, TF.TOTAL_LEVELS));
    else if (act === "replay") startLevel(state.levelNo);
    else if (act === "map") showMap();
    else if (act === "resume") {
      hideOverlay();
      if (!state.over && state.level) { state.playing = true; state.paused = false; }
      else if (state.level) { /* finished level behind the map: keep it visible */ }
    }
  });

  /* ---------- rendering ---------- */
  function drawMarker(ctx, d, now) {
    const born = state.markersBorn[d.id] || 0;
    const age = born ? Math.min(1, (now - born) / 380) : 1;
    const ease = 1 - Math.pow(1 - age, 3);
    const r = Math.min(d.r * 0.78 + 10, 76) * (0.55 + 0.45 * ease) + Math.sin(now / 420 + d.id) * 1.6;
    ctx.save();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "#ffffff";
    ctx.beginPath(); ctx.arc(d.x, d.y, r + 2.5, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = "#e4572e";
    ctx.setLineDash([11, 7]);
    ctx.lineDashOffset = -now / 36;
    ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
    /* tick badge */
    const bx = d.x + r * 0.72, by = d.y - r * 0.72;
    ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2);
    ctx.fillStyle = "#1b998b"; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = "#ffffff"; ctx.stroke();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3.4; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(bx - 5.5, by + 0.5); ctx.lineTo(bx - 1.5, by + 4.5); ctx.lineTo(bx + 6, by - 4.5);
    ctx.stroke();
    ctx.restore();
  }

  function drawSide(ctx, off, side, now) {
    ctx.drawImage(off, 0, 0);
    if (!state.level) return;
    state.level.diffs.forEach(function (d) { if (d.found) drawMarker(ctx, d, now); });
    if (side === "left" && state.hintDiff && now < state.hintUntil) {
      const d = state.hintDiff;
      const pulse = 0.5 + 0.5 * Math.sin(now / 160);
      ctx.save();
      ctx.lineWidth = 5;
      ctx.strokeStyle = "rgba(242,177,52," + (0.55 + 0.45 * pulse) + ")";
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 16 + pulse * 14, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r + 16 + pulse * 14, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    state.flashes.forEach(function (f) {
      if (f.side !== side) return;
      const age = (now - f.born) / 650;
      if (age > 1) return;
      ctx.save();
      ctx.globalAlpha = 1 - age;
      ctx.strokeStyle = "#e4572e"; ctx.lineWidth = 6; ctx.lineCap = "round";
      const r = 15 + age * 8;
      ctx.beginPath();
      ctx.moveTo(f.x - r, f.y - r); ctx.lineTo(f.x + r, f.y + r);
      ctx.moveTo(f.x + r, f.y - r); ctx.lineTo(f.x - r, f.y + r);
      ctx.stroke();
      ctx.restore();
    });
    if (state.crosshair.visible && state.crosshair.side === side) {
      const c = state.crosshair;
      ctx.save();
      ctx.strokeStyle = "#22304a"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(c.x, c.y, 26, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(c.x, c.y, 26, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = "#e4572e"; ctx.lineWidth = 3; ctx.lineCap = "round";
      [[0, -38, 0, -30], [0, 30, 0, 38], [-38, 0, -30, 0], [30, 0, 38, 0]].forEach(function (p) {
        ctx.beginPath(); ctx.moveTo(c.x + p[0], c.y + p[1]); ctx.lineTo(c.x + p[2], c.y + p[3]); ctx.stroke();
      });
      ctx.restore();
    }
    /* particles live on both frames at the same spot */
    state.particles.forEach(function (p) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle = p.colour;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * p.life + 0.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });
  }

  function draw(now) {
    drawSide(ctxL, offL, "left", now);
    drawSide(ctxR, offR, "right", now);
  }

  let lastFrame = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastFrame) / 1000);
    lastFrame = now;
    if (state.playing && !state.paused && !state.over && !shotMode) {
      state.timeLeft -= dt;
      const sec = Math.ceil(state.timeLeft);
      if (sec !== state.lastTickSecond) {
        state.lastTickSecond = sec;
        if (sec <= 10 && sec > 0) TF.sound.play("tick");
        syncHud();
      }
      if (state.timeLeft <= 0) { state.timeLeft = 0; syncHud(); loseLevel(); }
    }
    state.particles = state.particles.filter(function (p) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.07; p.life -= dt * 1.5;
      return p.life > 0;
    });
    state.flashes = state.flashes.filter(function (f) { return now - f.born < 700; });
    if (state.hintDiff && now >= state.hintUntil) state.hintDiff = null;
    draw(now);
    requestAnimationFrame(loop);
  }

  /* ---------- input ---------- */
  function picturePos(ev, canvas) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (ev.clientX - rect.left) / rect.width * W,
      y: (ev.clientY - rect.top) / rect.height * H,
      rect: rect,
    };
  }
  function bindCanvas(canvas, side) {
    canvas.addEventListener("pointerdown", function (ev) {
      const p = picturePos(ev, canvas);
      state.crosshair = { side: side, x: p.x, y: p.y, visible: false };
      markAt(side, p.x, p.y);
    });
    canvas.addEventListener("pointermove", function (ev) {
      if (!state.lens) return;
      const p = picturePos(ev, canvas);
      showLens(side, p, ev);
    });
    canvas.addEventListener("pointerleave", function () {
      $("lens-left").hidden = true; $("lens-right").hidden = true;
    });
    canvas.addEventListener("focus", function () {
      state.crosshair.side = side; state.crosshair.visible = true;
    });
    canvas.addEventListener("blur", function () { state.crosshair.visible = false; });
  }
  bindCanvas(cvL, "left");
  bindCanvas(cvR, "right");

  function showLens(side, p, ev) {
    const lens = $(side === "left" ? "lens-left" : "lens-right");
    const other = $(side === "left" ? "lens-right" : "lens-left");
    other.hidden = true;
    const wrap = lens.parentElement.getBoundingClientRect();
    lens.hidden = false;
    lens.style.left = (ev.clientX - wrap.left - 75) + "px";
    lens.style.top = (ev.clientY - wrap.top - 75) + "px";
    const lctx = lens.getContext("2d");
    const zoom = 2.1, view = 220 / zoom;
    lctx.clearRect(0, 0, 220, 220);
    lctx.drawImage(side === "left" ? offL : offR,
      p.x - view / 2, p.y - view / 2, view, view, 0, 0, 220, 220);
    lctx.strokeStyle = "rgba(228,87,46,0.85)"; lctx.lineWidth = 2.4;
    lctx.beginPath(); lctx.arc(110, 110, 15, 0, Math.PI * 2); lctx.stroke();
  }

  document.addEventListener("keydown", function (ev) {
    const k = ev.key.toLowerCase();
    if (k === "h") { useHint(); return; }
    if (k === "z") { toggleLens(); return; }
    if (k === "m") { showMap(); return; }
    if (k === "s") { toggleSound(); return; }
    if (k === "r" && state.level) { startLevel(state.levelNo); return; }
    if (k === "p" || k === "escape") {
      if (state.playing && !state.paused) { state.paused = true; showPause(); }
      else if (state.paused) { state.paused = false; hideOverlay(); }
      return;
    }
    const step = ev.shiftKey ? 42 : 16;
    const c = state.crosshair;
    if (k === "arrowleft") { c.x = Math.max(8, c.x - step); c.visible = true; ev.preventDefault(); }
    else if (k === "arrowright") { c.x = Math.min(W - 8, c.x + step); c.visible = true; ev.preventDefault(); }
    else if (k === "arrowup") { c.y = Math.max(8, c.y - step); c.visible = true; ev.preventDefault(); }
    else if (k === "arrowdown") { c.y = Math.min(H - 8, c.y + step); c.visible = true; ev.preventDefault(); }
    else if (k === "tab") {
      c.side = c.side === "left" ? "right" : "left";
      c.visible = true;
      (c.side === "left" ? cvL : cvR).focus();
      ev.preventDefault();
    } else if ((k === "enter" || k === " ") && c.visible) {
      markAt(c.side, c.x, c.y);
      ev.preventDefault();
    }
  });

  function toggleLens() {
    state.lens = !state.lens;
    $("btn-zoom").classList.toggle("active", state.lens);
    if (!state.lens) { $("lens-left").hidden = true; $("lens-right").hidden = true; }
    toast(state.lens ? "Magnifier on — hover a picture to zoom in." : "Magnifier off.");
  }
  function toggleSound() {
    save.sound = !TF.sound.isEnabled();
    TF.sound.setEnabled(save.sound);
    persist();
    syncSoundBtn();
    toast(save.sound ? "Sound on." : "Sound off.");
  }
  function syncSoundBtn() {
    $("btn-sound").classList.toggle("off", !TF.sound.isEnabled());
    $("btn-sound").innerHTML = TF.sound.isEnabled() ? "&#9835; Sound" : "&#9835; Muted";
  }

  $("btn-hint").addEventListener("click", useHint);
  $("btn-zoom").addEventListener("click", toggleLens);
  $("btn-restart").addEventListener("click", function () { if (state.level) startLevel(state.levelNo); });
  $("btn-map").addEventListener("click", showMap);
  $("btn-sound").addEventListener("click", toggleSound);
  $("btn-pause").addEventListener("click", function () {
    if (state.playing && !state.paused) { state.paused = true; showPause(); }
  });

  /* ---------- self-test (?test=1) ---------- */
  function runSelfTest() {
    const failures = [];
    let totalDiffs = 0;
    for (let n = 1; n <= TF.TOTAL_LEVELS; n++) {
      const lvl = TF.buildLevel(n);
      const spec = TF.levelSpec(n);
      if (lvl.diffs.length !== spec.diffCount) failures.push("level " + n + " diffs " + lvl.diffs.length + " != " + spec.diffCount);
      totalDiffs += lvl.diffs.length;
      lvl.diffs.forEach(function (d) {
        if (d.x < 0 || d.x > W || d.y < 0 || d.y > H) failures.push("level " + n + " diff outside picture");
        if (d.r < 30) failures.push("level " + n + " diff radius too small");
      });
      /* determinism: rebuilding gives identical diff placement */
      const again = TF.buildLevel(n);
      if (JSON.stringify(again.diffs.map(function (d) { return [d.x, d.y, d.kind, d.type]; })) !==
          JSON.stringify(lvl.diffs.map(function (d) { return [d.x, d.y, d.kind, d.type]; }))) {
        failures.push("level " + n + " not deterministic");
      }
    }
    /* play a full level by clicking every diff centre */
    startLevel(3);
    const total = state.level.diffs.length;
    state.level.diffs.slice().forEach(function (d) { markAt("right", d.x, d.y); });
    if (state.found !== total) failures.push("click-through found " + state.found + "/" + total);
    if (!state.over) failures.push("level did not complete after final find");
    /* a wrong tap on a fresh level costs time */
    startLevel(1);
    const before = state.timeLeft;
    markAt("left", 6, 594);
    if (state.mistakes !== 1 || state.timeLeft > before - 2.9) failures.push("wrong tap penalty broken");
    /* hint reveals without finding */
    useHint();
    if (!state.hintDiff) failures.push("hint did not reveal");
    const report = failures.length
      ? "TEST FAIL " + failures.join("; ")
      : "TEST PASS levels=60 diffs=" + totalDiffs + " clickthrough=" + total + "/" + total + " wrongtap=ok hint=ok deterministic=ok";
    window.__TF_TEST__ = report;
    document.title = report;
    setMessage(report, failures.length ? "bad" : "good");
    return report;
  }

  /* ---------- boot ---------- */
  syncSoundBtn();
  if (testMode) {
    startLevel(1);
    runSelfTest();
  } else if (shotMode && SHOT_LEVELS[shotMode]) {
    const n = SHOT_LEVELS[shotMode];
    const spec = TF.levelSpec(n);
    startLevel(n, { prefind: 3, score: 1250 + n * 25, combo: 3, timeLeft: Math.round(spec.seconds * 0.62) });
    state.mistakes = shotMode === "2" ? 1 : 0;
    syncHud();
    setMessage("Three rings found — " + remaining() + " differences still hiding in the twin. Click either frame.");
  } else {
    startLevel(Math.min(save.unlocked, TF.TOTAL_LEVELS));
    showTitle();
  }
  requestAnimationFrame(loop);
})();
