const TOWN_MAP = {
  // волна 2: карта ×2 — западная половина (старый город, 0…720) и восточная (TOWN_EAST, 720…1440). WW — ширина западной половины
  W: 1440, WW: 720, H: 780, uid: 0,
  /** Новогодняя ёлка на площади (в замёрзшей чаше фонтана): ярусы со снегом, игрушки, мишура, звезда, огоньки (glow) и подарок дня. */
  xtree(cx, y, st, glow){ const O = THEME.outline, BALL = ['#E2453C', '#F5C04A', '#5B4BC4', '#8FC9E8', '#E86A86'];
    let s = `<g class="tobj xtree" data-o="xtree"><ellipse cx="${cx}" cy="${y + 102}" rx="36" ry="16" fill="#CFE3F2" ${st()}/><ellipse cx="${cx}" cy="${y + 96}" rx="36" ry="10" fill="#F2F8FD" ${st(2)}/>` +
      `<path d="M${cx - 26} ${y + 95} q8 -3 14 0 M${cx + 10} ${y + 98} q8 -3 16 0" stroke="#fff" stroke-width="2" fill="none" opacity=".9"/>` + Art.contact(cx + 8, y + 96, 30, 6) +
      `<rect x="${cx - 4}" y="${y + 84}" width="8" height="12" fill="#8A5A2E" ${st(2)}/>`;
    for (let k = 3; k >= 0; k--){ const t = y + 24 + k * 15, b = t + 26, w = 9 + k * 7.5;
      s += `<path d="M${cx} ${t} L${cx + w} ${b} Q${cx} ${b + 5} ${cx - w} ${b} Z" fill="#2E8A6C" ${st(2.4)}/><path d="M${cx} ${t + 2} L${cx - w + 2} ${b - 1} Q${cx - w * .45} ${b + 2.5} ${cx - w * .12} ${b + 2.6} Z" fill="#3FA885"/>` +
        `<path d="M${cx - w * .82} ${b - .5} Q${cx} ${b + 4} ${cx + w * .82} ${b - .5}" stroke="#FFFFFF" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
        `<path d="M${cx - w * .55} ${b - 9} Q${cx} ${b - 4} ${cx + w * .6} ${b - 12}" stroke="#F5C04A" stroke-width="1.6" fill="none" stroke-dasharray="3 2"/>`;
      for (let j = 0; j < k + 1; j++){ const fx = (j + .5) / (k + 1) * 2 - 1, bx = cx + fx * w * .72, by = b - 3 - Math.abs(fx) * 2;
        s += `<circle cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="2.8" fill="${BALL[(j + k) % 5]}" stroke="${O}" stroke-width="1.2"/><circle cx="${(bx - .9).toFixed(1)}" cy="${(by - .9).toFixed(1)}" r=".9" fill="#fff"/>`; }
      for (let j = 0; j < 2 + k; j++){ const lx = cx + ((j + .5) / (2 + k) * 2 - 1) * w * .55, ly = b - 11 + (j % 2) * 3; s += `<circle cx="${lx.toFixed(1)}" cy="${ly.toFixed(1)}" r="1.4" fill="#FFF3B0"/>`; glow.push([lx, ly, 7, j % 3]); } }
    s += `<path d="M${cx} ${y + 13} l2.6 5.6 6 .6 -4.5 4 1.4 6 -5.5 -3.2 -5.5 3.2 1.4 -6 -4.5 -4 6 -.6 z" fill="#F5C04A" ${st(2)}/>`; glow.push([cx, y + 21, 22, 0]);
    if (Holiday.giftReady()) s += `<g class="ngift"><rect x="${cx - 30}" y="${y + 88}" width="14" height="11" rx="1.5" fill="#E2453C" ${st(2)}/><path d="M${cx - 23} ${y + 88} v11 M${cx - 30} ${y + 93} h14" stroke="#F5C04A" stroke-width="2.2"/><path d="M${cx - 23} ${y + 88} q-5 -6 -6 0 q1 2 6 0 q5 -6 6 0 q-1 2 -6 0" fill="#F5C04A" ${st(1.2)}/>` +
      `<rect x="${cx + 15}" y="${y + 90}" width="12" height="10" rx="1.5" fill="#5B4BC4" ${st(2)}/><path d="M${cx + 21} ${y + 90} v10" stroke="#FFFFFF" stroke-width="2.2"/></g>`;
    return s + '</g>'; },
  // прямоугольники зданий [x, y, w, h]: по ним рисуются замки, подписи и места работников
  rect:{ library:[15,20,210,175], bakery:[256,20,100,175], cafe:[364,20,100,175], townhall:[496,20,210,175],
    home:[15,228,210,190], park:[256,228,208,190], market:[496,228,210,190],
    vet:[15,452,100,188], post:[125,452,100,188], salon:[256,452,100,188], casino:[364,452,100,188], fish:[496,452,100,188], houses:[604,452,102,188],
    port:[400,660,240,110] },
  nodes:{ A:[12,211], B:[240,211], C:[480,211], D:[708,211], E:[12,436], F:[240,436], G:[480,436], H:[708,436], I:[240,14], J:[480,14], K:[240,646], L:[480,646], M:[480,684], N:[600,684] },
  edges:{ A:['B'], B:['A','C','I','F'], C:['B','D','J','G'], D:['C'], E:['F'], F:['E','G','B','K'], G:['F','H','C','L'], H:['G'], I:['B'], J:['C'], K:['F'], L:['G','M'], M:['L','N'], N:['M'] },
  strays:[[300,400],[330,392],[420,402],[548,420]],
  lamps:[[228,196],[252,196],[468,196],[492,196],[228,421],[252,421],[468,421],[492,421],[120,196],[600,196],[120,421],[600,421],[468,640]],
  /** Районы для быстрого перехода: [имя, центр]. Восточные — из TOWN_EAST. */
  nav(){ return [{ id:'square', name:Tr('Площадь'), at:[360, 320] }, { id:'port', name:Tr('Порт'), at:[520, 690] }, ...(typeof TOWN_EAST !== 'undefined' ? TOWN_EAST.NAV : [])]; },
  /** Дороги (полировка): брусчатка с бордюром из светлого камня и тенью; бордюры кладутся первыми, заливки поверх — перекрёстки чистые. */
  roads(R){ return R.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#2B1F35" stroke-opacity=".2" stroke-width="10"/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="#E6DCCB" stroke-width="7"/>`).join('') +
      `<path d="${R.map(([x, y, w, h]) => w > h ? `M${x} ${y - 3} H${x + w} M${x} ${y + h + 3} H${x + w}` : `M${x - 3} ${y} V${y + h} M${x + w + 3} ${y} V${y + h}`).join(' ')}" stroke="#B9AC98" stroke-width="1" stroke-dasharray="1 11"/>` +
      R.map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" style="fill:var(--t-road)"/>`).join(''); },
  /** Берег (полировка): песок с камешками, мокрая полоса, вода светлее у края и темнее к глубине. Обводка — только по линии берега (между листами нет шва). */
  shore(X, W){ const O = THEME.outline, n = Math.ceil(W / 80), wave = y => `M${X - 6} ${y} H${X} Q${X + 40} ${y - ((X / 80) % 2 ? -8 : 8)} ${X + 80} ${y}` + Array.from({ length: n - 1 }, (_, i) => ` T${X + 160 + i * 80} ${y}`).join('') + ` H${X + W + 6}`;
    let peb = ''; for (let x = X + 7; x < X + W; x += 23) peb += `M${x} ${656 + (x * 7 % 9)} h.01 M${x + 11} ${662 + (x % 5)} h.01 `;
    return `<rect x="${X - 6}" y="650" width="${W + 12}" height="30" fill="#EBD6AE"/><path d="M${X - 6} 651 H${X + W + 6}" stroke="#D9C39A" stroke-width="2"/><path d="${peb}" stroke="#BFA780" stroke-width="3.5" stroke-linecap="round"/>` +
      `<path d="${wave(664)}" stroke="#D2B486" stroke-width="7" fill="none" opacity=".7"/>` +
      `<path d="${wave(668)} V786 H${X - 6} Z" style="fill:var(--t-water)"/><path d="${wave(668)} V786 H${X - 6} Z" fill="url(#aWater)" pointer-events="none"/>` +
      `<path d="${wave(700)} V786 H${X - 6} Z" fill="#2F4A7A" opacity=".1" pointer-events="none"/><path d="${wave(676)}" stroke="#FFFFFF" stroke-width="12" fill="none" opacity=".2"/>` +
      `<path d="${wave(668)}" stroke="${O}" stroke-width="2.6" fill="none"/>`; },
  /** Край карты (полировка): опушка из крон вдоль края — top/left/right; segs — участки [от, до] (между ними проходят дороги). */
  fringe(side, segs){ const O = THEME.outline, R = mulberry32(segs[0][0] * 7 + side.length);
    const one = (a, b, d0, col) => { let d = ''; const L = side === 'top' ? 0 : side === 'left' ? 0 : this.W, sgn = side === 'right' ? -1 : 1;
      const pt = (u, v) => side === 'top' ? `${u.toFixed(1)} ${(v * sgn).toFixed(1)}` : `${(L + v * sgn).toFixed(1)} ${u.toFixed(1)}`;
      d = `M${pt(a, -6)} L${pt(a, d0 * .5)}`; for (let u = a; u < b;){ const s = Math.min(b - u, 12 + R() * 10), dep = d0 + R() * 7; d += ` Q${pt(u + s / 2, dep * 1.5)} ${pt(u + s, d0 * .45)}`; u += s; }
      return `<path d="${d} L${pt(b, -6)} Z" fill="${col}" ${col === '#2E8A6C' ? `stroke="${O}" stroke-width="2.2" stroke-linejoin="round"` : ''}/>`; };
    return '<g pointer-events="none">' + segs.map(([a, b]) => one(a, b, 10, '#2E8A6C') + one(a + 6, b - 6, 5, '#3FA885')).join('') + '</g>'; },
  /** Места работников: вдоль «тротуара» у входа. */
  spots(b){ const R = this.rect[b]; if (!R) return []; const n = BUILDING_SLOTS[b] || 2, [x, y, w, h] = R;
    if (b === 'port') return Array.from({ length: n }, (_, i) => [x + 20 + i * 26, y + 24]);
    return Array.from({ length: n }, (_, i) => [x + w * (i + 1) / (n + 1), y + h + 2]); },
  bang(b){ const R = this.rect[b]; if (!R) return null; return b === 'market' ? [R[0] + R[2] - 14, R[1] - 2] : b === 'park' ? [R[0] + R[2] - 20, R[1] + 6] : [R[0] + R[2] / 2, R[1] + 4]; },
  /** Слои города: { base, live, top, light } — строятся один раз на набор (праздник, открытые здания, подарок) и кэшируются.
      light — данные для слоя света фазы (окна, фонари, огоньки), см. TOWN_MAP.light(phase). */
  _cache: null,
  layers(isOpen){ const key = JSON.stringify([I18N.lang + I18N.fitGen, Holiday.look(), typeof TownDecor !== 'undefined' ? JSON.stringify(TownDecor.st().at) : '', Object.keys(BUILDING_SLOTS).map(b => isOpen(b) ? 1 : Town.lockOf(b)), Holiday.giftReady(), typeof Projects !== 'undefined' ? Projects.sig() + Season.id() : '', typeof Places !== 'undefined' ? Places.openRooms().join() : '', S && S.lights ? Object.keys(S.lights).join() : '']); // правки 6: стадии проектов (и сезон — для катка); игра 2.2: комнаты Кошатника
    if (!this._cache || this._cache.key !== key) this._cache = { key, ...this.build(isOpen), east: typeof TOWN_EAST !== 'undefined' ? TOWN_EAST.build(isOpen) : null };
    return this._cache; },
  /** Вся карта одной строкой (для проверок): основа, живой слой, ночной свет, верх. */
  svg(isOpen){ const L = this.build(isOpen), E = typeof TOWN_EAST !== 'undefined' ? TOWN_EAST.build(isOpen) : null;
    return L.base + L.live + this.light('night', L.light) + L.top + (E ? E.sheets.map(h => h.base + h.live + this.light('night', h.light, h.box)).join('') : ''); },
  /** Свет фазы для листа карты (w — запад, остальные — листы TOWN_EAST). */
  lightFor(phase, id){ const C = this._cache; if (!C) return ''; if (id === 'w') return this.light(phase, C.light);
    const h = C.east && C.east.sheets.find(x => x.id === id); return h ? this.light(phase, h.light, h.box) : ''; },
  /** Свет фазы — отдельный слой поверх основы: оттенок, виньетка, горящие окна, фонари, огоньки. Без фильтров. */
  LIGHT: { morning:{ tint:'#FFD9A8', o:.14, lamp:0 }, day:{ tint:'#FFFFFF', o:0, lamp:0 }, sunset:{ tint:'#F08A4B', o:.22, lamp:.55 }, night:{ tint:'#1E1A40', o:.5, lamp:1 } },
  light(phase, D = this._cache && this._cache.light, box){ const P = this.LIGHT[phase] || this.LIGHT.day, k = P.lamp, [X, Y, W, H] = box || [0, 0, this.WW, this.H], O = THEME.outline, f = v => (+v).toFixed(1);
    let s = `<svg class="tlight" data-phase="${phase}" viewBox="${X} ${Y} ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg" style="--t-lamp:${k}">`;
    if (P.o) s += `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="${P.tint}" opacity="${P.o}"/>`;
    if (k && D){ let cross = '';
      for (const [t, x, y, w, h, G] of D.winR){
        if (t === 'g' && G){ // игра 1.7: оранжерея — тёплое стекло с прозрачностью, растения светятся изнутри, мягкое пятно света вокруг
          s += Art.glow(x + w / 2, y + h * .6, w * .85, 'Warm', .5 * k) + `<path d="${G.dome}" fill="#FFE9A8" opacity="${(.3 * k).toFixed(2)}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="#FFE9A8" opacity="${(.34 * k).toFixed(2)}"/>` +
            G.plants.map(([px, py, r, c]) => `<circle cx="${px}" cy="${py}" r="${r}" fill="${c}" opacity="${(.62 * k).toFixed(2)}"/>`).join('') +
            (G.frame ? `<path d="${G.frame}" stroke="#FFF1C4" stroke-width="2.2" opacity="${(.7 * k).toFixed(2)}"/>` : '') +
            `<path d="M${f(x + 4)} ${f(y + 3)} l5 9 M${f(x + w - 12)} ${f(y + 2)} l4 8" stroke="#FFF6D0" stroke-width="2" stroke-linecap="round" opacity="${(.55 * k).toFixed(2)}"/>`; continue; }
        if (t === 'k'){ // игра 2.2: комната Кошатника в разрезе — тёплый свет внутри, мебель видна; свет мягко выходит за стены
          s += (G && G.d ? `<path d="${G.d}" fill="#FFD36B" opacity="${(.2 * k).toFixed(2)}"/>` : `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#FFD36B" opacity="${(.2 * k).toFixed(2)}"/>`) +
            Art.glow(x + w / 2, y + h * .45, Math.max(w, h) * .62, 'Warm', .7 * k); continue; }
        // полировка A: окно светится мягко — тёплый градиент сверху вниз, а не сплошная плашка; в части окон на подоконнике сидит кот (силуэт за переплётом)
        if (t === 'c'){ s += `<circle cx="${x}" cy="${y}" r="${w}" fill="url(#aWinLit)" opacity="${(.85 * k).toFixed(2)}"/>`; cross += `M${x} ${y - w} V${y + w} M${x - w} ${y} H${x + w} `; }
        else { s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="url(#aWinLit)" opacity="${(.85 * k).toFixed(2)}"/>`;
          if (t === 'r'){ cross += `M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w} `; const z = Math.min(w * .62, h * .7);
            if (phase === 'night' && w >= 12 && h >= 14 && (Math.round(x * 3 + y) % 7) === 2) s += `<use href="#aCatWin" x="${f(x + (Math.round(y) % 2 ? w - z - 1 : 1))}" y="${f(y + h - z)}" width="${f(z)}" height="${f(z)}" opacity=".78"/>`; } } }
      s += `<path d="${cross}" stroke="${O}" stroke-width="1.6" opacity="${(.8 * k).toFixed(2)}"/>`;
      // полировка A: на воде — дорожка луны ночью и тёплая дорожка солнца на закате (полоски и мягкое пятно, без анимации)
      if (D.moon) for (const [mx, y0, y1] of D.moon){ const night = phase === 'night', c = night ? 'url(#aMoonPath)' : '#FFC27A'; let d = '';
        for (let yy = y0, i = 0; yy < y1; yy += 7, i++){ const w = 6 + (yy - y0) / (y1 - y0) * 22 + (i % 3) * 3; d += `M${f(mx - w / 2 + (i % 2 ? 3 : -3))} ${yy} h${f(w)} `; }
        s += `<ellipse cx="${mx}" cy="${f((y0 + y1) / 2)}" rx="34" ry="${f((y1 - y0) / 2)}" fill="url(#aGlow${night ? 'Cool' : 'Warm'})" opacity="${(.55 * k).toFixed(2)}"/><path d="${d}" stroke="${c}" stroke-width="2.4" stroke-linecap="round" opacity="${(.8 * k).toFixed(2)}"/>`; }
      s += D.wins.map(([wx, wy]) => Art.glow(wx, wy, 20, 'Warm', .75 * k)).join('');
      s += D.doorLamps.map(([dx, dy, gy]) => `<ellipse cx="${f(dx - 10)}" cy="${f(gy || dy + 30)}" rx="28" ry="7" fill="url(#aGlowWarm)" opacity="${(.55 * k).toFixed(2)}"/>` + Art.glow(dx, dy, 16, 'Warm', .85 * k) + `<circle cx="${f(dx)}" cy="${f(dy)}" r="2.6" fill="#FFF6D0" opacity="${k}"/>`).join('');
      s += (D.lamps || this.lamps).map(([lx, ly]) => Art.glow(lx, ly - 16, 30, 'Warm', .9 * k) + `<ellipse cx="${lx}" cy="${ly + 3}" rx="30" ry="11" fill="url(#aGlowWarm)" opacity="${(.6 * k).toFixed(2)}"/>`).join('');
      // волна 2: луч маяка вращается (scaleX — луч обегает башню), только когда светло от фонарей
      if (D.beams) s += D.beams.map(([bx, by]) => `<g class="beam2" style="transform-origin:${bx}px ${by}px;opacity:${k}"><path d="M${bx} ${by} L${bx + 190} ${by - 34} L${bx + 190} ${by + 34} Z" fill="#FFF3B0" opacity=".38"/><path d="M${bx} ${by} L${bx + 190} ${by - 14} L${bx + 190} ${by + 14} Z" fill="#FFFFFF" opacity=".35"/></g>`).join('');
      if (D.glows) s += D.glows.map(([gx, gy, r, o]) => Art.glow(gx, gy, r, 'Warm', o * k)).join('');
      // правки 3.1: праздничные огоньки — три группы по фазам (tw0/tw1/tw2): одна анимация на группу, мерцают вразнобой за счёт фаз
      s += [0, 1, 2].map(j => { const g = D.nyGlow.filter(x => x[3] % 3 === j); return g.length ? `<g class="tw tw${j}">${g.map(([gx, gy, r]) => `<circle cx="${f(gx)}" cy="${f(gy)}" r="${r}" fill="url(#aGlowWarm)"/>`).join('')}</g>` : ''; }).join(''); }
    return s + '</svg>'; },
  /** Правки 3.1: пена и блики на воде — одна группа, анимация glint висит на группе. */
  glints(items){ return items.length ? `<g class="glint">${items.join('')}</g>` : ''; }, // одна группа на море: бюджет анимаций города — не больше 25
  build(isOpen){ const O = THEME.outline, st = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round"`, wins = [], winR = [], live = [];
    // дополнение 3: Новый год — снег на крышах, деревьях и кустах, гирлянды, ёлка на площади. nyGlow — огоньки, светящиеся ночью
    const ny = Holiday.look(), nyGlow = [], SNOW = '#FFFFFF';
    /** Шапка снега на крыше: белая волнистая полоса в верхней части ската (по контуру крыши). */
    const snowRoof = d => { const tk = d.match(/[MLHVZ]|-?\d+(?:\.\d+)?/g), xs = [], ys = []; let cmd = 'M', cx = 0, cy = 0;
      for (let i = 0; i < tk.length; i++){ const t = tk[i]; if (/[A-Z]/.test(t)){ cmd = t; continue; }
        if (cmd === 'H') cx = +t; else if (cmd === 'V') cy = +t; else { cx = +t; cy = +tk[++i]; } xs.push(cx); ys.push(cy); }
      const x0 = Math.min(...xs) - 6, x1 = Math.max(...xs) + 6, y0 = Math.min(...ys), y1 = Math.max(...ys), h = Math.max(7, (y1 - y0) * .45), id = 'sn' + (++TOWN_MAP.uid);
      let wave = `M${x0} ${y0 - 10} H${x1} V${(y0 + h).toFixed(1)}`; for (let x = x1, k = 0; x > x0; x -= 11, k++) wave += ` Q${(x - 5.5).toFixed(1)} ${(y0 + h + (k % 2 ? 6 : 2.5)).toFixed(1)} ${(x - 11).toFixed(1)} ${(y0 + h).toFixed(1)}`;
      return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})" pointer-events="none"><path d="${wave} Z" fill="${SNOW}" stroke="${O}" stroke-width="2"/><path d="${wave} Z" fill="url(#aTop)" opacity=".6"/></g><path d="${d}" fill="none" ${st()} pointer-events="none"/>`; };
    /** Гирлянда-провисание с лампочками разных цветов; ночью лампочки светятся и мигают. */
    // полировка A: лампочки всех гирлянд — по одному контуру на цвет плюс общая обводка (было ~80 отдельных элементов); провод — у каждой гирлянды свой
    const BULB = ['#E86A86', '#F5C04A', '#3FA885', '#8FC9E8', '#FFFFFF'], bulbs = ['', '', '', '', ''];
    const garland = (x1, y1, x2, y2, n) => { const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + 7 + (x2 - x1) * .04;
      for (let i = 1; i < n; i++){ const t = i / n, x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2, y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * my + t * t * y2 + 2.2;
        bulbs[i % 5] += `M${x.toFixed(1)} ${(y - .6).toFixed(1)} v1.2 `; nyGlow.push([x, y, 9, i % 3]); }
      return `<path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" fill="none" stroke="${O}" stroke-width="1.3" pointer-events="none"/>`; };
    const bulbSvg = () => bulbs.some(Boolean) ? `<g pointer-events="none"><path d="${bulbs.join('')}" stroke="${O}" stroke-width="5" stroke-linecap="round"/>${bulbs.map((d, i) => d ? `<path d="${d}" stroke="${BULB[i]}" stroke-width="4" stroke-linecap="round"/>` : '').join('')}</g>` : '';
    // Art: тень здания мягче — лёгкая заливка плюс густая контактная тень у основания
    // Art: тень здания отбрасывается от солнца (длина зависит от времени суток, см. .cast) + густая тень у основания
    const shadow = (x, y, w, h) => `<rect class="cast" x="${x + 2}" y="${y}" width="${w}" height="${h}" rx="4" fill="#2B1F35"/>` + Art.contact(x + w / 2 + 4, y + h + 3, w * .62, 9, .9);
    // окно (Art): перемычка, шторки, блик на стекле, подоконник; у части окон ящик с цветами; ночью светится
    const FLW = ['#E86A86', '#F5C04A', '#FFFFFF', '#8C7FE0'], doorLamps = [];
    // игра 2: одинаковые по стилю и не перекрывающиеся мелочи рисуем одним контуром (картинка та же, элементов меньше)
    const rr = (x, y, w, h, r) => `M${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} H${x + r} A${r} ${r} 0 0 1 ${x} ${y + h - r} V${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z `;
    const dot = (cx, cy, r) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z `;
    const win = (x, y, w = 18, h = 20, sh = null) => { wins.push([x + w / 2, y + h / 2]); winR.push(['r', x, y, w, h]); const k = Math.abs(Math.round(x * 13 + y * 7)) % 5;
      return (sh ? `<path d="${rr(x - 7, y, 7, h, 1.5)}${rr(x + w, y, 7, h, 1.5)}" fill="${sh}" ${st(2)}/>` +
          `<path d="M${x - 5} ${y + 4} h3 M${x - 5} ${y + h / 2} h3 M${x - 5} ${y + h - 4} h3 M${x + w + 2} ${y + 4} h3 M${x + w + 2} ${y + h / 2} h3 M${x + w + 2} ${y + h - 4} h3" stroke="${O}" stroke-width="1" opacity=".35"/>` : '') +
        `<rect x="${x - 2}" y="${y - 5}" width="${w + 4}" height="5" rx="1.5" fill="#FFFFFF" opacity=".75" ${st(1.6)}/>` +
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" style="fill:var(--t-win)"/>` +
        `<path d="M${x + 1.5} ${y + 1.5} h${(w * .3).toFixed(1)} q${(-w * .12).toFixed(1)} ${(h * .4).toFixed(1)} ${(-w * .3).toFixed(1)} ${(h * .65).toFixed(1)} z M${x + w - 1.5} ${y + 1.5} h${(-w * .3).toFixed(1)} q${(w * .12).toFixed(1)} ${(h * .4).toFixed(1)} ${(w * .3).toFixed(1)} ${(h * .65).toFixed(1)} z" fill="${k < 2 ? '#F7C6D2' : '#FFF1C9'}" opacity=".95"/>` +
        `<rect x="${x}" y="${y}" width="${w}" height="3" fill="url(#aAO)"/><path d="M${x + w * .62} ${y + 2.5} L${x + w * .3} ${y + h - 2.5}" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/>` +
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="none" ${st(2.5)}/><path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}" stroke="${O}" stroke-width="1.6"/>` +
        `<rect x="${x - 3}" y="${y + h}" width="${w + 6}" height="4" rx="1.5" fill="#FFFFFF" ${st(2)}/>` +
        (k === 0 && w >= 14 ? `<rect x="${x - 1}" y="${y + h + 4}" width="${w + 2}" height="5" rx="1.5" fill="#B96B4A" ${st(1.5)}/>` +
          Array.from({ length: Math.max(2, Math.round(w / 6)) }, (_, i) => `<circle cx="${(x + 2 + i * (w - 4) / Math.max(1, Math.round(w / 6) - 1)).toFixed(1)}" cy="${y + h + 3}" r="2.2" fill="${FLW[(i + k) % 4]}" stroke="${O}" stroke-width="1"/>`).join('') +
          `<path d="M${x + 1} ${y + h + 4.5} q3 -3 5 0 M${x + w - 6} ${y + h + 4.5} q3 -3 5 0" stroke="#3FA885" stroke-width="2" fill="none"/>` : ''); };
    // дверь (Art): ступенька с тенью, филёнки, блик, ручка; у входа фонарик, который ночью светится
    const door = (x, y, w, h, f, arch = true) => { const dk = Art.dark(f, .28), top = arch ? w / 2 : 4; doorLamps.push([x + w + 6, y + h * .3, y + h + 6]);
      return `<rect x="${x - 4}" y="${y + h}" width="${w + 8}" height="5" rx="1.5" fill="#C9BDB0" ${st(2)}/><rect x="${x - 4}" y="${y + h + 5}" width="${w + 8}" height="3" fill="url(#aAO)"/>` +
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${arch ? w / 2 : 3}" fill="${f}" ${st(2.5)}/>` +
        (w >= 20 ? `<path d="${rr(x + 4, y + top + 2, w / 2 - 6, h * .3, 2)}${rr(x + w / 2 + 2, y + top + 2, w / 2 - 6, h * .3, 2)}${rr(x + 4, y + h * .62, w - 8, h * .28, 2)}" fill="none" stroke="${dk}" stroke-width="1.6"/>` : '') +
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${arch ? w / 2 : 3}" fill="url(#aSide)" pointer-events="none"/>` +
        `<circle cx="${x + w * .75}" cy="${y + h * .55}" r="2" fill="#F5C04A" stroke="${O}" stroke-width="1"/>` +
        `<path d="M${x + w + 2} ${y + h * .3 - 6} h4 v3" ${st(1.4)} fill="none"/><rect x="${x + w + 3.5}" y="${y + h * .3 - 3}" width="5" height="7" rx="1.5" fill="#FFE08A" ${st(1.4)}/>`; };
    const tiles = (d, f, lines) => `<path d="${d}" fill="${f}" ${st()}/>` + `<path d="${d}" fill="url(#aShingle)" pointer-events="none"/>` + (lines ? `<path d="${lines}" stroke="#2B1F35" stroke-width="1.3" opacity=".35" fill="none"/>` : '') + Art.top(d) + `<path d="${d}" fill="url(#aSide)" opacity=".8" pointer-events="none"/>` + (ny ? snowRoof(d) : '');
    // вывеска (Art, волна 2): тень под доской, рамка-кант, блик сверху, тень снизу, два гвоздика
    const sign = (x, y, w0, t, bg = '#FFF8E6', fs = 11, w = I18N.fitW(t, fs, w0, 12)) => `<path d="M${x - w / 2 + 1} ${y - 14} H${x + w / 2 - 1} M${x - w / 2 + 9} ${y - 14} v5 M${x + w / 2 - 9} ${y - 14} v5" stroke="${O}" stroke-width="3" stroke-linecap="round"/><path d="M${x - w / 2 + 1} ${y - 14} H${x + w / 2 - 1}" stroke="#7A6E8E" stroke-width="1.4" stroke-linecap="round"/><rect x="${x - w / 2 + 2}" y="${y - 6}" width="${w}" height="18" rx="6" fill="#2B1F35" opacity=".16"/>` +
      `<rect x="${x - w / 2}" y="${y - 9}" width="${w}" height="18" rx="6" fill="${bg}" ${st(2.2)}/><rect x="${x - w / 2 + 3}" y="${y - 6.5}" width="${w - 6}" height="13" rx="4" fill="none" stroke="${Art.dark(bg, .14)}" stroke-width="1"/>` +
      `<path d="M${x - w / 2 + 6} ${y - 7} H${x + w / 2 - 6}" stroke="#FFFFFF" stroke-width="1.6" stroke-linecap="round" opacity=".8"/><path d="M${x - w / 2 + 5} ${y + 7.5} H${x + w / 2 - 5}" stroke="${Art.dark(bg, .25)}" stroke-width="1.4" stroke-linecap="round" opacity=".7"/>` +
      `<path d="${dot(x - w / 2 + 4.5, y, 1.2)}${dot(x + w / 2 - 4.5, y, 1.2)}" fill="${O}" opacity=".55"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="${fs}" font-weight="900" fill="${O}">${t}</text>`;
    // Art: дерево в три тона — тень снизу справа, кроны-«облачка», блик слева сверху; крона чуть качается
    const tree = (x, y, r = 14) => `<g class="cast-t">${Art.contact(x + r * .6, y + r - 2, r * 1.3, r * .42)}</g>${Art.contact(x, y + r - 1, r * .7, r * .25)}<rect x="${(x - r * .14).toFixed(1)}" y="${(y + r * .35).toFixed(1)}" width="${(r * .28).toFixed(1)}" height="${(r * .72).toFixed(1)}" rx="1" fill="#8A5A2E" ${st(2)}/><g class="sway" style="transform-origin:${x}px ${y + r}px;animation-delay:${((x * 7 + y) % 30) / 10}s">` +
      `<circle cx="${x}" cy="${y}" r="${r}" fill="#3FA885" ${st()}/><path d="M${x + r * .95} ${y + r * .2} A${r} ${r} 0 0 1 ${x - r * .3} ${y + r * .95} Q${x + r * .45} ${y + r * .45} ${x + r * .95} ${y + r * .2} Z" fill="#2E8A6C"/>` +
      `<circle cx="${x - r * .32}" cy="${y - r * .3}" r="${r * .42}" fill="#5DBB8A"/><circle cx="${x - r * .42}" cy="${y - r * .42}" r="${r * .18}" fill="#A8E0B4"/><circle cx="${x + r * .38}" cy="${y - r * .1}" r="${r * .22}" fill="#5DBB8A" opacity=".8"/>` +
      (ny ? `<path d="M${(x - r * .97).toFixed(1)} ${(y - r * .22).toFixed(1)} A${r} ${r} 0 0 1 ${(x + r * .97).toFixed(1)} ${(y - r * .22).toFixed(1)} Q${(x + r * .55).toFixed(1)} ${(y - r * .02).toFixed(1)} ${(x + r * .25).toFixed(1)} ${(y - r * .2).toFixed(1)} Q${(x - r * .1).toFixed(1)} ${(y + r * .1).toFixed(1)} ${(x - r * .45).toFixed(1)} ${(y - r * .15).toFixed(1)} Q${(x - r * .75).toFixed(1)} ${(y + r * .02).toFixed(1)} ${(x - r * .97).toFixed(1)} ${(y - r * .22).toFixed(1)} Z" fill="${SNOW}" stroke="${O}" stroke-width="1.6"/>` : '') +
      `<circle cx="${x}" cy="${y}" r="${r}" fill="none" ${st()}/></g>`;
    // Art: фоновые деревья — круглые и ели, за домами и на свободной траве; дороги, вода и площади не заняты
    const pine = (x, y, r) => `<g class="cast-t">${Art.contact(x + r * .5, y + r * 1.1, r * 1.1, r * .35)}</g><path d="M${x} ${y + r * 1.3} v-${(r * .5).toFixed(1)}" ${st(2)}/>` +
      `<path d="M${x} ${y - r * 1.3} L${x + r * .95} ${y + r * .9} H${x - r * .95} Z" fill="#2E8A6C" ${st(2.2)}/><path d="M${x} ${y - r * 1.3} L${x - r * .95} ${y + r * .9} H${x - r * .2} Z" fill="#3FA885"/>` +
      `<path d="M${x - r * .55} ${y - r * .05} L${x + r * .55} ${y - r * .05} M${x - r * .75} ${y + r * .45} L${x + r * .75} ${y + r * .45}" stroke="#256E57" stroke-width="1.6" stroke-linecap="round"/>` +
      (ny ? `<path d="M${x} ${y - r * 1.3} L${(x + r * .42).toFixed(1)} ${(y - r * .35).toFixed(1)} Q${x} ${(y - r * .55).toFixed(1)} ${(x - r * .42).toFixed(1)} ${(y - r * .35).toFixed(1)} Z" fill="${SNOW}"/>` +
        `<path d="M${(x - r * .62).toFixed(1)} ${(y + r * .02).toFixed(1)} Q${x} ${(y - r * .2).toFixed(1)} ${(x + r * .62).toFixed(1)} ${(y + r * .02).toFixed(1)} M${(x - r * .85).toFixed(1)} ${(y + r * .55).toFixed(1)} Q${x} ${(y + r * .3).toFixed(1)} ${(x + r * .85).toFixed(1)} ${(y + r * .55).toFixed(1)}" stroke="${SNOW}" stroke-width="3" stroke-linecap="round" fill="none"/>` : '') +
      `<path d="M${x} ${y - r * 1.3} L${x + r * .95} ${y + r * .9} H${x - r * .95} Z" fill="none" ${st(2.2)}/>`;
    // производительность: дерево и ель рисуются один раз (заготовки в defs), на карте — только <use> с масштабом;
    // контур не утолщается при масштабе (non-scaling-stroke) — выглядит как раньше
    const nse = s => s.replace(/ stroke-width="/g, ' vector-effect="non-scaling-stroke" stroke-width="'), t0 = tree(0, 0, 14), sw0 = t0.indexOf('<g class="sway"');
    // полировка: ещё два вида — берёза (белый ствол, лёгкая крона) и фруктовое дерево (крона с плодами)
    const bough = (x, y, r, kind) => { const B = Art.bough(x, y, r, kind, ny), R = B.R; return `<g class="cast-t">${Art.contact(x + R * .7, y + R * 1.05, R * 1.3, R * .4)}</g>${Art.contact(x, y + R * 1.05, R * .55, R * .2)}` + B.trunk + B.crown; };
    const birch = (x, y, r) => bough(x, y, r, 'birch'), fruit = (x, y, r) => bough(x, y, r, 'fruit'); // полировка 2: ветвистые, крупнее, с ветками
    const treeDefs = `<defs><g id="tmC">${nse(t0.slice(sw0).replace(/^<g class="sway" style="[^"]*">/, '').replace(/<\/g>$/, ''))}</g>` +
      `<g id="tmT">${nse(t0.replace(/<g class="sway" style="[^"]*">/, '<g>'))}</g><g id="tmP">${nse(pine(0, 0, 14))}</g><g id="tmB">${nse(birch(0, 0, 14))}</g><g id="tmF">${nse(fruit(0, 0, 14))}</g></defs>`;
    const useT = (id, x, y, r) => `<use href="#${id}" transform="translate(${(+x).toFixed(1)} ${(+y).toFixed(1)}) scale(${(r / 14).toFixed(3)})"/>`;
    /** Дерево, которое качается: тень — в основе, крона — в живом слое. */
    // правки 3.1: качаются только самые крупные деревья (r ≥ 14) — бюджет анимаций города; остальные стоят в основе целиком
    const swayTree = (x, y, r = 14) => { if (r < 14) return useT('tmT', x, y, r); // заготовка <use> целиком — один элемент live.push(`<g class="sway" style="transform-origin:${x}px ${y + r}px;animation-delay:${((x * 7 + y) % 30) / 10}s">${useT('tmC', x, y, r)}</g>`);
      const t = tree(x, y, r); return t.slice(0, t.indexOf('<g class="sway"')); };
    const bgTrees = (() => { const R = mulberry32(0x7EE5), out = [], OPEN = { park:1, market:1 };
      const onRoad = (x, y, r) => (y + r > 194 && y - r < 228) || (y + r > 419 && y - r < 453) || (x + r > 223 && x - r < 257 && y - r < 652) || (x + r > 463 && x - r < 497 && y - r < 690);
      const covered = (x, y, r) => Object.entries(this.rect).some(([b, [rx, ry, rw, rh]]) => (OPEN[b] || b === 'port') ? (x + r > rx && x - r < rx + rw && y + r > ry && y - r < ry + rh)
        : (x > rx + 14 && x < rx + rw - 14 && y > ry + 34 && y < ry + rh));
      // полировка: деревья группами по 2–3 с полянками между ними (а не сплошной стеной), четыре вида вперемешку
      const KINDS = ['tmT', 'tmT', 'tmP', 'tmB', 'tmF'], near = (x, y, r) => out.some(([a, b, q]) => Math.hypot(a - x, b - y) < (q + r) * .78);
      for (let gy = 14; gy < 640; gy += 34) for (let gx = 10; gx < 716; gx += 38){ if (R() < .42) continue;
        const kind = KINDS[(R() * KINDS.length) | 0], n = 1 + ((R() * 3) | 0), cx = gx + (R() - .5) * 16, cy = gy + (R() - .5) * 12;
        for (let k = 0; k < n; k++){ const x = cx + (k ? (R() - .5) * 26 : 0), y = cy + (k ? (R() - .3) * 18 : 0), r = 8 + R() * 6;
          if (onRoad(x, y, r) || covered(x, y, r) || y + r > 646 || x < 4 || x > 716 || near(x, y, r)) continue; out.push([x, y, r, k && R() < .3 ? KINDS[(R() * 5) | 0] : kind]); } }
      out.sort((a, b) => a[1] - b[1]);
      // фоновые деревья не качаются: анимация сотни крон перерисовывает всю карту и тормозит телефон
      return out.map(([x, y, r, id]) => useT(id, x, y, r)).join(''); })();
    const awning = (x, y, w, c1, c2, n = 6) => { let d = ''; const sw = w / n; for (let i = 0; i < n; i++) d += `<path d="M${x + i * sw} ${y} h${sw} v12 q${-sw / 2} 7 ${-sw} 0 z" fill="${i % 2 ? c2 : c1}" ${st(2)}/>`; return d; };
    const flowers = (x, y, n) => Array.from({ length: n }, (_, i) => `<circle cx="${x + i * 9}" cy="${y + (i % 2) * 2}" r="3.2" fill="${['#E86A86', '#F5C04A', '#FFFFFF', '#8C7FE0'][i % 4]}" stroke="${O}" stroke-width="1.3"/>`).join('');
    // правки 5: свес под крышей (светлая планка с бликом) и круглое окошко во фронтоне (ночью светится, как остальные окна)
    const eave = (x, y, w, c) => `<rect x="${x}" y="${y}" width="${w}" height="5" rx="2" fill="${c}" ${st(2)}/><path d="M${x + 3} ${y + 1.5} H${x + w - 3}" stroke="#fff" stroke-width="1.2" opacity=".6"/>`;
    const roundWin = (cx, cy, r) => { wins.push([cx, cy]); winR.push(['c', cx, cy, r - 1]);
      return `<circle cx="${cx}" cy="${cy}" r="${r + 2.5}" fill="#FFFDF6" ${st(2)}/><circle cx="${cx}" cy="${cy}" r="${r}" style="fill:var(--t-win)" ${st(2)}/><path d="M${cx - r} ${cy} h${2 * r} M${cx} ${cy - r} v${2 * r}" stroke="${O}" stroke-width="1.3"/>`; };
    const chim = (x, y, h = 22) =>`<rect x="${x}" y="${y}" width="12" height="${h}" fill="#B65A48" ${st(2.5)}/><path d="M${x} ${y + 6} h12 M${x} ${y + 12} h12 M${x} ${y + 18} h12 M${x + 6} ${y} v6 M${x + 3} ${y + 6} v6 M${x + 8} ${y + 12} v6" stroke="#8A3F30" stroke-width="1"/><rect x="${x - 2}" y="${y - 3}" width="16" height="5" rx="1" fill="#8A4A32" ${st(1.8)}/>`;
    const B = {}, smk = []; // smk — клубки дыма всех труб западной половины (одна группа, одна анимация)
    // игра 2.3: труба на скате — низ по линии крыши (xs — край крыши, ys — его высота, xp/yp — конёк), рисуется после крыши
    const pipe = (bx, w, top, [xs, ys], [xp, yp], smoke = true) => { const yAt = X => ys + (X - xs) * (yp - ys) / (xp - xs), c = Art.chimney(bx, w, yAt(bx), yAt(bx + w), top, { smoke }); if (c.puffs) smk.push(c.puffs); return c.base; };
    { // Библиотека: портик с колоннами, фронтон с книгой, ступени
      const [x, y] = this.rect.library; B.library = shadow(x + 10, y + 58, 190, 117) +
      `<rect x="${x + 12}" y="${y + 62}" width="186" height="104" fill="#EEE9F6" ${st()}/>` + tiles(`M${x + 2} ${y + 64} L${x + 105} ${y + 14} L${x + 208} ${y + 64} Z`, '#8C7FE0', `M${x + 30} ${y + 52} H${x + 180} M${x + 55} ${y + 40} H${x + 155} M${x + 80} ${y + 28} H${x + 130}`) +
      `<rect x="${x + 6}" y="${y + 60}" width="198" height="10" fill="#DCD3EC" ${st(2.5)}/><circle cx="${x + 105}" cy="${y + 44}" r="12" fill="#FFF8E6" ${st(2.5)}/><path d="M${x + 97} ${y + 40} q4 -2 8 1 q4 -3 8 -1 v9 q-4 -2 -8 1 q-4 -3 -8 -1 z" fill="#5B4BC4" ${st(1.6)}/>` +
      [30, 62, 140, 172].map(cx => `<rect x="${x + cx}" y="${y + 74}" width="12" height="88" fill="#FFFFFF" ${st(2.2)}/><rect x="${x + cx - 3}" y="${y + 70}" width="18" height="6" rx="2" fill="#DCD3EC" ${st(2)}/><path d="M${x + cx + 4} ${y + 80} V${y + 156} M${x + cx + 8} ${y + 80} V${y + 156}" stroke="#DCD3EC" stroke-width="1.5"/>`).join('') +
      win(x + 46, y + 90, 12, 22) + win(x + 156, y + 90, 12, 22) + door(x + 90, y + 112, 30, 50, '#5B4BC4') +
      `<rect x="${x + 4}" y="${y + 162}" width="202" height="7" rx="2" fill="#DCD3EC" ${st(2)}/><rect x="${x - 2}" y="${y + 168}" width="214" height="7" rx="2" fill="#C9BDB0" ${st(2)}/>` + sign(x + 105, y + 82, 78, Tr('Библиотека')); }
    { // Пекарня: черепичная крыша, труба с дымом, полосатый навес, крендель
      const [x, y] = this.rect.bakery; B.bakery = shadow(x + 6, y + 70, 88, 105) +
      tiles(`M${x} ${y + 74} L${x + 50} ${y + 30} L${x + 100} ${y + 74} Z`, '#C9693F', `M${x + 14} ${y + 62} H${x + 86} M${x + 27} ${y + 50} H${x + 73} M${x + 40} ${y + 39} H${x + 60}`) + pipe(x + 68, 14, y + 22, [x + 100, y + 74], [x + 50, y + 30]) +
      `<rect x="${x + 6}" y="${y + 72}" width="88" height="100" fill="#F7D3DC" ${st()}/>` + win(x + 41, y + 50, 18, 14) +
      awning(x + 2, y + 98, 96, '#E86A86', '#FFFFFF', 6) + `<rect x="${x + 12}" y="${y + 118}" width="40" height="32" rx="4" fill="#FFF1C9" ${st(2.5)}/>` +
      `<circle cx="${x + 24}" cy="${y + 140}" r="6" fill="#E0A85E" ${st(1.8)}/><circle cx="${x + 38}" cy="${y + 141}" r="5" fill="#F0C27A" ${st(1.8)}/><ellipse cx="${x + 31}" cy="${y + 131}" rx="8" ry="4" fill="#E0A85E" ${st(1.8)}/>` +
      door(x + 62, y + 124, 22, 44, '#F08A4B', false) + `<path d="M${x + 92} ${y + 80} h10" ${st(2.5)}/><path d="M${x + 97} ${y + 82} c-10 0 -10 14 0 12 c10 2 10 -12 0 -12 m-4 3 l8 7 m0 -7 l-8 7" fill="none" stroke="#B9783F" stroke-width="3.5"/>` + sign(x + 50, y + 88, 64, Tr('Пекарня'), '#FFF8E6', 10); }
    { // Кафе «Сливки»: плоская крыша с карнизом, круглый навес, столики под зонтиками
      const [x, y] = this.rect.cafe; B.cafe = shadow(x + 6, y + 46, 88, 112) +
      `<rect x="${x + 6}" y="${y + 50}" width="88" height="108" fill="#FFF1C9" ${st()}/><rect x="${x + 2}" y="${y + 42}" width="96" height="12" rx="3" fill="#3FA885" ${st()}/>` +
      `<path d="M${x + 6} ${y + 54} h88" stroke="#E9D2A8" stroke-width="4"/>` + win(x + 16, y + 64, 18, 18, '#3FA885') + win(x + 66, y + 64, 18, 18, '#3FA885') +
      awning(x + 4, y + 96, 92, '#3FA885', '#FFFFFF', 6) + `<rect x="${x + 12}" y="${y + 116}" width="34" height="30" rx="4" style="fill:var(--t-win)" ${st(2.5)}/><path d="M${x + 14} ${y + 138} h30" stroke="#C98A4B" stroke-width="2.4"/><path d="M${x + 18} ${y + 137} v-7 h11 v7 z" fill="#F7D3DC" stroke="${O}" stroke-width="1.3"/><path d="M${x + 18} ${y + 132} h11" stroke="#E86A86" stroke-width="2"/><circle cx="${x + 23.5}" cy="${y + 128}" r="1.6" fill="#E2453C"/><path d="M${x + 33} ${y + 137} v-5 h6 v5 z M${x + 39} ${y + 133} q3 0 2 2.5" fill="#FFFFFF" stroke="${O}" stroke-width="1.2"/><path d="M${x + 14} ${y + 118} l8 0 l-8 10 z" fill="#FFFFFF" opacity=".4"/>` + door(x + 58, y + 114, 24, 44, '#8C5A3C', false) +
      [[x + 18, y + 168], [x + 76, y + 168]].map(([tx, ty]) => `<path d="M${tx} ${ty - 22} V${ty}" ${st(2)}/><path d="M${tx - 13} ${ty - 20} q13 -14 26 0 z" fill="#E86A86" ${st(2)}/><ellipse cx="${tx}" cy="${ty - 2}" rx="8" ry="3" fill="#fff" ${st(1.8)}/>`).join('') +
      `<path d="M${x + 45} ${y + 30} h10 v6 q0 6 -5 6 q-5 0 -5 -6 z M${x + 55} ${y + 32} q4 0 3 3 q-1 2 -3 2" fill="#fff" ${st(2)}/><path d="M${x + 48} ${y + 26} q2 -3 0 -6 M${x + 52} ${y + 26} q2 -3 0 -6" stroke="#fff" stroke-width="2" fill="none"/>` + sign(x + 50, y + 88, 70, Tr('Кафе «Сливки»'), '#FFF8E6', 9); winR.push(['v', x + 12, y + 116, 34, 30]); }
    { // Ратуша: башня с часами и флюгером, флаг, красная черепица
      const [x, y] = this.rect.townhall; B.townhall = shadow(x + 6, y + 70, 198, 100) +
      tiles(`M${x} ${y + 76} L${x + 26} ${y + 50} H${x + 184} L${x + 210} ${y + 76} Z`, '#C9693F', `M${x + 14} ${y + 64} H${x + 196}`) +
      pipe(x + 34, 12, y + 39, [x + 26, y + 50], [x + 184, y + 50]) + pipe(x + 164, 12, y + 39, [x + 26, y + 50], [x + 184, y + 50]) + // трубы стоят на плоском коньке
      `<rect x="${x + 8}" y="${y + 74}" width="194" height="96" fill="#F3E6CC" ${st()}/><rect x="${x + 8}" y="${y + 74}" width="194" height="8" fill="#E2D2B4" ${st(2)}/>` +
      `<rect x="${x + 80}" y="${y + 18}" width="50" height="80" fill="#F3E6CC" ${st()}/>` + tiles(`M${x + 74} ${y + 22} L${x + 105} ${y - 8} L${x + 136} ${y + 22} Z`, '#5B4BC4') +
      `<circle cx="${x + 105}" cy="${y + 46}" r="16" fill="#FFFFFF" ${st()}/><path d="M${x + 105} ${y + 46} V${y + 36} M${x + 105} ${y + 46} L${x + 112} ${y + 49}" stroke="${O}" stroke-width="2.5" stroke-linecap="round"/>` +
      `<g class="tobj wvane" data-o="vane" style="transform-origin:${x + 105}px ${y - 18}px"><path d="M${x + 105} ${y - 8} V${y - 26}" ${st(2.5)}/><path d="M${x + 94} ${y - 20} h22 l-4 -4 M${x + 94} ${y - 20} l3 -5 h4 z" fill="#F5C04A" ${st(2)}/><circle cx="${x + 105}" cy="${y - 20}" r="3" fill="#F5C04A" ${st(1.5)}/></g>` +
      `<path d="M${x + 186} ${y + 50} V${y + 20}" ${st(2.5)}/><path d="M${x + 186} ${y + 20} h18 l-5 6 l5 6 h-18 z" fill="#E86A86" ${st(2)}/>` +
      [24, 52, 146, 174].map(cx => win(x + cx, y + 94, 14, 22, '#5B4BC4')).join('') + [24, 52, 146, 174].map(cx => win(x + cx, y + 130, 14, 18)).join('') +
      door(x + 90, y + 110, 30, 56, '#8C5A3C') + `<rect x="${x + 82}" y="${y + 164}" width="46" height="6" rx="2" fill="#C9BDB0" ${st(2)}/>` + sign(x + 105, y + 102, 64, Tr('Ратуша'), '#FFF8E6', 10); }
    { // Игра 2.2: Кошатник — дом игрока в разрезе, как «кукольный домик» на экране дома (house-ui.js, HOUSE_LAYOUT): три этажа
      // (гостиная, кухня, зимний сад; спальня, игровая, СПА; кабинет, мастерская), чердак под крышей и башенка-обсерватория с куполом
      // и телескопом. Цвета комнат — те же, что в доме (ROOMS, ROOM_STYLE). Купленные комнаты ночью светятся (winR 'k'), закрытые притушены.
      const [x, y] = this.rect.home, RM = typeof ROOMS !== 'undefined' ? ROOMS : {}, RS = typeof ROOM_STYLE !== 'undefined' ? ROOM_STYLE : {};
      const OPEN = new Set(typeof Places !== 'undefined' && S ? Places.openRooms() : Object.keys(RM)), wallC = r => (RM[r] && RM[r].wall) || '#F6E7D8';
      const floorC = r => (RS[r] && RS[r].fA) || (RM[r] && RM[r].floor) || '#E8C9A0', boardC = r => (RS[r] && RS[r].board) || (RM[r] && RM[r].line) || '#C98A4B';
      const kitty = (cx, cy, c) => `<ellipse cx="${cx}" cy="${cy}" rx="5" ry="3.1" fill="${c}" ${st(1.2)}/><path d="M${cx - 7.4} ${cy - 3.2} l.7 -3.4 l2 2 l1.6 -2.2 l.8 3.4 z" fill="${c}" ${st(1)}/><circle cx="${cx - 4.6}" cy="${cy - 1.6}" r="2.8" fill="${c}" ${st(1.2)}/><path d="M${cx + 4.6} ${cy + 1} q3 0 2.6 -3" stroke="${O}" stroke-width="1.2" fill="none"/>`;
      const GL = { // мини-мебель комнат (как HouseArt.glyph, но под маленькие комнаты карты); f — верх пола
        living: (X, Y, W, H, f) => `<rect x="${X + 8}" y="${f - 10}" width="26" height="10" rx="3" fill="#8C7FE0" ${st(1.5)}/><rect x="${X + 6}" y="${f - 6}" width="30" height="6" rx="3" fill="#7A6CD0" ${st(1.5)}/>` + kitty(X + 22, f - 9, '#F08A4B') +
          `<rect x="${X + W - 22}" y="${Y + 6}" width="14" height="10" rx="1.5" fill="#FFF8E6" ${st(1.3)}/><path d="M${X + W - 21} ${Y + 15} l4 -4 l3 2 l3 -3 l3 5 z" fill="#7FCB8F"/><path d="M${X + W - 9} ${f} v-12 m-3 0 h6 l-1.5 -4 h-3 z" fill="#F5C04A" ${st(1.2)}/>`,
        kitchen: (X, Y, W, H, f) => `<rect x="${X + 5}" y="${f - 13}" width="15" height="13" rx="1.5" fill="#FFFFFF" ${st(1.4)}/><circle cx="${X + 9}" cy="${f - 10}" r="1.6" fill="#8C82A3"/><circle cx="${X + 16}" cy="${f - 10}" r="1.6" fill="#8C82A3"/><rect x="${X + 7}" y="${f - 18}" width="9" height="5" rx="1.5" fill="#E2453C" ${st(1.1)}/>` +
          `<rect x="${X + W - 15}" y="${f - 21}" width="11" height="21" rx="2" fill="#E8F4FA" ${st(1.4)}/><path d="M${X + W - 15} ${f - 12} h11 M${X + W - 6} ${f - 17} v3 M${X + W - 6} ${f - 9} v3" stroke="${O}" stroke-width="1"/>`,
        garden: (X, Y, W, H, f) => `<path d="M${X + W / 3} ${Y} V${f} M${X + W * 2 / 3} ${Y} V${f} M${X} ${Y + 10} H${X + W}" stroke="#FFFFFF" stroke-width="2" opacity=".85"/>` +
          [10, 24, 38].map(dx => `<path d="M${X + dx} ${f - 4} c-6 -9 -2 -15 0 -17 c2 2 6 8 0 17" fill="#3FA885" ${st(1.3)}/><rect x="${X + dx - 4}" y="${f - 5}" width="8" height="5" rx="1.2" fill="#F08A4B" ${st(1.2)}/>`).join(''),
        bedroom: (X, Y, W, H, f) => `<rect x="${X + 6}" y="${f - 8}" width="32" height="8" rx="2" fill="#E86A86" ${st(1.4)}/><rect x="${X + 6}" y="${f - 14}" width="4" height="14" rx="1.5" fill="#B9A0D6" ${st(1.2)}/><rect x="${X + 11}" y="${f - 11}" width="8" height="4" rx="2" fill="#FFFFFF" ${st(1)}/>` +
          kitty(X + 30, f - 10, '#9A93AE') + `<rect x="${X + W - 16}" y="${Y + 6}" width="10" height="9" rx="1.5" fill="#BFE3F5" ${st(1.2)}/><circle cx="${X + W - 9}" cy="${Y + 9}" r="1.6" fill="#FFF1C9"/>`,
        playroom: (X, Y, W, H, f) => `<circle cx="${X + 9}" cy="${f - 4}" r="4" fill="#F5C04A" ${st(1.4)}/><path d="M${X + 18} ${f} l6 -11 l6 11 z" fill="#5B4BC4" ${st(1.3)}/>` +
          `<rect x="${X + W - 13}" y="${f - 18}" width="6" height="18" fill="#FFFDF6" ${st(1.2)}/><path d="M${X + W - 13} ${f - 13} h6 M${X + W - 13} ${f - 8} h6" stroke="#C98A4B" stroke-width="1.2"/><rect x="${X + W - 17}" y="${f - 21}" width="14" height="4" rx="1.5" fill="#E86A86" ${st(1.2)}/>`,
        spa: (X, Y, W, H, f) => `<path d="M${X + 6} ${f - 9} h28 v3 q0 6 -6 6 h-16 q-6 0 -6 -6 z" fill="#FFFFFF" ${st(1.4)}/><ellipse cx="${X + 20}" cy="${f - 9}" rx="13" ry="1.8" fill="#8FC9E8"/>` +
          `<circle cx="${X + 15}" cy="${f - 13}" r="2" fill="#FFFFFF" ${st(.8)}/><circle cx="${X + 21}" cy="${f - 15}" r="1.5" fill="#FFFFFF" ${st(.8)}/><path d="M${X + W - 14} ${Y + 6} v10 q0 2 2 2 h5 q2 0 2 -2 v-10" fill="#F2A3B5" ${st(1.2)}/>`,
        study: (X, Y, W, H, f) => `<rect x="${X + 5}" y="${Y + 4}" width="20" height="${H - 9}" fill="#7A4E2E" ${st(1.4)}/><path d="M${X + 7} ${Y + 10} h16 M${X + 7} ${Y + 17} h16" stroke="#F5C04A" stroke-width="3.4"/><path d="M${X + 11} ${Y + 10} v.01 M${X + 17} ${Y + 17} v.01" stroke="#5B4BC4" stroke-width="3.4"/>` +
          `<rect x="${X + W - 36}" y="${f - 9}" width="28" height="4" rx="1" fill="#8A5A2E" ${st(1.2)}/><path d="M${X + W - 33} ${f - 5} v5 M${X + W - 11} ${f - 5} v5" stroke="${O}" stroke-width="1.6"/><path d="M${X + W - 15} ${f - 9} v-5 l-4 -3 h8 z" fill="#3FA885" ${st(1)}/>`,
        workshop: (X, Y, W, H, f) => `<rect x="${X + 8}" y="${f - 10}" width="36" height="4" rx="1" fill="#B07A48" ${st(1.4)}/><path d="M${X + 11} ${f - 6} v6 M${X + 41} ${f - 6} v6" stroke="${O}" stroke-width="1.8"/><circle cx="${X + 34}" cy="${f - 13}" r="3" fill="#E86A86" ${st(1.1)}/>` +
          `<rect x="${X + W - 28}" y="${Y + 5}" width="20" height="13" rx="1.5" fill="#D9B68A" ${st(1.2)}/><path d="M${X + W - 23} ${Y + 8} v7 M${X + W - 16} ${Y + 8} l3 6" stroke="${O}" stroke-width="1.4"/>`,
        observatory: (X, Y, W, H, f) => `<circle cx="${X + 4}" cy="${Y + 4}" r=".9" fill="#FFFFFF"/><circle cx="${X + W - 5}" cy="${Y + 7}" r="1.1" fill="#FFFFFF"/><path d="M${X + 7} ${f} l3 -6 l3 6" fill="none" stroke="#C98A4B" stroke-width="1.5"/>` +
          `<path d="M${X + 6} ${f - 7} L${X + 17} ${f - 13}" stroke="${O}" stroke-width="5.4" stroke-linecap="round"/><path d="M${X + 6} ${f - 7} L${X + 17} ${f - 13}" stroke="#5B7FB8" stroke-width="3.4" stroke-linecap="round"/>` };
      // комната: стена, пол с планкой, мебель, тень под потолком, контур; закрытая — притушена (как замок на экране дома)
      const room = (r, X, Y, W, H, d) => { const open = OPEN.has(r), f = Y + H - 5, cut = d ? `<clipPath id="tkh_${r}"><path d="${d}"/></clipPath>` : '';
        if (open && (typeof RoomLight === 'undefined' || RoomLight.on(r))) winR.push(['k', X, Y, W, H, d ? { d } : null]); // игра 3.2: свет выключен — окно не горит
        // пол с планкой — один элемент: штрих только по верхней кромке (stroke-dasharray); обёртка <g> — только при обрезке
        return cut + (d ? `<g clip-path="url(#tkh_${r})">` : '') + `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="${wallC(r)}"/><rect x="${X}" y="${f}" width="${W}" height="5" fill="${floorC(r)}" stroke="${boardC(r)}" stroke-width="1.6" stroke-dasharray="${W} ${W + 20}"/>` +
          (GL[r] ? GL[r](X, Y, W, H, f) : '') + `<rect x="${X}" y="${Y}" width="${W}" height="5" fill="url(#aAO)"/>` + (open ? '' : RO ? (DM.push(`M${X} ${Y} h${W} v${H} h${-W} Z`), '') : `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="#2B1F35" opacity=".42"/>`) + (d ? '</g>' : '') +
          (d ? `<path d="${d}" fill="none" ${st(2)}/>` : RO ? (RO.push(`M${X} ${Y} H${X + W} V${Y + H} H${X} Z`), '') : `<rect x="${X}" y="${Y}" width="${W}" height="${H}" fill="none" ${st(2)}/>`); };
      let RO = null, DM = []; // контуры соседних комнат этажей и притушка закрытых — по одному пути (сразу после комнат, как и раньше — поверх них)
      const floors = () => { RO = []; DM = []; const s = room('study', x + 23, y + 80, 82, 28) + room('workshop', x + 105, y + 80, 82, 28) +
        room('bedroom', x + 23, y + 111, 57, 28) + room('playroom', x + 80, y + 111, 52, 28) + room('spa', x + 132, y + 111, 55, 28) +
        room('living', x + 23, y + 142, 66, 28) + room('kitchen', x + 89, y + 142, 50, 28) + room('garden', x + 139, y + 142, 48, 28) + (DM.length ? `<path d="${DM.join(' ')}" fill="#2B1F35" opacity=".42"/>` : '') + `<path d="${RO.join(' ')}" fill="none" ${st(2)}/>`; RO = null; return s; };
      const attic = `M${x + 58} ${y + 56} H${x + 152} L${x + 187} ${y + 77} H${x + 23} Z`, roofD = `M${x + 8} ${y + 80} L${x + 105} ${y + 22} L${x + 202} ${y + 80} Z`;
      const plate = (px, py, w, t) => sign(px, py, w, t).replace(/^(<path[^>]*\/>){2}/, ''); // табличка без подвеса
      const ch = Art.chimney(x + 166, 14, y + 22 + 61 / 1.672, y + 22 + 75 / 1.672, y + 38); smk.push(ch.puffs);
      B.home = shadow(x + 20, y + 70, 170, 112) +
        // башенка-обсерватория: стоит на коньке, низ закрывает крыша; купол с прорезью, телескоп смотрит в небо, сердечко на шпиле
        `<rect x="${x + 91}" y="${y + 10}" width="28" height="40" fill="#E9D7B0" ${st(2.4)}/><rect x="${x + 91}" y="${y + 10}" width="28" height="40" fill="url(#aPlaster)" pointer-events="none"/>` +
        room('observatory', x + 95, y + 13, 20, 16) +
        `<path d="M${x + 88} ${y + 11} A17 15 0 0 1 ${x + 122} ${y + 11} Z" fill="#8C82A3" ${st(2.4)}/><path d="M${x + 96} ${y + 2} A10 8 0 0 1 ${x + 104} ${y - 2}" stroke="#FFFFFF" stroke-width="1.6" fill="none" opacity=".45"/>` +
        `<path d="M${x + 106} ${y - 3} L${x + 110} ${y + 11} H${x + 116} L${x + 113} ${y - 1} Z" fill="#3B3566" ${st(1.4)}/><path d="M${x + 110} ${y + 4} L${x + 125} ${y - 7}" stroke="${O}" stroke-width="5.6" stroke-linecap="round"/><path d="M${x + 110} ${y + 4} L${x + 125} ${y - 7}" stroke="#5B7FB8" stroke-width="3.6" stroke-linecap="round"/>` +
        `<path d="M${x + 105} ${y - 4} V${y - 9}" ${st(2)}/><path d="M${x + 105} ${y - 11} c-2.4 -3 -6.4 -.6 -4 3 l4 3.6 l4 -3.6 c2.4 -3.6 -1.6 -6 -4 -3 z" fill="#E86A86" ${st(1.4)}/>` +
        // дом: стены, перекрытия (балки), комнаты трёх этажей
        `<rect x="${x + 18}" y="${y + 76}" width="174" height="106" fill="#F5C04A" ${st()}/>` +
        `<path d="M${x + 18} ${y + 108} h174 v3 h-174 Z M${x + 18} ${y + 139} h174 v3 h-174 Z" fill="#8A5A2E"/>` +
        floors() +
        // крыша с черепицей, под ней чердак в разрезе (круглое окошко, сундук, чемодан), труба на скате
        tiles(roofD, '#5B4BC4', `M${x + 30} ${y + 67} H${x + 180} M${x + 55} ${y + 52} H${x + 155} M${x + 80} ${y + 37} H${x + 130}`) +
        room('attic', x + 23, y + 56, 164, 21, attic) +
        `<g clip-path="url(#tkh_attic)"><circle cx="${x + 105}" cy="${y + 64}" r="5.5" fill="#BFE3F5" ${st(1.4)}/><path d="M${x + 99.5} ${y + 64} h11 M${x + 105} ${y + 58.5} v11" stroke="${O}" stroke-width="1"/>` +
        `<rect x="${x + 52}" y="${y + 64}" width="16" height="8" rx="1.5" fill="#8A5A2E" ${st(1.3)}/><rect x="${x + 58}" y="${y + 66}" width="4" height="3" fill="#F5C04A"/><rect x="${x + 140}" y="${y + 63}" width="14" height="9" rx="2" fill="#5B7FB8" ${st(1.3)}/><path d="M${x + 144} ${y + 63} v-2 h6 v2" fill="none" ${st(1.1)}/>` +
        (OPEN.has('attic') ? '' : `<path d="${attic}" fill="#2B1F35" opacity=".42"/>`) + '</g>' + ch.base +
        `<rect x="${x + 12}" y="${y + 77}" width="186" height="5" rx="2" fill="#7A6CD0" ${st(2)}/><path d="M${x + 15} ${y + 78.5} H${x + 195}" stroke="#fff" stroke-width="1.2" opacity=".5"/>` +
        flowers(x + 30, y + 187, 3) + flowers(x + 164, y + 187, 3) + plate(x + 105, y + 80, 74, Tr('Кошатник')); }
    { // Парк с фонтаном: дорожки, клумбы, скамейки, голуби
      const [x, y] = this.rect.park; B.park = `<circle cx="${x + 104}" cy="${y + 95}" r="58" fill="#F3E6CC" ${st(2.5)}/>` +
      `<path d="M${x} ${y + 95} H${x + 46} M${x + 162} ${y + 95} H${x + 208} M${x + 104} ${y} V${y + 37} M${x + 104} ${y + 153} V${y + 190}" stroke="#F3E6CC" stroke-width="16"/>` +
      `<g class="tobj fountain" data-o="fountain"><ellipse cx="${x + 104}" cy="${y + 102}" rx="36" ry="16" fill="#8FC9E8" ${st()}/><ellipse cx="${x + 104}" cy="${y + 96}" rx="36" ry="10" fill="#B6E0F2" ${st(2)}/>` +
      `<rect x="${x + 98}" y="${y + 66}" width="12" height="30" fill="#E2D2B4" ${st(2.5)}/><ellipse cx="${x + 104}" cy="${y + 66}" rx="16" ry="5" fill="#E2D2B4" ${st(2.5)}/>` +
      `<g class="spray"><path d="M${x + 104} ${y + 62} q-14 -18 -26 8 M${x + 104} ${y + 62} q14 -18 26 8 M${x + 104} ${y + 62} V${y + 44}" stroke="#8FC9E8" stroke-width="4" fill="none" stroke-linecap="round"/></g></g>` +
      swayTree(x + 26, y + 28) + swayTree(x + 182, y + 28) + swayTree(x + 26, y + 160, 12) + swayTree(x + 182, y + 162, 12) + Art.bed(x + 34, y + 52, 30, 16, 1) + Art.bed(x + 144, y + 126, 30, 16, 2) +
      // живая изгородь по краю парка; в середине каждой стороны — проход для дорожки
      [[x + 8, y + 7, x + 90, y + 7], [x + 118, y + 7, x + 200, y + 7], [x + 7, y + 20, x + 7, y + 84], [x + 7, y + 106, x + 7, y + 150], [x + 201, y + 20, x + 201, y + 84], [x + 201, y + 106, x + 201, y + 150]].map(a => Art.hedge(...a)).join('') +
      [[x + 150, y + 118], [x + 34, y + 118]].map(([bx, by]) => Art.contact(bx + 16, by + 12, 17, 3.5) + `<rect x="${bx}" y="${by}" width="28" height="6" rx="2" fill="#C98A4B" ${st(2)}/><path d="M${bx + 4} ${by + 6} v6 M${bx + 24} ${by + 6} v6" ${st(2)}/>`).join('') +
      [[x + 70, y + 150], [x + 84, y + 158], [x + 132, y + 146]].map(([px, py], i) => `<g class="tobj pigeon" data-o="pigeon">${Art.contact(px + 2, py + 5, 8, 2.4)}<ellipse cx="${px}" cy="${py}" rx="7" ry="5" fill="#A79FB5" ${st(2)}/><circle cx="${px + (i % 2 ? -6 : 6)}" cy="${py - 4}" r="3.5" fill="#8C82A3" ${st(1.8)}/><path d="M${px + (i % 2 ? -10 : 10)} ${py - 4} l${i % 2 ? -3 : 3} 1" stroke="#F08A4B" stroke-width="2"/></g>`).join('') + sign(x + 104, y + 182, 96, Tr('Парк с фонтаном'), '#FFF8E6', 10); }
    { // Рынок: арка-вывеска и три шатра с товаром
      const [x, y] = this.rect.market; B.market = `<rect x="${x}" y="${y + 20}" width="210" height="170" rx="6" fill="#EFE3C8"/><rect x="${x}" y="${y + 20}" width="210" height="170" rx="6" fill="url(#aCobble)" opacity=".5" pointer-events="none"/><rect x="${x}" y="${y + 20}" width="210" height="170" rx="6" fill="none" stroke="#D9CBB0" stroke-width="3"/>` +
      `<path d="M${x + 6} ${y + 38} H${x + 204}" stroke="#E2D2B4" stroke-width="2"/><path d="M${x + 20} ${y + 40} V${y + 8} M${x + 190} ${y + 40} V${y + 8}" ${st(4)}/>` + sign(x + 105, y + 10, 110, Tr('Рынок'), '#F5C04A', 12) +
      [[x + 14, '#E86A86'], [x + 80, '#3FA885'], [x + 146, '#5B4BC4']].map(([sx, c], i) => shadow(sx, y + 70, 54, 60) +
        `<rect x="${sx + 4}" y="${y + 100}" width="46" height="34" fill="#C98F5E" ${st(2.5)}/><path d="M${sx + 5.5} ${y + 101.5} h43 v31 h-43 z" fill="url(#aBoards)" pointer-events="none"/>` + Art.side(sx + 5.5, y + 101.5, 43, 31, 0, .9) + awning(sx - 2, y + 64, 58, c, '#FFFFFF', 4) + `<path d="M${sx} ${y + 64} L${sx + 27} ${y + 48} L${sx + 56} ${y + 64} Z" fill="${c}" ${st(2.5)}/>` +
        `<path d="M${sx + 4} ${y + 80} V${y + 100} M${sx + 50} ${y + 80} V${y + 100}" ${st(2.5)}/>` +
        (i === 0 ? flowers(sx + 10, y + 98, 4).replace(/#FFFFFF|#8C7FE0/g, '#E86A86') : i === 1 ? `<ellipse cx="${sx + 16}" cy="${y + 98}" rx="9" ry="4" fill="#3FA885" ${st(1.8)}/><ellipse cx="${sx + 34}" cy="${y + 98}" rx="9" ry="4" fill="#7FCB8F" ${st(1.8)}/>`
          : `<path d="M${sx + 8} ${y + 98} q8 -7 16 0 q-8 7 -16 0 z M${sx + 26} ${y + 98} q8 -7 16 0 q-8 7 -16 0 z" fill="#8FC9E8" ${st(1.8)}/>`)).join('') +
      [[x + 40, y + 160], [x + 104, y + 166], [x + 170, y + 160]].map(([bx, by]) => Art.contact(bx + 2, by + 7, 13, 3, .8) + `<rect x="${bx - 10}" y="${by - 8}" width="20" height="14" rx="2" fill="#C98F5E" ${st(2)}/><path d="M${bx - 10} ${by - 1} h20" stroke="#8A5A2E" stroke-width="1.5"/>`).join('') +
      // полировка A: в ящиках товар горкой — яблоки, апельсины, капуста (по одному контуру на цвет)
      (ny ? '' : [['#E2453C', x + 40, y + 160], ['#F08A4B', x + 104, y + 166], ['#7FCB8F', x + 170, y + 160]].map(([c, bx, by]) => { const d = [-6, 0, 6, -3, 3].map((dx, i) => `M${bx + dx} ${by - (i < 3 ? 9 : 12.5)} h.01 `).join('');
        return `<path d="${d}" stroke="${THEME.outline}" stroke-width="6.4" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="4.6" stroke-linecap="round"/>`; }).join('')); }
    { // Ветеринар: белая клиника, зелёный карниз, крест
      // правки 5: вместо плоского карниза — вальмовая черепичная крыша со свесом, крест на круглой табличке, вывеска над коньком
      const [x, y] = this.rect.vet, vr = `M${x - 3} ${y + 50} L${x + 14} ${y + 28} H${x + 86} L${x + 103} ${y + 50} Z`;
      B.vet = shadow(x + 6, y + 30, 88, 150) + `<rect x="${x + 6}" y="${y + 44}" width="88" height="136" fill="#FFFFFF" ${st()}/>` +
      tiles(vr, '#3FA885', `M${x + 6} ${y + 39} H${x + 94}`) + eave(x + 1, y + 48, 98, '#E8F4EE') +
      `<circle cx="${x + 50}" cy="${y + 74}" r="15" fill="#FFF8F8" ${st(2.5)}/><path d="M${x + 50} ${y + 65} v18 M${x + 41} ${y + 74} h18" stroke="#E86A86" stroke-width="7" stroke-linecap="round"/>` +
      win(x + 14, y + 100, 18, 18) + win(x + 68, y + 100, 18, 18) + door(x + 36, y + 128, 28, 48, '#8FC9E8', false) + sign(x + 50, y + 16, 84, Tr('Ветеринар'), '#FFF8E6', 10); }
    { // Почта: синяя, шиферная крыша, конверт, почтовый ящик
      const [x, y] = this.rect.post; B.post = shadow(x + 6, y + 60, 88, 120) + tiles(`M${x} ${y + 64} L${x + 50} ${y + 26} L${x + 100} ${y + 64} Z`, '#6E6480', `M${x + 16} ${y + 52} H${x + 84} M${x + 32} ${y + 40} H${x + 68}`) +
      pipe(x + 68, 12, y + 30, [x + 100, y + 64], [x + 50, y + 26], false) + // дым не идёт: над трубой — вывеска
      `<rect x="${x + 6}" y="${y + 62}" width="88" height="118" fill="#8FC9E8" ${st()}/><rect x="${x + 34}" y="${y + 70}" width="32" height="22" rx="2" fill="#fff" ${st(2.5)}/><path d="M${x + 34} ${y + 70} l16 12 l16 -12" fill="none" ${st(2)}/>` +
      win(x + 14, y + 104, 18, 18, '#5B4BC4') + win(x + 68, y + 104, 18, 18, '#5B4BC4') + door(x + 36, y + 132, 28, 44, '#5B4BC4', false) +
      `<rect x="${x + 70}" y="${y + 150}" width="16" height="18" rx="5" fill="#E86A86" ${st(2.2)}/><path d="M${x + 78} ${y + 168} v10" ${st(2.5)}/><path d="M${x + 73} ${y + 157} h10" stroke="#fff" stroke-width="2"/>` + sign(x + 50, y + 16, 60, Tr('Почта'), '#FFF8E6', 10); }
    { // Салон груминга: круглое окно, ножницы и расчёска, пузыри
      // правки 5: ломаная черепичная крыша с круглым окошком, свес, вывеска над коньком
      const [x, y] = this.rect.salon, sr = `M${x - 2} ${y + 64} L${x + 10} ${y + 42} L${x + 30} ${y + 28} H${x + 70} L${x + 90} ${y + 42} L${x + 102} ${y + 64} Z`;
      B.salon = shadow(x + 6, y + 30, 88, 150) +
      `<rect x="${x + 6}" y="${y + 58}" width="88" height="122" fill="#F7D3DC" ${st()}/>` + tiles(sr, '#E86A86', `M${x + 4} ${y + 54} H${x + 96} M${x + 14} ${y + 40} H${x + 86}`) + eave(x + 1, y + 62, 98, '#FFF1F4') +
      roundWin(x + 50, y + 45, 7) + `<circle cx="${x + 50}" cy="${y + 84}" r="16" style="fill:var(--t-win)" ${st(2.5)}/><path d="M${x + 50} ${y + 68} V${y + 100} M${x + 34} ${y + 84} H${x + 66}" stroke="${O}" stroke-width="1.6"/>` +
      awning(x + 4, y + 108, 92, '#8C7FE0', '#FFFFFF', 6) + door(x + 36, y + 130, 28, 46, '#8C7FE0') + `<rect x="${x + 70}" y="${y + 150}" width="18" height="10" rx="2" fill="#FFFFFF" ${st(1.4)}/><path d="M${x + 73} ${y + 150} v-6 h3 v6 M${x + 79} ${y + 150} v-8 h3 v8 M${x + 85} ${y + 150} v-5" stroke="${O}" stroke-width="1.2" fill="#8FC9E8"/>` +
      `<g transform="translate(${x + 16} ${y + 140})"><circle cx="0" cy="8" r="4" fill="none" ${st(2)}/><circle cx="8" cy="8" r="4" fill="none" ${st(2)}/><path d="M2 5 L10 -8 M6 5 L-2 -8" ${st(2)}/></g>` +
      `<circle cx="${x + 82}" cy="${y + 140}" r="4" fill="#fff" stroke="#8FC9E8" stroke-width="2"/><circle cx="${x + 88}" cy="${y + 130}" r="3" fill="#fff" stroke="#8FC9E8" stroke-width="2"/>` + sign(x + 50, y + 16, 86, Tr('Груминг'), '#FFF8E6', 10); winR.push(['c', x + 50, y + 84, 16]); }
    { // Казино «Мурлюкс»: фиолетовый фасад, вывеска с лампочками, звезда
      // правки 5: ступенчатый каменный аттик за вывеской (как у театра), звёздочка на верхушке
      const [x, y] = this.rect.casino, cr = `M${x + 4} ${y + 48} V${y + 24} H${x + 18} V${y + 14} H${x + 36} V${y + 6} H${x + 64} V${y + 14} H${x + 82} V${y + 24} H${x + 96} V${y + 48} Z`;
      B.casino = shadow(x + 6, y + 10, 88, 170) + `<path d="${cr}" fill="#3A2F66" ${st()}/><path d="${cr}" fill="url(#aStone)" pointer-events="none"/>` + Art.top(cr, .45) +
      `<path d="M${x + 18} ${y + 24} H${x + 82} M${x + 36} ${y + 14} H${x + 64}" stroke="#F5C04A" stroke-width="2" opacity=".8"/><path d="M${x + 50} ${y - 3} l2.4 4.6 l5 .6 l-3.7 3.4 l1 5 l-4.7 -2.6 l-4.7 2.6 l1 -5 l-3.7 -3.4 l5 -.6 z" fill="#F5C04A" ${st(1.4)}/>` + (ny ? snowRoof(cr) : '') +
      `<rect x="${x + 6}" y="${y + 44}" width="88" height="136" fill="#5B4BC4" ${st()}/>` +
      `<rect x="${x}" y="${y + 30}" width="100" height="28" rx="8" fill="#2E2340" ${st()}/><text x="${x + 50}" y="${y + 49}" text-anchor="middle" font-size="12" font-weight="900" fill="#F5C04A">${Tr(`Мурлюкс`)}</text>` +
      // правки 3.1: лампочки вывески — одна группа, анимация на группе (бюджет анимаций города)
      `<g class="bulb">${Array.from({ length: 9 }, (_, i) => `<circle cx="${x + 6 + i * 11}" cy="${y + 30}" r="2.6" fill="#F5C04A"/>`).join('')}</g>` +
      `<path d="M${x + 50} ${y + 64} l5 10 l11 1 l-8 7 l3 11 l-11 -6 l-11 6 l3 -11 l-8 -7 l11 -1 z" fill="#F5C04A" ${st(2)}/>` + win(x + 14, y + 104, 18, 18) + win(x + 68, y + 104, 18, 18) +
      door(x + 34, y + 128, 32, 48, '#F5C04A') + `<path d="M${x + 50} ${y + 128} V${y + 176}" stroke="${O}" stroke-width="2"/>`; }
    { // Рыбная лавка: сине-белый навес, вывеска-рыбка, витрина со льдом
      // правки 5: двускатная крыша с трубой коптильни и круглым окном во фронтоне, свес, вывеска над коньком
      const [x, y] = this.rect.fish, fr = `M${x - 3} ${y + 60} L${x + 50} ${y + 26} L${x + 103} ${y + 60} Z`;
      B.fish = shadow(x + 6, y + 30, 88, 150) +
      `<rect x="${x + 6}" y="${y + 54}" width="88" height="126" fill="#E8F4FA" ${st()}/>` + tiles(fr, '#4F7FB8', `M${x + 16} ${y + 50} H${x + 84}`) + pipe(x + 72, 12, y + 30, [x + 103, y + 60], [x + 50, y + 26], false) + eave(x + 1, y + 58, 98, '#DCEBF5') + roundWin(x + 50, y + 44, 6.5) + `<path d="M${x + 22} ${y + 74} q22 -18 44 0 q-22 18 -44 0 z M${x + 66} ${y + 74} l14 -10 v20 z" fill="#8FC9E8" ${st(2.5)}/><circle cx="${x + 32}" cy="${y + 72}" r="2.5" fill="${O}"/>` +
      awning(x + 4, y + 100, 92, '#5B8FD0', '#FFFFFF', 6) + `<rect x="${x + 10}" y="${y + 126}" width="42" height="18" rx="3" fill="#FFFFFF" ${st(2.2)}/><path d="M${x + 14} ${y + 135} q6 -5 12 0 q-6 5 -12 0 z M${x + 30} ${y + 135} q6 -5 12 0 q-6 5 -12 0 z" fill="#A79FB5" ${st(1.5)}/>` +
      door(x + 60, y + 126, 26, 50, '#5B8FD0', false) + sign(x + 50, y + 14, 90, Tr('Рыбная лавка'), '#FFF8E6', 10); }
    { // Дома жителей: два домика с разными крышами
      const [x, y] = this.rect.houses; B.houses = shadow(x + 4, y + 70, 44, 110) + shadow(x + 54, y + 50, 44, 130) +
      tiles(`M${x} ${y + 72} L${x + 24} ${y + 44} L${x + 48} ${y + 72} Z`, '#3FA885') + pipe(x + 31, 11, y + 42, [x + 48, y + 72], [x + 24, y + 44]) + `<rect x="${x + 4}" y="${y + 70}" width="40" height="110" fill="#FFF1C9" ${st()}/>` + win(x + 15, y + 86, 18, 18, '#3FA885') + win(x + 15, y + 114, 18, 16, '#3FA885') + door(x + 14, y + 140, 20, 36, '#3FA885') +
      tiles(`M${x + 50} ${y + 54} L${x + 76} ${y + 22} L${x + 102} ${y + 54} Z`, '#E86A86') + pipe(x + 85, 11, y + 20, [x + 102, y + 54], [x + 76, y + 22]) + `<rect x="${x + 54}" y="${y + 52}" width="44" height="128" fill="#E8E3F0" ${st()}/>` + win(x + 67, y + 66, 18, 18, '#E86A86') + win(x + 67, y + 100, 18, 18, '#E86A86') + door(x + 66, y + 138, 20, 38, '#E86A86') +
      `<path d="M${x + 85} ${y + 76} q-14 4 -18 -2" stroke="#fff" stroke-width="2" fill="none"/>`; }
    { // Порт: мостки, склад с флюгером-рыбкой, маяк, лодки
      const [x, y] = this.rect.port; B.port = `<rect x="${x - 10}" y="${y + 6}" width="230" height="22" fill="#C98A4B" ${st()}/>` + Array.from({ length: 12 }, (_, i) => `<path d="M${x - 4 + i * 19} ${y + 6} V${y + 28}" stroke="#A86B35" stroke-width="2"/>`).join('') +
      `<path d="M${x + 70} ${y + 28} v12 M${x + 120} ${y + 28} v12 M${x + 170} ${y + 28} v12" ${st(4)}/>` + shadow(x + 30, y + 34, 120, 70) +
      `<rect x="${x + 30}" y="${y + 40}" width="120" height="62" fill="#C98A4B" ${st()}/><path d="M${x + 30} ${y + 56} H${x + 150} M${x + 30} ${y + 72} H${x + 150} M${x + 30} ${y + 88} H${x + 150}" stroke="#A86B35" stroke-width="2"/>` +
      tiles(`M${x + 24} ${y + 44} L${x + 90} ${y + 18} L${x + 156} ${y + 44} Z`, '#6E6480') + `<rect x="${x + 76}" y="${y + 66}" width="28" height="36" rx="3" fill="#8A5A2E" ${st(2.5)}/>` +
      `<g class="tobj wvane" data-o="vane" style="transform-origin:${x + 90}px ${y + 4}px"><path d="M${x + 90} ${y + 18} V${y}" ${st(2.5)}/><path d="M${x + 80} ${y + 4} q10 -8 20 0 q-10 8 -20 0 z M${x + 100} ${y + 4} l5 -4 v8 z" fill="#8FC9E8" ${st(1.8)}/></g>` +
      sign(x + 90, y + 54, 50, Tr('Порт'), '#FFF8E6', 10) + `<ellipse cx="${x + 170}" cy="${y + 20}" rx="7" ry="5" fill="#B96B4A" ${st(2)}/><ellipse cx="${x + 186}" cy="${y + 20}" rx="7" ry="5" fill="#B96B4A" ${st(2)}/>`; }
    // Art: фасады с объёмом (свет слева, тень справа) — по прямоугольникам стен
    const FACADE = { library:[12, 62, 186, 104], bakery:[6, 72, 88, 100], cafe:[6, 50, 88, 108], townhall:[8, 74, 194, 96], home:[18, 76, 174, 106], vet:[6, 44, 88, 136],
      post:[6, 62, 88, 118], salon:[6, 58, 88, 122], casino:[6, 44, 88, 136], fish:[6, 54, 88, 126], port:[30, 40, 120, 62] };
    // фактура стены, цоколь и угловые камни вставляются сразу после стены — под окна и двери
    const TEX = { library:'aStone', bakery:'aBrick', cafe:'aPlaster', townhall:'aStone', home:'aSiding', vet:'aPlaster', post:'aSiding', salon:'aPlaster', casino:'aStone', fish:'aSiding', port:'aBoards' };
    const QUOIN = { library:1, townhall:1, cafe:1, vet:1, salon:1, home:1 };
    const dress = (b, X, Y, w, h, tex, quoin) => { const key = `<rect x="${X}" y="${Y}" width="${w}" height="${h}"`, i = B[b].indexOf(key); if (i < 0) return;
      const j = B[b].indexOf('/>', i) + 2, fill = (B[b].slice(i, j).match(/fill="(#[0-9A-Fa-f]{6})"/) || [, '#F3E6CC'])[1];
      let add = tex ? `<rect x="${X}" y="${Y}" width="${w}" height="${h}" fill="url(#${tex})" pointer-events="none"/>` : '';
      add += `<rect x="${X + 1.5}" y="${Y + h - 9}" width="${w - 3}" height="7.5" fill="#B9AC98"/><path d="${Array.from({ length: Math.floor((w - 6) / 14) }, (_, i) => `M${X + 8 + i * 14 + (i % 2) * 4} ${Y + h - 9} v7.5`).join('')} M${X + 1.5} ${Y + h - 5} H${X + w - 1.5}" stroke="#8E826F" stroke-width="1"/><path d="M${X + 1.5} ${Y + h - 9} H${X + w - 1.5}" stroke="#fff" stroke-width="1.2" opacity=".45"/>`;
      if (quoin) for (let q = Y + 4; q < Y + h - 16; q += 13){ const c = Art.light(fill, .45); add += `<rect x="${X + 1.5}" y="${q}" width="${q % 2 ? 7 : 5}" height="7" fill="${c}"/><rect x="${X + w - 1.5 - (q % 2 ? 5 : 7)}" y="${q}" width="${q % 2 ? 5 : 7}" height="7" fill="${Art.dark(fill, .08)}"/>`; }
      B[b] = B[b].slice(0, j) + add + B[b].slice(j); };
    const bush = (x, y, r = 7, fl = false) => `${Art.contact(x + 2, y + r * .6, r * 1.4, r * .4)}<circle cx="${x - r * .55}" cy="${y}" r="${r * .75}" fill="#2E8A6C" ${st(2)}/><circle cx="${x + r * .5}" cy="${y + 1}" r="${r * .7}" fill="#2E8A6C" ${st(2)}/>` +
      `<circle cx="${x}" cy="${y - r * .35}" r="${r * .85}" fill="#3FA885" ${st(2)}/><circle cx="${x - r * .3}" cy="${y - r * .6}" r="${r * .35}" fill="#7FCB8F"/>` +
      (fl && !ny ? `<circle cx="${x + r * .3}" cy="${y - r * .2}" r="1.8" fill="#E86A86"/><circle cx="${x - r * .5}" cy="${y + r * .2}" r="1.6" fill="#FFFFFF"/><circle cx="${x + r * .7}" cy="${y + r * .4}" r="1.6" fill="#F5C04A"/>` : '') +
      (ny ? `<path d="M${x - r * 1.1} ${y - r * .2} Q${x - r * .6} ${y - r * 1.4} ${x} ${y - r * 1.2} Q${x + r * .8} ${y - r * 1.2} ${x + r * 1.1} ${y - r * .1} Q${x + r * .3} ${y - r * .5} ${x - r * 1.1} ${y - r * .2} Z" fill="${SNOW}" stroke="${O}" stroke-width="1.5"/>` : '');
    for (const [b, [dx, dy, w, h]] of Object.entries(FACADE)) if (B[b]){ const [x, y] = this.rect[b];
      dress(b, x + dx, y + dy, w, h, TEX[b], QUOIN[b]);
      B[b] += Art.side(x + dx, y + dy, w, h, 0, .9) + `<rect x="${x + dx}" y="${y + dy}" width="${w}" height="9" fill="url(#aAO)" pointer-events="none"/>`;
      if (b !== 'port') B[b] += `<path d="M${x + dx + w - 3} ${y + dy + 2} V${y + dy + h - 4} q0 4 4 4" stroke="#9AA3B5" stroke-width="3" fill="none" pointer-events="none"/><path d="M${x + dx + w - 3} ${y + dy + 2} V${y + dy + h - 4}" stroke="${O}" stroke-width=".8" opacity=".45" pointer-events="none"/>`;
      if (b !== 'port') B[b] += `<g pointer-events="none">${bush(x + dx + 3, y + dy + h - 3, w > 120 ? 9 : 7, (x + y) % 3 === 0)}${bush(x + dx + w - 3, y + dy + h - 3, w > 120 ? 9 : 7, (x + y) % 3 !== 0)}</g>`; }
    { const [x, y] = this.rect.houses; dress('houses', x + 4, y + 70, 40, 110, 'aBrick'); dress('houses', x + 54, y + 52, 44, 128, 'aSiding');
      B.houses += Art.side(x + 4, y + 70, 40, 110, 0, .9) + Art.side(x + 54, y + 52, 44, 128, 0, .9) + `<g pointer-events="none">${bush(x + 6, y + 178, 6, true)}${bush(x + 96, y + 178, 6)}</g>`; }
    if (ny){ const R = this.rect, G = (b, x1, y1, x2, y2, n) => { if (B[b]) B[b] += garland(R[b][0] + x1, R[b][1] + y1, R[b][0] + x2, R[b][1] + y2, n); };
      // гирлянды под карнизами части зданий
      // (вывески не перекрываем: гирлянды висят по бокам от них)
      G('library', 8, 71, 62, 71, 7); G('library', 148, 71, 202, 71, 7); G('cafe', 4, 55, 96, 55, 11);
      G('townhall', 8, 80, 80, 80, 9); G('townhall', 130, 80, 202, 80, 9); G('home', 20, 84, 66, 84, 6); G('home', 144, 84, 190, 84, 6);
      G('post', 6, 66, 94, 66, 10); G('houses', 2, 74, 46, 74, 6); G('houses', 52, 56, 100, 56, 6);
      // венок в гостиной Кошатника (над диваном)
      { const [x, y] = R.home, cx = x + 50, cy = y + 151; B.home += `<g pointer-events="none"><circle cx="${cx}" cy="${cy}" r="4.6" fill="none" stroke="${O}" stroke-width="4.6"/><circle cx="${cx}" cy="${cy}" r="4.6" fill="none" stroke="#2E8A6C" stroke-width="2.8"/>` +
        [0, 1, 2, 3, 4].map(i => `<circle cx="${(cx + Math.cos(i * 1.26 - 1) * 4.6).toFixed(1)}" cy="${(cy + Math.sin(i * 1.26 - 1) * 4.6).toFixed(1)}" r="1.1" fill="#E2453C"/>`).join('') +
        `<path d="M${cx - 3} ${cy + 5.4} l3 -2 l3 2 l-3 1.6 z" fill="#E2453C" stroke="${O}" stroke-width="1"/></g>`; }
      // площадь: фонтан замёрз, в его чаше стоит ёлка; газон парка под снегом
      B.park = B.park.replace('fill="#A9D98F"', 'fill="#E4ECF5"').replace(/<g class="tobj fountain"[\s\S]*?<\/g><\/g>/, this.xtree(R.park[0] + 104, R.park[1], st, nyGlow)); }
    // живые (бесконечно анимированные) мелочи уходят в живой слой, чтобы основа не перерисовывалась
    const pull = (b, re) => { if (B[b]) B[b] = B[b].replace(re, m => { live.push(m); return ''; }); };
    if (smk.join('')) live.push(`<g class="smoke3">${smk.join('')}</g>`); // игра 2.3: дым всех труб — одна группа
    pull('bakery', /<circle class="smoke"[^>]*\/>/g); pull('casino', /<g class="bulb"[^>]*>[\s\S]*?<\/g>/g); pull('park', /<g class="ngift">[\s\S]*?<\/g>/);
    const lampSvg = ([lx, ly], i) => `<g class="tobj lamp" data-o="lamp" data-i="${i}"><circle cx="${lx}" cy="${ly - 16}" r="22" fill="url(#aGlowWarm)" class="halo" style="opacity:0"/>${Art.contact(lx + 2, ly + 1, 6, 2)}<path d="M${lx} ${ly} V${ly - 14}" ${st(2.5)}/><path d="M${lx - 4} ${ly - 14} h8 l-1 -6 h-6 z" fill="#F5C04A" ${st(1.8)}/></g>`;
    const boat = (bx, by, c, o) => `<g class="tobj boat" data-o="boat" style="animation-delay:${o}s"><ellipse cx="${bx + 30}" cy="${by + 16}" rx="40" ry="6" fill="none" stroke="#FFFFFF" stroke-width="1.8" opacity=".55"/><path d="M${bx + 8} ${by + 16} H${bx + 52} L${bx + 46} ${by + 27} H${bx + 14} Z" fill="${c}" opacity=".25"/><path d="M${bx + 30} ${by + 19} V${by + 44} L${bx + 46} ${by + 23} Z" fill="#FFFFFF" opacity=".18"/><path d="M${bx} ${by} H${bx + 60} L${bx + 52} ${by + 16} H${bx + 8} Z" fill="${c}" ${st()}/><path d="M${bx + 30} ${by - 2} V${by - 40} L${bx + 54} ${by - 6} Z" fill="#fff" ${st(2.5)}/><path d="M${bx + 30} ${by - 2} V${by - 42}" ${st(3)}/></g>`;
    let lockSvg = '';
    for (const b of Object.keys(BUILDING_SLOTS)) if (!isOpen(b) && this.rect[b]){ const [x, y, w, h] = this.rect[b], L = Town.lockOf(b);
      // замок и надпись не наезжают на вывеску здания: ищем ближайшее к середине место выше или ниже вывески
      const sy = ((B[b] || '').match(/<rect x="[^"]+" y="([-\d.]+)" width="[^"]+" height="18" rx="6"/) || [])[1];
      // ly — центр замка; замок с обводкой занимает [ly − 20, ly + 20], надпись под ним — до ly + 37
      let ly = y + h / 2 - 6;
      if (sy != null){ const s0 = +sy - 2, s1 = +sy + 20, free = c => c + 37 <= s0 || c - 20 >= s1, ok = c => c - 20 >= y - 14 && c + 37 <= y + h + 12;
        for (let d = 0; d < h; d += 2){ if (free(ly + d) && ok(ly + d)){ ly += d; break; } if (free(ly - d) && ok(ly - d)){ ly -= d; break; } } }
      const cx = x + w / 2;
      lockSvg += `<g class="bld locked" data-b="${b}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#2B1F35" opacity=".26"/><circle cx="${cx}" cy="${ly}" r="17" fill="#FFF8E6" ${st(2.5)}/>` +
        `<rect x="${cx - 8}" y="${ly - 2}" width="16" height="12" rx="2" fill="#F5C04A" ${st(2)}/><path d="M${cx - 5} ${ly - 2} v-4 a5 5 0 0 1 10 0 v4" fill="none" ${st(2)}/>` +
        `<text x="${cx}" y="${ly + 32}" text-anchor="middle" class="lk">${L.left ? Tr('заказов: ещё ') + L.left : L.coins ? nw(L.coins, 'монета', 'монеты', 'монет') : ''}</text></g>`; }
    const svgOpen = cls => `<svg class="${cls}" viewBox="0 0 ${this.WW} ${this.H}" width="${this.WW}" height="${this.H}" xmlns="http://www.w3.org/2000/svg">`;
    live.unshift(
      // правки 3.1: пена и блики на воде — одна группа (анимация на <g>, а не на каждом блике)
      this.glints([`<path d="M0 674 Q40 666 80 674 T160 674 T240 674 T320 674 T400 674 T480 674 T560 674 T640 674 T720 674" stroke="#fff" stroke-width="3" fill="none" opacity=".55"/>`].concat([[30, 720], [130, 750], [260, 712], [360, 760], [560, 760], [680, 740]].map(([wx, wy]) => `<path d="M${wx} ${wy} q8 -4 16 0" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/>`)
        .concat([[90, 700], [210, 740], [330, 700], [470, 745], [600, 725]].map(([wx, wy]) => `<path d="M${wx} ${wy} h10" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".5"/>`)))),
      boat(140, 712, '#F08A4B', 0), boat(640, 708, '#5B4BC4', 1.3));
    const base = `${svgOpen('tbase')}${treeDefs}
<rect width="${this.WW}" height="${this.H}" style="fill:var(--t-grass)"/>
${(() => { const R = mulberry32(0x6A55); let g = ''; // Art: трава не плоская — светлые и тёмные пятна, кочки
  { let lt = '', dk = ''; for (let i = 0; i < 26; i++){ const x = Math.round(R() * 720), y = Math.round(R() * 650), r = Math.round(30 + R() * 60), e = Art.ellD(x, y, r, Math.round(r * .6)); if (i % 3) lt += e; else dk += e; }
    g += `<path d="${lt}" fill="#FFFFFF" opacity=".1"/><path d="${dk}" fill="#2E8A6C" opacity=".08"/>`; } // полировка A: пятна одним контуром на цвет (было 26 элементов)
  // травинки и сугробы — одним контуром каждый (одинаковый цвет и толщина — один элемент вместо десятков)
  let t = ''; for (let i = 0; i < 46; i++){ const x = R() * 716, y = R() * 650; t += `M${x.toFixed(0)} ${y.toFixed(0)} l2.5 -6 l2.5 6 m2 0 l2.5 -4.5 l2.5 4.5 `; }
  t = `<path d="${t}" stroke="#5DAE74" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`;
  g += Art.meadow(4, 4, 712, 640, 0x51, ny); // полировка 2: цветочки и камешки в траве
  // зимой вместо травинок — сугробы
  if (ny){ let d = ''; for (let i = 0; i < 40; i++){ const x = R() * 716, y = R() * 650, w = 10 + R() * 16; d += `M${x.toFixed(0)} ${y.toFixed(0)} q${(w / 2).toFixed(0)} -${(w * .45).toFixed(0)} ${w.toFixed(0)} 0 z `; }
    return g + `<path d="${d}" fill="#FFFFFF" stroke="#B9C6DC" stroke-width="1.2"/>`; }
  return g + t; })()}
${ny ? '' : [[40, 200], [130, 120], [600, 640], [700, 120], [360, 640], [160, 650]].map(([gx, gy]) => `<path d="M${gx} ${gy} l3 -6 l3 6 M${gx + 10} ${gy + 4} l3 -6 l3 6" stroke="#7FCB8F" stroke-width="2" fill="none"/>`).join('')}
${TOWN_MAP.shore(0, this.WW)}
${TOWN_MAP.roads([[-5, 200, this.WW + 10, 22], [-5, 425, this.WW + 10, 22], [229, -5, 22, 660], [469, -5, 22, 700]])}
${[[229, 200], [469, 200], [229, 425], [469, 425]].map(([rx, ry]) => `<rect x="${rx + 1.5}" y="${ry + 1.5}" width="19" height="19" style="fill:var(--t-road)"/>`).join('')}
<g pointer-events="none"><rect x="-5" y="201.5" width="${this.WW + 10}" height="19" fill="url(#aCobble)"/><rect x="-5" y="426.5" width="${this.WW + 10}" height="19" fill="url(#aCobble)"/><rect x="230.5" y="-5" width="19" height="660" fill="url(#aCobble)"/><rect x="470.5" y="-5" width="19" height="700" fill="url(#aCobble)"/>
<path d="M-5 225 H${this.WW + 5} M-5 450 H${this.WW + 5} M254 -5 V655 M494 -5 V690" stroke="#2B1F35" stroke-width="5" opacity=".1"/><path d="M-5 203 H${this.WW + 5} M-5 428 H${this.WW + 5} M232 -5 V655 M472 -5 V690" stroke="#FFFFFF" stroke-width="1.6" opacity=".45"/></g>
${ny ? `<path d="M-5 199 H${this.WW + 5} M-5 223 H${this.WW + 5} M-5 424 H${this.WW + 5} M-5 448 H${this.WW + 5} M228 -5 V652 M252 -5 V652 M468 -5 V688 M492 -5 V688" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-dasharray="34 9 18 12 26 8" pointer-events="none"/>` : ''}
<path d="M8 211 H222 M258 211 H462 M498 211 H712 M8 436 H222 M258 436 H462 M498 436 H712 M240 8 V192 M240 230 V417 M240 455 V650 M480 8 V192 M480 230 V417 M480 455 V650" stroke="#E3CFA8" stroke-width="2" stroke-dasharray="7 9"/>
<path d="${Art.paws(64, 215, 156, 207) + Art.paws(512, 431, 604, 441) + Art.paws(244, 292, 236, 384) + Art.paws(330, 210, 392, 214)}" fill="#2B1F35" opacity="${ny ? .2 : .15}" pointer-events="none"/>
<g pointer-events="none"><path d="M30 742 q6 -16 20 -14 q10 -10 22 0 q12 -2 14 14 z" fill="#9C93A8" ${st(2.5)}/><path d="M38 736 q6 -8 12 -6 M58 730 q6 -4 10 2" stroke="#fff" stroke-width="2" fill="none" opacity=".5"/><path d="M24 748 q30 -6 66 0" stroke="#fff" stroke-width="2.5" fill="none" opacity=".6" stroke-linecap="round"/></g>
<g pointer-events="none">${bgTrees}</g>
${this.fringe('top', [[-4, 224], [256, 464], [496, 724]])}${this.fringe('left', [[-4, 196], [227, 421], [452, 648]])}
${Object.entries(B).map(([b, svg]) => `<g class="bld" data-b="${b}">${svg}</g>`).join('\n')}${bulbSvg()}
${[[230, 40], [470, 40], [8, 444], [710, 444], [350, 646], [700, 650], [10, 650]].map(([tx, ty]) => swayTree(tx, ty, 11)).join('')}
${this.lamps.map(lampSvg).join('')}</svg>`;
    // замки — в верхнем слое (над кронами и светом), чтобы закрытые здания читались всегда
    // этап 5: украшения города, которые поставил игрок (TDECOR_SPOTS — свободные места западной половины); фонари светятся ночью
    const decoGlows = []; if (typeof TownDecor !== 'undefined' && typeof TDECOR_ART !== 'undefined') for (const [k, id] of Object.entries(TownDecor.st().at).sort((p, q) => TDECOR_SPOTS[+p[0]][1] - TDECOR_SPOTS[+q[0]][1])){ const p = TDECOR_SPOTS[+k]; if (p){ live.push(TDECOR_ART(id, p[0], p[1], ny)); if (id === 'lantern') decoGlows.push([p[0], p[1] - 34, 26, .9]); } }
    return { base, live: svgOpen('tlive') + live.join('') + '</svg>', top: svgOpen('ttop') + lockSvg + '<g class="cats"></g><g class="bangs"></g></svg>', locks: lockSvg, light: { winR, wins, doorLamps, nyGlow, glows: decoGlows, moon: [[330, 690, 774]] } }; },
};

