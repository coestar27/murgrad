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
<linearGradient id="aWinLit" x1="0" y1="0" x2="0" y2="1">${s(0, '#FFF4C8', 1)}${s(.5, '#FAD27A', 1)}${s(1, '#E9A048', 1)}</linearGradient>
<linearGradient id="aMoonPath" x1="0" y1="0" x2="0" y2="1">${s(0, '#E6EEFF', .85)}${s(1, '#B9CCFF', .15)}</linearGradient>
<symbol id="aCatWin" viewBox="0 0 20 20"><path d="M5.6 20 C4.8 15.4 6.4 11.8 8 10.6 C6.8 9.7 6.5 7.7 7.1 6.3 L6.6 2.8 L9 4.8 C9.7 4.6 10.4 4.6 11.1 4.8 L13.5 2.8 L13 6.3 C13.6 7.7 13.3 9.7 12.1 10.6 C13.8 11.8 15.3 15.4 14.5 20 Z" fill="#3A2B4A"/><path d="M14 19.3 C17.4 18.9 18.8 16.2 17.1 14.2" stroke="#3A2B4A" stroke-width="1.7" fill="none" stroke-linecap="round"/></symbol>
</defs></svg>`; },
  /** Полировка: эллипсы одной заливки — одним контуром (пятна травы и т. п.: картинка та же, элементов в разы меньше). */
  ellD(cx, cy, rx, ry){ const f = v => (+v).toFixed(1); return `M${f(cx - rx)} ${f(cy)} a${f(rx)} ${f(ry)} 0 1 0 ${f(2 * rx)} 0 a${f(rx)} ${f(ry)} 0 1 0 ${f(-2 * rx)} 0 Z `; },
  /** Полировка: цепочка кошачьих следов от (x0, y0) к (x1, y1) — контур для одного <path>: подушечка и три пальчика, шаг влево-вправо. */
  paws(x0, y0, x1, y1, step = 9){ const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, n = Math.floor(L / step); let d = '';
    for (let i = 0; i <= n; i++){ const side = i % 2 ? 2.2 : -2.2, cx = x0 + ux * i * step - uy * side, cy = y0 + uy * i * step + ux * side, P = (a, b) => [cx + ux * a - uy * b, cy + uy * a + ux * b];
      const [mx, my] = P(0, 0); d += this.ellD(mx, my, 1.7, 1.7); for (const [a, b] of [[2.3, -1.5], [2.9, 0], [2.3, 1.5]]){ const [tx, ty] = P(a, b); d += this.ellD(tx, ty, .75, .75); } }
    return d; },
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
  /** Город (полировка 2): живая изгородь — бугристые кусты из кругов разного оттенка: тень снизу справа, тёмная основа, светлые купола, блики сверху. */
  hedge(x1, y1, x2, y2, t = 9){ const O = THEME.outline, hz = y1 === y2, L = hz ? Math.abs(x2 - x1) : Math.abs(y2 - y1), n = Math.max(2, Math.round(L / 7)), f = v => v.toFixed(1);
    let a = '', b = '', c = '', h = '', sh = '';
    for (let i = 0; i <= n; i++){ const u = i / n, j = ((i * 37 + (x1 | 0) * 7 + (y1 | 0)) % 5) / 5, px = hz ? Math.min(x1, x2) + u * L : x1, py = hz ? y1 : Math.min(y1, y2) + u * L, w = j * 1.6;
      a += `M${f(px)} ${f(py + w * .3)} h.01 `; sh += `M${f(px + 2.5)} ${f(py + 3.2)} h.01 `;
      if (i % 2 === 0) b += `M${f(px + (hz ? 1 : -1))} ${f(py - 1.8 - w * .4)} h.01 `; else c += `M${f(px)} ${f(py - 1.2)} h.01 `;
      if (i % 3 !== 1) h += `M${f(px - 1.5)} ${f(py - 3.4 - w * .3)} h.01 `; }
    const r = t;
    return `<path d="${sh}" stroke="#2B1F35" stroke-opacity=".16" stroke-width="${r + 1}" stroke-linecap="round" pointer-events="none"/>` +
      `<path d="${a}" stroke="${O}" stroke-width="${r + 2.4}" stroke-linecap="round"/><path d="${a}" stroke="#2E8A6C" stroke-width="${r}" stroke-linecap="round"/>` +
      `<path d="${b} ${c}" stroke="#3FA885" stroke-width="${f(r * .66)}" stroke-linecap="round" pointer-events="none"/>` +
      `<path d="${h}" stroke="#8FD3A0" stroke-width="${f(r * .26)}" stroke-linecap="round" opacity=".85" pointer-events="none"/>`; },  /** Бордюр из светлого камня вокруг площадки или газона (вместо тёмной рамки). */
  curb(x, y, w, h, rx = 6){ return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="#2B1F35" stroke-opacity=".22" stroke-width="6.5" pointer-events="none"/>` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="#E6DCCB" stroke-width="4" pointer-events="none"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="#FFFFFF" stroke-opacity=".6" stroke-width="1.2" stroke-dasharray="10 4" pointer-events="none"/>`; },
  /** Клумба (полировка 2): земляная горка неправильной формы с каменным бордюром, кустики цветов разной высоты, листья, контактная тень. Без тёмной обводки по контуру. */
  bed(x, y, w, h, seed = 1){ const C = ['#E86A86', '#F5C04A', '#FFFFFF', '#8C7FE0', '#F08A4B'], f = v => v.toFixed(1), cx = x + w / 2, cy = y + h / 2;
    let R = seed * 9301 + 49297; const rnd = () => (R = (R * 9301 + 49297) % 233280) / 233280;
    let soil = '', st = ''; const N = 10; for (let i = 0; i <= N; i++){ const a = i / N * Math.PI * 2, k = .86 + rnd() * .2, px = cx + Math.cos(a) * w / 2 * k, py = cy + Math.sin(a) * h / 2 * k; soil += (i ? ' L' : 'M') + `${f(px)} ${f(py)}`; if (i < N) st += `M${f(px)} ${f(py)} h.01 `; }
    let lv = '', lv2 = '', fl = ['', '', '', '', ''], stem = ''; const n = Math.max(3, Math.round(w * h / 70));
    for (let i = 0; i < n; i++){ const px = x + 4 + rnd() * (w - 8), py = y + 3 + rnd() * (h - 5), tall = 2 + rnd() * 5, c = (i + seed) % (w > 30 ? 5 : 3);
      lv += `M${f(px - 1.6)} ${f(py)} h.01 M${f(px + 1.8)} ${f(py + .6)} h.01 `; lv2 += `M${f(px)} ${f(py - 1)} h.01 `; stem += `M${f(px)} ${f(py)} V${f(py - tall)} `; fl[c] += `M${f(px)} ${f(py - tall)} h.01 `; }
    if (typeof Holiday !== 'undefined' && (Holiday.look ? Holiday.look() : Holiday.on())) return Art.contact(cx + 2, cy + h * .35, w * .56, h * .32, .8) + `<path d="${soil} Z" fill="#FFFFFF" stroke="#B9C6DC" stroke-width="1.2"/><path d="${st}" stroke="#D9D0C3" stroke-width="3" stroke-linecap="round"/><path d="${lv2}" stroke="#2E8A6C" stroke-width="3" stroke-linecap="round"/>`; // праздник: клумба под снегом, торчат веточки
    return Art.contact(cx + 2, cy + h * .35, w * .56, h * .32, .8) + `<path d="${soil} Z" fill="#8A6244"/><path d="${soil} Z" fill="url(#aTop)" opacity=".35" pointer-events="none"/>` +
      `<path d="${st}" stroke="#7A6E62" stroke-width="5.4" stroke-linecap="round"/><path d="${st}" stroke="#D9D0C3" stroke-width="4" stroke-linecap="round"/>` +
      `<g pointer-events="none"><path d="${lv}" stroke="#2E8A6C" stroke-width="4.4" stroke-linecap="round"/><path d="${lv2}" stroke="#4FB58C" stroke-width="3.6" stroke-linecap="round"/><path d="${stem}" stroke="#2E8A6C" stroke-width="1.1"/>` +
      fl.map((p, i) => p ? `<path d="${p}" stroke="#2B1F35" stroke-width="4.6" stroke-linecap="round" stroke-opacity=".55"/><path d="${p}" stroke="${C[i]}" stroke-width="3.4" stroke-linecap="round"/>` : '').join('') + '</g>'; },
  /** Огород (полировка 2): деревянный бортик, грядки с землёй и растениями (капуста, морковь, ростки); по желанию лейка. */
  garden(x, y, rows, w, can = true){ const O = THEME.outline, H = rows * 15 + 6; let s = Art.contact(x + w / 2 + 3, y + H, w * .55, 5, .8) +
      `<rect x="${x - 4}" y="${y - 4}" width="${w + 8}" height="${H + 2}" rx="2" fill="#B98A5A" stroke="${O}" stroke-width="1.8"/><rect x="${x - 1}" y="${y - 1}" width="${w + 2}" height="${H - 4}" fill="#7E5A3E"/>` +
      `<path d="M${x - 4} ${y - 2} h${w + 8}" stroke="#E3C28F" stroke-width="1.4"/><path d="M${x + w / 3} ${y - 4} v4 M${x + w * 2 / 3} ${y - 4} v4" stroke="${O}" stroke-width="1" opacity=".5"/>`;
    for (let r = 0; r < rows; r++){ const yy = y + 1 + r * 15, veg = r % 3; s += `<path d="M${x + 3} ${yy + 9} H${x + w - 3}" stroke="#9A6E4E" stroke-width="8" stroke-linecap="round"/><path d="M${x + 4} ${yy + 6.5} H${x + w - 4}" stroke="#B48764" stroke-width="2" stroke-linecap="round"/>`;
      let d = ''; for (let k = x + 7; k < x + w - 4; k += 10) d += veg === 0 ? `M${k} ${yy + 7} h.01 ` : `M${k} ${yy + 9} l-2.4 -6 M${k} ${yy + 9} l2.4 -6 M${k} ${yy + 9} v-7 `;
      s += veg === 0 ? `<path d="${d}" stroke="${O}" stroke-width="8.4" stroke-linecap="round"/><path d="${d}" stroke="#7FCB8F" stroke-width="6.6" stroke-linecap="round"/><path d="${d.replace(/h\.01/g, 'h.01')}" stroke="#3FA885" stroke-width="3" stroke-linecap="round"/>`
        : `<path d="${d}" stroke="#3FA885" stroke-width="1.8" stroke-linecap="round"/>` + (veg === 1 ? `<path d="${d.replace(/ l-2\.4 -6 M[\d.]+ [\d.]+ l2\.4 -6 M[\d.]+ [\d.]+ v-7 /g, ' v.01 ')}" stroke="#F08A4B" stroke-width="3.2" stroke-linecap="round"/>` : ''); }
    if (can) s += `<g>${Art.contact(x + w + 12, y + H - 1, 7, 2)}<path d="M${x + w + 6} ${y + H - 2} v-9 h11 v9 z" fill="#8FC9E8" stroke="${O}" stroke-width="1.6"/><path d="M${x + w + 17} ${y + H - 9} l6 -5" stroke="${O}" stroke-width="2.2"/><path d="M${x + w + 8} ${y + H - 11} q4.5 -6 9 0" fill="none" stroke="${O}" stroke-width="1.4"/></g>`;
    return s; },
  /** Игра 2.3: печная труба на скате крыши. x — левый край, w — ширина, yL/yR — где скат проходит у левого и правого края трубы
      (низ трубы идёт ровно по скату, без зазора), top — верх кладки. Кирпичная кладка рядами, шапка с бликом, мягкая тень на крыше
      со стороны от света, оклад у основания. Возвращает { base, live }: live — дым из 2–3 мягких клубков, одна CSS-анимация на трубу. */
  chimney(x, w, yL, yR, top, o = {}){ const O = THEME.outline, f = v => (+v).toFixed(1), c = o.color || '#B65A48', jn = Art.dark(c, .28), lo = Math.max(yL, yR), k = (yR - yL) / w, yb = X => yL + (X - x) * k;
    let s = `<path d="M${f(x - 1)} ${f(yb(x - 1))} L${f(x + w + 10)} ${f(yb(x + w + 10))} L${f(x + w + 6)} ${f(yb(x + w + 6) + 5)} L${f(x - 1)} ${f(yb(x - 1) + 5)} Z" fill="#2B1F35" opacity=".2" pointer-events="none"/>` +
      // тело с контуром — один элемент; тёмный бок и швы держатся внутри контура (отступ в полширины линии), поэтому контур не перекрывается
      `<path d="M${f(x)} ${f(yL)} V${f(top)} H${f(x + w)} V${f(yR)} Z" fill="${c}" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"/>`;
    const e = 1.1, es = e * Math.sqrt(1 + k * k), yi = X => yb(X) - es, xl = x + e, xr = x + w - e;
    s += `<path d="M${f(x + w * .62)} ${f(top + e)} H${f(xr)} V${f(yi(xr))} L${f(x + w * .62)} ${f(yi(x + w * .62))} Z" fill="${Art.dark(c, .14)}"/>`;
    let d = ''; for (let yy = top + 5, r = 0; yy < lo - 1; yy += 5, r++){ // ряды кирпича обрываются по скату
      const xa = k < 0 ? xl : Math.max(xl, x + (yy - yL + es) / (k || 1e-9)), xb = k > 0 ? xr : Math.min(xr, k ? x + (yy - yL + es) / k : xr);
      if (xb - xa < 1.5) continue; d += `M${f(xa)} ${f(yy)} H${f(xb)} `;
      for (let jx = x + (r % 2 ? w * .3 : w * .62); jx < x + w; jx += w * .64) if (jx > xa + .5 && jx < xb - .5 && yy - 5 < yi(jx) - .5) d += `M${f(jx)} ${f(Math.max(top + e, yy - 5))} V${f(Math.min(yy, yi(jx)))} `; }
    s += `<path d="${d}" stroke="${jn}" stroke-width="1" fill="none" pointer-events="none"/>` +
      `<path d="M${f(x - 2)} ${f(yL - k * 2)} L${f(x + w + 2)} ${f(yR + k * 2)}" stroke="${Art.dark(c, .4)}" stroke-width="2.4" stroke-linecap="round"/>` +
      `<rect x="${f(x - 2.5)}" y="${f(top - 4)}" width="${f(w + 5)}" height="5" rx="1.2" fill="${Art.dark(c, .3)}" stroke="${O}" stroke-width="1.8"/><path d="M${f(x - .5)} ${f(top - 2.6)} H${f(x + w + .5)}" stroke="#FFFFFF" stroke-width="1.1" opacity=".45"/>`;
    const cx = x + w / 2, puffs = o.smoke === false ? '' : `<circle cx="${f(cx)}" cy="${f(top - 9)}" r="3.6" fill="#FFFFFF" opacity=".75"/><circle cx="${f(cx + 3.5)}" cy="${f(top - 16)}" r="4.8" fill="#FFFFFF" opacity=".55"/><circle cx="${f(cx + 8)}" cy="${f(top - 24)}" r="6" fill="#FFFFFF" opacity=".35"/>`;
    // puffs — клубки без обёртки: дым всех труб одного листа карты собирается в одну группу smoke3 (одна анимация на лист)
    return { base: s, puffs, live: puffs ? `<g class="smoke3">${puffs}</g>` : '' }; },
  /** Куст (полировка 2): 3–4 купола разного оттенка, блик сверху, тень снизу, трава у основания, по желанию цветы. form: 0 — круглый, 1 — вытянутый, 2 — низкий. */
  shrub(x, y, r = 8, fl = false, form = 0){ const O = THEME.outline, f = v => v.toFixed(1), sx = form === 1 ? .8 : form === 2 ? 1.35 : 1, sy = form === 1 ? 1.3 : form === 2 ? .7 : 1;
    const P = [[-.6, .1, .7], [.55, .15, .66], [0, -.35, .82], [form === 1 ? .1 : -.15, form === 1 ? -.95 : -.7, .45]];
    const d = P.map(([a, b, k]) => `M${f(x + a * r * sx)} ${f(y + b * r * sy)} h.01`).join(' ');
    return Art.contact(x + 2, y + r * .55 * sy, r * 1.3 * sx, r * .35, .9) + `<path d="${d}" stroke="${O}" stroke-width="${f(r * 1.5 + 2.4)}" stroke-linecap="round"/><path d="${d}" stroke="#2E8A6C" stroke-width="${f(r * 1.5)}" stroke-linecap="round"/>` +
      `<g pointer-events="none"><path d="M${f(x + r * .1 * sx)} ${f(y - r * .4 * sy)} h.01 M${f(x - r * .6 * sx)} ${f(y)} h.01" stroke="#3FA885" stroke-width="${f(r * 1.05)}" stroke-linecap="round"/><path d="M${f(x - r * .35 * sx)} ${f(y - r * .75 * sy)} h.01 M${f(x + r * .3 * sx)} ${f(y - r * .2 * sy)} h.01" stroke="#7FCB8F" stroke-width="${f(r * .42)}" stroke-linecap="round" opacity=".9"/>` +
      `<path d="M${f(x - r * 1.1 * sx)} ${f(y + r * .55 * sy)} l1.5 -4 l1.5 4 M${f(x + r * .95 * sx)} ${f(y + r * .55 * sy)} l1.5 -4.5 l1.5 4.5" stroke="#5DAE74" stroke-width="1.6" fill="none" stroke-linecap="round"/>` +
      (fl ? `<path d="M${f(x + r * .35)} ${f(y - r * .3)} h.01 M${f(x - r * .55)} ${f(y + r * .1)} h.01" stroke="#E86A86" stroke-width="3.2" stroke-linecap="round"/><path d="M${f(x - r * .1)} ${f(y - r * .8 * sy)} h.01 M${f(x + r * .7)} ${f(y + r * .25)} h.01" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round"/>` : '') + '</g>'; },
  /** Садовый сарай (полировка 2): доски, крыша с тенью под свесом, дверь, контактная тень; ступенька. */
  shed(x, y, w = 34, h = 28, roof = '#8C7FE0'){ const O = THEME.outline, st = (k = 2.6) => `stroke="${O}" stroke-width="${k}" stroke-linejoin="round"`;
    return Art.contact(x + w / 2 + 4, y + h + 2, w * .7, 5) + `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#C98A4B" ${st()}/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#aBoards)" pointer-events="none"/>` + Art.side(x, y, w, h) +
      `<rect x="${x}" y="${y}" width="${w}" height="6" fill="url(#aAO)" pointer-events="none"/><path d="M${x - 6} ${y + 2} L${x + w / 2} ${y - 17} L${x + w + 6} ${y + 2} Z" fill="${roof}" ${st()}/><path d="M${x - 6} ${y + 2} L${x + w / 2} ${y - 17} L${x + w + 6} ${y + 2} Z" fill="url(#aShingle)" pointer-events="none"/>` + Art.top(`M${x + w / 2} ${y - 17} L${x - 6} ${y + 2} H${x + w / 2} Z`, .5) +
      `<rect x="${x + w / 2 - 6}" y="${y + h - 18}" width="12" height="18" fill="#8A5A2E" ${st(2)}/><circle cx="${x + w / 2 + 3}" cy="${y + h - 9}" r="1.3" fill="#F5C04A"/><rect x="${x + w / 2 - 9}" y="${y + h}" width="18" height="3.5" rx="1.2" fill="#D9CBB4" ${st(1.2)}/>` +
      `<path d="M${x - 8} ${y + h} l4 -14 l3 14" stroke="#8A5A2E" stroke-width="2" fill="none"/>`; },  /** Ветвистое дерево (полировка 2): берёза или фруктовое — ствол с ветками, крона из 5 частей разного оттенка, блики, плоды; в праздник снег на ветках, зелень видна. Возвращает { trunk, crown }. */
  bough(x, y, r, kind, ny){ const O = THEME.outline, f = v => (+v).toFixed(1), R = r * 1.25, birch = kind === 'birch';
    const L = birch ? [[-.55, .05, .5, '#6DBE80'], [.5, -.05, .48, '#7FCB8F'], [-.2, -.5, .52, '#8FD3A0'], [.3, -.6, .42, '#7FCB8F'], [0, -.05, .5, '#8FD3A0']]
                    : [[-.6, .1, .52, '#2E8A6C'], [.6, .05, .5, '#3FA885'], [-.25, -.45, .58, '#3FA885'], [.35, -.5, .5, '#4FB58C'], [0, .05, .56, '#3FA885']];
    const tc = birch ? '#F4F1EA' : '#8A5A2E', ty = y + R * 1.05;
    let trunk = `<path d="M${f(x)} ${f(ty)} V${f(y - R * .1)} M${f(x)} ${f(y + R * .35)} L${f(x - R * .45)} ${f(y - R * .05)} M${f(x)} ${f(y + R * .15)} L${f(x + R * .42)} ${f(y - R * .2)}" stroke="${O}" stroke-width="${birch ? 5.4 : 6.4}" stroke-linecap="round" fill="none"/>` +
      `<path d="M${f(x)} ${f(ty - .5)} V${f(y - R * .1)} M${f(x)} ${f(y + R * .35)} L${f(x - R * .45)} ${f(y - R * .05)} M${f(x)} ${f(y + R * .15)} L${f(x + R * .42)} ${f(y - R * .2)}" stroke="${tc}" stroke-width="${birch ? 3 : 3.8}" stroke-linecap="round" fill="none"/>` +
      (birch ? `<path d="M${f(x - 1.4)} ${f(ty - R * .25)} h2.4 M${f(x - .6)} ${f(ty - R * .55)} h1.8 M${f(x - 1.2)} ${f(ty - R * .8)} h2" stroke="${O}" stroke-width="1.3"/>` : `<path d="M${f(x + 1)} ${f(ty - 2)} V${f(y + R * .45)}" stroke="#6E4524" stroke-width="1.2"/>`);
    let crown = L.map(([a, b, k]) => `<circle cx="${f(x + a * R)}" cy="${f(y + b * R)}" r="${f(k * R)}" fill="${O}" stroke="${O}" stroke-width="2.4"/>`).join('') +
      L.map(([a, b, k, c]) => `<circle cx="${f(x + a * R)}" cy="${f(y + b * R)}" r="${f(k * R)}" fill="${c}"/>`).join('') +
      `<path d="M${f(x + R * .15)} ${f(y + R * .45)} q${f(R * .5)} ${f(-R * .05)} ${f(R * .9)} ${f(-R * .4)} q${f(-R * .1)} ${f(R * .4)} ${f(-R * .9)} ${f(R * .4)} z" fill="#2B1F35" opacity=".12"/>` +
      `<path d="M${f(x - R * .35)} ${f(y - R * .62)} h.01 M${f(x + R * .22)} ${f(y - R * .78)} h.01 M${f(x - R * .7)} ${f(y - R * .1)} h.01" stroke="${birch ? '#C6ECCB' : '#7FCB8F'}" stroke-width="${f(R * .26)}" stroke-linecap="round"/>`;
    if (birch && !ny) crown += `<path d="M${f(x - R * .5)} ${f(y + R * .1)} l2 2 M${f(x + R * .45)} ${f(y - R * .1)} l-2 2 M${f(x - R * .1)} ${f(y - R * .3)} l2 -1" stroke="#4FB58C" stroke-width="1.4" stroke-linecap="round"/>`;
    if (!birch && !ny) crown += [[-.55, .1, '#E2453C'], [.25, -.55, '#F08A4B'], [.6, .2, '#E2453C'], [-.15, .35, '#F5C04A'], [-.5, -.45, '#E2453C'], [.3, .05, '#F08A4B']].map(([a, b, c]) => `<circle cx="${f(x + a * R)}" cy="${f(y + b * R)}" r="${f(R * .1)}" fill="${c}" stroke="${O}" stroke-width="1"/>`).join('');
    if (ny) crown += L.filter((_, i) => i !== 4).map(([a, b, k]) => { const cx = x + a * R, cy = y + b * R, rr = k * R; return `<path d="M${f(cx - rr * .85)} ${f(cy - rr * .35)} Q${f(cx)} ${f(cy - rr * 1.2)} ${f(cx + rr * .85)} ${f(cy - rr * .35)} Q${f(cx)} ${f(cy - rr * .65)} ${f(cx - rr * .85)} ${f(cy - rr * .35)} Z" fill="#FFFFFF" stroke="${O}" stroke-width="1.3"/>`; }).join('');
    return { trunk, crown, R }; },  /** Земля (полировка 2): россыпь мелких цветов и камешков по траве — по одному пути на цвет (дёшево). Летом цветы, зимой только камешки. */
  meadow(X, Y, W, H, seed, ny){ let R = seed % 233280; const rnd = () => (R = (R * 9301 + 49297) % 233280) / 233280, f = v => v.toFixed(0);
    const fl = ['', '', ''], C = ['#FFFFFF', '#F5C04A', '#E86A86']; let pb = '';
    for (let i = 0; i < 26; i++){ const x = X + rnd() * W, y = Y + rnd() * H; fl[i % 3] += `M${f(x)} ${f(y)} h.01 M${f(x + 4)} ${f(y + 2)} h.01 `; }
    for (let i = 0; i < 18; i++){ const x = X + rnd() * W, y = Y + rnd() * H; pb += `M${f(x)} ${f(y)} h1.5 `; }
    return `<g pointer-events="none">` + (ny ? '' : fl.map((d, i) => `<path d="${d}" stroke="${C[i]}" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>`).join('')) +
      `<path d="${pb}" stroke="#7A6E62" stroke-width="3.6" stroke-linecap="round" opacity=".45"/><path d="${pb}" stroke="#E6DED2" stroke-width="2.4" stroke-linecap="round"/></g>`; },  /** Затемнение по времени суток поверх сцены (ставить после котов и декора, перед светом ламп). */
  tint(w, h, phase){ const P = this.PHASE[phase] || this.PHASE.day; return P.tintO ? `<rect width="${w}" height="${h}" fill="${P.tint}" opacity="${P.tintO}" pointer-events="none"/>` : ''; },
};
document.body.insertAdjacentHTML('afterbegin', Art.defs());

