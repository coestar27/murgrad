/* Этап 4 (ночь 16.12): «Игровой дворик» — три мини-игры волны 4: «Котопад» (падают и сливаются котики), «Котята 2048», «Котики по корзинкам».
   Состояние — необязательное поле S.play (создаётся само): рекорды, пройденные уровни, задание дня (по желанию, без серий), коды друзей.
   Награды скромные и с потолком за партию — дворик для удовольствия, а не для заработка (рыбалка остаётся выгоднее). */
const PLAY_GAMES = {
  drop:{ name:Tr('Котопад'), icon:'🐱', text:Tr('Роняй котиков в коробку. Два одинаковых встретились — получился котик побольше. Не дай коробке переполниться!') },
  g2048:{ name:Tr('Котята 2048'), icon:'🧶', text:Tr('Сдвигай котят пальцем. Два одинаковых сливаются в старшего. Дорасти до Царь-кота!') },
  sort:{ name:Tr('Котики по корзинкам'), icon:'🧺', text:Tr('Разложи котиков по корзинкам — в каждой должны оказаться коты одного окраса.') },
};
// «Котопад»: размеры и цвета котиков по ступеням (0 — самый маленький). Очки за слияние — по ступени результата.
const DROP_TIERS = [
  { r:13, c:'#F5D7A8', n:Tr('Крошка') }, { r:17, c:'#F08A4B', n:Tr('Рыжик') }, { r:22, c:'#9C8A6E', n:Tr('Полосатик') }, { r:27, c:'#3A3048', n:Tr('Уголёк') }, { r:33, c:'#E6E0EC', n:Tr('Снежок') },
  { r:40, c:'#E86A86', n:Tr('Клубничка') }, { r:47, c:'#8FC9E8', n:Tr('Голубчик') }, { r:55, c:'#C9B8F0', n:Tr('Сирень') }, { r:63, c:'#F5C04A', n:Tr('Золотце') }, { r:72, c:'#5BB8B0', n:Tr('Царь-кот') } ];
// «Котята 2048»: имена плиток по степени двойки
const K2048 = ['', Tr('Комочек'), Tr('Пушок'), Tr('Котёнок'), Tr('Шалун'), Tr('Мурлыка'), Tr('Усач'), Tr('Хвостик'), Tr('Котофей'), Tr('Барон'), Tr('Граф'), Tr('Царь-кот'), Tr('Легенда')];
const SORT_COLORS = ['#F08A4B', '#3A3048', '#F2EEE6', '#9C8A6E', '#8FC9E8', '#E86A86', '#5BB8B0', '#F5C04A']; // окрасы легко различить

const Play = {
  st(){ if (!S) return null; if (!isObj(S.play)) S.play = {}; const p = S.play;
    if (!isObj(p.best)) p.best = {}; if (!isObj(p.n)) p.n = {}; if (!isInt(p.sortLv, 0, 9999)) p.sortLv = 0; if (!Array.isArray(p.friends)) p.friends = [];
    if (!isObj(p.task)) p.task = { d:'', done:0 }; return p; },
  B(){ return BALANCE.play; },
  /** Конец партии: рекорд, монеты (с потолком), опыт династии за новый рекорд, задание дня. */
  finish(game, score){ const p = this.st(), B = this.B(); if (!PLAY_GAMES[game] || !isNum(score, 0, 1e9)) return { error:Tr('Нет такой игры.') };
    score = Math.floor(score); const rec = score > (p.best[game] || 0); if (rec) p.best[game] = score; p.n[game] = (p.n[game] || 0) + 1;
    const base = Math.min(B.cap[game], Math.floor(score / B.per[game])); let coins = DayCap.take(game, base); const cut = base - coins, t = this.task(); let task = false; // правки 2.2: дневной предел игры
    if (t.g === game && !t.done && score >= t.need){ p.task = { d: t.d, done: 1 }; coins += B.task; task = true; } // задание дня не урезается
    if (coins) Economy.addCoins(coins); if (rec && score > 0) Dynasty.add('game'); Save.schedule(); return { score, rec, coins, task, cut, base }; },
  /** Задание дня (по желанию): одна игра и цель; ничего не сгорает, серий нет. */
  task(day = Casino.today()){ const p = this.st(), ids = Object.keys(PLAY_GAMES), h = W3.hash(day + 'play'), g = ids[h % ids.length];
    const need = { drop:600, g2048:1500, sort:1 }[g]; return { d: day, g, need, done: p.task.d === day && p.task.done ? 1 : 0 }; },

  /* ======== Котята 2048 ======== */
  g2048New(rng = Math.random){ const g = { b: Array(16).fill(0), score: 0, over: false, won: false }; this.g2048Spawn(g, rng); this.g2048Spawn(g, rng); return g; },
  g2048Spawn(g, rng = Math.random){ const free = g.b.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (!free.length) return false; g.b[free[(rng() * free.length) | 0]] = rng() < .9 ? 1 : 2; return true; },
  /** Сдвиг: dir 0 — влево, 1 — вправо, 2 — вверх, 3 — вниз. Значения плиток — степени двойки (1 = 2, 2 = 4 …). */
  g2048Move(g, dir, rng = Math.random){ if (g.over) return false; let moved = false, gain = 0;
    for (let k = 0; k < 4; k++){ const idx = [0, 1, 2, 3].map(j => dir < 2 ? k * 4 + (dir === 0 ? j : 3 - j) : (dir === 2 ? j : 3 - j) * 4 + k);
      const line = idx.map(i => g.b[i]).filter(Boolean), out = [];
      for (let j = 0; j < line.length; j++){ if (line[j] === line[j + 1]){ out.push(line[j] + 1); gain += 2 ** (line[j] + 1); if (line[j] + 1 >= 11) g.won = true; j++; } else out.push(line[j]); }
      while (out.length < 4) out.push(0); idx.forEach((i, j) => { if (g.b[i] !== out[j]) moved = true; g.b[i] = out[j]; }); }
    if (!moved) return false; g.score += gain; this.g2048Spawn(g, rng); g.over = !this.g2048CanMove(g); return true; },
  g2048CanMove(g){ for (let i = 0; i < 16; i++){ if (!g.b[i]) return true; if (i % 4 < 3 && g.b[i] === g.b[i + 1]) return true; if (i < 12 && g.b[i] === g.b[i + 4]) return true; } return false; },

  /* ======== Котики по корзинкам ======== */
  /** Уровень: окрасов 3..7, корзинок = окрасов + 2, по 4 кота. Собирается из решённого состояния обратными ходами — всегда решаем. */
  sortLevel(n){ const colors = Math.min(7, 3 + Math.floor(n / 3)), B = colors + 2, cap = 4, R = mulberry32((n * 7919 + 17) >>> 0);
    const b = Array.from({ length: B }, (_, i) => i < colors ? Array(cap).fill(i) : []);
    for (let step = 0, tries = 0; step < 60 + n * 12 && tries < 20000; tries++){ const from = (R() * B) | 0, to = (R() * B) | 0; if (from === to) continue;
      const F = b[from], T = b[to]; if (!F.length || T.length >= cap) continue; const x = F[F.length - 1];
      if (F.length > 1 && F[F.length - 2] !== x) continue; // обратный ход допустим, только если в прямом он был бы разрешён
      T.push(F.pop()); step++; }
    if (this.sortDone({ b, cap })) return this.sortLevel(n + 1000); return { n, b, cap, moves: 0, hist: [] }; },
  sortCan(L, from, to){ const F = L.b[from], T = L.b[to]; if (!F || !T || from === to || !F.length || T.length >= L.cap) return false; return !T.length || T[T.length - 1] === F[F.length - 1]; },
  /** Ход: переносим верхнего кота (и всех таких же под ним, сколько влезет). */
  sortMove(L, from, to){ if (!this.sortCan(L, from, to)) return 0; const F = L.b[from], T = L.b[to], x = F[F.length - 1]; let k = 0;
    while (F.length && F[F.length - 1] === x && T.length < L.cap){ T.push(F.pop()); k++; } L.moves++; L.hist.push([from, to, k]); return k; },
  sortUndo(L){ const h = L.hist.pop(); if (!h) return false; const [from, to, k] = h; for (let i = 0; i < k; i++) L.b[from].push(L.b[to].pop()); L.moves++; return true; },
  sortDone(L){ return L.b.every(x => !x.length || (x.length === L.cap && x.every(v => v === x[0]))); },
  /** Уровень пройден: монеты только за первый раз (переигрывать можно просто так). */
  sortWin(n){ const p = this.st(), B = this.B(), first = n >= p.sortLv; if (first) p.sortLv = n + 1; p.best.sort = Math.max(p.best.sort || 0, p.sortLv); p.n.sort = (p.n.sort || 0) + 1;
    let coins = first ? B.sortCoins : 0; const t = this.task(); let task = false; if (t.g === 'sort' && !t.done){ p.task = { d: t.d, done: 1 }; coins += B.task; task = true; }
    if (coins) Economy.addCoins(coins); if (first) Dynasty.add('game'); Save.schedule(); return { first, coins, task, score: p.sortLv, rec: first }; },

  /* ======== Котопад: простая физика кругов (без библиотек) ======== */
  dropNew(rng = Math.random){ return { W: 300, H: 420, top: 70, bodies: [], score: 0, next: (rng() * 4) | 0, cur: (rng() * 4) | 0, over: false, t: 0, warn: 0, merges: 0, id: 0 }; },
  dropAdd(D, x, rng = Math.random){ if (D.over) return null; const T = DROP_TIERS[D.cur]; x = Math.max(T.r, Math.min(D.W - T.r, x));
    const b = { id: ++D.id, x, y: T.r + 4, vx: 0, vy: 0, k: D.cur, r: T.r, born: D.t }; D.bodies.push(b); D.cur = D.next; D.next = (rng() * 4) | 0; return b; },
  /** Шаг физики dt (сек). Возвращает список слияний [{x, y, k}] для эффектов. */
  dropStep(D, dt = 1 / 60){ if (D.over) return []; D.t += dt; const g = 900, out = [], B = D.bodies;
    for (const b of B){ b.vy += g * dt; b.vx *= .995; b.x += b.vx * dt; b.y += b.vy * dt;
      if (b.x < b.r){ b.x = b.r; b.vx = Math.abs(b.vx) * .3; } if (b.x > D.W - b.r){ b.x = D.W - b.r; b.vx = -Math.abs(b.vx) * .3; }
      if (b.y > D.H - b.r){ b.y = D.H - b.r; b.vy = -Math.abs(b.vy) * .2; b.vx *= .92; } }
    for (let it = 0; it < 4; it++) for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++){ const a = B[i], c = B[j]; if (a.dead || c.dead) continue;
      const dx = c.x - a.x, dy = c.y - a.y, d2 = dx * dx + dy * dy, rr = a.r + c.r; if (d2 >= rr * rr) continue; const d = Math.sqrt(d2) || .01;
      if (a.k === c.k && a.k < DROP_TIERS.length - 1){ a.dead = c.dead = true; const k = a.k + 1, n = { id: ++D.id, x: (a.x + c.x) / 2, y: (a.y + c.y) / 2, vx: 0, vy: -40, k, r: DROP_TIERS[k].r, born: D.t };
        B.push(n); D.score += (k + 1) * (k + 2); D.merges++; out.push({ x: n.x, y: n.y, k }); continue; }
      if (a.k === c.k && a.k === DROP_TIERS.length - 1){ a.dead = c.dead = true; D.score += 500; out.push({ x: (a.x + c.x) / 2, y: (a.y + c.y) / 2, k: a.k, big: true }); continue; } // два Царь-кота уходят с почётом
      const nx = dx / d, ny = dy / d, ov = (rr - d) / 2, ma = a.r * a.r, mc = c.r * c.r, s = ma + mc;
      a.x -= nx * ov * 2 * mc / s; a.y -= ny * ov * 2 * mc / s; c.x += nx * ov * 2 * ma / s; c.y += ny * ov * 2 * ma / s;
      const rv = (c.vx - a.vx) * nx + (c.vy - a.vy) * ny; if (rv < 0){ const imp = -1.2 * rv / s; a.vx -= imp * mc * nx; a.vy -= imp * mc * ny; c.vx += imp * ma * nx; c.vy += imp * ma * ny; } }
    D.bodies = B.filter(b => !b.dead);
    for (const b of D.bodies){ b.x = Math.max(b.r, Math.min(D.W - b.r, b.x)); if (b.y > D.H - b.r){ b.y = D.H - b.r; if (b.vy > 0) b.vy = 0; } } // стенки — после столкновений, чтобы никто не вылез
    // переполнение: кто-то из «старых» котиков долго выше линии
    const high = D.bodies.some(b => D.t - b.born > 1.2 && b.y - b.r < D.top); D.warn = high ? D.warn + dt : 0; if (D.warn > 2 || D.bodies.some(b => b.y + b.r < 0 && D.t - b.born > .5)) D.over = true;
    return out; },
  /** Проверка поля S.play в сохранении. */
  /* (правки 2.2: дневной предел — объект DayCap ниже, поле S.daycap) */
  valid(p){ if (p == null) return true; if (!isObj(p)) return false; const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
    return Object.keys(p).every(k => ['best', 'n', 'sortLv', 'friends', 'task'].includes(k))
      && (p.best == null || (isObj(p.best) && Object.entries(p.best).every(([k, v]) => own(PLAY_GAMES, k) && isInt(v, 0, 1e9))))
      && (p.n == null || (isObj(p.n) && Object.entries(p.n).every(([k, v]) => own(PLAY_GAMES, k) && isInt(v, 0, 1e9))))
      && (p.sortLv == null || isInt(p.sortLv, 0, 9999))
      && (p.task == null || (isObj(p.task) && typeof p.task.d === 'string' && p.task.d.length <= 12 && isInt(p.task.done, 0, 1)))
      && (p.friends == null || (Array.isArray(p.friends) && p.friends.length <= 8 && p.friends.every(f => isObj(f) && typeof f.name === 'string' && f.name.length <= 24 && isObj(f.b) && Object.entries(f.b).every(([k, v]) => own(PLAY_GAMES, k) && isInt(v, 0, 1e9))))); },
  /** Код рекордов для друга: имя и рекорды, больше ничего. */
  code(){ const p = this.st(); if (!Object.keys(p.best).length) return null; const name = sanitizeText(S.playerName || (Cats.list().find(c => c.home === 'house') || {}).name || Tr('Друг'), 24);
    return 'MGP1-' + W3.b64(JSON.stringify({ n: name, b: p.best })); },
  addFriend(code){ code = String(code || '').trim(); if (code.length > 400 || !/^MGP1-[A-Za-z0-9+/=_-]+$/.test(code)) return { error:Tr('Это не код рекордов.') };
    let o; try { o = JSON.parse(W3.unb64(code.slice(5))); } catch (e) { return { error:Tr('Код повреждён.') }; }
    if (!isObj(o) || Object.keys(o).some(k => !['n', 'b'].includes(k)) || typeof o.n !== 'string' || !isObj(o.b)) return { error:Tr('Код повреждён.') };
    const b = {}; for (const [k, v] of Object.entries(o.b)){ if (!Object.prototype.hasOwnProperty.call(PLAY_GAMES, k) || !isNum(v, 0, 1e9)) return { error:Tr('Код повреждён.') }; b[k] = Math.floor(v); }
    const name = sanitizeText(o.n, 24) || Tr('Друг'), p = this.st(); p.friends = [{ name, b }, ...p.friends.filter(f => f.name !== name)].slice(0, 8); Save.schedule(); return { name, b }; },
};

/* Правки 2.2: мягкий дневной предел монет для мини-игр и рыбной лавки. Необязательное поле S.daycap = { d: 'ГГГГ-М-Д', g: { игра: монет }, fish: монет }.
   День — по реальной дате (Casino.today), переключатель суток его не сбрасывает. Все числа — в BALANCE.daycap. */
const DayCap = {
  B(){ return BALANCE.daycap; },
  st(day = Casino.today()){ if (!isObj(S.daycap) || S.daycap.d !== day) S.daycap = { d: day, g: {}, fish: 0 }; if (!isObj(S.daycap.g)) S.daycap.g = {}; return S.daycap; },
  used(key){ const s = this.st(); return Math.max(0, key === 'fish' ? s.fish || 0 : s.g[key] || 0); },
  left(key){ return Math.max(0, this.B().full - this.used(key)); },
  /** Сколько заплатят за coins монет сейчас (ничего не записывает). */
  quote(key, coins){ coins = Math.max(0, Math.floor(coins || 0)); if (!coins) return 0; const full = Math.min(this.left(key), coins), rest = coins - full;
    return full + (rest ? Math.max(1, Math.floor(rest * this.B().rest)) : 0); },
  /** Засчитать coins монет и вернуть, сколько выплатить. */
  take(key, coins){ const pay = this.quote(key, coins), s = this.st(), n = Math.max(0, Math.floor(coins || 0));
    if (key === 'fish') s.fish = Math.min(1e6, (s.fish || 0) + n); else s.g[key] = Math.min(1e6, (s.g[key] || 0) + n); return pay; },
  text(key){ const F = this.B().full; return Tr(`Сегодня по полной цене: {a} из {F}`, { a: Math.min(F, this.used(key)), F }); },
  valid(v){ if (v == null) return true; const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
    return isObj(v) && Object.keys(v).every(k => ['d', 'g', 'fish'].includes(k)) && typeof v.d === 'string' && v.d.length <= 12 && (v.fish == null || isInt(v.fish, 0, 1e6))
      && (v.g == null || (isObj(v.g) && Object.entries(v.g).every(([k, n]) => (own(PLAY_GAMES, k) || k === 'match') && isInt(n, 0, 1e6)))); }, // игра 4.3: + «Сокровища» (match)
};
