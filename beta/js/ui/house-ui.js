/* Пункт 11: «кукольный домик» — весь питомник в разрезе. Открытые комнаты светятся (вечером и ночью — тёплый свет), в них видны коты;
   закрытые — с замком и ценой. Нажатие на комнату — плавный переход внутрь, внутри свайпы как раньше, «⌂» — обратно к дому.
   Статичный слой (небо, дом, комнаты, подписи) строится один раз на «фазу суток + набор открытых комнат» и берётся из кеша; коты — отдельным слоем. */
const HOUSE_W = 360, HOUSE_H = 470;
/** Комнаты в разрезе: [x, y, w, h]. Чердак — трапеция под крышей, обсерватория — башенка с куполом. */
const HOUSE_LAYOUT = {
  observatory:[150, 18, 60, 64], attic:[86, 120, 188, 58],
  study:[30, 186, 150, 78], workshop:[180, 186, 150, 78],
  bedroom:[30, 272, 104, 78], playroom:[134, 272, 96, 78], spa:[230, 272, 100, 78],
  living:[30, 358, 120, 78], kitchen:[150, 358, 92, 78], garden:[242, 358, 88, 78],
};
/** Что можно сделать в комнате (связь с другими механиками). Только то, что уже есть в игре. */
const ROOM_ACTIONS = {
  kitchen:     { text:Tr('🍳 Готовить'), ok: () => typeof UI.openGarden === 'function' && (typeof CityGate === 'undefined' || CityGate.open('garden')), go: () => UI.openGarden('kitchen'), lock:Tr('Готовка откроется вместе с садом.') },
  study:       { text:Tr('📖 Котопедия'), ok: () => true, go: () => UI.show('codex') },
  spa:         { text:Tr('🛁 Уход за котами'), ok: () => typeof UI.openGroom === 'function' && Cats.atHome().some(c => !c.myth), go: () => { const c = Cats.atHome().find(x => !x.myth && Places.roomOf(x) === 'spa') || Cats.atHome().find(x => !x.myth); if (c) UI.openGroom(c); } },
  workshop:    { text:Tr('🔨 Магазин декора'), ok: () => true, go: () => UI.openShop() },
  observatory: { text:Tr('🔭 Посмотреть в телескоп'), ok: () => true, go: () => UI.stargaze() },
};
const HouseArt = {
  _c: new Map(),
  st(w = 2.5){ return `stroke="${THEME.outline}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`; },
  /** Мини-мебель комнаты в разрезе (2–5 фигур, по смыслу комнаты). x, y — левый верх, w, h — размер. */
  glyph(r, x, y, w, h, night){ const st = this.st.bind(this), f = y + h - 14, cx = x + w / 2;
    const G = {
      living:  `<rect x="${x + 12}" y="${f - 18}" width="40" height="18" rx="6" fill="#8C7FE0" ${st()}/><rect x="${x + 8}" y="${f - 12}" width="48" height="12" rx="5" fill="#7A6CD0" ${st()}/><rect x="${x + w - 34}" y="${y + 14}" width="22" height="16" rx="2" fill="#FFF8E6" ${st(2)}/>`,
      bedroom: `<rect x="${x + 10}" y="${f - 16}" width="50" height="16" rx="4" fill="#E86A86" ${st()}/><rect x="${x + 10}" y="${f - 26}" width="8" height="26" rx="3" fill="#B9A0D6" ${st(2)}/><rect x="${x + 20}" y="${f - 21}" width="14" height="7" rx="3" fill="#fff" ${st(1.6)}/>`,
      kitchen: `<rect x="${x + 8}" y="${f - 26}" width="26" height="26" rx="3" fill="#FFFFFF" ${st()}/><circle cx="${x + 16}" cy="${f - 20}" r="3" fill="#8C82A3"/><circle cx="${x + 26}" cy="${f - 20}" r="3" fill="#8C82A3"/><rect x="${x + w - 28}" y="${f - 40}" width="20" height="40" rx="3" fill="#E8F4FA" ${st()}/>`,
      attic:   `<rect x="${x + 30}" y="${f - 16}" width="30" height="16" rx="3" fill="#8A5A2E" ${st()}/><rect x="${x + 42}" y="${f - 12}" width="6" height="5" fill="#F5C04A"/><circle cx="${x + w - 50}" cy="${f - 10}" r="9" fill="#5B7FB8" ${st(2)}/>`,
      playroom:`<circle cx="${x + 22}" cy="${f - 9}" r="9" fill="#F5C04A" ${st()}/><rect x="${x + w - 26}" y="${f - 40}" width="14" height="40" rx="2" fill="#FFFDF6" ${st(2)}/><path d="M${x + w - 26} ${f - 30} h14 M${x + w - 26} ${f - 18} h14" ${st(1.6)}/><path d="M${x + 40} ${f} l8 -16 l8 16 z" fill="#5B4BC4" ${st(2)}/>`,
      garden:  [14, 38, 62].map(dx => `<path d="M${x + dx} ${f} c-9 -18 -4 -32 0 -36 c4 4 9 18 0 36" fill="${night ? '#2E7A60' : '#3FA885'}" ${st(2)}/><rect x="${x + dx - 6}" y="${f - 6}" width="12" height="8" rx="2" fill="#F08A4B" ${st(1.6)}/>`).join(''),
      study:   `<rect x="${x + 8}" y="${y + 10}" width="34" height="${h - 24}" fill="#7A4E2E" ${st()}/>` + [0, 1, 2].map(i => `<path d="M${x + 11} ${y + 26 + i * 15} h28" stroke="#F5C04A" stroke-width="5"/><path d="M${x + 8} ${y + 29 + i * 15} h34" ${st(1.6)}/>`).join('') + `<rect x="${x + w - 52}" y="${f - 14}" width="40" height="6" rx="2" fill="#8A5A2E" ${st(2)}/><path d="M${x + w - 24} ${f - 14} v-8 l-6 -6 h12 z" fill="#3FA885" ${st(1.6)}/>`,
      spa:     `<path d="M${x + 14} ${f - 16} h48 v6 q0 10 -10 10 h-28 q-10 0 -10 -10 z" fill="#FFFFFF" ${st()}/><ellipse cx="${x + 38}" cy="${f - 16}" rx="22" ry="3" fill="#8FC9E8"/>` + [0, 1].map(i => `<path d="M${x + 30 + i * 14} ${f - 22} q-4 -6 0 -12" stroke="#fff" stroke-width="2.4" fill="none" opacity=".8"/>`).join('') + `<path d="M${x + w - 24} ${y + 16} v18 q0 3 3 3 h8 q3 0 3 -3 v-18" fill="#F2A3B5" ${st(1.8)}/>`,
      workshop:`<rect x="${x + 14}" y="${f - 18}" width="60" height="8" rx="2" fill="#B07A48" ${st()}/><path d="M${x + 20} ${f - 10} v10 M${x + 68} ${f - 10} v10" ${st(3)}/><rect x="${x + w - 50}" y="${y + 12}" width="38" height="26" rx="2" fill="#D9B68A" ${st(2)}/><path d="M${x + w - 42} ${y + 18} v14 M${x + w - 30} ${y + 18} l6 12" ${st(2)}/>`,
      observatory:`<path d="M${cx - 6} ${f} l6 -14 l6 14" fill="none" stroke="#8A5A2E" stroke-width="2.4"/><rect x="${cx - 16}" y="${f - 24}" width="30" height="8" rx="3" fill="#5B7FB8" ${st(2)}/>`,
    };
    return G[r] || ''; },
  /** Мини-окно комнаты: днём небо, вечером и ночью — тёплый свет изнутри. */
  win(x, y, w, h, phase){ const S = RoomArt.SKY[phase], st = this.st.bind(this);
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${S[1]}" ${st(2)}/><rect x="${x}" y="${y + h * .6}" width="${w}" height="${h * .4}" fill="${S[2]}"/>` +
      (phase === 'night' ? `<circle cx="${x + w * .7}" cy="${y + h * .3}" r="2.4" fill="#FFF1C9"/>` : '') + `<path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}" ${st(1.6)}/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="none" ${st(2)}/>`; },
  cellPath(r){ const [x, y, w, h] = HOUSE_LAYOUT[r];
    if (r === 'attic') return `M${x + 34} ${y} H${x + w - 34} L${x + w} ${y + h} H${x} Z`;
    if (r === 'observatory') return `M${x} ${y + h} V${y + 26} A${w / 2} 26 0 0 1 ${x + w} ${y + 26} V${y + h} Z`;
    return `M${x} ${y} h${w} v${h} h-${w} Z`; },
  room(r, phase, open){ const R = ROOMS[r], [x, y, w, h] = HOUSE_LAYOUT[r], st = this.st.bind(this), O = THEME.outline, night = phase === 'night', lit = night || phase === 'sunset', P = this.cellPath(r), sty = ROOM_STYLE[r] || {};
    const id = 'hc_' + r; let s = `<clipPath id="${id}"><path d="${P}"/></clipPath><g clip-path="url(#${id})">`;
    if (r === 'garden' || r === 'observatory'){ s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${RoomArt.SKY[phase][1]}"/>` + (night ? `<circle cx="${x + w * .3}" cy="${y + 12}" r="1.2" fill="#fff"/><circle cx="${x + w * .7}" cy="${y + 20}" r="1.4" fill="#fff"/><circle cx="${x + w * .5}" cy="${y + 8}" r="1" fill="#fff"/>` : '');
      s += `<path d="M${x + w / 3} ${y} V${y + h} M${x + w * 2 / 3} ${y} V${y + h} M${x} ${y + h * .45} H${x + w}" stroke="#fff" stroke-width="3" opacity=".8"/>`; }
    else { s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${R.wall}"/>` + (sty.pattern ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${sty.pattern})"/>` : '');
      const W = ROOM_WIN[r]; if (W && r !== 'attic'){ const k = w / 360, ww = Math.max(16, W[2] * k), wh = Math.max(14, Math.min(h * .34, W[3] * k * 1.25)); s += this.win(x + W[0] * k, y + 18, ww, wh, phase); }
      if (r === 'attic') s += `<circle cx="${x + w / 2}" cy="${y + 20}" r="10" fill="${RoomArt.SKY[phase][1]}" ${st(2)}/><path d="M${x + w / 2} ${y + 10} v20 M${x + w / 2 - 10} ${y + 20} h20" ${st(1.4)}/>`; }
    s += `<rect x="${x}" y="${y + h - 14}" width="${w}" height="14" fill="${sty.fA || R.floor}"/><rect x="${x}" y="${y + h - 14}" width="${w}" height="14" fill="url(#aGrain)"/><path d="M${x} ${y + h - 14} H${x + w}" stroke="${sty.board || R.line}" stroke-width="3"/>`;
    s += this.glyph(r, x, y, w, h, night);
    s += `<rect x="${x}" y="${y}" width="${w}" height="10" fill="url(#aAO)"/>`;
    if (!open) s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#2B1F35" opacity="${night ? .62 : .5}"/>`;
    s += `</g><path d="${P}" fill="none" ${st(3)}/>`;
    return s; },
  /** Подпись комнаты (и замок с ценой для закрытых) — в верхнем слое, поверх вечернего тона и света. */
  label(r, open){ const R = ROOMS[r], [x, y, w, h] = HOUSE_LAYOUT[r], st = this.st.bind(this), O = THEME.outline; let s = '';
    const lx = x + w / 2, anchor = 'middle', ly = r === 'observatory' ? y + 36 : y + 12;
    if (open){ const tw = R.name.length * 5.4 + 10, bx = anchor === 'middle' ? lx - tw / 2 : lx;
      s += `<rect x="${bx}" y="${ly - 9}" width="${tw}" height="13" rx="6.5" fill="#FFFDF6" opacity=".92" ${st(1.4)}/><text x="${anchor === 'middle' ? lx : lx + 5}" y="${ly + 1}" font-size="9" font-weight="800" fill="${O}" text-anchor="${anchor}">${R.name}</text>`; }
    else { const mx = x + w / 2, my = r === 'observatory' ? y + h * .55 : y + h * .42;
      s += `<g transform="translate(${mx} ${my})"><rect x="-9" y="-2" width="18" height="14" rx="3" fill="#F5C04A" ${st(2)}/><path d="M-5 -2 v-4 a5 5 0 0 1 10 0 v4" fill="none" ${st(2.4)}/><circle cy="5" r="2" fill="${O}"/></g>` +
        `<text x="${mx}" y="${my + 26}" font-size="9.5" font-weight="800" fill="#FFF8E6" text-anchor="middle">${r === 'observatory' ? R.price : R.name + ' · ' + R.price}</text>` +
        `<circle cx="${mx + (r === 'observatory' ? 13 : (R.name.length + 3 + String(R.price).length) * 2.7 + 6)}" cy="${my + 23}" r="4" fill="#F5C04A" ${st(1.4)}/>`; }
    return s; },
  shell(phase, open){ const lightOn = r => typeof RoomLight === 'undefined' || RoomLight.on(r), k = phase + '|' + open.join(',') + '|' + open.filter(r => !lightOn(r)).join(','); let v = this._c.get(k); if (v) return v; if (this._c.size > 12) this._c.clear();
    const st = this.st.bind(this), O = THEME.outline, S = RoomArt.SKY[phase], night = phase === 'night', A = Art;
    let s = `<rect width="${HOUSE_W}" height="${HOUSE_H}" fill="${S[0]}"/><rect y="140" width="${HOUSE_W}" height="200" fill="${S[1]}"/><rect y="300" width="${HOUSE_W}" height="170" fill="${S[2]}"/>`;
    if (night) s += Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 67) % 356 + 2}" cy="${(i * 41) % 200 + 6}" r="${i % 5 ? 1 : 1.6}" fill="#fff" opacity="${i % 3 ? .7 : 1}"/>`).join('') + `<circle cx="312" cy="46" r="40" fill="url(#aGlowCool)"/><circle cx="312" cy="46" r="13" fill="#FFF1C9"/><circle cx="317" cy="42" r="11" fill="${S[0]}"/>`;
    else s += `<circle cx="312" cy="50" r="46" fill="url(#aGlowWarm)" opacity="${phase === 'day' ? .55 : .85}"/><circle cx="312" cy="50" r="14" fill="#FFF1C9"/><path d="M36 70 q6 -10 16 -5 q6 -9 16 0 q8 1 6 7 z M250 120 q5 -8 13 -4 q5 -7 13 0 q6 1 5 6 z" fill="#fff" opacity=".85"/>`;
    const far = A.mix('#7FB77E', S[1], night ? .55 : .3), near = A.mix('#5FA36A', S[2], night ? .55 : .15);
    s += `<path d="M0 410 Q90 370 180 400 T360 392 V470 H0 Z" fill="${far}"/><rect y="436" width="${HOUSE_W}" height="34" fill="${near}"/><path d="M0 436 H360" stroke="${A.dark(near, .25)}" stroke-width="2"/>`;
    // деревья по краям
    s += [[12, 436, 18], [350, 436, 16]].map(([x, y, r]) => A.contact(x, y + 2, r * .7, 3) + `<path d="M${x - 3} ${y} l1 -${r} h4 l1 ${r} z" fill="#8A5A2E" ${st(1.8)}/><circle cx="${x}" cy="${y - r * 1.5}" r="${r}" fill="${night ? '#2E6A54' : '#5FA36A'}" ${st(2.2)}/><circle cx="${x - r * .5}" cy="${y - r}" r="${r * .7}" fill="${night ? '#2E6A54' : '#5FA36A'}" ${st(2.2)}/>`).join('');
    // дом: стены, перекрытия, крыша с черепицей, труба, башенка
    s += A.contact(180, 440, 168, 7, .9) + `<rect x="22" y="178" width="316" height="262" fill="#F3E6CC" ${st(3)}/><rect x="22" y="178" width="316" height="262" fill="url(#aPlaster)"/>`;
    // полировка B: труба уходит под черепицу (раньше висела над скатом с просветом), кладка и блик на шапке
    s += `<path d="M300 154 v-56 h20 v70 z" fill="#C9506C" ${st(2.5)}/><path d="M301.5 154 v-55 h17 v68 z" fill="url(#aBrick)"/>` + A.side(301.5, 99, 17, 55, 0, .7) + `<rect x="296" y="92" width="28" height="8" rx="2" fill="#B04460" ${st(2)}/><path d="M299 94.5 h22" stroke="#fff" stroke-width="1.4" opacity=".4"/>`;
    s += `<path d="M146 82 h68 v40 h-68 z" fill="#E9D7B0" ${st(2.5)}/>`;
    s += `<path d="M8 182 L180 70 L352 182 Z" fill="#C9506C" ${st(3)}/><path d="M8 182 L180 70 L352 182 Z" fill="url(#aTiles)" opacity=".6"/><path d="M30 168 L180 80 L330 168" stroke="#fff" stroke-width="2" opacity=".25" fill="none"/>`;
    s += `<path d="M180 70 L8 182" stroke="#2B1F35" stroke-opacity=".18" stroke-width="6"/>`;
    s += `<path d="M146 82 V44 A34 26 0 0 1 214 44 V82 Z" fill="#8C82A3" ${st(3)}/><path d="M180 18 V12" ${st(2.4)}/><circle cx="180" cy="10" r="3" fill="#F5C04A" ${st(1.6)}/>`;
    s += [264, 350].map(y => `<rect x="22" y="${y}" width="316" height="8" fill="#8A5A2E" ${st(2.4)}/>`).join('') + `<rect x="16" y="436" width="328" height="10" rx="2" fill="#A79FB5" ${st(2.4)}/>`;
    for (const r of Object.keys(HOUSE_LAYOUT)) if (ROOMS[r]) s += this.room(r, phase, open.includes(r));
    s += A.tint ? A.tint(HOUSE_W, HOUSE_H, phase) : '';
    // свет в окнах открытых комнат — поверх общего вечернего/ночного тона, чтобы окна «горели»
    // игра 3.2: где свет выключен — окно не горит, в комнату падает лунный свет
    if (night || phase === 'sunset') for (const r of open) if (HOUSE_LAYOUT[r] && ROOMS[r]){ const [x, y, w, h] = HOUSE_LAYOUT[r];
      s += `<g clip-path="url(#hc_${r})">` + (lightOn(r) ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#FFD36B" opacity="${night ? .2 : .1}"/>` + A.glow(x + w / 2, y + h * .4, Math.max(w, h) * .65, 'Warm', night ? .85 : .5)
        : A.glow(x + w * .3, y + h * .35, Math.max(w, h) * .5, 'Cool', night ? .4 : .25)) + '</g>'; }
    this._c.set(k, s); return s; },
  /** Коты в комнатах: до 2 на комнату (не больше 12 на весь дом), остальные — «+N». */
  cats(open){ let s = Object.keys(HOUSE_LAYOUT).filter(r => ROOMS[r]).map(r => this.label(r, open.includes(r))).join(''), total = 0;
    for (const r of Object.keys(HOUSE_LAYOUT)){ if (!open.includes(r)) continue; const [x, y, w, h] = HOUSE_LAYOUT[r];
      const cats = Cats.atHome().filter(c => !c.myth && (c.home === 'guest' ? r === 'living' : Places.roomOf(c) === r)), n = Math.min(2, cats.length, 12 - total);
      for (let i = 0; i < n; i++){ const c = cats[i], cx = r === 'observatory' ? x + w / 2 + (i ? 14 : -14) : x + w * (n === 1 ? .55 : .42 + i * .3); s += catSprite(c, cx, y + h - 4, r === 'observatory' ? 22 : 28, i % 2 ? 'sleep' : '', !!(c.seed & 1)); total++; }
      if (cats.length > n) s += `<g transform="translate(${x + w - 16} ${y + 14})"><circle r="9" fill="#5B4BC4" ${this.st(1.6)}/><text y="3.5" font-size="9" font-weight="800" fill="#fff" text-anchor="middle">+${cats.length - n}</text></g>`; }
    return s; },
  /** Невидимые области нажатия — по форме комнат. */
  hits(){ return Object.keys(HOUSE_LAYOUT).filter(r => ROOMS[r]).map(r => `<path class="hroom" data-r="${r}" d="${this.cellPath(r)}" fill="#fff" fill-opacity="0"><title>${ROOMS[r].name}</title></path>`).join(''); },
  svg(phase){ const open = Places.openRooms();
    return `<svg class="hs hsbg" viewBox="0 0 ${HOUSE_W} ${HOUSE_H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${this.shell(phase, open)}</svg>` +
      `<svg class="hs hsfg" viewBox="0 0 ${HOUSE_W} ${HOUSE_H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${Tr(`Кошатник в разрезе`)}">${this.cats(open)}${this.hits()}</svg>`; },
};

/* Встраивание в экран «Дом»: по умолчанию — весь дом; комната — по нажатию. Режим «Обустроить» всегда внутри комнаты. */
UI.houseView = true;
UI.toHouse = function(){ this.houseView = true; this.deco.edit = false; this.deco.sel = null; this._zoomOut = true; Sound.play('whoosh'); this.renderHome(); };
UI.enterRoom = function(r){ if (!ROOMS[r]) return; const L = HOUSE_LAYOUT[r]; this.room = r; this.houseView = false; this.deco.hand = null;
  this._zoom = L ? `${((L[0] + L[2] / 2) / HOUSE_W * 100).toFixed(1)}% ${((L[1] + L[3] / 2) / HOUSE_H * 100).toFixed(1)}%` : null; Sound.play('whoosh'); this.renderHome(); };
UI.houseBlock = function(){ const open = Places.openRooms(), phase = Town.phase();
  const wrap = el('div', { class: 'house' + (this._zoomOut ? ' zoomout' : '') }); this._zoomOut = false; wrap.innerHTML = HouseArt.svg(phase);
  wrap.addEventListener('click', e => { const h = e.target.closest('.hroom'); if (h) this.enterRoom(h.dataset.r); });
  const locked = ROOM_IDS.filter(r => !open.includes(r)), next = locked.map(r => ROOMS[r]).sort((a, b) => a.orders - b.orders)[0];
  const out = [el('h2', { text: Tr('Кошатник') }), wrap,
    el('p', { class: 'muted', text: Tr(`Нажми на комнату, чтобы зайти. Комнат открыто: {n} из {n2}. Спальных мест занято: {a} из {b}.`, { n: open.length, n2: ROOM_IDS.length, a: Places.used(), b: Places.total() }) + (next ? Tr(` Следующая — «{name}»: {a}{b}.`, { name: next.name, a: nw(next.price, 'монета', 'монеты', 'монет'), b: next.orders > Rooms.doneOrders() ? Tr(`, нужно заказов: {orders}`, { orders: next.orders }) : '' }) : '') })];
  out.push(el('div', { class: 'row', style: 'margin-top:0' }, el('button', { class: 'btn small alt', text: Tr('Магазин декора'), onclick: () => this.openShop() })));
  return out; };
(function(){ const orig = UI.roomBlock;
  UI.roomBlock = function(){ if (this.houseView && !this.deco.edit) return this.houseBlock();
    const out = orig.call(this), isEl = n => n && n.nodeType === 1, has = (n, c) => isEl(n) && n.classList.contains(c);
    const nav = out.find(n => has(n, 'roomnav')); if (nav){ const b = el('button', { class: 'btn small alt hback', text: Tr('⌂ Дом'), title: Tr('Весь дом'), onclick: () => this.toHouse() }); b.setAttribute('aria-label', Tr('Весь дом')); nav.prepend(b); }
    const room = out.find(n => has(n, 'room')); if (room && this._zoom){ room.style.transformOrigin = this._zoom; room.classList.add('zoomin'); this._zoom = null; }
    const A = ROOM_ACTIONS[this.room]; if (A && Places.openRooms().includes(this.room) && !this.deco.edit){ const i = out.findIndex(n => has(n, 'rdots')), ok = A.ok();
      const row = el('div', { class: 'row roomact', style: 'margin:2px 0 4px' }, ok ? el('button', { class: 'btn small', text: A.text, onclick: () => A.go() }) : el('p', { class: 'muted', text: A.lock || '' }));
      out.splice(i >= 0 ? i + 1 : out.length, 0, row); }
    return out; };
})();
/** Телескоп в обсерватории: небо по игровым суткам; ночью — созвездие дня (просто красиво, без наград). */
const STAR_SIGNS = [[Tr('Большая Миска'), Tr('Говорят, если смотреть долго, в ней появляется сметана.')], [Tr('Хвост Кометы'), Tr('Летит куда-то по делам. Кошачьим, конечно.')], [Tr('Спящий Кот'), Tr('Свернулся клубком и светит вполсилы, чтобы никого не будить.')],
  [Tr('Клубок'), Tr('Если провести пальцем по звёздам, нитка никогда не кончается.')], [Tr('Рыбка'), Tr('Самое любимое созвездие у всех котов Мурграда.')], [Tr('Лапка'), Tr('Четыре звёздочки-подушечки и одна — коготок.')], [Tr('Мышиный Ус'), Tr('Его видно только тем, кто очень терпеливо ждёт.')]];
UI.stargaze = function(){ const phase = Town.phase(), night = phase === 'night', d = Math.floor(Date.now() / 864e5), sign = STAR_SIGNS[d % STAR_SIGNS.length], R = mulberry32(d + 7);
  const pts = Array.from({ length: 6 }, (_, i) => [40 + i * 40 + R() * 20, 50 + R() * 90]);
  let svg = `<svg viewBox="0 0 300 200" xmlns="http://www.w3.org/2000/svg" style="width:100%;display:block;border-radius:50%;max-width:260px;margin:0 auto"><circle cx="150" cy="100" r="100" fill="${night ? '#221D4A' : RoomArt.SKY[phase][1]}"/>`;
  if (night){ svg += Array.from({ length: 40 }, () => `<circle cx="${(R() * 300).toFixed(1)}" cy="${(R() * 200).toFixed(1)}" r="${(R() * 1.2 + .4).toFixed(1)}" fill="#fff" opacity="${(.4 + R() * .6).toFixed(2)}"/>`).join('');
    svg += `<path d="M${pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L')}" stroke="#FFF1C9" stroke-width="1.6" fill="none" opacity=".8"/>` + pts.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="#FFF1C9"/>`).join(''); }
  else svg += `<circle cx="210" cy="70" r="40" fill="url(#aGlowWarm)"/><path d="M60 90 q8 -12 20 -6 q8 -10 20 0 q10 2 8 8 z" fill="#fff" opacity=".9"/>`;
  svg += `<circle cx="150" cy="100" r="98" fill="none" stroke="${THEME.outline}" stroke-width="5"/></svg>`;
  const box = el('div'); box.innerHTML = svg; Sound.play('chime');
  const sh = this.sheet(el('h2', { text: night ? Tr(`Созвездие «{a}»`, { a: sign[0] }) : Tr('Телескоп') }), box, el('p', { text: night ? sign[1] : Tr('Днём звёзд не видно. Загляни сюда ночью — небо в Мурграде очень красивое.') }),
    el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Закрыть'), onclick: () => sh.close() }))); };
