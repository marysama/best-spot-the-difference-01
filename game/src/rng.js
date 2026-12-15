"use strict";
/* Twinframe Atelier — deterministic seeded RNG (mulberry32) + helpers.
   Every level is generated from a seed, so a level always paints the
   same picture and hides the same differences on every machine. */
(function (global) {
  function hashSeed(str) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeRng(seed) {
    const next = mulberry32(typeof seed === "string" ? hashSeed(seed) : seed);
    return {
      next,
      range(min, max) { return min + next() * (max - min); },
      int(min, max) { return Math.floor(min + next() * (max - min + 1)); },
      pick(arr) { return arr[Math.floor(next() * arr.length)]; },
      chance(p) { return next() < p; },
      shuffle(arr) {
        const a = arr.slice();
        for (let i = a.length - 1; i > 0; i--) {
          const j = Math.floor(next() * (i + 1));
          const t = a[i]; a[i] = a[j]; a[j] = t;
        }
        return a;
      },
    };
  }

  global.TF = global.TF || {};
  global.TF.makeRng = makeRng;
  global.TF.hashSeed = hashSeed;
})(typeof window !== "undefined" ? window : globalThis);
