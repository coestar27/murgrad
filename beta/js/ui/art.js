const THEME = { outline:'#2B1F35', pink:'#F2A3B5', white:'#FFFFFF', yellow:'#F5C04A', mint:'#3FA885' };

/* ---------- Art: общий набор приёмов графики (дополнение 3, пункт 1) ----------
   Свет, тени и объём для всего мира. Только градиенты и прозрачность, без SVG-фильтров — быстро на телефоне.
   Градиенты лежат один раз в скрытом (но не display:none) SVG в начале <body>: на них ссылаются все картинки.
   Тени тёплые фиолетовые (из контура THEME.outline), а не серые — так они не «пачкают» палитру. */
const Art = {
  O: THEME.outline,
  /** Смешать два цвета #RRGGBB: t = 0 → a, t = 1 → b. */
  mix(a, b, t){ const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); },
  light(c, t = .35){ return this.mix(c, '#FFFFFF', t); },
  dark(c, t = .2){ return this.mix(c, '#5A3F6E', t); },
  /** Свет по времени суток: цвет солнечного пятна, его сила, цвет и сила общего затемнения. */
  PHASE: { morning:{ sun:'#FFD9A0', sunO:.55, tint:'#FFB870', tintO:.06 }, day:{ sun:'#FFF4D2', sunO:.6, tint:'#FFFFFF', tintO:0 },
    sunset:{ sun:'#FFA56B', sunO:.6, tint:'#E8704A', tintO:.12 }, night:{ sun:'#B9CCFF', sunO:.3, tint:'#221D4A', tintO:.36 } },
  defs(){ const s = (o, c, a) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`, D = '#2B1F35', W = '#FFFFFF';
    return `<svg id="artDefs" width="0" height="0" style="position:absolute;left:0;top:0" aria-hidden="true"><defs>
<radialGradient id="aShadow">${s(0, D, .34)}${s(.55, D, .17)}${s(1, D, 0)}</radialGradient>
<radialGradient id="aGlowWarm">${s(0, '#FFEFB8', .95)}${s(.35, '#FFD36B', .45)}${s(1, '#FFC24A', 0)}</radialGradient>
<radialGradient id="aGlowCool">${s(0, '#E6EEFF', .8)}${s(.4, '#B9CCFF', .3)}${s(1, '#B9CCFF', 0)}</radialGradient>
<radialGradient id="aSoft">${s(0, W, 1)}${s(1, W, 0)}</radialGradient>
<radialGradient id="aVignette" cx=".5" cy=".45" r=".75">${s(.55, D, 0)}${s(1, D, .35)}</radialGradient>
<linearGradient id="aSide" x1="0" y1="0" x2="1" y2="0">${s(0, W, .26)}${s(.28, W, 0)}${s(.68, D, 0)}${s(1, D, .2)}</linearGradient>
<linearGradient id="aTop" x1="0" y1="0" x2="0" y2="1">${s(0, W, .38)}${s(.45, W, 0)}${s(.8, D, 0)}${s(1, D, .18)}</linearGradient>
<linearGradient id="aAO" x1="0" y1="0" x2="0" y2="1">${s(0, D, .26)}${s(1, D, 0)}</linearGradient>
<linearGradient id="aAOup" x1="0" y1="1" x2="0" y2="0">${s(0, D, .2)}${s(1, D, 0)}</linearGradient>
<linearGradient id="aWall" x1="0" y1="0" x2="0" y2="1">${s(0, D, .16)}${s(.22, D, 0)}${s(.75, W, 0)}${s(.92, D, .04)}${s(1, D, .12)}</linearGradient>
<linearGradient id="aFloor" x1="0" y1="0" x2="0" y2="1">${s(0, D, .2)}${s(.35, D, .05)}${s(1, W, .1)}</linearGradient>
<linearGradient id="aBeam" x1="0" y1="0" x2="0" y2="1">${s(0, W, .55)}${s(1, W, 0)}</linearGradient>
<linearGradient id="aGlass" x1="0" y1="0" x2="1" y2="1">${s(0, W, .5)}${s(.4, W, .08)}${s(1, W, 0)}</linearGradient>
<linearGradient id="aWater" x1="0" y1="0" x2="0" y2="1">${s(0, W, .35)}${s(.25, W, 0)}${s(1, '#1E3F7A', .3)}</linearGradient>
<pattern id="aShingle" width="12" height="8" patternUnits="userSpaceOnUse"><path d="M0 4 Q3 1 6 4 Q9 1 12 4 M-3 8 Q0 5 3 8 Q6 5 9 8 Q12 5 15 8" fill="none" stroke="${D}" stroke-width="1.1" stroke-opacity=".3"/></pattern>
<pattern id="aBrick" width="16" height="8" patternUnits="userSpaceOnUse"><path d="M0 .5 H16 M0 4.5 H16 M4 .5 V4.5 M12 4.5 V8.5" fill="none" stroke="${D}" stroke-width="1" stroke-opacity=".17"/><path d="M1 1.6 H3 M9 5.6 H11" stroke="${W}" stroke-opacity=".35"/></pattern>
<pattern id="aSiding" width="8" height="6" patternUnits="userSpaceOnUse"><path d="M0 5.5 H8" stroke="${D}" stroke-width="1.2" stroke-opacity=".16"/><path d="M0 .8 H8" stroke="${W}" stroke-opacity=".3"/></pattern>
<pattern id="aStone" width="24" height="12" patternUnits="userSpaceOnUse"><path d="M0 .5 H24 M0 6.5 H24 M8 .5 V6.5 M20 6.5 V12.5" fill="none" stroke="${D}" stroke-width="1" stroke-opacity=".13"/><path d="M1 1.8 H6 M10 7.8 H17" stroke="${W}" stroke-opacity=".45"/></pattern>
<pattern id="aPlaster" width="22" height="22" patternUnits="userSpaceOnUse"><circle cx="4" cy="5" r=".9" fill="${D}" fill-opacity=".12"/><circle cx="15" cy="12" r="1.1" fill="${D}" fill-opacity=".1"/><circle cx="9" cy="18" r=".8" fill="${W}" fill-opacity=".5"/><path d="M17 3 q2 1 3 3" stroke="${D}" stroke-opacity=".08" fill="none"/></pattern>
<pattern id="aCobble" width="11" height="9" patternUnits="userSpaceOnUse"><rect x="1" y="1" width="8" height="3.2" rx="1.6" fill="none" stroke="${D}" stroke-opacity=".1"/><rect x="-4.5" y="5.5" width="8" height="3.2" rx="1.6" fill="none" stroke="${D}" stroke-opacity=".1"/><rect x="6.5" y="5.5" width="8" height="3.2" rx="1.6" fill="none" stroke="${D}" stroke-opacity=".1"/></pattern>
<linearGradient id="aCorner" x1="0" y1="0" x2="1" y2="0">${s(0, D, .22)}${s(1, D, 0)}</linearGradient>
<pattern id="aDots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="4.5" cy="4.5" r="1.6" fill="${W}" fill-opacity=".55"/><circle cx="13.5" cy="13.5" r="1.6" fill="${D}" fill-opacity=".07"/></pattern>
<pattern id="aStarsP" width="26" height="24" patternUnits="userSpaceOnUse"><path d="M6 4 l1.1 2.4 2.5 .3 -1.9 1.7 .6 2.5 -2.3 -1.3 -2.3 1.3 .6 -2.5 -1.9 -1.7 2.5 -.3 z" fill="${W}" fill-opacity=".6"/><circle cx="19" cy="16" r="1.3" fill="${W}" fill-opacity=".55"/><circle cx="20" cy="5" r=".8" fill="${D}" fill-opacity=".08"/></pattern>
<pattern id="aBoards" width="22" height="104" patternUnits="userSpaceOnUse"><path d="M.5 0 V104" stroke="${D}" stroke-opacity=".16"/><path d="M2 0 V104" stroke="${W}" stroke-opacity=".3"/><circle cx="11" cy="30" r="1.1" fill="${D}" fill-opacity=".18"/><circle cx="11" cy="80" r="1.1" fill="${D}" fill-opacity=".18"/><path d="M8 55 q3 4 1 9" stroke="${D}" stroke-opacity=".08" fill="none"/></pattern>
<pattern id="aTiles" width="15" height="15" patternUnits="userSpaceOnUse"><path d="M.5 0 V15 M0 .5 H15" stroke="${D}" stroke-opacity=".13"/><path d="M2 2.4 H7" stroke="${W}" stroke-opacity=".6"/></pattern>
<pattern id="aCarpet" width="9" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".7" fill="${W}" fill-opacity=".35"/><circle cx="6.5" cy="5" r=".7" fill="${D}" fill-opacity=".09"/></pattern>
<pattern id="aStripeV" width="24" height="10" patternUnits="userSpaceOnUse"><rect width="12" height="10" fill="${W}" fill-opacity=".28"/><path d="M12.5 0 V10" stroke="${D}" stroke-opacity=".05"/></pattern>
<pattern id="aGrain" width="40" height="12" patternUnits="userSpaceOnUse"><path d="M0 4 q10 -2 20 0 t20 0 M0 9 q10 2 20 0 t20 0" fill="none" stroke="${D}" stroke-opacity=".07"/></pattern>
</defs></svg>`; },
  /** Мягкая контактная тень под предметом или котом: «ставит» его на пол. */
  contact(cx, cy, rx, ry = rx * .3, o = 1){ return `<ellipse cx="${(+cx).toFixed(1)}" cy="${(+cy).toFixed(1)}" rx="${(+rx).toFixed(1)}" ry="${(+ry).toFixed(1)}" fill="url(#aShadow)" opacity="${o}" pointer-events="none"/>`; },
  /** Пятно света: warm — лампа, окно ночью; cool — луна. */
  glow(cx, cy, r, kind = 'Warm', o = 1, cls = '', style = ''){ return `<circle${cls ? ` class="${cls}"` : ''} cx="${(+cx).toFixed(1)}" cy="${(+cy).toFixed(1)}" r="${(+r).toFixed(1)}" fill="url(#aGlow${kind})" opacity="${o}" pointer-events="none"${style ? ` style="${style}"` : ''}/>`; },
  /** Объём фасада или предмета: свет слева, тень справа. */
  side(x, y, w, h, rx = 0, o = 1){ return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="url(#aSide)" opacity="${o}" pointer-events="none"/>`; },
  /** Объём сверху вниз: блик сверху, тень снизу (для крыш и подушек). Можно передать path d. */
  top(d, o = 1){ return `<path d="${d}" fill="url(#aTop)" opacity="${o}" pointer-events="none"/>`; },
  /** Блик-«ободок»: короткая светлая дуга на выпуклой стороне. */
  rim(d, w = 2.4, o = .7){ return `<path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="${w}" stroke-linecap="round" opacity="${o}" pointer-events="none"/>`; },
  /** Город (полировка): живая изгородь вдоль линии (по горизонтали или вертикали). Подстриженная, светлая сверху, с тенью вправо-вниз. */
  hedge(x1, y1, x2, y2, t = 9){ const O = THEME.outline, hz = y1 === y2, x = Math.min(x1, x2) - (hz ? 0 : t / 2), y = Math.min(y1, y2) - (hz ? t / 2 : 0), w = hz ? Math.abs(x2 - x1) : t, h = hz ? t : Math.abs(y2 - y1);
    let bumps = ''; if (hz) for (let k = x + 2; k < x + w - 4; k += 8) bumps += `M${k.toFixed(1)} ${(y + 3).toFixed(1)} q2.5 -2.6 5 0 `; else for (let k = y + 3; k < y + h - 3; k += 8) bumps += `M${(x + 2).toFixed(1)} ${(k + 2).toFixed(1)} q2.3 -2.4 4.6 0 `;
    return `<rect x="${(x + 2.5).toFixed(1)}" y="${(y + 3).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="#2B1F35" opacity=".16" pointer-events="none"/>` +
      `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="4" fill="#3FA885" stroke="${O}" stroke-width="1.8"/>` +
      `<path d="${bumps}" stroke="#8FD3A0" stroke-width="1.8" fill="none" stroke-linecap="round" pointer-events="none"/>`; },
  /** Бордюр из светлого камня вокруг площадки или газона (вместо тёмной рамки). */
  curb(x, y, w, h, rx = 6){ return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="#2B1F35" stroke-opacity=".22" stroke-width="6.5" pointer-events="none"/>` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="#E6DCCB" stroke-width="4" pointer-events="none"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="1.2" stroke-dasharray="10 4" pointer-events="none"/>`; },
  /** Клумба: тёмная земля и цветы трёх цветов. */
  bed(x, y, w, h, seed = 1){ const O = THEME.outline, C = ['#E86A86', '#F5C04A', '#FFFFFF', '#8C7FE0']; let d = ['', '', '', ''], k = 0;
    for (let i = 0; i < Math.max(3, Math.round(w / 9)); i++) for (let j = 0; j < Math.max(1, Math.round(h / 9)); j++){ const cx = x + 5 + i * (w - 10) / Math.max(1, Math.round(w / 9) - 1), cy = y + 4 + j * (h - 8) / Math.max(1, Math.round(h / 9) - 1) + ((i + seed) % 2) * 1.5; d[(i + j + seed) % 4] += `M${cx.toFixed(1)} ${cy.toFixed(1)} h.01 `; k++; }
    return `<rect x="${x + 1.5}" y="${y + 2.5}" width="${w}" height="${h}" rx="${Math.min(w, h) / 2}" fill="#2B1F35" opacity=".14" pointer-events="none"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w, h) / 2}" fill="#8A5A3C" stroke="${O}" stroke-width="1.8"/>` +
      `<path d="M${x + 3} ${y + h / 2} H${x + w - 3}" stroke="#3FA885" stroke-width="${Math.max(4, h - 6)}" stroke-linecap="round" opacity=".9"/>` +
      `<path d="${d.join('')}" stroke="${O}" stroke-width="6.4" stroke-linecap="round"/>` + d.map((p, i) => p ? `<path d="${p}" stroke="${C[i]}" stroke-width="4.4" stroke-linecap="round"/>` : '').join(''); },
  /** Грядки огорода: несколько рядов земли с ростками (капуста, морковь). */
  garden(x, y, rows, w){ const O = THEME.outline; let s = '';
    for (let r = 0; r < rows; r++){ const yy = y + r * 15, veg = r % 3; s += `<rect x="${x + 2}" y="${yy + 3}" width="${w}" height="10" rx="5" fill="#2B1F35" opacity=".14"/><rect x="${x}" y="${yy}" width="${w}" height="10" rx="5" fill="#9A6644" stroke="${O}" stroke-width="1.6"/><path d="M${x + 3} ${yy + 3} H${x + w - 3}" stroke="#B98462" stroke-width="1.4"/>`;
      let d = ''; for (let k = x + 7; k < x + w - 4; k += 11) d += veg === 0 ? `M${k} ${yy + 5} h.01 ` : `M${k} ${yy + 6} l-2 -6 M${k} ${yy + 6} l2 -6 `;
      s += veg === 0 ? `<path d="${d}" stroke="#7FCB8F" stroke-width="7" stroke-linecap="round"/><path d="${d}" stroke="#3FA885" stroke-width="3.5" stroke-linecap="round"/>` : `<path d="${d}" stroke="#3FA885" stroke-width="1.8" stroke-linecap="round"/>` + (veg === 1 ? `<path d="${d.replace(/l-?2 -6 /g, 'l0 2 ')}" stroke="#F08A4B" stroke-width="3" stroke-linecap="round"/>` : ''); }
    return s; },
  /** Затемнение по времени суток поверх сцены (ставить после котов и декора, перед светом ламп). */
  tint(w, h, phase){ const P = this.PHASE[phase] || this.PHASE.day; return P.tintO ? `<rect width="${w}" height="${h}" fill="${P.tint}" opacity="${P.tintO}" pointer-events="none"/>` : ''; },
};
document.body.insertAdjacentHTML('afterbegin', Art.defs());

