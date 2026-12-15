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
};
const RoomArt = {
  _c: new Map(),
  bg(r, phase, items){ const m = this.mask(r, (items || []).filter(p => Decor.kind(p.i) === 'wall')), k = r + '|' + phase + '|' + m; let v = this._c.get(k);
    if (!v){ if (this._c.size > 48) this._c.clear(); v = this.build(r, phase, m); this._c.set(k, v); } return v; },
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
    const far = A.mix('#7FB77E', S[1], night ? .55 : .35), near = A.mix('#5FA36A', S[2], night ? .6 : .2), roof = A.mix('#C9506C', S[1], night ? .6 : .25), wall = A.mix('#F3E6CC', S[1], night ? .6 : .2);
    const b = y + h;
    if (kind === 'hills' || kind === 'garden') v += `<path d="M${x} ${b - h * .3} Q${x + w * .3} ${b - h * .48} ${x + w * .55} ${b - h * .32} T${x + w} ${b - h * .36} V${b} H${x} Z" fill="${far}"/>` +
      `<path d="M${x} ${b - h * .16} Q${x + w * .4} ${b - h * .3} ${x + w} ${b - h * .14} V${b} H${x} Z" fill="${near}"/>` +
      `<path d="M${x + w * .2} ${b - h * .2} q3 -10 6 0 M${x + w * .8} ${b - h * .22} q3 -11 6 0" stroke="${A.dark(near, .3)}" stroke-width="2" fill="none"/>`;
    if (kind === 'town') v += [[.05, .34], [.3, .44], [.55, .3], [.78, .4]].map(([a, t]) => { const X = x + w * a, W = w * .2, T = b - h * t;
        return `<rect x="${X.toFixed(1)}" y="${T.toFixed(1)}" width="${W.toFixed(1)}" height="${(b - T).toFixed(1)}" fill="${wall}"/><path d="M${(X - 2).toFixed(1)} ${T.toFixed(1)} L${(X + W / 2).toFixed(1)} ${(T - 7).toFixed(1)} L${(X + W + 2).toFixed(1)} ${T.toFixed(1)} Z" fill="${roof}"/>` +
          `<rect x="${(X + W * .35).toFixed(1)}" y="${(T + 4).toFixed(1)}" width="${(W * .3).toFixed(1)}" height="5" fill="${night ? '#FFD36B' : A.mix('#8FC9E8', S[1], .3)}"/>`; }).join('');
    if (kind === 'roofs') v += `<path d="M${x} ${b - h * .22} L${x + w * .35} ${b - h * .42} L${x + w * .7} ${b - h * .22} Z" fill="${roof}"/><path d="M${x + w * .5} ${b - h * .16} L${x + w * .8} ${b - h * .34} L${x + w * 1.1} ${b - h * .16} Z" fill="${A.dark(roof, .15)}"/><rect x="${x}" y="${b - h * .2}" width="${w}" height="${h * .2}" fill="${wall}"/>`;
    if (kind === 'night') v += `<path d="M${x} ${b - h * .2} Q${x + w * .5} ${b - h * .36} ${x + w} ${b - h * .22} V${b} H${x} Z" fill="${A.mix('#5B7FB8', S[1], .5)}"/>`;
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
  lamp(x, y, kind, phase){ const st = this.st.bind(this), on = phase === 'night' || phase === 'sunset', k = phase === 'night' ? 1 : .55, O = THEME.outline;
    let s = '';
    if (kind === 'pendant') s = `<path d="M${x} 0 V${y}" stroke="${O}" stroke-width="2"/><path d="M${x - 13} ${y + 13} Q${x} ${y - 4} ${x + 13} ${y + 13} Z" fill="#3FA885" ${st(2.5)}/>` + Art.top(`M${x - 13} ${y + 13} Q${x} ${y - 4} ${x + 13} ${y + 13} Z`) +
      `<ellipse cx="${x}" cy="${y + 14}" rx="5" ry="2.6" fill="${on ? '#FFF1C9' : '#F3E6CC'}" ${st(1.6)}/>`;
    if (kind === 'sconce') s = `<rect x="${x - 3}" y="${y}" width="6" height="12" rx="2" fill="#8A5A2E" ${st(2)}/><path d="M${x - 9} ${y + 2} L${x - 6} ${y - 12} H${x + 6} L${x + 9} ${y + 2} Z" fill="#FFF1C9" ${st(2.2)}/>` + Art.side(x - 9, y - 12, 18, 14, 0, .8);
    if (kind === 'bulb') s = `<path d="M${x} 0 V${y}" stroke="${O}" stroke-width="2"/><rect x="${x - 3}" y="${y - 1}" width="6" height="5" fill="#8C82A3" ${st(1.4)}/><circle cx="${x}" cy="${y + 9}" r="6" fill="${on ? '#FFF1C9' : '#FFFDF6'}" ${st(2)}/>`;
    if (kind === 'star') s = `<path d="M${x} 0 V${y - 6}" stroke="${O}" stroke-width="1.6"/><path d="M${x} ${y - 9} l3.4 6.8 7.5 1 -5.5 5.2 1.4 7.4 -6.8 -3.6 -6.8 3.6 1.4 -7.4 -5.5 -5.2 7.5 -1 z" fill="#F5C04A" ${st(2)}/>`;
    if (kind === 'lantern') s = `<path d="M${x} 0 V${y}" stroke="${O}" stroke-width="1.6"/><rect x="${x - 7}" y="${y}" width="14" height="18" rx="4" fill="${on ? '#FFE59A' : '#FFF8E6'}" ${st(2.2)}/><path d="M${x - 9} ${y} H${x + 9} M${x - 7} ${y + 18} H${x + 7}" ${st(2.6)}/>`;
    if (on) s += Art.glow(x, y + 12, 96, 'Warm', .9 * k) + Art.glow(x, y + 12, 26, 'Warm', k) + Art.glow(x, 190, 80, 'Warm', .32 * k);
    return s; },
  /** Мебель и детали на стенах — у каждой комнаты свои. Возвращает список кусков [x0, y0, x1, y1, svg]: кусок прячется, если на его место повесить свой настенный предмет
      (без рамки — рисуется всегда). */
  details(r, phase){ const B = (x0, y0, x1, y1, s) => [x0, y0, x1, y1, s], st = this.st.bind(this), O = THEME.outline, night = phase === 'night', A = Art;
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
    return []; },
  /** Какие куски стены спрятать: битовая маска по настенным предметам комнаты (кусок прячется, если предмет его задевает). */
  mask(r, items){ const P = this.details(r, 'day'); let m = 0; for (const p of items || []){ const b = Decor.box(p.i, p.x, p.y);
      P.forEach((q, k) => { if (q[2] > q[0] && b.x0 < q[2] && q[0] < b.x1 && b.y0 < q[3] && q[1] < b.y1) m |= 1 << k; }); } return m; },
  build(r, phase, m = 0){ const R = ROOMS[r], st = ROOM_STYLE[r] || ROOM_STYLE.living, O = THEME.outline, W = ROOM_WIN[r], s3 = this.st.bind(this), P = Art.PHASE[phase] || Art.PHASE.day, night = phase === 'night';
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
    else wall += this.win(W[0], W[1], W[2], W[3], phase, st.view, st.curtain);
    wall += this.details(r, phase).filter((q, k) => !(m & (1 << k))).map(q => q[4]).join('');
    // глубина: тень под потолком, затемнённые углы, карниз
    wall += `<rect width="360" height="104" fill="url(#aWall)"/><rect width="26" height="113" fill="url(#aCorner)"/><rect x="334" width="26" height="113" fill="url(#aCorner)" transform="matrix(-1 0 0 1 694 0)"/>`;
    if (r !== 'garden' && r !== 'attic') wall += `<rect width="360" height="5" fill="#FFFDF6" ${s3(2)}/><rect y="5" width="360" height="6" fill="url(#aAO)"/>`;
    // свет из окна: луч на стене и пятно на полу
    let sun = ''; if (W){ const [wx, wy, ww, wh] = W, b = wy + wh, sh = 46, fy = 200, k = night ? .55 : 1;
      sun = `<path d="M${wx} ${b} H${wx + ww} L${wx + ww + sh + 40} ${fy} H${wx + sh} Z" fill="url(#aBeam)" opacity="${(P.sunO * .5 * k).toFixed(2)}"/>` +
        `<path d="M${wx + sh * .6} ${fy - 50} H${wx + ww + sh} L${wx + ww + sh + 36} ${fy + 12} H${wx + sh + 14} Z" fill="${P.sun}" opacity="${(P.sunO * .45).toFixed(2)}"/>`; }
    const board = `<rect y="104" width="360" height="9" fill="${st.board}" ${s3()}/><path d="M2 106.5 H358" stroke="#fff" stroke-width="1.6" opacity=".4"/>`;
    const lamps = (st.lamps || []).map(([x, y, k]) => this.lamp(x, y, k, phase)).join('');
    return wall + board + this.floor(r, st) + sun + lamps + `<rect y="113" width="22" height="157" fill="url(#aCorner)"/><rect x="338" y="113" width="22" height="157" fill="url(#aCorner)" transform="matrix(-1 0 0 1 698 0)"/>`; },
};
