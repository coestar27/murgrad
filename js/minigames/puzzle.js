/* =====================================================================
   7. ГОЛОВОЛОМКИ И ЗАКАЗЫ — этапы 2 и 4
   ===================================================================== */
/* Единый движок головоломок: библиотека (книга, сторож, свечи), порт (крысы), пекарня (тесто).
   Пара котов: у каждого свои черты, переключение бесплатно. Поражений нет.
   rule — правило «странного заказа»: hush (сторож просыпается от тишины), slide (скользкий причал), sticky (липкое тесто). */
const Puzzle = {
  parse(L){ const t = L.map.map(r => r.split('')), starts = [], rats = [], dough = [], crates = [], goods = [], stalls = [], keys = []; let g = null;
    t.forEach((r, y) => r.forEach((c, x) => {
      if (c === 'S' || c === 'T' || c === 'U'){ starts['STU'.indexOf(c)] = [x, y]; r[x] = '.'; } // U — третий кот («Кошачья команда», пункт 21)
      else if (c === 'G'){ g = [x, y]; r[x] = '.'; }
      else if (c === 'r'){ rats.push([x, y]); r[x] = '.'; }
      else if (c === 'd'){ dough.push([x, y, 0]); r[x] = '.'; }
      else if (c === 'x'){ crates.push([x, y]); r[x] = '.'; } // ящик: ловкий перепрыгивает, сильный двигает
      else if (c === 'g'){ goods.push([x, y]); r[x] = '.'; } // рынок: товар на полу
      else if (c === 'm') stalls.push([x, y]); // рынок: пустой прилавок (не проходим)
      else if (c === 'k'){ keys.push([x, y]); r[x] = '.'; } })); // ключ: открывает одну дверь D
    if (L.patrol && L.patrol.length) g = L.patrol[0].slice(); // сторож с маршрутом обхода
    return { tiles: t, starts, guard: g, rats, dough, crates, goods, stalls, keys, w: t[0].length, h: t.length }; },
  /** acts — черты одного кота (массив) или пары ([[…], […]]). */
  init(L, acts){ const P = this.parse(L), list = Array.isArray(acts[0]) ? acts : [acts];
    const cats = P.starts.map((s, i) => ({ x: s[0], y: s[1], carry: 0, acts: new Set(list[Math.min(i, list.length - 1)] || []) }));
    return { L, P, rule: L.rule || '', cats, a: 0, moves: 0, guard: P.guard ? P.guard.slice() : [-9, -9], away: !P.guard, open: [],
      rats: P.rats.map(r => r.slice()), dough: P.dough.map(d => d.slice()), crates: P.crates.map(c => c.slice()),
      goods: P.goods.map(g => g.slice()), stalls: P.stalls.map(m => [m[0], m[1], 0]), keys: P.keys.map(k => k.slice()), held: 0, won: false, log: [] }; },
  cur(st){ return st.cats[st.a]; },
  tile(st, x, y){ if (x < 0 || y < 0 || x >= st.P.w || y >= st.P.h) return '#';
    if (st.open.includes(x + ',' + y)) return '.'; if (!st.away && st.guard[0] === x && st.guard[1] === y) return 'G';
    if (st.crates.some(c => c[0] === x && c[1] === y)) return 'x'; return st.P.tiles[y][x]; },
  crateAt(st, x, y){ return st.crates.findIndex(c => c[0] === x && c[1] === y); },
  walk(c){ return c === '.' || c === 'B' || c === '='; },
  ratAt(st, x, y){ return st.rats.findIndex(r => r[0] === x && r[1] === y); },
  doughAt(st, x, y){ return st.dough.findIndex(d => d[0] === x && d[1] === y); },
  goodAt(st, x, y){ return st.goods.findIndex(g => g[0] === x && g[1] === y); },
  keyAt(st, x, y){ return st.keys.findIndex(k => k[0] === x && k[1] === y); },
  stallAt(st, x, y){ return st.stalls.findIndex(m => m[0] === x && m[1] === y); },
  /** Сколько товаров кот несёт за раз: сильный — два, остальные — один. */
  carryCap(C){ return C.acts.has('shove') ? 2 : 1; },
  catAt(st, x, y, skip){ return st.cats.findIndex((c, i) => i !== skip && c.x === x && c.y === y); },
  /** Клетка свободна для крысы или теста. */
  free(st, x, y){ return this.walk(this.tile(st, x, y)) && this.ratAt(st, x, y) < 0 && this.doughAt(st, x, y) < 0 && this.goodAt(st, x, y) < 0 && this.catAt(st, x, y, -1) < 0; },
  nearGuard(st, x, y){ return !st.away && Math.abs(st.guard[0] - x) + Math.abs(st.guard[1] - y) === 1; },
  sneaky(c){ return c.acts.has('sneak') || c.acts.has('read'); },
  /** Доступные действия активного кота. Цель указана клеткой (x,y), если она есть. */
  options(st){ const out = [], C = this.cur(st), has = a => C.acts.has(a), D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    for (const [dx, dy] of D){ const x = C.x + dx, y = C.y + dy, c = this.tile(st, x, y), di = this.doughAt(st, x, y);
      if (this.catAt(st, x, y, st.a) >= 0) continue;
      if (di >= 0){ if (st.rule !== 'sticky' && this.free(st, x + dx, y + dy)) out.push({ t:'push', x, y, dx, dy }); }
      else if (this.walk(c) || (c === '~' && has('swim'))) out.push({ t:'move', x, y, dx, dy }); // водоплавающий плывёт по воде
      if (c === 'x' && has('shove') && this.free(st, x + dx, y + dy) && this.tile(st, x + dx, y + dy) !== '=') out.push({ t:'shove', x, y, dx, dy }); // сильный двигает ящик
      if ((has('jump') || has('jump2')) && ('cGx~'.includes(c) || di >= 0)){ const x2 = x + dx, y2 = y + dy;
        if (this.walk(this.tile(st, x2, y2)) && this.doughAt(st, x2, y2) < 0 && this.catAt(st, x2, y2, st.a) < 0) out.push({ t:'jump', x:x2, y:y2, dx, dy }); }
      if (c === 'c' && (has('smother') || has('warm'))) out.push({ t:'smother', x, y });
      if (di >= 0 && !st.dough[di][2] && has('smother')) out.push({ t:'fluff', x, y });
      if (c === 'h' && (has('search') || has('see') || has('read'))) out.push({ t:'search', x, y });
      if (c === 'D' && st.held > 0) out.push({ t:'unlock', x, y });
      if (c === 'm' && C.carry > 0){ const si = this.stallAt(st, x, y); if (si >= 0 && !st.stalls[si][2]) out.push({ t:'drop', x, y }); }
    }
    if (has('warm') && D.some(([dx, dy]) => { const i = this.doughAt(st, C.x + dx, C.y + dy); return i >= 0 && !st.dough[i][2]; })) out.push({ t:'warm' });
    if (!st.away){ if (has('meow')) out.push({ t:'meow' }); else if (has('knock') || has('command')) out.push({ t:'knock' }); }
    if (st.rats.length && (has('meow') || has('command'))) out.push({ t:'scare' });
    if (st.cats.length > 1) out.push({ t:'switch' });
    return out; },
  /** Испуганные крысы (кот рядом и не тихий) отбегают на клетку: прямо от кота, иначе вбок. */
  flee(st, C){ for (const r of st.rats){ const dx = r[0] - C.x, dy = r[1] - C.y; if (Math.abs(dx) + Math.abs(dy) !== 1) continue;
      for (const [ex, ey] of [[dx, dy], [dy, dx], [-dy, -dx]]) if (this.free(st, r[0] + ex, r[1] + ey)){ r[0] += ex; r[1] += ey; break; } } },
  /** «МЯУ» в порту: крысы на одной линии с котом убегают от него до первого препятствия. */
  scare(st, C){ for (const r of st.rats){ if (r[0] !== C.x && r[1] !== C.y) continue;
      const ex = Math.sign(r[0] - C.x), ey = Math.sign(r[1] - C.y); while (this.free(st, r[0] + ex, r[1] + ey)){ r[0] += ex; r[1] += ey; } } },
  /** Применить действие. Поражений нет: разбуженный сторож мягко относит кота ко входу. */
  apply(st, o){ st.log.push(o); if (o.t === 'switch'){ st.a = (st.a + 1) % st.cats.length; return 'switch'; }
    st.moves++; let ev = o.t; const C = this.cur(st);
    if (o.t === 'move' || o.t === 'jump' || o.t === 'push' || o.t === 'shove'){ const ox = C.x, oy = C.y;
      if (o.t === 'push'){ const d = st.dough[this.doughAt(st, o.x, o.y)]; d[0] += o.dx; d[1] += o.dy; if (this.tile(st, d[0], d[1]) === '=') d[2] = 1; }
      if (o.t === 'shove'){ const k = st.crates[this.crateAt(st, o.x, o.y)]; k[0] += o.dx; k[1] += o.dy; ev = 'shove'; }
      C.x = o.x; C.y = o.y;
      if (st.rule === 'slide' && o.t === 'move' && st.P.tiles[C.y][C.x] !== '~') while (this.ratAt(st, C.x, C.y) < 0){ const nx = C.x + o.dx, ny = C.y + o.dy;
        if (!this.walk(this.tile(st, nx, ny)) || this.doughAt(st, nx, ny) >= 0 || this.catAt(st, nx, ny, st.a) >= 0) break; C.x = nx; C.y = ny;
        if (this.goodAt(st, nx, ny) >= 0 || this.keyAt(st, nx, ny) >= 0) break; } // товар и ключ останавливают скольжение
      if (st.rule === 'sticky' && o.t === 'move'){ const di = this.doughAt(st, ox - o.dx, oy - o.dy);
        if (di >= 0){ const d = st.dough[di]; d[0] = ox; d[1] = oy; if (this.tile(st, ox, oy) === '=') d[2] = 1; ev = 'pull'; } }
      const ri = this.ratAt(st, C.x, C.y); if (ri >= 0){ st.rats.splice(ri, 1); ev = 'catch'; }
      const gi = this.goodAt(st, C.x, C.y); if (gi >= 0 && C.carry < this.carryCap(C)){ st.goods.splice(gi, 1); C.carry++; ev = 'pick'; }
      const ki = this.keyAt(st, C.x, C.y); if (ki >= 0){ st.keys.splice(ki, 1); st.held++; ev = 'key'; }
      const sn = this.sneaky(C), wakes = st.rule === 'hush' ? sn : !sn;
      if (this.nearGuard(st, C.x, C.y) && wakes){ const s = st.P.starts[st.a]; C.x = s[0]; C.y = s[1]; ev = 'woke'; }
      else if (st.rats.length && !sn && st.rule !== 'slide') this.flee(st, C);
    }
    else if (o.t === 'smother' || o.t === 'search') st.open.push(o.x + ',' + o.y);
    else if (o.t === 'fluff') st.dough[this.doughAt(st, o.x, o.y)][2] = 1;
    else if (o.t === 'drop'){ st.stalls[this.stallAt(st, o.x, o.y)][2] = 1; C.carry--; }
    else if (o.t === 'unlock'){ st.open.push(o.x + ',' + o.y); st.held--; }
    // сторож с маршрутом: после каждого хода делает шаг по кругу; заметил не тихого кота рядом — относит ко входу
    if (st.L.patrol && !st.away){ const R = st.L.patrol, p = R[st.moves % R.length]; st.guard = p.slice();
      const d = Math.abs(C.x - p[0]) + Math.abs(C.y - p[1]), sn = this.sneaky(C);
      if (d <= 1 && (st.rule === 'hush' ? sn : !sn)){ const s0 = st.P.starts[st.a]; C.x = s0[0]; C.y = s0[1]; ev = 'woke'; } }
    else if (o.t === 'warm'){ for (const d of st.dough) if (Math.abs(d[0] - C.x) + Math.abs(d[1] - C.y) === 1) d[2] = 1; }
    else if (o.t === 'meow' || o.t === 'knock') st.away = true;
    else if (o.t === 'scare') this.scare(st, C);
    if (this.isWon(st)){ st.won = true; ev = 'win'; }
    return ev; },
  isWon(st){ const b = st.L.building;
    if (b === 'port') return !st.rats.length;
    if (b === 'bakery') return st.dough.every(d => d[2]);
    if (b === 'market') return st.stalls.every(m => m[2]);
    return st.cats.some(c => st.P.tiles[c.y][c.x] === 'B'); },
  stars(L, moves){ return moves <= L.par[3] ? 3 : moves <= L.par[2] ? 2 : 1; },
  key(st){ return [st.a, st.cats.map(c => c.x + ',' + c.y + ',' + (c.carry || 0)).join(':'), st.goods.map(g => g.join(',')).sort().join(';'), st.stalls.map(m => m[2]).join(''), st.keys.map(k => k.join(',')).join(';') + ':' + st.held, st.L.patrol ? st.moves % st.L.patrol.length : '', st.away ? 1 : 0, st.open.slice().sort().join(';'),
    st.rats.map(r => r.join(',')).sort().join(';'), st.dough.map(d => d.join(',')).sort().join(';'), st.crates.map(c => c.join(',')).sort().join(';')].join('|'); },
  clone(st){ return { ...st, cats: st.cats.map(c => ({ ...c })), guard: st.guard.slice(), open: st.open.slice(), rats: st.rats.map(r => r.slice()),
    dough: st.dough.map(d => d.slice()), crates: st.crates.map(c => c.slice()), goods: st.goods.map(g => g.slice()), stalls: st.stalls.map(m => m.slice()), keys: st.keys.map(k => k.slice()), log: st.log.slice() }; },
  /** Кратчайшее решение из текущего положения (подсказка «первый ход» и проверка проходимости).
      Переключение между котами бесплатно, поэтому обход идёт слоями по числу ходов. */
  solve(L, acts, from, cap = 300000){ const s0 = from ? this.clone(from) : this.init(L, acts); const base = s0.moves; s0.log = [];
    let layer = [s0]; const seen = new Set([this.key(s0)]);
    while (layer.length && seen.size < cap){ const next = [];
      for (let i = 0; i < layer.length; i++){ const st = layer[i];
        for (const o of this.options(st)){ const n = this.clone(st); this.apply(n, o); if (n.won) return { moves: n.moves - base, path: n.log };
          const k = this.key(n); if (!seen.has(k)){ seen.add(k); (o.t === 'switch' ? layer : next).push(n); } } }
      layer = next; }
    return null; },
};
