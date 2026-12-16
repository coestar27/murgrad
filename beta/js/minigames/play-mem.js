/* Мини-игра «Пары». Пункт 19: вынесено из minigames/wave7.js без изменений поведения. */
const MEM_SIZES = [[4, 3], [4, 4], [5, 4]];
Object.assign(Play, {
  /* ======== Пары ======== */
  memNew(level = 0, seed = 1){ const [w, h] = MEM_SIZES[Math.min(level, MEM_SIZES.length - 1)], n = w * h / 2, R = mulberry32(seed);
    const cards = []; for (let i = 0; i < n; i++) cards.push(i, i); for (let i = cards.length - 1; i > 0; i--){ const j = (R() * (i + 1)) | 0; [cards[i], cards[j]] = [cards[j], cards[i]]; }
    return { w, h, n, cards, open: [], done: Array(cards.length).fill(false), moves: 0, pairs: 0, over: false, score: 0, level }; },
  /** Открыть карточку. Возвращает 'open' | 'pair' | 'miss' (две разные — их закроет memHide). */
  memFlip(G, i){ if (G.over || !isInt(i, 0, G.cards.length - 1) || G.done[i] || G.open.includes(i) || G.open.length >= 2) return null;
    G.open.push(i); if (G.open.length < 2) return 'open'; G.moves++; const [a, b] = G.open;
    if (G.cards[a] === G.cards[b]){ G.done[a] = G.done[b] = true; G.open = []; G.pairs++; if (G.pairs === G.n){ G.over = true; G.score = Math.max(10, Math.round(G.n * 60 * (1 + G.level * .3) - (G.moves - G.n) * 8)); } return 'pair'; }
    return 'miss'; },
  memHide(G){ G.open = []; },
});
