/* Мини-игра «Бег по крышам». Пункт 19: вынесено из minigames/wave7.js без изменений поведения. */
Object.assign(Play, {
  /* ======== Бег по крышам ======== */
  roofNew(seed = (Math.random() * 1e9) | 0){ const G = { R: mulberry32(seed), x: 0, y: 0, vy: 0, ground: true, speed: 220, t: 0, over: false, roofs: [{ x0: -200, x1: 420, h: 0 }], score: 0, cx: 70 };
    this.roofGen(G); return G; },
  roofGen(G){ let last = G.roofs[G.roofs.length - 1]; while (last.x1 < G.x + 1400){ const gap = 46 + G.R() * (30 + G.speed * .16), len = 130 + G.R() * 150, h = Math.max(-30, Math.min(50, last.h + [-24, 0, 0, 22][(G.R() * 4) | 0]));
      last = { x0: last.x1 + gap, x1: last.x1 + gap + len, h }; G.roofs.push(last); } while (G.roofs.length > 2 && G.roofs[1].x1 < G.x - 100) G.roofs.shift(); },
  roofUnder(G, wx){ return G.roofs.find(r => wx >= r.x0 - 6 && wx <= r.x1 + 6) || null; },
  roofJump(G){ if (G.over || !G.ground) return false; G.vy = 640; G.ground = false; return true; },
  roofStep(G, dt = 1 / 60){ if (G.over) return; G.t += dt; G.speed = Math.min(430, 220 + G.t * 5); const px = G.x; G.x += G.speed * dt; this.roofGen(G);
    const wx = G.x + G.cx, r = this.roofUnder(G, wx);
    if (!G.ground){ G.vy -= 1900 * dt; G.y += G.vy * dt; if (r && G.vy <= 0 && G.y <= r.h && G.y > r.h - 26){ G.y = r.h; G.vy = 0; G.ground = true; } }
    else if (!r){ G.ground = false; G.vy = 0; }
    else if (r.h > G.y + 2){ if (r.h - G.y <= 26) G.y = r.h; else G.over = true; } // ступенька вверх — шагнуть, высокая стена — споткнуться
    else if (r.h < G.y){ G.ground = false; }
    if (r && !G.ground && G.y < r.h - 26 && px + G.cx < r.x0) G.over = true; // врезался в стену соседней крыши
    if (G.y < -160) G.over = true; G.score = Math.floor(G.x / 10); },

});
