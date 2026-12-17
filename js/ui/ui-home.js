/* Экран «Дом»: комнаты, декор, магазин, заказы. Пункт 19: вынесено из ui.js без изменений поведения. Тексты игрока — только через textContent. */
Object.assign(UI, {
  // ---------- Дом: комната-питомник, заказы, коллекция ----------
  deco: { edit:false, hand:null },
  renderHome(){
    const s = $('#scr-home'), kids = [], c = this.coach('home'); if (c) kids.push(c);
    Orders.checkBreed(Orders.own(), 300); // у игрока уже есть подходящий кот — заказ закрывается сам
    const done = S.flags.tutorial >= TUTORIAL.done;
    const came = Social.arriveCustom();
    if (came.length) setTimeout(() => { Sound.catMeow(came[0]); this.toast(came.map(c => c.name + (c.owner ? Tr(' (хозяин: ') + c.owner + ')' : '')).join(', ') + (came.length > 1 ? Tr(' приехали') : Tr(' приехал')) + Tr(' в кошатник!')); }, 400);
    if (Social.needBackupReminder()){ const later = () => { S.lastBackupReminder = Date.now(); Save.schedule(); this.renderHome(); };
      kids.push(el('div', { class: 'order' }, el('div', { class: 'who', text: Tr('Сова Ухоух · совет') }),
        el('div', { class: 'txt', text: S.lastExport ? Tr('Давненько ты не делал резервный код. Обнови его — так котики точно не потеряются, даже если сменишь телефон.') : Tr('Сделай резервный код сохранения и положи его в заметки. Если браузер вдруг всё забудет, коты вернутся по этому коду.') }),
        el('button', { class: 'btn small', text: Tr('Сделать код'), onclick: () => { later(); this.openSave(); } }), el('button', { class: 'btn small alt', text: Tr('Позже'), onclick: later }))); }
    if (done) kids.push(...this.roomBlock()); // пункт 15: «Тронный зал» и коллекция переехали во вкладку «Коты»
    if (S.wait.length) kids.push(this.waitBlock());
    const act = Orders.visible();
    if (done && typeof Board !== 'undefined' && this.boardBlock){ const bb = this.boardBlock(); if (bb) kids.push(bb); } // пункт 20: заказы переехали на «Доску заданий»
    else if (act.length){ kids.push(el('h2', { text: Tr('Заказы') })); const N = this._allOrders ? act.length : 3; act.slice(0, N).forEach(o => kids.push(this.orderCard(o))); // пункт 15: короткий блок заказов
      if (act.length > 3) kids.push(el('div', { class: 'row', style: 'margin-top:0' }, el('button', { class: 'btn small alt', text: this._allOrders ? Tr('Свернуть заказы') : Tr(`Все заказы · {n}`, { n: act.length }), onclick: () => { this._allOrders = !this._allOrders; this.renderHome(); } }))); }
    if (done && !(typeof Board !== 'undefined' && this.boardBlock)) kids.push(this.weeklyCard()); // пункт 20: «Странный заказ недели» — на доске
    kids.push(el('div', { class: 'row', style: 'margin-top:6px' }, el('button', { class: 'btn alt', text: Tr(`🐱 Все коты · {n}`, { n: Cats.list().length }), onclick: () => this.show('cats') })));
    if (done && S.strays.list.length) kids.push(el('p', { class: 'muted' }, el('span', { text: Tr(`В городе бродячие коты: {n}. `, { n: S.strays.list.length }) }),
      el('button', { class: 'btn small alt', text: Tr('Посмотреть'), onclick: () => this.show('town') })));
    s.replaceChildren(...kids);
  },
  /** Уютные комнаты (дополнение 1): листаются стрелками или свайпом. Декор по клеткам пола, коты спят, играют и прячутся.
      Пенсионеры сидят в кресле у окна (или на чердаке) и мест не занимают. В режиме «Обустроить» предметы ставятся и переносятся. */
  room: 'living',
  roomBg(r, phase, items){ if (typeof RoomArt !== 'undefined') return RoomArt.bg(r, phase, items); // волна 1: новые комнаты (js/ui/rooms-art.js); ниже — прежний рисунок
    const R = ROOMS[r], O = THEME.outline, sky = { morning:'#FFE3B8', day:'#BFE3F5', sunset:'#F7A979', night:'#2F2A55' }[phase];
    const night = phase === 'night', st = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round"`;
    // окно (Art): небо с горизонтом, облачко днём, луна и звёзды ночью, тень от рамы и блики на стекле
    const horizon = { morning:'#FFF1D6', day:'#E6F5FC', sunset:'#FFD3A1', night:'#4A4580' }[phase];
    const win = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${sky}"/><rect x="${x}" y="${y + h * .55}" width="${w}" height="${h * .45}" rx="8" fill="${horizon}"/>` +
      (night ? `<circle cx="${x + w - 18}" cy="${y + 16}" r="11" fill="url(#aGlowCool)"/><circle cx="${x + w - 18}" cy="${y + 16}" r="7" fill="#FFF1C9"/><circle cx="${x + w - 15}" cy="${y + 14}" r="5.6" fill="${sky}"/><circle cx="${x + 18}" cy="${y + 12}" r="1.6" fill="#fff"/><circle cx="${x + 30}" cy="${y + h * .62}" r="1.2" fill="#fff"/>`
        : `<circle cx="${x + w - 20}" cy="${y + 18}" r="14" fill="url(#aGlowWarm)" opacity=".7"/><circle cx="${x + w - 20}" cy="${y + 18}" r="8" fill="#FFF1C9" opacity=".95"/><path d="M${x + 8} ${y + h * .78} q4 -7 10 -3 q4 -6 10 0 q5 1 4 5 z" fill="#FFFFFF" opacity=".85"/>`) +
      `<rect x="${x}" y="${y}" width="${w}" height="7" fill="url(#aAO)"/><path d="M${x + 6} ${y + h * .45} L${x + w * .3} ${y + 5} M${x + 12} ${y + h * .5} L${x + w * .36} ${y + 9} M${x + w * .56} ${y + h - 6} L${x + w * .8} ${y + h * .55}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="${night ? .18 : .4}"/>` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="none" ${st(4)}/><path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}" stroke="${O}" stroke-width="3"/>`;
    let wall = `<rect width="360" height="112" fill="${R.wall}"/><path d="M30 0 V104 M90 0 V104 M150 0 V104 M210 0 V104 M270 0 V104 M330 0 V104" stroke="${R.stripe}" stroke-width="12"/>`;
    if (r === 'living') wall += win(140, 16, 80, 62) + `<rect x="134" y="76" width="92" height="7" rx="3" fill="#C98A4B" ${st()}/>
<rect x="40" y="24" width="48" height="38" rx="4" fill="#FFF8E6" ${st()}/><path d="M50 43 q10 -10 22 0 q-12 10 -22 0 z M72 43 l8 -6 v12 z" fill="#F08A4B" ${st(2)}/>
<rect x="264" y="52" width="72" height="7" rx="3" fill="#C98A4B" ${st()}/><path d="M282 52 l3 -14 h12 l3 14 z" fill="#E86A86" ${st(2.5)}/><path d="M291 38 c-6 -8 -2 -14 0 -16 c2 2 6 8 0 16" fill="#3FA885" ${st(2)}/><rect x="310" y="36" width="8" height="16" rx="2" fill="#8FC9E8" ${st(2.5)}/><rect x="319" y="40" width="8" height="12" rx="2" fill="#F5C04A" ${st(2.5)}/>`;
    if (r === 'bedroom') wall += win(40, 18, 70, 58) + `<path d="M34 14 Q48 50 40 80 L30 80 Z M116 14 Q102 50 110 80 L120 80 Z" fill="#E86A86" ${st(2.5)}/>
<rect x="200" y="20" width="44" height="34" rx="4" fill="#2F2A55" ${st()}/><circle cx="228" cy="34" r="8" fill="#FFF1C9"/><circle cx="232" cy="31" r="7" fill="#2F2A55"/><circle cx="212" cy="28" r="1.5" fill="#fff"/><circle cx="216" cy="44" r="1.3" fill="#fff"/>
<path d="M270 10 q20 14 40 0 q20 14 40 0" fill="none" stroke="#F5C04A" stroke-width="3"/>${[280, 300, 320, 340].map(x => `<circle cx="${x}" cy="16" r="4" fill="#FFF1C9" ${st(1.5)}/>`).join('')}`;
    if (r === 'kitchen') wall += `<path d="M0 60 H360 M0 82 H360 ${Array.from({ length: 13 }, (_, i) => `M${i * 30} 60 V104`).join(' ')}" stroke="#E9D2A8" stroke-width="2"/>` + win(150, 10, 64, 46) +
      `<rect x="30" y="34" width="90" height="7" rx="3" fill="#C98A4B" ${st()}/><path d="M42 34 v-12 h18 v12 M72 34 q0 -16 12 -16 q12 0 12 16" fill="#3FA885" ${st(2.5)}/><circle cx="108" cy="26" r="8" fill="#F08A4B" ${st(2.5)}/>
<rect x="250" y="20" width="80" height="84" rx="6" fill="#FFFFFF" ${st()}/><path d="M250 50 H330" ${st(2.5)}/><rect x="316" y="30" width="5" height="12" rx="2" fill="#8C82A3"/><rect x="316" y="60" width="5" height="16" rx="2" fill="#8C82A3"/><path d="M262 34 h12" stroke="#E86A86" stroke-width="5" stroke-linecap="round"/>`;
    if (r === 'attic') wall = `<rect width="360" height="112" fill="${R.wall}"/><path d="M0 0 L120 0 L0 60 Z M360 0 L240 0 L360 60 Z" fill="#B98F62" ${st()}/><path d="M60 0 L0 30 M300 0 L360 30" stroke="#8A5A2E" stroke-width="3"/>` +
      `<circle cx="180" cy="46" r="30" fill="${sky}" ${st(4)}/><path d="M180 16 V76 M150 46 H210" stroke="${O}" stroke-width="3"/>` + (night ? `<circle cx="192" cy="36" r="6" fill="#FFF1C9"/>` : '') +
      `<path d="M240 96 q10 -30 30 -20 q-4 18 -30 20 z" fill="#E8E3F0" opacity=".7"/><path d="M90 30 q6 6 0 12 q-6 6 0 12" stroke="#fff" stroke-width="1.5" fill="none" opacity=".8"/>`;
    if (r === 'playroom') wall += `<path d="M0 12 Q90 40 180 12 Q270 40 360 12" fill="none" stroke="${O}" stroke-width="2"/>${[30, 70, 110, 150, 210, 250, 290, 330].map((x, i) => `<path d="M${x - 9} ${20 + Math.abs(Math.sin(i)) * 4} h18 l-9 16 z" fill="${['#E86A86', '#F5C04A', '#3FA885', '#5B4BC4'][i % 4]}" ${st(2)}/>`).join('')}` +
      win(140, 44, 80, 50) + `<circle cx="50" cy="74" r="14" fill="#F5C04A" ${st(2.5)}/><path d="M42 70 q8 8 16 0" stroke="${O}" stroke-width="2.5" fill="none"/><circle cx="45" cy="66" r="2" fill="${O}"/><circle cx="55" cy="66" r="2" fill="${O}"/>
<path d="M290 92 l12 -40 l12 40 z" fill="#5B4BC4" ${st(2.5)}/><circle cx="302" cy="50" r="4" fill="#F5C04A" ${st(2)}/>`;
    if (r === 'garden') wall = `<rect width="360" height="112" fill="${sky}"/><path d="${Array.from({ length: 7 }, (_, i) => `M${i * 60} 0 V104`).join(' ')} M0 52 H360" stroke="#FFFFFF" stroke-width="6" opacity=".9"/><path d="${Array.from({ length: 7 }, (_, i) => `M${i * 60} 0 V104`).join(' ')} M0 52 H360" stroke="${O}" stroke-width="2"/>` +
      [[30, 80], [110, 70], [260, 76], [330, 72]].map(([x, y]) => `<path d="M${x} 104 C${x - 18} ${y} ${x - 10} ${y - 30} ${x} ${y - 36} C${x + 10} ${y - 30} ${x + 18} ${y} ${x} 104" fill="#3FA885" ${st(2.5)}/><circle cx="${x + 4}" cy="${y - 14}" r="4" fill="#E86A86" ${st(1.5)}/>`).join('');
    // ---- Art: свет и глубина комнаты ----
    const P = Art.PHASE[phase] || Art.PHASE.day, PR = mulberry32(fnvStr(r) >>> 0);
    // доски пола: каждая чуть своего тона, швы со светлой кромкой
    let planks = '';
    for (let row = 0; row < 6; row++){ const y0 = 113 + row * 26; let x0 = -PR() * 60;
      while (x0 < 360){ const len = 70 + PR() * 90, t = PR(); if (t < .35) planks += `<rect x="${x0.toFixed(1)}" y="${y0}" width="${len.toFixed(1)}" height="26" fill="${Art.dark(R.floor, .07)}"/>`;
        else if (t > .8) planks += `<rect x="${x0.toFixed(1)}" y="${y0}" width="${len.toFixed(1)}" height="26" fill="${Art.light(R.floor, .14)}"/>`;
        planks += `<path d="M${(x0 + len).toFixed(1)} ${y0 + 1} V${y0 + 25}" stroke="${R.line}" stroke-width="2"/>`; x0 += len; } }
    const seams = `<path d="M0 139 H360 M0 165 H360 M0 191 H360 M0 217 H360 M0 243 H360" stroke="${R.line}" stroke-width="2.5"/><path d="M0 141 H360 M0 167 H360 M0 193 H360 M0 219 H360 M0 245 H360" stroke="#fff" stroke-width="1.2" opacity=".35"/>`;
    // свет из окна: луч на стене и пятно на полу (днём тёплое, ночью лунное)
    const WIN = ROOM_WIN[r];
    let sun = '';
    if (WIN){ const [wx, wy, ww, wh] = WIN, b = wy + wh, sh = 46, fy = 200, k = night ? .55 : 1;
      sun = `<path d="M${wx} ${b} H${wx + ww} L${wx + ww + sh + 40} ${fy} H${wx + sh} Z" fill="url(#aBeam)" opacity="${(P.sunO * .55 * k).toFixed(2)}"/>` +
        `<path d="M${wx + sh * .6} ${fy - 50} H${wx + ww + sh} L${wx + ww + sh + 36} ${fy + 12} H${wx + sh + 14} Z" fill="${P.sun}" opacity="${(P.sunO * .5).toFixed(2)}"/>` +
        (night ? '' : `<path d="M${wx + sh + 30} ${fy - 26} v28 M${wx + ww / 2 + sh + 10} ${fy - 34} v34" stroke="${R.line}" stroke-width="5" opacity=".25"/>`); }
    return wall + `<rect width="360" height="104" fill="url(#aWall)"/>` +
      `<rect y="104" width="360" height="9" fill="#C98A4B" ${st()}/><path d="M2 106.5 H358" stroke="#fff" stroke-width="1.6" opacity=".4"/>` +
      `<rect y="113" width="360" height="157" fill="${R.floor}"/>${planks}${seams}<rect y="113" width="360" height="157" fill="url(#aFloor)"/><rect y="113" width="360" height="14" fill="url(#aAO)"/>${sun}`;
  },
  roomBlock(){
    const D = this.deco, C = CONFIG.room, open = Places.openRooms(); if (!ROOMS[this.room]) this.room = 'living';
    const r = this.room, isOpen = open.includes(r), phase = Town.phase();
    const cats = Cats.atHome().filter(c => !c.myth && (c.home === 'guest' ? r === 'living' : Places.roomOf(c) === r));
    const lay = D.edit || !isOpen ? [] : Decor.layout(cats, Math.floor(Date.now() / (C.shuffleMinutes * 60000)), r);
    // игра 3.2: свет выключен — коты чаще спят (двое из трёх бодрствующих сворачиваются клубком; выбор по seed, без мигания)
    const dark = isOpen && typeof RoomLight !== 'undefined' && RoomLight.dark(r, phase);
    if (dark) for (const x of lay) if (x.use !== 'sleep' && x.pose !== 'curl' && !x.e && (x.cat.seed % 3)) x.pose = 'curl';
    const XY = c => [(c % C.cols) * 60, 112 + Math.floor(c / C.cols) * 52];
    // волна 1: фон комнаты — отдельный статичный слой (рисуется один раз), котам и декору — свой слой поверх: движение котов не перерисовывает узоры стен и пола
    let svg = `<svg class="rm rmbg" viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` + this.roomBg(r, phase, isOpen ? Decor.inRoom(r) : []) + `</svg><svg class="rm rmfg" viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg">`;
    // дополнение 3: «Гирлянда на окно» — если стоит в этой комнате, висит над окном (вечером и ночью светится)
    const wallBulbs = [];
    if (isOpen && ROOM_WIN[r] && S.decor.placed.some(p => (p.r || 'living') === r && p.i === 'nygarland')){ const [wx, wy, ww] = r === 'garden' ? [90, 6, 180] : ROOM_WIN[r], x1 = wx - 8, x2 = wx + ww + 8, y0 = Math.max(4, wy - 4);
      const segs = Math.max(2, Math.round(ww / 45)); let gs = '';
      for (let k = 0; k < segs; k++){ const a = x1 + (x2 - x1) * k / segs, b = x1 + (x2 - x1) * (k + 1) / segs, m = (a + b) / 2;
        gs += `<path d="M${a.toFixed(1)} ${y0} Q${m.toFixed(1)} ${y0 + 16} ${b.toFixed(1)} ${y0}" fill="none" stroke="${THEME.outline}" stroke-width="1.5"/>`;
        for (let j = 1; j < 5; j++){ const t = j / 5, x = (1 - t) * (1 - t) * a + 2 * (1 - t) * t * m + t * t * b, y = 2 * (1 - t) * t * (y0 + 16) + (1 - 2 * (1 - t) * t) * y0 + 2.5, c = ['#E86A86', '#F5C04A', '#3FA885', '#8FC9E8'][(j + k) % 4];
          gs += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="2.4" ry="3" fill="${c}" stroke="${THEME.outline}" stroke-width="1"/>`; wallBulbs.push([x, y]); } }
      svg += gs; }
    // пенсионеры: кресло у окна в Гостиной (или на Чердаке, если он открыт)
    const retHere = (open.includes('attic') ? 'attic' : 'living') === r ? Cats.list().filter(c => c.home === 'retired') : [];
    if (retHere.length && isOpen){ svg += `<g transform="translate(${r === 'attic' ? 22 : 236} 34)"><rect x="0" y="34" width="92" height="40" rx="12" fill="#5B4BC4" stroke="${THEME.outline}" stroke-width="3"/><rect x="8" y="6" width="76" height="44" rx="14" fill="#7B6BE0" stroke="${THEME.outline}" stroke-width="3"/><rect x="-4" y="30" width="18" height="40" rx="8" fill="#5B4BC4" stroke="${THEME.outline}" stroke-width="3"/><rect x="78" y="30" width="18" height="40" rx="8" fill="#5B4BC4" stroke="${THEME.outline}" stroke-width="3"/></g>`;
      retHere.slice(0, 3).forEach((c, i) => { svg += catSprite(c, (r === 'attic' ? 52 : 266) + i * 22, 72, 40, 'sleep', i % 2 === 1); }); }
    // волна 1: свободная расстановка. Порядок: стена → ковры → всё на полу по глубине (что ниже — то ближе; кот на предмете — между его задней и передней частью)
    const items = isOpen ? Decor.inRoom(r) : [], kk = p => S.decor.placed.indexOf(p);
    const toys = new Set(lay.filter(x => x.pose === 'bat' && x.e && Decor.fit(x.e.i).w <= 32).map(x => x.e)); // волна 1: игрушка шевелится, когда с ней играют
    const grp = (p, part, extra = '') => DECOR_ART[p.i][part] ? `<g class="dk${D.edit ? ' ed' : ''}${D.sel === p ? ' on' : ''}${toys.has(p) && !D.edit ? ' toy' : ''}" data-k="${kk(p)}"${!D.edit && part === 'front' ? ' pointer-events="none"' : ''}${extra}><g transform="${Decor.tf(p)}">${DECOR_ART[p.i][part]}</g></g>` : '';
    const mark = p => { if (!D.edit || D.sel !== p) return ''; const b = Decor.box(p.i, p.x, p.y);
      return `<rect class="dmark" x="${b.x0 - 3}" y="${(Decor.kind(p.i) === 'wall' ? b.y0 : p.y - 60) - 3}" width="${b.x1 - b.x0 + 6}" height="${(Decor.kind(p.i) === 'wall' ? b.y1 - b.y0 : 66) + 6}" rx="8"/>`; };
    const shadow = p => { const sh = DECOR_SHADOW[p.i] ?? 26; if (!sh || Decor.kind(p.i) !== 'floor') return ''; const [cx, rx] = Array.isArray(sh) ? sh : [30, sh], dx = cx - Decor.cx(p.i);
      return Art.contact(p.x + (p.f ? -dx : dx), p.y, rx, rx * .32); };
    for (const p of items) if (Decor.kind(p.i) === 'wall') svg += mark(p) + grp(p, 'back') + grp(p, 'front');
    for (const p of items) if (Decor.kind(p.i) === 'rug') svg += mark(p) + grp(p, 'back') + grp(p, 'front');
    const draw = [];
    for (const p of items) if (Decor.kind(p.i) === 'floor'){ draw.push([p.y, mark(p) + shadow(p) + grp(p, 'back')]); draw.push([p.y + .02, grp(p, 'front')]); }
    for (const x of lay){ const w = 58 * x.sc * (Cats.isGrown(x.cat) ? 1 : .78);
      draw.push([x.z ?? (x.e ? x.e.y + .01 : x.y), catSprite(x.cat, x.x, x.y, w, CAT_POSE_CLS[x.pose] ?? (x.use === 'sleep' ? 'sleep' : x.use === 'play' ? 'play' : ''), x.flip ?? !!(x.cat.seed & 1))]); }
    draw.sort((a, b) => a[0] - b[0]); svg += draw.map(d => d[1]).join('');
    // волна 1: эффекты собранных наборов (лёгкие, только CSS transform/opacity)
    const sets = isOpen ? Decor.setsIn(r) : []; for (const x of sets) if (x.full) svg += Decor.setFx(x.set.fx);
    // Art: время суток в комнате, тёплые лампы и мягкая виньетка по краям
    if (isOpen){ svg += Art.tint(360, 270, phase);
      // игра 3.2: свет выключен — в комнате темнее (лунный свет из окна — в фоне), светятся только огоньки: гирлянды, свечи, ёлочка, ночники, камин
      if (dark) svg += `<rect width="360" height="270" fill="#14123A" opacity="${phase === 'night' ? .26 : .14}" pointer-events="none"/>`;
      // игра 3.2: свет мягче — меньше и прозрачнее, светлые пятна у самих ламп, коты не засвечены
      if ((phase === 'night' || phase === 'sunset') && !dark) for (const p of items) if (p.i === 'lamp'){
        svg += Art.glow(p.x, p.y - 42, phase === 'night' ? 58 : 40, 'Warm', phase === 'night' ? .52 : .3) + Art.glow(p.x, p.y + 4, 36, 'Warm', .24); }
      // дополнение 3: свечи, ёлочка и гирлянда тоже светятся вечером; волна 1: и всё, у чего есть glow
      if (phase === 'night' || phase === 'sunset'){ const k = phase === 'night' ? 1 : .55;
        for (const p of items) if (p.i === 'candles' || p.i === 'nytree'){
          svg += p.i === 'candles' ? Art.glow(p.x, p.y - 26, 36, 'Warm', .62 * k) : Art.glow(p.x, p.y - 34, 34, 'Warm', .45 * k) + Art.glow(p.x, p.y - 62, 12, 'Warm', .8 * k); }
        for (const p of items){ const G = DECOR[p.i].glow; if (G && !(dark && p.i === 'vanity')) svg += Art.glow(p.x + (p.f ? -G[0] : G[0]), p.y + G[1], G[2] * .85, 'Warm', G[3] * .8 * k); }
        svg += wallBulbs.map(([x, y], i) => Art.glow(x, y, 10, 'Warm', (i % 3 ? .7 : 1) * k, 'rtw rtw' + (i % 3))).join(''); }
      svg += `<rect width="360" height="270" fill="url(#aVignette)" opacity=".55" pointer-events="none"/>`; }
    if (!isOpen) svg += `<rect width="360" height="270" fill="#2B1F35" opacity=".45"/><text x="180" y="150" text-anchor="middle" font-size="40">🔒</text>`;
    svg += '</svg>';
    const room = el('div', { class: 'room' + (D.edit && isOpen ? ' edit' : '') }); room.innerHTML = svg;
    if (D.edit && isOpen) this.decoDrag(room, r);
    // игра 3.2: выключатель «💡 Свет» — вечером и ночью; состояние запоминается для каждой комнаты (S.lights)
    if (isOpen && !D.edit && typeof RoomLight !== 'undefined' && (phase === 'night' || phase === 'sunset')){ const on = RoomLight.on(r);
      room.append(el('button', { class: 'chip lightbtn' + (on ? '' : ' off'), text: Tr('💡 Свет'), title: on ? Tr('Выключить свет') : Tr('Включить свет'), 'aria-pressed': on ? 'true' : 'false',
        onclick: e => { e.stopPropagation(); const now = RoomLight.toggle(r); Sound.play('tick'); this.toast(now ? Tr('Свет включён. Тепло и уютно.') : Tr('Свет выключен. Луна светит в окно, коты зевают.')); this.renderHome(); } })); }
    // нажатие на кота (вне режима расстановки): реакция, мяуканье, мурчание. Обработчик вешается всегда, режим проверяется в момент нажатия
    let swiped = false;
    room.addEventListener('click', e => { if (D.edit || swiped){ swiped = false; return; }
      const sp = e.target.closest('.sprite'); if (sp){ const cat = Cats.get(sp.dataset.id); if (cat) this.petSprite(sp, cat); } });
    if (isOpen) this.catWalk(room, r); // волна 1: плавный переход котов на новые места
    // свайп между комнатами. Правки 1.3: на области комнаты touch-action: pan-y (вертикально листает страница, горизонталь — наша);
    // порог 40 px, жест должен быть горизонтальным; если браузер всё же забрал жест (pointercancel) — решаем по последней точке
    let sw = null; const swipeEnd = (x, y) => { const s = sw; sw = null; if (!s || D.edit) return false; const dx = x - s.x, dy = y - s.y;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.4) return false; swiped = true; this.flipRoom(dx < 0 ? 1 : -1); return true; };
    room.addEventListener('pointerdown', e => { if (!e.isPrimary || e.button > 0) return; sw = { x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, id: e.pointerId }; swiped = false; });
    room.addEventListener('pointermove', e => { if (sw && e.pointerId === sw.id){ sw.lx = e.clientX; sw.ly = e.clientY; } }, { passive: true });
    room.addEventListener('pointerup', e => { if (sw && e.pointerId === sw.id) swipeEnd(e.clientX, e.clientY); });
    room.addEventListener('pointercancel', e => { if (sw && e.pointerId === sw.id) swipeEnd(sw.lx, sw.ly); });
    const idx = ROOM_IDS.indexOf(r), nav = el('div', { class: 'roomnav' },
      el('button', { class: 'btn small alt', text: '‹', onclick: () => this.flipRoom(-1) }),
      el('div', { class: 'rn' }, el('b', { text: ROOMS[r].name }), el('span', { class: 'muted', text: isOpen ? Tr(` · жильцов {a}, мест {b}`, { a: Places.roomUsed(r), b: Places.roomBeds(r) }) : Tr(' · закрыта') })),
      el('button', { class: 'btn small alt', text: '›', onclick: () => this.flipRoom(1) }));
    const dots = el('div', { class: 'rdots' }); ROOM_IDS.forEach((id, i) => dots.append(el('i', { class: (i === idx ? 'on' : '') + (open.includes(id) ? '' : ' lock') })));
    const out = [el('h2', { text: Tr('Кошатник') }), nav, room, dots];
    if (sets.length){ const bar = el('div', { class: 'setbar' }); // волна 1: прогресс наборов в этой комнате
      for (const x of sets) bar.append(el('span', { class: 'chip' + (x.full ? ' full' : ''), title: x.set.desc, text: x.full ? Tr(`✓ «{name}» собран · +{a}% монет за заказы`, { name: x.set.name, a: Math.round(BALANCE.spend.decorSets.bonus * 100) }) : `«${x.set.name}» ${x.have}/${x.total}` }));
      out.push(bar); }
    if (!isOpen){ const R = ROOMS[r], need = Math.max(0, R.orders - Rooms.doneOrders());
      out.push(el('div', { class: 'box' }, el('h3', { text: Tr(`{name}: ещё закрыта`, { name: R.name }) }), el('p', { text: R.desc }),
        el('p', { class: 'muted', text: Tr(`Спальных мест: {beds}. Цена: {a}{b}.`, { beds: R.beds, a: nw(R.price, 'монета', 'монеты', 'монет'), b: R.orders ? Tr(`, нужно выполнить заказов: {orders}{a}`, { orders: R.orders, a: need ? Tr(` (осталось {need})`, { need }) : ' ✓' }) : '' }) }),
        el('button', { class: 'btn' + (need || S.coins < R.price ? ' off' : ''), text: Tr(`Открыть за {price}`, { price: R.price }), onclick: () => { const x = Rooms.open(r);
          if (x.error){ Sound.play('soft'); return this.toast(x.error); } Sound.play('fanfare'); FX.burst(innerWidth / 2, innerHeight / 3, 20); this.toast(Tr(`Комната «{name}» открыта! +{beds} спальных мест.`, { name: R.name, beds: R.beds })); this.renderHome(); } })));
      return out; }
    const owned = Object.keys(DECOR).filter(id => S.decor.owned[id]);
    if (D.edit){
      if (D.sel && !S.decor.placed.includes(D.sel)) D.sel = null;
      const tray = el('div', { class: 'tray' });
      for (const id of owned){ const n = Decor.stock(id); if (n > 0) tray.append(el('button', { class: 'chip', text: `${DECOR[id].name} ×${n}`,
        onclick: () => { const e = Decor.put(id, r); if (!e){ Sound.play('soft'); return this.toast(Tr('Свободного места не нашлось — убери что-нибудь в кладовку.')); }
          D.sel = e; Sound.play('pop'); this.renderHome(); } })); }
      if (D.sel){ const p = D.sel, kind = Decor.kind(p.i);
        out.push(el('div', { class: 'dsel' }, el('b', { text: DECOR[p.i].name }), el('span', { class: 'muted', text: kind === 'wall' ? Tr(' · на стене') : kind === 'rug' ? Tr(' · коврик') : Tr(' · на полу') }),
          el('button', { class: 'btn small alt', text: Tr('↔ Отразить'), onclick: () => { Decor.flip(p); Sound.play('tap'); this.renderHome(); } }),
          el('button', { class: 'btn small alt', text: Tr('Убрать в кладовку'), onclick: () => { Decor.stash(p); D.sel = null; Sound.play('blip'); this.renderHome(); } }))); }
      out.push(el('p', { class: 'muted', text: D.sel ? Tr('Подержи предмет и перетащи на новое место. Настенные вещи — только на стене, остальное — на полу.') : Tr('Нажми на предмет, чтобы выбрать его; подержи и перетащи, чтобы переставить. Вещи из кладовки появляются в свободном месте.') }));
      if (tray.childElementCount) out.push(el('div', { class: 'muted', text: Tr('Кладовка:') }), tray);
    } else {
      const hidden = Math.max(0, cats.length - lay.length);
      out.push(el('p', { class: 'muted', text: !cats.length ? Tr('В этой комнате пока никто не живёт.')
        : Tr(`Нажми на кота, чтобы погладить. Всего спальных мест: {a} из {b} занято.{c}{d}`, { a: Places.used(), b: Places.total(), c: hidden ? Tr(` Ещё {a} прячутся под мебелью.`, { a: nw(hidden, 'кот', 'кота', 'котов') }) : '', d: owned.length ? '' : Tr(' Купи лежанку — это ещё одно спальное место.') }) }));
      const tips = Cats.list().filter(c => c.home === 'retired');
      if (tips.length){ const h = Math.floor(Date.now() / 36e5), who = tips[h % tips.length];
        const b = el('div', { class: 'coach' }); b.append(this.catArt(who, 'pa'), el('div', { text: Tr(`{name} (на пенсии) советует: «{a}»`, { name: who.name, a: RETIRED_TIPS[(h + who.seed) % RETIRED_TIPS.length] }) })); out.push(b); }
      else if (S.flags.tutorial >= TUTORIAL.done){ const h = Math.floor(Date.now() / 36e5); if (h % 3 === 0){ const b = el('div', { class: 'coach' }); b.innerHTML = OWL_SVG; b.append(el('div', { text: OWL_TIPS[h % OWL_TIPS.length] })); out.push(b); } }
    }
    out.push(el('div', { class: 'row', style: 'margin-top:0' },
      el('button', { class: 'btn small' + (D.edit ? '' : ' alt'), text: D.edit ? Tr('Готово') : Tr('Обустроить'), onclick: () => { D.edit = !D.edit; D.hand = null; D.sel = null; this.renderHome(); } }),
      el('button', { class: 'btn small alt', text: Tr('Магазин декора'), onclick: () => this.openShop() }),
      // правки 6: отделка комнаты (3 уровня, только красота)
      isOpen && typeof Finish !== 'undefined' && this.openFinish ? el('button', { class: 'btn small alt', text: Tr(`Отделка {a}{b}`, { a: '★'.repeat(Finish.lv(r)), b: '☆'.repeat(3 - Finish.lv(r)) }), onclick: () => this.openFinish(r) }) : null));
    return out;
  },
  flipRoom(d){ const i = ROOM_IDS.indexOf(this.room); this.room = ROOM_IDS[(i + d + ROOM_IDS.length) % ROOM_IDS.length]; this.deco.hand = null; Sound.play('whoosh'); this.renderHome(); },
  /** «У порога»: подарки за заказы и призы казино, которым пока не хватило места. */
  waitBlock(){
    const grid = el('div', { class: 'grid' }), WHY = { gift:Tr('подарок за заказ'), casino:Tr('ждёт в гардеробе казино'), stray:Tr('бродяга') };
    for (const c of S.wait){ const v = playerView(c);
      grid.append(el('div', { class: 'card' }, this.catArt(c), el('div', { class: 'nm', text: c.name }), el('div', { class: 'rar ' + v.rarity.tier, text: v.rarity.name }),
        el('div', { class: 'badge', text: WHY[c.wait] || Tr('ждёт') }),
        el('button', { class: 'btn small', text: Tr('Впустить'), onclick: () => { const r = Wait.letIn(c.id); if (r && r.error){ Sound.play('soft'); return this.toast(r.error); }
          if (r){ Sound.catMeow(r); this.toast(Tr(`{name} теперь живёт в кошатнике!`, { name: r.name })); this.renderHome(); } } }))); }
    return el('div', { class: 'box waitbox' }, el('h3', { text: Tr(`Ждут у порога: {n}`, { n: S.wait.length }) }),
      el('p', { class: 'muted', text: Tr(`Им пока негде спать. Свободных мест: {a} из {b}. Они подождут сколько угодно.`, { a: Places.free(), b: Places.total() }) }), grid); },
  /** Волна 1: «Обустроить» — выбор касанием, перенос после короткого удержания (мышью — сразу при движении), привязка к сетке.
      Во время переноса двигается только CSS transform группы; комната перерисовывается один раз — когда предмет отпустили. */
  decoDrag(room, r){ const D = this.deco, svg = room.querySelector('svg.rmfg') || room.querySelector('svg'); let st = null;
    const pt = e => { const m = svg.getScreenCTM(); if (!m) return null; const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(m.inverse()); };
    const groups = k => [...svg.querySelectorAll(`.dk[data-k="${k}"]`)];
    const begin = () => { st.drag = true; room.classList.add('dragging'); groups(st.k).forEach(g => g.classList.add('mv')); try { svg.setPointerCapture(st.id); } catch {} Sound.play('tap'); };
    svg.addEventListener('pointerdown', e => { const g = e.target.closest('.dk');
      if (!g){ st = { none: true, x0: e.clientX, y0: e.clientY }; return; }
      const p = S.decor.placed[+g.dataset.k], q = p && pt(e); if (!q) return;
      st = { k: +g.dataset.k, p, q0: q, x0: e.clientX, y0: e.clientY, drag: false, moved: false, id: e.pointerId, mouse: e.pointerType === 'mouse' };
      if (!st.mouse){ const s = st; s.t = setTimeout(() => { if (st === s && !s.drag && !s.moved) begin(); }, 260); } });
    svg.addEventListener('pointermove', e => { if (!st || st.none) return;
      if (!st.drag){ if (Math.hypot(e.clientX - st.x0, e.clientY - st.y0) > 6){ if (st.mouse) begin(); else { st.moved = true; clearTimeout(st.t); } } if (!st.drag) return; }
      const q = pt(e); if (!q) return; const nx = Decor.snap(st.p.x + q.x - st.q0.x), ny = Decor.snap(st.p.y + q.y - st.q0.y), ok = Decor.canAt(st.p.i, nx, ny, r, st.p);
      st.nx = nx; st.ny = ny; st.ok = ok;
      for (const g of groups(st.k)){ g.style.transform = `translate(${nx - st.p.x}px, ${ny - st.p.y}px)`; g.classList.toggle('bad', !ok); } });
    const end = (e, cancel) => { if (!st) return; const s = st; st = null; clearTimeout(s.t); room.classList.remove('dragging');
      if (s.none){ if (!cancel && D.sel && Math.hypot(e.clientX - s.x0, e.clientY - s.y0) < 6){ D.sel = null; this.renderHome(); } return; }
      if (s.drag){ if (!cancel && s.nx != null && (s.nx !== s.p.x || s.ny !== s.p.y)){
          if (s.ok && Decor.move(s.p, s.nx, s.ny)) Sound.play('pop');
          else { Sound.play('soft'); this.toast(Decor.kind(s.p.i) === 'wall' ? Tr('Эту вещь можно повесить только на стену, на свободное место.') : Tr('Сюда не встанет: место занято или это стена.')); } }
        D.sel = s.p; this.renderHome(); return; }
      if (!cancel && !s.moved){ D.sel = s.p; Sound.play('blip'); this.renderHome(); } };
    svg.addEventListener('pointerup', e => end(e, false)); svg.addEventListener('pointercancel', e => end(e, true));
    svg.addEventListener('touchmove', e => { if (st && st.drag) e.preventDefault(); }, { passive: false }); // пока тащим — страница не прокручивается
    svg.addEventListener('contextmenu', e => e.preventDefault()); },
  roomCell(c){
    const D = this.deco, r = this.room, p = Decor.at(c, r);
    if (D.hand){ if (p){ Sound.play('soft'); return this.toast(Tr(`Тут уже стоит {a}.`, { a: DECOR[p.i].name.toLowerCase() })); }
      if (Decor.place(D.hand, c, r)){ Sound.play('pop'); if (!Decor.stock(D.hand)) D.hand = null; } }
    else if (p){ Decor.take(c, r); D.hand = p.i; Sound.play('blip'); }
    this.renderHome();
  },
  /** Волна 1: коты не телепортируются — если кот сменил место, он плавно идёт со старого на новое (только CSS transform, один раз на смену места). */
  catPos: {},
  catWalk(room, r){ const old = this.catPos, now = {}, moves = [], calm = matchMedia('(prefers-reduced-motion: reduce)').matches, slot = () => Math.floor(Date.now() / (CONFIG.room.shuffleMinutes * 60000));
    this.roomSlot = slot();
    // раз в несколько минут коты сами меняют места: перерисовываем только комнату (не весь экран), когда вкладка видна и не идёт расстановка
    if (!this.roomTimer) this.roomTimer = setInterval(() => { if (this.current !== 'home' || this.deco.edit || document.hidden || slot() === this.roomSlot) return;
      const prev = document.querySelector('#scr-home .room'), fresh = prev && this.roomBlock().find(n => n && n.classList && n.classList.contains('room')); if (fresh) prev.replaceWith(fresh); }, 10000);
    for (const sp of room.querySelectorAll('.sprite[data-id]')){ const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(sp.getAttribute('transform') || ''); if (!m) continue;
      const id = sp.dataset.id, x = +m[1], y = +m[2], o = old[id]; now[id] = { r, x, y };
      if (!calm && o && o.r === r && Math.hypot(o.x - x, o.y - y) > 4){ sp.style.transform = `translate(${o.x}px, ${o.y}px)`; moves.push([sp, x, y, Math.hypot(o.x - x, o.y - y)]); } }
    for (const id in old) if (old[id].r !== r && !now[id]) now[id] = old[id]; // коты из других комнат — помним, где были
    this.catPos = now; if (!moves.length) return;
    requestAnimationFrame(() => requestAnimationFrame(() => { for (const [sp, x, y, d] of moves){ const s = Math.min(2.6, .9 + d / 140);
      sp.classList.add('walk'); sp.style.transition = `transform ${s.toFixed(2)}s ease-in-out`; sp.style.transform = `translate(${x}px, ${y}px)`;
      setTimeout(() => sp.classList.remove('walk'), s * 1000); } })); },
  shopTab: 'all',
  openShop(){
    const grid = el('div', { class: 'shop' }), USE = { sleep:Tr('спальное место +1'), play:Tr('тут играют'), hide:Tr('тут прячутся'), beauty:Tr('для уюта') }; let sh;
    const tabs = el('div', { class: 'chips' }), T = this.shopTab;
    [['all', Tr('Всё')], ['sets', Tr('Наборы')], ['sleep', Tr('Спальные')], ['play', Tr('Игровые')], ['hide', Tr('Прятки')], ['beauty', Tr('Красота')], ['wall', Tr('На стену')]].forEach(([id, t]) =>
      tabs.append(el('button', { class: 'chip' + (T === id ? ' on' : ''), text: t, onclick: () => { this.shopTab = id; sh.close(); this.openShop(); } })));
    // дополнение 3: новогодний декор продаётся только в праздники и стоит первым
    let order = Object.entries(DECOR).filter(([, d]) => !d.ny || Holiday.shop()).sort((a, b) => (b[1].ny ? 1 : 0) - (a[1].ny ? 1 : 0));
    // волна 1: вкладка «Наборы» — предметы по наборам, над каждым набором — прогресс
    const setOf = id => Object.keys(DECOR_SETS).find(k => DECOR_SETS[k].items.includes(id)), full = Decor.fullSets();
    if (T === 'sets') order = Object.keys(DECOR_SETS).flatMap(k => DECOR_SETS[k].items.map(i => [i, DECOR[i]]));
    for (const [id, d] of order){ if (T === 'wall' ? Decor.kind(id) !== 'wall' : T !== 'all' && T !== 'sets' && d.use !== T) continue;
      const sk = setOf(id); if (T === 'sets' && DECOR_SETS[sk].items[0] === id){ const s = DECOR_SETS[sk];
        grid.append(el('div', { class: 'it', style: 'grid-column:1/-1;border-color:' + s.color }, el('div', { class: 'nm', text: Tr(`Набор «{name}»`, { name: s.name }) }),
          el('div', { class: 'd', text: Tr(`Куплено {a} из {n}. `, { a: Decor.setOwned(sk), n: s.items.length }) + (full[sk] ? Tr(`Собран в комнате «{a}» ✓`, { a: ROOMS[full[sk]].name }) : Tr('Поставь все предметы в одну комнату: ') + s.desc.toLowerCase().replace(/\.$/, '') + Tr(', а монет за заказы станет на 1% больше.')) }))); }
      const art = el('div'); art.innerHTML = `<svg viewBox="-4 -20 68 72" xmlns="http://www.w3.org/2000/svg">${DECOR_ART[id].back}${DECOR_ART[id].front}</svg>`;
      grid.append(el('div', { class: 'it' }, art, el('div', { class: 'nm', text: d.name }), el('div', { class: 'd', text: d.desc }),
        sk ? el('div', { class: 'set', style: 'color:' + DECOR_SETS[sk].color, text: Tr(`Набор «{a}» · {b}/{c}`, { a: DECOR_SETS[sk].name, b: Decor.setOwned(sk), c: DECOR_SETS[sk].items.length }) }) : '',
        el('div', { class: 'muted', style: 'font-size:12px', text: Tr(`{a}{b}{c}{d} · есть: {e}`, { a: d.ny ? Tr('🎄 новогоднее · ') : '', b: USE[d.use], c: Decor.kind(id) === 'wall' ? Tr(' · на стену') : '', d: d.room ? Tr(' · для комнаты «') + ROOMS[d.room].name + '»' : '', e: S.decor.owned[id] || 0 }) }),
        el('button', { class: 'btn small', style: 'margin-top:4px', text: Tr(`Купить · {price}`, { price: d.price }), onclick: () => {
          const r = Decor.buy(id); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
          Sound.play('chime'); sh.close(); if (!Rooms.isOpen(this.room)) this.room = 'living';
          const e = Decor.put(id, this.room); this.deco.edit = true; this.deco.hand = null; this.deco.sel = e; this.show('home');
          this.toast(e ? Tr(`«{name}» уже в комнате. Подержи и перетащи, куда нравится.`, { name: d.name }) : Tr(`«{name}» в кладовке: в комнате пока нет места.`, { name: d.name })); } }))); }
    sh = this.sheet(el('div', { class: 'title', text: Tr('Магазин декора') }), el('div', { class: 'sub', text: Tr('Спальные вещи дают котятам место. Коты спят, играют и прячутся в том, что ты поставишь.') }), tabs, grid,
      el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Закрыть'), onclick: () => sh.close() })));
  },
  /** Реакция кота-спрайта (комната, город) на касание. */
  petSprite(node, cat){
    if (node._busy) return; node._busy = true;
    const hop = node.querySelector('.hop'), r = node.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * .3, done = () => { node._busy = false; };
    Sound.lastAt = performance.now();
    if (node.classList.contains('sleep')){ Sound.catPurr(cat, 2.4, .6); FX.hearts(x, y, 3); this.toast(Tr(`{name} спит и мурчит во сне.`, { name: cat.name })); return setTimeout(done, 1200); }
    // видимые причуды (дополнение 1): реакция зависит от причуды кота
    const Q = cat.quirk, F = QUIRK_FX;
    if (Math.random() < .55 && [F.dog, F.chin, F.socks, F.fish, F.thinks, F.water, F.laces].includes(Q)){
      if (Q === F.dog){ Sound.play('bark'); node.classList.add('q-wag'); this.toast(Tr(`{name} виляет хвостом и тявкает: «Тяв!» Кажется, считает себя собакой.`, { name: cat.name })); }
      else if (Q === F.chin){ Sound.catPurr(cat, 2.6, 1); FX.hearts(x, y, 8); this.toast(Tr(`{name} подставляет подбородок и мурчит громче мотора.`, { name: cat.name })); }
      else if (Q === F.socks){ Sound.play('pop'); this.toast(Tr(`{name} гордо показывает носок. Чей он — тайна.`, { name: cat.name })); }
      else if (Q === F.fish){ Sound.catMeow(cat); this.toast(Tr(`{name} обнюхивает твои пальцы: вдруг там рыбка?`, { name: cat.name })); }
      else if (Q === F.thinks){ Sound.play('soft'); this.toast(Tr(`{name} громко думает: «Хм-м… а что, если еда сама придёт?»`, { name: cat.name })); }
      else if (Q === F.water){ Sound.play('splash'); this.toast(Tr(`{name} проверяет, не мокрые ли у тебя руки. Нет? Тогда можно гладить.`, { name: cat.name })); }
      else { Sound.play('tap'); Juice.hop(hop, 18); this.toast(Tr(`{name} охотится на твой шнурок!`, { name: cat.name })); }
      return setTimeout(() => { node.classList.remove('q-wag'); done(); }, 1200); }
    const q = Math.random();
    if (q < .5){ Sound.catMeow(cat); Juice.hop(hop, 12).then(done); }
    else if (q < .86){ Sound.catPurr(cat, 1.6, .8); FX.hearts(x, y, 5); setTimeout(done, 1000); }
    else { Sound.play('soft'); this.toast(Tr(`{name} делает вид, что не {a}.`, { name: cat.name, a: catG(cat, 'заметил', 'заметила') })); setTimeout(done, 800); }
  },
  orderCard(raw){
    const o = Orders.card(raw), gen = o.id.startsWith('gen_');
    const box = el('div', { class: 'order' + (S.flags.tutorial === 2 && o.type === 'puzzle' ? ' glow' : '') },
      el('div', { class: 'who', text: `${o.from} · ${o.building}${gen ? Tr(' · новый заказ') : ''}${o.gift === 'cat' ? Tr(' · 🎁 подарок: котик') : o.gift === 'stray' ? Tr(' · 🎁 приведёт бродягу') : ''}` }), el('div', { class: 'txt', text: Tutorial.fill(o.text) }));
    if (o.type === 'puzzle'){
      const L = LEVELS[o.level], best = S.puzzles[o.level] ? S.puzzles[o.level].stars : 0;
      if (gen){ const fit = Cats.adults().filter(c => Orders.matches(c, o.need));
        box.append(fit.length ? el('button', { class: 'btn small', text: Tr('Выбрать кота'), onclick: () => this.pickCat(Tr('Кто пойдёт?'), fit, id => this.startPuzzle(o.level, [id], { orderId: o.id })) })
          : el('span', { class: 'badge', text: Tr('Подходящего взрослого кота пока нет — выведи его!') }), el('span', { class: 'muted', text: `  +${o.reward}` })); }
      else box.append(el('button', { class: 'btn small', text: L.pair ? Tr('Выбрать двух котов') : Tr('Выбрать кота'), onclick: () => this.choosePuzzleCats(o.level, { orderId: o.id }) }),
        el('span', { class: 'muted', text: (L.pair ? Tr('  вдвоём') : '') + (best ? Tr('  лучший результат: ') + '★'.repeat(best) : '') }));
    } else box.append(el('span', { class: 'badge', text: (o.id.startsWith('cus_') ? Tr('Особый заказ · ') : Tr('Цель разведения · ')) + Tr('без срока · +') + (o.reward != null ? o.reward : CONFIG.rewards.breedOrder) }));
    return box;
  },
  /** Странный заказ недели: одно правило переворачивает знакомую механику. Пул идёт по кругу. */
  weeklyCard(){
    const id = Weekly.current(), L = LEVELS[id], done = Weekly.done(), best = S.puzzles[id] ? S.puzzles[id].stars : 0;
    return el('div', { class: 'order weird' }, el('div', { class: 'who', text: Tr(`Странный заказ недели · {a}`, { a: BUILDINGS[L.building] }) }),
      el('div', { class: 'txt', text: `«${L.name}». ${L.intro}` }),
      el('button', { class: 'btn small', text: Tr('Выбрать кота'), onclick: () => this.choosePuzzleCats(id, { weekly: true }) }),
      el('span', { class: 'muted', text: done ? Tr(`  награда этой недели получена{a}`, { a: best ? ' · ' + '★'.repeat(best) : '' }) : Tr(`  +{weird} · сменится через {a} дн.`, { weird: CONFIG.rewardsMore.weird, a: Weekly.daysLeft() }) }));
  },
});
