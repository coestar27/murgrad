/* Дополнение 2 (Б2): «Три в ряд» — «Кошачьи сокровища» (в кафе «Сливки»). Поле 8×8, 6 видов фишек.
   Ряд из 4 — «молния» (сносит свой ряд), из 5 — «клубок-бомба» (сносит все фишки одного цвета), буквой Г/Т — «взрыв» 3×3.
   Каскады: очки за фишку растут с каждым звеном цепочки. Если ходов нет — поле перемешивается само. */
const MATCH = {
  gems: [ { id:'fish', name:Tr('Рыбка'), c:'#8FC9E8', d:'#4F93BD' }, { id:'yarn', name:Tr('Клубок'), c:'#F2A3B5', d:'#E86A86' }, { id:'paw', name:Tr('Лапка'), c:'#B3A8F0', d:'#5B4BC4' },
    { id:'bowl', name:Tr('Мисочка'), c:'#F7B07A', d:'#F08A4B' }, { id:'bell', name:Tr('Колокольчик'), c:'#F8D77A', d:'#D9A23A' }, { id:'bow', name:Tr('Бантик'), c:'#9ADBC0', d:'#3FA885' } ],
  W:8, H:8, point:10, special:50, hintSec:6, hintCurious:3.5,
  // уровни с целью: score — набрать очки, collect — собрать фишки (индексы в gems). Награда — монеты; иногда декор.
  levels: [ { name:Tr('Разминка'), moves:18, goal:{ score:1200 }, coins:BALANCE.income.match[0] }, { name:Tr('Рыбный день'), moves:18, goal:{ collect:{ 0:18 } }, coins:BALANCE.income.match[1] },
    { name:Tr('Клубочный переполох'), moves:16, goal:{ collect:{ 1:16, 5:10 } }, coins:BALANCE.income.match[2] }, { name:Tr('Лапки повсюду'), moves:16, goal:{ score:2600 }, coins:BALANCE.income.match[3] },
    { name:Tr('Звон колокольчиков'), moves:15, goal:{ collect:{ 4:20 } }, coins:BALANCE.income.match[4] }, { name:Tr('Большой обед'), moves:15, goal:{ collect:{ 3:14, 0:14 } }, coins:BALANCE.income.match[5] },
    { name:Tr('Каскадный мастер'), moves:14, goal:{ score:4200 }, coins:BALANCE.income.match[6] }, { name:Tr('Кошачий клад'), moves:14, goal:{ score:5200 }, coins:BALANCE.income.match[7] } ],
  decorChance:.25, relaxPer:400, relaxMax:30, // расслабленный режим: монета за каждые 400 очков (не больше 30 за заход)
};
const Match3 = {
  /** Новое поле без готовых совпадений и хотя бы с одним ходом. */
  create(rng = Math.random, mode = 'relax', level = 0){ const st = { g: new Array(64), rng, nid: 1, score: 0, mode, level, moves: mode === 'level' ? MATCH.levels[level].moves : Infinity, collected: {}, combo: 0, specials: 0, shuffles: 0 };
    for (let i = 0; i < 64; i++){ let c; do { c = (rng() * 6) | 0; } while (this._wouldMatch(st, i, c)); st.g[i] = { id: st.nid++, c, s: null }; }
    if (!this.hasMove(st)) this.shuffle(st); return st; },
  _wouldMatch(st, i, c){ const x = i % 8, y = (i / 8) | 0, G = st.g, col = j => G[j] && !G[j].s ? G[j].c : -9;
    return (x >= 2 && col(i - 1) === c && col(i - 2) === c) || (y >= 2 && col(i - 8) === c && col(i - 16) === c); },
  color(st, i){ const g = st.g[i]; return g && g.s !== 'bomb' ? g.c : -1; },
  /** Все ряды из 3+ одного цвета: [{ cells, dir, c }]. */
  runs(st){ const out = [];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8;){ const c = this.color(st, y * 8 + x); let k = x + 1; while (k < 8 && c >= 0 && this.color(st, y * 8 + k) === c) k++;
      if (c >= 0 && k - x >= 3) out.push({ dir: 'h', c, cells: Array.from({ length: k - x }, (_, j) => y * 8 + x + j) }); x = k; }
    for (let x = 0; x < 8; x++) for (let y = 0; y < 8;){ const c = this.color(st, y * 8 + x); let k = y + 1; while (k < 8 && c >= 0 && this.color(st, k * 8 + x) === c) k++;
      if (c >= 0 && k - y >= 3) out.push({ dir: 'v', c, cells: Array.from({ length: k - y }, (_, j) => (y + j) * 8 + x) }); y = k; }
    return out; },
  adj(a, b){ const ax = a % 8, ay = (a / 8) | 0, bx = b % 8, by = (b / 8) | 0; return Math.abs(ax - bx) + Math.abs(ay - by) === 1; },
  _swap(st, a, b){ const t = st.g[a]; st.g[a] = st.g[b]; st.g[b] = t; },
  /** Можно ли так походить (не меняя поле). */
  canSwap(st, a, b){ if (!this.adj(a, b) || !st.g[a] || !st.g[b]) return false; if (st.g[a].s === 'bomb' || st.g[b].s === 'bomb') return true;
    this._swap(st, a, b); const ok = this.runs(st).length > 0; this._swap(st, a, b); return ok; },
  findMove(st){ for (let i = 0; i < 64; i++) for (const j of [i + 1, i + 8]) if (j < 64 && this.adj(i, j) && this.canSwap(st, i, j)) return [i, j]; return null; },
  hasMove(st){ return !!this.findMove(st); },
  snap(st){ return st.g.map(g => g ? { ...g } : null); },
  /** Ход: возвращает null (ход не годится, поле не меняется) или фазы анимации [{ type, board, cleared, gain, combo }]. */
  play(st, a, b){ if (st.over || st.moves <= 0 || !this.canSwap(st, a, b)) return null;
    this._swap(st, a, b); const phases = [{ type: 'swap', board: this.snap(st), cleared: [], gain: 0 }]; st.combo = 0; if (st.mode === 'level') st.moves--;
    let forced = null; const A = st.g[a], B = st.g[b];
    if (A.s === 'bomb' || B.s === 'bomb'){ const bomb = A.s === 'bomb' ? a : b, other = bomb === a ? b : a, oc = st.g[other].s === 'bomb' ? -2 : st.g[other].c;
      forced = new Set([bomb]); for (let i = 0; i < 64; i++) if (oc === -2 || (st.g[i] && st.g[i].s !== 'bomb' && st.g[i].c === oc)) forced.add(i); }
    for (let guard = 0; guard < 60; guard++){ const step = this._resolve(st, forced, [a, b]); forced = null; if (!step) break; phases.push(step); }
    if (!this.hasMove(st)){ this.shuffle(st); phases.push({ type: 'shuffle', board: this.snap(st), cleared: [], gain: 0 }); }
    this._checkEnd(st); return phases; },
  /** Одно звено каскада: совпадения → особые фишки → взрывы → падение и новые фишки. */
  _resolve(st, forced, swapCells){ const runs = this.runs(st); if (!runs.length && !forced) return null;
    st.combo++; const clear = new Set(forced || []), make = new Map();
    // группы рядов одного цвета с общими клетками (для Г/Т)
    const groups = []; for (const r of runs){ const hit = groups.filter(g => g.c === r.c && r.cells.some(c => g.cells.has(c)));
      const ng = { c: r.c, cells: new Set(r.cells), runs: [r] }; for (const g of hit){ g.cells.forEach(c => ng.cells.add(c)); ng.runs.push(...g.runs); groups.splice(groups.indexOf(g), 1); } groups.push(ng); }
    for (const g of groups){ g.cells.forEach(c => clear.add(c)); const max = Math.max(...g.runs.map(r => r.cells.length)), hv = g.runs.some(r => r.dir === 'h') && g.runs.some(r => r.dir === 'v');
      const kind = max >= 5 ? 'bomb' : hv ? 'blast' : max === 4 ? 'line' : null; if (!kind) continue;
      let pivot = swapCells && swapCells.find(c => g.cells.has(c)); if (pivot == null && hv){ const h = g.runs.find(r => r.dir === 'h'), v = g.runs.find(r => r.dir === 'v'); pivot = h.cells.find(c => v.cells.includes(c)); }
      if (pivot == null){ const lr = g.runs.find(r => r.cells.length === max); pivot = lr.cells[lr.cells.length >> 1]; }
      const dir = (g.runs.find(r => r.cells.includes(pivot) && r.cells.length === max) || g.runs[0]).dir; make.set(pivot, { kind, c: g.c, dir }); }
    // особые фишки среди убираемых срабатывают (цепочкой)
    const queue = [...clear]; const fired = new Set();
    while (queue.length){ const i = queue.pop(), g = st.g[i]; if (!g || !g.s || fired.has(i)) continue; fired.add(i);
      const add = j => { if (j >= 0 && j < 64 && !clear.has(j)){ clear.add(j); queue.push(j); } }, x = i % 8, y = (i / 8) | 0;
      if (g.s === 'line'){ if (g.dir === 'v') for (let k = 0; k < 8; k++) add(k * 8 + x); else for (let k = 0; k < 8; k++) add(y * 8 + k); }
      if (g.s === 'blast') for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (x + dx >= 0 && x + dx < 8 && y + dy >= 0 && y + dy < 8) add((y + dy) * 8 + x + dx);
      if (g.s === 'bomb' && !forced){ const cnt = {}; st.g.forEach(h => { if (h && !h.s) cnt[h.c] = (cnt[h.c] || 0) + 1; }); const cc = g.c >= 0 && g.c < 6 ? g.c : +Object.keys(cnt)[0];
        st.g.forEach((h, j) => { if (h && !h.s && h.c === cc) add(j); }); }
      st.specials++; }
    const cleared = []; let n = 0;
    for (const i of clear){ const g = st.g[i]; if (!g) continue; cleared.push(g.id); n++; if (!g.s || g.s !== 'bomb') st.collected[g.c] = (st.collected[g.c] || 0) + 1; st.g[i] = null; }
    for (const [i, m] of make) st.g[i] = { id: st.nid++, c: m.kind === 'bomb' ? m.c : m.c, s: m.kind, dir: m.dir, born: true };
    const gain = n * MATCH.point * st.combo + fired.size * MATCH.special; st.score += gain;
    // падение и новые фишки сверху
    for (let x = 0; x < 8; x++){ const col = []; for (let y = 7; y >= 0; y--) if (st.g[y * 8 + x]) col.push(st.g[y * 8 + x]);
      for (let y = 7, k = 0; y >= 0; y--, k++) st.g[y * 8 + x] = col[k] || { id: st.nid++, c: (st.rng() * 6) | 0, s: null, fresh: true }; }
    const board = this.snap(st); st.g.forEach(g => { if (g){ delete g.fresh; delete g.born; } });
    return { type: 'clear', board, cleared, gain, combo: st.combo, made: [...make.values()].map(m => m.kind) }; },
  shuffle(st){ st.shuffles++; for (let t = 0; t < 200; t++){ const cols = st.g.map(g => g.c);
      for (let i = 63; i > 0; i--){ const j = (st.rng() * (i + 1)) | 0; [cols[i], cols[j]] = [cols[j], cols[i]]; }
      st.g.forEach((g, i) => { g.c = cols[i]; }); if (!this.runs(st).length && this.hasMove(st)) return; }
    const fresh = this.create(st.rng, st.mode, st.level); st.g = fresh.g; st.nid = Math.max(st.nid, fresh.nid) + 64; st.g.forEach(g => g.id += st.nid); },
  goalLeft(st){ if (st.mode !== 'level') return null; const G = MATCH.levels[st.level].goal;
    if (G.score) return { score: Math.max(0, G.score - st.score) }; const out = {}; for (const [c, n] of Object.entries(G.collect)) out[c] = Math.max(0, n - (st.collected[c] || 0)); return out; },
  goalDone(st){ const L = this.goalLeft(st); return !!L && Object.values(L).every(v => v === 0); },
  _checkEnd(st){ if (st.mode !== 'level') return; if (this.goalDone(st)) st.over = 'win'; else if (st.moves <= 0) st.over = 'out'; },
  /** Итог: монеты (и иногда декор), лучший счёт. Без наказаний за проигрыш. */
  finish(st, rng = Math.random){ const M = S.match, res = { coins: 0, decor: null, best: false }; let firstWin = false;
    if (st.score > (M.best || 0)){ M.best = st.score; res.best = true; if (typeof Dynasty !== 'undefined') Dynasty.add('match', st.score); }
    if (st.mode === 'level'){ const L = MATCH.levels[st.level], k = String(st.level), first = !M.lv[k];
      if (st.over === 'win'){ M.lv[k] = Math.max(M.lv[k] || 0, st.score); res.coins = first ? L.coins : Math.ceil(L.coins / 3); firstWin = first; if (first) Dynasty.add('matchLevel');
        if (rng() < MATCH.decorChance){ const d = Casino.decorPrize(rng); if (d){ S.decor.owned[d] = (S.decor.owned[d] || 0) + 1; res.decor = d; } } } }
    else res.coins = Math.min(MATCH.relaxMax, Math.floor(st.score / MATCH.relaxPer));
    // игра 4.3: дневной предел, как в других мини-играх (DayCap, ключ match); первый проход уровня не урезается
    if (res.coins && !firstWin && typeof DayCap !== 'undefined'){ res.full = res.coins; res.coins = DayCap.take('match', res.coins); res.cut = res.full - res.coins; }
    if (res.coins) Economy.addCoins(res.coins); M.games = Math.min(1e7, (M.games || 0) + 1); Save.schedule(); return res; },
  levelOpen(i){ return i === 0 || !!S.match.lv[String(i - 1)] || Dev.on(); },
};
/** Фишка «Кошачьих сокровищ» в SVG. */
function drawGem(c, s, dir){ const G = MATCH.gems[c] || MATCH.gems[0], O = THEME.outline, st = (f, w = 3) => `fill="${f}" stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const icon = {
    fish: `<path d="M12 25 Q22 12 34 22 L42 15 L40 25 L42 35 L34 28 Q22 38 12 25 Z" ${st(G.c)}/><circle cx="19" cy="23" r="2.2" fill="${O}"/>`,
    yarn: `<circle cx="25" cy="25" r="14" ${st(G.c)}/><path d="M13 21 Q25 16 37 24 M14 30 Q25 24 36 31 M20 12 Q30 22 26 38" fill="none" stroke="${G.d}" stroke-width="2.4"/><path d="M36 33 Q44 40 40 44" fill="none" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`,
    paw: `<ellipse cx="25" cy="30" rx="10" ry="8.5" ${st(G.c)}/><circle cx="14" cy="19" r="4.4" ${st(G.c, 2.6)}/><circle cx="21" cy="13" r="4.4" ${st(G.c, 2.6)}/><circle cx="29" cy="13" r="4.4" ${st(G.c, 2.6)}/><circle cx="36" cy="19" r="4.4" ${st(G.c, 2.6)}/>`,
    bowl: `<path d="M9 24 H41 Q40 39 25 39 Q10 39 9 24 Z" ${st(G.c)}/><path d="M14 24 Q16 16 22 18 Q26 12 31 18 Q36 16 36 24" ${st('#C98F5A', 2.6)}/>`,
    bell: `<path d="M14 34 Q14 14 25 13 Q36 14 36 34 Z" ${st(G.c)}/><circle cx="25" cy="37" r="3.6" ${st(G.d, 2.4)}/><path d="M22 10 Q25 6 28 10" fill="none" stroke="${O}" stroke-width="2.6"/>`,
    bow: `<path d="M25 25 L10 15 L10 35 Z M25 25 L40 15 L40 35 Z" ${st(G.c)}/><circle cx="25" cy="25" r="5" ${st(G.d, 2.6)}/>`,
  }[G.id];
  let sp = '';
  if (s === 'line') sp = dir === 'v' ? `<path d="M25 3 V47" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/><path d="M25 3 L20 9 M25 3 L30 9 M25 47 L20 41 M25 47 L30 41" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`
    : `<path d="M3 25 H47" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/><path d="M3 25 L9 20 M3 25 L9 30 M47 25 L41 20 M47 25 L41 30" stroke="${O}" stroke-width="2.4" stroke-linecap="round"/>`;
  if (s === 'blast') sp = `<circle cx="25" cy="25" r="21" fill="none" stroke="#F5C04A" stroke-width="4" stroke-dasharray="5 4"/>`;
  if (s === 'bomb') return `<svg viewBox="0 0 50 50"><circle cx="25" cy="25" r="17" fill="url(#gbomb)" stroke="${O}" stroke-width="3"/><defs><linearGradient id="gbomb" x1="0" x2="1"><stop offset="0" stop-color="#F2A3B5"/><stop offset=".33" stop-color="#F8D77A"/><stop offset=".66" stop-color="#9ADBC0"/><stop offset="1" stop-color="#B3A8F0"/></linearGradient></defs><path d="M12 20 Q25 13 38 22 M12 30 Q25 23 38 31 M20 9 Q31 24 26 41" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M37 13 L43 7" stroke="${O}" stroke-width="3" stroke-linecap="round"/><path d="M44 3 l1.5 3 3 1.5 -3 1.5 -1.5 3 -1.5 -3 -3 -1.5 3 -1.5 z" fill="#F5C04A"/></svg>`;
  return `<svg viewBox="0 0 50 50">${icon}${sp}</svg>`; }
