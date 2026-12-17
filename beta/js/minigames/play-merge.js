/* Мини-игра «Игрушки» (слияние). Пункт 19: вынесено из minigames/wave7.js без изменений поведения. */
const MERGE_TOYS = [ { n:Tr('Клубок'), c:'#E86A86' }, { n:Tr('Мышка'), c:'#9C8A6E' }, { n:Tr('Пёрышко'), c:'#8FC9E8' }, { n:Tr('Мячик'), c:'#F5C04A' }, { n:Tr('Рыбка'), c:'#5BB8B0' },
  { n:Tr('Дразнилка'), c:'#C9B8F0' }, { n:Tr('Когтеточка'), c:'#C98A4B' }, { n:Tr('Домик'), c:'#F08A4B' }, { n:Tr('Башня'), c:'#5B4BC4' } ];
Object.assign(Play, {
  /* ======== Игрушки (слияние): поле 5×5 ======== */
  mergeNew(){ return { b: Array(25).fill(-1), score: 0, over: false, best: 0 }; },
  mergeSpawn(G, rng = Math.random){ const free = G.b.map((v, i) => v < 0 ? i : -1).filter(i => i >= 0); if (!free.length || G.over) return -1;
    const i = free[(rng() * free.length) | 0]; G.b[i] = rng() < .85 ? 0 : 1; this.mergeCheck(G); return i; },
  /** Соединить: игрушка из a переходит в b, если они одинаковые и не высшей ступени. */
  mergeTap(G, a, b){ if (G.over || a === b || G.b[a] < 0 || G.b[a] !== G.b[b] || G.b[a] >= MERGE_TOYS.length - 1) return false;
    const k = G.b[a] + 1; G.b[b] = k; G.b[a] = -1; G.score += 5 * 2 ** k; G.best = Math.max(G.best, k); this.mergeCheck(G); return true; },
  mergeCheck(G){ if (G.b.some(v => v < 0)) return; const seen = {}; G.over = !G.b.some(v => v < MERGE_TOYS.length - 1 && (seen[v] = (seen[v] || 0) + 1) >= 2); },

});
