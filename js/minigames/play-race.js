/* Мини-игра «Кошачьи бега». Пункт 19: вынесено из minigames/wave7.js без изменений поведения. */
Object.assign(Play, {
  /* ======== Кошачьи бега ======== */
  raceNew(seed = 1){ const R = mulberry32(seed), riv = SHOW_RIVALS.slice(0, 4).map((r, i) => ({ name: typeof r === 'string' ? r : r.name || Tr('Соперник'), d: 0, v: 9.2 + R() * 1.4 + i * .05, wob: R() * 6 }));
    return { R, me: { d: 0, v: 8.2, st: 1 }, riv, t: 0, len: 100, over: false, place: 0, score: 0, taps: 0, good: 0 }; },
  /** Подбодрить: если сил больше 0,35 — рывок; иначе кот устаёт сильнее. */
  raceTap(G){ if (G.over) return null; G.taps++; const m = G.me; if (m.st > .35){ m.v = Math.min(14, m.v + 1.3); m.st -= .22; G.good++; return 'good'; } m.st = Math.max(0, m.st - .1); m.v = Math.max(6, m.v - .8); return 'tired'; },
  raceStep(G, dt = 1 / 30){ if (G.over) return; G.t += dt; const m = G.me; m.st = Math.min(1, m.st + dt * .32); m.v += (8.2 - m.v) * dt * .6; m.d += m.v * dt;
    for (const r of G.riv) r.d += (r.v + Math.sin(G.t * 1.3 + r.wob) * .6) * dt;
    if (m.d >= G.len || G.t > 40){ G.over = true; G.place = 1 + G.riv.filter(r => r.d > m.d || (r.d >= G.len && m.d < G.len)).length; G.score = [0, 300, 200, 130, 70, 30][G.place] + Math.max(0, Math.round((20 - G.t) * 5)); } },

});
