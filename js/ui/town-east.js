/* Волна 2: восточная половина города (x 720…1440) — карта ×2.
   Рисуется теми же приёмами, что и старый город (TOWN_MAP): контур THEME.outline, набор Art (контактные тени, блики, текстуры),
   статичная основа строится один раз (кэш TOWN_MAP.layers), анимации — только CSS transform/opacity, без SVG-фильтров.
   Карта поделена на листы: «ne» (верх — ярмарка, холм, пруд, улица) и «se» (низ — набережная, маяк, море).
   Лист вне экрана скрыт и не анимируется (см. UI.townMap). */
const TOWN_EAST = {
  X: 720, W: 720, H: 780, SPLIT: 436,
  /** Быстрый переход к районам (центры для прокрутки карты). */
  NAV: [{ id:'fair', name:Tr('Ярмарка'), at:[895, 120] }, { id:'pond', name:Tr('Пруд'), at:[895, 330] }, { id:'hill', name:Tr('Холм'), at:[1265, 110] },
    { id:'street', name:Tr('Улица Флюгеров'), at:[1265, 330] }, { id:'cape', name:Tr('Маяк'), at:[1260, 640] }],
  /** Прямоугольники районов [x, y, w, h]. */
  rect: { fair:[732, 14, 332, 182], hill:[1098, 6, 336, 190], pond:[732, 234, 332, 186], street:[1098, 234, 336, 186], quay:[732, 456, 332, 196], cape:[1098, 456, 336, 196] },
  /** Узлы и рёбра дорожек востока (продолжают TOWN_MAP.nodes; D и H — края старого города). */
  nodes: { P:[1080, 211], Q:[1432, 211], U:[1080, 14], R:[1080, 436], S:[1432, 436], T:[1080, 650], X:[1200, 650], Y:[1200, 742],
    Z0:[800, 436], Z1:[766, 406], Z2:[1024, 406], Z3:[1030, 254], Z4:[760, 254], V:[900, 650], HL:[1150, 190], HT:[1290, 118] },
  edges: { D:['P'], P:['D', 'Q', 'U', 'R', 'HL'], Q:['P'], U:['P'], H:['Z0'], Z0:['H', 'R', 'Z1'], R:['Z0', 'P', 'S', 'T'], S:['R'], T:['R', 'X', 'V'], X:['T', 'Y'], Y:['X'], V:['T'],
    Z1:['Z0', 'Z2', 'Z4'], Z2:['Z1', 'Z3'], Z3:['Z2', 'Z4'], Z4:['Z3', 'Z1'], HL:['P', 'HT'], HT:['HL'] },
  /** Дорожки востока вливаются в общий граф TOWN_MAP (один раз при загрузке). */
  link(){ const M = TOWN_MAP; Object.assign(M.nodes, this.nodes);
    for (const [k, list] of Object.entries(this.edges)) M.edges[k] = [...new Set([...(M.edges[k] || []), ...list])]; },
  st(w = 3){ return `stroke="${THEME.outline}" stroke-width="${w}" stroke-linejoin="round"`; },
  f(v){ return (+v).toFixed(1); },
  /** Дерево как в старом городе: тень, ствол, крона с бликом; крона качается на ветру (класс sway — CSS transform). */
  tree(x, y, r = 14, live = true, ny = false, kind = ['round', 'fruit', 'birch', 'round'][Math.round(x * 3 + y) % 4]){ const st = this.st.bind(this), f = this.f, O = THEME.outline;
    // полировка: три вида — круглое лиственное, фруктовое (с плодами), берёза (белый ствол, лёгкая двойная крона)
    let crown = kind === 'birch'
      ? `<ellipse cx="${f(x - r * .36)}" cy="${f(y - r * .1)}" rx="${f(r * .66)}" ry="${f(r * .6)}" fill="#7FCB8F" ${st(2.2)}/><ellipse cx="${f(x + r * .36)}" cy="${f(y - r * .38)}" rx="${f(r * .62)}" ry="${f(r * .56)}" fill="#8FD3A0" ${st(2.2)}/><ellipse cx="${f(x - r * .52)}" cy="${f(y - r * .3)}" rx="${f(r * .22)}" ry="${f(r * .15)}" fill="#C6ECCB"/>`
      : `<circle cx="${f(x)}" cy="${f(y)}" r="${r}" fill="#3FA885" ${st()}/><path d="M${f(x + r * .95)} ${f(y + r * .2)} A${r} ${r} 0 0 1 ${f(x - r * .3)} ${f(y + r * .95)} Q${f(x + r * .45)} ${f(y + r * .45)} ${f(x + r * .95)} ${f(y + r * .2)} Z" fill="#2E8A6C"/><circle cx="${f(x - r * .32)}" cy="${f(y - r * .3)}" r="${f(r * .42)}" fill="#7FCB8F"/><circle cx="${f(x - r * .42)}" cy="${f(y - r * .42)}" r="${f(r * .16)}" fill="#A8E0B4"/>`;
    if (kind === 'fruit' && !ny) crown += [[-.45, -.05, '#E2453C'], [.2, -.5, '#F08A4B'], [.5, .2, '#E2453C'], [-.1, .45, '#F5C04A']].map(([a, b, c]) => `<circle cx="${f(x + a * r)}" cy="${f(y + b * r)}" r="${f(r * .13)}" fill="${c}" stroke="${O}" stroke-width="1"/>`).join('');
    if (ny) crown += `<path d="M${f(x - r * .8)} ${f(y - r * .45)} q${f(r * .8)} ${f(-r * .7)} ${f(r * 1.6)} 0 q${f(-r * .8)} ${f(-r * .1)} ${f(-r * 1.6)} 0 z" fill="#FFFFFF" ${st(1.6)}/>`;
    const trunk = kind === 'birch' ? `<path d="M${f(x)} ${f(y + r * 1.15)} V${f(y)}" stroke="${O}" stroke-width="5.6" stroke-linecap="round"/><path d="M${f(x)} ${f(y + r * 1.1)} V${f(y + 1)}" stroke="#F4F1EA" stroke-width="3.2" stroke-linecap="round"/><path d="M${f(x - 1.3)} ${f(y + r * .8)} h2.2 M${f(x - .4)} ${f(y + r * .45)} h1.8" stroke="${O}" stroke-width="1.3"/>`
      : `<rect x="${f(x - 3)}" y="${f(y + r * .4)}" width="6" height="${f(r * .75)}" fill="#8A5A2E" ${st(2)}/>`;
    if (kind === 'birch' || kind === 'fruit'){ const B = Art.bough(x, y, r, kind, ny), R = B.R; // полировка 2: ветвистая крона из нескольких частей
      const base = `<g class="cast-t">${Art.contact(x + R * .7, y + R * 1.05, R * 1.3, R * .4)}</g>${Art.contact(x, y + R * 1.05, R * .55, R * .2)}` + B.trunk;
      return false ? { base, live: `<g class="sway" style="transform-origin:${f(x)}px ${f(y + R)}px;animation-delay:${(((x * 7 + y) % 30) / 10).toFixed(1)}s">${B.crown}</g>` } : { base: base + B.crown, live: '' }; }
    const base = `<g class="cast-t">${Art.contact(x + r * .6, y + r - 2, r * 1.3, r * .42)}</g>${Art.contact(x, y + r - 1, r * .7, r * .25)}` + trunk;
    return live ? { base, live: `<g class="sway" style="transform-origin:${f(x)}px ${f(y + r)}px;animation-delay:${(((x * 7 + y) % 30) / 10).toFixed(1)}s">${crown}</g>` } : { base: base + crown, live: '' }; },
  /** Земля листа: трава с пятнами, травинки (одним контуром), дороги с брусчаткой, у нижнего листа — пляж и море. */
  ground(box, ny){ const [X, Y, W, H] = box, st = this.st.bind(this), R = mulberry32(0xE457 + Y); let g = `<rect x="${X}" y="${Y}" width="${W}" height="${H}" style="fill:var(--t-grass)"/>`;
    { let lt = '', dk = ''; for (let i = 0; i < 16; i++){ const x = Math.round(X + R() * W), y = Math.round(Y + R() * Math.min(H, 650 - Y)), r = Math.round(30 + R() * 60), e = Art.ellD(x, y, r, Math.round(r * .6)); if (i % 3) lt += e; else dk += e; }
      g += `<path d="${lt}" fill="#FFFFFF" opacity=".1"/><path d="${dk}" fill="#2E8A6C" opacity=".08"/>`; } // полировка A: пятна травы одним контуром на цвет
    if (ny){ let d = ''; for (let i = 0; i < 24; i++){ const x = X + R() * W, y = Y + R() * Math.min(H, 640 - Y), w = 10 + R() * 16; d += `M${x.toFixed(0)} ${y.toFixed(0)} q${(w / 2).toFixed(0)} -${(w * .45).toFixed(0)} ${w.toFixed(0)} 0 z `; }
      g += `<path d="${d}" fill="#FFFFFF" stroke="#B9C6DC" stroke-width="1.2"/>`; }
    else { let t = ''; for (let i = 0; i < 26; i++){ const x = X + R() * W, y = Y + R() * Math.min(H, 640 - Y); t += `M${x.toFixed(0)} ${y.toFixed(0)} l2.5 -6 l2.5 6 m2 0 l2.5 -4.5 l2.5 4.5 `; }
      g += `<path d="${t}" stroke="#5DAE74" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".55"/>`; }
    g += Art.meadow(X + 4, Y + 4, W - 8, Math.max(10, Math.min(H, 640 - Y) - 8), 0xE1 + Y, ny); // полировка 2: цветочки и камешки
    if (Y + H > 640) g += TOWN_MAP.shore(X, W);
    // дороги: две поперечные (продолжение старых) и одна продольная на x = 1080; бордюры вместо тёмной обводки
    g += TOWN_MAP.roads([[X - 5, 200, W + 10, 22], [X - 5, 425, W + 10, 22], [1069, -5, 22, 665]]) +
      [[1069, 200], [1069, 425]].map(([rx, ry]) => `<rect x="${rx + 1.5}" y="${ry + 1.5}" width="19" height="19" style="fill:var(--t-road)"/>`).join('') +
      `<g pointer-events="none"><rect x="${X - 5}" y="201.5" width="${W + 10}" height="19" fill="url(#aCobble)"/><rect x="${X - 5}" y="426.5" width="${W + 10}" height="19" fill="url(#aCobble)"/><rect x="1070.5" y="-5" width="19" height="665" fill="url(#aCobble)"/>` +
      `<path d="M${X - 5} 225 H${X + W + 5} M${X - 5} 450 H${X + W + 5} M1094 -5 V655" stroke="#2B1F35" stroke-width="5" opacity=".1"/><path d="M${X - 5} 203 H${X + W + 5} M${X - 5} 428 H${X + W + 5} M1072 -5 V655" stroke="#FFFFFF" stroke-width="1.6" opacity=".45"/></g>` +
      (ny ? `<path d="M${X - 5} 199 H${X + W + 5} M${X - 5} 223 H${X + W + 5} M${X - 5} 424 H${X + W + 5} M${X - 5} 448 H${X + W + 5} M1068 -5 V652 M1092 -5 V652" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" stroke-dasharray="34 9 18 12 26 8" pointer-events="none"/>` : '') +
      `<path d="M${X + 8} 211 H1062 M1098 211 H${X + W - 8} M${X + 8} 436 H1062 M1098 436 H${X + W - 8} M1080 8 V192 M1080 230 V417 M1080 455 V650" stroke="#E3CFA8" stroke-width="2" stroke-dasharray="7 9"/>` +
      `<path d="${Art.paws(1150, 438, 1244, 432) + Art.paws(1083, 246, 1077, 336) + Art.paws(760, 213, 850, 209)}" fill="#2B1F35" opacity="${ny ? .2 : .15}" pointer-events="none"/>`; // полировка A: кошачьи следы на дорогах
    // праздник: по снегу протоптаны тропинки со следами (от дорог к домам, мысу и холму)
    if (ny){ const P = [`M1100 436 Q1170 470 1200 520 T1290 560`, `M1094 210 Q1160 186 1196 150 T1300 110`, `M1100 300 Q1130 330 1150 380 T1180 424`, `M1300 436 Q1330 470 1316 520 T1340 600`].filter(d => { const y = +d.split(' ')[1]; return y >= Y - 40 && y <= Y + H + 40; });
      g += P.map(d => `<path d="${d}" stroke="#D3DEEC" stroke-width="13" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#B9C6DC" stroke-width="3" stroke-dasharray="2 9" fill="none" stroke-linecap="round" opacity=".8"/>`).join(''); }
    // край карты: опушка сверху и справа (проходы там, где уходят дороги)
    g += TOWN_MAP.fringe('top', [[716, 1066], [1094, 1444]]) + TOWN_MAP.fringe('right', [[-4, 196], [227, 421], [452, 648]]);
    return g; },
  /** Жители районов — звери-горожане (как Сова Ухоух и Альбатрос-капитан). kind — вид, coat — одежда. Ноги в точке (x, y), рост ~38.
      Рисунок: контактная тень, хвост, одежда с объёмом (тень сбоку), голова с бликом, мордочка. */
  FIG: { hamster:{ fur:'#E8B070', light:'#F6DDB4', coat:'#E86A86' }, squirrel:{ fur:'#D9773A', light:'#F2C49A', coat:'#5B4BC4' }, bird:{ fur:'#3D4C8C', light:'#FFFFFF', coat:'#8FC9E8' },
    duck:{ fur:'#FFFFFF', light:'#FFF6D8', coat:'#F5C04A' }, raccoon:{ fur:'#9A93A3', light:'#E8E4EC', coat:'#3FA885' }, seal:{ fur:'#8FA3B8', light:'#D8E2EC', coat:'#2F4A7A' },
    otter:{ fur:'#8C5E3A', light:'#E6C9A6', coat:'#E2453C' }, sheep:{ fur:'#4A3B44', light:'#FFFFFF', coat:'#8C7FE0' }, mole:{ fur:'#5A4A5E', light:'#8A7A8E', coat:'#C98A4B' },
    goose:{ fur:'#FFFFFF', light:'#FFFFFF', coat:'#E86A86' }, beaver:{ fur:'#A0693A', light:'#D9B48A', coat:'#6FA8C9' }, bear:{ fur:'#A8703F', light:'#EBCB9E', coat:'#E2453C' } },
  /** Жители 2026-12: белка, енот и медведь — мягкие и милые, в одном стиле с котами (большие глаза с бликом, румянец, улыбка).
      Рост, тело и контактная тень — как у остальных жителей. Белка держит жёлудь, енот — кисточку (он художник), медведь — горшочек мёда. */
  cute(kind, x, y, flip, extra){ const C = this.FIG[kind], O = THEME.outline, st = this.st.bind(this), hy = -26, PK = '#F2A3B5', D = '#4A4252';
    let s = `<g transform="translate(${this.f(x)} ${this.f(y)})${flip ? ' scale(-1 1)' : ''}">` + Art.contact(flip ? -2 : 2, .5, 14, 4.4) + Art.contact(0, 0, 8, 2.4);
    if (kind === 'squirrel') s += `<path d="M4 -3 C14 -3 21 -11 20 -22 C19.5 -31 12 -35 7.5 -31 C4.5 -28.5 6 -24.5 9.5 -25 C13 -25.5 14 -21 12.5 -17 C11 -13 7 -10.5 4 -9 Z" fill="${C.fur}" ${st(2)}/><path d="M17.2 -14 C18.6 -19 18 -26 13.6 -29.4" stroke="${C.light}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    if (kind === 'raccoon') s += `<path d="M4 -3 C12 -2 20 -6 21.5 -14 C22.5 -19 17.5 -20.5 16 -16.5 C14.5 -12 10 -9.5 4 -9 Z" fill="${C.fur}" ${st(2)}/><path d="M12.4 -9.4 q2.4 -1.8 2.6 -4.8 M17.6 -12.2 q2.6 -1 3.4 -3.8" stroke="${D}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
    s += `<ellipse cx="-4" cy="-1" rx="3.6" ry="2.2" fill="${O}"/><ellipse cx="4" cy="-1" rx="3.6" ry="2.2" fill="${O}"/>` +
      `<path d="M-9 -1 Q-10 -13 -6 -20 H6 Q10 -13 9 -1 Z" fill="${C.coat}" ${st(2.2)}/><path d="M3 -19 Q9 -12 8 -2 L5 -2 Q6 -12 2 -19 Z" fill="#2B1F35" opacity=".14"/>` +
      `<path d="M-4 -2 Q-4.5 -10 -2.5 -16 H2.5 Q4.5 -10 4 -2 Z" fill="${C.light}" opacity=".85"/>`;
    if (kind === 'squirrel') s += `<ellipse cx="0" cy="-11" rx="3.3" ry="3.7" fill="#C98A4B" ${st(1.4)}/><path d="M-1.4 -12 q0 -1.4 1 -2" stroke="#FFFFFF" stroke-width="1" opacity=".6" fill="none" stroke-linecap="round"/><path d="M-3.8 -13.4 q3.8 -3.6 7.6 0 z" fill="#8C5E3A" ${st(1.4)}/><path d="M0 -16.6 v-1.8" stroke="${O}" stroke-width="1.2"/>`;
    if (kind === 'raccoon') s += `<path d="M-2.6 -7.6 L4.6 -17" stroke="#C98A4B" stroke-width="1.9" stroke-linecap="round"/><path d="M4.6 -17 l1.5 -2.1" stroke="#E86A86" stroke-width="2.8" stroke-linecap="round"/>`;
    if (kind === 'bear') s += `<rect x="-5" y="-17.6" width="10" height="2.4" rx="1.2" fill="#E8A93A" ${st(1.3)}/><path d="M-4.4 -15.2 h8.8 q1.8 2 1.8 4.6 q0 4.6 -6.2 4.6 q-6.2 0 -6.2 -4.6 q0 -2.6 1.8 -4.6 z" fill="#F5C04A" ${st(1.6)}/>` +
      `<path d="M-2.4 -15 q0 2.4 1 2.4 q1 0 1 -2.4" fill="#E8A93A"/><path d="M-3.2 -9.6 q0 -2.2 1.2 -3.4" stroke="#FFFFFF" stroke-width="1.2" opacity=".6" fill="none" stroke-linecap="round"/>`;
    const px = kind === 'bear' ? 5.6 : kind === 'squirrel' ? 4.6 : 3.8, py = kind === 'raccoon' ? -9 : kind === 'squirrel' ? -9.4 : -10.6, pf = kind === 'raccoon' ? D : C.fur;
    s += `<circle cx="${-px}" cy="${py}" r="2" fill="${pf}" ${st(1.3)}/><circle cx="${px}" cy="${py}" r="2" fill="${pf}" ${st(1.3)}/>`;
    // уши
    if (kind === 'squirrel') s += `<path d="M-8.6 ${hy - 3} L-7.2 ${hy - 13.5} L-2.4 ${hy - 8} Z M8.6 ${hy - 3} L7.2 ${hy - 13.5} L2.4 ${hy - 8} Z" fill="${C.fur}" ${st(1.8)}/><path d="M-7 ${hy - 5.5} L-6.7 ${hy - 10.4} L-4.3 ${hy - 7.7} Z M7 ${hy - 5.5} L6.7 ${hy - 10.4} L4.3 ${hy - 7.7} Z" fill="${PK}"/>` +
      `<path d="M-7.2 ${hy - 13.5} q-.4 -2.6 1.6 -3.2 M7.2 ${hy - 13.5} q.4 -2.6 -1.6 -3.2" stroke="${O}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    if (kind === 'raccoon') s += `<path d="M-8.8 ${hy - 2.5} Q-10 ${hy - 12.5} -3.4 ${hy - 8.6} Z M8.8 ${hy - 2.5} Q10 ${hy - 12.5} 3.4 ${hy - 8.6} Z" fill="${C.fur}" ${st(1.8)}/><path d="M-7.6 ${hy - 4.6} Q-8.2 ${hy - 10} -4.8 ${hy - 7.9} Z M7.6 ${hy - 4.6} Q8.2 ${hy - 10} 4.8 ${hy - 7.9} Z" fill="${PK}" opacity=".85"/>`;
    if (kind === 'bear') s += `<circle cx="-7.2" cy="${hy - 7}" r="3.7" fill="${C.fur}" ${st(1.8)}/><circle cx="7.2" cy="${hy - 7}" r="3.7" fill="${C.fur}" ${st(1.8)}/><circle cx="-7.2" cy="${hy - 7}" r="1.8" fill="${C.light}"/><circle cx="7.2" cy="${hy - 7}" r="1.8" fill="${C.light}"/>`;
    s += `<circle cx="0" cy="${hy}" r="${kind === 'bear' ? 9.8 : 9.3}" fill="${C.fur}" ${st(2.2)}/><circle cx="-3.4" cy="${hy - 4}" r="2.6" fill="#FFFFFF" opacity=".32"/>`;
    // мордочка
    if (kind === 'squirrel') s += `<path d="M-7.6 ${hy + 1.6} q7.6 6.8 15.2 0 q-2 5.8 -7.6 5.8 q-5.6 0 -7.6 -5.8 z" fill="${C.light}"/>`;
    if (kind === 'raccoon') s += `<path d="M-8 ${hy + 1} q2 -6 8 -6 q6 0 8 6 q-2 6.6 -8 6.6 q-6 0 -8 -6.6 z" fill="${C.light}"/>` +
      `<path d="M-1 ${hy - 1.6} Q-3 ${hy - 4.6} -7 ${hy - 3} Q-9.3 ${hy - .5} -7.4 ${hy + 1.8} Q-4 ${hy + 2.5} -1.4 ${hy + .4} Z M1 ${hy - 1.6} Q3 ${hy - 4.6} 7 ${hy - 3} Q9.3 ${hy - .5} 7.4 ${hy + 1.8} Q4 ${hy + 2.5} 1.4 ${hy + .4} Z" fill="${D}"/>`;
    if (kind === 'bear') s += `<ellipse cx="0" cy="${hy + 3.4}" rx="4.8" ry="3.5" fill="${C.light}"/>`;
    const ey = hy - .6;
    s += kind === 'raccoon'
      ? `<circle cx="-4.2" cy="${ey}" r="1.8" fill="#FFFFFF"/><circle cx="4.2" cy="${ey}" r="1.8" fill="#FFFFFF"/><circle cx="-4" cy="${ey + .2}" r="1.2" fill="${O}"/><circle cx="4.4" cy="${ey + .2}" r="1.2" fill="${O}"/>`
      : `<ellipse cx="-3.5" cy="${ey}" rx="1.6" ry="1.9" fill="${O}"/><ellipse cx="3.5" cy="${ey}" rx="1.6" ry="1.9" fill="${O}"/>`;
    s += `<circle cx="${kind === 'raccoon' ? -3.6 : -3}" cy="${ey - .7}" r=".6" fill="#FFFFFF"/><circle cx="${kind === 'raccoon' ? 4.8 : 4}" cy="${ey - .7}" r=".6" fill="#FFFFFF"/>` +
      `<ellipse cx="-6.4" cy="${hy + 3}" rx="1.9" ry="1.25" fill="${PK}" opacity=".8"/><ellipse cx="6.4" cy="${hy + 3}" rx="1.9" ry="1.25" fill="${PK}" opacity=".8"/>` +
      `<path d="M-1.5 ${hy + 1.9} h3 q0 1.7 -1.5 2 q-1.5 -.3 -1.5 -2 z" fill="${O}"/><path d="M-1.7 ${hy + 4.5} q.85 1 1.7 0 q.85 1 1.7 0" stroke="${O}" stroke-width=".95" fill="none" stroke-linecap="round"/>`;
    return s + extra + '</g>'; },
  /** Почтовый ящик жителя без фигурки: столбик, ящик с бликом и тенью сбоку, конверт в щели, флажок, лапка-эмблема. Ноги в точке (x, y), рост ~36. */
  mailbox(x, y, flip, k = 0){ const O = THEME.outline, st = this.st.bind(this), c = ['#6FA8C9', '#E86A86', '#5DAE74', '#F5C04A', '#8C7FE0', '#F08A4B'][k % 6];
    return `<g transform="translate(${this.f(x)} ${this.f(y)})${flip ? ' scale(-1 1)' : ''}">` + Art.contact(1, .5, 11, 3.2) +
      `<rect x="-2.2" y="-21" width="4.4" height="21" rx="1" fill="#8C5E3A" ${st(2)}/><path d="M-.7 -20 V-1.5" stroke="#B07A48" stroke-width="1.2"/>` +
      `<path d="M11 -24 V-36" stroke="${O}" stroke-width="1.8" stroke-linecap="round"/><path d="M11 -36 h6.5 v4.4 h-6.5 z" fill="#E2453C" ${st(1.4)}/>` +
      `<path d="M-10 -19 V-29 Q-10 -36 0 -36 Q10 -36 10 -29 V-19 Z" fill="${c}" ${st(2.2)}/><path d="M5 -35 Q10 -33.5 10 -29 V-19 H5 Z" fill="#2B1F35" opacity=".14"/>` +
      `<path d="M-7 -28.5 Q-7 -33 -2 -33.6" stroke="#FFFFFF" stroke-width="1.6" opacity=".55" fill="none" stroke-linecap="round"/>` +
      `<path d="M-3.4 -30.6 l.8 -3.2 h5.2 l.8 3.2 z" fill="#FFF8E8" stroke="${O}" stroke-width="1"/><rect x="-6" y="-31.4" width="12" height="2.4" rx="1.2" fill="${O}"/>` +
      `<g fill="#FFFFFF" opacity=".85"><circle cx="0" cy="-23.2" r="2.2"/><circle cx="-2.7" cy="-26" r=".95"/><circle cx="0" cy="-27" r=".95"/><circle cx="2.7" cy="-26" r=".95"/></g></g>`; },
  /** Где стоят почтовые ящики жителей без фигурки (на месте их прежних фигурок). */
  POST: { [Tr('Ласточка Чирик')]:[808, 188, true], [Tr('Утка Кряк-Кряк')]:[772, 372], [Tr('Тюлень Бульк')]:[1340, 650], [Tr('Выдра Плюх')]:[1040, 640], [Tr('Барашек Кудряш')]:[1380, 182, true], [Tr('Гусыня Гагуша')]:[1126, 420] }, // перевод: ключ — имя жителя на языке игры
  figure(kind, x, y, flip = false, extra = ''){ if (kind === 'squirrel' || kind === 'raccoon' || kind === 'bear') return this.cute(kind, x, y, flip, extra);
    const C = this.FIG[kind] || this.FIG.hamster, O = THEME.outline, st = this.st.bind(this), hy = kind === 'goose' ? -31 : -26;
    let s = `<g transform="translate(${this.f(x)} ${this.f(y)})${flip ? ' scale(-1 1)' : ''}">` + Art.contact(flip ? -2 : 2, .5, 14, 4.4) + Art.contact(0, 0, 8, 2.4);
    if (kind === 'squirrel') s += `<path d="M6 -6 q16 -4 12 -22 q-4 -12 -12 -6 q8 4 2 14 q-4 6 -4 12 z" fill="${C.fur}" ${st(2)}/><path d="M12 -22 q2 -6 -3 -7" stroke="${C.light}" stroke-width="2" fill="none"/>`;
    if (kind === 'raccoon') s += `<path d="M6 -4 q14 -2 16 -12 q-6 -2 -10 2 q-4 6 -8 6 z" fill="${C.fur}" ${st(2)}/><path d="M13 -7 l3 -5 M17 -9 l2 -5" stroke="${O}" stroke-width="2.5"/>`;
    if (kind === 'beaver') s += `<ellipse cx="11" cy="-3" rx="8" ry="3.5" fill="#6B4A2E" ${st(2)}/>`;
    if (kind === 'bird') s += `<path d="M6 -8 l12 4 l-4 -7 l6 -2 z" fill="${C.fur}" ${st(1.8)}/>`;
    s += `<ellipse cx="-4" cy="-1" rx="3.6" ry="2.2" fill="${O}"/><ellipse cx="4" cy="-1" rx="3.6" ry="2.2" fill="${O}"/>` +
      `<path d="M-9 -1 Q-10 -13 -6 -20 H6 Q10 -13 9 -1 Z" fill="${C.coat}" ${st(2.2)}/><path d="M3 -19 Q9 -12 8 -2 L5 -2 Q6 -12 2 -19 Z" fill="#2B1F35" opacity=".14"/>` +
      `<path d="M-4 -2 Q-4.5 -10 -2.5 -16 H2.5 Q4.5 -10 4 -2 Z" fill="${C.light}" opacity=".85"/><path d="M-6 -18 q-6 6 -3 11" stroke="${O}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    if (kind === 'goose') s += `<rect x="-3" y="-30" width="6" height="12" rx="3" fill="${C.fur}" ${st(2)}/>`;
    const hr = kind === 'seal' ? 10 : kind === 'duck' || kind === 'goose' || kind === 'bird' ? 7.5 : 9;
    if (kind === 'sheep') s += [[-7, -30], [7, -30], [-8, -22], [8, -22], [0, -34], [-3, -18], [3, -18]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="5" fill="#FFFFFF" ${st(1.8)}/>`).join('');
    if (kind === 'hamster' || kind === 'otter' || kind === 'beaver') s += `<circle cx="-6.5" cy="${hy - 7}" r="3.2" fill="${C.fur}" ${st(1.8)}/><circle cx="6.5" cy="${hy - 7}" r="3.2" fill="${C.fur}" ${st(1.8)}/>`;
    if (kind === 'squirrel' || kind === 'raccoon') s += `<path d="M-8 ${hy - 4} l1 -9 l6 6 z M8 ${hy - 4} l-1 -9 l-6 6 z" fill="${C.fur}" ${st(1.8)}/>`;
    s += `<circle cx="0" cy="${hy}" r="${hr}" fill="${C.fur}" ${st(2.2)}/><circle cx="-3" cy="${hy - 3.5}" r="2.6" fill="#FFFFFF" opacity=".35"/>`;
    if (kind === 'raccoon') s += `<path d="M-8 ${hy - 1} q8 -5 16 0 q-3 4 -8 2 q-5 2 -8 -2 z" fill="${O}" opacity=".75"/>`;
    if (kind === 'sheep') s += `<ellipse cx="0" cy="${hy + 1}" rx="5.5" ry="7" fill="${C.fur}" ${st(1.8)}/>`;
    // глаза и мордочка
    const ey = hy - (kind === 'sheep' ? 0 : 1);
    s += kind === 'mole' ? `<circle cx="-3.2" cy="${ey}" r="2.6" fill="#FFFFFF" stroke="${O}" stroke-width="1.4"/><circle cx="3.2" cy="${ey}" r="2.6" fill="#FFFFFF" stroke="${O}" stroke-width="1.4"/><path d="M-.6 ${ey} h1.2" stroke="${O}" stroke-width="1.2"/>`
      : `<circle cx="-3" cy="${ey}" r="1.3" fill="${kind === 'sheep' ? '#FFFFFF' : O}"/><circle cx="3" cy="${ey}" r="1.3" fill="${kind === 'sheep' ? '#FFFFFF' : O}"/>`;
    if (kind === 'duck' || kind === 'goose') s += `<path d="M5 ${hy + 1} q7 -1 8 2 q-4 2 -8 0 z" fill="#F08A4B" ${st(1.4)}/>`;
    else if (kind === 'bird') s += `<path d="M6 ${hy} l6 2 l-6 2 z" fill="#F5C04A" ${st(1.2)}/><path d="M-4 ${hy + 3} q4 4 8 0" fill="#FFFFFF"/>`;
    else if (kind === 'mole') s += `<circle cx="0" cy="${hy + 4.5}" r="2.4" fill="#F2A3B5" ${st(1.2)}/>`;
    else if (kind !== 'sheep'){ s += `<ellipse cx="0" cy="${hy + 3.5}" rx="4" ry="3" fill="${C.light}"/><circle cx="0" cy="${hy + 2.4}" r="1.3" fill="${O}"/>`;
      if (kind === 'beaver') s += `<rect x="-1.8" y="${hy + 5}" width="3.6" height="3.2" fill="#FFFFFF" stroke="${O}" stroke-width="1"/>`;
      if (kind === 'seal' || kind === 'otter') s += `<path d="M-3 ${hy + 3} h-6 M-3 ${hy + 4.5} l-5 2 M3 ${hy + 3} h6 M3 ${hy + 4.5} l5 2" stroke="${O}" stroke-width=".9" opacity=".7"/>`;
      if (kind === 'hamster') s += `<circle cx="-6" cy="${hy + 2}" r="2" fill="#F2A3B5" opacity=".8"/><circle cx="6" cy="${hy + 2}" r="2" fill="#F2A3B5" opacity=".8"/>`; }
    if (kind === 'seal') s += `<path d="M-9 ${hy - 6} q9 -9 18 0 z" fill="#2F4A7A" ${st(1.8)}/><rect x="-10" y="${hy - 7}" width="20" height="3" rx="1.5" fill="#FFFFFF" ${st(1.2)}/>`;
    return s + extra + '</g>'; },
  /** Районы: каждый возвращает куски по слоям { y:[y0, y1], base, live, top, light }; кусок попадает в те листы, которые задевает. */
  districts(isOpen, ny){ const O = THEME.outline, st = this.st.bind(this), f = this.f, P = [], self = this;
    const part = (y0, y1) => { const p = { y: [y0, y1], base: '', live: '', top: '', light: { winR: [], wins: [], doorLamps: [], nyGlow: [], lamps: [], glows: [], beams: [] } }; P.push(p); return p; };
    const T = (p, x, y, r, kind) => { const t = self.tree(x, y, r, true, ny, kind); p.base += t.base; p.live += t.live; };
    const pine = (x, y, r) => `<g class="cast-t">${Art.contact(x + r * .5, y + r * 1.1, r * 1.1, r * .35)}</g><path d="M${x} ${y - r * 1.2} L${x + r} ${y + r * .2} H${x - r} Z M${x} ${y - r * .5} L${x + r * 1.15} ${y + r * .95} H${x - r * 1.15} Z" fill="#2E8A6C" ${st(2.4)}/>` +
      `<path d="M${x - r * .2} ${y - r * .9} L${x - r * .75} ${y + r * .1}" stroke="#7FCB8F" stroke-width="2" opacity=".7"/><rect x="${x - 2.5}" y="${y + r * .95}" width="5" height="${r * .4}" fill="#8A5A2E" ${st(1.8)}/>` + (ny ? `<path d="M${x - r * .5} ${y - r * .55} L${x} ${y - r * 1.2} L${x + r * .5} ${y - r * .55} q-${r * .5} ${r * .2} -${r} 0 z" fill="#fff" ${st(1.4)}/>` : '');
    const lamp = (p, lx, ly) => { p.base += `<g class="tobj lamp" data-o="lamp">${Art.contact(lx + 3, ly + 1, 7, 2.2)}<circle cx="${lx}" cy="${ly - 16}" r="22" fill="url(#aGlowWarm)" class="halo" style="opacity:0"/><path d="M${lx} ${ly} V${ly - 14}" ${st(2.5)}/><path d="M${lx - 4} ${ly - 14} h8 l-1 -6 h-6 z" fill="#F5C04A" ${st(1.8)}/></g>`; p.light.lamps.push([lx, ly]); };
    const sign = (x, y, w0, t, bg = '#FFF8E6', fs = 11, w = I18N.fitW(t, fs, w0, 10)) => `<rect x="${x - w / 2}" y="${y - 9}" width="${w}" height="18" rx="6" fill="${bg}" ${st(2.5)}/><rect x="${x - w / 2 + 3}" y="${y - 7}" width="${w - 6}" height="5" rx="2.5" fill="#FFFFFF" opacity=".35"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-family="Nunito, system-ui, sans-serif" font-weight="900" font-size="${fs}" fill="${O}">${t}</text>`;
    // окно (полировка): перемычка, стекло как в старом городе (ночью светится), шторки, блик, переплёт, подоконник; по желанию ставни и ящик с цветами
    const win = (p, x, y, w = 16, h = 18, shut = null, box = false) => { p.light.wins.push([x + w / 2, y + h / 2]); p.light.winR.push(['r', x, y, w, h]);
      return (shut ? `<rect x="${x - 6}" y="${y}" width="6" height="${h}" rx="1.2" fill="${shut}" ${st(1.6)}/><rect x="${x + w}" y="${y}" width="6" height="${h}" rx="1.2" fill="${shut}" ${st(1.6)}/><path d="M${x - 4.5} ${y + 4} h3 M${x - 4.5} ${y + h - 4} h3 M${x + w + 1.5} ${y + 4} h3 M${x + w + 1.5} ${y + h - 4} h3" stroke="${O}" stroke-width="1" opacity=".4"/>` : '') +
        `<rect x="${x - 2}" y="${y - 4}" width="${w + 4}" height="4" rx="1.2" fill="#FFFFFF" opacity=".8" ${st(1.4)}/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" style="fill:var(--t-win)"/>` +
        `<path d="M${x + 1.5} ${y + 1.5} h${f(w * .3)} q${f(-w * .12)} ${f(h * .4)} ${f(-w * .3)} ${f(h * .62)} z M${x + w - 1.5} ${y + 1.5} h${f(-w * .3)} q${f(w * .12)} ${f(h * .4)} ${f(w * .3)} ${f(h * .62)} z" fill="#FFF1C9" opacity=".95"/>` +
        `<path d="M${x + w * .65} ${y + 2.5} L${x + w * .32} ${y + h - 2.5}" stroke="#FFFFFF" stroke-width="2" opacity=".5"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2.5" fill="none" ${st(2.2)}/><path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}" stroke="${O}" stroke-width="1.5"/>` +
        `<rect x="${x - 3}" y="${y + h}" width="${w + 6}" height="3.5" rx="1.5" fill="#FFFFFF" ${st(1.4)}/>` +
        (box ? `<rect x="${x - 1}" y="${y + h + 3.5}" width="${w + 2}" height="4.5" rx="1.5" fill="#B96B4A" ${st(1.3)}/><path d="M${x + 2} ${y + h + 3} h.01 M${x + w / 2} ${y + h + 2.5} h.01 M${x + w - 2} ${y + h + 3} h.01" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M${x + 2} ${y + h + 3} h.01 M${x + w - 2} ${y + h + 3} h.01" stroke="#E86A86" stroke-width="3.4" stroke-linecap="round"/><path d="M${x + w / 2} ${y + h + 2.5} h.01" stroke="#F5C04A" stroke-width="3.4" stroke-linecap="round"/>` : ''); };
    const bench = (x, y) => `${Art.contact(x + 14, y + 8, 18, 3.5)}<rect x="${x}" y="${y - 6}" width="28" height="5" rx="2" fill="#C98A4B" ${st(2)}/><rect x="${x}" y="${y - 13}" width="28" height="4" rx="2" fill="#B07A48" ${st(2)}/><path d="M${x + 4} ${y - 1} V${y + 6} M${x + 24} ${y - 1} V${y + 6}" ${st(2.5)}/>`;
    const res = (name, x, y, flip = false) => { const i = RESIDENTS.findIndex(r => r.name === name); if (i < 0) return '';
      if (RESIDENTS[i].post){ const P = self.POST[name] || [x, y, flip]; return `<g class="tobj res post" data-o="res" data-r="${i}">${self.mailbox(P[0], P[1], !!P[2], i)}</g>`; } // жители 2026-12: вместо фигурки — почтовый ящик
      return `<g class="tobj res" data-o="res" data-r="${i}">${self.figure(RESIDENTS[i].kind, x, y, flip)}</g>`; };
    const flags = (x1, y1, x2, y2, n, cols = ['#E86A86', '#F5C04A', '#5B4BC4', '#3FA885', '#8FC9E8']) => { const mx = (x1 + x2) / 2, my = Math.max(y1, y2) + 10; let s = `<g class="bunt" style="transform-origin:${f(mx)}px ${f(Math.min(y1, y2))}px;animation-delay:-${(x1 % 7).toFixed(1)}s"><path d="M${x1} ${y1} Q${mx} ${my + 8} ${x2} ${y2}" stroke="${O}" stroke-width="1.6" fill="none"/>`;
      for (let i = 1; i < n; i++){ const t = i / n, x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * mx + t * t * x2, y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (my + 8) + t * t * y2;
        s += `<path${i % 3 ? '' : ` class="flag" style="transform-origin:${f(x)}px ${f(y)}px;animation-delay:${(i * .23).toFixed(2)}s"`} d="M${f(x - 4)} ${f(y)} h8 l-4 8 z" fill="${cols[i % cols.length]}" stroke="${O}" stroke-width="1.2"/>`; }
      return s + '</g>'; };

    // ===== Ярмарка: палатки с полосатыми крышами, прилавки, карусель, флажки, вывеска-арка =====
    { const p = part(6, 205), [X, Y, W, H] = this.rect.fair;
      // полировка 2: утоптанный песок неправильной формы с мягким краем (без рамки), узор следов и разводов
      { const sand = (g, k) => { let d = ''; const N = 22, cx = X + W / 2, cy = Y + H / 2 + 6, rx = W / 2 - g, ry = H / 2 - g / 1.5;
          for (let i = 0; i <= N; i++){ const a = i / N * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), sq = v => Math.sign(v) * Math.pow(Math.abs(v), .45), w = 1 + Math.sin(i * 2.7 + k) * .025;
            d += (i ? ' L' : 'M') + f(cx + sq(c) * rx * w) + ' ' + f(cy + sq(s) * ry * w); } return d + ' Z'; };
        p.base += `<path d="${sand(-2, 1)}" fill="#E8D7AE" opacity=".55"/><path d="${sand(6, 2)}" fill="${ny ? '#F2EEE6' : '#EED9AE'}"/><path d="${sand(6, 2)}" fill="url(#aCobble)" opacity=".22" pointer-events="none"/>` +
          `<path d="M${X + 30} ${Y + 150} q30 -8 60 2 q40 10 80 -2 M${X + 200} ${Y + 40} q20 10 50 4 M${X + 40} ${Y + 60} q20 -6 40 2" stroke="#D9C394" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/>`; }
      // ящики, бочки и тюки сена у палаток
      p.base += `${Art.contact(1046, 168, 14, 3)}<rect x="1034" y="150" width="22" height="18" fill="#C98A4B" ${st(2)}/><rect x="1034" y="150" width="22" height="18" fill="url(#aBoards)" pointer-events="none"/><path d="M1034 150 l22 18 M1056 150 l-22 18" stroke="#8A5A2E" stroke-width="1.6"/>` +
        `${Art.contact(752, 176, 12, 3)}<rect x="742" y="154" width="18" height="21" rx="5" fill="#B07A48" ${st(2)}/><path d="M742 161 h18 M742 168 h18" stroke="#5A3F2E" stroke-width="2"/>` +
        `${Art.contact(1010, 194, 16, 3.5)}<rect x="992" y="178" width="30" height="16" rx="4" fill="#E8C66A" ${st(2)}/><path d="M995 183 h24 M995 188 h24" stroke="#C9A24A" stroke-width="1.4"/><path d="M1000 178 v16 M1014 178 v16" stroke="#8A5A2E" stroke-width="1.4"/>`;
      const tent = (x, y, w, c1, c2, title, goods) => { const h = 56, top = y - 34; let s = `<g class="cast">${Art.contact(x + w / 2, y + h + 2, w * .6, 5)}</g>` +
          `<rect x="${x + 4}" y="${y}" width="${w - 8}" height="${h}" fill="${c2}" ${st()}/><rect x="${x + 4}" y="${y}" width="${w - 8}" height="${h}" fill="url(#aStripeV)" pointer-events="none"/>` +
          `<path d="M${x + 14} ${y + h} V${y + 18} Q${x + w / 2} ${y + 6} ${x + w - 14} ${y + 18} V${y + h} Z" fill="#5A3F6E" opacity=".55"/>` + Art.side(x + 4, y, w - 8, h, 0, .9) +
          `<path d="M${x - 2} ${y + 2} L${x + w / 2} ${top} L${x + w + 2} ${y + 2} Z" fill="${c1}" ${st()}/>`;
        for (let i = 1; i < 6; i += 2){ const a = x - 2 + (w + 4) * i / 6, b = x - 2 + (w + 4) * (i + 1) / 6; s += `<path d="M${f(a)} ${y + 2} L${x + w / 2} ${top} L${f(b)} ${y + 2} Z" fill="#FFFFFF" opacity=".85"/>`; }
        s += `<path d="M${x - 2} ${y + 2} L${x + w / 2} ${top} L${x + w + 2} ${y + 2} Z" fill="none" ${st()}/>` + Art.top(`M${x + w / 2} ${top} L${x - 2} ${y + 2} H${x + w / 2} Z`, .8) +
          Array.from({ length: 5 }, (_, i) => `<path d="M${f(x - 2 + (w + 4) * i / 5)} ${y + 2} q${f((w + 4) / 10)} 9 ${f((w + 4) / 5)} 0" fill="${i % 2 ? c1 : '#FFFFFF'}" ${st(2)}/>`).join('') +
          `<rect x="${x + 2}" y="${y + h - 18}" width="${w - 4}" height="18" rx="3" fill="#C98A4B" ${st(2.4)}/><rect x="${x + 2}" y="${y + h - 18}" width="${w - 4}" height="18" fill="url(#aGrain)" pointer-events="none"/>` + goods +
          sign(x + w / 2, y + 12, Math.max(44, title.length * 7 + 12), title, '#FFF8E6', 9.5);
        p.live += `<path class="flag" style="transform-origin:${x + w / 2}px ${top}px" d="M${x + w / 2} ${top} v-12 l11 4 l-11 4" fill="${c1}" ${st(1.6)}/>`;
        return s; };
      const apples = (x, y) => [[0, 0, '#E2453C'], [7, 1, '#7FCB8F'], [14, 0, '#E2453C'], [4, -5, '#F5C04A'], [11, -5, '#E2453C']].map(([a, b, c]) => `<circle cx="${x + a}" cy="${y + b}" r="3.6" fill="${c}" stroke="${O}" stroke-width="1.4"/>`).join('');
      const jars = (x, y) => [0, 10, 20].map((a, i) => `<rect x="${x + a}" y="${y - 9}" width="8" height="10" rx="2" fill="${['#F5C04A', '#E86A86', '#8FC9E8'][i]}" stroke="${O}" stroke-width="1.4"/><rect x="${x + a}" y="${y - 11}" width="8" height="3" rx="1" fill="#FFFFFF" stroke="${O}" stroke-width="1.2"/>`).join('');
      p.base += `<g class="tobj fairshop" data-o="fairshop">` + tent(746, 70, 82, '#E86A86', '#F6C1CE', Tr('Сменный товар'), apples(758, 112) + jars(790, 114)) + '</g>';
      p.base += tent(840, 52, 74, '#5B4BC4', '#C9C1F2', Tr('Шарики'), '');
      // шарики на ниточках (живой слой: покачиваются)
      p.live += [[858, 30, '#E86A86'], [872, 22, '#F5C04A'], [886, 30, '#8FC9E8'], [900, 24, '#3FA885']].map(([bx, by, c], i) => `<g class="balloon" style="transform-origin:${bx}px ${by + 40}px;animation-delay:${(i * .6).toFixed(1)}s"><path d="M${bx} ${by + 9} Q${bx + 3} ${by + 24} ${bx} ${by + 40}" stroke="${O}" stroke-width="1.2" fill="none"/><ellipse cx="${bx}" cy="${by}" rx="7" ry="9" fill="${c}" ${st(2)}/><ellipse cx="${bx - 2.5}" cy="${by - 3}" rx="2" ry="3" fill="#FFFFFF" opacity=".6"/></g>`).join('');
      p.base += res(Tr('Хомяк Пончик'), 787, 140) + res(Tr('Ласточка Чирик'));
      // карусель: помост, столб, купол с фестонами и полосами; лошадки качаются (живой слой)
      { const cx = 990, cy = 150, R = 50; p.base += `<g class="tobj carousel" data-o="carousel">${Art.contact(cx, cy + 10, R + 10, 9)}<ellipse cx="${cx}" cy="${cy}" rx="${R}" ry="13" fill="#C98A4B" ${st()}/><ellipse cx="${cx}" cy="${cy - 4}" rx="${R}" ry="12" fill="#F6E3B8" ${st()}/>` +
          `<rect x="${cx - 4}" y="${cy - 78}" width="8" height="74" fill="#F5C04A" ${st(2.2)}/><path d="M${cx - 44} ${cy - 66} V${cy - 6} M${cx + 44} ${cy - 66} V${cy - 6} M${cx - 18} ${cy - 70} V${cy - 2} M${cx + 18} ${cy - 70} V${cy - 2}" stroke="#E3C27A" stroke-width="3"/>` +
          `<path d="M${cx - R - 6} ${cy - 64} L${cx} ${cy - 104} L${cx + R + 6} ${cy - 64} Z" fill="#E2453C" ${st()}/>` + [-.6, -.2, .2, .6].map(t => `<path d="M${f(cx + t * (R + 6) - 6)} ${cy - 64} L${cx} ${cy - 104} L${f(cx + t * (R + 6) + 6)} ${cy - 64} Z" fill="#FFFFFF" opacity=".9"/>`).join('') +
          `<path d="M${cx - R - 6} ${cy - 64} L${cx} ${cy - 104} L${cx + R + 6} ${cy - 64} Z" fill="none" ${st()}/>` + Art.top(`M${cx} ${cy - 104} L${cx - R - 6} ${cy - 64} H${cx} Z`, .7) +
          Array.from({ length: 7 }, (_, i) => `<path d="M${f(cx - R - 6 + (2 * R + 12) * i / 7)} ${cy - 64} q${f((2 * R + 12) / 14)} 9 ${f((2 * R + 12) / 7)} 0" fill="${i % 2 ? '#F5C04A' : '#E2453C'}" ${st(2)}/>`).join('') +
          `<circle cx="${cx}" cy="${cy - 108}" r="4" fill="#F5C04A" ${st(2)}/></g>`;
        p.live += [[-30, 0, '#FFFFFF'], [0, 1.2, '#F2A3B5'], [30, .6, '#8FC9E8']].map(([dx, dl, c]) => `<g class="horse" style="animation-delay:${dl}s"><path d="M${cx + dx - 10} ${cy - 26} q4 -12 12 -10 l6 -6 q4 2 2 8 q-2 10 -12 10 h-6 z" fill="${c}" ${st(2)}/><path d="M${cx + dx - 6} ${cy - 18} v8 M${cx + dx + 4} ${cy - 18} v8" ${st(2.2)}/><path d="M${cx + dx + 7} ${cy - 37} q-5 3 -6 9" stroke="#F5C04A" stroke-width="3" fill="none"/></g>`).join('') +
          `<path class="flag" style="transform-origin:${cx}px ${cy - 112}px" d="M${cx} ${cy - 112} v-12 l12 4 l-12 4" fill="#5B4BC4" ${st(1.6)}/>`;
        p.base += res(Tr('Белка Юла'), cx - 64, cy + 6); }
      // гирлянды флажков над площадью и лампочки (ночью мерцают — слой света)
      // каждая гирлянда натянута между двумя столбами с тенью (ничего не висит в воздухе)
      p.base += [[752, 40], [836, 30], [922, 30], [1052, 44], [830, 128], [928, 128]].map(([x, y]) => `${Art.contact(x + 3, y + 30, 6, 2)}<path d="M${x} ${y + 30} V${y - 3}" stroke="${O}" stroke-width="5.4" stroke-linecap="round"/><path d="M${x} ${y + 29} V${y - 2}" stroke="#C98A4B" stroke-width="3" stroke-linecap="round"/><circle cx="${x}" cy="${y - 4}" r="2.6" fill="#F5C04A" ${st(1.2)}/>`).join('');
      p.live += flags(752, 40, 836, 30, 9) + flags(922, 30, 1052, 44, 11) + flags(830, 128, 928, 128, 8);
      p.light.glows.push([990, 112, 54, .75], [898, 160, 30, .6]); // ночью карусель и арка светятся
      for (let i = 0; i < 10; i++){ const t = (i + .5) / 10; p.light.nyGlow.push([830 + 98 * t, 128 + Math.sin(t * Math.PI) * 13, 6, i % 3]); }
      // вывеска-арка у входа с дороги
      p.base += `<path d="M862 196 V170 M934 196 V170" stroke="#8A5A2E" stroke-width="6"/><path d="M862 196 V170 M934 196 V170" ${st(1.5)} fill="none"/>` + sign(898, 168, 86, Tr('Ярмарка'), '#F5C04A', 12);
      lamp(p, 744, 196); lamp(p, 1052, 196);
      if (ny) p.base += `<path d="M744 72 q20 -10 44 -4 q20 -8 40 2" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" fill="none"/>`; }

    // ===== Холм: зелёный склон, тропинка, старые камни, скамейка с подзорной трубой и запертая старая башня =====
    { const p = part(0, 205), hill = `M1098 198 C1120 120 1190 70 1270 52 C1330 40 1400 60 1440 90 V198 Z`;
      p.base += `<path d="${hill}" fill="${ny ? '#F2F6FB' : '#8FD07A'}" ${st()}/><path d="M1270 52 C1330 40 1400 60 1440 90 V198 H1330 C1350 150 1330 90 1270 52 Z" fill="#2E8A6C" opacity=".12"/>` +
        Art.top(`M1098 198 C1120 120 1190 70 1270 52 C1240 80 1170 120 1140 198 Z`, .5) +
        // тропинка петлёй от дороги к башне
        `<path d="M1148 200 C1150 170 1200 168 1210 150 C1222 128 1262 132 1282 118" stroke="#A99C88" stroke-width="17" stroke-dasharray="1 8" fill="none" stroke-linecap="round"/><path d="M1148 200 C1150 170 1200 168 1210 150 C1222 128 1262 132 1282 118" stroke="#E9D2A8" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M1148 200 C1150 170 1200 168 1210 150 C1222 128 1262 132 1282 118" stroke="#C9AE80" stroke-width="2" stroke-dasharray="3 7" fill="none"/>` +
        (ny ? '' : `<path d="M1130 160 l3 -6 l3 6 M1250 90 l3 -6 l3 6 M1380 120 l3 -6 l3 6 M1410 160 l3 -6 l3 6 M1190 120 l3 -6 l3 6" stroke="#5DAE74" stroke-width="2" fill="none"/>`);
      // старые камни (мох, трещины) — на них можно нажать
      p.base += `<g class="tobj stones" data-o="stones">` + [[1170, 176, 11, 22], [1194, 182, 9, 16], [1392, 150, 12, 26], [1414, 160, 8, 15]].map(([x, y, w, h]) =>
        `${Art.contact(x + 2, y + 1, w + 4, 4)}<path d="M${x - w} ${y} Q${x - w - 2} ${y - h} ${x} ${y - h - 3} Q${x + w + 2} ${y - h} ${x + w} ${y} Z" fill="#B3AABD" ${st(2.4)}/><path d="M${x - w + 3} ${y - h * .4} q${w} -4 ${w * 1.6} 2" stroke="#7FCB8F" stroke-width="4" fill="none" stroke-linecap="round" opacity=".9"/><path d="M${x + 2} ${y - h + 4} l-2 6 l3 4" stroke="${O}" stroke-width="1.3" fill="none" opacity=".5"/><path d="M${x - w + 3} ${y - 3} Q${x - w + 2} ${y - h + 3} ${x - 2} ${y - h}" stroke="#FFFFFF" stroke-width="2" fill="none" opacity=".4"/>`).join('') + `</g>`;
      // скамейка и подзорная труба: «красивый вид»
      p.base += bench(1344, 100) + `<g class="tobj scope" data-o="scope">${Art.contact(1394, 104, 10, 3)}<path d="M1394 104 l-6 -14 M1394 104 l6 -14 M1394 104 V90" ${st(2.4)}/><rect x="1382" y="78" width="26" height="9" rx="4" transform="rotate(-18 1395 82)" fill="#F5C04A" ${st(2.2)}/><circle cx="1408" cy="76" r="4" fill="#8FC9E8" ${st(1.6)}/></g>`;
      // старая башня: каменная, с зубцами, плющом, узким окном, дверью с замком и табличкой
      { const x = 1270, y = 20, w = 44, h = 100; p.base += `<g class="tobj tower" data-o="tower">${Art.contact(x + w / 2 + 6, y + h + 2, w * .9, 7)}` +
          `<rect x="${x}" y="${y + 14}" width="${w}" height="${h - 14}" fill="#C7BEB0" ${st()}/><rect x="${x}" y="${y + 14}" width="${w}" height="${h - 14}" fill="url(#aStone)" pointer-events="none"/>` + Art.side(x, y + 14, w, h - 14, 0, 1) +
          `<path d="M${x - 4} ${y + 14} h${w + 8} v-12 h-8 v6 h-7 v-6 h-8 v6 h-7 v-6 h-7 z" fill="#D6CEC2" ${st(2.5)}/>` +
          `<path d="M${x + w / 2 - 5} ${y + 44} v-8 a5 5 0 0 1 10 0 v8 z" fill="#2B2440" ${st(2)}/>` +
          `<path d="M${x + 2} ${y + 60} q8 -10 6 -24 q8 8 4 24 q6 -6 10 -2 q-6 6 -6 18" fill="none" stroke="#3FA885" stroke-width="4" stroke-linecap="round"/><circle cx="${x + 8}" cy="${y + 40}" r="3" fill="#7FCB8F"/><circle cx="${x + 15}" cy="${y + 58}" r="3" fill="#7FCB8F"/>` +
          `<path d="M${x + 12} ${y + h} v-24 a10 10 0 0 1 20 0 v24 z" fill="#8A5A2E" ${st(2.4)}/><path d="M${x + 12} ${y + h - 16} h20 M${x + 12} ${y + h - 7} h20" stroke="#4A3B44" stroke-width="2"/>` +
          `<g transform="translate(${x + 22} ${y + h - 11})"><path d="M-4 -3 v-3 a4 4 0 0 1 8 0 v3" fill="none" ${st(2)}/><rect x="-6" y="-3" width="12" height="9" rx="2" fill="#F5C04A" ${st(2)}/><circle cx="0" cy="1" r="1.4" fill="${O}"/></g>` +
          (ny ? `<path d="M${x - 4} ${y + 2} h${w + 8} q-${(w + 8) / 2} -7 -${w + 8} 0 z" fill="#FFFFFF" ${st(1.6)}/>` : '') + '</g>';
        // табличка на столбике у двери (на другом языке — шире, если подпись длиннее)
        const pw = I18N.fitW(Tr(`Тайна старого`), 7.5, 64, 10);
        p.base += `<path d="M${x + w + 18} ${y + h + 2} V${y + h - 18}" stroke="#8A5A2E" stroke-width="4"/><rect x="${x + w + 30 - pw / 2}" y="${y + h - 40}" width="${pw}" height="24" rx="4" fill="#E9D2A8" ${st(2.2)}/>` +
          `<text x="${x + w + 30}" y="${y + h - 30}" text-anchor="middle" font-family="Nunito, system-ui, sans-serif" font-weight="900" font-size="7.5" fill="${O}">${Tr(`Тайна старого`)}</text><text x="${x + w + 30}" y="${y + h - 21}" text-anchor="middle" font-family="Nunito, system-ui, sans-serif" font-weight="900" font-size="7.5" fill="${O}">${Tr(`Мурграда`)}</text>`; }
      p.base += res(Tr('Медведь Медок'), 1214, 186) + res(Tr('Барашек Кудряш'));
      // овечки пасутся (живой слой: жуют и покачиваются)
      p.live += [[1345, 166], [1420, 128]].map(([sx, sy], i) => `<g class="graze" style="animation-delay:${i * 1.7}s">${Art.contact(sx, sy + 2, 12, 3)}${[[-6, -8], [0, -11], [6, -8], [-3, -4], [4, -4]].map(([a, b]) => `<circle cx="${sx + a}" cy="${sy + b}" r="5" fill="#FFFFFF" ${st(1.6)}/>`).join('')}<ellipse cx="${sx + 11}" cy="${sy - 7}" rx="4" ry="5" fill="#4A3B44" ${st(1.4)}/><path d="M${sx - 5} ${sy - 2} v4 M${sx + 5} ${sy - 2} v4" ${st(2)}/></g>`).join('');
      p.base += pine(1118, 60, 13) + pine(1146, 36, 11) + pine(1424, 40, 12) + pine(1212, 84, 9);
      // берёзовая рощица и полянка с цветами на левом склоне
      T(p, 1124, 146, 10, 'birch'); T(p, 1142, 160, 8, 'birch'); T(p, 1106, 168, 7, 'birch'); p.base += Art.bed(1232, 92, 30, 11, 2); }

    // ===== Парк у пруда: продолжение парка с фонтаном — пруд с утками и кувшинками, отражения, мостик, скамейки =====
    { const p = part(226, 430), cx = 898, cy = 330;
      p.base += 
        // живая изгородь по краю парка с проходами к дорожке, клумбы у входов
        [[746, 246, 870, 246], [926, 246, 1050, 246], [746, 410, 860, 410], [936, 410, 1050, 410], [744, 258, 744, 398], [1052, 258, 1052, 320], [1052, 346, 1052, 398]].map(a => Art.hedge(...a)).join('') +
        `<ellipse cx="${cx}" cy="${cy}" rx="146" ry="76" fill="none" stroke="#F3E6CC" stroke-width="14"/><ellipse cx="${cx}" cy="${cy}" rx="146" ry="76" fill="none" stroke="#2B1F35" stroke-width="1.5" opacity=".12"/>` +
        `<path d="M1006 342 Q1036 346 1062 350" stroke="${ny ? '#D8E8F5' : '#8FC9E8'}" stroke-width="16" fill="none"/><path d="M1006 342 Q1036 346 1062 350" stroke="${O}" stroke-width="20" fill="none" opacity=".14"/>` +
        // пруд: вода, дно глубже к середине, светлая кромка у берега
        `<ellipse cx="${cx + 2}" cy="${cy + 3}" rx="118" ry="60" fill="#2B1F35" opacity=".12"/><ellipse cx="${cx}" cy="${cy}" rx="117" ry="59" fill="#E6DCCB" ${st(2)}/><path d="M${cx - 112} ${cy + 4} h.01 M${cx - 96} ${cy + 34} h.01 M${cx - 40} ${cy + 55} h.01 M${cx + 30} ${cy + 56} h.01 M${cx + 92} ${cy + 36} h.01 M${cx + 113} ${cy - 4} h.01 M${cx + 70} ${cy - 50} h.01 M${cx - 20} ${cy - 57} h.01 M${cx - 84} ${cy - 40} h.01" stroke="#B9AC98" stroke-width="5" stroke-linecap="round"/><ellipse cx="${cx}" cy="${cy}" rx="112" ry="54" style="fill:var(--t-water)" ${st(2.2)}/><ellipse cx="${cx}" cy="${cy + 8}" rx="80" ry="32" fill="#1E3F7A" opacity=".12"/><ellipse cx="${cx}" cy="${cy}" rx="112" ry="54" fill="url(#aWater)" pointer-events="none"/><ellipse cx="${cx}" cy="${cy}" rx="106" ry="48" fill="none" stroke="#FFFFFF" stroke-width="7" opacity=".22" pointer-events="none"/>` +
        // камыши у берега: стебли, листья и коричневые початки
        [[786, 306, 1], [1004, 318, -1], [800, 362, 1], [968, 376, -1]].map(([x, y, d]) => `<path d="M${x} ${y} q${-2 * d} -14 ${-1 * d} -22 M${x + 4 * d} ${y} q${1 * d} -12 ${3 * d} -18 M${x + 8 * d} ${y} q${4 * d} -10 ${7 * d} -14 M${x - 3 * d} ${y} q${-6 * d} -8 ${-9 * d} -10" stroke="#3FA885" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M${x - d} ${y - 26} v7 M${x + 3 * d} ${y - 21} v6" stroke="#8A5A2E" stroke-width="4" stroke-linecap="round"/>`).join('') +
        `<path d="M${cx - 100} ${cy - 18} Q${cx - 40} ${cy - 50} ${cx + 60} ${cy - 46}" stroke="#FFFFFF" stroke-width="2.5" fill="none" opacity=".45"/>` +
        // отражения деревьев и ивы в воде (перевёрнутые, полупрозрачные)
        `<g opacity=".22" pointer-events="none"><ellipse cx="830" cy="${cy - 26}" rx="18" ry="11" fill="#2E8A6C"/><ellipse cx="962" cy="${cy - 20}" rx="26" ry="16" fill="#2E8A6C"/><path d="M955 ${cy - 34} q-10 18 -2 30 M968 ${cy - 34} q8 18 0 30" stroke="#2E8A6C" stroke-width="3" fill="none"/></g>`;
      // кувшинки
      p.base += [[846, 352, 1], [872, 366, 0], [950, 358, 1], [990, 330, 0], [818, 318, 0]].map(([x, y, fl]) => `<path d="M${x} ${y} m-9 0 a9 5 0 1 0 1 -1.2 l-9 1.2 z" fill="#5DAE74" ${st(1.6)}/><path d="M${x - 6} ${y - 1} q4 -2 9 0" stroke="#7FCB8F" stroke-width="1.6" fill="none"/>` +
        (fl ? `<circle cx="${x + 3}" cy="${y - 3}" r="3.2" fill="#F2A3B5" stroke="${O}" stroke-width="1.3"/><circle cx="${x + 3}" cy="${y - 3}" r="1.2" fill="#F5C04A"/>` : '')).join('');
      // мостки для рыбалки
      p.base += `<g class="tobj pondfish" data-o="pondfish">${Art.contact(888, 392, 24, 4)}<rect x="866" y="374" width="44" height="12" rx="2" fill="#C98A4B" ${st(2.4)}/><rect x="866" y="374" width="44" height="12" fill="url(#aGrain)" pointer-events="none"/><path d="M872 386 v8 M904 386 v8" stroke="#8A5A2E" stroke-width="4"/>` +
        `<path d="M902 374 l14 -24" stroke="#8A5A2E" stroke-width="2.5"/><path d="M916 350 q4 14 2 24" stroke="${O}" stroke-width="1" fill="none"/><circle cx="918" cy="374" r="2.5" fill="#E86A86" ${st(1)}/></g>`;
      // мостик через ручей
      p.base += `<g>${Art.contact(1034, 356, 26, 4)}<path d="M1010 356 Q1034 330 1058 356" fill="none" stroke="#C98A4B" stroke-width="10"/><path d="M1010 356 Q1034 330 1058 356" fill="none" ${st(2)}/><path d="M1010 340 Q1034 318 1058 340" fill="none" stroke="#8A5A2E" stroke-width="3"/>` +
        `<path d="M1016 350 V337 M1026 342 V326 M1034 340 V323 M1042 342 V326 M1052 350 V337" stroke="#8A5A2E" stroke-width="2.5"/></g>`;
      p.base += bench(774, 270) + bench(980, 406) + bench(820, 410) + res(Tr('Енот Шнырь'), 1008, 280, true) +
        // мольберт художника
        `<g>${Art.contact(990, 282, 10, 3)}<path d="M984 282 l6 -26 l6 26 M990 256 v26" ${st(2)}/><rect x="980" y="258" width="20" height="16" rx="1.5" fill="#FFFFFF" ${st(2)}/><path d="M983 270 q6 -8 14 -2" stroke="#8FC9E8" stroke-width="3" fill="none"/><circle cx="986" cy="263" r="2" fill="#F5C04A"/></g>` +
        res(Tr('Утка Кряк-Кряк'));
      // утки плавают туда-обратно (живой слой: transform), рябь расходится кругами
      p.live += [[860, 312, 0, ''], [930, 342, 4, ' d2'], [948, 349, 4.6, ' d2 small']].map(([x, y, dl, cls]) => `<g class="duck${cls}" style="animation-delay:-${dl}s;transform-origin:${x}px ${y}px"><ellipse cx="${x + 2}" cy="${y + 2}" rx="15" ry="4.5" fill="none" stroke="#FFFFFF" stroke-width="1.4" opacity=".55"/>${Art.contact(x + 2, y + 2, 11, 3)}<path d="M${x - 9} ${y} q0 -8 10 -7 h4 q2 -7 8 -5 q4 2 2 6 l5 1 l-5 2 q0 6 -9 7 q-12 1 -15 -4 z" fill="#FFFFFF" ${st(1.8)}/><circle cx="${x + 13}" cy="${y - 9}" r="1" fill="${O}"/><path d="M${x - 4} ${y - 3} q4 -3 8 0" stroke="#D8D2E0" stroke-width="1.6" fill="none"/></g>`).join('') +
        [[880, 336], [940, 316], [836, 336]].map(([x, y], i) => `<ellipse class="ripple" style="animation-delay:${(i * 1.3).toFixed(1)}s;transform-origin:${x}px ${y}px" cx="${x}" cy="${y}" rx="12" ry="4" fill="none" stroke="#FFFFFF" stroke-width="1.6"/>`).join('') +
        `<g class="glint">${[[800, 300], [960, 360]].map(([x, y]) => `<path d="M${x} ${y} q8 -4 16 0" stroke="#fff" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".7"/>`).join('')}</g>`; // правки 3.1: одна анимация на группу
      // ива у воды и деревья вокруг
      p.base += `<g class="cast-t">${Art.contact(974, 304, 28, 7)}</g>${Art.contact(967, 302, 10, 3)}<path d="M967 302 V266 M967 280 l-8 -8 M967 276 l9 -7" stroke="${O}" stroke-width="7" stroke-linecap="round"/><path d="M967 301 V267 M967 280 l-8 -8 M967 276 l9 -7" stroke="#8A5A2E" stroke-width="4" stroke-linecap="round"/>`;
      // ива: купол кроны и свисающие до воды ветви-пряди (контур + зелень + светлые пряди)
      { const strands = [938, 946, 954, 962, 970, 978, 986, 994].map((x, i) => `M${x} ${270 + (i % 2) * 3} q${i < 4 ? -3 : 3} 14 ${i < 4 ? -1 : 1} ${26 + (i % 3) * 4}`).join(` `);
        p.live += `<g class="sway" style="transform-origin:967px 300px"><path d="M934 276 Q938 246 967 242 Q996 246 1000 276 Q967 268 934 276 Z" fill="#4E9E6A" ${st(2.2)}/><path d="${strands}" stroke="${O}" stroke-width="5.4" fill="none" stroke-linecap="round"/><path d="${strands}" stroke="#5DAE74" stroke-width="3.2" fill="none" stroke-linecap="round"/>` +
          `<path d="M944 262 Q955 250 970 249" stroke="#B8E3A8" stroke-width="3" fill="none" opacity=".9"/><path d="M950 276 q-1 10 1 18 M974 275 q2 10 0 20" stroke="#A8E0B4" stroke-width="1.6" fill="none" opacity=".9"/>${ny ? `<path d="M940 262 Q967 236 994 262 Q967 252 940 262 Z" fill="#FFFFFF" ${st(1.4)}/>` : ''}</g>`; }
      T(p, 760, 300, 13); T(p, 1040, 262, 12); T(p, 832, 252, 11); T(p, 1040, 400, 11);
      lamp(p, 744, 420); lamp(p, 1052, 420); }

    // ===== Улица Флюгеров: три разных домика жителей, огород, клумбы, сарай, бельё между столбами, флюгеры, палисадники =====
    { const p = part(226, 430);
      // флюгер на шпиле: петушок, кот или стрелка (живой слой — поворачивается на ветру)
      const VANE = { rooster: c => `<path d="M-9 -2 q0 -7 6 -8 q1 -5 5 -5 q4 0 4 4 l4 1 l-4 2 q0 6 -5 8 q6 -2 8 -7 q3 6 -2 10 z" fill="${c}" ${st(1.4)}/><path d="M1 -15 l1 -3 l2 2" stroke="#E2453C" stroke-width="2" fill="none"/>`,
        cat: c => `<path d="M-9 0 q-3 -6 2 -7 q2 -4 6 -4 l2 -4 l2 4 l2 -4 l2 4 q4 2 3 7 z" fill="${c}" ${st(1.4)}/><path d="M-9 0 q-5 -4 -3 -10" stroke="${O}" stroke-width="2" fill="none"/>`,
        fish: c => `<path d="M-10 -4 q8 -8 16 0 q-8 8 -16 0 z M6 -4 l6 -5 v10 z" fill="${c}" ${st(1.4)}/><circle cx="-6" cy="-5" r="1.1" fill="${O}"/><path d="M-2 -8 q2 4 0 8" stroke="${O}" stroke-width="1" fill="none" opacity=".5"/>`, // полировка A: флюгер-рыбка
        arrow: c => `<path d="M-11 -2 h18 l-4 -4 M7 -2 l-4 4" stroke="${O}" stroke-width="2.2" fill="none" stroke-linecap="round"/><path d="M-11 -6 l-4 4 l4 4 z" fill="${c}" ${st(1.2)}/>` };
      const vane = (x, y, kind, c) => `<g class="tobj vane2" data-o="vane2" style="transform-origin:${x}px ${y}px"><path d="M${x} ${y + 2} V${y - 16}" ${st(2.2)}/><path d="M${x - 4} ${y - 6} h8 M${x} ${y - 10} v.01" stroke="${O}" stroke-width="1.4"/><circle cx="${x}" cy="${y - 17}" r="1.8" fill="#F5C04A" ${st(1)}/><g transform="translate(${x} ${y - 20})">${VANE[kind](c)}</g></g>`;
      const chimney = (x, y, h = 18) => `<rect x="${x}" y="${y}" width="11" height="${h}" fill="#B65A48" ${st(2.2)}/><path d="M${x} ${y + 6} h11 M${x} ${y + 12} h11 M${x + 5} ${y} v6 M${x + 3} ${y + 6} v6 M${x + 8} ${y + 12} v${h - 12}" stroke="#8A3F30" stroke-width="1"/><rect x="${x - 2}" y="${y - 3}" width="15" height="4" rx="1" fill="#8A4A32" ${st(1.6)}/>`;
      // дом: стены с фактурой, каменный цоколь, водосток, крыша с рядами дранки и тенью под свесом, труба, дверь со ступеньками и фонарём
      const puffs = [], house = o => { const { x, w, h, wall, roof, tex, door } = o, y = 418 - h; let s = `<g class="cast"><rect x="${x + 4}" y="${y + 4}" width="${w}" height="${h}" rx="3" fill="#2B1F35"/></g>${Art.contact(x + w / 2 + 3, 421, w * .6, 6)}`;
        let rp, top; // контур крыши
        if (o.roofKind === 'hip'){ rp = `M${x - 8} ${y + 2} L${x + 16} ${y - 30} H${x + w - 16} L${x + w + 8} ${y + 2} Z`; top = `M${x + 16} ${y - 30} H${x + w - 16} L${x + w / 2} ${y - 8} Z`; }
        else if (o.roofKind === 'step'){ rp = `M${x - 4} ${y + 2} V${y - 8} H${x + 10} V${y - 20} H${x + 22} V${y - 32} H${x + w - 22} V${y - 20} H${x + w - 10} V${y - 8} H${x + w + 4} V${y + 2} Z`; top = `M${x + 22} ${y - 32} H${x + w / 2} V${y + 2} H${x - 4} V${y - 8} H${x + 10} V${y - 20} H${x + 22} Z`; }
        else { rp = `M${x - 8} ${y + 2} L${x + w / 2} ${y - 34} L${x + w + 8} ${y + 2} Z`; top = `M${x + w / 2} ${y - 34} L${x - 8} ${y + 2} H${x + w / 2} Z`; }
        // игра 2.3: труба стоит на скате — низ по линии крыши (roofY), рисуется после крыши; дым всех труб улицы — одна группа
        const roofY = X => o.roofKind === 'hip' ? (X < x + 16 ? y + 2 - (X - x + 8) * 32 / 24 : X > x + w - 16 ? y - 30 + (X - x - w + 16) * 32 / 24 : y - 30)
          : X <= x + w / 2 ? y + 2 - (X - x + 8) * 36 / (w / 2 + 8) : y - 34 + (X - x - w / 2) * 36 / (w / 2 + 8);
        s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${wall}" ${st()}/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${tex})" pointer-events="none"/>` +
          `<rect x="${x + 1.5}" y="${416 - 9}" width="${w - 3}" height="9" fill="#B9AC98"/><path d="M${x + 1.5} ${416 - 9} H${x + w - 1.5} M${x + 12} 407 v9 M${x + 30} 407 v9 M${x + w - 14} 407 v9 M${x + w - 34} 407 v9" stroke="#8E826F" stroke-width="1.2"/>` + Art.side(x, y, w, h, 0, 1) +
          `<path d="${rp}" fill="${roof}" ${st()}/><path d="${rp}" fill="url(#aShingle)" pointer-events="none"/>` + Art.top(top, .55) + `<rect x="${x}" y="${y + 2}" width="${w}" height="8" fill="url(#aAO)" pointer-events="none"/>` +
          (o.chimney ? (() => { const [cx, ct] = o.chimney, c = Art.chimney(cx, 11, roofY(cx), roofY(cx + 11), Math.min(ct, roofY(cx) - 10)); puffs.push(c.puffs); return c.base; })() : '') +
          `<path d="M${x + w - 3} ${y + 3} V412 q0 4 4 4" stroke="#9AA3B5" stroke-width="3" fill="none"/><path d="M${x + w - 3} ${y + 3} V412 q0 4 4 4" stroke="${O}" stroke-width="1" fill="none" opacity=".5"/>`;
        for (const [wx, wy, ww, wh] of o.wins) s += win(p, x + wx, y + wy, ww || 16, wh || 18, o.shut, wy > 30);
        if (o.dormer){ const dx = x + w / 2 - 10, dy = y - 26; s += `<rect x="${dx}" y="${dy}" width="20" height="20" fill="${wall}" ${st(2)}/><path d="M${dx - 4} ${dy + 1} L${dx + 10} ${dy - 10} L${dx + 24} ${dy + 1} Z" fill="${roof}" ${st(2)}/>` + win(p, dx + 4, dy + 4, 12, 13); }
        if (o.round){ const cx = x + w / 2, cy = y - 16; s += `<circle cx="${cx}" cy="${cy}" r="7" style="fill:var(--t-win)" ${st(2)}/><path d="M${cx - 7} ${cy} h14 M${cx} ${cy - 7} v14" stroke="${O}" stroke-width="1.2"/>`; p.light.wins.push([cx, cy]); p.light.winR.push(['c', cx, cy, 6]); }
        if (o.balcony){ const [bx, by, bw] = o.balcony; s += `<rect x="${x + bx}" y="${y + by}" width="${bw}" height="5" fill="#C9BDB0" ${st(1.8)}/><path d="M${x + bx + 2} ${y + by} v-11 ${Array.from({ length: Math.floor(bw / 5) }, (_, i) => `M${x + bx + 4 + i * 5} ${y + by} v-11`).join(' ')} M${x + bx} ${y + by - 11} h${bw}" stroke="${O}" stroke-width="1.6"/>`; }
        const dx = x + o.doorX - 9; s += `<rect x="${dx - 6}" y="416" width="30" height="5" rx="1.5" fill="#D9CBB4" ${st(1.6)}/><rect x="${dx - 3}" y="412" width="24" height="5" rx="1.5" fill="#E8DDCB" ${st(1.4)}/>` +
          `<path d="M${dx} 412 v-24 a9 9 0 0 1 18 0 v24 z" fill="${door}" ${st(2.4)}/><path d="M${dx + 4} 396 h10 M${dx + 4} 404 h10" stroke="${Art.dark(door, .3)}" stroke-width="1.4"/><path d="M${dx} 412 v-24 a9 9 0 0 1 18 0 v24 z" fill="url(#aSide)" pointer-events="none"/><circle cx="${dx + 14}" cy="401" r="1.7" fill="#F5C04A" ${st(.8)}/>` +
          `<path d="M${dx + 22} 386 h4 v3" ${st(1.4)} fill="none"/><rect x="${dx + 23.5}" y="389" width="5" height="7" rx="1.5" fill="#FFE08A" ${st(1.4)}/>` +
          (ny ? `<path d="M${x - 8} ${y + 2} L${x + w + 8} ${y + 2} l-6 6 q-${w / 2} -9 -${w + 4} 0 z" fill="#FFFFFF" ${st(1.6)}/>` : '');
        p.light.doorLamps.push([dx + 26, 392, 424]);
        p.live += vane(o.vane[0], o.vane[1], o.vane[2], o.vane[3]);
        return s; };
      // за домами — только трава и пара кустов (огород и сарай переехали на землю мыса, к домику смотрителя); бельё между двумя столбиками
      p.base += Art.shrub(1200, 268, 7, true) + Art.shrub(1240, 262, 6, false, 2) +
        [[1336, 300], [1380, 300]].map(([x, y]) => `${Art.contact(x + 2, y, 5, 1.8)}<path d="M${x} ${y} V${y - 30}" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M${x} ${y} V${y - 30}" stroke="#C98A4B" stroke-width="2.6" stroke-linecap="round"/>`).join('');
      p.base += house({ x: 1106, w: 80, h: 98, wall: '#F3E6CC', roof: '#E86A86', tex: 'aSiding', door: '#5B4BC4', shut: '#8FC9E8', doorX: 54, wins: [[10, 18], [52, 18], [10, 54]], dormer: true, chimney: [1164, 296, 20], vane: [1146, 282, 'rooster', '#F5C04A'] }) +
        house({ x: 1204, w: 114, h: 112, wall: '#CFE3F2', roof: '#5B4BC4', tex: 'aBrick', door: '#E2453C', shut: '#F5C04A', doorX: 57, wins: [[12, 18], [49, 18], [86, 18], [12, 62], [86, 62]], balcony: [40, 46, 34], roofKind: 'hip', chimney: [1288, 256, 26], vane: [1261, 276, 'cat', '#2B1F35'] }) +
        house({ x: 1340, w: 84, h: 82, wall: '#F6D7C4', roof: '#3FA885', tex: 'aPlaster', door: '#8A5A2E', shut: '#E86A86', doorX: 42, wins: [[10, 16], [58, 16], [10, 46], [58, 46]], round: true, roofKind: 'step', vane: [1382, 302, 'fish', '#8FC9E8'] });
      if (puffs.join('')) p.live += `<g class="smoke3">${puffs.join('')}</g>`;
      // палисадники: низкие заборчики и кусты у дверей
      p.base += [1100, 1196, 1328].map(x => `<path d="M${x} 412 h12 M${x + 2} 404 v14 M${x + 6} 404 v14 M${x + 10} 404 v14" stroke="#FFFFFF" stroke-width="3"/><path d="M${x} 412 h12" ${st(1.2)}/>`).join('');
      // бельё на верёвке между двумя столбиками (качается на ветру) — можно потрогать
      p.live += `<g class="tobj laundry" data-o="laundry"><path d="M1336 272 Q1358 282 1380 272" stroke="${O}" stroke-width="1.6" fill="none"/>` + [[1342, '#E86A86', 10], [1355, '#8FC9E8', 9], [1367, '#F5C04A', 8]].map(([x, c, w], i) =>
        `<g class="cloth" style="transform-origin:${x + w / 2}px 277px;animation-delay:${(i * .4).toFixed(1)}s"><rect x="${x}" y="276" width="${w}" height="${12 - i}" rx="1.5" fill="${c}" ${st(1.4)}/><path d="M${x + 2} 276 v-2 M${x + w - 2} 276 v-2" stroke="${O}" stroke-width="1.2"/></g>`).join('') + '</g>';
      p.base += res(Tr('Гусыня Гагуша')) + res(Tr('Бобр Грызь'), 1330, 418, true) +
        `<g>${Art.contact(1312, 418, 12, 3)}<path d="M1302 418 v-10 h20 v10" fill="#8C7FE0" ${st(2)}/><circle cx="1312" cy="402" r="6" fill="#F5C04A" ${st(2)}/><path d="M1312 396 v-4 M1312 408 v4 M1306 402 h-4 M1318 402 h4" ${st(1.6)}/></g>`;
      T(p, 1428, 318, 9); lamp(p, 1104, 248); }


    // ===== Набережная: лодочный сарай, сети, бочки, дощатый настил, чайки =====
    { const p = part(448, 676);
      p.base += `<rect x="736" y="600" width="324" height="58" fill="#C98A4B" ${st()}/><rect x="736" y="600" width="324" height="58" fill="url(#aGrain)" pointer-events="none"/>` +
        `<path d="${Array.from({ length: 13 }, (_, i) => `M${760 + i * 24} 600 V658`).join(' ')}" stroke="#8A5A2E" stroke-width="1.6" opacity=".6"/><rect x="736" y="600" width="324" height="8" fill="url(#aAO)" pointer-events="none"/>`;
      // лодочный сарай
      { const x = 752, y = 500, w = 120, h = 96; p.base += `<g class="tobj boatrent" data-o="boatrent"><g class="cast">${Art.contact(x + w / 2, y + h + 4, w * .6, 6)}</g><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#8FB8D6" ${st()}/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#aBoards)" pointer-events="none"/>` + Art.side(x, y, w, h, 0, 1) +
          `<path d="M${x - 10} ${y + 2} L${x + w / 2} ${y - 34} L${x + w + 10} ${y + 2} Z" fill="#E2453C" ${st()}/>` + Art.top(`M${x + w / 2} ${y - 34} L${x - 10} ${y + 2} H${x + w / 2} Z`, .6) +
          `<path d="M${x + 30} ${y + h} V${y + 40} Q${x + w / 2} ${y + 22} ${x + w - 30} ${y + 40} V${y + h} Z" fill="#4A3B6E" ${st(2.4)}/><path d="M${x + 36} ${y + h - 8} q24 -10 48 0" stroke="#F08A4B" stroke-width="6" fill="none"/>` +
          sign(x + w / 2, y + 16, 64, Tr('Лодки'), '#FFF8E6', 11) +
          // полировка 2: каменный цоколь, водосток, тень под свесом, вёсла у стены, спасательный круг
          `<rect x="${x + 1.5}" y="${y + h - 8}" width="28" height="7" fill="#B9AC98"/><rect x="${x + w - 29.5}" y="${y + h - 8}" width="28" height="7" fill="#B9AC98"/><rect x="${x}" y="${y + 2}" width="${w}" height="8" fill="url(#aAO)" pointer-events="none"/>` +
          `<path d="M${x + w - 3} ${y + 3} V${y + h - 3} q0 3 3 3" stroke="#9AA3B5" stroke-width="3" fill="none"/><path d="M${x + 8} ${y + h - 2} l6 -44 M${x + 14} ${y + h - 2} l2 -44" stroke="#8A5A2E" stroke-width="2.6" stroke-linecap="round"/>` +
          `<circle cx="${x + w - 14}" cy="${y + 60}" r="7" fill="none" stroke="${O}" stroke-width="5.6"/><circle cx="${x + w - 14}" cy="${y + 60}" r="7" fill="none" stroke="#FFFFFF" stroke-width="3.6" stroke-dasharray="5.5 5.5"/><circle cx="${x + w - 14}" cy="${y + 60}" r="7" fill="none" stroke="#E2453C" stroke-width="3.6" stroke-dasharray="5.5 5.5" stroke-dashoffset="5.5"/>` + `</g>`; p.light.winR.push(['r', x + 34, y + 44, 52, 40]); p.light.doorLamps.push([x + w - 16, y + 40, y + h + 6]); }
      // сети на шестах, бочки, ящики, бухта каната
      p.base += `${Art.contact(902, 601, 6, 2)}${Art.contact(962, 601, 6, 2)}<path d="M900 600 V540 M960 600 V540" ${st(3)}/><path d="M900 546 Q930 590 960 546" fill="#B8E3F0" fill-opacity=".35" stroke="${O}" stroke-width="2"/><path d="M908 556 L952 556 M912 568 L948 568 M918 580 L942 580 M914 548 L922 584 M930 550 V590 M946 548 L938 584" stroke="${O}" stroke-width="1" opacity=".55"/>` +
        [[990, 594, '#C98A4B'], [1012, 596, '#B07A48']].map(([x, y, c]) => `${Art.contact(x, y + 2, 11, 3)}<rect x="${x - 9}" y="${y - 22}" width="18" height="22" rx="5" fill="${c}" ${st(2.2)}/><path d="M${x - 9} ${y - 15} h18 M${x - 9} ${y - 7} h18" stroke="#5A3F2E" stroke-width="2"/>`).join('') +
        `${Art.contact(1042, 598, 14, 3)}<rect x="1030" y="576" width="24" height="20" fill="#E3C27A" ${st(2.2)}/><path d="M1030 576 l24 20 M1054 576 l-24 20" stroke="#8A5A2E" stroke-width="2"/>` +
        /* полировка A: бухта каната лежит на настиле — витки, тень, хвостик; канат от столбика к столбику над водой */ `${Art.contact(886, 598, 12, 3)}<ellipse cx="884" cy="593" rx="10" ry="6" fill="#E9D2A8" ${st(1.6)}/><path d="M877 593 a7 4 0 1 0 14 0 a7 4 0 1 0 -14 0 M881 593 a3 1.8 0 1 0 6 0" fill="none" stroke="#B89A66" stroke-width="1.4"/><path d="M893 595 q6 3 10 1" stroke="#E9D2A8" stroke-width="2.6" fill="none" stroke-linecap="round"/>` + `<path d="M780 646 Q815 660 850 646 Q925 662 1000 646" fill="none" stroke="#C9A877" stroke-width="2" opacity=".9"/>`;
      // столбики у воды с чайками (чайка вертит головой) и летающие чайки
      const gull = (x, y, cls = '') => `<g class="tobj gull${cls}" data-o="gull"><path d="M${x - 8} ${y} q2 -9 10 -8 q6 -4 9 1 l5 1 l-5 1 q-2 6 -9 6 z" fill="#FFFFFF" ${st(1.6)}/><path d="M${x - 6} ${y - 3} q-5 -2 -8 1 l6 2" fill="#A79FB5" ${st(1.2)}/><circle cx="${x + 7}" cy="${y - 6}" r="1" fill="${O}"/><path d="M${x + 13} ${y - 6} l4 1 l-4 1 z" fill="#F5C04A"/></g>`;
      p.base += [[780, 662], [850, 662], [1000, 662]].map(([x, y]) => `<ellipse cx="${x}" cy="${y + 8}" rx="9" ry="3" fill="none" stroke="#FFFFFF" stroke-width="1.6" opacity=".7"/><rect x="${x - 4}" y="${y - 18}" width="8" height="26" rx="2" fill="#8A5A2E" ${st(2)}/>`).join('');
      p.live += gull(780, 644) + gull(1000, 644, ' look');
      p.live += [[905, 482, 0], [1020, 490, 3.5]].map(([x, y, d]) => `<g class="fly" style="animation-delay:-${d}s"><path d="M${x - 12} ${y} q6 -7 12 0 q6 -7 12 0" stroke="${O}" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`).join('');
      p.base += res(Tr('Выдра Плюх')); p.light.moon = [[1140, 684, 742]]; // полировка A: лунная дорожка на воде
      // тележка с мороженым под зонтиком и деревья у дороги
      p.base += `<g>${Art.contact(980, 540, 26, 5)}<rect x="958" y="508" width="44" height="28" rx="4" fill="#FFFFFF" ${st()}/><rect x="958" y="508" width="44" height="28" rx="4" fill="url(#aStripeV)" pointer-events="none"/>` + Art.side(958, 508, 44, 28, 4, .8) +
        `<circle cx="966" cy="538" r="6" fill="#8A5A2E" ${st(2)}/><circle cx="994" cy="538" r="6" fill="#8A5A2E" ${st(2)}/><path d="M980 508 V472" ${st(2.4)}/>` +
        `<path d="M952 478 Q980 452 1008 478 Z" fill="#E86A86" ${st(2.4)}/><path d="M966 478 Q980 456 994 478" fill="#FFFFFF" opacity=".8"/><path d="M952 478 Q980 452 1008 478 Z" fill="none" ${st(2.4)}/>` +
        [[966, '#F2A3B5'], [978, '#F5C04A'], [990, '#8FC9E8']].map(([x, c]) => `<path d="M${x - 3} 506 l3 8 l3 -8 z" fill="#E3C27A" stroke="${O}" stroke-width="1.2"/><circle cx="${x}" cy="503" r="4" fill="${c}" stroke="${O}" stroke-width="1.4"/>`).join('') + sign(980, 524, 60, Tr('Мороженое'), '#FFF8E6', 8.5) + '</g>';
      T(p, 900, 486, 12); T(p, 1042, 484, 11);
      lamp(p, 744, 646); lamp(p, 1052, 646); }

    // ===== Мыс с маяком: скалы, большой маяк (ночью вращается луч), домик смотрителя, длинный причал для рыбалки =====
    { const p = part(448, 780), lx = 1372;
      // скала под маяком: камни-многогранники — светлая грань слева сверху, тёмная справа снизу; о подножие бьётся пена
      { const R = [[1296, 700, 30, 24], [1326, 676, 34, 34], [1366, 664, 40, 30], [1410, 672, 34, 32], [1430, 704, 22, 22], [1346, 712, 40, 22], [1392, 714, 36, 20]];
        p.base += Art.contact(1372, 724, 84, 12, .9) + `<path d="M1282 714 Q1290 668 1318 652 L1344 640 H1404 L1432 650 L1446 664 V724 Q1400 736 1360 730 Q1310 734 1282 714 Z" fill="#7A6F8E" ${st()}/><path d="M1292 700 Q1300 668 1320 656 L1344 646 H1400 L1420 654 Q1380 652 1350 662 Q1316 676 1292 700 Z" fill="#9C93A8"/>` + R.map(([x, y, w, h]) => `<path d="M${x - w / 2} ${y + h / 2} L${x - w / 2 + 4} ${y - h / 4} L${x - w / 6} ${y - h / 2} L${x + w / 3} ${y - h / 2 + 3} L${x + w / 2} ${y - h / 8} L${x + w / 2 - 3} ${y + h / 2} Z" fill="#9C93A8" ${st(2.4)}/>` +
          `<path d="M${x - w / 2 + 4} ${y - h / 4} L${x - w / 6} ${y - h / 2} L${x + w / 3} ${y - h / 2 + 3} L${x + w / 8} ${y - h / 10} L${x - w / 4} ${y} Z" fill="#C3BCCD"/>` +
          `<path d="M${x + w / 8} ${y - h / 10} L${x + w / 3} ${y - h / 2 + 3} L${x + w / 2} ${y - h / 8} L${x + w / 2 - 3} ${y + h / 2} L${x + w / 6} ${y + h / 2} Z" fill="#7A6F8E"/>` +
          `<path d="M${x - w / 2} ${y + h / 2} L${x - w / 2 + 4} ${y - h / 4} L${x - w / 6} ${y - h / 2} L${x + w / 3} ${y - h / 2 + 3} L${x + w / 2} ${y - h / 8} L${x + w / 2 - 3} ${y + h / 2} Z" fill="none" ${st(2.4)}/>`).join('') +
          `<path d="M1352 668 q4 -4 9 -2 M1398 670 q5 -3 10 0" stroke="#7FCB8F" stroke-width="4" stroke-linecap="round" fill="none"/>`;
        p.live += `<path class="foam" d="M1276 716 q8 -6 16 0 q8 -8 18 0 q10 -6 20 2 q12 -6 22 0 q12 -6 24 0 q12 -8 24 0 q10 -6 22 0 q8 -4 16 2" stroke="#FFFFFF" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>` +
          [[1286, 708], [1440, 716], [1360, 726]].map(([x, y], i) => `<circle class="splash" style="animation-delay:${(i * 1.1).toFixed(1)}s" cx="${x}" cy="${y}" r="4" fill="#FFFFFF"/>`).join('') +
          // отражение маяка в воде: полосы покачиваются (transform)
          // мягкое отражение маяка: короткие горизонтальные мазки, разбитые рябью, к низу бледнее — без жёстких краёв
          `<g class="refl" pointer-events="none">` + [[734, 30, '#FFFFFF', .2], [740, 26, '#E2453C', .16], [747, 28, '#FFFFFF', .15], [754, 22, '#E2453C', .12], [761, 24, '#FFFFFF', .1], [768, 16, '#E2453C', .08], [775, 14, '#F5C04A', .07]].map(([y, w, c, o], i) =>
            `<path d="M${1372 - w / 2 + (i % 2 ? 3 : -2)} ${y} h${w * .55} M${1372 + w * .12 + (i % 2 ? 2 : 0)} ${y} h${w * .4}" stroke="${c}" stroke-width="4" stroke-linecap="round" opacity="${o}"/>`).join('') + '</g>'; }      // маяк: сужается кверху, красные полосы, галерея, фонарь, купол
      { const by = 652, ty = 500; p.base += `<g class="tobj lighthouse" data-o="lighthouse">${Art.contact(lx + 6, by + 2, 34, 7)}<path d="M${lx - 26} ${by} L${lx - 16} ${ty} H${lx + 16} L${lx + 26} ${by} Z" fill="#FFFFFF" ${st()}/>` +
          [0, 1, 2].map(i => { const a = by - 28 - i * 46, b = a - 20, wa = 26 - (by - a) * 10 / (by - ty), wb = 26 - (by - b) * 10 / (by - ty); return `<path d="M${f(lx - wa)} ${a} L${f(lx - wb)} ${b} H${f(lx + wb)} L${f(lx + wa)} ${a} Z" fill="#E2453C"/>`; }).join('') +
          `<path d="M${lx - 26} ${by} L${lx - 16} ${ty} H${lx + 16} L${lx + 26} ${by} Z" fill="url(#aSide)" ${st()}/>` +
          `<path d="M${lx - 6} ${by} v-16 a6 6 0 0 1 12 0 v16 z" fill="#4A3B6E" ${st(2)}/><path d="M${lx - 4} ${by - 70} v-10 a4 4 0 0 1 8 0 v10 z" fill="#8FC9E8" ${st(1.8)}/>` +
          `<rect x="${lx - 24}" y="${ty - 6}" width="48" height="8" rx="2" fill="#4A3B6E" ${st(2.4)}/><path d="M${lx - 22} ${ty - 6} V${ty - 14} M${lx + 22} ${ty - 6} V${ty - 14} M${lx - 22} ${ty - 14} H${lx + 22}" ${st(1.8)}/>` +
          `<rect x="${lx - 13}" y="${ty - 32}" width="26" height="26" rx="3" fill="#F5C04A" ${st(2.4)}/><path d="M${lx - 4} ${ty - 32} V${ty - 6} M${lx + 5} ${ty - 32} V${ty - 6}" stroke="${O}" stroke-width="1.6"/><path d="M${lx - 10} ${ty - 28} l6 18" stroke="#FFFFFF" stroke-width="2.5" opacity=".6"/>` +
          `<path d="M${lx - 17} ${ty - 32} Q${lx} ${ty - 54} ${lx + 17} ${ty - 32} Z" fill="#E2453C" ${st(2.4)}/><circle cx="${lx}" cy="${ty - 50}" r="3" fill="#F5C04A" ${st(1.6)}/>` +
          (ny ? `<path d="M${lx - 17} ${ty - 32} Q${lx} ${ty - 54} ${lx + 17} ${ty - 32} q-17 -6 -34 0 z" fill="#FFFFFF" ${st(1.4)}/>` : '') + '</g>';
        // луч: живёт в слое света — виден вечером и ночью и вращается (CSS transform), днём его нет
        p.light.beams.push([lx, ty - 19]);
        p.light.glows.push([lx, ty - 19, 46, .9]); p.light.winR.push(['r', lx - 13, ty - 32, 26, 26]); }
      // домик смотрителя
      { const x = 1270, y = 586, w = 56, h = 62; p.light.doorLamps.push([x + 48, y + 38, y + h + 6]); p.base += `<g class="cast">${Art.contact(x + w / 2, y + h + 3, w * .6, 5)}</g><rect x="${x + 38}" y="${y - 24}" width="10" height="20" fill="#B65A48" ${st(2.2)}/><path d="M${x + 38} ${y - 18} h10 M${x + 38} ${y - 12} h10 M${x + 43} ${y - 24} v6" stroke="#8A3F30" stroke-width="1"/><rect x="${x + 36}" y="${y - 27}" width="14" height="4" rx="1" fill="#8A4A32" ${st(1.5)}/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#F3E6CC" ${st()}/><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#aSiding)" pointer-events="none"/>` + Art.side(x, y, w, h, 0, 1) +
          `<path d="M${x - 6} ${y + 2} L${x + w / 2} ${y - 22} L${x + w + 6} ${y + 2} Z" fill="#2F4A7A" ${st()}/>` + Art.top(`M${x + w / 2} ${y - 22} L${x - 6} ${y + 2} H${x + w / 2} Z`, .6) + win(p, x + 8, y + 14, 14, 16) +
          `<path d="M${x + 32} ${y + h} v-24 a8 8 0 0 1 16 0 v24 z" fill="#E2453C" ${st(2.2)}/><path d="M${x + 32} ${y + h} v-24 a8 8 0 0 1 16 0 v24 z" fill="url(#aSide)" pointer-events="none"/><circle cx="${x + 44}" cy="${y + h - 11}" r="1.5" fill="#F5C04A"/>` +
          // полировка 2: каменный цоколь, ступенька, водосток, кирпичная труба, ставни, фонарь у двери, тень под свесом
          `<rect x="${x + 1.5}" y="${y + h - 7}" width="${w - 3}" height="6" fill="#B9AC98"/><path d="M${x + 12} ${y + h - 7} v6 M${x + 26} ${y + h - 7} v6" stroke="#8E826F" stroke-width="1"/><rect x="${x + 28}" y="${y + h}" width="24" height="4" rx="1.2" fill="#D9CBB4" ${st(1.3)}/>` +
          `<rect x="${x}" y="${y + 2}" width="${w}" height="7" fill="url(#aAO)" pointer-events="none"/><path d="M${x + w - 3} ${y + 3} V${y + h - 3} q0 3 3 3" stroke="#9AA3B5" stroke-width="3" fill="none"/>` +
          `<rect x="${x + 2}" y="${y + 14}" width="5" height="16" rx="1" fill="#8FC9E8" ${st(1.4)}/><rect x="${x + 23}" y="${y + 14}" width="5" height="16" rx="1" fill="#8FC9E8" ${st(1.4)}/>` +
          `<path d="M${x + 51} ${y + 32} h-3 v3" ${st(1.3)} fill="none"/><rect x="${x + 45.5}" y="${y + 35}" width="5" height="7" rx="1.5" fill="#FFE08A" ${st(1.3)}/>` + (ny ? `<path d="M${x - 6} ${y + 2} L${x + w / 2} ${y - 22} L${x + w + 6} ${y + 2} l-5 5 q-${w / 2} -8 -${w + 2} 0 z" fill="#FFFFFF" ${st(1.4)}/>` : ''); }
      p.base += res(Tr('Тюлень Бульк'));
      // фруктовый сад и цветочное поле у дорожки
      // огород с лейкой и садовый сарай — на земле у домика смотрителя; к сараю ведёт протоптанная тропинка
      p.base += `<path d="M1205 488 Q1196 520 1194 562" stroke="#E2D2AE" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/>` + Art.garden(1252, 474, 3, 66) + Art.shed(1188, 458) + Art.bed(1104, 586, 30, 14, 2);
      T(p, 1124, 500, 11, 'fruit'); T(p, 1162, 486, 10, 'fruit'); T(p, 1150, 520, 9, 'fruit');
      // дорожка к маяку, скамейка с видом на море, кусты с цветами, сосны, указатель
      p.base = `<path d="M1094 560 Q1180 548 1214 610 Q1236 654 1300 656 L1352 654" stroke="#A99C88" stroke-width="17" stroke-dasharray="1 8" fill="none" stroke-linecap="round"/><path d="M1094 560 Q1180 548 1214 610 Q1236 654 1300 656 L1352 654" stroke="#E9D2A8" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M1094 560 Q1180 548 1214 610 Q1236 654 1300 656 L1352 654" stroke="#C9AE80" stroke-width="2" stroke-dasharray="3 7" fill="none"/>` + p.base;
      p.base += bench(1150, 616) + pine(1130, 488, 12) + pine(1420, 478, 11) +
        Art.shrub(1236, 524, 8, true) + Art.shrub(1250, 560, 7, false, 1) + Art.shrub(1410, 560, 8, true, 2) +
        `<path d="M1108 560 V530" stroke="#8A5A2E" stroke-width="4"/><path d="M1100 530 h38 l6 6 l-6 6 h-38 z" fill="#E9D2A8" ${st(2)}/><text x="1120" y="539.5" text-anchor="middle" font-family="Nunito, system-ui, sans-serif" font-weight="900" font-size="8" fill="${O}">${Tr(`Маяк`)}</text>`;
      // буй качается на волнах
      p.live += `<g class="boat" style="animation-delay:.8s"><ellipse cx="1110" cy="741" rx="15" ry="4" fill="none" stroke="#FFFFFF" stroke-width="1.6" opacity=".65"/><path d="M1104 742 h12 l-2 9 h-8 z" fill="#E2453C" opacity=".22"/>${Art.contact(1110, 742, 10, 3)}<path d="M1102 740 h16 l-3 -16 h-10 z" fill="#E2453C" ${st(2)}/><path d="M1104 732 h12" stroke="#FFFFFF" stroke-width="3"/><circle cx="1110" cy="721" r="3" fill="#F5C04A" ${st(1.4)}/></g>`;
      // длинный причал в море: доски, сваи, конец причала — место рыбалки
      p.base += `<path d="M1186 664 V770 M1212 664 V770" stroke="#7A5232" stroke-width="6"/><rect x="1180" y="652" width="38" height="96" fill="#C98A4B" ${st()}/><rect x="1180" y="652" width="38" height="96" fill="url(#aGrain)" pointer-events="none"/>` +
        `<path d="${Array.from({ length: 7 }, (_, i) => `M1180 ${664 + i * 12} H1218`).join(' ')}" stroke="#8A5A2E" stroke-width="1.5" opacity=".7"/>` +
        `<g class="tobj capefish" data-o="capefish"><rect x="1166" y="740" width="66" height="22" rx="2" fill="#B07A48" ${st()}/><rect x="1166" y="740" width="66" height="22" fill="url(#aGrain)" pointer-events="none"/>` +
        `<path d="M1222 742 l18 -30" stroke="#8A5A2E" stroke-width="2.5"/><path d="M1240 712 q6 22 2 44" stroke="${O}" stroke-width="1" fill="none"/><circle cx="1242" cy="758" r="3" fill="#E86A86" ${st(1.2)}/>` + sign(1199, 750, 56, Tr('Рыбалка'), '#FFF8E6', 9.5) + '</g>';
      // море востока: пена, блики, лодки
      p.live += `<path d="M720 674 Q760 666 800 674 T880 674 T960 674 T1040 674 T1120 674 T1200 674 T1280 674 T1360 674 T1440 674" stroke="#fff" stroke-width="3" fill="none" opacity=".55" class="foam"/>` +
        TOWN_MAP.glints([[760, 740], [900, 712], [1060, 754], [1260, 744], [1420, 760]].map(([wx, wy]) => `<path d="M${wx} ${wy} q8 -4 16 0" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".7"/>`)) + // правки 3.1
        [[960, 716, '#3FA885', .6], [1290, 760, '#E86A86', 2.1]].map(([bx, by, c, o]) => `<g class="tobj boat" data-o="boat" style="animation-delay:${o}s"><ellipse cx="${bx + 26}" cy="${by + 15}" rx="36" ry="6" fill="none" stroke="#FFFFFF" stroke-width="1.8" opacity=".55"/><path d="M${bx + 7} ${by + 15} H${bx + 45} L${bx + 40} ${by + 26} H${bx + 12} Z" fill="${c}" opacity=".25"/><path d="M${bx + 26} ${by + 18} V${by + 40} L${bx + 40} ${by + 22} Z" fill="#FFFFFF" opacity=".18"/><path d="M${bx} ${by} H${bx + 52} L${bx + 45} ${by + 14} H${bx + 7} Z" fill="${c}" ${st()}/><path d="M${bx + 26} ${by - 2} V${by - 34} L${bx + 46} ${by - 6} Z" fill="#fff" ${st(2.4)}/><path d="M${bx + 26} ${by - 2} V${by - 36}" ${st(3)}/></g>`).join('');
      p.live += `<g class="fly" style="animation-delay:-6s"><path d="M1236 600 q6 -7 12 0 q6 -7 12 0" stroke="${O}" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;
      lamp(p, 1104, 646); lamp(p, 1240, 646); }
    return P; },
  /** «!» над районами, где ждут заказы (по названию района в заказе). */
  bang: { fair:[1000, 30], pond:[1040, 246], cape:[1310, 470], hill:[1300, 8], street:[1266, 250] },
  /** Игра 2.1: по городу гуляют только барашки (жители-прохожие убраны: их не любили, и они грели телефон). Маршрут — узлы дорог,
      туда-обратно; ягнёнок — поменьше. Ночью гуляет один барашек. */
  WALK: [], // жители 2026-12: барашков-жителей в фартуках больше нет — по городу гуляют только коты (на холме по-прежнему пасутся овечки, слой graze)
  SHEEP_SAY: [Tr('Бе-е!'), Tr('Бе-е-е…')],
  /** Сценки с котами (игра 2.1): где происходят и что пишется по нажатию ({n} — имя кота). Награда — City.sceneReward (не больше 5 в сутки).
      cats — сколько котов нужно; kits — котята (соседские); night — бывает и ночью. Одновременно видно 1–2 сценки рядом с тем местом, куда смотрит игрок. */
  SCENES: {
    butterfly:{ at:[318, 362], cats:1, text:Tr('{n} ловит бабочку у фонтана. Бабочка садится на нос — оба очень удивлены.'), winter:Tr('{n} ловит снежинки и каждую пробует на вкус. Холодные!') },
    yarn:{ at:[800, 182], kits:2, text:Tr('Соседские котята гоняют клубок. Клубок пока выигрывает.') },
    fence:{ at:[946, 412], cats:1, text:Tr('{n} сидит на заборе и считает голубей. Сбивается на третьем и начинает заново.') },
    nap:{ at:[1210, 150], cats:1, night:1, text:Tr('{n} спит на скамейке и мурчит во сне. Тсс!') },
    fishing:{ at:[930, 650], cats:1, night:1, text:Tr('{n} рыбачит на пирсе. Поплавок дёрнулся — уши торчком!') },
    kite:{ at:[1170, 566], cats:1, text:Tr('{n} прыгает за хвостиком воздушного змея. Ещё чуть-чуть — и поймает!') } },
  /** Рисунок сценки (в своей маленькой картинке, начало координат — точка сценки). cats — коты для сценки (свои или соседские).
      Коты — те же спрайты, что в городе, но спокойные (still); движение — одна-две CSS-анимации transform на сценку. */
  sceneArt(id, cats = [], winter = false){ const O = THEME.outline, st = (w = 2) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round"`, c0 = cats[0], c1 = cats[1] || cats[0];
    const cat = (c, x, y, w, cls = '', flip = false) => c ? catSprite(c, x, y, w, 'still ' + cls, flip, 'town') : '';
    const pigeon = (x, y, f = 1) => `<ellipse cx="${x}" cy="${y - 5}" rx="7" ry="5.4" fill="#B9B4C8" ${st(1.8)}/><circle cx="${x + 6 * f}" cy="${y - 10}" r="3.6" fill="#B9B4C8" ${st(1.6)}/><path d="M${x + 9.5 * f} ${y - 10} l${3 * f} 1 l${-3 * f} 1" fill="#F5C04A"/><circle cx="${x + 7 * f}" cy="${y - 11}" r=".9" fill="${O}"/><path d="M${x - 5 * f} ${y - 7} q${-4 * f} -1 ${-6 * f} 2" stroke="${O}" stroke-width="1.4" fill="none"/>`;
    switch (id){
      case 'butterfly': return Art.contact(-6, 1, 14, 3.5) + cat(c0, -6, 0, 30, 'watch', true) + (winter
        ? `<g class="sc-flake"><path d="M14 -40 v10 M9 -35 h10 M10.5 -38.5 l7 7 M17.5 -38.5 l-7 7" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round"/><path d="M14 -40 v10 M9 -35 h10" stroke="${O}" stroke-width=".6" opacity=".5"/></g>`
        : `<g class="sc-flut"><path d="M14 -36 q-9 -9 -10 1 q2 6 10 -1 z M14 -36 q9 -9 10 1 q-2 6 -10 -1 z" fill="#F5C04A" ${st(1.4)}/><path d="M14 -36 q-6 4 -5 9 q4 0 5 -9 z M14 -36 q6 4 5 9 q-4 0 -5 -9 z" fill="#E86A86" ${st(1.2)}/><path d="M14 -40 v9" stroke="${O}" stroke-width="1.6" stroke-linecap="round"/></g>`);
      case 'yarn': return Art.contact(0, 1, 36, 4) + cat(c0, -22, 0, 22, 'play', false) + cat(c1, 24, 0, 22, 'play', true) +
        `<g class="sc-roll3"><circle cx="0" cy="-5.5" r="5.5" fill="#E86A86" ${st(1.6)}/><path d="M-4 -8 q4 3 8 0 M-4.5 -4 q4.5 3 9 0" stroke="#B94A6A" stroke-width="1.2" fill="none"/></g><path d="M3 -1 q8 3 14 1" stroke="#E86A86" stroke-width="1.4" fill="none"/>`;
      case 'fence': { let s = Art.contact(0, 1, 26, 3.5); // кусочек забора, кот на перекладине, перед забором голуби клюют крошки
        s += [-16, 0, 16].map(x => `<rect x="${x - 3}" y="-26" width="6" height="27" rx="1.5" fill="#E8D2A6" ${st(1.8)}/><path d="M${x - 3} -26 l3 -4 l3 4" fill="#E8D2A6" ${st(1.6)}/>`).join('') +
          `<rect x="-22" y="-20" width="44" height="5" rx="1.5" fill="#D9BE8C" ${st(1.8)}/><rect x="-22" y="-9" width="44" height="5" rx="1.5" fill="#D9BE8C" ${st(1.8)}/>`;
        return s + cat(c0, 0, -20, 26, 'sit perch') + `<path d="M-2 15 h1.5 M3 16 h1.5 M-6 17 h1.5" stroke="#E8D2A6" stroke-width="1.6" stroke-linecap="round"/><g class="sc-peck">${pigeon(-12, 17)}${pigeon(12, 16, -1)}</g>`; }
      case 'nap': return Art.contact(0, 8, 24, 4) + `<rect x="-22" y="-6" width="44" height="6" rx="2" fill="#C98A4B" ${st(2)}/><rect x="-22" y="-15" width="44" height="5" rx="2" fill="#B07A48" ${st(2)}/><path d="M-17 0 V8 M17 0 V8 M-17 -10 V-6 M17 -10 V-6" ${st(2.4)}/><path d="M-19 -4 h38" stroke="#E7B985" stroke-width="1.4" opacity=".8"/>` +
        cat(c0, 0, -5, 30, 'sleep zzon');
      case 'fishing': return Art.contact(-12, 1, 14, 3.5) + cat(c0, -12, 0, 30, 'sit') +
        `<path d="M-2 -14 L26 -34" stroke="#8A5A2E" stroke-width="2.4" stroke-linecap="round"/><path d="M26 -34 Q32 -14 34 19" stroke="${O}" stroke-width=".9" fill="none"/>` +
        `<g class="sc-bob"><ellipse cx="34" cy="21" rx="3" ry="3.6" fill="#E2453C" ${st(1.2)}/><path d="M31 21 h6" stroke="#FFFFFF" stroke-width="1.4"/><path d="M28 25 q6 -2.5 12 0" stroke="#FFFFFF" stroke-width="1.4" fill="none" opacity=".8"/></g>`;
      case 'kite': return Art.contact(-18, 1, 13, 3.5) + `<g class="sc-jump">${cat(c0, -18, 0, 28, 'pounce', true)}</g><path d="M-8 -26 Q8 -38 18 -40" stroke="${O}" stroke-width="1" fill="none"/>` +
        `<g class="sc-kite"><path d="M18 -54 l10 12 l-10 14 l-10 -14 z" fill="#F5C04A" ${st()}/><path d="M18 -54 V-28 M8 -42 H28" stroke="${O}" stroke-width="1.2"/><path d="M18 -28 q-4 6 2 10 q-4 4 0 8" stroke="#E2453C" stroke-width="2" fill="none"/></g>`; }
    return ''; },
  /** Собрать листы: [{ id, box, base, live, light }], top — общий верхний слой (подписи, замок башни). */
  build(isOpen){ const ny = Holiday.look(), parts = this.districts(isOpen, ny), out = [];
    const boxes = [['ne', [this.X, 0, this.W, this.SPLIT]], ['se', [this.X, this.SPLIT, this.W, this.H - this.SPLIT]]];
    for (const [id, box] of boxes){ const [X, Y, W, H] = box, hit = p => !p.y || (p.y[1] > Y && p.y[0] < Y + H), mine = parts.filter(hit);
      const L = { winR: [], wins: [], doorLamps: [], nyGlow: [], lamps: [], glows: [], beams: [], moon: [] };
      for (const p of mine) if (p.light) for (const k of Object.keys(L)) if (p.light[k]) L[k].push(...p.light[k]);
      const open = cls => `<svg class="${cls}" viewBox="${X} ${Y} ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">`;
      out.push({ id, box, light: L,
        base: open('tbase') + this.ground(box, ny) + mine.map(p => p.base || '').join('') + (typeof ProjArt !== 'undefined' ? ProjArt.sheet(box, ny, L) : '') + '</svg>', // правки 6: городские проекты
        live: open('tlive') + mine.map(p => p.live || '').join('') + '</svg>' }); }
    return { sheets: out, top: parts.map(p => p.top || '').join('') }; },
};
TOWN_EAST.link();
