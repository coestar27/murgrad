/* Волна 1: комнаты питомника в стиле Art. У каждой — свои стены, пол (в перспективе), окна с видом наружу, свет и детали.
   Фон комнаты — статичный слой: строится один раз на пару «комната + фаза суток» и берётся из кеша.
   Координаты: стена 0…104, плинтус 104…113, пол 113…270 (ширина 360). Окна — ROOM_WIN (для луча света и гирлянды). */
const ROOM_STYLE = {
  living:  { pattern:'aDots',   wains:'#D9A877', floor:'planks', fA:'#E8C9A0', fB:'#D9B68A', board:'#C98A4B', curtain:'#F5C04A', view:'hills',  lamps:[[114, 26, 'pendant']] },
  bedroom: { pattern:'aStarsP', rail:'#CDB8EA',  floor:'carpet', fA:'#D9C2E8', fB:'#C6AEDB', board:'#B9A0D6', curtain:'#E86A86', view:'night', lamps:[[162, 46, 'sconce'], [300, 46, 'sconce']] },
  kitchen: { pattern:null,      tiles:'#F7E3BC', floor:'checker',fA:'#F6EAD6', fB:'#E3C9A6', board:'#C98A4B', curtain:'#E86A86', view:'town',  lamps:[[182, 0, 'pendant']] },
  attic:   { pattern:'aBoards', floor:'wide',    fA:'#CFA77A', fB:'#BD9468', board:'#8A5A2E', view:'roofs', lamps:[[92, 22, 'bulb'], [270, 22, 'bulb']] },
  playroom:{ pattern:'aStripeV',rail:'#F5C04A',  floor:'mat',    fA:'#F3E6CC', fB:'#8FC9E8', board:'#E86A86', curtain:'#5B4BC4', view:'hills', lamps:[[236, 18, 'star']] },
  garden:  { pattern:null,      floor:'tiles',   fA:'#E3C9A6', fB:'#D4B48D', board:'#7A9A5A', view:'garden', lamps:[[60, 8, 'lantern'], [300, 8, 'lantern']] },
  // пункт 11: новые комнаты
  study:   { pattern:'aStripeV',wains:'#8A5A3C', floor:'wide',   fA:'#B9875A', fB:'#A47448', board:'#6E4A2E', curtain:'#3FA885', view:'town',  lamps:[[178, 4, 'pendant']] },
  spa:     { pattern:'aDots',   tiles:'#C6E6EB', floor:'tiles',  fA:'#EAF4F6', fB:'#D2E6EA', board:'#8FC9E8', view:'hills', lamps:[[90, 4, 'bulb']] },
  workshop:{ pattern:'aBrick',  rail:'#C98A4B',  floor:'wide',   fA:'#C9A27A', fB:'#B48D66', board:'#8A5A2E', view:'roofs', lamps:[[204, 0, 'bulb']] },
  observatory:{ pattern:'aStarsP', rail:'#5B4BC4', floor:'wide', fA:'#8A6248', fB:'#76523C', board:'#3A2E5A', view:'night', lamps:[[100, 16, 'star'], [262, 16, 'star']] },
};
const RoomArt = {
  _c: new Map(),
  bg(r, phase, items){ const fl = typeof Finish !== 'undefined' ? Finish.lv(r) : 0, m = this.mask(r, (items || []).filter(p => Decor.kind(p.i) === 'wall'), fl), dk = typeof RoomLight !== 'undefined' && RoomLight.dark(r, phase) ? 1 : 0;
    const mf = this.propMask(r, (items || []).filter(p => Decor.kind(p.i) !== 'wall')), sea = this.sea(), k = r + '|' + phase + '|' + m + '|' + fl + (dk ? '|d' : '') + '|' + mf + '|' + sea + '|' + I18N.lang; let v = this._c.get(k); // полировка B: + мелочи на полу и сезон за окном
    if (!v){ if (this._c.size > 48) this._c.clear(); this._sea = sea; v = this.build(r, phase, m, fl, dk, mf); this._c.set(k, v); } return v; }, // правки 6: + уровень отделки; игра 3.2: + свет выключен
  SKY: { morning:['#FFD7A8', '#FFE9C4', '#FFF4DE'], day:['#9FD3F0', '#C4E6F7', '#E6F5FC'], sunset:['#E97A63', '#F7A979', '#FFD3A1'], night:['#221D4A', '#2F2A55', '#4A4580'] },
  st(w = 3){ return `stroke="${THEME.outline}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`; },
  /** Небо и вид за окном (полосами — без градиентов с id), солнце/луна, облако. clip — путь окна. */
  view(x, y, w, h, phase, kind, id){ const S = this.SKY[phase], night = phase === 'night', A = Art, O = THEME.outline;
    let v = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${S[0]}"/><rect x="${x}" y="${y + h * .35}" width="${w}" height="${h * .65}" fill="${S[1]}"/><rect x="${x}" y="${y + h * .62}" width="${w}" height="${h * .38}" fill="${S[2]}"/>`;
    const sx = x + w * .74, sy = y + h * .28;
    v += night ? `<circle cx="${sx}" cy="${sy}" r="${h * .2}" fill="url(#aGlowCool)"/><circle cx="${sx}" cy="${sy}" r="${Math.min(8, h * .12)}" fill="#FFF1C9"/><circle cx="${sx + 3}" cy="${sy - 2}" r="${Math.min(6.5, h * .1)}" fill="${S[0]}"/>` +
        [[.15, .2], [.35, .12], [.5, .3], [.25, .45]].map(([a, b], i) => `<circle cx="${(x + w * a).toFixed(1)}" cy="${(y + h * b).toFixed(1)}" r="${i % 2 ? 1 : 1.4}" fill="#fff"/>`).join('')
      : `<circle cx="${sx}" cy="${sy}" r="${h * .26}" fill="url(#aGlowWarm)" opacity="${phase === 'day' ? .55 : .8}"/><circle cx="${sx}" cy="${sy}" r="${Math.min(8, h * .13)}" fill="#FFF1C9"/>` +
        `<path d="M${x + w * .12} ${y + h * .4} q4 -7 10 -3 q4 -6 11 0 q5 1 4 5 z" fill="#fff" opacity=".85"/>`;
    let far = A.mix('#7FB77E', S[1], night ? .55 : .35), near = A.mix('#5FA36A', S[2], night ? .6 : .2); const roof = A.mix('#C9506C', S[1], night ? .6 : .25), wall = A.mix('#F3E6CC', S[1], night ? .6 : .2);
    // полировка B: за окном — сезон: зимой снег на холмах и крышах, осенью рыжие склоны, весной свежая зелень с цветами
    const sea = this._sea || this.sea(), f = v => (+v).toFixed(1);
    if (sea === 'winter'){ far = A.mix('#EAF0F8', S[1], night ? .55 : .2); near = A.mix('#FFFFFF', S[2], night ? .6 : .1); }
    else if (sea === 'autumn'){ far = A.mix('#D9A55A', S[1], night ? .55 : .3); near = A.mix('#C9733F', S[2], night ? .6 : .2); }
    else if (sea === 'spring'){ far = A.mix('#9FD18E', S[1], night ? .55 : .3); near = A.mix('#74BF72', S[2], night ? .6 : .15); }
    const b = y + h, dots = (c, n, top, r = 2.2) => { let d = ''; for (let i = 0; i < n; i++) d += `M${f(x + w * ((i * 37 + 11) % 97) / 97)} ${f(y + h * (top + (1 - top) * ((i * 53 + 7) % 89) / 89))} h.01 `; return `<path d="${d}" stroke="${c}" stroke-width="${r}" stroke-linecap="round"/>`; };
    if (kind === 'hills' || kind === 'garden') v += `<path d="M${x} ${b - h * .3} Q${x + w * .3} ${b - h * .48} ${x + w * .55} ${b - h * .32} T${x + w} ${b - h * .36} V${b} H${x} Z" fill="${far}"/>` +
      `<path d="M${x} ${b - h * .16} Q${x + w * .4} ${b - h * .3} ${x + w} ${b - h * .14} V${b} H${x} Z" fill="${near}"/>` +
      `<path d="M${x + w * .2} ${b - h * .2} q3 -10 6 0 M${x + w * .8} ${b - h * .22} q3 -11 6 0" stroke="${A.dark(near, .3)}" stroke-width="2" fill="none"/>`;
    if (kind === 'town') v += [[.05, .34], [.3, .44], [.55, .3], [.78, .4]].map(([a, t]) => { const X = x + w * a, W = w * .2, T = b - h * t;
        return `<rect x="${X.toFixed(1)}" y="${T.toFixed(1)}" width="${W.toFixed(1)}" height="${(b - T).toFixed(1)}" fill="${wall}"/><path d="M${(X - 2).toFixed(1)} ${T.toFixed(1)} L${(X + W / 2).toFixed(1)} ${(T - 7).toFixed(1)} L${(X + W + 2).toFixed(1)} ${T.toFixed(1)} Z" fill="${roof}"/>` +
          `<rect x="${(X + W * .35).toFixed(1)}" y="${(T + 4).toFixed(1)}" width="${(W * .3).toFixed(1)}" height="5" fill="${night ? '#FFD36B' : A.mix('#8FC9E8', S[1], .3)}"/>`; }).join('');
    if (kind === 'roofs') v += `<path d="M${x} ${b - h * .22} L${x + w * .35} ${b - h * .42} L${x + w * .7} ${b - h * .22} Z" fill="${roof}"/><path d="M${x + w * .5} ${b - h * .16} L${x + w * .8} ${b - h * .34} L${x + w * 1.1} ${b - h * .16} Z" fill="${A.dark(roof, .15)}"/><rect x="${x}" y="${b - h * .2}" width="${w}" height="${h * .2}" fill="${wall}"/>`;
    if (kind === 'night') v += `<path d="M${x} ${b - h * .2} Q${x + w * .5} ${b - h * .36} ${x + w} ${b - h * .22} V${b} H${x} Z" fill="${A.mix(sea === 'winter' ? '#DDE6F2' : '#5B7FB8', S[1], .5)}"/>`;
    if (sea === 'winter'){ if (kind === 'town') v += [[.05, .34], [.3, .44], [.55, .3], [.78, .4]].map(([a, t]) => { const X = x + w * a, W = w * .2, T = b - h * t; return `<path d="M${f(X - 2)} ${f(T)} L${f(X + W / 2)} ${f(T - 7)} L${f(X + W + 2)} ${f(T)} q-${f(W / 2 + 2)} -2.5 -${f(W + 4)} 0 z" fill="#FFFFFF"/>`; }).join('');
      if (kind === 'roofs') v += `<path d="M${f(x)} ${f(b - h * .22)} L${f(x + w * .35)} ${f(b - h * .42)} L${f(x + w * .7)} ${f(b - h * .22)} q-${f(w * .35)} -4 -${f(w * .7)} 0 z" fill="#FFFFFF" opacity=".9"/>`;
      v += dots('#FFFFFF', Math.max(4, Math.round(w / 9)), 0, h > 60 ? 2.6 : 2); }
    else if (sea === 'spring' && (kind === 'hills' || kind === 'garden')) v += dots('#F2A3B5', Math.max(3, Math.round(w / 12)), .7, 2.6);
    else if (sea === 'autumn' && (kind === 'hills' || kind === 'garden' || kind === 'town')) v += dots('#F08A4B', Math.max(3, Math.round(w / 14)), .25, 2.4);
    return v; },
  /** Окно: глубокий откос, рама с обводкой, переплёт, подоконник, блики на стекле. */
  win(x, y, w, h, phase, kind, curtain){ const O = THEME.outline, st = this.st.bind(this), night = phase === 'night';
    let s = `<rect x="${x - 7}" y="${y - 7}" width="${w + 14}" height="${h + 14}" rx="10" fill="#FFFDF6" ${st(3)}/>` + Art.side(x - 7, y - 7, w + 14, h + 14, 10, .7) +
      this.view(x, y, w, h, phase, kind) +
      `<path d="M${x} ${y + 7} H${x + w} M${x} ${y} V${y + h}" stroke="#2B1F35" stroke-opacity=".18" stroke-width="7"/>` + // откос — тень внутри рамы
      `<path d="M${x + 6} ${y + h * .45} L${x + w * .3} ${y + 5} M${x + 12} ${y + h * .5} L${x + w * .36} ${y + 9} M${x + w * .58} ${y + h - 6} L${x + w * .82} ${y + h * .55}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="${night ? .15 : .4}"/>` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="none" ${st(4)}/><path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}" stroke="${O}" stroke-width="3"/>` +
      `<rect x="${x - 12}" y="${y + h + 4}" width="${w + 24}" height="8" rx="3" fill="#F3E6CC" ${st(2.5)}/>` + Art.top(`M${x - 12} ${y + h + 4} h${w + 24} v8 h-${w + 24} z`) + Art.contact(x + w / 2, y + h + 14, w / 2 + 10, 3.5, .6);
    if (curtain){ const c = curtain, L = `M${x - 14} ${y - 12} Q${x + 2} ${y + h * .5} ${x - 6} ${y + h + 4} L${x - 20} ${y + h + 4} Z`, R = `M${x + w + 14} ${y - 12} Q${x + w - 2} ${y + h * .5} ${x + w + 6} ${y + h + 4} L${x + w + 20} ${y + h + 4} Z`;
      s += `<path d="${L}" fill="${c}" ${st(2.5)}/><path d="${R}" fill="${c}" ${st(2.5)}/>` + `<path d="${L}" fill="url(#aSide)"/><path d="${R}" fill="url(#aSide)"/>` +
        `<path d="M${x - 15} ${y} q2 ${h * .4} -2 ${h * .8} M${x + w + 15} ${y} q-2 ${h * .4} 2 ${h * .8}" stroke="${Art.dark(c, .25)}" stroke-width="2" fill="none"/>` +
        `<rect x="${x - 24}" y="${y - 16}" width="${w + 48}" height="6" rx="3" fill="#8A5A2E" ${st(2)}/><circle cx="${x - 24}" cy="${y - 13}" r="4" fill="#F5C04A" ${st(1.6)}/><circle cx="${x + w + 24}" cy="${y - 13}" r="4" fill="#F5C04A" ${st(1.6)}/>`; }
    return s; },
  /** Пол в перспективе: точка схода над комнатой, ряды дальше — уже. kind: planks | wide | checker | tiles | mat | carpet. */
  floor(r, st){ const y0 = 113, H = 157, sx = y => .78 + .22 * (y - y0) / H, X = (wx, y) => (180 + (wx - 180) * sx(y)).toFixed(1);
    const R = mulberry32(fnvStr('floor' + r) >>> 0), A = st.fA, B = st.fB, n = st.floor === 'wide' ? 5 : st.floor === 'planks' ? 7 : 6;
    const ys = Array.from({ length: n + 1 }, (_, k) => y0 + H * Math.pow(k / n, 1.18));
    const step = st.floor === 'wide' ? 64 : st.floor === 'planks' ? 34 : st.floor === 'mat' ? 60 : 45, xs = []; for (let wx = -100; wx <= 460; wx += step) xs.push(wx);
    const quad = (a, b, i, j) => `M${X(a, ys[i])} ${ys[i].toFixed(1)} L${X(b, ys[i])} ${ys[i].toFixed(1)} L${X(b, ys[j])} ${ys[j].toFixed(1)} L${X(a, ys[j])} ${ys[j].toFixed(1)} Z`;
    let s = `<rect y="${y0}" width="360" height="${H}" fill="${A}"/>`;
    if (st.floor === 'planks' || st.floor === 'wide'){ let tone = '', seam = '', hi = '';
      for (let c = 0; c < xs.length - 1; c++){ let i = 0; while (i < n){ const len = 1 + (R() * 3 | 0), j = Math.min(n, i + len), t = R();
          if (t < .38) tone += quad(xs[c], xs[c + 1], i, j); else if (t > .78) hi += quad(xs[c], xs[c + 1], i, j);
          if (j < n) seam += `M${X(xs[c], ys[j])} ${ys[j].toFixed(1)} L${X(xs[c + 1], ys[j])} ${ys[j].toFixed(1)}`; i = j; } }
      for (const wx of xs) seam += `M${X(wx, y0)} ${y0} L${X(wx, y0 + H)} ${y0 + H}`;
      s += `<path d="${tone}" fill="${B}"/><path d="${hi}" fill="${Art.light(A, .16)}"/><rect y="${y0}" width="360" height="${H}" fill="url(#aGrain)"/>` +
        `<path d="${seam}" stroke="${Art.dark(B, .2)}" stroke-width="${st.floor === 'wide' ? 2.6 : 2}" fill="none"/>`;
      if (st.floor === 'wide') s += xs.slice(1, -1).map(wx => [.3, .8].map(f => { const yy = y0 + H * f; return `<circle cx="${X(wx + 6, yy)}" cy="${(yy - 3).toFixed(1)}" r="1.4" fill="${Art.dark(B, .45)}"/>`; }).join('')).join(''); }
    if (st.floor === 'checker' || st.floor === 'tiles' || st.floor === 'mat'){ let a = '', b = '', c2 = '', d2 = '';
      for (let c = 0; c < xs.length - 1; c++) for (let i = 0; i < n; i++){ const k = (c + i) % 2, q = quad(xs[c], xs[c + 1], i, i + 1);
        if (st.floor === 'mat'){ const m = (c * 3 + i * 5) % 4; if (m === 0) a += q; else if (m === 1) b += q; else if (m === 2) c2 += q; else d2 += q; } else if (k) b += q; }
      if (st.floor === 'mat') s += `<path d="${a}" fill="#8FC9E8"/><path d="${b}" fill="#F5C04A"/><path d="${c2}" fill="#E86A86"/><path d="${d2}" fill="#BFE3A8"/>`;
      else s += `<path d="${b}" fill="${B}"/>`;
      let g = ''; for (const wx of xs) g += `M${X(wx, y0)} ${y0} L${X(wx, y0 + H)} ${y0 + H}`; for (const y of ys) g += `M0 ${y.toFixed(1)} H360`;
      s += `<path d="${g}" stroke="${st.floor === 'mat' ? '#fff' : Art.dark(B, .22)}" stroke-width="${st.floor === 'mat' ? 2.2 : 1.6}" stroke-opacity="${st.floor === 'mat' ? .7 : 1}" fill="none"/>`;
      if (st.floor === 'tiles') s += `<rect y="${y0}" width="360" height="${H}" fill="url(#aPlaster)"/>`; }
    if (st.floor === 'carpet') s += `<rect y="${y0}" width="360" height="${H}" fill="url(#aCarpet)"/>` + `<path d="${ys.slice(1, -1).map(y => `M0 ${y.toFixed(1)} H360`).join(' ')}" stroke="${B}" stroke-width="3" opacity=".45"/>` +
      `<path d="M${X(30, y0)} ${y0} L${X(30, 270)} 270 M${X(330, y0)} ${y0} L${X(330, 270)} 270" stroke="${B}" stroke-width="6" opacity=".7"/>`;
    return s + `<rect y="${y0}" width="360" height="${H}" fill="url(#aFloor)"/><rect y="${y0}" width="360" height="16" fill="url(#aAO)"/>`; },
  /** Лампы комнаты: днём просто висят, вечером и ночью светят (тёплое пятно на стене и на полу). */
  lamp(x, y, kind, phase, dark = false){ const st = this.st.bind(this), on = !dark && (phase === 'night' || phase === 'sunset'), k = phase === 'night' ? 1 : .55, O = THEME.outline;
    let s = '';
    if (kind === 'pendant') s = `<path d="M${x} 0 V${y}" stroke="${O}" stroke-width="2"/><path d="M${x - 13} ${y + 13} Q${x} ${y - 4} ${x + 13} ${y + 13} Z" fill="#3FA885" ${st(2.5)}/>` + Art.top(`M${x - 13} ${y + 13} Q${x} ${y - 4} ${x + 13} ${y + 13} Z`) +
      `<ellipse cx="${x}" cy="${y + 14}" rx="5" ry="2.6" fill="${on ? '#FFF1C9' : '#F3E6CC'}" ${st(1.6)}/>`;
    if (kind === 'sconce') s = `<rect x="${x - 3}" y="${y}" width="6" height="12" rx="2" fill="#8A5A2E" ${st(2)}/><path d="M${x - 9} ${y + 2} L${x - 6} ${y - 12} H${x + 6} L${x + 9} ${y + 2} Z" fill="#FFF1C9" ${st(2.2)}/>` + Art.side(x - 9, y - 12, 18, 14, 0, .8);
    if (kind === 'bulb') s = `<path d="M${x} 0 V${y}" stroke="${O}" stroke-width="2"/><rect x="${x - 3}" y="${y - 1}" width="6" height="5" fill="#8C82A3" ${st(1.4)}/><circle cx="${x}" cy="${y + 9}" r="6" fill="${on ? '#FFF1C9' : '#FFFDF6'}" ${st(2)}/>`;
    if (kind === 'star') s = `<path d="M${x} 0 V${y - 6}" stroke="${O}" stroke-width="1.6"/><path d="M${x} ${y - 9} l3.4 6.8 7.5 1 -5.5 5.2 1.4 7.4 -6.8 -3.6 -6.8 3.6 1.4 -7.4 -5.5 -5.2 7.5 -1 z" fill="#F5C04A" ${st(2)}/>`;
    if (kind === 'lantern') s = `<path d="M${x} 0 V${y}" stroke="${O}" stroke-width="1.6"/><rect x="${x - 7}" y="${y}" width="14" height="18" rx="4" fill="${on ? '#FFE59A' : '#FFF8E6'}" ${st(2.2)}/><path d="M${x - 9} ${y} H${x + 9} M${x - 7} ${y + 18} H${x + 7}" ${st(2.6)}/>`;
    // игра 3.2: свет мягче — пятно у самой лампы, ореол меньше и прозрачнее, на полу едва заметно (коты не засвечены)
    if (on) s += Art.glow(x, y + 12, 62, 'Warm', .55 * k) + Art.glow(x, y + 12, 20, 'Warm', .85 * k) + Art.glow(x, 190, 56, 'Warm', .18 * k);
    return s; },
  /** Мебель и детали на стенах — у каждой комнаты свои. Возвращает список кусков [x0, y0, x1, y1, svg]: кусок прячется, если на его место повесить свой настенный предмет
      (без рамки — рисуется всегда). */
  // правки 6: детали комнаты + настенные вещи отделки (рамки, полочка — с 2-го уровня). Они тоже прячутся под своим настенным декором (mask)
  details(r, phase, fl = 0){ const P = this.details0(r, phase); return fl >= 2 ? P.concat(this.finishWall(r, phase, P)) : P; },
  details0(r, phase){ const B = (x0, y0, x1, y1, s) => [x0, y0, x1, y1, s], st = this.st.bind(this), O = THEME.outline, night = phase === 'night', A = Art;
    const shelf = (x, y, w) => `<rect x="${x}" y="${y}" width="${w}" height="7" rx="3" fill="#C98A4B" ${st()}/>` + A.top(`M${x} ${y} h${w} v7 h-${w} z`) + A.contact(x + w / 2, y + 9, w / 2, 3, .5);
    const frame = (x, y, w, h, inner) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="#FFF8E6" ${st()}/>${inner}` + A.side(x, y, w, h, 4, .5) + A.contact(x + w / 2, y + h + 4, w / 2, 3, .45);
    if (r === 'living') return [B(30, 22, 86, 70, frame(34, 26, 48, 38, `<rect x="39" y="31" width="38" height="28" rx="2" fill="#BFE3F5"/><path d="M43 47 q10 -10 22 0 q-12 10 -22 0 z M65 47 l8 -6 v12 z" fill="#F08A4B" ${st(2)}/>`)), B(254, 16, 340, 64,
      shelf(258, 52, 78) + `<path d="M274 52 l3 -14 h12 l3 14 z" fill="#E86A86" ${st(2.5)}/><path d="M283 38 c-6 -8 -2 -14 0 -16 c2 2 6 8 0 16" fill="#3FA885" ${st(2)}/>` +
      ['#8FC9E8', '#F5C04A', '#5B4BC4'].map((c, i) => `<rect x="${304 + i * 9}" y="${34 + (i % 2) * 4}" width="8" height="${18 - (i % 2) * 4}" rx="2" fill="${c}" ${st(2.2)}/>`).join('')),
      B(236, 14, 260, 38, `<circle cx="248" cy="26" r="11" fill="#FFFDF6" ${st(2.5)}/><path d="M248 19 V26 L253 29" ${st(2)}/>`)];
    if (r === 'bedroom') return [B(192, 14, 252, 64, frame(196, 18, 52, 40, `<rect x="201" y="23" width="42" height="30" rx="2" fill="#2F2A55"/><circle cx="228" cy="34" r="8" fill="#FFF1C9"/><circle cx="232" cy="31" r="7" fill="#2F2A55"/><circle cx="210" cy="28" r="1.5" fill="#fff"/><circle cx="214" cy="46" r="1.3" fill="#fff"/>`)), B(258, 8, 354, 26,
      `<path d="M262 12 q22 16 44 0 q22 16 44 0" fill="none" stroke="${O}" stroke-width="1.8"/>` + [272, 284, 296, 316, 328, 340].map((x, i) => { const y = 14 + Math.sin(i * 1.1 + 1) * 4 + 4;
        return `<circle cx="${x}" cy="${y.toFixed(1)}" r="3.6" fill="${night ? '#FFE59A' : '#FFF1C9'}" ${st(1.4)}/>` + (night ? A.glow(x, y, 10, 'Warm', .8) : ''); }).join('')), B(266, 48, 340, 100,
      `<rect x="270" y="52" width="66" height="44" rx="6" fill="#B9A0D6" ${st()}/><rect x="278" y="60" width="50" height="14" rx="4" fill="#E7DDF6" ${st(2)}/><rect x="278" y="78" width="50" height="12" rx="4" fill="#E7DDF6" ${st(2)}/>` + A.side(270, 52, 66, 44, 6, .7) +
      `<circle cx="303" cy="67" r="2" fill="${O}"/><circle cx="303" cy="84" r="2" fill="${O}"/>`)];
    if (r === 'kitchen') return [B(20, 12, 128, 46, shelf(24, 34, 100) + `<path d="M36 34 v-12 h18 v12 M66 34 q0 -16 12 -16 q12 0 12 16" fill="#3FA885" ${st(2.5)}/><rect x="100" y="18" width="16" height="16" rx="3" fill="#F08A4B" ${st(2.2)}/><rect x="98" y="15" width="20" height="5" rx="2" fill="#C9506C" ${st(1.8)}/>`), B(246, 12, 336, 104,
      `<rect x="250" y="16" width="82" height="88" rx="8" fill="#FFFFFF" ${st()}/><path d="M250 48 H332" ${st(2.5)}/><rect x="318" y="26" width="5" height="14" rx="2" fill="#8C82A3"/><rect x="318" y="58" width="5" height="18" rx="2" fill="#8C82A3"/>` + A.side(250, 16, 82, 88, 8, .9) + A.rim('M256 24 V44', 2.2, .6) +
      `<path d="M264 30 h12" stroke="#E86A86" stroke-width="5" stroke-linecap="round"/><circle cx="292" cy="66" r="5" fill="#F5C04A" ${st(1.6)}/><rect x="270" y="78" width="12" height="9" rx="2" fill="#8FC9E8" ${st(1.6)}/>`),
      B(220, 16, 244, 40, `<circle cx="232" cy="28" r="11" fill="#FFFDF6" ${st(2.5)}/><path d="M232 21 V28 L236 31" ${st(2)}/>`), B(126, 60, 246, 82,
      `<path d="M128 64 H244" stroke="#8A5A2E" stroke-width="3"/>` + [140, 168, 196, 224].map((x, i) => `<path d="M${x} 64 v6" ${st(1.6)}/><path d="M${x - 7} 70 h14 l-2 9 h-10 z" fill="${['#C9BDB0', '#F08A4B', '#C9BDB0', '#E86A86'][i]}" ${st(2)}/>`).join(''))];
    if (r === 'attic') return [B(0, 0, 0, 0, `<path d="M0 0 L124 0 L0 64 Z M360 0 L236 0 L360 64 Z" fill="#B98F62" ${st()}/><path d="M0 0 L124 0 L0 64 Z M360 0 L236 0 L360 64 Z" fill="url(#aBoards)"/>` +
      `<path d="M62 0 L0 32 M298 0 L360 32" stroke="#8A5A2E" stroke-width="4"/><path d="M124 0 L0 64 M236 0 L360 64" stroke="${O}" stroke-width="3"/><path d="M118 6 L4 64 M242 6 L356 64" stroke="#2B1F35" stroke-opacity=".18" stroke-width="8"/>` +
      `<path d="M14 64 q8 8 2 20 M14 64 q-6 6 -4 14 M14 64 q14 2 20 10" stroke="#fff" stroke-width="1.2" fill="none" opacity=".75"/><path d="M340 70 l10 6 l-6 10" stroke="#fff" stroke-width="1.2" fill="none" opacity=".6"/>`), B(24, 66, 84, 104,
      `<rect x="28" y="70" width="52" height="34" rx="4" fill="#8A5A2E" ${st()}/><path d="M28 82 H80" ${st(2.5)}/><rect x="49" y="78" width="10" height="8" rx="2" fill="#F5C04A" ${st(1.6)}/>` + A.side(28, 70, 52, 34, 4, .8)), B(286, 70, 330, 104,
      `<rect x="290" y="74" width="36" height="30" rx="3" fill="#E9CFA9" ${st(2.5)}/><path d="M290 84 H326 M300 74 V104" stroke="#B98F62" stroke-width="2"/>` + A.side(290, 74, 36, 30, 3, .6))];
    if (r === 'playroom') return [B(0, 0, 0, 0, `<path d="M0 10 Q90 36 180 10 Q270 36 360 10" fill="none" stroke="${O}" stroke-width="2"/>` +
      [30, 70, 110, 150, 210, 250, 290, 330].map((x, i) => { const y = 16 + Math.abs(Math.sin((x - 180) / 120)) * 10; return `<path d="M${x - 9} ${y.toFixed(1)} h18 l-9 16 z" fill="${['#E86A86', '#F5C04A', '#3FA885', '#5B4BC4'][i % 4]}" ${st(2)}/>`; }).join('')), B(26, 46, 80, 100,
      `<circle cx="52" cy="72" r="15" fill="#F5C04A" ${st(2.5)}/>` + A.side(37, 57, 30, 30, 15, .6) + `<path d="M44 76 q8 8 16 0" stroke="${O}" stroke-width="2.5" fill="none"/><circle cx="47" cy="67" r="2" fill="${O}"/><circle cx="57" cy="67" r="2" fill="${O}"/>` +
      [0, 1, 2, 3, 4, 5, 6, 7].map(i => `<path d="M${36 + Math.cos(i * .785) * 20} ${72 + Math.sin(i * .785) * 20} l${(Math.cos(i * .785) * 6).toFixed(1)} ${(Math.sin(i * .785) * 6).toFixed(1)}" stroke="#F5C04A" stroke-width="3" stroke-linecap="round" transform="translate(16 0)"/>`).join('')), B(278, 26, 338, 104,
      `<rect x="318" y="30" width="16" height="74" rx="3" fill="#FFFDF6" ${st(2.2)}/>` + [40, 54, 68, 82, 96].map((y, i) => `<path d="M318 ${y} h${i % 2 ? 5 : 9}" stroke="${O}" stroke-width="1.6"/>`).join('') +
      `<path d="M284 96 l12 -40 l12 40 z" fill="#5B4BC4" ${st(2.5)}/><circle cx="296" cy="74" r="4" fill="#8FC9E8" ${st(1.8)}/><path d="M287 96 l-6 8 h10 z M305 96 l6 8 h-10 z" fill="#E86A86" ${st(2)}/>`)];
    if (r === 'garden') return [[28, 84], [120, 74], [246, 80], [334, 76]].map(([x, y]) => B(x - 18, y - 40, x + 18, 104, `<path d="M${x} 104 C${x - 18} ${y} ${x - 10} ${y - 30} ${x} ${y - 36} C${x + 10} ${y - 30} ${x + 18} ${y} ${x} 104" fill="${night ? '#2E7A60' : '#3FA885'}" ${st(2.5)}/>` +
        `<path d="M${x} 102 V${y - 28}" stroke="${night ? '#24604B' : '#2E8A6C'}" stroke-width="2"/><circle cx="${x + 4}" cy="${y - 14}" r="4" fill="#E86A86" ${st(1.5)}/>`)).concat(
      [100, 260].map(x => B(x - 14, 0, x + 14, 54, `<path d="M${x} 0 V18" stroke="${O}" stroke-width="1.6"/><path d="M${x - 12} 18 h24 l-4 14 h-16 z" fill="#F08A4B" ${st(2.2)}/><path d="M${x - 10} 30 q-4 12 -2 22 M${x} 32 q0 10 2 20 M${x + 9} 30 q5 10 3 18" stroke="#3FA885" stroke-width="3" fill="none" stroke-linecap="round"/>`)));
    if (r === 'study'){ const books = (x, y, w, s) => { let o = ''; for (let i = 0, X = x + 3; X < x + w - 8; i++){ const bw = 7 + (i * 3 + s) % 4, h = 15 + (i * 5 + s) % 7; o += `<rect x="${X}" y="${y - h}" width="${bw}" height="${h}" rx="1" fill="${['#E86A86', '#5B4BC4', '#3FA885', '#F5C04A', '#8FC9E8', '#F08A4B'][(i + s) % 6]}" ${st(1.4)}/>`; X += bw + 1; } return o + shelf(x, y, w); };
      return [B(16, 6, 124, 104, `<rect x="18" y="8" width="104" height="96" fill="#7A4E2E" ${st()}/>` + A.side(18, 8, 104, 96, 0, .8) + [36, 66, 96].map((y, i) => books(22, y, 96, i)).join('')),
        B(146, 36, 210, 86, frame(150, 40, 56, 42, `<path d="M155 61 H201 M178 45 V77" ${st(1.6)}/><circle cx="166" cy="52" r="4" fill="#F08A4B" ${st(1.2)}/><circle cx="190" cy="52" r="4" fill="#A79FB5" ${st(1.2)}/><circle cx="166" cy="70" r="4" fill="#A79FB5" ${st(1.2)}/><circle cx="190" cy="70" r="4" fill="#F08A4B" ${st(1.2)}/>`)),
        B(318, 14, 350, 46, `<circle cx="334" cy="30" r="13" fill="#FFFDF6" ${st(2.5)}/><path d="M334 22 V30 L339 33" ${st(2)}/>`)]; }
    if (r === 'spa') return [B(24, 24, 128, 72, `<path d="M28 30 H124" stroke="#8C82A3" stroke-width="4" stroke-linecap="round"/>` + [[36, '#F2A3B5'], [66, '#8FC9E8'], [96, '#BFE3A8']].map(([x, c]) => `<path d="M${x} 30 v30 q0 5 5 5 h14 q5 0 5 -5 v-30" fill="${c}" ${st(2.2)}/><path d="M${x + 4} 54 h16" stroke="#fff" stroke-width="2" opacity=".7"/>` + A.side(x, 30, 24, 35, 4, .5)).join('')),
      B(236, 18, 338, 52, shelf(240, 44, 94) + [0, 1, 2, 3, 4].map(i => `<path d="M${250 + i * 17} 44 v-12 q0 -4 4 -5 v-4 h3 v4 q4 1 4 5 v12 z" fill="${['#F2A3B5', '#8FC9E8', '#F5C04A', '#BFE3A8', '#C9B8F0'][i]}" ${st(1.6)}/>`).join('')),
      B(0, 0, 0, 0, [70, 180, 300].map((x, i) => `<path class="steam" d="M${x} 100 q-6 -10 0 -20 q6 -10 0 -20" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".45" style="animation-delay:${i * .8}s"/>`).join(''))];
    if (r === 'workshop') return [B(146, 16, 264, 80, `<rect x="150" y="20" width="110" height="56" rx="4" fill="#D9B68A" ${st()}/>` + A.side(150, 20, 110, 56, 4, .5) + Array.from({ length: 30 }, (_, i) => `<circle cx="${158 + (i % 10) * 10.4}" cy="${28 + Math.floor(i / 10) * 18}" r="1.3" fill="${A.dark('#D9B68A', .4)}"/>`).join('') +
        `<path d="M164 34 v30 M156 34 h16 v8 h-16 z" fill="#8C82A3" ${st(2)}/><path d="M188 32 h26 l-4 22 h-18 z" fill="#C9C2D6" ${st(2)}/><path d="M190 38 h20 M190 44 h18" stroke="${O}" stroke-width="1.2"/>` +
        `<circle cx="232" cy="44" r="11" fill="#E86A86" ${st(2)}/><path d="M224 40 q8 6 16 0 M223 47 q9 5 18 0" stroke="#fff" stroke-width="1.4" fill="none" opacity=".7"/><path d="M243 48 q6 10 2 22" stroke="#E86A86" stroke-width="2" fill="none"/>`),
      B(276, 26, 348, 74, shelf(280, 64, 64) + [[284, '#F5C04A'], [306, '#8FC9E8'], [326, '#E86A86']].map(([x, c], i) => `<rect x="${x}" y="${64 - 16 - i * 2}" width="16" height="${16 + i * 2}" rx="2" fill="${c}" ${st(1.8)}/>` + A.side(x, 64 - 16 - i * 2, 16, 16 + i * 2, 2, .5)).join(''))];
    if (r === 'observatory') return [B(18, 26, 90, 86, frame(22, 30, 64, 50, `<rect x="27" y="35" width="54" height="40" rx="2" fill="#2F2A55"/><path d="M34 62 L44 46 L58 52 L70 40 L76 58" stroke="#FFF1C9" stroke-width="1.2" fill="none" opacity=".8"/>` + [[34, 62], [44, 46], [58, 52], [70, 40], [76, 58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="#FFF1C9"/>`).join(''))),
      B(270, 30, 352, 104, A.contact(300, 104, 26, 4) + `<path d="M296 104 l6 -30 l6 30 M288 104 l14 -30 l14 30" fill="none" stroke="#8A5A2E" stroke-width="3.4" stroke-linecap="round"/>` +
        `<g transform="rotate(-44 302 74)"><rect x="276" y="66" width="62" height="16" rx="6" fill="#5B7FB8" ${st(2.5)}/><rect x="334" y="62" width="12" height="24" rx="4" fill="#F5C04A" ${st(2.2)}/><rect x="268" y="69" width="10" height="10" rx="3" fill="#8C82A3" ${st(2)}/><path d="M282 70 h48" stroke="#fff" stroke-width="2" opacity=".45"/></g><circle cx="302" cy="74" r="4" fill="#F5C04A" ${st(1.6)}/>`)];
    return []; },
  /** Полировка B: мелочи на полу у задней стены — по теме комнаты (миски, клубки, глобус…). [x0, y0, x1, y1, svg]: рамка — для маски по напольному декору игрока
      (его предмет задел мелочь — мелочь прячется). Стоят между углами (там кадки 3-й отделки) и не у окна: низкие, коты и декор их не закрывают целиком. */
  props(r){ const st = this.st.bind(this), O = THEME.outline, A = Art, by = 132, P = (cx, w, h, svg) => [cx - (w / 2 + 4) * 1.25, by - (6 + h) * 1.25, cx + (w / 2 + 4) * 1.25, 140, `<g transform="matrix(1.25 0 0 1.25 ${-cx * .25} ${-by * .25})">${svg}</g>`];
    const plant = cx => A.contact(cx + 2, by + 1, 13, 3.4) + `<path d="M${cx - 9} ${by - 14} h18 l-2.5 14 h-13 z" fill="#E8D7C4" ${st(2.2)}/>` + A.side(cx - 9, by - 14, 18, 14, 2, .6) +
        `<path d="M${cx} ${by - 14} q-10 -10 -9 -24 q7 9 9 24 q2 -18 9 -26 q2 14 -9 26 q8 -8 15 -10 q-3 9 -15 10" fill="#3FA885" ${st(1.8)}/><path d="M${cx - 2} ${by - 28} q1 6 2 13" stroke="#8FD3A0" stroke-width="1.4" fill="none"/>`;
    const basket = (cx, inner) => A.contact(cx + 2, by + 1, 16, 3.6) + `<path d="M${cx - 14} ${by - 13} h28 l-3 13 h-22 z" fill="#C99A5E" ${st(2.2)}/><path d="M${cx - 13} ${by - 8} h26 M${cx - 12} ${by - 3.5} h24" stroke="#A27440" stroke-width="1.4"/>` + inner +
        `<rect x="${cx - 15}" y="${by - 15}" width="30" height="4" rx="2" fill="#D9AE72" ${st(1.8)}/>`;
    const yarn = (x, y, c) => `<circle cx="${x}" cy="${y}" r="6" fill="${c}" ${st(1.8)}/><path d="M${x - 4} ${y - 2} q4 3 8 0 M${x - 4.5} ${y + 2} q4.5 3 9 0" stroke="${A.dark(c, .3)}" stroke-width="1.2" fill="none"/>`;
    const books = (cx, cs) => A.contact(cx + 2, by + 1, 16, 3.4) + cs.map((c, i) => { const w = 26 - i * 3, x = cx - w / 2 + (i % 2 ? 2 : -1), y = by - 6 * (i + 1); return `<rect x="${x}" y="${y}" width="${w}" height="6" rx="1.5" fill="${c}" ${st(1.6)}/><path d="M${x + w - 4} ${y + 1.5} v3" stroke="#FFF8E6" stroke-width="1.6"/>`; }).join('');
    const bowls = cx => A.contact(cx, by + 1, 22, 3.4) + `<rect x="${cx - 22}" y="${by - 5}" width="44" height="7" rx="3.5" fill="#F2A3B5" ${st(1.8)}/>` +
        [[-10, '#8FC9E8', '#CFEAF7'], [10, '#F5C04A', '#C98A4B']].map(([dx, c, f]) => `<path d="M${cx + dx - 8} ${by - 9} h16 l-2.5 7 h-11 z" fill="${c}" ${st(1.8)}/><ellipse cx="${cx + dx}" cy="${by - 9}" rx="7" ry="2" fill="${f}" ${st(1.2)}/>`).join('') + `<path d="M${cx - 3} ${by - 7} l1.5 -2 l1.5 2" stroke="${O}" stroke-width="1" fill="none" opacity=".5"/>`;
    const ball = (cx, c) => A.contact(cx + 2, by + 1, 10, 3) + `<circle cx="${cx}" cy="${by - 8}" r="8.5" fill="${c}" ${st(2)}/><path d="M${cx - 8} ${by - 10} q8 5 16 0" stroke="#FFFFFF" stroke-width="2.4" fill="none"/><path d="M${cx - 4} ${by - 13} q2 -2 5 -2" stroke="#FFF" stroke-width="1.6" fill="none" opacity=".7"/>`;
    const mouse = cx => A.contact(cx, by + 1, 11, 2.6) + `<path d="M${cx - 9} ${by} q1 -9 9 -9 q7 0 9 9 z" fill="#B9B4C8" ${st(1.8)}/><circle cx="${cx + 5}" cy="${by - 8}" r="2.8" fill="#F2A3B5" ${st(1.3)}/><circle cx="${cx + 7}" cy="${by - 3}" r="1" fill="${O}"/><path d="M${cx - 9} ${by - 1} q-8 2 -10 -5 q-1 -4 3 -5" stroke="#E86A86" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    const cushion = cx => A.contact(cx, by + 2, 22, 4) + `<ellipse cx="${cx}" cy="${by - 5}" rx="21" ry="8" fill="#E86A86" ${st(2.2)}/><ellipse cx="${cx}" cy="${by - 6}" rx="13" ry="4.4" fill="#FFE1E8" ${st(1.4)}/>` + A.rim(`M${cx - 15} ${by - 9} q8 -4 18 -4`, 1.8, .6);
    const slippers = cx => A.contact(cx, by + 1, 16, 3) + [[-7, -1], [7, 1]].map(([dx]) => `<path d="M${cx + dx - 5} ${by} q-1 -9 5 -10 q6 1 5 10 z" fill="#E86A86" ${st(1.8)}/><circle cx="${cx + dx}" cy="${by - 9}" r="2.6" fill="#FFFFFF" ${st(1.2)}/>`).join('');
    const jug = cx => A.contact(cx + 1, by + 1, 9, 2.6) + `<path d="M${cx - 6} ${by} v-12 q0 -4 3 -6 h6 q3 2 3 6 v12 z" fill="#FFFFFF" ${st(2)}/><path d="M${cx + 6} ${by - 12} q6 0 5 5 q-1 3 -5 3" fill="none" ${st(1.8)}/><path d="M${cx - 6} ${by - 7} h12" stroke="#8FC9E8" stroke-width="2.2"/><path d="M${cx - 3} ${by - 16} q3 -2 6 0" stroke="${O}" stroke-width="1.2" fill="none"/>`;
    const can = cx => A.contact(cx + 2, by + 1, 12, 3) + `<path d="M${cx - 8} ${by} v-13 h14 v13 z" fill="#8FC9E8" ${st(2)}/><path d="M${cx + 6} ${by - 10} l9 -7" ${st(2.4)}/><path d="M${cx - 6} ${by - 15} q6 -8 12 0" fill="none" ${st(1.6)}/>` + A.side(cx - 8, by - 13, 14, 13, 1, .6);
    const sprout = cx => A.contact(cx + 2, by + 1, 10, 3) + `<path d="M${cx - 7} ${by - 10} h14 l-2 10 h-10 z" fill="#C9693F" ${st(2)}/><path d="M${cx} ${by - 10} v-7" stroke="#2E8A6C" stroke-width="1.8"/><path d="M${cx} ${by - 16} q-7 -4 -9 1 q5 3 9 -1 z M${cx} ${by - 17} q6 -6 9 -1 q-4 4 -9 1 z" fill="#7FCB8F" ${st(1.4)}/>`;
    const globe = cx => A.contact(cx + 2, by + 1, 12, 3) + `<path d="M${cx - 8} ${by} h16 M${cx} ${by} v-7" ${st(2.2)}/><circle cx="${cx}" cy="${by - 17}" r="10" fill="#8FC9E8" ${st(2)}/><path d="M${cx - 6} ${by - 22} q4 -2 6 2 q-1 4 -5 3 z M${cx + 2} ${by - 14} q5 -2 6 2 q-3 4 -6 1 z" fill="#7FCB8F" ${st(1.2)}/><path d="M${cx - 11} ${by - 9} a12 12 0 0 0 14 -18" fill="none" stroke="#C9A24A" stroke-width="2.2"/>`;
    const towels = cx => basket(cx, [['#F2A3B5', -7], ['#8FC9E8', 0], ['#BFE3A8', 7]].map(([c, dx]) => `<ellipse cx="${cx + dx}" cy="${by - 17}" rx="5" ry="4.6" fill="${c}" ${st(1.6)}/><circle cx="${cx + dx}" cy="${by - 17}" r="1.8" fill="none" stroke="${A.dark(c, .25)}" stroke-width="1"/>`).join(''));
    const duck = cx => A.contact(cx, by + 1, 9, 2.4) + `<path d="M${cx - 8} ${by - 2} q0 -8 8 -7 q1 -7 6 -6 q4 1 3 5 l4 1 l-4 1 q4 3 0 6 z" fill="#F5C04A" ${st(1.8)}/><circle cx="${cx + 5}" cy="${by - 12}" r=".9" fill="${O}"/>`;
    const toolbox = cx => A.contact(cx + 2, by + 1, 16, 3.4) + `<rect x="${cx - 14}" y="${by - 12}" width="28" height="12" rx="2" fill="#E2453C" ${st(2.2)}/><path d="M${cx - 5} ${by - 12} v-4 h10 v4" fill="none" ${st(2)}/><path d="M${cx - 14} ${by - 7} h28" stroke="${O}" stroke-width="1.4" opacity=".6"/>` + A.side(cx - 14, by - 12, 28, 12, 2, .6);
    const maps = cx => basket(cx, `<path d="M${cx - 8} ${by - 14} l-3 -14 M${cx} ${by - 14} l1 -17 M${cx + 7} ${by - 14} l4 -13" stroke="${O}" stroke-width="6" stroke-linecap="round"/><path d="M${cx - 8} ${by - 14} l-3 -14 M${cx} ${by - 14} l1 -17 M${cx + 7} ${by - 14} l4 -13" stroke="#FFF1C9" stroke-width="4" stroke-linecap="round"/>`);
    const R = { living: [P(78, 18, 30, plant(78)).concat('plant'), P(286, 30, 20, basket(286, yarn(281, by - 17, '#E86A86') + yarn(291, by - 15, '#8FC9E8') + `<path d="M296 ${by - 12} q8 4 6 12" stroke="#8FC9E8" stroke-width="1.4" fill="none"/>`))],
      bedroom: [P(84, 44, 14, cushion(84)), P(282, 26, 12, slippers(282))], kitchen: [P(80, 46, 12, bowls(80)), P(206, 18, 20, jug(206))],
      attic: [P(132, 28, 20, books(132, ['#8A5A2E', '#5B4BC4', '#C9693F'])), P(234, 30, 22, basket(234, yarn(234, by - 17, '#BFE3A8')))],
      playroom: [P(82, 20, 18, ball(82, '#E86A86')), P(282, 34, 12, mouse(286))], garden: [P(82, 34, 20, can(80)), P(282, 18, 20, sprout(282))],
      study: [P(150, 28, 20, books(150, ['#3FA885', '#E86A86', '#F5C04A'])), P(232, 22, 30, globe(232))], spa: [P(78, 22, 14, duck(78)), P(284, 30, 24, towels(284))],
      workshop: [P(80, 30, 16, toolbox(80)), P(282, 30, 22, basket(282, yarn(276, by - 17, '#F5C04A') + yarn(287, by - 16, '#E86A86')))], observatory: [P(78, 30, 34, maps(78)), P(232, 28, 20, books(232, ['#5B4BC4', '#3A2E5A', '#8FC9E8']))] };
    return R[r] || []; },
  /** Полировка B: какие мелочи на полу спрятать — их задел напольный декор игрока. */
  propMask(r, items){ const P = this.props(r); let m = 0; for (const p of items || []){ const b = Decor.box(p.i, p.x, p.y);
      P.forEach((q, k) => { if (b.x0 < q[2] && q[0] < b.x1 && b.y0 < q[3] && q[1] < b.y1) m |= 1 << k; }); } return m; },
  /** Полировка B: сезон для вида из окна (зима — со снегом, если зимнее убранство включено). */
  sea(){ const s = typeof Season !== 'undefined' ? Season.id() : 'summer'; return s === 'winter' ? (typeof Holiday !== 'undefined' && Holiday.look() ? 'winter' : 'summer') : s; },
  /** Какие куски стены спрятать: битовая маска по настенным предметам комнаты (кусок прячется, если предмет его задевает). */
  mask(r, items, fl = 0){ const P = this.details(r, 'day', fl); let m = 0; for (const p of items || []){ const b = Decor.box(p.i, p.x, p.y);
      P.forEach((q, k) => { if (q[2] > q[0] && b.x0 < q[2] && q[0] < b.x1 && b.y0 < q[3] && q[1] < b.y1) m |= 1 << k; }); } return m; },
  build(r, phase, m = 0, fl = 0, dark = 0, mf = 0){ const R = ROOMS[r], st = ROOM_STYLE[r] || ROOM_STYLE.living, O = THEME.outline, W = ROOM_WIN[r], s3 = this.st.bind(this), P = Art.PHASE[phase] || Art.PHASE.day, night = phase === 'night';
    let wall = r === 'garden' ? '' : `<rect width="360" height="104" fill="${R.wall}"/>`;
    if (st.pattern) wall += `<rect width="360" height="104" fill="url(#${st.pattern})"/>`;
    if (st.tiles) wall += `<rect y="56" width="360" height="48" fill="${st.tiles}"/><rect y="56" width="360" height="48" fill="url(#aTiles)"/><path d="M0 56 H360" stroke="${Art.dark(st.tiles, .25)}" stroke-width="2.5"/>`;
    if (st.wains) wall += `<rect y="66" width="360" height="38" fill="${st.wains}"/><rect y="66" width="360" height="38" fill="url(#aGrain)"/>` +
      Array.from({ length: 6 }, (_, i) => `<rect x="${8 + i * 60}" y="72" width="44" height="26" rx="3" fill="none" stroke="${Art.dark(st.wains, .25)}" stroke-width="2"/><path d="M${10 + i * 60} 74 h40" stroke="#fff" stroke-opacity=".35" stroke-width="1.4"/>`).join('') +
      `<rect y="62" width="360" height="6" rx="2" fill="${Art.dark(st.wains, .12)}" ${s3(2.2)}/>`;
    if (st.rail) wall += `<rect y="70" width="360" height="5" fill="${st.rail}" ${s3(1.8)}/>`;
    if (r === 'garden'){ // зимний сад: стеклянные стены — небо видно целиком
      wall += this.view(0, 0, 360, 104, phase, 'garden') +
        `<path d="${Array.from({ length: 7 }, (_, i) => `M${i * 60} 0 V104`).join(' ')} M0 52 H360" stroke="#FFFFFF" stroke-width="6" opacity=".92"/><path d="${Array.from({ length: 7 }, (_, i) => `M${i * 60} 0 V104`).join(' ')} M0 52 H360" stroke="${O}" stroke-width="2"/>` +
        `<path d="M10 8 L40 40 M190 6 L226 44" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="${night ? .12 : .35}"/>`; }
    else if (r === 'attic'){ const [wx, wy, ww] = W, cx = wx + ww / 2, cy = wy + ww / 2, rr = ww / 2;
      wall += `<circle cx="${cx}" cy="${cy}" r="${rr + 7}" fill="#FFFDF6" ${s3(3)}/><clipPath id="atticWin"><circle cx="${cx}" cy="${cy}" r="${rr}"/></clipPath><g clip-path="url(#atticWin)">${this.view(wx, wy, ww, ww, phase, 'roofs')}</g>` +
        `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="none" ${s3(4)}/><path d="M${cx} ${wy} V${wy + ww} M${wx} ${cy} H${wx + ww}" stroke="${O}" stroke-width="3"/><path d="M${cx - 18} ${cy - 10} q8 -12 20 -12" stroke="#fff" stroke-width="3" fill="none" opacity=".4"/>`; }
    else if (r === 'observatory'){ const [wx, wy, ww, wh] = W, arch = `M${wx} ${wy + wh} V${wy + 34} A${ww / 2} 34 0 0 1 ${wx + ww} ${wy + 34} V${wy + wh} Z`, lit = night || phase === 'sunset';
      wall += `<path d="M${wx - 8} ${wy + wh + 4} V${wy + 34} A${ww / 2 + 8} 42 0 0 1 ${wx + ww + 8} ${wy + 34} V${wy + wh + 4} Z" fill="#C9C2D6" ${s3(3)}/>` + Art.side(wx - 8, wy - 8, ww + 16, wh + 12, 8, .6) +
        `<clipPath id="obsWin"><path d="${arch}"/></clipPath><g clip-path="url(#obsWin)">${this.view(wx, wy, ww, wh, phase, 'night')}` +
        (lit ? Array.from({ length: 22 }, (_, i) => { const x = wx + 6 + (i * 37 % 108), y = wy + 6 + (i * 23 % 54); return `<circle cx="${x}" cy="${y}" r="${i % 4 ? 1 : 1.7}" fill="#fff" opacity="${night ? .95 : .5}"/>`; }).join('') +
          (night ? `<path d="M${wx + 20} ${wy + 46} L${wx + 34} ${wy + 30} L${wx + 52} ${wy + 36} L${wx + 66} ${wy + 22} M${wx + 52} ${wy + 36} L${wx + 58} ${wy + 54}" stroke="#FFF1C9" stroke-width="1.2" fill="none" opacity=".75"/>` +
            [[20, 46], [34, 30], [52, 36], [66, 22], [58, 54]].map(([x, y]) => `<circle cx="${wx + x}" cy="${wy + y}" r="2.2" fill="#FFF1C9"/>`).join('') + Art.glow(wx + 40, wy + 36, 40, 'Cool', .5) : '') : '') +
        `</g><path d="${arch}" fill="none" ${s3(4)}/><path d="M${wx + ww / 2} ${wy} V${wy + wh} M${wx} ${wy + 50} H${wx + ww} M${wx + ww * .2} ${wy + 12} L${wx + ww / 2} ${wy + 50} L${wx + ww * .8} ${wy + 12}" stroke="${O}" stroke-width="2.6" fill="none"/>` +
        `<rect x="${wx - 12}" y="${wy + wh + 2}" width="${ww + 24}" height="8" rx="3" fill="#C9C2D6" ${s3(2.5)}/>` + Art.top(`M${wx - 12} ${wy + wh + 2} h${ww + 24} v8 h-${ww + 24} z`); }
    else wall += this.win(W[0], W[1], W[2], W[3], phase, st.view, st.curtain || (fl ? this.fcol(r).cur : undefined)) + (fl ? this.tieback(W) : ''); // правки 6: отделка — шторы с подхватами
    wall += this.details(r, phase, fl).filter((q, k) => !(m & (1 << k))).map(q => q[4]).join('');
    if (fl >= 3 && r !== 'garden' && r !== 'attic') wall += this.moulding(); // правки 6: лепнина под потолком
    // глубина: тень под потолком, затемнённые углы, карниз
    wall += `<rect width="360" height="104" fill="url(#aWall)"/><rect width="26" height="113" fill="url(#aCorner)"/><rect x="334" width="26" height="113" fill="url(#aCorner)" transform="matrix(-1 0 0 1 694 0)"/>`;
    if (r !== 'garden' && r !== 'attic') wall += `<rect width="360" height="5" fill="#FFFDF6" ${s3(2)}/><rect y="5" width="360" height="6" fill="url(#aAO)"/>`;
    // свет из окна: луч на стене и пятно на полу
    let sun = ''; if (W){ const [wx, wy, ww, wh] = W, b = wy + wh, sh = 46, fy = 200, k = night ? (dark ? .95 : .55) : 1;
      sun = `<path d="M${wx} ${b} H${wx + ww} L${wx + ww + sh + 40} ${fy} H${wx + sh} Z" fill="url(#aBeam)" opacity="${(P.sunO * .5 * k).toFixed(2)}"/>` +
        `<path d="M${wx + sh * .6} ${fy - 50} H${wx + ww + sh} L${wx + ww + sh + 36} ${fy + 12} H${wx + sh + 14} Z" fill="${P.sun}" opacity="${(P.sunO * (dark ? .8 : .45)).toFixed(2)}"/>`;
      // игра 3.2: свет выключен — из окна льётся лунный свет (холодный ореол у окна и пятно на полу)
      if (dark) sun += Art.glow(wx + ww / 2, wy + wh / 2, Math.max(ww, wh) * .9, 'Cool', night ? .55 : .35) + Art.glow(wx + ww / 2 + sh + 10, fy - 20, 52, 'Cool', night ? .35 : .2); }
    const board = `<rect y="104" width="360" height="9" fill="${st.board}" ${s3()}/><path d="M2 106.5 H358" stroke="#fff" stroke-width="1.6" opacity=".4"/>`;
    const pend0 = fl >= 3 ? (st.lamps || []).find(l => l[2] === 'pendant') : null; // правки 6: на 3-м уровне отделки эту лампу заменяет люстра
    const lamps = (st.lamps || []).filter(l => l !== pend0).map(([x, y, k]) => this.lamp(x, y, k, phase, !!dark)).join('');
    // полировка B: мягкая тень вдоль плинтуса (пол уходит под стену) и мелочи у стены
    const props = `<rect y="113" width="360" height="12" fill="url(#aAO)" pointer-events="none"/>` + this.props(r).filter((q, k) => !(mf & (1 << k)) && !(fl >= 3 && q[5] === 'plant')).map(q => q[4]).join(''); /* на 3-й отделке в углах кадки — свой цветок не дублируем */
    return wall + board + this.floor(r, st) + (fl ? this.finishFloor(r, phase, fl, dark) : '') + props + sun + lamps + (fl >= 2 ? this.finishTop(r, phase, fl, dark) : '') +
      `<rect y="113" width="22" height="157" fill="url(#aCorner)"/><rect x="338" y="113" width="22" height="157" fill="url(#aCorner)" transform="matrix(-1 0 0 1 698 0)"/>`; },
  /* ===== Правки 6: отделка комнат — общие куски, цвета из палитры комнаты. 1 «Уют»: шторы с подхватами, коврик, тёплый свет;
     2 «Тепло»: рамки и полочка на свободной стене, гирлянда-огоньки на карнизе; 3 «Красота»: лепнина, люстра, растения в кадках, блестящий пол. ===== */
  fcol(r){ const R = ROOMS[r], st = ROOM_STYLE[r] || {}, c = st.curtain || Art.mix(R.wall, '#E86A86', .45); return { cur: c, rug: Art.mix(c, '#FFFFFF', .12), rug2: Art.mix(st.board || '#C98A4B', '#FFFFFF', .3), wood: st.board || '#C98A4B' }; },
  tieback(W){ const [x, y, w, h] = W, yy = y + h * .58, st = this.st(1.6); return `<rect x="${x - 20}" y="${yy}" width="13" height="5" rx="2.5" fill="#F5C04A" ${st}/><rect x="${x + w + 7}" y="${yy}" width="13" height="5" rx="2.5" fill="#F5C04A" ${st}/>` +
    `<path d="M${x - 14} ${yy + 5} v6 M${x + w + 14} ${yy + 5} v6" stroke="#F5C04A" stroke-width="2.4" stroke-linecap="round"/><circle cx="${x - 14}" cy="${yy + 12}" r="2.2" fill="#F5C04A" ${st}/><circle cx="${x + w + 14}" cy="${yy + 12}" r="2.2" fill="#F5C04A" ${st}/>`; },
  /** Рамки и полочка — на свободных местах стены (мимо окна, ламп и своих деталей комнаты). */
  finishWall(r, phase, P){ if (r === 'garden' || r === 'attic') return []; const W = ROOM_WIN[r], st = ROOM_STYLE[r] || {}, s3 = this.st.bind(this), A = Art, C = this.fcol(r), out = [];
    const busy = P.filter(q => q[2] > q[0]).map(q => q.slice(0, 4)); if (W) busy.push([W[0] - 22, W[1] - 14, W[0] + W[2] + 22, W[1] + W[3] + 12]);
    for (const [lx, ly] of st.lamps || []) busy.push([lx - 12, 0, lx + 12, ly + 22]);
    const yMax = 100; // стены у комнат плотные: рамки можно вешать и на панели/плитку ниже середины
    const free = (x0, y0, x1, y1) => x0 >= 6 && x1 <= 354 && y0 >= 12 && y1 <= yMax && !busy.some(b => x0 < b[2] + 3 && b[0] - 3 < x1 && y0 < b[3] + 3 && b[1] - 3 < y1);
    const place = (w, h, mk) => { for (let y = 14; y + h <= yMax; y += 4) for (let i = 0; i < 120; i++){ const x = Math.round(180 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 3 - w / 2);
        if (free(x, y, x + w, y + h)){ busy.push([x, y, x + w, y + h]); out.push([x, y, x + w, y + h, mk(x, y)]); return true; } } return false; };
    const frame = (x, y, w, h, inner) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${C.wood}" ${s3(2.4)}/><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="1.5" fill="#FFF8E6"/>${inner}<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="1.5" fill="none" ${s3(1.4)}/>` +
      A.side(x, y, w, h, 3, .45) + A.rim(`M${x + 3} ${y + 2.5} h${w - 6}`, 1.4, .5) + A.contact(x + w / 2, y + h + 4, w / 2, 2.6, .4);
    const pic = (x, y) => frame(x, y, 28, 24, `<path d="M${x + 4} ${y + 16} q6 -6 10 -2 q5 -5 10 0 v4 h-20 z" fill="#BFE3A8"/><path d="M${x + 10} ${y + 18} q-1 -5 2.5 -6.5 l1 -3 l1.6 2.4 l1.6 -2.4 l1 3 q3.5 1.5 2.5 6.5 z" fill="${C.cur}" stroke="${THEME.outline}" stroke-width="1.1"/><circle cx="${x + 21}" cy="${y + 9}" r="2.4" fill="#F5C04A"/>`);
    const heart = (x, y) => frame(x, y, 22, 22, `<path d="M${x + 11} ${y + 16.5} C${x + 5} ${y + 12.5} ${x + 6.5} ${y + 6.5} ${x + 11} ${y + 9.5} C${x + 15.5} ${y + 6.5} ${x + 17} ${y + 12.5} ${x + 11} ${y + 16.5} Z" fill="#E86A86" stroke="${THEME.outline}" stroke-width="1.1"/>`);
    const shelf = (x, y) => { const sy = y + 15; return `<rect x="${x}" y="${sy}" width="44" height="5" rx="2" fill="${C.wood}" ${s3(2)}/>` + A.top(`M${x} ${sy} h44 v5 h-44 z`) + A.contact(x + 22, sy + 7, 22, 2.4, .45) +
      `<path d="M${x + 4} ${sy} l1.6 -7 h8 l1.6 7 z" fill="#C9693F" ${s3(1.6)}/><path d="M${x + 9.5} ${sy - 7} q-5 -5 -2.5 -9 M${x + 9.5} ${sy - 7} q4 -4 2.5 -8 M${x + 9.5} ${sy - 7} v-7" stroke="#3FA885" stroke-width="2.2" fill="none" stroke-linecap="round"/>` +
      ['#8FC9E8', '#F5C04A', '#E86A86'].map((c, i) => `<rect x="${x + 22 + i * 5.5}" y="${sy - 11 + (i % 2) * 2}" width="5" height="${11 - (i % 2) * 2}" rx="1.2" fill="${c}" ${s3(1.2)}/>`).join('') + `<circle cx="${x + 39}" cy="${sy - 3.5}" r="3.2" fill="#FFFDF6" ${s3(1.4)}/>`; };
    if (!place(28, 24, pic)) place(22, 22, heart); place(44, 20, shelf); place(22, 22, heart);
    return out; },
  /** Коврик (1+), блестящий пол и растения в кадках (3). Лежат на полу — под котами и декором. */
  finishFloor(r, phase, fl, dark = 0){ const C = this.fcol(r), s3 = this.st.bind(this), A = Art, night = phase === 'night'; let s = '';
    const cx = 180, cy = 214, rx = 96, ry = 26;
    s += A.contact(cx, cy + 4, rx + 4, ry * .45, .35) + `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${C.rug}" ${s3(2.6)}/><ellipse cx="${cx}" cy="${cy}" rx="${rx - 10}" ry="${ry - 6}" fill="none" stroke="${C.rug2}" stroke-width="4"/>` +
      `<ellipse cx="${cx}" cy="${cy}" rx="${rx - 24}" ry="${ry - 12}" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="5 5" opacity=".6"/><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#aCarpet)" opacity=".5"/>` +
      Array.from({ length: 13 }, (_, i) => { const a = Math.PI * (.08 + .84 * i / 12), x = cx - Math.cos(a) * rx, y = cy + Math.sin(a) * ry; return `<path d="M${x.toFixed(1)} ${y.toFixed(1)} l${(-Math.cos(a) * 4).toFixed(1)} ${(Math.sin(a) * 5).toFixed(1)}" stroke="${C.rug2}" stroke-width="1.8" stroke-linecap="round"/>`; }).join('');
    if (!dark) s += A.glow(cx, 150, 130, 'Warm', night ? .24 : .18); // тёплый свет (игра 3.2: мягче; при выключенном свете его нет)
    if (fl >= 3){ s += `<path d="M58 113 H112 L64 270 H6 Z" fill="#FFFFFF" opacity=".09"/><path d="M128 113 H146 L110 270 H86 Z" fill="#FFFFFF" opacity=".07"/>`; // блестящий пол
      for (const [px, flip] of [[28, 1], [332, -1]]){ const py = 140; s += A.contact(px, py + 2, 16, 4, .7) + `<path d="M${px - 11} ${py - 18} h22 l-3 18 h-16 z" fill="#C9693F" ${s3(2.4)}/><rect x="${px - 13}" y="${py - 22}" width="26" height="6" rx="2.5" fill="#D9824F" ${s3(2.2)}/>` +
          A.side(px - 11, py - 18, 22, 18, 2, .6) + [[-8, -52, -1], [0, -62, 0], [8, -50, 1], [-12, -38, -1], [12, -36, 1]].map(([dx, dy, d]) => `<path d="M${px} ${py - 22} Q${px + dx * .4} ${py - 22 + dy * .5} ${px + dx * flip} ${py + dy}" stroke="#2E8A6C" stroke-width="2" fill="none"/>` +
            `<path d="M${px + dx * flip} ${py + dy} q${(6 * d * flip) || 4} 6 ${(2 * d * flip) || 0} 14 q${(-7 * d * flip) || -4} -4 ${(-2 * d * flip) || 0} -14 z" fill="${d ? '#3FA885' : '#5DBB8A'}" ${s3(1.6)}/>`).join(''); } }
    return s; },
  /** Гирлянда-огоньки на карнизе (2+) и люстра (3). Вечером и ночью светятся. */
  finishTop(r, phase, fl, dark = 0){ const W = ROOM_WIN[r], st = ROOM_STYLE[r] || {}, s3 = this.st.bind(this), O = THEME.outline, A = Art, on = phase === 'night' || phase === 'sunset', lit = on && !dark, k = phase === 'night' ? 1 : .6; let s = '';
    const span = W && r !== 'attic' && r !== 'observatory' && r !== 'garden' ? [W[0] - 24, W[1] - 22, W[0] + W[2] + 24] : [24, 12, 336], [x1, y1, x2] = span, n = Math.max(5, Math.round((x2 - x1) / 18));
    s += `<path d="M${x1} ${y1} Q${(x1 + x2) / 2} ${y1 + 16} ${x2} ${y1}" fill="none" stroke="${O}" stroke-width="1.4"/>`;
    for (let i = 1; i < n; i++){ const t = i / n, x = x1 + (x2 - x1) * t, y = y1 + 16 * 2 * t * (1 - t) + 3, c = ['#E86A86', '#F5C04A', '#8FC9E8', '#BFE3A8'][i % 4];
      s += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="2.2" ry="3" fill="${on ? '#FFE59A' : c}" stroke="${O}" stroke-width="1"/>` + (on ? A.glow(x, y, 9, 'Warm', .8 * k) : ''); }
    // люстра — вместо обычной подвесной лампы комнаты (на её месте); если лампы нет — там, где нет окна
    if (fl >= 3){ const pend = (st.lamps || []).find(l => l[2] === 'pendant'), used = (st.lamps || []).map(l => l[0]), wx = W ? [W[0] - 24, W[0] + W[2] + 24] : [0, 0];
      const cx = pend ? pend[0] : [180, 130, 230, 90, 270, 60, 300].find(x => used.every(u => Math.abs(u - x) > 46) && (x < wx[0] || x > wx[1])) || 180, cy = pend ? Math.max(26, pend[1] + 10) : 30;
      s += `<ellipse cx="${cx}" cy="5" rx="12" ry="3.4" fill="#FFFDF6" ${s3(1.6)}/><path d="M${cx} 5 V${cy - 6}" stroke="${O}" stroke-width="2"/>` +
        `<path d="M${cx - 22} ${cy + 2} Q${cx} ${cy + 16} ${cx + 22} ${cy + 2}" fill="none" stroke="${O}" stroke-width="4.6" stroke-linecap="round"/><path d="M${cx - 22} ${cy + 2} Q${cx} ${cy + 16} ${cx + 22} ${cy + 2}" fill="none" stroke="#F5C04A" stroke-width="2.4" stroke-linecap="round"/>` +
        `<ellipse cx="${cx}" cy="${cy}" rx="7" ry="9" fill="#F5C04A" ${s3(2)}/>` + A.rim(`M${cx - 3} ${cy - 5} q-1 4 0 8`, 1.4, .7) +
        [-22, -11, 0, 11, 22].map((dx, i) => { const by = cy + 2 + 14 * (1 - (dx / 22) ** 2) * .5 - (i === 2 ? 14 : 0); return `<rect x="${cx + dx - 2.5}" y="${by - 7}" width="5" height="7" rx="1.5" fill="#FFFDF6" ${s3(1.2)}/><path d="M${cx + dx} ${by - 7} q-2 -3 0 -6 q2 3 0 6" fill="${lit ? '#FFD36B' : '#FFE9A8'}" stroke="${O}" stroke-width=".9"/>`; }).join('') +
        `<path d="M${cx - 6} ${cy + 9} l-3 8 M${cx + 6} ${cy + 9} l3 8 M${cx} ${cy + 9} v10" stroke="#C9E4F5" stroke-width="2" stroke-linecap="round"/><circle cx="${cx}" cy="${cy + 20}" r="2.2" fill="#C9E4F5" ${s3(1)}/>`;
      // игра 3.2: люстра светит мягче (ореол меньше и прозрачнее); выключена — не светит
      if (lit) s += A.glow(cx, cy, 72, 'Warm', .6 * k) + A.glow(cx, cy, 24, 'Warm', .9 * k) + A.glow(cx, 200, 64, 'Warm', .22 * k); }
    return s; },
  moulding(){ const s3 = this.st.bind(this); let d = ''; for (let x = 4; x < 360; x += 9) d += `M${x} 13 h5 v4 h-5 z `;
    return `<rect y="4" width="360" height="9" fill="#FFFDF6" ${s3(2)}/><path d="${d}" fill="#FFFDF6" stroke="#2B1F35" stroke-width="1" stroke-opacity=".45"/><path d="M0 7 H360" stroke="#E8DCC6" stroke-width="1.6"/><rect y="17" width="360" height="6" fill="url(#aAO)"/>`; },
};
