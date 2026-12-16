/* Мини-игра «Мурлыкающий оркестр». Пункт 19: вынесено из minigames/wave7.js без изменений поведения. */
Object.assign(Play, {
  /* ======== Мурлыкающий оркестр ======== */
  rhyNew(seed = 1, secs = 40, bpm = 104){ const R = mulberry32(seed), beat = 60 / bpm, notes = []; let t = 2;
    while (t < secs){ const r = R(); if (r < .72){ notes.push({ t, lane: (R() * 3) | 0, hit: 0 }); if (r < .12 && t > 8) notes.push({ t: t + beat / 2, lane: (R() * 3) | 0, hit: 0 }); } t += r < .25 ? beat / 2 : beat; }
    return { notes, score: 0, combo: 0, maxCombo: 0, perfect: 0, good: 0, miss: 0, secs, over: false }; },
  /** Нажатие дорожки в момент t (сек): ближайшая нота этой дорожки в окне ±0,16 с. */
  rhyHit(G, lane, t){ let best = null; for (const n of G.notes) if (!n.hit && n.lane === lane && Math.abs(n.t - t) < .16 && (!best || Math.abs(n.t - t) < Math.abs(best.t - t))) best = n;
    if (!best){ G.combo = 0; return null; } const p = Math.abs(best.t - t) < .07; best.hit = p ? 2 : 1; if (p) G.perfect++; else G.good++;
    G.combo++; G.maxCombo = Math.max(G.maxCombo, G.combo); const pts = (p ? 100 : 50) + Math.min(G.combo, 20) * 2; G.score += pts; return { judge: p ? 'perfect' : 'good', pts, note: best }; },
  rhyTick(G, t){ let m = 0; for (const n of G.notes) if (!n.hit && n.t < t - .16){ n.hit = -1; G.miss++; G.combo = 0; m++; } if (t > G.secs + 1) G.over = true; return m; },

});
