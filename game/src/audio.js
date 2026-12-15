"use strict";
/* Twinframe Atelier — synthesised WebAudio sounds. No audio files. */
(function (global) {
  let ctx = null;
  let enabled = true;

  function ensure() {
    if (!ctx) {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, at, dur, type, gain, slideTo) {
    const ac = ensure(); if (!ac || !enabled) return;
    const t0 = ac.currentTime + at;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.16, t0 + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g); g.connect(ac.destination);
    osc.start(t0); osc.stop(t0 + dur + 0.05);
  }

  const sounds = {
    found(combo) {
      const base = 660 * Math.pow(1.059, Math.min(combo || 0, 8));
      tone(base, 0, 0.16, "sine", 0.18);
      tone(base * 1.5, 0.07, 0.22, "sine", 0.16);
      tone(base * 2, 0.14, 0.3, "triangle", 0.12);
    },
    wrong() { tone(180, 0, 0.22, "square", 0.07, 120); },
    hint() { tone(1180, 0, 0.18, "triangle", 0.12); tone(1560, 0.1, 0.24, "triangle", 0.1); },
    click() { tone(520, 0, 0.07, "triangle", 0.08); },
    win() {
      [523, 659, 784, 1047, 1319].forEach(function (f, i) {
        tone(f, i * 0.11, 0.34, "triangle", 0.16);
      });
    },
    lose() { tone(392, 0, 0.3, "triangle", 0.14); tone(330, 0.2, 0.34, "triangle", 0.14); tone(262, 0.42, 0.5, "triangle", 0.14); },
    tick() { tone(980, 0, 0.06, "sine", 0.06); },
  };

  global.TF = global.TF || {};
  global.TF.sound = {
    play(name, arg) { if (sounds[name]) sounds[name](arg); },
    setEnabled(v) { enabled = !!v; },
    isEnabled() { return enabled; },
    unlock() { ensure(); },
  };
})(typeof window !== "undefined" ? window : globalThis);
