"use strict";
/* Twinframe Atelier — procedural scenes.
   Six painted worlds. Each level seeds a fresh arrangement of stamped
   objects, then plants a set of differences into the twin picture:
   removed, added, recoloured, resized, moved, lit/unlit, pattern on/off.
   The same seed always rebuilds the identical level. */
(function (global) {
  const W = 800, H = 600;
  const TF = global.TF;

  const THEMES = [
    { id: "harbor", name: "Harbor Dawn" },
    { id: "forest", name: "Whispering Forest" },
    { id: "market", name: "Lantern Market" },
    { id: "pond", name: "Koi Garden" },
    { id: "winter", name: "Snowbound Village" },
    { id: "desert", name: "Oasis Caravan" },
  ];

  const KIND_LABEL = {
    sun: "sun", moon: "moon", cloud: "cloud", bird: "bird", star: "star",
    pine: "pine tree", roundTree: "tree", flower: "flower", mushroom: "mushroom",
    rock: "rock", house: "house", building: "building", lighthouse: "lighthouse",
    boat: "boat", buoy: "buoy", lamp: "street lamp", crate: "crate", barrel: "barrel",
    lantern: "lantern", stall: "market stall", cat: "cat", owl: "owl", deer: "deer",
    fence: "fence", lily: "lily pad", koi: "koi fish", reed: "reeds",
    dragonfly: "dragonfly", bridge: "bridge", snowman: "snowman", cactus: "cactus",
    palm: "palm tree", tent: "tent", pot: "clay pot", sign: "signpost",
    bench: "bench", pumpkin: "pumpkin", kite: "kite", balloon: "balloon",
  };

  function el(kind, x, y, s, c, extra) {
    const e = { kind: kind, x: x, y: y, s: s || 1, c: c || "#888888" };
    if (extra) Object.assign(e, extra);
    return e;
  }

  /* ---------------- backgrounds (identical on both frames) ---------------- */
  function sky(ctx, top, mid, low, horizon) {
    const g = ctx.createLinearGradient(0, 0, 0, horizon);
    g.addColorStop(0, top); g.addColorStop(0.62, mid); g.addColorStop(1, low);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, horizon);
  }
  function band(ctx, y, h, c) { ctx.fillStyle = c; ctx.fillRect(0, y, W, h); }
  function hills(ctx, rng, base, amp, c) {
    ctx.beginPath(); ctx.moveTo(0, base);
    for (let x = 0; x <= W; x += 80) {
      ctx.quadraticCurveTo(x + 40, base - amp - rng.range(0, amp), x + 80, base - rng.range(0, amp * 0.5));
    }
    ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath();
    ctx.fillStyle = c; ctx.fill();
  }
  function speckles(ctx, rng, n, y0, y1, c, rMax) {
    ctx.fillStyle = c;
    for (let i = 0; i < n; i++) {
      ctx.beginPath();
      ctx.arc(rng.range(6, W - 6), rng.range(y0, y1), rng.range(1, rMax), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  function tufts(ctx, rng, n, y0, y1, c) {
    ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.lineCap = "round";
    for (let i = 0; i < n; i++) {
      const x = rng.range(10, W - 10), y = rng.range(y0, y1), s = rng.range(0.7, 1.3);
      ctx.beginPath();
      ctx.moveTo(x, y); ctx.lineTo(x - 5 * s, y - 13 * s);
      ctx.moveTo(x, y); ctx.lineTo(x, y - 16 * s);
      ctx.moveTo(x, y); ctx.lineTo(x + 5 * s, y - 13 * s);
      ctx.stroke();
    }
  }
  function waves(ctx, rng, n, y0, y1, c) {
    ctx.strokeStyle = c; ctx.lineWidth = 3.4; ctx.lineCap = "round";
    for (let i = 0; i < n; i++) {
      const x = rng.range(20, W - 70), y = rng.range(y0, y1), w = rng.range(26, 58);
      ctx.beginPath(); ctx.arc(x, y, w / 2, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    }
  }

  const backgrounds = {
    harbor(ctx, rng) {
      sky(ctx, "#7ec8e3", "#bfe6ef", "#ffe3ae", 380);
      hills(ctx, rng, 372, 46, "#8fb8a8");
      band(ctx, 378, H - 378, "#2e7fa8");
      const g = ctx.createLinearGradient(0, 378, 0, H);
      g.addColorStop(0, "rgba(255,227,174,0.55)"); g.addColorStop(0.5, "rgba(255,227,174,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 378, W, H - 378);
      band(ctx, 372, 12, "#e8d5a8");
      waves(ctx, rng, 26, 404, 580, "rgba(255,255,255,0.55)");
      waves(ctx, rng, 14, 420, 590, "rgba(20,80,110,0.35)");
    },
    forest(ctx, rng) {
      sky(ctx, "#a8ddb5", "#d8f0c8", "#fdf3c8", 330);
      hills(ctx, rng, 340, 60, "#7fb069");
      hills(ctx, rng, 420, 44, "#5d9c59");
      band(ctx, 470, H - 470, "#4c8a4c");
      ctx.beginPath(); ctx.ellipse(400, 600, 520, 120, 0, Math.PI, Math.PI * 2);
      ctx.fillStyle = "#57a05a"; ctx.fill();
      tufts(ctx, rng, 60, 430, 592, "rgba(30,90,40,0.55)");
      speckles(ctx, rng, 40, 440, 592, "rgba(255,255,255,0.5)", 2.6);
    },
    market(ctx, rng) {
      sky(ctx, "#2b3a5e", "#4a4a7a", "#c96f4a", 400);
      speckles(ctx, rng, 70, 14, 240, "rgba(255,240,200,0.85)", 2.2);
      hills(ctx, rng, 404, 30, "#3a3a5e");
      band(ctx, 400, H - 400, "#6b5570");
      ctx.fillStyle = "rgba(255,255,255,0.10)";
      for (let r = 0; r < 4; r++) ctx.fillRect(0, 448 + r * 42, W, 5);
      speckles(ctx, rng, 50, 420, 592, "rgba(255,214,150,0.35)", 3);
    },
    pond(ctx, rng) {
      sky(ctx, "#bfe8df", "#e6f7e8", "#fff3cf", 300);
      hills(ctx, rng, 310, 52, "#8fc1a0");
      band(ctx, 300, H - 300, "#3d9db5");
      const g = ctx.createLinearGradient(0, 300, 0, H);
      g.addColorStop(0, "rgba(255,255,255,0.35)"); g.addColorStop(0.6, "rgba(255,255,255,0)");
      ctx.fillStyle = g; ctx.fillRect(0, 300, W, H - 300);
      waves(ctx, rng, 30, 330, 580, "rgba(255,255,255,0.5)");
      band(ctx, 292, 14, "#7fb069");
      tufts(ctx, rng, 26, 286, 306, "rgba(30,90,40,0.6)");
    },
    winter(ctx, rng) {
      sky(ctx, "#5a7bb5", "#93b4dd", "#f6d9c8", 360);
      speckles(ctx, rng, 90, 10, 560, "rgba(255,255,255,0.9)", 3);
      hills(ctx, rng, 380, 56, "#dbe9f6");
      hills(ctx, rng, 470, 40, "#ffffff");
      band(ctx, 520, H - 520, "#f4f9ff");
      speckles(ctx, rng, 30, 470, 592, "rgba(147,180,221,0.5)", 3.4);
    },
    desert(ctx, rng) {
      sky(ctx, "#ffb36b", "#ffd98e", "#fff0c0", 360);
      hills(ctx, rng, 380, 66, "#e8b06a");
      hills(ctx, rng, 470, 48, "#f0c078");
      band(ctx, 520, H - 520, "#f6cf8e");
      ctx.strokeStyle = "rgba(190,120,50,0.4)"; ctx.lineWidth = 3; ctx.lineCap = "round";
      for (let i = 0; i < 22; i++) {
        const x = rng.range(10, W - 90), y = rng.range(420, 588);
        ctx.beginPath(); ctx.arc(x, y, rng.range(24, 46), Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      }
    },
  };

  /* ---------------- scene generators ---------------- */
  /* Each returns stamped objects at hand-spaced anchors with seeded jitter,
     colour and variant choices. `spare` anchors stay empty in the original
     so an "added object" difference can appear there in the twin. */
  function J(rng, v, amt) { return v + rng.range(-amt, amt); }

  const generators = {
    harbor(rng, tier) {
      const els = [
        el("sun", J(rng, 110, 24), J(rng, 96, 16), 1.05, "#ffb703"),
        el("cloud", J(rng, 330, 30), J(rng, 76, 14), 1, "#ffffff"),
        el("cloud", J(rng, 590, 30), J(rng, 120, 16), 0.8, "#fdf3e0"),
        el("bird", J(rng, 470, 26), J(rng, 70, 12), 0.9, "#33506e"),
        el("bird", J(rng, 690, 22), J(rng, 66, 12), 0.7, "#33506e"),
        el("lighthouse", 700, 392, 1.02, rng.pick(["#e4572e", "#c0392b", "#1b998b"]), { lit: rng.chance(0.5) }),
        el("house", 96, 384, 0.92, rng.pick(["#fdf0d8", "#f6d8b8", "#dceef5"]), { c2: "#c96f4a", lit: rng.chance(0.6) }),
        el("house", 238, 388, 0.8, rng.pick(["#f9e2c0", "#e8f0e0"]), { c2: "#7a4a2b", lit: rng.chance(0.6), stripes: rng.chance(0.5) }),
        el("house", 366, 384, 0.88, rng.pick(["#fde8e0", "#fdf0d8"]), { c2: "#33506e", lit: rng.chance(0.6) }),
        el("boat", J(rng, 190, 22), 478, 1.05, rng.pick(["#c0392b", "#1b998b", "#33506e"]), { stripes: rng.chance(0.5) }),
        el("boat", J(rng, 540, 24), 522, 0.86, rng.pick(["#e4572e", "#7a4a8c", "#2e7fa8"]), { stripes: rng.chance(0.5), flip: true }),
        el("buoy", J(rng, 380, 20), 540, 0.95, "#e4572e", { lit: rng.chance(0.5) }),
        el("buoy", J(rng, 668, 18), 474, 0.8, "#f2b134", { lit: rng.chance(0.5) }),
        el("crate", 486, 398, 0.85, "#c98d54", { stripes: rng.chance(0.6) }),
        el("barrel", 548, 400, 0.85, "#a06a3a"),
        el("lamp", 452, 396, 0.9, "#22304a", { lit: rng.chance(0.7) }),
        el("cat", J(rng, 610, 16), 402, 0.85, rng.pick(["#5a4a42", "#e8a04c", "#8a8f98"]), { stripes: rng.chance(0.6) }),
        el("kite", J(rng, 430, 24), J(rng, 190, 18), 0.85, rng.pick(["#e4572e", "#7a4a8c"]), { c2: "#f2b134" }),
      ];
      if (tier >= 2) els.push(el("balloon", J(rng, 250, 20), J(rng, 200, 16), 0.9, rng.pick(["#e4572e", "#1b998b"]), { stripes: rng.chance(0.5) }));
      if (tier >= 4) els.push(el("rock", 96, 548, 1.1, "#8a94a6"), el("flower", 640, 398, 0.9, "#f6a8c1"));
      return { els: els, spare: [
        el("buoy", 92, 540, 0.9, "#1b998b", { lit: true }),
        el("balloon", 640, 210, 0.9, "#f2b134", { stripes: true }),
        el("crate", 300, 402, 0.8, "#c98d54", { stripes: true }),
      ] };
    },

    forest(rng, tier) {
      const els = [
        el("sun", J(rng, 690, 24), J(rng, 92, 14), 0.95, "#ffb703"),
        el("cloud", J(rng, 200, 30), J(rng, 80, 14), 0.95, "#ffffff"),
        el("cloud", J(rng, 470, 28), J(rng, 130, 14), 0.75, "#f2fbf0"),
        el("bird", J(rng, 350, 24), J(rng, 66, 10), 0.85, "#2e5a3a"),
        el("pine", 84, 452, 1.15, "#2e7d4f", { c2: "#3fa065" }),
        el("pine", 716, 462, 1.25, "#256b43", { c2: "#2e7d4f" }),
        el("roundTree", 228, 470, 1.05, "#57a05a", { c2: "#7fb069", stripes: rng.chance(0.6) }),
        el("roundTree", 572, 478, 0.95, rng.pick(["#57a05a", "#8ab86a", "#e8a04c"]), { c2: "#a8cc8a", stripes: rng.chance(0.5) }),
        el("deer", J(rng, 400, 20), 556, 0.98, "#b07a4a", { stripes: rng.chance(0.6) }),
        el("owl", 232, 372, 0.9, rng.pick(["#8a5a34", "#6b7a8c", "#a06a3a"]), { c2: "#6b4226" }),
        el("mushroom", J(rng, 130, 16), 556, 1, rng.pick(["#e4572e", "#c0392b", "#7a4a8c"])),
        el("mushroom", J(rng, 660, 16), 566, 0.8, "#e4572e"),
        el("flower", J(rng, 300, 18), 574, 1, rng.pick(["#f6a8c1", "#e4572e", "#f2b134"]), { c2: "#fdf6e9" }),
        el("flower", J(rng, 516, 18), 582, 0.9, rng.pick(["#b48ce8", "#f6a8c1"]), { c2: "#f2b134" }),
        el("rock", J(rng, 610, 16), 548, 1, "#8a94a6"),
        el("fence", 400, 478, 0.9, "#a06a3a"),
        el("cat", J(rng, 176, 14), 588, 0.8, rng.pick(["#e8a04c", "#5a4a42"]), { stripes: rng.chance(0.6) }),
      ];
      if (tier >= 2) els.push(el("balloon", J(rng, 540, 20), J(rng, 210, 16), 0.85, "#e4572e", { stripes: rng.chance(0.5) }));
      if (tier >= 4) els.push(el("pine", 330, 440, 0.8, "#2e7d4f", { c2: "#3fa065" }), el("flower", 700, 588, 0.85, "#f2b134"));
      return { els: els, spare: [
        el("mushroom", 472, 560, 0.9, "#7a4a8c"),
        el("flower", 96, 592, 0.95, "#b48ce8"),
        el("balloon", 120, 220, 0.85, "#1b998b", { stripes: true }),
      ] };
    },

    market(rng, tier) {
      const els = [
        el("moon", J(rng, 706, 20), J(rng, 88, 14), 0.95, "#f6e3b4", { c2: "#2b3a5e" }),
        el("star", J(rng, 120, 22), J(rng, 70, 14), 1, "#ffd98e"),
        el("star", J(rng, 330, 24), J(rng, 110, 14), 0.8, "#fdf0d8"),
        el("star", J(rng, 540, 22), J(rng, 64, 12), 0.9, "#ffd98e"),
        el("building", 92, 428, 1.02, rng.pick(["#7a5a7a", "#5a6a9a"]), { c2: "#3a3a5e", lit: true, v: rng.int(0, 1) }),
        el("building", 706, 428, 1.02, rng.pick(["#9a5a5a", "#5a7a8a"]), { c2: "#3a3a5e", lit: true, v: rng.int(0, 1) }),
        el("building", 400, 420, 0.86, rng.pick(["#6a5a8a", "#7a6a5a"]), { c2: "#3a3a5e", lit: true, v: 0 }),
        el("stall", 210, 556, 1.05, rng.pick(["#e4572e", "#1b998b", "#c0392b"]), { stripes: rng.chance(0.6) }),
        el("stall", 586, 556, 1.05, rng.pick(["#f2b134", "#7a4a8c", "#e4572e"]), { stripes: rng.chance(0.6) }),
        el("lantern", 300, 300, 0.95, rng.pick(["#e4572e", "#f2b134"]), { lit: true }),
        el("lantern", 400, 272, 1.05, rng.pick(["#f28c28", "#e4572e"]), { lit: true }),
        el("lantern", 500, 300, 0.95, rng.pick(["#1b998b", "#f2b134"]), { lit: true }),
        el("lamp", 316, 470, 0.95, "#22304a", { lit: true }),
        el("lamp", 486, 470, 0.95, "#22304a", { lit: rng.chance(0.8), flip: true }),
        el("crate", 96, 576, 0.9, "#c98d54", { stripes: rng.chance(0.6) }),
        el("barrel", 706, 578, 0.9, "#a06a3a"),
        el("cat", J(rng, 400, 18), 586, 0.85, rng.pick(["#3a3a42", "#e8a04c"]), { stripes: rng.chance(0.5) }),
        el("sign", 152, 470, 0.9, rng.pick(["#1b998b", "#c0392b"]), { stripes: rng.chance(0.5) }),
      ];
      if (tier >= 2) els.push(el("balloon", J(rng, 210, 18), J(rng, 190, 14), 0.85, "#f6a8c1", { stripes: rng.chance(0.5) }));
      if (tier >= 4) els.push(el("pumpkin", 640, 584, 0.9, "#f28c28"), el("pot", 160, 584, 0.85, "#c96f4a", { stripes: true }));
      return { els: els, spare: [
        el("lantern", 200, 320, 0.9, "#f6a8c1", { lit: true }),
        el("pumpkin", 300, 586, 0.9, "#f28c28"),
        el("balloon", 600, 200, 0.85, "#1b998b", { stripes: true }),
      ] };
    },

    pond(rng, tier) {
      const els = [
        el("sun", J(rng, 108, 22), J(rng, 90, 14), 0.95, "#ffb703"),
        el("cloud", J(rng, 360, 28), J(rng, 78, 12), 0.95, "#ffffff"),
        el("cloud", J(rng, 640, 26), J(rng, 126, 14), 0.78, "#fdf3e0"),
        el("bird", J(rng, 520, 22), J(rng, 66, 10), 0.85, "#2e6a7a"),
        el("roundTree", 96, 322, 1.05, "#57a05a", { c2: "#8ab86a", stripes: rng.chance(0.6) }),
        el("roundTree", 712, 326, 0.98, rng.pick(["#f6a8c1", "#57a05a"]), { c2: "#f9c8d8", stripes: rng.chance(0.5) }),
        el("bridge", 400, 428, 1.12, rng.pick(["#c0392b", "#a83a2a", "#1b998b"]), { c2: "#7a2418" }),
        el("lily", J(rng, 150, 18), 470, 1.05, "#3fa065", { stripes: rng.chance(0.7) }),
        el("lily", J(rng, 640, 18), 500, 0.95, "#2e8a54", { stripes: rng.chance(0.6) }),
        el("lily", J(rng, 300, 18), 552, 0.85, "#57b06a", { stripes: rng.chance(0.5) }),
        el("koi", J(rng, 240, 20), 516, 0.95, rng.pick(["#f28c28", "#e4572e"]), { c2: "#fdf6e9" }),
        el("koi", J(rng, 540, 20), 562, 0.85, rng.pick(["#fdf6e9", "#f2b134"]), { c2: "#e4572e", flip: true }),
        el("reed", 66, 520, 0.95, "#2e7d4f"),
        el("reed", 738, 536, 0.9, "#3fa065", { flip: true }),
        el("dragonfly", J(rng, 470, 22), J(rng, 330, 16), 0.95, rng.pick(["#1b998b", "#7a4a8c", "#2e7fa8"])),
        el("lamp", 212, 330, 0.88, "#22304a", { lit: rng.chance(0.6) }),
        el("bench", 596, 332, 0.9, "#a06a3a", { c2: "#8a5a34" }),
        el("rock", J(rng, 430, 16), 576, 0.95, "#8a94a6"),
      ];
      if (tier >= 2) els.push(el("kite", J(rng, 250, 20), J(rng, 196, 16), 0.82, "#e4572e", { c2: "#f2b134" }));
      if (tier >= 4) els.push(el("flower", 150, 330, 0.9, "#f6a8c1"), el("lily", 520, 462, 0.8, "#3fa065", { stripes: true }));
      return { els: els, spare: [
        el("koi", 120, 566, 0.85, "#e4572e", { c2: "#fdf6e9" }),
        el("lily", 706, 566, 0.9, "#3fa065", { stripes: true }),
        el("dragonfly", 300, 300, 0.9, "#7a4a8c"),
      ] };
    },

    winter(rng, tier) {
      const els = [
        el("moon", J(rng, 104, 20), J(rng, 92, 14), 0.95, "#f6e3b4", { c2: "#5a7bb5" }),
        el("star", J(rng, 330, 24), J(rng, 76, 14), 0.95, "#ffffff"),
        el("star", J(rng, 560, 22), J(rng, 120, 14), 0.8, "#ffd98e"),
        el("cloud", J(rng, 660, 26), J(rng, 84, 12), 0.85, "#eef4fb"),
        el("pine", 84, 470, 1.2, "#2e6a54", { c2: "#3a7d63", stripes: true }),
        el("pine", 722, 478, 1.3, "#25604a", { c2: "#2e6a54", stripes: true }),
        el("pine", 262, 452, 0.85, "#2e6a54", { c2: "#3a7d63", stripes: rng.chance(0.8) }),
        el("house", 196, 496, 0.98, rng.pick(["#c96f4a", "#a85a4a", "#7a6a8a"]), { c2: "#5a3a22", lit: true }),
        el("house", 604, 500, 0.92, rng.pick(["#7a8aaa", "#c98d54"]), { c2: "#4a3a2a", lit: true, stripes: rng.chance(0.5) }),
        el("snowman", J(rng, 400, 18), 566, 1.05, rng.pick(["#e4572e", "#1b998b", "#7a4a8c"]), { stripes: rng.chance(0.6) }),
        el("lamp", 318, 522, 0.92, "#22304a", { lit: true }),
        el("lamp", 492, 522, 0.92, "#22304a", { lit: rng.chance(0.8), flip: true }),
        el("cat", J(rng, 150, 14), 584, 0.82, rng.pick(["#3a3a42", "#e8a04c"]), { stripes: rng.chance(0.5) }),
        el("crate", 668, 582, 0.85, "#c98d54", { stripes: rng.chance(0.5) }),
        el("fence", 400, 470, 0.85, "#8a6a4a"),
        el("bird", J(rng, 440, 22), J(rng, 170, 14), 0.8, "#33506e"),
      ];
      if (tier >= 2) els.push(el("balloon", J(rng, 250, 18), J(rng, 210, 14), 0.85, "#e4572e", { stripes: rng.chance(0.5) }));
      if (tier >= 4) els.push(el("pumpkin", 540, 588, 0.85, "#f28c28"), el("rock", 96, 576, 0.95, "#aab6c6"));
      return { els: els, spare: [
        el("snowman", 96, 580, 0.85, "#1b998b", { stripes: true }),
        el("star", 700, 200, 0.95, "#ffd98e"),
        el("balloon", 560, 220, 0.85, "#f2b134", { stripes: true }),
      ] };
    },

    desert(rng, tier) {
      const els = [
        el("sun", J(rng, 700, 22), J(rng, 100, 14), 1.1, "#ff8c42"),
        el("cloud", J(rng, 220, 28), J(rng, 84, 12), 0.9, "#fff6e0"),
        el("bird", J(rng, 440, 24), J(rng, 76, 10), 0.85, "#8a5a34"),
        el("bird", J(rng, 560, 20), J(rng, 120, 12), 0.7, "#8a5a34"),
        el("palm", 118, 500, 1.05, "#2e9a5f"),
        el("palm", 688, 512, 0.92, "#35a86a", { flip: true }),
        el("tent", 300, 512, 1.05, rng.pick(["#c96f4a", "#b85a3a", "#d98d54"]), { stripes: rng.chance(0.6) }),
        el("tent", 540, 528, 0.85, rng.pick(["#1b998b", "#e8d5a8"]), { stripes: rng.chance(0.5) }),
        el("cactus", J(rng, 196, 14), 576, 0.98, "#2e9a5f", { stripes: rng.chance(0.6) }),
        el("cactus", J(rng, 640, 14), 588, 0.82, "#35a86a", { stripes: rng.chance(0.5) }),
        el("pot", J(rng, 400, 16), 584, 0.95, "#c96f4a", { c2: "#a85a3a", stripes: rng.chance(0.7) }),
        el("pot", J(rng, 468, 14), 590, 0.78, "#b85a3a", { stripes: rng.chance(0.5) }),
        el("rock", J(rng, 96, 14), 584, 1, "#c9a06a"),
        el("lamp", 452, 500, 0.88, "#5a3a22", { lit: rng.chance(0.6) }),
        el("cat", J(rng, 340, 16), 590, 0.8, rng.pick(["#e8a04c", "#d8c8b0"]), { stripes: rng.chance(0.6) }),
        el("sign", 168, 500, 0.88, "#a06a3a", { c2: "#ffd98e", stripes: rng.chance(0.5) }),
        el("kite", J(rng, 380, 22), J(rng, 200, 16), 0.85, rng.pick(["#e4572e", "#1b998b"]), { c2: "#f2b134" }),
      ];
      if (tier >= 2) els.push(el("balloon", J(rng, 140, 18), J(rng, 220, 14), 0.85, "#e4572e", { stripes: rng.chance(0.5) }));
      if (tier >= 4) els.push(el("flower", 580, 592, 0.85, "#f6a8c1"), el("barrel", 240, 588, 0.82, "#a06a3a"));
      return { els: els, spare: [
        el("cactus", 500, 588, 0.85, "#2e9a5f", { stripes: true }),
        el("pot", 720, 590, 0.85, "#c96f4a", { stripes: true }),
        el("balloon", 600, 230, 0.85, "#7a4a8c", { stripes: true }),
      ] };
    },
  };

  /* ---------------- difference planting ---------------- */
  const RECOLOURS = ["#e4572e", "#1b998b", "#7a4a8c", "#f2b134", "#2e7fa8", "#e84a7a", "#57a05a", "#f28c28"];
  const MUTATION_TEXT = {
    remove: "vanished from the twin",
    add: "appeared in the twin",
    recolour: "changed colour",
    resize: "changed size",
    move: "moved sideways",
    toggle: "switched its detail on or off",
  };

  function clone(e) { return JSON.parse(JSON.stringify(e)); }

  function plantDifferences(rng, base, spare, count) {
    const twin = base.map(clone);
    const diffs = [];
    const used = new Set();
    const types = rng.shuffle(["remove", "recolour", "resize", "toggle", "move", "add",
      "remove", "recolour", "resize", "toggle", "move", "recolour"]);
    const order = rng.shuffle(base.map(function (_, i) { return i; }));
    let spareIdx = 0;

    function farEnough(x, y) {
      return diffs.every(function (d) {
        const dx = d.x - x, dy = d.y - y;
        return dx * dx + dy * dy > 108 * 108;
      });
    }
    function record(e, type) {
      const c = TF.elementCentre(e);
      diffs.push({
        id: diffs.length, x: c.x, y: c.y,
        r: Math.max(34, TF.elementRadius(e) * 0.92),
        kind: e.kind, type: type,
        label: "The " + (KIND_LABEL[e.kind] || e.kind) + " " + MUTATION_TEXT[type] + ".",
        found: false,
      });
    }

    for (let t = 0; t < types.length && diffs.length < count; t++) {
      const type = types[t];
      if (type === "add") {
        if (spareIdx >= spare.length) continue;
        const cand = spare[spareIdx];
        const c = TF.elementCentre(cand);
        if (!farEnough(c.x, c.y)) { spareIdx++; t--; continue; }
        spareIdx++;
        twin.push(clone(cand));
        record(cand, "add");
        continue;
      }
      let placed = false;
      for (let k = 0; k < order.length && !placed; k++) {
        const i = order[k];
        if (used.has(i)) continue;
        const src = base[i];
        const c = TF.elementCentre(src);
        if (!farEnough(c.x, c.y)) continue;
        if (type === "toggle" && src.lit === undefined && src.stripes === undefined) continue;
        if (type === "move" && (src.x < 90 || src.x > W - 90)) continue;
        const e = twin[i];
        if (type === "remove") { e.hidden = true; }
        else if (type === "recolour") {
          let nc = rng.pick(RECOLOURS);
          if (nc === e.c) nc = RECOLOURS[(RECOLOURS.indexOf(nc) + 3) % RECOLOURS.length];
          e.c = nc;
        } else if (type === "resize") { e.s = e.s * (rng.chance(0.5) ? 0.7 : 1.38); }
        else if (type === "move") { e.x = e.x + (e.x < W / 2 ? 38 : -38); }
        else if (type === "toggle") {
          if (e.lit !== undefined) e.lit = !e.lit;
          if (e.stripes !== undefined) e.stripes = !e.stripes;
        }
        used.add(i);
        record(type === "move" ? { kind: src.kind, x: (src.x + e.x) / 2, y: src.y, s: src.s } : src, type);
        placed = true;
      }
    }
    /* Top up with plain removals if spacing starved the planter, relaxing
       the separation in steps but never below two click radii. */
    [108, 88, 72].forEach(function (sep) {
      for (let k = 0; k < order.length && diffs.length < count; k++) {
        const i = order[k];
        if (used.has(i)) continue;
        const c = TF.elementCentre(base[i]);
        const clear = diffs.every(function (d) {
          const dx = d.x - c.x, dy = d.y - c.y;
          return dx * dx + dy * dy > sep * sep;
        });
        if (!clear) continue;
        twin[i].hidden = true;
        used.add(i);
        record(base[i], "remove");
      }
    });
    return { twin: twin, diffs: diffs };
  }

  /* ---------------- public API ---------------- */
  const TOTAL_LEVELS = 60;

  function levelSpec(n) {
    const theme = THEMES[(n - 1) % THEMES.length];
    const tier = Math.floor((n - 1) / THEMES.length); // 0..9
    const diffs = Math.min(5 + tier, 12);
    const seconds = Math.max(75, diffs * 26 - tier * 4);
    return { n: n, theme: theme, tier: tier, diffCount: diffs, seconds: seconds };
  }

  function buildLevel(n) {
    const spec = levelSpec(n);
    const rng = TF.makeRng("twinframe-level-" + n);
    const scene = generators[spec.theme.id](rng, spec.tier);
    const planted = plantDifferences(rng, scene.els, scene.spare, spec.diffCount);
    return {
      spec: spec,
      original: scene.els,
      twin: planted.twin,
      diffs: planted.diffs,
      bgSeed: "twinframe-bg-" + n,
    };
  }

  function paintPicture(ctx, level, side) {
    const rng = TF.makeRng(level.bgSeed);
    backgrounds[level.spec.theme.id](ctx, rng);
    const els = side === "twin" ? level.twin : level.original;
    els.forEach(function (e) { if (!e.hidden) TF.paintElement(ctx, e); });
    /* soft vignette for a painted-card feel */
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.86);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(34,48,74,0.16)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }

  TF.THEMES = THEMES;
  TF.TOTAL_LEVELS = TOTAL_LEVELS;
  TF.levelSpec = levelSpec;
  TF.buildLevel = buildLevel;
  TF.paintPicture = paintPicture;
  TF.PICTURE_W = W;
  TF.PICTURE_H = H;
})(typeof window !== "undefined" ? window : globalThis);
