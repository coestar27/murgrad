/* Мини-игра «Лазерная указка». Пункт 19: вынесено из minigames/wave7.js без изменений поведения. */
Object.assign(Play, {
  /* ======== Лазерная указка ======== */
  laserNew(seed = 1){ const R = mulberry32(seed), G = { R, W: 300, H: 400, cat: { x: 150, y: 330 }, star: null, vases: [[60, 120], [240, 170], [150, 250]].map(([x, y]) => ({ x, y, down: 0 })), t: 0, secs: 40, stars: 0, oops: 0, score: 0, over: false };
    this.laserStar(G); return G; },
  laserStar(G){ for (let k = 0; k < 40; k++){ const x = 30 + G.R() * 240, y = 40 + G.R() * 330; if (G.vases.every(v => Math.hypot(v.x - x, v.y - y) > 40) && Math.hypot(G.cat.x - x, G.cat.y - y) > 80){ G.star = { x, y }; return; } } G.star = { x: 150, y: 60 }; },
  laserStep(G, dt, dx, dy){ if (G.over) return null; G.t += dt; const c = G.cat, vx = dx - c.x, vy = dy - c.y, d = Math.hypot(vx, vy), sp = 190 * dt; let ev = null;
    if (d > 2){ const k = Math.min(1, sp / d); c.x += vx * k; c.y += vy * k; }
    c.x = Math.max(16, Math.min(G.W - 16, c.x)); c.y = Math.max(16, Math.min(G.H - 16, c.y));
    if (G.star && Math.hypot(G.star.x - c.x, G.star.y - c.y) < 22){ G.stars++; ev = 'star'; this.laserStar(G); }
    for (const v of G.vases) if (!v.down && Math.hypot(v.x - c.x, v.y - c.y) < 24){ v.down = G.t; G.oops++; ev = 'vase'; }
    for (const v of G.vases) if (v.down && G.t - v.down > 6) v.down = 0; // вазу поставили обратно — никто не пострадал
    G.score = Math.max(0, G.stars * 10 - G.oops * 5); if (G.t >= G.secs) G.over = true; return ev; },

});
