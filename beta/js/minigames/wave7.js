/* Этап 7 (ночь 16.12): волна 7 — ещё семь мини-игр «Игрового дворика». Логика отдельно от экранов (проверяется тестами).
   Общие рекорды, монеты (с потолком за партию), опыт за рекорд и задание дня — через Play.finish (этап 4). Новых полей сохранения нет. */
Object.assign(PLAY_GAMES, {
  merge:{ name:'Игрушки', icon:'🧸', text:'Доставай игрушки и соединяй две одинаковые — получится игрушка получше. Поле заполнилось и соединять нечего — конец.' },
  roof:{ name:'Бег по крышам', icon:'🏠', text:'Кот бежит по крышам Мурграда. Нажимай, чтобы прыгать через промежутки. Чем дальше — тем больше очков.' },
  rhythm:{ name:'Мурлыкающий оркестр', icon:'🎵', text:'Ноты падают на три дорожки. Нажимай дорожку, когда нота у черты, — коты споют: мурчание, мяу и высокое мяу.' },
  race:{ name:'Кошачьи бега', icon:'🏁', text:'Выбери кота и подбадривай его на забеге. Нажимай, когда полоска сил зелёная: устал — бежит медленнее.' },
  laser:{ name:'Лазерная указка', icon:'🔴', text:'Веди пальцем красную точку — кот бежит за ней и собирает звёздочки. Вазы лучше обходить. 40 секунд.' },
  hide:{ name:'Где кот?', icon:'🔍', text:'Кот спрятался! Иногда из укрытия мелькает кончик хвоста. Найди кота — он спрячется снова, укрытий станет больше. Три промаха — конец.' },
  mem:{ name:'Пары', icon:'🃏', text:'Переворачивай карточки и находи пары одинаковых котиков. Чем меньше ходов — тем больше очков.' },
});
Object.assign(BALANCE.play.per, { merge:30, roof:40, rhythm:150, race:15, laser:8, hide:6, mem:20 });
Object.assign(BALANCE.play.cap, { merge:30, roof:30, rhythm:30, race:12, laser:20, hide:25, mem:25 });
const PLAY_TASK_NEED = { merge:300, roof:400, rhythm:2500, race:200, laser:120, hide:80, mem:300 };
(function(){ const t = Play.task.bind(Play); Play.task = function(day){ const r = t(day); if (r.need == null) r.need = PLAY_TASK_NEED[r.g] || 1; return r; }; })();
const MERGE_TOYS = [ { n:'Клубок', c:'#E86A86' }, { n:'Мышка', c:'#9C8A6E' }, { n:'Пёрышко', c:'#8FC9E8' }, { n:'Мячик', c:'#F5C04A' }, { n:'Рыбка', c:'#5BB8B0' },
  { n:'Дразнилка', c:'#C9B8F0' }, { n:'Когтеточка', c:'#C98A4B' }, { n:'Домик', c:'#F08A4B' }, { n:'Башня', c:'#5B4BC4' } ];
const MEM_SIZES = [[4, 3], [4, 4], [5, 4]];

Object.assign(Play, {
  /* ======== Игрушки (слияние): поле 5×5 ======== */
  mergeNew(){ return { b: Array(25).fill(-1), score: 0, over: false, best: 0 }; },
  mergeSpawn(G, rng = Math.random){ const free = G.b.map((v, i) => v < 0 ? i : -1).filter(i => i >= 0); if (!free.length || G.over) return -1;
    const i = free[(rng() * free.length) | 0]; G.b[i] = rng() < .85 ? 0 : 1; this.mergeCheck(G); return i; },
  /** Соединить: игрушка из a переходит в b, если они одинаковые и не высшей ступени. */
  mergeTap(G, a, b){ if (G.over || a === b || G.b[a] < 0 || G.b[a] !== G.b[b] || G.b[a] >= MERGE_TOYS.length - 1) return false;
    const k = G.b[a] + 1; G.b[b] = k; G.b[a] = -1; G.score += 5 * 2 ** k; G.best = Math.max(G.best, k); this.mergeCheck(G); return true; },
  mergeCheck(G){ if (G.b.some(v => v < 0)) return; const seen = {}; G.over = !G.b.some(v => v < MERGE_TOYS.length - 1 && (seen[v] = (seen[v] || 0) + 1) >= 2); },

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

  /* ======== Мурлыкающий оркестр ======== */
  rhyNew(seed = 1, secs = 40, bpm = 104){ const R = mulberry32(seed), beat = 60 / bpm, notes = []; let t = 2;
    while (t < secs){ const r = R(); if (r < .72){ notes.push({ t, lane: (R() * 3) | 0, hit: 0 }); if (r < .12 && t > 8) notes.push({ t: t + beat / 2, lane: (R() * 3) | 0, hit: 0 }); } t += r < .25 ? beat / 2 : beat; }
    return { notes, score: 0, combo: 0, maxCombo: 0, perfect: 0, good: 0, miss: 0, secs, over: false }; },
  /** Нажатие дорожки в момент t (сек): ближайшая нота этой дорожки в окне ±0,16 с. */
  rhyHit(G, lane, t){ let best = null; for (const n of G.notes) if (!n.hit && n.lane === lane && Math.abs(n.t - t) < .16 && (!best || Math.abs(n.t - t) < Math.abs(best.t - t))) best = n;
    if (!best){ G.combo = 0; return null; } const p = Math.abs(best.t - t) < .07; best.hit = p ? 2 : 1; if (p) G.perfect++; else G.good++;
    G.combo++; G.maxCombo = Math.max(G.maxCombo, G.combo); const pts = (p ? 100 : 50) + Math.min(G.combo, 20) * 2; G.score += pts; return { judge: p ? 'perfect' : 'good', pts, note: best }; },
  rhyTick(G, t){ let m = 0; for (const n of G.notes) if (!n.hit && n.t < t - .16){ n.hit = -1; G.miss++; G.combo = 0; m++; } if (t > G.secs + 1) G.over = true; return m; },

  /* ======== Кошачьи бега ======== */
  raceNew(seed = 1){ const R = mulberry32(seed), riv = SHOW_RIVALS.slice(0, 4).map((r, i) => ({ name: typeof r === 'string' ? r : r.name || 'Соперник', d: 0, v: 9.2 + R() * 1.4 + i * .05, wob: R() * 6 }));
    return { R, me: { d: 0, v: 8.2, st: 1 }, riv, t: 0, len: 100, over: false, place: 0, score: 0, taps: 0, good: 0 }; },
  /** Подбодрить: если сил больше 0,35 — рывок; иначе кот устаёт сильнее. */
  raceTap(G){ if (G.over) return null; G.taps++; const m = G.me; if (m.st > .35){ m.v = Math.min(14, m.v + 1.3); m.st -= .22; G.good++; return 'good'; } m.st = Math.max(0, m.st - .1); m.v = Math.max(6, m.v - .8); return 'tired'; },
  raceStep(G, dt = 1 / 30){ if (G.over) return; G.t += dt; const m = G.me; m.st = Math.min(1, m.st + dt * .32); m.v += (8.2 - m.v) * dt * .6; m.d += m.v * dt;
    for (const r of G.riv) r.d += (r.v + Math.sin(G.t * 1.3 + r.wob) * .6) * dt;
    if (m.d >= G.len || G.t > 40){ G.over = true; G.place = 1 + G.riv.filter(r => r.d > m.d || (r.d >= G.len && m.d < G.len)).length; G.score = [0, 300, 200, 130, 70, 30][G.place] + Math.max(0, Math.round((20 - G.t) * 5)); } },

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

  /* ======== Где кот? ======== */
  hideNew(seed = 1){ const G = { R: mulberry32(seed), lv: 0, found: 0, miss: 0, score: 0, over: false, spots: 0, at: 0, opened: [] }; this.hideRound(G); return G; },
  hideRound(G){ G.spots = Math.min(15, 6 + G.lv * 1); G.at = (G.R() * G.spots) | 0; G.opened = []; },
  hideTap(G, i){ if (G.over || !isInt(i, 0, G.spots - 1) || G.opened.includes(i)) return null;
    if (i === G.at){ G.found++; G.lv++; G.score += 10 + G.lv * 2; this.hideRound(G); return 'found'; }
    G.opened.push(i); G.miss++; if (G.miss >= 3) G.over = true; return 'empty'; },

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
