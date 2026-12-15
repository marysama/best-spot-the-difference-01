"use strict";
/* Twinframe Atelier — the painter.
   Every object in a picture is a small vector "stamp" drawn with canvas
   paths: no images, no network, infinitely many scenes. An element is
   {kind, x, y, s, c, c2, v, flip, lit, stripes} in an 800x600 picture. */
(function (global) {
  const INK = "rgba(34,48,74,0.85)";

  function circle(ctx, x, y, r, fill) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  }
  function ellipse(ctx, x, y, rx, ry, fill, rot) {
    ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  }
  function rect(ctx, x, y, w, h, fill, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r || 0); else ctx.rect(x, y, w, h);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  }
  function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  }
  function line(ctx, x1, y1, x2, y2, stroke, w) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = stroke; ctx.lineWidth = w || 3; ctx.lineCap = "round"; ctx.stroke();
  }
  function shadow(ctx, w) { ellipse(ctx, 0, 4, w, w * 0.16, "rgba(34,48,74,0.16)"); }

  const painters = {
    sun(ctx, e) {
      const r = 34 * e.s;
      ctx.save(); ctx.globalAlpha = 0.35; circle(ctx, 0, 0, r * 1.55, e.c); ctx.restore();
      ctx.strokeStyle = e.c; ctx.lineWidth = 5 * e.s; ctx.lineCap = "round";
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.4;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * r * 1.18, Math.sin(a) * r * 1.18);
        ctx.lineTo(Math.cos(a) * r * 1.48, Math.sin(a) * r * 1.48);
        ctx.stroke();
      }
      circle(ctx, 0, 0, r, e.c);
      circle(ctx, -r * 0.34, -r * 0.1, r * 0.1, INK);
      circle(ctx, r * 0.34, -r * 0.1, r * 0.1, INK);
      ctx.beginPath(); ctx.arc(0, r * 0.08, r * 0.42, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.strokeStyle = INK; ctx.lineWidth = 3.4 * e.s; ctx.stroke();
    },
    moon(ctx, e) {
      const r = 30 * e.s;
      ctx.save(); ctx.globalAlpha = 0.3; circle(ctx, 0, 0, r * 1.5, e.c); ctx.restore();
      circle(ctx, 0, 0, r, e.c);
      circle(ctx, r * 0.42, -r * 0.28, r * 0.82, e.c2 || "#2b3a5e");
      circle(ctx, -r * 0.42, r * 0.3, r * 0.13, "rgba(34,48,74,0.18)");
      circle(ctx, -r * 0.15, -r * 0.45, r * 0.09, "rgba(34,48,74,0.18)");
    },
    cloud(ctx, e) {
      const s = e.s;
      ctx.fillStyle = e.c;
      ellipse(ctx, -34 * s, 6 * s, 36 * s, 17 * s, e.c);
      ellipse(ctx, 0, -8 * s, 42 * s, 24 * s, e.c);
      ellipse(ctx, 36 * s, 7 * s, 34 * s, 16 * s, e.c);
      rect(ctx, -58 * s, 2 * s, 116 * s, 18 * s, e.c, 9 * s);
      ctx.globalAlpha = 0.16; ellipse(ctx, 4 * s, 14 * s, 48 * s, 9 * s, "#22304a"); ctx.globalAlpha = 1;
    },
    bird(ctx, e) {
      const s = e.s;
      ctx.strokeStyle = e.c; ctx.lineWidth = 4.4 * s; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(-13 * s, 0, 13 * s, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
      ctx.beginPath(); ctx.arc(13 * s, 0, 13 * s, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    },
    star(ctx, e) {
      const r = 13 * e.s;
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? r : r * 0.45;
        const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
        const x = Math.cos(a) * rad, y = Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.fillStyle = e.c; ctx.fill();
    },
    pine(ctx, e) {
      const s = e.s; shadow(ctx, 30 * s);
      rect(ctx, -5 * s, -16 * s, 10 * s, 20 * s, "#7a4a2b", 3 * s);
      tri(ctx, -34 * s, -12 * s, 34 * s, -12 * s, 0, -58 * s, e.c);
      tri(ctx, -27 * s, -44 * s, 27 * s, -44 * s, 0, -86 * s, e.c);
      tri(ctx, -19 * s, -72 * s, 19 * s, -72 * s, 0, -108 * s, e.c2 || e.c);
      if (e.stripes) { // snow cap variant
        tri(ctx, -10 * s, -92 * s, 10 * s, -92 * s, 0, -108 * s, "#ffffff");
        ellipse(ctx, -16 * s, -46 * s, 12 * s, 4.5 * s, "rgba(255,255,255,0.85)");
        ellipse(ctx, 14 * s, -66 * s, 10 * s, 4 * s, "rgba(255,255,255,0.85)");
      }
    },
    roundTree(ctx, e) {
      const s = e.s; shadow(ctx, 34 * s);
      ctx.strokeStyle = "#7a4a2b"; ctx.lineWidth = 11 * s; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0, 2 * s); ctx.quadraticCurveTo(3 * s, -30 * s, -4 * s, -52 * s); ctx.stroke();
      circle(ctx, -30 * s, -62 * s, 27 * s, e.c);
      circle(ctx, 28 * s, -66 * s, 29 * s, e.c);
      circle(ctx, 0, -92 * s, 36 * s, e.c2 || e.c);
      circle(ctx, -8 * s, -70 * s, 30 * s, e.c);
      const fruit = e.stripes ? "#e4572e" : "rgba(255,255,255,0.25)";
      [[-26, -78], [18, -96], [30, -58], [-4, -104], [8, -70]].forEach(function (p) {
        circle(ctx, p[0] * s, p[1] * s, 5.5 * s, fruit);
      });
    },
    flower(ctx, e) {
      const s = e.s;
      line(ctx, 0, 0, 0, -26 * s, "#2e7d4f", 4 * s);
      ellipse(ctx, -8 * s, -12 * s, 9 * s, 4.5 * s, "#3fa065", -0.6);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ellipse(ctx, Math.cos(a) * 11 * s, -34 * s + Math.sin(a) * 11 * s, 9.5 * s, 7 * s, e.c, a);
      }
      circle(ctx, 0, -34 * s, 7.5 * s, e.c2 || "#f2b134");
    },
    mushroom(ctx, e) {
      const s = e.s; shadow(ctx, 24 * s);
      rect(ctx, -9 * s, -22 * s, 18 * s, 24 * s, "#fdf0d8", 7 * s);
      ctx.beginPath(); ctx.arc(0, -20 * s, 30 * s, Math.PI, 0); ctx.closePath();
      ctx.fillStyle = e.c; ctx.fill();
      circle(ctx, -14 * s, -34 * s, 5 * s, "#fff7e8");
      circle(ctx, 8 * s, -42 * s, 6.5 * s, "#fff7e8");
      circle(ctx, 19 * s, -27 * s, 4 * s, "#fff7e8");
    },
    rock(ctx, e) {
      const s = e.s; shadow(ctx, 30 * s);
      ctx.beginPath();
      ctx.moveTo(-32 * s, 2 * s); ctx.lineTo(-20 * s, -20 * s); ctx.lineTo(2 * s, -30 * s);
      ctx.lineTo(26 * s, -16 * s); ctx.lineTo(34 * s, 2 * s); ctx.closePath();
      ctx.fillStyle = e.c; ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-20 * s, -20 * s); ctx.lineTo(2 * s, -30 * s); ctx.lineTo(8 * s, -8 * s); ctx.lineTo(-12 * s, -4 * s);
      ctx.closePath(); ctx.fillStyle = "rgba(255,255,255,0.28)"; ctx.fill();
    },
    house(ctx, e) {
      const s = e.s; shadow(ctx, 52 * s);
      rect(ctx, -44 * s, -62 * s, 88 * s, 64 * s, e.c, 4 * s);
      tri(ctx, -54 * s, -60 * s, 54 * s, -60 * s, 0, -102 * s, e.c2);
      rect(ctx, 24 * s, -96 * s, 13 * s, 26 * s, "#9a6a4a", 2 * s); // chimney
      rect(ctx, -11 * s, -38 * s, 22 * s, 40 * s, "#6b4226", 9 * s); // door
      circle(ctx, 6 * s, -18 * s, 2.6 * s, "#f2b134");
      const win = e.lit ? "#ffd98e" : "#bfe3ee";
      rect(ctx, -36 * s, -50 * s, 17 * s, 17 * s, win, 3 * s);
      rect(ctx, 19 * s, -50 * s, 17 * s, 17 * s, win, 3 * s);
      line(ctx, -27.5 * s, -50 * s, -27.5 * s, -33 * s, INK, 2 * s);
      line(ctx, 27.5 * s, -50 * s, 27.5 * s, -33 * s, INK, 2 * s);
      if (e.stripes) { // striped awning over the door
        for (let i = 0; i < 5; i++) rect(ctx, (-20 + i * 8) * s, -46 * s, 8 * s, 9 * s, i % 2 ? "#fdf6e9" : "#e4572e", 2 * s);
      }
    },
    building(ctx, e) {
      const s = e.s; shadow(ctx, 46 * s);
      const h = (e.v === 1 ? 150 : 118) * s;
      rect(ctx, -40 * s, -h, 80 * s, h, e.c, 5 * s);
      rect(ctx, -44 * s, -h - 10 * s, 88 * s, 13 * s, e.c2, 4 * s);
      const cols = 3, rows = e.v === 1 ? 4 : 3;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const lit = e.lit && ((r * cols + c + (e.v || 0)) % 2 === 0);
        rect(ctx, (-30 + c * 24) * s, -h + (16 + r * 30) * s, 15 * s, 19 * s, lit ? "#ffd98e" : "#a9cdd9", 3 * s);
      }
      rect(ctx, -12 * s, -34 * s, 24 * s, 34 * s, "#5a3a22", 8 * s);
    },
    lighthouse(ctx, e) {
      const s = e.s; shadow(ctx, 40 * s);
      ctx.beginPath();
      ctx.moveTo(-24 * s, 0); ctx.lineTo(-15 * s, -128 * s); ctx.lineTo(15 * s, -128 * s); ctx.lineTo(24 * s, 0);
      ctx.closePath(); ctx.fillStyle = "#fdf6e9"; ctx.fill();
      ctx.save(); ctx.clip();
      rect(ctx, -26 * s, -108 * s, 52 * s, 22 * s, e.c);
      rect(ctx, -26 * s, -64 * s, 52 * s, 22 * s, e.c);
      rect(ctx, -26 * s, -22 * s, 52 * s, 22 * s, e.c);
      ctx.restore();
      rect(ctx, -19 * s, -140 * s, 38 * s, 14 * s, "#22304a", 3 * s);
      rect(ctx, -12 * s, -162 * s, 24 * s, 23 * s, e.lit ? "#ffd98e" : "#bfe3ee", 3 * s);
      tri(ctx, -17 * s, -162 * s, 17 * s, -162 * s, 0, -184 * s, e.c);
      if (e.lit) {
        ctx.save(); ctx.globalAlpha = 0.22;
        tri(ctx, 12 * s, -152 * s, 130 * s, -182 * s, 130 * s, -116 * s, "#ffd98e");
        ctx.restore();
      }
      rect(ctx, -8 * s, -34 * s, 16 * s, 34 * s, "#22304a", 7 * s);
    },
    boat(ctx, e) {
      const s = e.s;
      ellipse(ctx, 0, 12 * s, 52 * s, 8 * s, "rgba(34,48,74,0.18)");
      ctx.beginPath();
      ctx.moveTo(-52 * s, -14 * s); ctx.lineTo(52 * s, -14 * s); ctx.lineTo(36 * s, 12 * s); ctx.lineTo(-34 * s, 12 * s);
      ctx.closePath(); ctx.fillStyle = e.c; ctx.fill();
      rect(ctx, -52 * s, -20 * s, 104 * s, 8 * s, e.c2 || "#6b4226", 3 * s);
      line(ctx, 0, -18 * s, 0, -104 * s, "#6b4226", 5 * s);
      tri(ctx, 4 * s, -102 * s, 4 * s, -26 * s, 44 * s, -26 * s, e.stripes ? "#fdf6e9" : "#ffd98e");
      tri(ctx, -4 * s, -94 * s, -4 * s, -26 * s, -34 * s, -26 * s, "#fdf6e9");
      tri(ctx, 0, -104 * s, 20 * s, -98 * s, 0, -92 * s, "#e4572e"); // flag
      circle(ctx, -22 * s, -2 * s, 5 * s, "#fdf6e9");
      circle(ctx, 0, -2 * s, 5 * s, "#fdf6e9");
      circle(ctx, 22 * s, -2 * s, 5 * s, "#fdf6e9");
    },
    buoy(ctx, e) {
      const s = e.s;
      ellipse(ctx, 0, 8 * s, 26 * s, 6 * s, "rgba(255,255,255,0.35)");
      tri(ctx, -17 * s, 6 * s, 17 * s, 6 * s, 9 * s, -26 * s, e.c);
      tri(ctx, -9 * s, -26 * s, 9 * s, -26 * s, 0, -44 * s, e.c);
      rect(ctx, -13 * s, -14 * s, 26 * s, 8 * s, "#fdf6e9", 3 * s);
      circle(ctx, 0, -48 * s, 6 * s, e.lit ? "#ffd98e" : "#22304a");
    },
    lamp(ctx, e) {
      const s = e.s; shadow(ctx, 18 * s);
      line(ctx, 0, 0, 0, -84 * s, "#22304a", 6 * s);
      ctx.beginPath(); ctx.arc(10 * s, -84 * s, 12 * s, Math.PI, Math.PI * 1.9);
      ctx.strokeStyle = "#22304a"; ctx.lineWidth = 5 * s; ctx.stroke();
      if (e.lit) { ctx.save(); ctx.globalAlpha = 0.35; circle(ctx, 20 * s, -72 * s, 30 * s, "#ffd98e"); ctx.restore(); }
      circle(ctx, 20 * s, -72 * s, 11 * s, e.lit ? "#ffd98e" : "#cfd8e3");
      tri(ctx, 6 * s, -80 * s, 34 * s, -80 * s, 20 * s, -94 * s, "#22304a");
      rect(ctx, -11 * s, -6 * s, 22 * s, 7 * s, "#22304a", 3 * s);
    },
    crate(ctx, e) {
      const s = e.s; shadow(ctx, 30 * s);
      rect(ctx, -28 * s, -46 * s, 56 * s, 46 * s, e.c, 4 * s);
      ctx.strokeStyle = "rgba(90,58,34,0.8)"; ctx.lineWidth = 4 * s;
      ctx.strokeRect(-28 * s, -46 * s, 56 * s, 46 * s);
      line(ctx, -28 * s, -46 * s, 28 * s, 0, "rgba(90,58,34,0.65)", 4 * s);
      line(ctx, 28 * s, -46 * s, -28 * s, 0, "rgba(90,58,34,0.65)", 4 * s);
      if (e.stripes) { circle(ctx, -12 * s, -52 * s, 9 * s, "#e4572e"); circle(ctx, 4 * s, -56 * s, 10 * s, "#f28c28"); circle(ctx, 18 * s, -50 * s, 8 * s, "#e4572e"); }
    },
    barrel(ctx, e) {
      const s = e.s; shadow(ctx, 26 * s);
      ctx.beginPath();
      ctx.moveTo(-22 * s, -52 * s); ctx.quadraticCurveTo(-30 * s, -26 * s, -22 * s, 0);
      ctx.lineTo(22 * s, 0); ctx.quadraticCurveTo(30 * s, -26 * s, 22 * s, -52 * s);
      ctx.closePath(); ctx.fillStyle = e.c; ctx.fill();
      ellipse(ctx, 0, -52 * s, 22 * s, 6 * s, e.c2 || "#8a5a34");
      rect(ctx, -27 * s, -40 * s, 54 * s, 6 * s, "#5a3a22", 3 * s);
      rect(ctx, -27 * s, -16 * s, 54 * s, 6 * s, "#5a3a22", 3 * s);
    },
    lantern(ctx, e) {
      const s = e.s;
      line(ctx, 0, -34 * s, 0, -20 * s, INK, 3 * s);
      if (e.lit) { ctx.save(); ctx.globalAlpha = 0.4; circle(ctx, 0, 0, 34 * s, e.c); ctx.restore(); }
      ellipse(ctx, 0, 0, 20 * s, 24 * s, e.c);
      ctx.strokeStyle = "rgba(34,48,74,0.35)"; ctx.lineWidth = 2.4 * s;
      [-12, 0, 12].forEach(function (dx) {
        ctx.beginPath(); ctx.ellipse(0, 0, Math.max(4, 20 - Math.abs(dx)) * s, 24 * s, 0, 0, Math.PI * 2); ctx.stroke();
      });
      rect(ctx, -9 * s, -28 * s, 18 * s, 7 * s, "#22304a", 2 * s);
      rect(ctx, -9 * s, 21 * s, 18 * s, 7 * s, "#22304a", 2 * s);
      line(ctx, 0, 28 * s, 0, 40 * s, "#e4572e", 4 * s);
    },
    stall(ctx, e) {
      const s = e.s; shadow(ctx, 58 * s);
      rect(ctx, -52 * s, -44 * s, 104 * s, 44 * s, "#8a5a34", 4 * s);
      rect(ctx, -58 * s, -52 * s, 116 * s, 12 * s, "#6b4226", 4 * s);
      line(ctx, -50 * s, -52 * s, -50 * s, -104 * s, "#6b4226", 6 * s);
      line(ctx, 50 * s, -52 * s, 50 * s, -104 * s, "#6b4226", 6 * s);
      for (let i = 0; i < 6; i++) {
        const x = -66 + i * 22;
        ctx.beginPath();
        ctx.moveTo(x * s, -104 * s); ctx.lineTo((x + 22) * s, -104 * s);
        ctx.lineTo((x + 17) * s, -80 * s); ctx.lineTo((x + 5) * s, -80 * s);
        ctx.closePath(); ctx.fillStyle = i % 2 ? "#fdf6e9" : e.c; ctx.fill();
      }
      const goods = ["#e4572e", "#f2b134", "#57c785", "#e4572e", "#f28c28", "#57c785"];
      goods.forEach(function (g, i) { circle(ctx, (-40 + i * 16) * s, -60 * s, 8.5 * s, g); });
      if (e.stripes) { rect(ctx, -30 * s, -34 * s, 60 * s, 20 * s, "#fdf6e9", 4 * s); circle(ctx, 0, -24 * s, 7 * s, e.c); }
    },
    cat(ctx, e) {
      const s = e.s; shadow(ctx, 26 * s);
      ctx.strokeStyle = e.c; ctx.lineWidth = 8 * s; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(20 * s, -6 * s); ctx.quadraticCurveTo(40 * s, -14 * s, 36 * s, -38 * s); ctx.stroke();
      ellipse(ctx, 0, -18 * s, 24 * s, 19 * s, e.c);
      circle(ctx, -14 * s, -42 * s, 16 * s, e.c);
      tri(ctx, -27 * s, -50 * s, -22 * s, -68 * s, -12 * s, -54 * s, e.c);
      tri(ctx, -10 * s, -55 * s, -2 * s, -69 * s, 1 * s, -50 * s, e.c);
      circle(ctx, -19 * s, -43 * s, 2.6 * s, INK);
      circle(ctx, -8 * s, -43 * s, 2.6 * s, INK);
      if (e.stripes) { line(ctx, -2 * s, -34 * s, 2 * s, -22 * s, "rgba(34,48,74,0.4)", 4 * s); line(ctx, 10 * s, -32 * s, 13 * s, -20 * s, "rgba(34,48,74,0.4)", 4 * s); }
      ellipse(ctx, -16 * s, -2 * s, 10 * s, 5 * s, e.c);
      ellipse(ctx, 12 * s, -2 * s, 10 * s, 5 * s, e.c);
    },
    owl(ctx, e) {
      const s = e.s;
      ellipse(ctx, 0, 0, 24 * s, 30 * s, e.c);
      ellipse(ctx, 0, 8 * s, 15 * s, 19 * s, "#fdf0d8");
      tri(ctx, -20 * s, -22 * s, -12 * s, -38 * s, -4 * s, -24 * s, e.c);
      tri(ctx, 20 * s, -22 * s, 12 * s, -38 * s, 4 * s, -24 * s, e.c);
      circle(ctx, -10 * s, -12 * s, 9 * s, "#ffffff");
      circle(ctx, 10 * s, -12 * s, 9 * s, "#ffffff");
      circle(ctx, -10 * s, -12 * s, 4.4 * s, INK);
      circle(ctx, 10 * s, -12 * s, 4.4 * s, INK);
      tri(ctx, -4 * s, -3 * s, 4 * s, -3 * s, 0, 4 * s, "#f28c28");
      ellipse(ctx, -25 * s, 2 * s, 8 * s, 17 * s, e.c2 || e.c, 0.35);
      ellipse(ctx, 25 * s, 2 * s, 8 * s, 17 * s, e.c2 || e.c, -0.35);
    },
    deer(ctx, e) {
      const s = e.s; shadow(ctx, 44 * s);
      ctx.strokeStyle = e.c; ctx.lineWidth = 7 * s; ctx.lineCap = "round";
      [[-26, -34], [-14, -34], [22, -34], [34, -34]].forEach(function (p) {
        ctx.beginPath(); ctx.moveTo(p[0] * s, p[1] * s); ctx.lineTo(p[0] * s, 0); ctx.stroke();
      });
      ellipse(ctx, 2 * s, -52 * s, 44 * s, 24 * s, e.c);
      ctx.beginPath(); ctx.moveTo(36 * s, -62 * s); ctx.quadraticCurveTo(52 * s, -84 * s, 54 * s, -98 * s);
      ctx.strokeStyle = e.c; ctx.lineWidth = 15 * s; ctx.stroke();
      ellipse(ctx, 58 * s, -102 * s, 17 * s, 12 * s, e.c, -0.4);
      tri(ctx, 44 * s, -108 * s, 36 * s, -124 * s, 52 * s, -112 * s, e.c);
      ctx.strokeStyle = "#8a5a34"; ctx.lineWidth = 4.4 * s;
      ctx.beginPath(); ctx.moveTo(50 * s, -112 * s); ctx.lineTo(42 * s, -140 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(46 * s, -126 * s); ctx.lineTo(32 * s, -134 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(58 * s, -114 * s); ctx.lineTo(58 * s, -144 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(58 * s, -130 * s); ctx.lineTo(72 * s, -140 * s); ctx.stroke();
      circle(ctx, 62 * s, -104 * s, 3 * s, INK);
      circle(ctx, 72 * s, -96 * s, 4 * s, "#5a3a22");
      if (e.stripes) { circle(ctx, -16 * s, -58 * s, 5 * s, "#fdf0d8"); circle(ctx, 6 * s, -46 * s, 4.4 * s, "#fdf0d8"); circle(ctx, 20 * s, -62 * s, 4 * s, "#fdf0d8"); }
      tri(ctx, -42 * s, -62 * s, -54 * s, -48 * s, -38 * s, -44 * s, "#fdf0d8");
    },
    fence(ctx, e) {
      const s = e.s;
      rect(ctx, -58 * s, -34 * s, 116 * s, 7 * s, e.c, 3 * s);
      rect(ctx, -58 * s, -16 * s, 116 * s, 7 * s, e.c, 3 * s);
      for (let i = 0; i < 5; i++) {
        const x = -52 + i * 26;
        rect(ctx, x * s, -46 * s, 11 * s, 46 * s, e.c, 3 * s);
        tri(ctx, x * s, -46 * s, (x + 11) * s, -46 * s, (x + 5.5) * s, -56 * s, e.c);
      }
    },
    lily(ctx, e) {
      const s = e.s;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, 30 * s, 0.5, Math.PI * 2 - 0.5);
      ctx.closePath(); ctx.fillStyle = e.c; ctx.fill();
      ctx.strokeStyle = "rgba(20,90,60,0.5)"; ctx.lineWidth = 2.6 * s;
      for (let i = 0; i < 5; i++) {
        const a = 0.9 + i * 1.05;
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * 27 * s, Math.sin(a) * 27 * s); ctx.stroke();
      }
      if (e.stripes) {
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          ellipse(ctx, -8 * s + Math.cos(a) * 8 * s, -10 * s + Math.sin(a) * 6 * s, 7 * s, 5 * s, "#f6a8c1", a);
        }
        circle(ctx, -8 * s, -10 * s, 4.6 * s, "#f2b134");
      }
    },
    koi(ctx, e) {
      const s = e.s;
      tri(ctx, -30 * s, 0, -52 * s, -15 * s, -52 * s, 15 * s, e.c);
      ellipse(ctx, 0, 0, 38 * s, 15 * s, e.c);
      circle(ctx, -8 * s, -4 * s, 9 * s, e.c2 || "#fdf6e9");
      circle(ctx, 14 * s, 4 * s, 7 * s, e.c2 || "#fdf6e9");
      circle(ctx, 28 * s, -4 * s, 3.4 * s, INK);
      ellipse(ctx, 2 * s, 13 * s, 12 * s, 5 * s, e.c, 0.5);
    },
    reed(ctx, e) {
      const s = e.s;
      ctx.strokeStyle = e.c; ctx.lineCap = "round";
      [[-16, -74, -26], [-5, -96, -8], [6, -84, 10], [16, -66, 26]].forEach(function (p, i) {
        ctx.lineWidth = (i % 2 ? 5 : 4) * s;
        ctx.beginPath(); ctx.moveTo(p[0] * s, 6 * s);
        ctx.quadraticCurveTo(p[0] * s, p[1] * 0.6 * s, p[2] * s, p[1] * s); ctx.stroke();
      });
      rect(ctx, -11 * s, -104 * s, 9 * s, 30 * s, "#8a5a34", 4.5 * s);
      rect(ctx, 8 * s, -92 * s, 9 * s, 26 * s, "#8a5a34", 4.5 * s);
    },
    dragonfly(ctx, e) {
      const s = e.s;
      ctx.save(); ctx.globalAlpha = 0.75;
      ellipse(ctx, -16 * s, -12 * s, 24 * s, 8 * s, "#cfeef5", -0.5);
      ellipse(ctx, 16 * s, -12 * s, 24 * s, 8 * s, "#cfeef5", 0.5);
      ellipse(ctx, -13 * s, 4 * s, 19 * s, 7 * s, "#cfeef5", 0.45);
      ellipse(ctx, 13 * s, 4 * s, 19 * s, 7 * s, "#cfeef5", -0.45);
      ctx.restore();
      line(ctx, 0, -16 * s, 0, 34 * s, e.c, 7 * s);
      circle(ctx, 0, -20 * s, 8 * s, e.c);
      circle(ctx, -4 * s, -23 * s, 3 * s, INK);
      circle(ctx, 4 * s, -23 * s, 3 * s, INK);
    },
    bridge(ctx, e) {
      const s = e.s;
      ctx.beginPath();
      ctx.moveTo(-95 * s, 6 * s); ctx.quadraticCurveTo(0, -52 * s, 95 * s, 6 * s);
      ctx.lineTo(95 * s, 22 * s); ctx.quadraticCurveTo(0, -30 * s, -95 * s, 22 * s);
      ctx.closePath(); ctx.fillStyle = e.c; ctx.fill();
      ctx.strokeStyle = e.c2 || "#8a2f1d"; ctx.lineWidth = 6 * s; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-95 * s, -14 * s); ctx.quadraticCurveTo(0, -72 * s, 95 * s, -14 * s); ctx.stroke();
      for (let i = -3; i <= 3; i++) {
        const x = i * 27;
        const yTop = -14 - (1 - Math.pow(i / 3.6, 2)) * 42;
        line(ctx, x * s, (yTop + 16) * s, x * s, yTop * s, e.c2 || "#8a2f1d", 5 * s);
        circle(ctx, x * s, yTop * s, 5 * s, "#f2b134");
      }
    },
    snowman(ctx, e) {
      const s = e.s; shadow(ctx, 36 * s);
      circle(ctx, 0, -24 * s, 30 * s, "#ffffff");
      circle(ctx, 0, -68 * s, 21 * s, "#ffffff");
      ctx.strokeStyle = "#8a5a34"; ctx.lineWidth = 5 * s; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-24 * s, -58 * s); ctx.lineTo(-48 * s, -82 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(24 * s, -58 * s); ctx.lineTo(46 * s, -76 * s); ctx.stroke();
      circle(ctx, -7 * s, -73 * s, 2.8 * s, INK);
      circle(ctx, 7 * s, -73 * s, 2.8 * s, INK);
      tri(ctx, 0, -67 * s, 24 * s, -63 * s, 0, -60 * s, "#f28c28");
      circle(ctx, 0, -34 * s, 3.6 * s, INK);
      circle(ctx, 0, -20 * s, 3.6 * s, INK);
      rect(ctx, -19 * s, -56 * s, 38 * s, 10 * s, e.c, 5 * s); // scarf
      rect(ctx, 8 * s, -48 * s, 11 * s, 24 * s, e.c, 4 * s);
      if (e.stripes) { rect(ctx, -16 * s, -104 * s, 32 * s, 22 * s, "#22304a", 3 * s); rect(ctx, -24 * s, -86 * s, 48 * s, 7 * s, "#22304a", 3 * s); }
    },
    cactus(ctx, e) {
      const s = e.s; shadow(ctx, 30 * s);
      rect(ctx, -13 * s, -96 * s, 26 * s, 98 * s, e.c, 13 * s);
      ctx.strokeStyle = e.c; ctx.lineCap = "round"; ctx.lineWidth = 17 * s;
      ctx.beginPath(); ctx.moveTo(-13 * s, -58 * s); ctx.lineTo(-34 * s, -58 * s); ctx.lineTo(-34 * s, -84 * s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(13 * s, -42 * s); ctx.lineTo(34 * s, -42 * s); ctx.lineTo(34 * s, -70 * s); ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.4)"; ctx.lineWidth = 3 * s;
      line(ctx, -5 * s, -88 * s, -5 * s, -10 * s, "rgba(255,255,255,0.4)", 3 * s);
      if (e.stripes) { circle(ctx, 0, -102 * s, 9 * s, "#f6a8c1"); circle(ctx, 0, -102 * s, 4 * s, "#f2b134"); }
    },
    palm(ctx, e) {
      const s = e.s; shadow(ctx, 40 * s);
      ctx.strokeStyle = "#9a6a4a"; ctx.lineWidth = 13 * s; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(10 * s, -70 * s, 34 * s, -118 * s); ctx.stroke();
      ctx.strokeStyle = e.c; ctx.lineWidth = 9 * s;
      [[-52, -138], [-30, -152], [6, -158], [44, -150], [78, -128], [84, -98]].forEach(function (p) {
        ctx.beginPath(); ctx.moveTo(34 * s, -118 * s);
        ctx.quadraticCurveTo((34 + p[0]) / 2 * s, (p[1] - 18) * s, (34 + p[0]) * s, p[1] * s + 26 * s);
        ctx.stroke();
      });
      circle(ctx, 26 * s, -110 * s, 8 * s, "#8a5a34");
      circle(ctx, 42 * s, -108 * s, 8 * s, "#8a5a34");
    },
    tent(ctx, e) {
      const s = e.s; shadow(ctx, 62 * s);
      tri(ctx, -66 * s, 0, 66 * s, 0, 0, -88 * s, e.c);
      tri(ctx, -24 * s, 0, 24 * s, 0, 0, -52 * s, "#5a3a22");
      tri(ctx, -24 * s, 0, 0, -52 * s, 0, 0, "#7a4a2b");
      line(ctx, 0, -88 * s, 0, -108 * s, "#8a5a34", 4 * s);
      tri(ctx, 0, -108 * s, 26 * s, -101 * s, 0, -94 * s, e.stripes ? "#1b998b" : "#e4572e");
      ctx.strokeStyle = "rgba(34,48,74,0.3)"; ctx.lineWidth = 3 * s;
      ctx.beginPath(); ctx.moveTo(-66 * s, 0); ctx.lineTo(0, -88 * s); ctx.lineTo(66 * s, 0); ctx.stroke();
    },
    pot(ctx, e) {
      const s = e.s; shadow(ctx, 28 * s);
      ctx.beginPath();
      ctx.moveTo(-20 * s, -52 * s); ctx.quadraticCurveTo(-32 * s, -24 * s, -16 * s, 0);
      ctx.lineTo(16 * s, 0); ctx.quadraticCurveTo(32 * s, -24 * s, 20 * s, -52 * s);
      ctx.closePath(); ctx.fillStyle = e.c; ctx.fill();
      rect(ctx, -23 * s, -60 * s, 46 * s, 11 * s, e.c2 || e.c, 4 * s);
      if (e.stripes) {
        ctx.strokeStyle = "#fdf6e9"; ctx.lineWidth = 4 * s;
        ctx.beginPath(); ctx.moveTo(-24 * s, -30 * s);
        for (let i = 0; i < 4; i++) ctx.lineTo((-12 + i * 12) * s, (i % 2 ? -22 : -36) * s);
        ctx.stroke();
      }
    },
    sign(ctx, e) {
      const s = e.s; shadow(ctx, 20 * s);
      rect(ctx, -4 * s, -58 * s, 8 * s, 58 * s, "#7a4a2b", 3 * s);
      rect(ctx, -38 * s, -92 * s, 76 * s, 38 * s, e.c, 8 * s);
      ctx.strokeStyle = "rgba(34,48,74,0.5)"; ctx.lineWidth = 3 * s;
      ctx.strokeRect(-38 * s, -92 * s, 76 * s, 38 * s);
      circle(ctx, 0, -73 * s, 11 * s, e.c2 || "#f2b134");
      if (e.stripes) { line(ctx, -26 * s, -73 * s, -16 * s, -73 * s, "#fdf6e9", 5 * s); line(ctx, 16 * s, -73 * s, 26 * s, -73 * s, "#fdf6e9", 5 * s); }
    },
    bench(ctx, e) {
      const s = e.s; shadow(ctx, 52 * s);
      rect(ctx, -54 * s, -58 * s, 108 * s, 9 * s, e.c, 4 * s);
      rect(ctx, -54 * s, -42 * s, 108 * s, 9 * s, e.c, 4 * s);
      rect(ctx, -58 * s, -26 * s, 116 * s, 10 * s, e.c2 || e.c, 4 * s);
      rect(ctx, -48 * s, -16 * s, 9 * s, 16 * s, "#22304a", 3 * s);
      rect(ctx, 39 * s, -16 * s, 9 * s, 16 * s, "#22304a", 3 * s);
    },
    pumpkin(ctx, e) {
      const s = e.s; shadow(ctx, 30 * s);
      ellipse(ctx, 0, -22 * s, 32 * s, 25 * s, e.c);
      ctx.strokeStyle = "rgba(120,50,10,0.45)"; ctx.lineWidth = 3.4 * s;
      [-18, 0, 18].forEach(function (dx) {
        ctx.beginPath(); ctx.ellipse(dx * s, -22 * s, 13 * s, 24 * s, 0, 0, Math.PI * 2); ctx.stroke();
      });
      rect(ctx, -4 * s, -54 * s, 9 * s, 13 * s, "#2e7d4f", 4 * s);
    },
    kite(ctx, e) {
      const s = e.s;
      tri(ctx, 0, -44 * s, 30 * s, 0, 0, 52 * s, e.c);
      tri(ctx, 0, -44 * s, -30 * s, 0, 0, 52 * s, e.c2 || "#f2b134");
      line(ctx, -30 * s, 0, 30 * s, 0, "rgba(34,48,74,0.4)", 2.6 * s);
      ctx.strokeStyle = INK; ctx.lineWidth = 2.6 * s;
      ctx.beginPath(); ctx.moveTo(0, 52 * s);
      ctx.quadraticCurveTo(18 * s, 78 * s, -4 * s, 104 * s); ctx.stroke();
      [[8, 68], [2, 88]].forEach(function (p) {
        tri(ctx, p[0] * s - 9 * s, p[1] * s, p[0] * s + 9 * s, p[1] * s, p[0] * s, (p[1] + 11) * s, "#e4572e");
      });
    },
    balloon(ctx, e) {
      const s = e.s;
      if (e.stripes) {
        ctx.save();
        ctx.beginPath(); ctx.ellipse(0, -34 * s, 27 * s, 33 * s, 0, 0, Math.PI * 2); ctx.clip();
        rect(ctx, -30 * s, -70 * s, 60 * s, 72 * s, e.c);
        rect(ctx, -30 * s, -48 * s, 60 * s, 13 * s, "#fdf6e9");
        rect(ctx, -30 * s, -22 * s, 60 * s, 13 * s, "#fdf6e9");
        ctx.restore();
      } else {
        ellipse(ctx, 0, -34 * s, 27 * s, 33 * s, e.c);
        ellipse(ctx, -10 * s, -48 * s, 8 * s, 13 * s, "rgba(255,255,255,0.45)", -0.4);
      }
      tri(ctx, -5 * s, -2 * s, 5 * s, -2 * s, 0, 7 * s, e.c);
      ctx.strokeStyle = INK; ctx.lineWidth = 2.4 * s;
      ctx.beginPath(); ctx.moveTo(0, 7 * s); ctx.quadraticCurveTo(10 * s, 26 * s, 0, 44 * s); ctx.stroke();
    },
  };

  /* Approximate footprint radius (picture px at s=1) for hit-testing. */
  const radius = {
    sun: 52, moon: 44, cloud: 62, bird: 30, star: 18, pine: 58, roundTree: 66,
    flower: 30, mushroom: 36, rock: 38, house: 62, building: 84, lighthouse: 92,
    boat: 66, buoy: 34, lamp: 52, crate: 40, barrel: 38, lantern: 40, stall: 72,
    cat: 44, owl: 42, deer: 78, fence: 62, lily: 36, koi: 48, reed: 56,
    dragonfly: 40, bridge: 100, snowman: 62, cactus: 58, palm: 84, tent: 70,
    pot: 40, sign: 52, bench: 58, pumpkin: 40, kite: 62, balloon: 52,
  };
  /* Vertical centre offset of the drawing relative to element y. */
  const centreY = {
    pine: -52, roundTree: -58, flower: -22, mushroom: -24, rock: -14, house: -48,
    building: -66, lighthouse: -88, boat: -44, buoy: -22, lamp: -46, crate: -26,
    barrel: -27, lantern: 0, stall: -56, cat: -30, owl: 0, deer: -64, fence: -26,
    lily: 0, koi: 0, reed: -48, dragonfly: 0, bridge: -26, snowman: -50,
    cactus: -50, palm: -70, tent: -42, pot: -30, sign: -58, bench: -30,
    pumpkin: -24, kite: 4, balloon: -22, sun: 0, moon: 0, cloud: 0, bird: 0, star: 0,
  };

  function paintElement(ctx, e) {
    const fn = painters[e.kind];
    if (!fn) return;
    ctx.save();
    ctx.translate(e.x, e.y);
    if (e.flip) ctx.scale(-1, 1);
    fn(ctx, e);
    ctx.restore();
  }

  global.TF = global.TF || {};
  global.TF.paintElement = paintElement;
  global.TF.elementRadius = function (e) { return (radius[e.kind] || 40) * e.s; };
  global.TF.elementCentre = function (e) {
    return { x: e.x, y: e.y + (centreY[e.kind] || 0) * e.s };
  };
})(typeof window !== "undefined" ? window : globalThis);
