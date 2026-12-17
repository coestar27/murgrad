/* ---------- Этап 6: декор питомника ----------
   S.decor.owned — сколько куплено, S.decor.placed — что стоит в комнатах.
   Волна 1: свободная расстановка. Запись { i: предмет, r: комната, x, y: точка опоры в координатах комнаты 360×270, f: 1 — отражён }.
   Точка опоры напольного предмета — середина там, где он касается пола; настенного — середина его нижнего края.
   Рисунок предмета — в рамке 60×52, опора в ней — (30, 46). Глубина: что ниже (больше y), то ближе. */
const ROOM_ZONE = { wall:{ y0:24, y1:100 }, floor:{ y0:124, y1:264 }, W:360, grid:6 };
/* Размеры для расстановки: w — ширина, d — глубина на полу, h — высота (для настенных), place — wall | floor | rug.
   Остальным предметам — DECOR_FIT_DEF. Ковры (rug) лежат под всем и могут перекрываться. */
const DECOR_FIT_DEF = { w:50, d:16, h:40, place:'floor' };
const DECOR_FIT = { rug:{ w:58, d:22, place:'rug' }, sunspot:{ w:54, d:18, place:'rug' }, flowerbed:{ w:56, d:18, place:'rug' },
  mouse:{ w:20, d:10 }, ball:{ w:18, d:10 }, cactus:{ w:22, d:12 }, butterfly:{ w:20, d:10 }, feather:{ w:20, d:10 }, yarnbig:{ w:28, d:14 }, snowman:{ w:20, d:12 },
  stocking:{ w:26, d:12 }, lamp:{ w:24, d:12 }, globe:{ w:30, d:12 }, bag:{ w:36, d:14 }, potbig:{ w:42, d:16 }, barrel:{ w:42, d:16 }, gramophone:{ w:38, d:14 },
  plant:{ w:40, d:14 }, candles:{ w:36, d:12 }, yarn:{ w:52, d:16 }, tunnel:{ w:56, d:18 }, wardrobe:{ w:50, d:18 }, bed:{ w:56, d:18 }, stovebed:{ w:56, d:18 } };
/* Где была середина старого рисунка в клетке (для миграции клеток в координаты: предмет остаётся на том же месте). */
const DECOR_ART_CX = { mouse:44, ball:46, yarnbig:44, feather:50, butterfly:46, snowman:45, stocking:40 };
/* Где середина рисунка сейчас (для отрисовки). Волна 1: все рисунки перерисованы и отцентрованы по x = 30. */
const DECOR_DRAW_CX = {};
/* Волна 1: как коты пользуются вещами. pose — поза на предмете; pair — двое помещаются рядом (спят вместе);
   perch — точка «наверху» (шкаф, полка, камин); near — кот садится рядом и смотрит [dx, dy, поза] (рыбки, фонтанчик, огонь). */
const DECOR_USE = {
  tower:{ pose:'perch' }, ladder:{ pose:'perch' }, slide:{ pose:'perch' }, stool:{ pose:'perch' }, books:{ pose:'perch' }, stump:{ pose:'perch' },
  wallshelf:{ pose:'perch' }, stepshelf:{ pose:'perch' }, bridge:{ pose:'perch' }, scratch:{ pose:'bat' }, scratchboard:{ pose:'bat' },
  bed:{ pair:true }, rug:{ pair:true }, sofa:{ pair:true }, heartbed:{ pair:true }, boatbed:{ pair:true }, grassbed:{ pair:true }, cloudrug:{ pair:true },
  shellrug:{ pair:true }, leafrug:{ pair:true }, blanket:{ pair:true }, sunspot:{ pair:true }, stovebed:{ pair:true }, flowerbed:{ pair:true }, beanbag:{ pair:true },
  wardrobe:{ perch:[30, -20] }, bookshelf:{ perch:[30, -2] }, drawer:{ perch:[30, -6] }, chest:{ perch:[30, 14] }, hearth:{ perch:[30, 0], near:[0, 16, 'curl'] },
  aquarium:{ near:[-36, 4, 'watch'] }, fountain:{ near:[-28, 4, 'watch'] }, bowls:{ near:[-30, 2, 'watch'] }, radio:{ near:[-30, 4, 'curl'] }, globe:{ near:[-26, 4, 'watch'] },
};
const Decor = {  cells(){ return CONFIG.room.cols * CONFIG.room.rows; },
  /** Центр старой клетки c → точка опоры (для миграции и старого кода). */
  cellPos(c, id){ const C = CONFIG.room; return { x: (c % C.cols) * 60 + (DECOR_ART_CX[id] || 30), y: 112 + Math.floor(c / C.cols) * 52 + 46 }; },
  cx(id){ return DECOR_DRAW_CX[id] || 30; },
  /** Сдвиг рисунка предмета в комнате: transform для группы. */
  tf(p){ const cx = this.cx(p.i); return p.f ? `translate(${p.x + cx} ${p.y - 46}) scale(-1 1)` : `translate(${p.x - cx} ${p.y - 46})`; },
  fit(id){ const d = DECOR[id] || {}; return { ...DECOR_FIT_DEF, ...(DECOR_FIT[id] || {}), ...(d.fit || {}) }; },
  kind(id){ return this.fit(id).place; },
  inRoom(r = 'living'){ return S.decor.placed.filter(p => (p.r || 'living') === r); },
  stock(id){ return (S.decor.owned[id] || 0) - S.decor.placed.filter(p => p.i === id).length; },
  /** Предмет в старой клетке c (совместимость). */
  at(c, r = 'living'){ return S.decor.placed.find(p => (p.r || 'living') === r && typeof c === 'number' && (() => { const q = this.cellPos(c, p.i); return q.x === p.x && q.y === p.y; })()) || null; },
  buy(id){ const d = DECOR[id]; if (!d) return { error:Tr('Такого нет.') };
    if ((S.decor.owned[id] || 0) >= CONFIG.room.maxEach) return { error:Tr('Хватит и этих!') };
    if (S.coins < d.price) return { error:Tr(`Нужно {a}. Заказы и коты-работники помогут!`, { a: nw(d.price, 'монета', 'монеты', 'монет') }) };
    Economy.addCoins(-d.price); S.decor.owned[id] = (S.decor.owned[id] || 0) + 1; Save.schedule(); return { ok:true }; },
  snap(v){ const g = ROOM_ZONE.grid; return Math.round(v / g) * g; },
  /** Прямоугольник, который предмет занимает (на полу — след, на стене — сам предмет). */
  box(id, x, y){ const F = this.fit(id); return F.place === 'wall' ? { x0: x - F.w / 2, x1: x + F.w / 2, y0: y - F.h, y1: y } : { x0: x - F.w / 2, x1: x + F.w / 2, y0: y - F.d / 2, y1: y + F.d / 2 }; },
  /** Можно ли поставить предмет id в точку (x, y) комнаты r. skip — запись, которую двигаем (с собой не сравниваем). */
  canAt(id, x, y, r = 'living', skip = null){ if (!DECOR[id] || !ROOMS[r] || !isNum(x, 0, 360) || !isNum(y, 0, 270)) return false;
    const F = this.fit(id), Z = ROOM_ZONE, b = this.box(id, x, y);
    if (b.x0 < 0 || b.x1 > Z.W) return false;
    if (F.place === 'wall'){ if (y > Z.wall.y1 || y - F.h < 2) return false;
      const w = ROOM_WIN[r]; if (w && r !== 'garden' && b.x0 < w[0] + w[2] + 22 && w[0] - 22 < b.x1 && b.y0 < w[1] + w[3] + 12) return false; /* окно (с занавесками) не закрываем */ } else if (y < Z.floor.y0 || y > Z.floor.y1) return false;
    if (F.place === 'rug') return true; // ковры лежат под всем
    for (const p of this.inRoom(r)){ if (p === skip || this.kind(p.i) === 'rug' || (this.kind(p.i) === 'wall') !== (F.place === 'wall')) continue;
      const o = this.box(p.i, p.x, p.y); if (b.x0 < o.x1 && o.x0 < b.x1 && b.y0 < o.y1 && o.y0 < b.y1) return false; }
    return true; },
  /** Ближайшее свободное место (по сетке) к точке (x, y); null — места нет. */
  freeSpot(id, r = 'living', x, y, skip = null){ const F = this.fit(id), Z = ROOM_ZONE, g = Z.grid;
    if (x == null){ // без точки — сначала просторные места по всей комнате (с запасом вокруг), потом ближайшее к середине
      const ys = F.place === 'wall' ? [72, 52, 90] : [228, 186, 150, 258], xs = [60, 300, 180, 120, 240, 30, 330];
      const roomy = (X, Y) => this.canAt(id, X, Y, r, skip) && (F.place === 'rug' || this.inRoom(r).every(p => { if (p === skip || this.kind(p.i) !== F.place) return true;
        const o = this.fit(p.i); return Math.abs(p.x - X) >= (o.w + F.w) / 2 + 14 || Math.abs(p.y - Y) >= (F.place === 'wall' ? (o.h + F.h) / 2 : (o.d + F.d) / 2 + 22); }));
      for (const Y of ys) for (const X of xs) if (roomy(X, Y)) return { x: X, y: Y };
      x = 180; y = F.place === 'wall' ? 70 : 196; }
    x = this.snap(x); y = this.snap(y);
    for (let k = 0; k <= 60; k++) for (let dy = -k; dy <= k; dy++) for (let dx = -k; dx <= k; dx++){ if (Math.max(Math.abs(dx), Math.abs(dy)) !== k) continue;
      const X = x + dx * g, Y = y + dy * g; if (this.canAt(id, X, Y, r, skip)) return { x: X, y: Y }; }
    return null; },
  /** Поставить из кладовки в точку (или в ближайшее свободное место). Возвращает запись или null. */
  put(id, r = 'living', x, y, f = 0){ if (!DECOR[id] || !ROOMS[r] || this.stock(id) < 1) return null;
    let q = x != null && this.canAt(id, this.snap(x), this.snap(y), r) ? { x: this.snap(x), y: this.snap(y) } : this.freeSpot(id, r, x, y); if (!q) return null;
    const e = { i: id, r, x: q.x, y: q.y }; if (f) e.f = 1; S.decor.placed.push(e); Save.schedule(); return e; },
  /** Передвинуть: только если новое место подходит. */
  move(e, x, y){ if (!e || !S.decor.placed.includes(e)) return false; x = this.snap(x); y = this.snap(y);
    if (!this.canAt(e.i, x, y, e.r || 'living', e)) return false; e.x = x; e.y = y; Save.schedule(); return true; },
  flip(e){ if (!e || !S.decor.placed.includes(e)) return false; if (e.f) delete e.f; else e.f = 1; Save.schedule(); return true; },
  /** Убрать в кладовку. */
  stash(e){ if (!e || !S.decor.placed.includes(e)) return null; S.decor.placed = S.decor.placed.filter(x => x !== e); Save.schedule(); return e.i; },
  /** Совместимость со старым кодом и тестами: поставить в клетку c / взять из клетки c. */
  place(id, c, r = 'living'){ if (!(c >= 0 && c < this.cells())) return false; const q = this.cellPos(c, id);
    if (!DECOR[id] || !ROOMS[r] || this.stock(id) < 1 || this.at(c, r) || !this.canAt(id, q.x, q.y, r)) return false; S.decor.placed.push({ i: id, r, x: q.x, y: q.y }); Save.schedule(); return true; },
  take(c, r = 'living'){ const p = this.at(c, r); return p ? this.stash(p) : null; },
  /** Свободная точка пола для кота (не на предмете), детерминированно от R. */
  floorSpot(r, R, taken){ for (let t = 0; t < 30; t++){ const x = 24 + Math.round(R() * 312), y = 150 + Math.round(R() * 108);
      if (taken.some(q => Math.abs(q.x - x) < 34 && Math.abs(q.y - y) < 16)) continue;
      if (this.inRoom(r).some(p => this.kind(p.i) === 'floor' && (() => { const b = this.box(p.i, p.x, p.y); return x > b.x0 - 10 && x < b.x1 + 10 && y > b.y0 - 4 && y < b.y1 + 8; })())) continue;
      return { x, y }; }
    return null; },
  /** Кто где в комнате. Раз в несколько минут коты меняют места (детерминированно для этого отрезка времени).
      Предпочтения — от характера и причуды; иногда кот упрямо сидит на полу. Выход: { cat, x, y — точка лап, sc, use, item, e — запись предмета,
      pose — поза (curl — спит клубком, bat — играет лапой, hide — сидит внутри, perch — сидит наверху, watch — смотрит, sill — на подоконнике,
      groom — умывается, stretch — потягивается, sit — просто сидит), flip — куда смотрит (для пар и «смотрит на предмет»), z — глубина }.
      Волна 1: коты пользуются вещами по-разному: спят вдвоём на больших лежанках, залезают на шкаф и полки, смотрят на рыбок, сидят на подоконнике, играют вдвоём. */
  layout(cats, slot, room = 'living'){
    const here = this.inRoom(room), U = id => ({ ...DECOR[id], ...(DECOR_USE[id] || {}) }), POSE = { sleep:'curl', play:'bat', hide:'hide' };
    const R = mulberry32((slot >>> 0) ^ 0xC0FFEE), C = CONFIG.room, out = [], taken = [], spots = [];
    for (const p of here){ const d = U(p.i);
      if (d.use !== 'beauty' && d.foot) spots.push({ p, use: d.use, pose: d.pose || POSE[d.use], cap: d.pair ? 2 : 1, foot: d.foot, sc: d.sc });
      if (d.perch) spots.push({ p, use: 'perch', pose: 'perch', cap: 1, foot: d.perch, sc: .66 });
      if (d.near) spots.push({ p, use: d.near[2] === 'curl' ? 'sleep' : 'watch', pose: d.near[2], cap: 1, near: d.near, sc: .86 }); }
    const W = ROOM_WIN[room]; if (W && room !== 'garden' && room !== 'attic') spots.push({ p: null, use: 'sill', pose: 'sill', cap: 2, x: W[0] + W[2] / 2, y: W[1] + W[3] + 5, sc: .56 });
    const list = cats.slice().sort((a, b) => (a.id < b.id ? -1 : 1)).map(c => [R(), c]).sort((a, b) => a[0] - b[0]).map(x => x[1]).slice(0, C.maxCats);
    for (const cat of list){
      const w = { sleep:1, play:1, hide:1, perch:.8, watch:1, sill:.7 };
      if (cat.char === 'sleepy' || cat.char === 'calm') w.sleep = 3;
      if (cat.char === 'goof' || cat.char === 'klutz' || cat.char === 'dreamer' || !Cats.isGrown(cat)) w.play = 3;
      if (cat.char === 'sly' || cat.char === 'proud') w.hide = 2.5;
      if (cat.char === 'proud' || cat.char === 'sly') w.perch = 2.5; // гордым — повыше
      if (cat.char === 'dreamer' || cat.char === 'calm') w.sill = 2.5; // мечтателям — у окна
      if (!Cats.isGrown(cat)) w.perch = .3; // котята на шкаф не лазят
      if (cat.quirk === 3){ w.hide = 6; w.sleep = .2; } // «спит только в коробках»
      const opts = spots.filter(s => s.cap > 0 && w[s.use] > 0);
      let pick = null;
      if (opts.length && R() > .2){ let tot = 0; for (const s of opts) tot += w[s.use]; let r = R() * tot;
        for (const s of opts){ r -= w[s.use]; if (r < 0){ pick = s; break; } } pick = pick || opts[opts.length - 1]; }
      if (pick){ pick.cap--; pick.used = (pick.used || 0) + 1; let x, y, flip = null;
        if (pick.p === null){ x = pick.x + (pick.used === 1 ? -14 : 16); y = pick.y; if (pick.used === 2) flip = true; } // подоконник: двое рядом
        else if (pick.near){ const f = pick.p.f ? -1 : 1; x = pick.p.x + pick.near[0] * f; y = pick.p.y + pick.near[1]; flip = pick.near[0] * f > 0; } // смотрит на предмет
        else { const fx = pick.foot[0] - this.cx(pick.p.i); x = pick.p.x + (pick.p.f ? -fx : fx); y = pick.p.y + pick.foot[1] - 46;
          if (pick.used === 2){ const a = out.find(o => o.e === pick.p); if (a){ a.x -= 11; a.flip = false; } x += 11; flip = true; } } // вдвоём: прижались друг к другу
        const q = { x, y }; taken.push(q);
        out.push({ cat, x, y, sc: pick.sc * (pick.used === 2 && pick.use !== 'sill' ? .94 : 1), use: pick.use === 'sill' || pick.use === 'perch' || pick.use === 'watch' ? 'idle' : pick.use, item: pick.p ? pick.p.i : null, e: pick.near ? null : pick.p,
          pose: pick.pose, flip, z: pick.p && !pick.near ? pick.p.y + .01 : pick.p === null ? 100 : y }); continue; }
      // на полу: иногда двое играют вместе, остальные спят, умываются, потягиваются или просто сидят
      const mate = R() < .3 ? out.find(o => !o.item && !o.mate && o.pose !== 'curl') : null;
      if (mate){ const s = mate.x < 180 ? 1 : -1, x = mate.x + 40 * s, y = mate.y + 2;
        if (this.floorFree(room, x, y, taken.filter(q => q !== mate))){ taken.push({ x, y }); mate.pose = 'bat'; mate.use = 'play'; mate.mate = true; mate.flip = s < 0;
          out.push({ cat, x, y, sc: .9, use: 'play', item: null, e: null, pose: 'bat', flip: s > 0, mate: true, z: y }); continue; } }
      const q = this.floorSpot(room, R, taken); if (!q) continue; taken.push(q);
      const k = R(), pose = k < .35 ? 'curl' : k < .55 ? 'groom' : k < .7 ? 'stretch' : 'sit';
      out.push({ cat, x: q.x, y: q.y, sc: .9, use: pose === 'curl' ? 'sleep' : 'idle', item: null, e: null, pose, flip: null, z: q.y });
    }
    return out; },
  /** Свободна ли точка пола для кота. */
  floorFree(r, x, y, taken){ if (x < 24 || x > 336 || y < 140 || y > 262) return false;
    if (taken.some(q => Math.abs(q.x - x) < 30 && Math.abs(q.y - y) < 14)) return false;
    return !this.inRoom(r).some(p => this.kind(p.i) === 'floor' && (() => { const b = this.box(p.i, p.x, p.y); return x > b.x0 - 10 && x < b.x1 + 10 && y > b.y0 - 4 && y < b.y1 + 8; })()); },};
/* Волна 1: рисунки декора в стиле Art — объём (свет слева-сверху, тень справа), блики, текстуры дерева и ткани.
   Рамка 60×52, точка опоры (30, 46) — середина там, где предмет касается пола; все рисунки отцентрованы по x = 30.
   back — за котом, front — перед котом (кот в коробке, на лежанке — между ними). Контактная тень на полу — DECOR_SHADOW. */
/* Общие кисти для рисунков декора (объём, блики, текстуры из набора Art). */
const DART = (() => { const O = THEME.outline, st = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const P = (d, f, w = 3, ex = '') => `<path d="${d}" fill="${f}" ${st(w)}${ex}/>`;
  const SD = d => `<path d="${d}" fill="url(#aSide)"/>`, TP = d => `<path d="${d}" fill="url(#aTop)"/>`, GR = d => `<path d="${d}" fill="url(#aGrain)"/>`, CP = d => `<path d="${d}" fill="url(#aCarpet)"/>`;
  const V = (d, f, w = 3) => P(d, f, w) + SD(d), VT = (d, f, w = 3) => P(d, f, w) + TP(d), W = (d, f, w = 3) => P(d, f, w) + GR(d) + SD(d);
  const RM = (d, w = 2.2, o = .7) => `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
  const L = (d, c, w = 2, o = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
  const HL = (cx, cy, rx, ry, o = .55) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#fff" opacity="${o}"/>`;
  const DK = (d, o = .2) => `<path d="${d}" fill="#2B1F35" opacity="${o}"/>`;
  const rr = (x, y, w, h, r = 3) => `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;
  const el = (cx, cy, rx, ry) => `M${cx - rx} ${cy} A${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A${rx} ${ry} 0 1 0 ${cx - rx} ${cy} Z`;
  const ball = (cx, cy, r, c) => P(el(cx, cy, r, r), c, 2.5) + SD(el(cx, cy, r, r)) + HL(cx - r * .35, cy - r * .4, r * .32, r * .22, .7);
  const star5 = (cx, cy, R, r) => { let d = ''; for (let i = 0; i < 10; i++){ const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r : R; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * q).toFixed(1) + ' ' + (cy + Math.sin(a) * q).toFixed(1); } return d + 'Z'; };
  return { O, st, P, SD, TP, GR, CP, V, VT, W, RM, L, HL, DK, rr, el, ball, star5 }; })();
const DECOR_ART = (() => { const { O, st, P, SD, TP, GR, CP, V, VT, W, RM, L, HL, DK, rr, el, ball, star5 } = DART;
  return {
    box:{ back: P('M8 24 L14 15 H46 L52 24 Z', '#7A4A24') + P('M14 15 L11 4 L45 7 L46 15 Z', '#C48B52', 2.5) + SD('M14 15 L11 4 L45 7 L46 15 Z') + DK('M10 24 L15 17 H45 L50 24 Z', .25),
      front: P('M8 24 L0 33 L9 35 Z', '#C48B52', 2.5) + P('M52 24 L60 33 L51 35 Z', '#B97E47', 2.5) + V(rr(8, 24, 44, 22, 2), '#D9A066') +
        `<rect x="26" y="24" width="8" height="22" fill="#EED2A0" opacity=".85"/>` + L('M13 31 H22 M13 35 H19', '#B9824B', 2) + RM('M11 27.5 H23') + L('M8 24 H52', O, 3) },
    yarn:{ back: W('M6 30 H54 L50 46 H10 Z', '#D99A5B') + L('M8 36 H52 M9 41 H51', '#A86B35', 1.6) + L('M16 30 V46 M26 30 V46 M36 30 V46 M46 30 V46', '#A86B35', 1.2, .6) +
        ball(19, 27, 7, '#E86A86') + L('M14 24 q5 4 10 0 M13 29 q6 4 12 0', '#C9506C', 1.4) + ball(31, 24, 7.5, '#3FA885') + L('M25 22 q6 5 12 0', '#2E8A6C', 1.4) + ball(42, 27, 7, '#5B4BC4') + L('M37 26 q5 4 10 -1', '#463A9E', 1.4),
      front: P('M6 30 H54 L52 35 H8 Z', '#C98A4B', 2.5) + TP('M6 30 H54 L52 35 H8 Z') + L('M50 40 q6 6 0 10', '#F5C04A', 2) },
    plant:{ back: '', front: P('M30 30 C18 22 8 12 14 3 C24 8 28 18 30 30 Z', '#3FA885', 2.5) + P('M30 30 C30 16 36 4 46 2 C50 14 42 24 30 30 Z', '#4DBB94', 2.5) + P('M30 30 C22 28 6 28 2 18 C12 14 24 20 30 30 Z', '#2E8A6C', 2.5) + P('M30 30 C38 26 54 24 58 14 C48 10 36 18 30 30 Z', '#3FA885', 2.5) +
        L('M14 4 Q22 16 30 30 M46 3 Q38 18 30 30 M3 18 Q18 22 30 30 M57 15 Q42 20 30 30', '#24604B', 1.3, .7) + RM('M16 7 q4 6 6 10', 1.6, .55) + RM('M44 6 q-3 5 -5 9', 1.6, .5) +
        V('M17 46 L20 31 H40 L43 46 Z', '#E86A86') + VT(rr(15, 28, 30, 6, 2), '#C9506C', 2.5) + DK('M19 33 H41 L40.5 35 H19.5 Z', .18) + RM('M22 36 L21 43', 2, .5) },
    pillow:{ back: V(rr(4, 24, 52, 22, 10), '#F5C04A') + TP(rr(4, 24, 52, 22, 10)) + CP(rr(6, 26, 48, 18, 9)) + L('M10 30 Q30 26 50 30', '#E0A53A', 2) +
        [18, 30, 42].map(x => `<circle cx="${x}" cy="35" r="1.8" fill="#C98A2E"/>`).join('') + L('M18 35 l-3 -3 M30 35 v-4 M42 35 l3 -3', '#E0A53A', 1.2) + RM('M11 29 q6 -3 14 -3', 2), front: '' },
    rug:{ back: P(el(30, 39, 29, 11), '#5B4BC4') + CP(el(30, 39, 28, 10)) + P(el(30, 39, 21, 7.5), '#7B6BE0', 2) + L(el(30, 39, 13, 4.5), '#F5C04A', 2.2) + `<ellipse cx="30" cy="39" rx="5" ry="1.8" fill="#E86A86"/>` +
        L('M3 41 l-3 2 M6 45 l-2 3 M54 45 l2 3 M57 41 l3 2', O, 1.6) + RM('M10 34 q8 -4 18 -5', 1.6, .45), front: '' },
    scratch:{ back: VT(rr(6, 38, 48, 9, 4.5), '#C98A4B', 3) + GR(rr(6, 38, 48, 9, 4.5)) + V('M23 6 H37 V40 H23 Z', '#E9D7B4') + L('M23 10 L37 13 M23 15 L37 18 M23 20 L37 23 M23 25 L37 28 M23 30 L37 33 M23 35 L37 38', '#B99A6A', 1.6) +
        DK('M33 6 H37 V40 H33 Z', .12) + P(el(30, 7, 17, 6), '#C98A4B') + TP(el(30, 7, 17, 6)) + RM('M16 5 q7 -3 16 -3', 1.8, .6) + L('M44 8 V22', O, 1.6) + ball(44, 24, 3.4, '#E86A86'), front: '' },
    basket:{ back: P(el(30, 30, 26, 9), '#B97A45') + P(el(30, 30, 20, 5.5), '#8FC9E8', 2) + CP(el(30, 30, 19, 5)) + L('M14 29 q8 3 16 0 t16 0', '#fff', 1.4, .6),
      front: P('M4 30 L9 46 Q30 52 51 46 L56 30 Q30 42 4 30 Z', '#D99A5B') + SD('M4 30 L9 46 Q30 52 51 46 L56 30 Q30 42 4 30 Z') +
        L('M7 36 Q30 46 53 36 M8 41 Q30 50 52 41', '#A86B35', 1.6) + L('M13 37 V47 M21 40 V49 M30 41 V50 M39 40 V49 M47 37 V47', '#A86B35', 1.1, .7) + RM('M9 34 q4 3 9 4', 2) },
    bed:{ back: P(el(30, 37, 28, 12), '#E86A86') + P(el(30, 35, 19, 6.5), '#F7C6D2', 2) + CP(el(30, 35, 18, 6)) + TP(el(30, 37, 28, 12)) + RM('M8 33 q6 -6 16 -8', 2, .55),
      front: P('M2 37 Q30 60 58 37 Q30 50 2 37 Z', '#E86A86') + SD('M2 37 Q30 60 58 37 Q30 50 2 37 Z') + L('M8 42 Q30 54 52 42', '#C9506C', 1.4, .7) + RM('M8 41 q8 6 16 7', 2) },
    house:{ back: P('M8 46 V18 L30 4 L52 18 V46 Z', '#3B2E58', 0),
      front: P('M6 46 V16 L30 1 L54 16 V46 Z M18 46 V31 A12 12 0 0 1 42 31 V46 Z', '#F08A4B', 3, ' fill-rule="evenodd"') + SD('M6 46 V16 L30 1 L54 16 V46 Z M18 46 V31 A12 12 0 0 1 42 31 V46 Z') +
        L('M10 26 H16 M44 26 H50 M10 36 H16 M44 36 H50', '#D96F35', 1.6) + `<path d="M1 18 L30 -4 L59 18" fill="none" stroke="#E86A86" stroke-width="6" stroke-linecap="round"/>` + L('M1 18 L30 -4 L59 18', O, 1.6) +
        L('M18 46 V31 A12 12 0 0 1 42 31 V46', O, 3) + DK('M18 31 A12 12 0 0 1 42 31 V34 A12 12 0 0 0 18 34 Z', .3) + `<circle cx="30" cy="12" r="3.4" fill="#FFE59A" ${st(1.6)}/>` + RM('M10 20 V40', 2, .5) },
    tower:{ back: VT(rr(4, 39, 52, 8, 4), '#C98A4B') + GR(rr(4, 39, 52, 8, 4)) + V('M15 -10 H26 V41 H15 Z', '#E9D7B4') + L('M15 -4 L26 -1 M15 4 L26 7 M15 12 L26 15 M15 20 L26 23 M15 28 L26 31 M15 36 L26 39', '#B99A6A', 1.5) +
        V('M38 13 H47 V41 H38 Z', '#E9D7B4') + L('M38 19 L47 22 M38 27 L47 30 M38 35 L47 38', '#B99A6A', 1.5) + VT(rr(31, 8, 26, 7, 3.5), '#C98A4B') +
        P(el(20, -12, 18, 6), '#C98A4B') + TP(el(20, -12, 18, 6)) + CP(el(20, -13, 13, 3.5)) + RM('M5 -14 q8 -3 16 -3', 1.8, .6) + L('M52 15 V26', O, 1.5) + ball(52, 28, 3, '#F5C04A'), front: '' },
    hammock:{ back: L('M4 4 V46 M56 4 V46', O, 4) + L('M4 4 V46 M56 4 V46', '#C98A4B', 2) + `<circle cx="4" cy="4" r="3" fill="#F5C04A" ${st(1.6)}/><circle cx="56" cy="4" r="3" fill="#F5C04A" ${st(1.6)}/>` +
        P('M4 12 Q30 46 56 12 Q30 30 4 12 Z', '#8FC9E8') + CP('M5 13 Q30 44 55 13 Q30 30 5 13 Z') + SD('M4 12 Q30 46 56 12 Q30 30 4 12 Z') + L('M10 18 Q30 40 50 18', '#fff', 2, .7) + L('M8 15 Q30 36 52 15', '#5FA8D0', 1.4, .6) +
        `<ellipse cx="4" cy="46" rx="6" ry="2" fill="#8A5A2E" ${st(2)}/><ellipse cx="56" cy="46" rx="6" ry="2" fill="#8A5A2E" ${st(2)}/>`, front: '' },
    cushions:{ back: VT(rr(5, 34, 50, 12, 6), '#5B4BC4') + CP(rr(6, 35, 48, 10, 5)) + VT(rr(9, 25, 42, 11, 5.5), '#F5C04A') + L('M12 30 H48', '#E0A53A', 1.4, .8) + VT(rr(12, 16, 36, 10, 5), '#E86A86') +
        `<circle cx="30" cy="21" r="1.8" fill="#C9506C"/>` + RM('M16 19 H28', 2) + L('M7 46 l-3 2 M53 46 l3 2', O, 1.4), front: '' },
    suitcase:{ back: V(rr(5, 20, 50, 26, 5), '#B96B4A') + GR(rr(5, 20, 50, 26, 5)) + L('M5 29 H55', '#8A4A30', 2.4) + P(rr(23, 13, 14, 8, 3), 'none', 2.5) +
        `<rect x="14" y="20" width="5" height="26" fill="#8A4A30"/><rect x="41" y="20" width="5" height="26" fill="#8A4A30"/>` + `<circle cx="32" cy="38" r="5" fill="#8FC9E8" ${st(1.6)}/><rect x="22" y="33" width="7" height="9" rx="1.5" fill="#F5C04A" ${st(1.4)}/>` + RM('M9 24 H22', 2),
      front: P(rr(13, 26, 7, 5, 1.5), '#F5C04A', 1.6) + P(rr(40, 26, 7, 5, 1.5), '#F5C04A', 1.6) },
    laundry:{ back: P(el(30, 29, 25, 8), '#FFFFFF', 2.5) + P('M10 28 q6 -9 12 -2 q6 -9 12 0 q6 -7 13 1', '#8FC9E8', 2) + P('M16 29 q4 -6 9 -1', '#F7C6D2', 1.8) + P('M34 29 q5 -7 10 -1', '#F5C04A', 1.8),
      front: P('M4 29 L9 46 H51 L56 29 Q30 40 4 29 Z', '#E3CFA8') + SD('M4 29 L9 46 H51 L56 29 Q30 40 4 29 Z') + L('M7 35 Q30 44 53 35 M8 40 Q30 48 52 40', '#C9A97A', 1.6) +
        L('M14 37 V46 M22 39 V46 M30 40 V46 M38 39 V46 M46 37 V46', '#C9A97A', 1.1, .7) + P('M14 32 q2 -4 6 -2', 'none', 2) + RM('M9 33 q4 2 8 3', 2) },
    stovebed:{ back: V(rr(2, 4, 56, 42, 4), '#F3E6CC') + P(rr(7, 9, 46, 13, 3), '#2B1F35', 2.2) + `<circle cx="18" cy="15.5" r="4" fill="#F08A4B"/><circle cx="42" cy="15.5" r="4" fill="#F08A4B"/>` +
        HL(17, 14, 1.6, 1, .7) + HL(41, 14, 1.6, 1, .7) + L('M8 26 H52', '#C9A97A', 1.6) + `<circle cx="10" cy="5" r="2" fill="#8C82A3"/><circle cx="50" cy="5" r="2" fill="#8C82A3"/>` +
        P(el(30, 40, 24, 8), '#F08A4B') + P(el(30, 38.5, 17, 4.5), '#FFD3A1', 2) + CP(el(30, 38.5, 16, 4)) + RM('M8 38 q6 -4 14 -5', 2, .55), front: '' },
    flowerbed:{ back: [0, 60, 120, 180, 240, 300].map(a => { const x = (30 + Math.cos(a / 57.3) * 18).toFixed(1), y = (40 + Math.sin(a / 57.3) * 7).toFixed(1);
        return P(el(+x, +y, 10, 6), '#FFFFFF', 2.5) + `<ellipse cx="${x}" cy="${y}" rx="6" ry="3" fill="#F7C6D2" opacity=".5"/>`; }).join('') +
        P(el(30, 40, 18, 7), '#F5C04A', 2.5) + CP(el(30, 40, 17, 6)) + TP(el(30, 40, 18, 7)) + RM('M16 38 q6 -3 12 -3', 1.6, .55), front: '' },
    dollbed:{ back: W(rr(5, 12, 8, 34, 2), '#E86A86', 2.5) + W(rr(47, 22, 8, 24, 2), '#E86A86', 2.5) + `<circle cx="9" cy="11" r="4" fill="#F5C04A" ${st(2)}/><circle cx="51" cy="21" r="4" fill="#F5C04A" ${st(2)}/>` +
        VT(rr(8, 31, 44, 10, 3), '#F7C6D2') + CP(rr(9, 32, 42, 8, 3)) + VT(rr(12, 26, 14, 7, 3.5), '#FFFFFF', 2.2),
      front: P('M8 38 H52 L51 44 H9 Z', '#E86A86', 2.5) + L('M12 41 H48', '#F7C6D2', 1.4) },
    sunspot:{ back: Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, x = 30 + Math.cos(a) * 29, y = 40 + Math.sin(a) * 9.5; return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.5" fill="#F5C04A" ${st(1.8)}/>`; }).join('') +
        P(el(30, 40, 27, 9), '#F5C04A') + CP(el(30, 40, 26, 8)) + P(el(30, 40, 17, 5.5), '#FFE59A', 2) + `<path d="M24 40 q6 4 12 0" stroke="${O}" stroke-width="2" fill="none"/><circle cx="25" cy="38" r="1.3" fill="${O}"/><circle cx="35" cy="38" r="1.3" fill="${O}"/>`, front: '' },
    mouse:{ back: '', front: P(el(31, 41, 10, 6), '#A79FB5', 2.5) + SD(el(31, 41, 10, 6)) + P(el(39, 37, 3.4, 3.4), '#F2A3B5', 2) + P(el(36, 36, 3, 3.6), '#C9C2D8', 1.8) +
        `<circle cx="40" cy="41" r="1.2" fill="${O}"/>` + L('M21 42 q-7 3 -10 -2', '#E86A86', 2) + L('M30 35 V30 M27 30 H33', '#F5C04A', 2.2) + HL(27, 38, 3, 1.6, .6) + L('M41 43 l5 1 M41 44 l4 3', O, 1) },
    ball:{ back: '', front: ball(30, 39, 7.5, '#E86A86') + L('M23 37 Q30 44 37 37', '#fff', 2) + L('M24 41 Q30 46 36 41', '#C9506C', 1.4, .8) + `<circle cx="30" cy="31" r="2.6" fill="#F5C04A" ${st(1.4)}/>` },
    feather:{ back: P(el(30, 45, 9, 2.6), '#8A5A2E', 2) + L('M30 45 V6 Q30 1 25 3 Q12 10 16 28', O, 3) + L('M30 45 V6 Q30 1 25 3 Q12 10 16 28', '#C98A4B', 1.4) + L('M16 28 V32', O, 1.4) +
        P('M16 32 q-7 4 -4 12 q7 -4 4 -12 Z', '#8FC9E8', 2) + P('M16 32 q6 4 3 11 q-6 -3 -3 -11 Z', '#E86A86', 2) + L('M15 34 L14 42', '#fff', 1, .7), front: '' },
    tunnel:{ back: P(el(53, 35, 6, 11), '#2B1F35', 2.5), front: P('M4 24 H54 V46 H4 Z', '#3FA885') + SD('M4 24 H54 V46 H4 Z') + TP('M4 24 H54 V30 H4 Z') + L('M14 24 V46 M24 24 V46 M34 24 V46 M44 24 V46', '#2E7A60', 2) +
        L('M9 26 V44 M19 26 V44 M29 26 V44 M39 26 V44 M49 26 V44', '#4DBB94', 1.2, .8) + P(el(4, 35, 6.5, 11.5), '#2E7A60') + P(el(4, 35, 4, 8.5), '#1F3F33', 1.8) + RM('M8 27 H30', 1.8, .5) },
    ladder:{ back: W(rr(3, -12, 7, 58, 2), '#C98A4B', 2.5) + [[9, 38, 32], [17, 18, 32], [23, -2, 32]].map(([x, y, w]) => VT(rr(x, y, w, 7, 3), '#F3E6CC', 2.5) + DK(`M${x + 2} ${y + 7} h${w - 4} v2 h-${w - 4} z`, .25)).join('') +
        L('M53 5 V12', O, 1.4) + ball(53, 14, 3, '#3FA885'), front: '' },
    butterfly:{ back: P(el(30, 45, 8, 2.4), '#8C82A3', 2) + L('M30 45 C30 34 34 24 30 14', O, 2.2) + L('M28 42 q4 -2 4 -6 q-4 -2 -4 -6 q4 -2 4 -6', '#8C82A3', 1.4),
      front: P('M30 13 q-12 -12 -14 2 q9 7 14 -2 Z', '#E86A86', 2) + P('M30 13 q12 -12 14 2 q-9 7 -14 -2 Z', '#F5C04A', 2) + P('M30 13 q-8 2 -9 9 q6 0 9 -9 Z', '#C9506C', 1.6) + P('M30 13 q8 2 9 9 q-6 0 -9 -9 Z', '#E0A53A', 1.6) +
        L('M30 8 V18', O, 2.4) + L('M30 8 l-3 -5 M30 8 l3 -5', O, 1.2) + HL(22, 7, 2.6, 1.6, .6) },
    piano:{ back: V(rr(5, 16, 50, 30, 4), '#E86A86') + GR(rr(5, 16, 50, 30, 4)) + P(rr(9, 20, 42, 11, 1.5), '#FFFFFF', 2) + L('M15 20 V31 M21 20 V31 M27 20 V31 M33 20 V31 M39 20 V31 M45 20 V31', O, 1.4) +
        [13, 19, 31, 37, 43].map(x => `<rect x="${x}" y="20" width="3.6" height="6.5" fill="${O}"/>`).join('') + DK(rr(9, 31, 42, 3, 1), .25) + L('M10 38 H50', '#C9506C', 1.6) + `<circle cx="16" cy="40" r="2" fill="#F5C04A"/><circle cx="44" cy="40" r="2" fill="#F5C04A"/>` +
        P('M10 46 v3 M50 46 v3', 'none', 2.4) + RM('M9 35 H28', 2, .5), front: '' },
    yarnbig:{ back: '', front: ball(30, 35, 12, '#5B4BC4') + L('M20 31 Q30 41 40 31 M22 41 Q30 27 38 41 M19 36 H41', '#9D91EA', 1.8) + L('M18 44 Q8 48 2 42', '#5B4BC4', 2.4) + `<path d="M40 25 l5 -5" stroke="#C9A97A" stroke-width="2" stroke-linecap="round"/><path d="M42 29 l6 -3" stroke="#C9A97A" stroke-width="2" stroke-linecap="round"/>` },
    bag:{ back: '', front: P('M12 46 L15 20 H45 L48 46 Z', '#D9B27A') + SD('M12 46 L15 20 H45 L48 46 Z') + P('M15 20 L19 15 H41 L45 20 Z', '#C49A5E', 2.4) + DK('M17 20 L20 16 H40 L43 20 Z', .35) +
        L('M20 26 L18 44 M40 26 L42 44', '#B98F5A', 1.4, .8) + L('M24 30 H36', '#B98F5A', 1.6) + RM('M17 24 L16 40', 2, .5) + `<path d="M21 20 q2 -8 5 -2" fill="none" stroke="${O}" stroke-width="1.6"/>` },
    drawer:{ back: W(rr(4, -2, 52, 48, 3), '#C98A4B') + L('M4 14 H56 M4 30 H56', '#8A5A2E', 2.4) + [6, 22].map(y => `<circle cx="30" cy="${y}" r="2.6" fill="#F5C04A" ${st(1.4)}/>`).join('') + RM('M8 2 V12', 2, .55) +
        P(rr(2, -6, 56, 5, 2), '#B97A45', 2.4) + TP(rr(2, -6, 56, 5, 2)),
      front: W(rr(2, 31, 56, 15, 2), '#D9A066') + `<circle cx="30" cy="38" r="2.6" fill="#F5C04A" ${st(1.4)}/>` + DK('M6 31 H54 V33 H6 Z', .3) + RM('M6 34 H20', 1.8, .5) },
    wardrobe:{ back: P(rr(6, -16, 48, 62, 3), '#6B4423', 3),
      front: P('M6 46 V-16 H54 V46 H33 V0 H27 V46 Z', '#B97A45', 3, ' fill-rule="evenodd"') + GR('M6 46 V-16 H54 V46 H33 V0 H27 V46 Z') + SD('M6 46 V-16 H54 V46 Z') +
        P(rr(3, -20, 54, 6, 2), '#8A5A2E', 2.4) + TP(rr(3, -20, 54, 6, 2)) + L('M10 -10 H24 V-2 H10 Z M36 -10 H50 V-2 H36 Z', '#8A5A2E', 1.6) + `<circle cx="24" cy="14" r="2.2" fill="#F5C04A" ${st(1.2)}/><circle cx="36" cy="14" r="2.2" fill="#F5C04A" ${st(1.2)}/>` +
        P('M27 4 q3 6 0 14 q3 4 6 0 q-3 -8 0 -14 Z', '#5B4BC4', 1.6) + RM('M10 -12 V12', 2.2, .5) },
    potbig:{ back: P('M22 18 C14 4 22 -6 26 -2 C24 4 26 12 28 18 Z', '#3FA885', 2.2) + P('M38 18 C46 6 40 -4 35 0 C37 6 35 12 32 18 Z', '#4DBB94', 2.2),
      front: V('M10 22 H50 L45 46 H15 Z', '#E86A86') + VT(rr(7, 17, 46, 7, 3), '#C9506C', 2.5) + L('M13 33 H47', '#C9506C', 2) + `<circle cx="22" cy="38" r="1.8" fill="#F7C6D2"/><circle cx="30" cy="40" r="1.8" fill="#F7C6D2"/><circle cx="38" cy="38" r="1.8" fill="#F7C6D2"/>` + RM('M14 26 L17 40', 2) },
    barrel:{ back: '', front: P('M12 18 Q7 32 12 46 H48 Q53 32 48 18 Z', '#C98A4B') + GR('M12 18 Q7 32 12 46 H48 Q53 32 48 18 Z') + SD('M12 18 Q7 32 12 46 H48 Q53 32 48 18 Z') +
        L('M20 19 Q17 32 20 45 M30 19 V45 M40 19 Q43 32 40 45', '#A86B35', 1.4) + P('M9.5 25 H50.5 V29 H9.5 Z', '#8C82A3', 2) + P('M9.5 37 H50.5 V41 H9.5 Z', '#8C82A3', 2) + P(el(30, 18, 18, 3.6), '#B97A45', 2.4) + RM('M15 22 q-2 9 0 18', 2.2) },
    chest:{ back: P('M6 30 Q6 14 30 14 Q54 14 54 30 Z', '#8A5A2E') + GR('M6 30 Q6 14 30 14 Q54 14 54 30 Z') + TP('M6 30 Q6 14 30 14 Q54 14 54 30 Z') + L('M15 29 Q15 19 18 17 M45 29 Q45 19 42 17', '#F5C04A', 2.6) + RM('M10 22 q8 -5 16 -5', 2),
      front: W(rr(6, 30, 48, 16, 2), '#B97A45') + `<rect x="13" y="30" width="5" height="16" fill="#F5C04A" opacity=".85"/><rect x="42" y="30" width="5" height="16" fill="#F5C04A" opacity=".85"/>` +
        P(rr(25, 27, 10, 10, 2), '#F5C04A', 2) + `<circle cx="30" cy="31" r="1.4" fill="${O}"/><path d="M30 32 v3" stroke="${O}" stroke-width="1.4"/>` + DK('M6 30 H54 V32 H6 Z', .3) },
    lamp:{ back: P(el(30, 45, 10, 3), '#8A5A2E', 2.5) + L('M30 45 V10', O, 3.4) + L('M30 45 V10', '#C9A97A', 1.4) + V('M18 12 L22 -8 H38 L42 12 Z', '#F5C04A') + L('M19 8 H41', '#E0A53A', 1.6) +
        `<ellipse cx="30" cy="12" rx="12" ry="2.4" fill="#FFF1C9" ${st(1.8)}/>` + RM('M23 -4 L21 8', 1.8, .6), front: '' },
    bookshelf:{ back: W(rr(4, -2, 52, 48, 3), '#8A5A3C') + DK(rr(8, 2, 44, 18, 1), .35) + DK(rr(8, 24, 44, 18, 1), .35) + L('M4 22 H56', O, 2.4) +
        ['#5B4BC4', '#E86A86', '#3FA885', '#F5C04A', '#8FC9E8'].map((f, i) => `<rect x="${9 + i * 8.5}" y="${5 + (i % 2) * 3}" width="7" height="${15 - (i % 2) * 3}" rx="1" fill="${f}" ${st(1.3)}/><rect x="${9 + i * 8.5}" y="${27 + (i % 3) * 2}" width="7" height="${15 - (i % 3) * 2}" rx="1" fill="${['#F08A4B', '#8FC9E8', '#E86A86', '#3FA885', '#F5C04A'][i]}" ${st(1.3)}/>`).join('') +
        P('M50 20 l-6 -12 l3 -1 l6 12 z', '#C9506C', 1.3) + L('M10 12 H15 M18 34 H23', '#fff', 1, .6) + RM('M7 1 V18', 1.8, .4), front: '' },
    aquarium:{ back: W(rr(4, 36, 52, 10, 2), '#8A5A2E', 2.5) + P(rr(6, 10, 48, 27, 4), '#8FC9E8', 3, ' opacity=".9"') + `<rect x="8" y="16" width="44" height="19" rx="2" fill="url(#aWater)"/>` +
        P('M18 26 q5 -5 10 0 q-5 5 -10 0 z M28 26 l4 -3 v6 z', '#F08A4B', 1.4) + P('M36 20 q3 -3 6 0 q-3 3 -6 0 z M42 20 l2.4 -2 v4 z', '#F5C04A', 1.2) + L('M44 35 q3 -6 0 -12 M14 35 q-2 -5 1 -9', '#3FA885', 2.4) +
        `<path d="M24 35 q6 -4 12 0 z" fill="#E3CFA8"/><circle cx="46" cy="17" r="1.6" fill="#fff"/><circle cx="44" cy="13" r="1.1" fill="#fff"/>` + `<path d="M8 12 L20 12 L10 30 Z" fill="#fff" opacity=".3"/>` + L('M6 14 H54', '#fff', 1.6, .7), front: '' },
    cactus:{ back: '', front: P('M25 32 V12 Q30 5 35 12 V32', '#3FA885', 2.5) + SD('M25 32 V12 Q30 5 35 12 V32 Z') + P('M25 22 H20 Q17 22 17 18 V15 Q19 13 21 15 V18 H25', '#3FA885', 2.2) +
        L('M28 14 V30 M32 14 V30', '#2E8A6C', 1.2) + L('M27 17 l-2 -1 M33 21 l2 -1 M27 25 l-2 -1', O, 1) + P('M25 10 Q30 0 35 10 Q30 7 25 10 Z', '#E86A86', 2) + `<circle cx="30" cy="2" r="2.4" fill="#fff" ${st(1.4)}/>` +
        V('M19 32 H41 L38 46 H22 Z', '#F08A4B', 2.5) + VT(rr(18, 30, 24, 5, 2), '#D96F35', 2.2) + RM('M23 36 L24 43', 1.8, .5) },
    globe:{ back: P(el(30, 45, 10, 3), '#8A5A2E', 2.5) + L('M30 45 V35', O, 3) + P('M14 20 A16 16 0 0 0 46 20', 'none', 2.6) + P(el(30, 20, 14, 14), '#8FC9E8', 3) + SD(el(30, 20, 14, 14)) +
        P('M21 13 q6 -2 8 4 q-2 6 -8 4 q-3 -4 0 -8 z M33 24 q6 -2 6 4 q-4 4 -8 0 z M34 10 q4 0 5 3 q-3 1 -5 -3 z', '#3FA885', 1.4) + L('M16 20 H44 M30 6 V34', '#fff', 1, .45) + HL(24, 13, 3.4, 2.4, .6), front: '' },
    gramophone:{ back: W(rr(11, 31, 38, 15, 3), '#8A5A2E') + P(el(30, 31, 15, 3), '#2B1F35', 2) + L('M24 31 L34 28', '#C9A97A', 2) + L('M30 31 V22', O, 3) +
        P('M30 22 L44 2 Q56 10 50 22 Z', '#F5C04A') + SD('M30 22 L44 2 Q56 10 50 22 Z') + P(el(47, 12, 5, 9.5), '#E0A53A', 2) + `<ellipse cx="47" cy="12" rx="2.6" ry="5" fill="#8A5A2E"/>` + RM('M35 18 L43 6', 1.8, .6), front: '' },
    // ---- новогодние ----
    nytree:{ back: P('M30 10 L51 37 Q30 41 9 37 Z', '#2E8A6C') + P('M30 -2 L46 22 Q30 26 14 22 Z', '#2E8A6C') + P('M30 -13 L41 8 Q30 11 19 8 Z', '#2E8A6C') +
        `<path d="M30 12 L12 35 Q18 37 24 37 Z M30 0 L17 21 Q21 23 25 23 Z M30 -11 L21 7 Q24 8 26 8 Z" fill="#3FA885"/>` + SD('M30 10 L51 37 Q30 41 9 37 Z') +
        L('M14 30 Q30 26 47 32 M18 17 Q30 14 43 19', '#F5C04A', 1.8) + [[18, 33, '#E2453C'], [30, 35, '#5B4BC4'], [42, 33, '#F5C04A'], [22, 19, '#8FC9E8'], [37, 21, '#E86A86'], [29, 5, '#E2453C']].map(([x, y, c]) => ball(x, y, 2.6, c)).join('') +
        `<rect x="27" y="37" width="6" height="4" fill="#8A5A2E"/>` + V('M19 46 L21 39 H39 L41 46 Z', '#E2453C') + P(rr(19, 37, 22, 4, 1.5), '#C9363A', 2) + P(star5(30, -18, 6, 2.6), '#F5C04A', 1.8) + HL(28, -20, 1.6, 1, .8), front: '' },
    nygarland:{ back: W(rr(13, 33, 34, 13, 2), '#C98A4B') + L('M13 38 H47', '#A86B35', 1.8) + L('M11 33 Q20 20 30 31 Q40 20 49 33 M17 33 Q30 25 43 33', O, 1.4) +
        [[14, 29, '#E86A86'], [21, 25, '#F5C04A'], [30, 30, '#3FA885'], [39, 25, '#8FC9E8'], [46, 29, '#E2453C'], [25, 30, '#FFFFFF'], [35, 30, '#F5C04A']].map(([x, y, c]) => `<ellipse cx="${x}" cy="${y}" rx="2.2" ry="2.8" fill="${c}" ${st(1)}/>` + HL(x - .6, y - 1, .8, .6, .8)).join(''), front: '' },
    stocking:{ back: P(el(38, 45, 9, 2.8), '#8A5A2E', 2.2) + L('M38 45 V4 H24 V8', O, 3) + L('M38 45 V4', '#C98A4B', 1.2) +
        P('M19 8 H33 V30 Q33 40 25 42 L13 44 Q7 44 7 38 Q7 33 13 32 L19 30 Z', '#E2453C') + SD('M19 8 H33 V30 Q33 40 25 42 L13 44 Q7 44 7 38 Q7 33 13 32 L19 30 Z') + L('M19 19 H33 M19 25 H33', '#FFFFFF', 2.4) +
        P(rr(17, 5, 18, 8, 3), '#FFFFFF', 2.2) + CP(rr(18, 6, 16, 6, 3)) + P('M23 5 q-4 -8 2 -10 q4 2 0 6', '#3FA885', 1.6) + RM('M10 36 q0 -3 3 -3', 1.6, .6), front: '' },
    candles:{ back: P(el(30, 43, 19, 4.5), '#F5C04A') + TP(el(30, 43, 19, 4.5)) +
        [[17, 25, 17], [26, 17, 25], [36, 23, 19]].map(([x, top, h]) => V(rr(x, top, 8, h, 2), '#FFF8E6', 2.2) + L(`M${x + 1} ${top + 5} h6`, '#E2453C', 1.6) + L(`M${x + 4} ${top} v-2`, O, 1.2) +
          P(`M${x + 4} ${top - 10} q4.4 5 0 8.4 q-4.4 -3.4 0 -8.4`, '#F5C04A', 1.4) + `<path d="M${x + 4} ${top - 6} q1.6 2 0 3.4" fill="#FFF1C9"/>`).join('') +
        L('M11 41 q4 -6 10 -2 M39 40 q6 -5 10 1', '#2E8A6C', 3) + `<circle cx="13" cy="39" r="2" fill="#E2453C"/><circle cx="47" cy="39" r="2" fill="#E2453C"/>`, front: '' },
    gifts:{ back: V(rr(27, 13, 28, 27, 2), '#5B4BC4') + `<rect x="39" y="13" width="4" height="27" fill="#F5C04A"/>` + P('M41 13 q-8 -10 -10 -2 q2 3 10 2 q8 -10 10 -2 q-2 3 -10 2', '#F5C04A', 1.6) + RM('M30 17 V30', 1.8, .5),
      front: V(rr(4, 27, 23, 19, 2), '#E2453C') + `<rect x="13.5" y="27" width="4" height="19" fill="#fff"/><rect x="4" y="34.5" width="23" height="4" fill="#fff"/>` + P('M15.5 27 q-6 -7 -8 -1 q2 2 8 1 q6 -7 8 -1 q-2 2 -8 1', '#FFFFFF', 1.5) +
        V(rr(31, 34, 23, 12, 2), '#3FA885') + `<rect x="40.5" y="34" width="4" height="12" fill="#E86A86"/>` + `<circle cx="42.5" cy="33" r="3" fill="#E86A86" ${st(1.4)}/>` + RM('M7 31 V42', 1.8, .5) },
    snowman:{ back: '', front: ball(30, 38, 8.5, '#FFFFFF') + ball(30, 26, 6.5, '#FFFFFF') + L('M23 31 Q30 35 37 31', '#E2453C', 3.6) + L('M35 32 l3 8', '#E2453C', 3) +
        `<circle cx="28" cy="25" r="1" fill="${O}"/><circle cx="32.5" cy="25" r="1" fill="${O}"/><path d="M30 27.5 l5 1 -5 1 z" fill="#F08A4B"/><circle cx="30" cy="37" r="1.2" fill="${O}"/><circle cx="30" cy="41" r="1.2" fill="${O}"/>` +
        P('M23 21 H37 M25 21 V13 H35 V21', '#5B4BC4', 2) + `<rect x="25" y="13" width="10" height="8" fill="#5B4BC4"/>` + L('M23 21 H37', O, 2.4) + L('M38 36 l7 -5 M22 36 l-7 -5', '#8A5A2E', 2) },
    sled:{ back: V('M8 29 H52 L50 36 H10 Z', '#E2453C') + GR('M8 29 H52 L50 36 H10 Z') + L('M18 29 V36 M30 29 V36 M42 29 V36', '#B8323A', 2) + L('M14 36 V42 M46 36 V42', O, 2.6) + RM('M11 31 H30', 1.6, .5),
      front: `<path d="M4 44 H50 Q58 44 56 36 Q55 32 51 33" fill="none" stroke="${O}" stroke-width="5.5" stroke-linecap="round"/><path d="M4 44 H50 Q58 44 56 36 Q55 32 51 33" fill="none" stroke="#C9BDB0" stroke-width="2.8" stroke-linecap="round"/>` + RM('M8 43.5 H30', 1, .7) },
  }; })();

/* Art: контактные тени декора на полу. Число — полуширина тени по середине (x = 30); [cx, rx] — не по середине; 0 — предмет плоский или висит. */
const DECOR_SHADOW = { rug:0, sunspot:0, flowerbed:0, plant:[30, 15], scratch:24, yarn:26, mouse:[30, 11], ball:[30, 8], feather:[30, 10], butterfly:[30, 9], ladder:22, yarnbig:[30, 13],
  bag:[30, 18], potbig:[30, 19], barrel:[30, 20], lamp:[30, 11], cactus:[30, 11], globe:[30, 11], gramophone:[30, 19], bed:28, basket:27, stovebed:28, tunnel:28, hammock:28,
  nytree:[30, 15], nygarland:[30, 18], stocking:[34, 12], candles:[30, 19], snowman:[30, 10], sled:28, aquarium:27, bookshelf:27, drawer:28, wardrobe:26, chest:25, suitcase:26, piano:26, house:26, tower:27 };
/* Окна комнат [x, y, w, h] — для света из окна и гирлянды над окном. */
const ROOM_WIN = { living:[140, 16, 80, 62], bedroom:[40, 18, 70, 58], kitchen:[150, 10, 64, 46], attic:[150, 16, 60, 60], playroom:[140, 44, 80, 50], garden:[60, 0, 240, 104],
  study:[240, 16, 66, 58], spa:[150, 14, 60, 50], workshop:[44, 16, 70, 54], observatory:[120, 8, 120, 88] };

/* Волна 1: рисунки 48 новых предметов — в той же рамке 60×52 с опорой (30, 46) и теми же кистями DART.
   Настенные предметы опираются нижним краем на точку (30, 46) и растут вверх. */
Object.assign(DECOR_ART, (() => { const { O, st, P, SD, TP, GR, CP, V, VT, W, RM, L, HL, DK, rr, el, ball, star5 } = DART;
  const heart = 'M30 46 C10 40 2 31 7 24 C12 17 23 18 30 26 C37 18 48 17 53 24 C58 31 50 40 30 46 Z', heartIn = 'M30 40 C18 36 12 31 15 27 C18 23 25 24 30 30 C35 24 42 23 45 27 C48 31 42 36 30 40 Z';
  const knob = (x, y, c = '#F5C04A', r = 2.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${st(1.3)}/>`;
  const flame = (x, y, s = 1) => P(`M${x} ${y - 9 * s} q${4.4 * s} ${5 * s} 0 ${8.4 * s} q${-4.4 * s} ${-3.4 * s} 0 ${-8.4 * s}`, '#F5C04A', 1.4) + `<path d="M${x} ${y - 5 * s} q${1.6 * s} ${2 * s} 0 ${3.4 * s}" fill="#FFF1C9"/>`;
  const leaf = (d, c = '#3FA885') => P(d, c, 2.2);
  return {
    // ---- «Розовая мечта» ----
    heartbed:{ back: P(heart, '#E86A86') + TP(heart) + P(heartIn, '#F7C6D2', 2) + CP(heartIn) + RM('M10 26 q4 -5 10 -4', 2, .6),
      front: P('M5 30 C9 40 20 44 30 47 C40 44 51 40 55 30 C49 37 40 41 30 42 C20 41 11 37 5 30 Z', '#E86A86', 2.5) + SD('M5 30 C9 40 20 44 30 47 C40 44 51 40 55 30 C49 37 40 41 30 42 C20 41 11 37 5 30 Z') + RM('M10 36 q6 5 14 7', 1.8, .55) },
    pinkpouf:{ back: V(rr(9, 26, 42, 20, 9), '#F7C6D2') + CP(rr(10, 28, 40, 16, 8)) + P(el(30, 27, 21, 6), '#FFDDE6', 2.5) + TP(el(30, 27, 21, 6)) + knob(30, 27, '#E86A86', 2) +
        L('M30 27 L18 25 M30 27 L42 25 M30 27 L30 32', '#E86A86', 1.1, .6) + L('M12 40 H48', '#E86A86', 1.4, .5) + RM('M13 31 V40', 2, .55), front: '' },
    cloudrug:{ back: P('M8 44 Q1 38 9 34 Q8 27 17 28 Q21 22 30 25 Q38 21 43 28 Q52 27 51 34 Q59 37 53 43 Q50 48 40 46 H18 Q9 48 8 44 Z', '#FCE4EC') + CP('M10 43 Q4 38 11 35 Q10 29 18 30 Q22 25 30 27 Q37 24 42 30 Q50 29 49 35 Q56 38 51 42 Q48 46 40 44 H18 Q11 46 10 43 Z') +
        L('M14 40 Q30 34 46 40', '#F7A8BE', 1.6, .8) + RM('M15 31 q6 -4 12 -3', 1.8, .6) + `<circle cx="22" cy="38" r="1.6" fill="#E86A86"/><circle cx="38" cy="37" r="1.6" fill="#E86A86"/>`, front: '' },
    vanity:{ back: V(rr(23, 40, 14, 6, 2), '#C9506C', 2.2) + P(el(30, 22, 17, 19), '#E86A86') + SD(el(30, 22, 17, 19)) + P(el(30, 22, 12, 14), '#D7EEF8', 2) +
        `<path d="M22 14 L30 10 L24 28 Z" fill="#fff" opacity=".55"/>` + [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = i * Math.PI / 4 - Math.PI / 2; return knob((30 + Math.cos(a) * 15.5).toFixed(1), (22 + Math.sin(a) * 17).toFixed(1), '#FFF1C9', 2.2); }).join('') +
        P('M40 40 l6 -4 l1 3 z', '#F7C6D2', 1.4), front: '' },
    starlamp:{ back: P(el(30, 45, 9, 2.6), '#E86A86', 2.2) + L('M30 44 V34', O, 3) + L('M30 44 V34', '#F7C6D2', 1.2) + P(star5(30, 24, 12, 5.4), '#FFE59A', 2.5) + SD(star5(30, 24, 12, 5.4)) +
        `<path d="M25 24 q5 4 10 0" stroke="${O}" stroke-width="1.6" fill="none"/><circle cx="26.5" cy="21" r="1.2" fill="${O}"/><circle cx="33.5" cy="21" r="1.2" fill="${O}"/>` + HL(25, 17, 2, 1.3, .8), front: '' },
    // ---- «Старый чердак» ----
    cuckoo:{ back: L('M24 34 V43 M36 34 V40', O, 1.4) + P('M21.5 42 h5 l-1 5 h-3 z', '#8A5A2E', 1.4) + P('M33.5 39 h5 l-1 5 h-3 z', '#8A5A2E', 1.4) +
        W('M12 34 V12 H48 V34 Z', '#B97A45') + P('M8 14 L30 -2 L52 14 Z', '#8A5A2E') + TP('M8 14 L30 -2 L52 14 Z') + L('M12 14 L30 1 L48 14', '#C98A4B', 1.6) +
        P(rr(25, 3, 10, 8, 2), '#2B1F35', 1.6) + P('M28 8 q2 -3 5 -1 l2 1 l-2 1 q-3 2 -5 -1', '#F5C04A', 1.2) + P(el(30, 23, 8.5, 8.5), '#FFF8E6', 2.2) + L('M30 23 V17.5 M30 23 L34 25', O, 1.6) +
        L('M8 14 l-3 4 M52 14 l3 4', '#8A5A2E', 2.4) + RM('M15 16 V30', 1.8, .45), front: '' },
    rocker:{ back: W(rr(13, -2, 34, 32, 6), '#C98A4B') + L('M20 2 V26 M26 1 V26 M34 1 V26 M40 2 V26', '#8A5A2E', 2) + VT(rr(17, 12, 26, 18, 5), '#E86A86', 2.2) + CP(rr(18, 13, 24, 16, 5)) + RM('M16 2 V20', 1.8, .5),
      front: VT(rr(9, 27, 42, 8, 3), '#C98A4B', 2.5) + L('M13 35 L11 45 M47 35 L49 45 M8 28 V22 M52 28 V22', O, 3) + L('M13 35 L11 45 M47 35 L49 45', '#B97A45', 1.2) + P(rr(5, 18, 7, 6, 3), '#C98A4B', 2.2) + P(rr(48, 18, 7, 6, 3), '#C98A4B', 2.2) +
        `<path d="M2 42 Q30 52 58 42" fill="none" stroke="${O}" stroke-width="5.5" stroke-linecap="round"/><path d="M2 42 Q30 52 58 42" fill="none" stroke="#C98A4B" stroke-width="2.6" stroke-linecap="round"/>` },
    oillamp:{ back: P(el(30, 44, 9, 3), '#8A5A2E', 2.2) + V('M22 44 Q20 34 26 32 H34 Q40 34 38 44 Z', '#C9A97A', 2.5) + P(rr(25, 29, 10, 4, 1.5), '#8C82A3', 2) +
        P('M25 29 Q22 20 27 12 H33 Q38 20 35 29 Z', '#FFF8E6', 2.2, ' fill-opacity=".85"') + flame(30, 26, 1.1) + P(rr(26, 8, 8, 4, 1.5), '#8C82A3', 1.8) + L('M38 38 q6 0 6 -6', O, 2) + RM('M25 36 V41', 1.6, .55) + `<path d="M26 14 L25 26" stroke="#fff" stroke-width="1.6" opacity=".7"/>`, front: '' },
    // ---- «Игровая комната» ----
    blocks:{ back: '', front: V(rr(13, 33, 13, 13, 2), '#E86A86', 2.4) + TP(rr(13, 33, 13, 4, 2)) + V(rr(28, 33, 13, 13, 2), '#8FC9E8', 2.4) + TP(rr(28, 33, 13, 4, 2)) + V(rr(20, 20, 13, 13, 2), '#F5C04A', 2.4) + TP(rr(20, 20, 13, 4, 2)) +
        `<circle cx="19.5" cy="40" r="3" fill="#fff"/><path d="M31.5 43 l3 -6 l3 6 z" fill="#fff"/><rect x="24" y="25" width="5" height="5" fill="#fff"/>` },
    slide:{ back: L('M8 46 V8 M20 46 V8', O, 3.4) + L('M8 46 V8 M20 46 V8', '#C98A4B', 1.4) + L('M8 16 H20 M8 26 H20 M8 36 H20', O, 2.4) + VT(rr(5, 6, 22, 6, 2), '#F5C04A', 2.4),
      front: P('M24 8 Q34 10 40 26 Q46 42 58 44 L56 48 Q42 46 34 30 Q28 16 22 14 Z', '#E86A86', 2.6) + SD('M24 8 Q34 10 40 26 Q46 42 58 44 L56 48 Q42 46 34 30 Q28 16 22 14 Z') + RM('M26 10 Q34 13 38 24', 1.8, .6) + L('M46 40 V46', O, 2.4) },
    ballpit:{ back: P(el(30, 30, 25, 8), '#2B6FA8', 2.5) + [[14, 28, '#E86A86'], [22, 25, '#F5C04A'], [30, 28, '#3FA885'], [38, 25, '#E86A86'], [45, 29, '#8FC9E8'], [26, 31, '#5B4BC4'], [36, 31, '#F5C04A'], [18, 32, '#8FC9E8'], [42, 33, '#5B4BC4']].map(([x, y, c]) => ball(x, y, 4, c)).join(''),
      front: P('M5 30 V40 Q30 52 55 40 V30 Q30 42 5 30 Z', '#8FC9E8') + SD('M5 30 V40 Q30 52 55 40 V30 Q30 42 5 30 Z') + L('M5 35 Q30 47 55 35', '#fff', 2.2, .8) + RM('M8 34 q6 4 12 5', 1.8, .5) },
    stepshelf:{ back: [[3, 38, '#E86A86'], [21, 26, '#F5C04A'], [39, 14, '#8FC9E8']].map(([x, y, c]) => VT(rr(x, y, 18, 6, 2), c, 2.4) + DK(`M${x + 2} ${y + 6} h14 v2 h-14 z`, .2) + L(`M${x + 4} ${y + 6} v4 M${x + 14} ${y + 6} v4`, O, 2)).join('') + L('M48 14 V4', O, 1.4) + ball(48, 3, 2.6, '#E86A86'), front: '' },
    // ---- «Зелёный уголок» ----
    monstera:{ back: '', front: leaf('M30 30 C14 26 4 12 12 2 C22 4 28 16 30 30 Z') + L('M14 8 l6 2 M12 14 l7 1 M13 20 l8 0', '#F3E6CC', 1.6) + leaf('M30 30 C34 14 44 2 56 6 C56 20 44 28 30 30 Z', '#4DBB94') + L('M50 8 l-3 6 M54 14 l-6 3 M52 21 l-7 1', '#F3E6CC', 1.6) +
        leaf('M30 30 C22 24 6 26 2 34 C12 38 24 36 30 30 Z', '#2E8A6C') + L('M12 2 Q22 14 30 30 M56 6 Q42 18 30 30', '#24604B', 1.2, .7) + RM('M15 5 q5 4 7 9', 1.6, .5) +
        V('M17 46 L19 31 H41 L43 46 Z', '#F3E6CC') + VT(rr(15, 28, 30, 6, 2), '#E3CFA8', 2.5) + L('M19 38 H41', '#C9A97A', 1.6) + RM('M22 36 L21 43', 2, .5) },
    hangpot:{ back: L('M30 -2 L18 14 M30 -2 L42 14 M30 -2 V14', '#C9A97A', 1.6) + knob(30, -2, '#8C82A3', 2) + V('M17 14 H43 L39 28 H21 Z', '#F08A4B', 2.5) + VT(rr(15, 12, 30, 5, 2), '#D96F35', 2.2) +
        L('M20 26 Q16 36 19 46 M26 28 Q25 36 28 42 M40 26 Q44 34 41 44', '#3FA885', 2.6) + [[18, 34], [19, 42], [26, 36], [42, 34], [41, 42]].map(([x, y]) => P(el(x, y, 3, 2), '#4DBB94', 1.2)).join('') +
        leaf('M24 14 q-4 -10 2 -12 q4 4 -2 12 z') + leaf('M34 14 q4 -10 -2 -12 q-4 4 2 12 z', '#4DBB94') + RM('M21 17 L22 25', 1.6, .55), front: '' },
    grassbed:{ back: V(rr(5, 28, 50, 18, 5), '#C98A4B') + GR(rr(5, 28, 50, 18, 5)) + P(el(30, 29, 24, 5.5), '#7FC77A', 2.4) + CP(el(30, 29, 23, 5)) + RM('M9 34 H24', 1.8, .5),
      front: P('M6 30 l2 -6 l2 6 l3 -7 l2 7 l3 -5 l2 5 M40 30 l2 -6 l2 6 l3 -7 l2 7 l3 -5 l2 5', '#4DBB94', 1.6) + `<circle cx="12" cy="24" r="2" fill="#FFF8E6" ${st(1)}/><circle cx="48" cy="23" r="2" fill="#F5C04A" ${st(1)}/>` },
    catgrass:{ back: '', front: P('M22 34 q-4 -14 -2 -22 M26 34 q-1 -12 2 -24 M30 34 q0 -14 -4 -20 M34 34 q2 -12 6 -18 M38 34 q1 -10 6 -14', 'none', 2) + L('M22 34 q-4 -14 -2 -22 M26 34 q-1 -12 2 -24 M30 34 q0 -14 -4 -20 M34 34 q2 -12 6 -18 M38 34 q1 -10 6 -14', '#4DBB94', 1.2) +
        V('M19 34 H41 L38 46 H22 Z', '#8FC9E8', 2.5) + VT(rr(18, 32, 24, 4, 1.5), '#5FA8D0', 2.2) + `<path d="M26 40 q4 3 8 0" stroke="${O}" stroke-width="1.4" fill="none"/>` + RM('M23 37 L24 43', 1.6, .55) },
    // ---- «Морская комната» ----
    porthole:{ back: P(el(30, 25, 20, 20), '#E0A53A') + SD(el(30, 25, 20, 20)) + P(el(30, 25, 14, 14), '#9FD3F0', 2.4) + `<path d="M16 29 q4 -3 7 0 t7 0 t7 0 t7 0 V36 H16 Z" fill="#3A8FC4"/>` +
        L('M16 29 q4 -3 7 0 t7 0 t7 0 t7 0', '#fff', 1.4, .8) + `<path d="M21 16 L27 13 L19 27 Z" fill="#fff" opacity=".45"/>` + P(el(30, 25, 14, 14), 'none', 2.6) +
        [0, 1, 2, 3, 4, 5].map(i => { const a = i * Math.PI / 3 + .5; return knob((30 + Math.cos(a) * 17).toFixed(1), (25 + Math.sin(a) * 17).toFixed(1), '#FFE59A', 1.6); }).join(''), front: '' },
    lifering:{ back: L('M30 6 V12', O, 1.6) + knob(30, 6, '#8C82A3', 1.8) + P('M30 12 A16 16 0 1 0 30.01 12 Z M30 20 A8.5 8.5 0 1 1 29.99 20 Z', '#FFFFFF', 2.6, ' fill-rule="evenodd"') +
        `<circle cx="30" cy="28" r="12.3" fill="none" stroke="#E2453C" stroke-width="7" stroke-dasharray="9.66 9.66" transform="rotate(-22 30 28)"/>` + `<path d="M30 12 A16 16 0 1 0 30.01 12 Z M30 20 A8.5 8.5 0 1 1 29.99 20 Z" fill="url(#aSide)" fill-rule="evenodd"/>` + P('M30 12 A16 16 0 1 0 30.01 12 Z', 'none', 2.6) + P('M30 19.5 A8.5 8.5 0 1 1 29.99 19.5 Z', 'none', 2.2) +
        L('M16 22 Q30 2 44 22', '#E3CFA8', 1.4, .9) + RM('M19 20 q3 -4 7 -5', 1.8, .7), front: '' },
    boatbed:{ back: P('M4 30 Q30 22 56 30', 'none', 2) + P(el(30, 30, 25, 6), '#6B4423', 2.4) + VT(rr(14, 25, 32, 7, 3.5), '#FFF8E6', 2) + CP(rr(15, 26, 30, 5, 2.5)) + L('M45 30 V6', O, 2.4) + P('M45 8 L58 14 L45 18 Z', '#E86A86', 2),
      front: P('M2 30 Q30 38 58 30 L52 44 Q30 50 8 44 Z', '#3A8FC4') + SD('M2 30 Q30 38 58 30 L52 44 Q30 50 8 44 Z') + L('M5 36 Q30 43 55 36', '#fff', 2.4) + `<circle cx="16" cy="40" r="2" fill="#F5C04A" ${st(1)}/><circle cx="44" cy="40" r="2" fill="#F5C04A" ${st(1)}/>` + RM('M8 33 q8 3 18 4', 1.8, .6) },
    shellrug:{ back: P('M30 47 L5 40 Q4 28 30 25 Q56 28 55 40 Z', '#FFD3A1') + CP('M30 46 L7 39.5 Q6 29 30 26.5 Q54 29 53 39.5 Z') + L('M30 47 L12 30 M30 47 L21 27 M30 47 V26 M30 47 L39 27 M30 47 L48 30', '#E9A86C', 1.6) +
        P('M24 47 Q30 44 36 47 L33 50 H27 Z', '#F7C6D2', 1.8) + RM('M11 34 q8 -6 18 -7', 1.6, .55), front: '' },
    lighthouse:{ back: P(el(30, 45, 10, 3), '#8C82A3', 2.2) + V('M23 45 L26 14 H34 L37 45 Z', '#FFFFFF', 2.5) + `<path d="M24.6 33 H35.4 L36 39 H24 Z M25.6 21 H34.4 L35 27 H25 Z" fill="#E2453C"/>` + P('M23 45 L26 14 H34 L37 45 Z', 'none', 2.5) +
        P(rr(24, 4, 12, 10, 2), '#FFE59A', 2.2) + L('M28 4 V14 M32 4 V14', O, 1.2) + P('M23 4 L30 -3 L37 4 Z', '#E2453C', 2.2) + L('M22 14 H38', O, 2.6) + P(rr(28, 38, 4, 7, 1), '#8A5A2E', 1.4) + RM('M27 17 L25 42', 1.8, .5), front: '' },
    // ---- «Лесная комната» ----
    stump:{ back: '', front: P('M11 22 V42 Q30 50 49 42 V22', '#8A5A2E') + GR('M11 22 V42 Q30 50 49 42 V22 Z') + SD('M11 22 V42 Q30 50 49 42 V22 Z') + L('M17 26 V44 M25 27 V46 M35 27 V46 M43 26 V44', '#6B4423', 1.4, .8) +
        P('M11 40 Q6 44 4 46 M49 40 Q54 44 57 46', 'none', 3) + P(el(30, 22, 19, 6), '#E9C08A') + L(el(30, 22, 12, 3.8), '#C98A4B', 1.4) + L(el(30, 22, 5, 1.6), '#C98A4B', 1.4) +
        P('M44 36 q0 -5 4 -5 q4 0 4 5 z', '#E2453C', 1.6) + L('M48 36 v3', O, 1.6) + `<circle cx="47" cy="33" r="1" fill="#fff"/>` },
    hollow:{ back: P('M12 46 V12 H48 V46 Z', '#3B2E58', 0),
      front: P('M14 46 Q10 30 15 10 H45 Q50 30 46 46 Z M22 46 V34 Q22 24 30 24 Q38 24 38 34 V46 Z', '#8A5A2E', 3, ' fill-rule="evenodd"') + GR('M14 46 Q10 30 15 10 H45 Q50 30 46 46 Z') + SD('M14 46 Q10 30 15 10 H45 Q50 30 46 46 Z') +
        L('M18 14 Q16 30 18 44 M42 14 Q44 30 42 44', '#6B4423', 1.6) + L('M22 46 V34 Q22 24 30 24 Q38 24 38 34 V46', O, 3) + DK('M22 34 Q22 24 30 24 Q38 24 38 34 V37 Q38 28 30 28 Q22 28 22 37 Z', .3) +
        P('M8 12 Q6 -6 30 -8 Q54 -6 52 12 Q30 18 8 12 Z', '#3FA885') + TP('M8 12 Q6 -6 30 -8 Q54 -6 52 12 Q30 18 8 12 Z') + L('M14 4 q6 -6 14 -6', '#fff', 1.8, .45) +
        `<circle cx="20" cy="2" r="2" fill="#E2453C"/><circle cx="42" cy="6" r="2" fill="#E2453C"/>` + knob(30, 16, '#F5C04A', 3) },
    mushlamp:{ back: P(el(30, 45, 9, 2.6), '#3FA885', 2) + V('M26 45 Q25 34 27 26 H33 Q35 34 34 45 Z', '#FFF8E6', 2.4) + P('M14 28 Q14 12 30 10 Q46 12 46 28 Q30 32 14 28 Z', '#E2453C') + TP('M14 28 Q14 12 30 10 Q46 12 46 28 Q30 32 14 28 Z') +
        `<circle cx="22" cy="20" r="2.6" fill="#fff"/><circle cx="32" cy="15" r="2.2" fill="#fff"/><circle cx="39" cy="22" r="2.4" fill="#fff"/><circle cx="28" cy="25" r="1.6" fill="#fff"/>` + RM('M18 22 q2 -7 8 -9', 1.8, .5), front: '' },
    birdhouse:{ back: L('M30 46 V36', O, 3) + W(rr(17, 14, 26, 24, 2), '#C98A4B') + P('M12 16 L30 2 L48 16 Z', '#E86A86') + TP('M12 16 L30 2 L48 16 Z') + P(el(30, 23, 5, 5), '#2B1F35', 2) +
        L('M30 32 H38', O, 2.6) + L('M30 32 H38', '#8A5A2E', 1) + leaf('M43 30 q8 -4 10 2 q-6 4 -10 -2 z') + RM('M20 18 V34', 1.6, .5), front: '' },
    leafrug:{ back: P('M3 40 Q22 22 57 37 Q36 56 3 40 Z', '#7FC77A') + CP('M6 40 Q23 25 54 37 Q36 52 6 40 Z') + L('M3 40 Q30 40 57 37', '#2E8A6C', 2) +
        L('M16 40 l8 -8 M26 40 l9 -9 M36 39 l8 -7 M20 40 l8 6 M32 40 l8 6 M44 38 l5 4', '#2E8A6C', 1.4, .8) + RM('M12 36 q8 -6 18 -8', 1.6, .5), front: '' },
    pinecone:{ back: '', front: P(el(30, 37, 7, 9), '#A86B35', 2.4) + SD(el(30, 37, 7, 9)) + L('M24 33 q6 3 12 0 M23.5 38 q6.5 3 13 0 M25 43 q5 2.6 10 0 M30 29 V45', '#6B4423', 1.3) + leaf('M30 28 q-2 -6 2 -8 q3 4 -2 8 z') + HL(27, 33, 1.6, 2.4, .45) },
    // ---- обычные ----
    painting:{ back: V(rr(9, 10, 42, 36, 3), '#C98A4B') + GR(rr(9, 10, 42, 36, 3)) + P(rr(14, 15, 32, 26, 1.5), '#BFE3F5', 2) + `<path d="M14 33 q8 -4 16 0 t16 0 V41 H14 Z" fill="#8FC9E8"/>` +
        P('M20 27 q6 -6 13 0 q-7 6 -13 0 z M33 27 l5 -4 v8 z', '#F08A4B', 1.6) + `<circle cx="23" cy="26" r="1" fill="${O}"/><circle cx="41" cy="20" r="3" fill="#FFF1C9"/>` + L('M30 10 L30 4 M24 10 L30 4 L36 10', O, 1.4), front: '' },
    wallshelf:{ back: L('M14 40 V46 L22 40 M46 40 V46 L38 40', O, 2.4) + VT(rr(5, 34, 50, 7, 2), '#C98A4B', 2.6) + GR(rr(5, 34, 50, 7, 2)) + DK('M8 41 H52 V43 H8 Z', .2) +
        P('M8 34 l2 -12 h5 l2 12 z', '#3FA885', 2) + P('M45 34 v-10 h7 v10 z', '#E86A86', 2) + P('M45 24 q3 -4 7 0', 'none', 1.6), front: '' },
    catclock:{ back: P('M30 38 q8 4 4 10', 'none', 3) + L('M30 38 q8 4 4 10', '#2B1F35', 1.6) + P('M14 24 Q14 6 30 6 Q46 6 46 24 V34 Q30 40 14 34 Z', '#2B1F35', 2.6) + SD('M14 24 Q14 6 30 6 Q46 6 46 24 V34 Q30 40 14 34 Z') + P('M14 12 L16 -1 L24 7 Z M46 12 L44 -1 L36 7 Z', '#2B1F35', 2.4) +
        P(el(23, 16, 5, 5), '#FFF8E6', 1.6) + P(el(37, 16, 5, 5), '#FFF8E6', 1.6) + `<circle cx="25" cy="16" r="2.2" fill="${O}"/><circle cx="39" cy="16" r="2.2" fill="${O}"/>` +
        P(el(30, 28, 7, 6), '#FFF8E6', 1.6) + L('M30 28 V24 M30 28 L33 29.5', O, 1.4) + P('M28.5 21 h3 l-1.5 2 z', '#E86A86', .8) + RM('M17 14 q2 -5 7 -6', 1.6, .3), front: '' },
    flags:{ back: L('M2 28 Q30 38 58 28', O, 1.8) + knob(2, 28, '#8C82A3', 2) + knob(58, 28, '#8C82A3', 2) +
        [[9, '#E86A86'], [19, '#F5C04A'], [30, '#3FA885'], [41, '#8FC9E8'], [51, '#5B4BC4']].map(([x, c]) => { const y = 28 + 10 * (1 - Math.pow((x - 30) / 28, 2)) * .9; return P(`M${x - 5} ${y.toFixed(1)} h10 l-5 ${10}z`, c, 1.8); }).join(''), front: '' },
    photos:{ back: [[6, 18, 18, 22, '#8FC9E8'], [26, 14, 14, 18, '#F7C6D2'], [42, 22, 14, 16, '#FFE59A']].map(([x, y, w, h, c]) => V(rr(x, y, w, h, 2), '#FFF8E6', 2.4) + P(rr(x + 2.5, y + 2.5, w - 5, h - 5, 1), c, 1.4) +
        P(`M${x + w / 2 - 3.5} ${y + h - 2.5} q0 -6 3.5 -6 q3.5 0 3.5 6 z M${x + w / 2 - 3} ${y + h - 8} l1 -4 l1.5 2.4 h1 l1.5 -2.4 l1 4 z`, '#2B1F35', 0)).join('') + L('M15 18 L30 8 M33 14 L30 8 M49 22 L30 8', '#C9A97A', 1, .8) + knob(30, 8, '#8C82A3', 1.6), front: '' },
    bridge:{ back: L('M4 24 V40 M56 24 V40', O, 3) + L('M4 26 Q30 40 56 26', '#C9A97A', 1.8) + [8, 14, 20, 26, 32, 38, 44, 50].map(x => { const y = 36 + 6 * (1 - Math.pow((x - 30) / 26, 2)); return P(rr(x - 2.6, y - 2, 5.2, 4.4, 1), '#C98A4B', 1.4); }).join('') +
        L('M4 36 Q30 48 56 36', O, 1.6) + VT(rr(0, 38, 10, 5, 1.5), '#8A5A2E', 2) + VT(rr(50, 38, 10, 5, 1.5), '#8A5A2E', 2), front: '' },
    sofa:{ back: W(rr(6, 6, 48, 24, 8), '#3FA885') + L('M22 8 V28 M38 8 V28', '#2E8A6C', 1.6) + CP(rr(7, 7, 46, 22, 8)) + RM('M10 10 H22', 2, .5),
      front: VT(rr(8, 24, 44, 10, 4), '#4DBB94', 2.5) + V(rr(2, 16, 10, 24, 5), '#3FA885') + V(rr(48, 16, 10, 24, 5), '#3FA885') + V(rr(8, 33, 44, 9, 2), '#2E8A6C') + L('M9 46 V42 M51 46 V42', O, 3) + L('M30 25 V33', '#2E8A6C', 1.6) },
    armchair:{ back: W(rr(12, 4, 36, 26, 9), '#F08A4B') + CP(rr(13, 5, 34, 24, 9)) + RM('M16 9 H26', 2, .5),
      front: VT(rr(14, 24, 32, 10, 4), '#F5A16C', 2.5) + V(rr(7, 16, 10, 24, 5), '#F08A4B') + V(rr(43, 16, 10, 24, 5), '#F08A4B') + V(rr(13, 33, 34, 9, 2), '#D96F35') + L('M14 46 V42 M46 46 V42', O, 3) },
    stool:{ back: L('M20 24 L15 46 M40 24 L45 46 M30 26 V44', O, 3.4) + L('M20 24 L15 46 M40 24 L45 46', '#C98A4B', 1.4) + L('M18 36 H42', O, 2.2) + P(el(30, 22, 15, 4.5), '#B97A45') + V('M15 22 V25 Q30 30 45 25 V22', '#B97A45', 2.4) + TP(el(30, 22, 15, 4.5)) + RM('M18 21 q6 -2 12 -2', 1.6, .55), front: '' },
    fountain:{ back: P(el(30, 42, 15, 4.5), '#8FC9E8') + V('M15 42 V38 H45 V42 Q30 50 15 42 Z', '#FFFFFF', 2.4) + P(el(30, 38, 15, 4.5), '#BFE3F5', 2.4) + `<ellipse cx="30" cy="38" rx="11" ry="3" fill="url(#aWater)"/>` +
        V('M26 38 L27 26 H33 L34 38 Z', '#FFFFFF', 2.2) + L('M30 26 q-8 -8 -12 8 M30 26 q8 -8 12 8', '#5FA8D0', 2) + L('M30 26 q-8 -8 -12 8 M30 26 q8 -8 12 8', '#fff', .9, .8) + `<circle cx="30" cy="24" r="2.2" fill="#8FC9E8" ${st(1.2)}/>`, front: '' },
    bowls:{ back: '', front: V('M6 38 H26 L23 46 H9 Z', '#E86A86', 2.4) + P(el(16, 38, 10, 2.8), '#C98A4B', 2) + `<circle cx="13" cy="37.4" r="1.6" fill="#8A5A2E"/><circle cx="18" cy="37.8" r="1.6" fill="#8A5A2E"/>` +
        V('M34 38 H54 L51 46 H37 Z', '#8FC9E8', 2.4) + P(el(44, 38, 10, 2.8), '#BFE3F5', 2) + HL(41, 37.6, 3.4, .9, .9) + L('M10 42 h4 M38 42 h4', '#fff', 1.4, .6) },
    kicker:{ back: '', front: P('M14 40 q14 -12 30 0 q-16 10 -30 0 z', '#F5C04A', 2.4) + SD('M14 40 q14 -12 30 0 q-16 10 -30 0 z') + P('M44 40 l8 -6 v12 z', '#F08A4B', 2.2) +
        L('M24 35 q-2 5 0 10 M32 34 q-2 6 0 12', '#E0A53A', 1.4) + `<circle cx="19" cy="38.5" r="1.4" fill="${O}"/>` + L('M15 42 q2 1 4 0', O, 1.2) + HL(28, 36, 4, 1.4, .6) },
    scratchboard:{ back: P('M4 46 L46 24 L56 28 L14 50 Z', '#E9D7B4', 2.6) + L('M10 45 L49 25 M14 46 L52 26 M18 47 L54 27', '#B99A6A', 1.4) + P('M46 24 L56 28 V36 L46 32 Z', '#C98A4B', 2.2) + SD('M46 24 L56 28 V36 L46 32 Z') +
        L('M8 44 L44 25', '#fff', 1.6, .5) + L('M20 43 V32', O, 1.4) + ball(20, 31, 2.8, '#E86A86'), front: '' },
    tent:{ back: P('M12 46 L30 6 L48 46 Z', '#3B2E58', 0),
      front: P('M4 46 L30 0 L56 46 Z M20 46 L30 22 L40 46 Z', '#F3E6CC', 3, ' fill-rule="evenodd"') + SD('M4 46 L30 0 L56 46 Z') + `<path d="M8.5 38 L13 30 L47 30 L51.5 38 Z" fill="#E86A86" opacity=".85"/>` +
        L('M20 46 L30 22 L40 46', O, 3) + L('M30 0 L24 -6 M30 0 L36 -6 M30 0 L30 -7', O, 2) + P('M30 22 L22 46 L26 46 Z', '#E3CFA8', 1.6) + `<path d="M13 30 h4 l-2 4 z M23 30 h4 l-2 4 z M43 30 h4 l-2 4 z" fill="#F5C04A"/>` + RM('M10 40 L28 6', 1.8, .4) },
    bigbox:{ back: P('M6 18 L13 8 H47 L54 18 Z', '#7A4A24') + P('M13 8 L9 -4 L45 -1 L47 8 Z', '#C48B52', 2.5) + SD('M13 8 L9 -4 L45 -1 L47 8 Z') + DK('M8 18 L14 10 H46 L52 18 Z', .25),
      front: P('M6 18 L-2 28 L7 30 Z', '#C48B52', 2.5) + P('M54 18 L62 28 L53 30 Z', '#B97E47', 2.5) + V(rr(6, 18, 48, 28, 2), '#D9A066') + `<rect x="25" y="18" width="10" height="28" fill="#EED2A0" opacity=".85"/>` +
        L('M11 26 H22 M11 31 H18', '#B9824B', 2) + L('M40 36 l4 -4 l4 4 M44 32 v8', '#B9824B', 1.6) + RM('M9 21.5 H23') + L('M6 18 H54', O, 3) },
    blanket:{ back: P('M4 36 Q30 28 56 36 L54 46 Q30 52 6 46 Z', '#E2453C') + L('M12 32 L14 49 M24 30 L25 51 M36 30 L35 51 M48 32 L46 49', '#FFF8E6', 2.4, .75) + L('M5 39 Q30 32 55 39 M6 44 Q30 37 54 44', '#FFF8E6', 2, .6) + CP('M4 36 Q30 28 56 36 L54 46 Q30 52 6 46 Z') +
        L('M6 46 l-2 3 M12 48 l-1 3 M48 48 l1 3 M54 46 l2 3', O, 1.2), front: '' },
    radio:{ back: V(rr(12, 20, 36, 26, 6), '#E86A86') + GR(rr(12, 20, 36, 26, 6)) + P(el(23, 33, 7, 7), '#F3E6CC', 2) + L('M18 30 H28 M17 33 H29 M18 36 H28', '#C9A97A', 1.2) + P(rr(33, 26, 11, 6, 1.5), '#FFF8E6', 1.6) + L('M36 26 V32', '#E2453C', 1.2) +
        knob(36, 38) + knob(42, 38) + L('M40 20 L50 4', O, 1.6) + knob(50, 4, '#8C82A3', 1.4) + L('M14 46 v2 M46 46 v2', O, 2.4) + RM('M15 24 H30', 1.8, .5), front: '' },
    books:{ back: [[10, 38, 40, '#5B4BC4'], [13, 31, 34, '#F5C04A'], [9, 24, 38, '#3FA885']].map(([x, y, w, c]) => VT(rr(x, y, w, 8, 1.5), c, 2.4) + `<rect x="${x + w - 7}" y="${y + 1.5}" width="4" height="5" fill="#FFF8E6" opacity=".9"/>` + L(`M${x + 3} ${y + 4} H${x + w - 10}`, '#fff', 1, .45)).join(''), front: '' },
    drum:{ back: '', front: P(el(30, 34, 13, 4), '#FFF8E6', 2.4) + V('M17 34 V42 Q30 48 43 42 V34 Q30 40 17 34 Z', '#E2453C', 2.4) + L('M17 34 L24 43 L30 37 L36 43 L43 34', '#F5C04A', 1.6) +
        P('M46 30 L56 22', 'none', 3) + L('M46 30 L56 22', '#C98A4B', 1.2) + knob(56, 22, '#F3E6CC', 2) + RM('M20 36 V40', 1.6, .55) },
    beanbag:{ back: P('M8 44 Q2 30 12 22 Q22 12 36 16 Q52 18 54 34 Q56 46 40 47 H18 Q9 47 8 44 Z', '#5B4BC4') + CP('M10 43 Q5 30 13 24 Q22 15 35 18 Q50 20 52 34 Q53 44 40 45 H18 Q10 45 10 43 Z') + SD('M8 44 Q2 30 12 22 Q22 12 36 16 Q52 18 54 34 Q56 46 40 47 H18 Q9 47 8 44 Z') +
        L('M14 32 Q30 28 46 34', '#463A9E', 1.6) + RM('M13 26 q6 -8 16 -9', 2.2, .55), front: '' },
    hearth:{ back: V(rr(4, 6, 52, 40, 3), '#D96F55') + `<path d="M4 14 H56 M4 22 H56 M4 30 H56 M4 38 H56 M16 6 V14 M36 6 V14 M10 14 V22 M28 14 V22 M46 14 V22" stroke="#B9523C" stroke-width="1.4" fill="none"/>` +
        P('M16 46 V30 Q16 20 30 20 Q44 20 44 30 V46 Z', '#2B1F35', 2.6) + L('M20 44 H40', '#8A5A2E', 3) + flame(26, 42, 1.4) + flame(33, 43, 1.7) + VT(rr(0, 0, 60, 7, 2), '#8A5A2E', 2.6) + GR(rr(0, 0, 60, 7, 2)) +
        P('M8 0 v-6 h6 v6 z', '#8FC9E8', 1.6) + P('M46 0 l2 -8 h4 l2 8 z', '#F5C04A', 1.6), front: '' },
  }; })());
Object.assign(DECOR_SHADOW, { heartbed:27, pinkpouf:21, cloudrug:0, vanity:0, starlamp:[30, 9], cuckoo:0, rocker:27, oillamp:[30, 9], blocks:[30, 15], slide:27, ballpit:26, stepshelf:0,
  monstera:[30, 15], hangpot:0, grassbed:26, catgrass:[30, 11], porthole:0, lifering:0, boatbed:27, shellrug:0, lighthouse:[30, 10], stump:[30, 20], hollow:[30, 18], mushlamp:[30, 9],
  birdhouse:0, leafrug:0, pinecone:[30, 7], painting:0, wallshelf:0, catclock:0, flags:0, photos:0, bridge:0, sofa:28, armchair:23, stool:[30, 16], fountain:[30, 15], bowls:[30, 23],
  kicker:[30, 15], scratchboard:26, tent:27, bigbox:27, blanket:0, radio:[30, 18], books:[30, 20], drum:[30, 14], beanbag:25, hearth:28 });

/* Волна 1: тематические наборы (DECOR_SETS). Набор собран, если все его предметы стоят в одной комнате.
   Бонус честный и маленький: +1% монет за заказы за каждый собранный набор (каждый набор считается один раз), плюс лёгкий эффект в комнате. */
Object.assign(Decor, {
  /** Прогресс наборов в комнате r: [{ id, set, have, total, full }] — только наборы, у которых в комнате есть хоть один предмет (all — все). */
  setsIn(r = 'living', all = false){ const here = new Set(this.inRoom(r).map(p => p.i));
    return Object.entries(DECOR_SETS).map(([id, s]) => { const have = s.items.filter(i => here.has(i)).length; return { id, set: s, have, total: s.items.length, full: have === s.items.length }; })
      .filter(x => all || x.have > 0); },
  /** Сколько предметов набора куплено (в любой комнате или в кладовке). */
  setOwned(id){ const s = DECOR_SETS[id]; return s ? s.items.filter(i => (S.decor.owned[i] || 0) > 0).length : 0; },
  /** Собранные наборы: { setId: комната }. */
  fullSets(){ const out = {}; for (const r of Object.keys(ROOMS)) for (const x of this.setsIn(r)) if (x.full && !out[x.id]) out[x.id] = r; return out; },
  /** Бонус уюта от наборов (доля к монетам за заказы). */
  setCare(){ return S && S.decor ? Object.keys(this.fullSets()).length * BALANCE.spend.decorSets.bonus : 0; },
  /** Лёгкий эффект собранного набора в комнате: до 10 частиц, анимация только transform/opacity (CSS). */
  setFx(fx){ const R = mulberry32(fnvStr('fx' + fx) >>> 0), n = fx === 'waves' ? 3 : 10, out = [];
    for (let i = 0; i < n; i++){ const x = (20 + R() * 320).toFixed(0), y = (40 + R() * 190).toFixed(0), d = (-R() * 8).toFixed(1), s = `style="animation-delay:${d}s"`;
      if (fx === 'hearts') out.push(`<path class="sfx sfx-up" ${s} d="M${x} ${y} c-4 -5 -10 -1 -6 4 l6 5 l6 -5 c4 -5 -2 -9 -6 -4 z" fill="#F7A8BE" opacity=".8"/>`);
      if (fx === 'dust') out.push(`<circle class="sfx sfx-dust" ${s} cx="${(140 + R() * 120).toFixed(0)}" cy="${(80 + R() * 120).toFixed(0)}" r="${(1.2 + R() * 1.4).toFixed(1)}" fill="#FFF1C9"/>`);
      if (fx === 'bubbles') out.push(`<circle class="sfx sfx-up" ${s} cx="${x}" cy="${y}" r="${(4 + R() * 4).toFixed(1)}" fill="#BFE3F5" fill-opacity=".35" stroke="#fff" stroke-width="1.4"/>`);
      if (fx === 'leaves') out.push(`<path class="sfx sfx-fall" ${s} d="M${x} ${(R() * 60).toFixed(0)} q6 -6 10 0 q-6 6 -10 0 z" fill="${i % 2 ? '#7FC77A' : '#F5C04A'}" stroke="#2E8A6C" stroke-width="1"/>`);
      if (fx === 'fireflies') out.push(`<g class="sfx sfx-fly" ${s}><circle cx="${x}" cy="${y}" r="5" fill="#FFE59A" opacity=".35"/><circle cx="${x}" cy="${y}" r="1.8" fill="#FFF8C4"/></g>`);
      if (fx === 'waves') out.push(`<path class="sfx sfx-wave" ${s} d="M-40 ${262 - i * 6} q15 -6 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 V270 H-40 Z" fill="#8FC9E8" opacity="${(.35 - i * .08).toFixed(2)}"/>`); }
    if (fx === 'waves') for (let i = 0; i < 6; i++) out.push(`<circle class="sfx sfx-up" style="animation-delay:${(-R() * 8).toFixed(1)}s" cx="${(20 + R() * 320).toFixed(0)}" cy="${(170 + R() * 80).toFixed(0)}" r="${(2 + R() * 2.5).toFixed(1)}" fill="none" stroke="#fff" stroke-width="1.3"/>`);
    return `<g class="setfx" pointer-events="none">${out.join('')}</g>`; },
});