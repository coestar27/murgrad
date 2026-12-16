/* Мини-игра «Где кот?». Пункт 19: вынесено из minigames/wave7.js без изменений поведения. */
Object.assign(Play, {
  /* ======== Где кот? ======== */
  hideNew(seed = 1){ const G = { R: mulberry32(seed), lv: 0, found: 0, miss: 0, score: 0, over: false, spots: 0, at: 0, opened: [] }; this.hideRound(G); return G; },
  hideRound(G){ G.spots = Math.min(15, 6 + G.lv * 1); G.at = (G.R() * G.spots) | 0; G.opened = []; },
  hideTap(G, i){ if (G.over || !isInt(i, 0, G.spots - 1) || G.opened.includes(i)) return null;
    if (i === G.at){ G.found++; G.lv++; G.score += 10 + G.lv * 2; this.hideRound(G); return 'found'; }
    G.opened.push(i); G.miss++; if (G.miss >= 3) G.over = true; return 'empty'; },

});
