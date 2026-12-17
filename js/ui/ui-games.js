/* Игры города: казино, рыбалка, «три в ряд», головоломки. Пункт 19: вынесено из ui.js без изменений поведения. Тексты игрока — только через textContent. */
Object.assign(UI, {
  /** Казино «Мурлюкс»: колесо фортуны и котячий слот 3×3. Только игровые монеты. Шансы честно показаны. */
  casinoTab: 'wheel', wheelRot: 0,
  openCasino(){ const C = CONFIG.casino; let sh;
    const body = el('div'), res = el('div', { class: 'casres' }), coins = el('div', { class: 'muted', style: 'text-align:center' });
    const legLine = el('div', { class: 'muted casleg', style: 'text-align:center;font-weight:800' }); // правки 2.1: честная строка про легендарного кота
    const upd = () => { coins.textContent = Tr(`Монет: {coins} · бесплатных прокрутов колеса: {a} · угощений: {b}`, { coins: S.coins, a: Casino.freeLeft() + Casino.againLeft(), b: Items.count('treat') }); legLine.textContent = Casino.legText(); };
    const tabs = el('div', { class: 'tabs' }); const show = t => { this.casinoTab = t; [...tabs.children].forEach(b => b.classList.toggle('alt', b.dataset.t !== t)); res.replaceChildren(); t === 'jack' && this.casinoJack ? this.casinoJack(body, res, upd) : t === 'crash' && this.casinoCrash ? this.casinoCrash(body, res, upd) : t === 'brook' && this.casinoBrook ? this.casinoBrook(body, res, upd) : t === 'slot' ? (this.casinoSlot ? this.casinoSlot(body, res, upd, showPrize) : slot()) : (this.casinoWheel ? this.casinoWheel(body, res, upd, showPrize) : wheel()); };
    [['wheel', Tr('Колесо')], ['slot', Tr('Слот')], ['jack', Tr('Мурджек')], ['crash', Tr('Кот на шкафу')], ['brook', Tr('Мокрые лапки')]].filter(([t]) => t === 'wheel' || t === 'slot' || (t === 'jack' ? this.casinoJack : t === 'brook' ? this.casinoBrook : this.casinoCrash)).forEach(([t, n]) => { const b = el('button', { class: 'btn small', text: n, onclick: () => show(t) }); b.dataset.t = t; tabs.append(b); });
    /** Понятный текст приза — никогда не пустой и не «null». */
    const showPrize = (pr, title) => { res.replaceChildren(); const lines = [];
      if (!pr || !(pr.coins || pr.decor || pr.cat || pr.treat || pr.again || pr.guest)){ res.append(el('p', { text: Tr('В этот раз мимо. Коты сочувственно моргают.') })); return; }
      if (title) res.append(el('h3', { text: title }));
      if (pr.coins) lines.push(`+${nw(pr.coins, 'монета', 'монеты', 'монет')}${pr.decorFull ? Tr(' (весь декор уже есть — монетами взамен)') : ''}`);
      if (pr.decors && pr.decors.length > 1) lines.push(Tr('Декор: ') + pr.decors.map(d => `«${DECOR[d].name}»`).join(', ') + Tr(' — уже в кладовке'));
      else if (pr.decor) lines.push(Tr(`Декор: «{a}» — уже в кладовке`, { a: DECOR[pr.decor].name }));
      if (pr.treat) lines.push(Tr(`{icon} Угощение ×{treat}: угости любого кота в его карточке — он засияет «Ухоженным»`, { icon: ITEMS.treat.icon, treat: pr.treat }));
      if (pr.again) lines.push(Tr('Бесплатный прокрут ещё раз! Жми «Ещё раз!»'));
      if (pr.guest) lines.push(Tr(`Редкий гость {name} {a} в город погостить. Загляни к бродягам в «Городе» — его можно приютить, если дома есть место.`, { name: pr.guest.name, a: catG(pr.guest, 'пришёл', 'пришла') }));
      if (pr.legSub){ const d = Casino.legDaysLeft(); lines.push(Tr(`Легендарный кот из казино уже был на этой неделе — вместо него этот приз. Снова можно через {d} {a}.`, { d, a: plural(d, 'день', 'дня', 'дней') })); }
      lines.forEach(t => res.append(el('p', { style: 'font-weight:800', text: t })));
      if (pr.cat){ const v = playerView(pr.cat); res.append(el('h3', { text: Tr(`{name} — {a} кот!`, { name: pr.cat.name, a: v.rarity.name.toLowerCase() }) }), this.catArt(pr.cat),
        el('p', { class: 'muted', text: pr.where === 'wait' ? Tr('Дома нет свободного места — кот ждёт в гардеробе казино (у порога), пока место не появится.') : Tr(`{name} уже дома. Его скрытые гены — тайна, как у любого бродяги.`, { name: pr.cat.name }) }));
        if (v.rarity.tier === 'legendary' || v.rarity.tier === 'rare') Sound.play(v.rarity.tier); }
      FX.burst(innerWidth / 2, innerHeight / 2.4, pr.cat ? 28 : 14); Sound.play('fanfare'); if (pr.cat) setTimeout(() => Sound.catMeow(pr.cat), 700); };
    const wheel = () => { const W = C.wheel, tot = W.reduce((n, x) => n + x.w, 0), vtot = W.reduce((n, x) => n + (x.vw || x.w), 0); let a = 0, svgs = '', top = '';
      const pt = (deg, r) => [150 + r * Math.sin(deg * Math.PI / 180), 150 - r * Math.cos(deg * Math.PI / 180)];
      // ширина сектора на экране — vw (легенда заметная), а шанс — честный w
      for (const x of W){ const a1 = a + (x.vw || x.w) / vtot * 360, [x0, y0] = pt(a, 130), [x1, y1] = pt(a1, 130), mid = (a + a1) / 2, [tx, ty] = pt(mid, 84), leg = x.kind === 'cat';
        svgs += `<path d="M150 150 L${x0.toFixed(1)} ${y0.toFixed(1)} A130 130 0 ${a1 - a > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${leg ? 'url(#legsec)' : x.c}" stroke="#2B1F35" stroke-width="${leg ? 3.5 : 2.5}"/>`;
        svgs += `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" font-size="${leg ? 12 : 10.5}" font-weight="900" fill="#2B1F35" text-anchor="middle" dominant-baseline="middle" transform="rotate(${(mid - 90).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})">${x.name}</text>`;
        if (leg){ const [cx, cy] = pt(mid, 113); top += `<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${mid.toFixed(1)})"><path d="M-10 5 L-11 -6 L-5 -1 L0 -9 L5 -1 L11 -6 L10 5 Z" fill="#FFE27A" stroke="#2B1F35" stroke-width="2" stroke-linejoin="round"/></g>`;
          for (const [d, r] of [[-.32, 60], [.3, 52], [-.12, 40], [.2, 100]]){ const [sx, sy] = pt(mid + (a1 - a) * d, r); top += `<path class="twinkle" d="M${sx.toFixed(1)} ${(sy - 5).toFixed(1)} Q${sx.toFixed(1)} ${sy.toFixed(1)} ${(sx + 5).toFixed(1)} ${sy.toFixed(1)} Q${sx.toFixed(1)} ${sy.toFixed(1)} ${sx.toFixed(1)} ${(sy + 5).toFixed(1)} Q${sx.toFixed(1)} ${sy.toFixed(1)} ${(sx - 5).toFixed(1)} ${sy.toFixed(1)} Q${sx.toFixed(1)} ${sy.toFixed(1)} ${sx.toFixed(1)} ${(sy - 5).toFixed(1)} Z" fill="#fff"/>`; } }
        x._a = [a, a1]; a = a1; }
      const box = el('div', { class: 'wheelbox' }); box.innerHTML = `<svg viewBox="0 0 300 310" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="legsec" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#FFF4C7"/><stop offset=".6" stop-color="#F5C04A"/><stop offset="1" stop-color="#F08A4B"/></radialGradient></defs><ellipse cx="150" cy="300" rx="100" ry="8" fill="#2B1F35" opacity=".2"/><circle cx="150" cy="150" r="146" fill="#B8862E" stroke="#2B1F35" stroke-width="4"/><circle cx="150" cy="150" r="141" fill="#2E2340"/><path d="M22 130 A130 130 0 0 1 230 40" fill="none" stroke="#FFE7A0" stroke-width="3" opacity=".7"/>` +
        Array.from({ length: 24 }, (_, i) => { const [bx, by] = pt(i * 15, 137); return `<circle class="bulb" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="3.5" fill="#F5C04A" style="animation-delay:${(i % 4) * .2}s"/>`; }).join('') +
        `<g class="wheel" style="transform:rotate(${this.wheelRot}deg)">${svgs}${top}</g><circle cx="150" cy="150" r="129" fill="none" stroke="#2B1F35" stroke-width="10" opacity=".12"/><path d="M40 108 A118 118 0 0 1 222 46" fill="none" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round" opacity=".16"/><path d="M262 196 A118 118 0 0 1 120 266" fill="none" stroke="#2B1F35" stroke-width="12" stroke-linecap="round" opacity=".14"/>` +
        `<circle cx="150" cy="150" r="22" fill="#F5C04A" stroke="#2B1F35" stroke-width="3"/><circle cx="150" cy="150" r="15" fill="#FFE27A"/><path d="M140 143 a7 7 0 0 1 12 -5" stroke="#fff" stroke-width="2.4" fill="none" opacity=".8" stroke-linecap="round"/><path d="M150 160 m-5 0 a5 4 0 1 0 10 0 a5 4 0 1 0 -10 0 M143 152 h.01 M147 148 h.01 M153 148 h.01 M157 152 h.01" fill="#E86A86" stroke="#E86A86" stroke-width="3.4" stroke-linecap="round"/>` +
        `<path d="M138 2 h24 l-12 26 z" fill="#E86A86" stroke="#2B1F35" stroke-width="3" stroke-linejoin="round"/><path d="M143 6 h7 l-4 9 z" fill="#fff" opacity=".55"/></svg>`;
      const go = free => { const r = Casino.spinWheel(free); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
        Sound.play('coin'); btns.querySelectorAll('button').forEach(b => b.disabled = true); res.replaceChildren(el('p', { class: 'muted', text: Tr('Крутится…') }));
        const [a0, a1] = r.sec._a, land = a0 + (a1 - a0) * (.2 + Math.random() * .6), base = Math.ceil(this.wheelRot / 360) * 360;
        this.wheelRot = base + 360 * 5 + (360 - land); const g = box.querySelector('.wheel'); g.style.transition = 'transform 4.2s cubic-bezier(.12,.75,.2,1)'; g.style.transform = `rotate(${this.wheelRot}deg)`;
        let k = 0; const tick = setInterval(() => { Sound.play('tick'); if (++k > 22) clearInterval(tick); }, 150);
        setTimeout(() => { clearInterval(tick); showPrize(r.prize, `${r.sec.name}!`); upd(); this.refresh(); btns.querySelectorAll('button').forEach(b => b.disabled = false); fill(); }, 4300); };
      const btns = el('div', { class: 'row' }); const fill = () => { const list = [];
        if (Casino.againLeft()) list.push(el('button', { class: 'btn', text: Tr(`Ещё раз! ({a})`, { a: Casino.againLeft() }), onclick: () => go('again') }));
        if (Casino.freeLeft()) list.push(el('button', { class: 'btn', text: Tr('Бесплатный прокрут'), onclick: () => go(true) }));
        list.push(el('button', { class: 'btn' + (list.length ? ' alt' : ''), text: Tr(`Крутить · {wheelPrice}`, { wheelPrice: C.wheelPrice }), onclick: () => go(false) }));
        btns.replaceChildren(...list); }; // только настоящие кнопки — никаких пустых значений (раньше здесь появлялось «null»)
      fill();
      const odds = el('details', { class: 'odds' }, el('summary', { text: Tr('Шансы колеса (честные)') }),
        ...W.map(x => el('div', { text: `${x.name}: ${(x.w / tot * 100).toFixed(x.w / tot < .1 ? 1 : 0)}%${x.kind === 'cat' ? Tr(' — сектор нарисован шире, но шанс ровно такой') : ''}` })),
        el('div', { class: 'muted', text: Tr('Декор: если всё уже куплено — монеты взамен. «Ещё раз!» — бесплатный прокрут. Редкий гость приходит в город погостить, а не насовсем.') }));
      body.replaceChildren(box, btns, odds); };
    const sym = k => { const d = el('div', { title: k }); if (typeof CasinoArt !== 'undefined') d.innerHTML = CasinoArt.slot(k); else d.textContent = SLOT_ICONS[k]; return d; }; // этап 2: символы слота нарисованы кодом
    const slot = () => { const icons = Object.keys(C.reel), CELL = 54, box = el('div', { class: 'slotbox s3' }), cols = [0, 1, 2].map(c => el('div', { class: 'reel' }, el('div', { class: 'strip' }, ...[0, 1, 2].map(r => sym(icons[(c + r * 2) % icons.length])))));
      const lines = el('div', { class: 'slotlines' }); box.append(...cols, lines);
      const drawLines = (wins) => { lines.innerHTML = `<svg viewBox="0 0 3 3" preserveAspectRatio="none">` + wins.map(w => { const p = w.l.map(j => [(j % 3) + .5, Math.floor(j / 3) + .5]);
        return `<path d="M${p[0][0]} ${p[0][1]} L${p[2][0]} ${p[2][1]}" stroke="${w.k === 'crown' ? '#F5C04A' : '#E86A86'}" stroke-width=".12" stroke-linecap="round" opacity=".85"/>`; }).join('') + `</svg>`; };
      const go = () => { const r = Casino.spinSlot(); if (r.error){ Sound.play('soft'); return this.toast(r.error); } spinTxt();
        Sound.play('coin'); spin.disabled = true; res.replaceChildren(); drawLines([]);
        cols.forEach((rl, i) => { const st = rl.firstChild, n = 14 + i * 6, list = Array.from({ length: n }, () => icons[(Math.random() * icons.length) | 0]); list.push(r.grid[i], r.grid[3 + i], r.grid[6 + i]);
          st.replaceChildren(...list.map(k => sym(k))); st.style.transition = 'none'; st.style.transform = 'translateY(0)';
          requestAnimationFrame(() => requestAnimationFrame(() => { st.style.transition = `transform ${1.1 + i * .5}s cubic-bezier(.2,.7,.25,1)`; st.style.transform = `translateY(-${n * CELL}px)`; }));
          setTimeout(() => Sound.play('pop'), 1150 + i * 500); });
        setTimeout(() => { spin.disabled = false; upd(); this.refresh(); const wins = Casino.slotLines(r.grid); drawLines(wins);
          spinTxt(); if (r.prize && r.prize.free){ Sound.play('chime'); this.toast(Tr(`Три лапки! +{free} бесплатных прокрута`, { free: r.prize.free })); }
          if (r.prize){ const jack = wins.some(w => w.k === 'crown'); showPrize(r.prize, jack ? Tr('Три короны! Джекпот!') : wins.length > 1 ? Tr(`Выигрышных линий: {n}!`, { n: wins.length }) : Tr('Линия!')); if (jack) FX.burst(innerWidth / 2, innerHeight / 3, 40); }
          else res.replaceChildren(el('p', { text: Tr('Ничего. Барабаны мурлыкнули и затихли.') })); }, 2250); };
      const spin = el('button', { class: 'btn', text: '', onclick: go }), O = Casino.slotOdds();
      const spinTxt = () => { const f = Casino.slotFreeLeft(); spin.textContent = f ? Tr(`Крутить бесплатно ({f})`, { f }) : Tr(`Крутить · {slotPrice}`, { slotPrice: C.slotPrice }); }; spinTxt();
      const odds = el('details', { class: 'odds' }, el('summary', { text: Tr('Выигрыши и шансы') }),
        el('div', { text: Tr(`Линии: 3 горизонтали и 2 диагонали. Платит каждая выигрышная линия.`) }),
        el('div', { text: Tr(`Выигрыш хотя бы на одной линии: {a}% прокрутов`, { a: (O.any * 100).toFixed(0) }) }),
        el('div', { text: Tr(`👑👑👑 на любой линии — легендарный кот: {a}%`, { a: (O.crown * 100).toFixed(1) }) }),
        el('div', { text: Tr(`🐾🐾🐾 — {free} бесплатных прокрута · 🧶🧶🧶 — {a} · 🐟🐟🐟 — {b} · 🥣🥣🥣 — декор`, { free: C.line.paw.free, a: nw(C.line.yarn.coins, 'монета', 'монеты', 'монет'), b: nw(C.line.fish.coins, 'монета', 'монеты', 'монет') }) }),
        el('div', { text: Tr(`В среднем слот возвращает монетами {a}% ставок (с бесплатными прокрутами) — в плюс он не играет.`, { a: (O.coinReturn * 100).toFixed(0) }) }));
      body.replaceChildren(box, el('div', { class: 'row' }, spin), odds); };
    upd();
    sh = this.sheet(el('div', { class: 'title', text: Tr('Казино «Мурлюкс»') }), el('div', { class: 'casnote', text: Tr('Игровые монеты, без настоящих денег.') }), coins, legLine, tabs, body, res,
      el('p', { class: 'muted', text: Tr('Коты из казино честные: гены как у бродяг, скрытые аллели надо разгадывать. Если дома нет места — приз ждёт в гардеробе.') }),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Выйти'), onclick: () => sh.close() })));
    sh.sh.classList.add('casino'); show(this.casinoTab);
  },
  /** Полировка G: фон рыбалки в стиле Art — небо с солнцем и облаками, дальний берег, вода с градиентом и бликами, тени рыб,
      причал из досок с объёмом и отражениями свай, ведёрко. Строится один раз на открытие окна. Классы wave и bob и их место — прежние. */
  fishSceneSvg(place){ const O = THEME.outline, A = Art, pond = place === 'park', cape = place === 'cape', st = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round"`;
    const cloud = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M2 4 q16 -14 32 0 q10 -8 20 2 h-52 z" fill="${O}" opacity=".07" transform="translate(3 4)"/><path d="M0 0 q16 -14 32 0 q10 -8 20 2 h-52 z" fill="#FFFFFF" opacity=".95"/></g>`;
    const fish = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-14 0 q8 -8 18 -4 l8 -5 v18 l-8 -5 q-10 4 -18 -4 z" fill="#1E4E6E" opacity=".16"/>`;
    let s = `<svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="fsSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A3D4F0"/><stop offset="1" stop-color="#E8F5FC"/></linearGradient>` +
      `<linearGradient id="fsWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A6D8EF"/><stop offset=".5" stop-color="#7DBDE2"/><stop offset="1" stop-color="#5A9FCB"/></linearGradient></defs>`;
    if (pond){ s += `<rect width="360" height="200" fill="#A9D98F"/><rect width="360" height="86" fill="url(#fsSky)"/>` + A.glow(304, 30, 40, 'Warm', .6) + `<circle cx="304" cy="30" r="12" fill="#FFE27A" ${st(2.5)}/>` + cloud(40, 30, .8) + cloud(170, 22, .6) +
        `<path d="M0 86 q22 -28 44 -6 q20 -26 44 -4 q24 -24 50 0 q22 -22 46 -2 q26 -26 54 0 q22 -20 44 0 q24 -24 52 -2 q14 -10 26 -4 V96 H0 Z" fill="#6FAE73" ${st()}/><path d="M0 96 H360" stroke="${O}" stroke-width="2" opacity=".25"/>` +
        `<path d="M24 112 h1 M58 104 h1 M330 104 h1 M346 126 h1 M18 150 h1 M344 178 h1" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/><path d="M24 112 h1 M330 104 h1 M18 150 h1" stroke="#E86A86" stroke-width="2.4" stroke-linecap="round"/>` +
        A.contact(200, 152, 194, 72, .5) + `<ellipse cx="200" cy="150" rx="190" ry="70" fill="url(#fsWater)" ${st(4)}/><ellipse cx="200" cy="146" rx="172" ry="58" fill="none" stroke="#FFFFFF" stroke-width="2" opacity=".35"/>` +
        `<path d="M120 112 h40 M210 108 h30 M90 186 h26 M250 190 h34" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>` + fish(170, 172, 1) + fish(300, 150, .8) +
        `<path d="M40 120 q10 -30 20 0 M320 110 q8 -26 16 0 M28 126 q6 -22 12 0" stroke="#4E8A3C" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M46 96 v-14 M326 92 v-12" stroke="${O}" stroke-width="2"/><ellipse cx="46" cy="80" rx="3" ry="7" fill="#8A5A2E" ${st(1.6)}/><ellipse cx="326" cy="78" rx="3" ry="7" fill="#8A5A2E" ${st(1.6)}/>` +
        `<g stroke="${O}" stroke-width="2.5"><path d="M300 168 a12 7 0 1 1 1 -1 l-11 -2 z" fill="#5DAE74"/><path d="M70 172 a10 6 0 1 1 1 -1 l-9 -2 z" fill="#5DAE74"/></g><circle cx="304" cy="163" r="4" fill="#F2A3B5" stroke="${O}" stroke-width="2"/>`; }
    else { const pw = cape ? 170 : 150;
      s += `<rect width="360" height="200" fill="url(#fsSky)"/>` + A.glow(cape ? 250 : 300, 34, 44, 'Warm', .6) + `<circle cx="${cape ? 250 : 300}" cy="34" r="13" fill="#FFE27A" ${st(2.5)}/>` + cloud(30, 34, .8) + cloud(cape ? 160 : 190, 24, .62) +
        `<path d="M0 104 q40 -14 84 -6 q46 -12 96 -2 q60 -12 180 -4 V112 H0 Z" fill="#9CC3A6" opacity=".75"/>`;
      if (!cape) s += `<g opacity=".55"><path d="M196 100 v-10 l6 -6 l6 6 v10 z M214 100 v-14 l7 -7 l7 7 v14 z M236 100 v-8 l5 -5 l5 5 v8 z" fill="#7D9DB4"/><path d="M206 92 h2 M222 92 h2" stroke="#FFF4C8" stroke-width="2"/></g>`;
      s += `<rect y="108" width="360" height="92" fill="url(#fsWater)"/><path d="M0 109 H360" stroke="#FFFFFF" stroke-width="2" opacity=".55"/>` +
        `<path d="M${cape ? 228 : 278} 120 h44 M${cape ? 240 : 288} 128 h26 M${cape ? 232 : 282} 136 h14 M180 158 h30 M300 170 h34 M196 186 h22" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" opacity=".5"/>` +
        fish(220, 176, 1) + fish(318, 190, .8);
      if (cape) s += A.contact(312, 112, 30, 5, .6) + `<path d="M284 116 q8 -14 22 -10 q14 -8 26 4 q8 2 8 8 z" fill="#8C82A3" ${st(3)}/><path d="M300 110 V40 l6 -12 h12 l6 12 V110 z" fill="#FFFFFF" ${st(4)}/>` + A.side(300, 40, 24, 70, 0, .8) +
        `<path d="M300 66 H324 M300 90 H324" stroke="#E86A86" stroke-width="9"/><rect x="304" y="18" width="16" height="12" fill="#F5C04A" ${st(3)}/><path d="M302 18 l10 -8 l10 8 z" fill="#C9506C" ${st(2.5)}/>`;
      s += `<path d="M20 178 q4 4 0 8 M${pw / 2 - 5} 178 q4 4 0 8 M${pw - 30} 178 q4 4 0 8" stroke="#2E5E7E" stroke-width="7" stroke-linecap="round" opacity=".18" fill="none"/>` +
        `<path d="M20 112 V176 M${pw / 2 - 5} 112 V176 M${pw - 30} 112 V176" stroke="${O}" stroke-width="11"/><path d="M20 112 V176 M${pw / 2 - 5} 112 V176 M${pw - 30} 112 V176" stroke="#8C5E3A" stroke-width="7"/><path d="M18 112 V176 M${pw / 2 - 7} 112 V176 M${pw - 32} 112 V176" stroke="#B07A48" stroke-width="2"/>` +
        A.contact(pw / 2, 114, pw / 2, 4, .5) + `<rect x="-4" y="96" width="${pw + 4}" height="16" fill="#C98F5A" ${st(4)}/><path d="${Array.from({ length: Math.floor(pw / 22) }, (_, i) => `M${18 + i * 22} 98 V110`).join(' ')}" stroke="#8C5E3A" stroke-width="1.6" opacity=".7"/><path d="M0 99 H${pw - 2}" stroke="#F2D2A8" stroke-width="2" opacity=".8"/>` +
        `<g transform="translate(${pw - 18} 80)"><path d="M-8 2 h16 l-2 14 h-12 z" fill="#8FB7D9" ${st(2.4)}/><path d="M-7 2 q7 -9 14 0" fill="none" stroke="${O}" stroke-width="2"/><path d="M2 2 l4 -6 l3 6" fill="#F08A4B" ${st(1.6)}/><path d="M-6 6 h12" stroke="#FFFFFF" stroke-width="1.6" opacity=".6"/></g>`; }
    return s + `<path class="wave" d="M160 140 q15 -8 30 0 t30 0 t30 0 t30 0" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/><path d="M118 70 Q220 10 262 128" fill="none" stroke="${O}" stroke-width="2"/><path d="M118 70 L60 104" stroke="#8C5E3A" stroke-width="5" stroke-linecap="round"/>` +
      `<g class="bob"><circle cx="262" cy="132" r="7" fill="#E86A86" ${st(3)}/><path d="M255 132 h14" stroke="#fff" stroke-width="3"/></g></svg>`; },
  /** Дополнение 2 (Б1): рыбалка на причале в порту или у пруда в парке. Без энергии и таймеров; сорвалась — просто пробуй снова. */
  openFishing(place = 'port', catId){ const cat = catId && Cats.get(catId);
    if (!cat){ const list = Cats.list().filter(c => (c.home === 'house' || c.home === 'town') && Cats.isGrown(c));
      if (!list.length) return this.toast(Tr('Рыбачить можно взрослым котом.'));
      return this.pickCat(place === 'cape' ? Tr('Кто пойдёт рыбачить к маяку?') : place === 'park' ? Tr('Кто пойдёт рыбачить на пруд?') : Tr('Кто пойдёт рыбачить?'), list.sort((a, b) => Fishing.bonus(b).why.length - Fishing.bonus(a).why.length), id => this.openFishing(place, id)); }
    this.closeSheets(); let sh, st = null, hold = false, last = 0, timer = 0, alive = true; const B = Fishing.bonus(cat);
    const pond = place === 'park', scene = el('div', { class: 'fishscene' + (pond ? ' pond' : '') }), art = this.catArt(cat), msg = el('div', { class: 'fishmsg', text: '' });
    scene.innerHTML = this.fishSceneSvg(place); // полировка G: сцена в стиле игры (небо, берег, вода с бликами, причал с объёмом); поплавок и леска — как раньше
    art.classList.add('fishcat'); scene.append(art, msg); const spotHint = (FISH_SPOTS[place] || {}).hint || '';
    const bar = el('div', { class: 'fishbar hidden' }), zone = el('div', { class: 'fzone' }), fishI = el('div', { class: 'ficon', text: '🐟' }), meter = el('div', { class: 'fmeter' }, el('i'));
    bar.append(el('div', { class: 'ftrack' }, zone, fishI), meter);
    const res = el('div', { class: 'casres' }), bag = el('div', { class: 'muted', style: 'text-align:center' });
    const updBag = () => { bag.textContent = Tr(`В ведёрке: {a} рыб · коллекция {b} из {n}. Продать можно в рыбной лавке или на рынке.`, { a: Fishing.count(), b: Fishing.collected(), n: FISH_IDS.length }); };
    const btn = el('button', { class: 'btn', text: Tr('Закинуть удочку'), onclick: () => cast() });
    const cast = () => { res.replaceChildren(); btn.disabled = true; msg.textContent = Tr('Ждём поклёвку…'); scene.classList.add('waiting'); Sound.play('whoosh');
      clearTimeout(timer); timer = setTimeout(bite, Fishing.biteDelay(Math.random, cat) * 1000); };
    const bite = () => { if (!alive) return; const id = Fishing.pick(Math.random, B.leg, place); st = Fishing.start(id, cat); scene.classList.remove('waiting'); scene.classList.add('biting');
      msg.textContent = Tr('Клюёт! Держи палец на шкале, чтобы зона кота была на рыбе.'); Sound.play('pop'); bar.classList.remove('hidden'); last = performance.now();
      Anim.add(t => { if (!alive || !st) return false; const dt = (t - last) / 1000; last = t; const r = Fishing.step(st, dt, hold);
        zone.style.height = (st.zh * 100) + '%'; zone.style.bottom = (st.z * 100) + '%'; fishI.style.bottom = `calc(${st.f * 100}% - 14px)`; zone.classList.toggle('on', st.in);
        meter.firstChild.style.height = (st.p * 100) + '%'; if (r){ end(r); return false; } }); };
    const end = r => { const id = st.id, F = FISH[id]; st = null; hold = false; bar.classList.add('hidden'); scene.classList.remove('biting'); btn.disabled = false; btn.textContent = Tr('Закинуть ещё');
      if (r === 'caught'){ const c = Fishing.catch(id, cat); msg.textContent = Tr(`{name} {a} рыбу!`, { name: cat.name, a: catG(cat, 'поймал', 'поймала') });
        const pic = el('div', { class: 'fishpic' }); pic.innerHTML = drawFish(id);
        res.replaceChildren(pic, el('h3', { text: `${F.name}${c.first ? Tr(' — новая!') : ''}` }), el('div', {}, el('span', { class: 'rar ' + F.tier, text: RARITY.tiers.find(t => t.id === F.tier).name })),
          el('p', { class: 'muted', text: Tr(`{desc} Цена в лавке: {price} мон.`, { desc: F.desc, price: F.price }) }));
        Sound.play(F.tier === 'legendary' ? 'legendary' : F.tier === 'rare' ? 'rare' : 'chime'); FX.burst(innerWidth / 2, innerHeight / 2.5, F.tier === 'legendary' ? 36 : 12); if (c.first) Sound.play('fanfare'); }
      else { msg.textContent = Tr('Сорвалась! Ничего страшного — пробуй снова.'); res.replaceChildren(el('p', { text: Tr('Рыба махнула хвостом и уплыла рассказывать друзьям. Удочка цела, кот спокоен.') })); Sound.play('soft'); }
      updBag(); };
    const down = e => { if (!st) return; hold = true; e.preventDefault(); }, up = () => { hold = false; };
    bar.addEventListener('pointerdown', down); scene.addEventListener('pointerdown', down); const sig = { signal: this.winSignal() }; addEventListener('pointerup', up, sig); addEventListener('pointercancel', up, sig);
    const key = e => { if (e.code === 'Space'){ if (e.type === 'keydown') down(e); else up(); } }; addEventListener('keydown', key, sig); addEventListener('keyup', key, sig);
    updBag();
    sh = this.sheet(el('div', { class: 'title', text: pond ? Tr('Рыбалка у пруда') : place === 'cape' ? Tr('Рыбалка у маяка') : Tr('Рыбалка на причале') }),
      el('div', { class: 'sub', text: Tr(`{name} с удочкой. {a}{b}`, { name: cat.name, a: B.why.length ? Tr('Помогает: ') + B.why.join(', ') + '.' : Tr('Особых рыбацких талантов нет — но терпения хоть отбавляй.'), b: spotHint ? ' ' + spotHint : '' }) }),
      scene, bar, el('div', { class: 'row' }, btn), res, bag,
      el('details', { class: 'odds' }, el('summary', { text: Tr('Как ловить и кто клюёт') }),
        el('div', { text: Tr('После поклёвки нажми и держи — зона кота поднимается, отпусти — опускается. Держи рыбу в зоне, пока не заполнится шкала улова.') }),
        el('div', { text: Tr('«Водоплавающий» — зона шире, «Тихий» — клюёт быстрее, «Ловкий» — рыба медленнее. Некоторые породы тоже помогают.') }),
        el('div', { class: 'muted', text: Tr('Шансы прямо сейчас, здесь (часть рыб клюёт только ночью или в свой сезон):') }),
        ...FISH_IDS.filter(id => Fishing.can(id, place)).map(id => el('div', { text: `${S.fish.seen[id] ? FISH[id].name : '???'}: ${(Fishing.chance(id, place, B.leg) * 100).toFixed(1)}%` }))),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Другой кот'), onclick: () => { stop(); this.openFishing(place); } }), el('button', { class: 'btn alt', text: Tr('Уйти'), onclick: () => { stop(); sh.close(); } })));
    const stop = () => { alive = false; clearTimeout(timer); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('keydown', key); removeEventListener('keyup', key); };
    sh.bg.addEventListener('click', e => { if (e.target === sh.bg) stop(); });
    return sh; },
  /** Дополнение 2 (Б2): «Кошачьи сокровища» — выбор режима. */
  openMatch(){ let sh; const M = S.match, list = el('div');
    MATCH.levels.forEach((L, i) => { const open = Match3.levelOpen(i), done = M.lv[String(i)], g = L.goal;
      const goal = g.score ? Tr(`набрать {a}`, { a: nw(g.score, 'очко', 'очка', 'очков') }) : Tr('собрать: ') + Object.entries(g.collect).map(([c, n]) => `${MATCH.gems[c].name.toLowerCase()} ×${n}`).join(', ');
      list.append(el('div', { class: 'lvrow' }, el('span', { style: 'flex:1', text: Tr(`{a}. {name}{b} — {goal} за {c} · {d} мон.`, { a: i + 1, name: L.name, b: done ? ' ✓' : '', goal, c: nw(L.moves, 'ход', 'хода', 'ходов'), d: done ? Math.ceil(L.coins / 3) : L.coins }) }),
        el('button', { class: 'btn small' + (open ? '' : ' off'), text: open ? Tr('Играть') : '🔒', onclick: () => { if (!open) return this.toast(Tr('Сначала пройди предыдущий уровень.')); sh.close(); this.openMatchGame('level', i); } }))); });
    sh = this.sheet(el('div', { class: 'title', text: Tr('Кошачьи сокровища') }),
      el('div', { class: 'sub', text: Tr(`Три в ряд в кафе «Сливки». Меняй соседние фишки местами. Лучший счёт: {a}.`, { a: M.best || 0 }) }),
      el('p', { class: 'muted', style: 'text-align:center', text: DayCap.text('match') + Tr('. Первый проход уровня — всегда полностью.') }), // игра 4.3
      el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Расслабленный режим (без ходов)'), onclick: () => { sh.close(); this.openMatchGame('relax', 0); } })),
      el('h3', { text: Tr('Уровни с целью') }), list,
      el('details', { class: 'odds' }, el('summary', { text: Tr('Особые фишки') }), el('div', { text: Tr('4 в ряд — «молния»: сносит свой ряд.') }), el('div', { text: Tr('5 в ряд — «клубок-бомба»: поменяй её с любой фишкой — исчезнут все фишки этого цвета.') }),
        el('div', { text: Tr('Буквой Г или Т — «взрыв» 3×3.') }), el('div', { text: Tr('Цепочки (каскады) дают всё больше очков. Если ходов нет — поле перемешается само.') })),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Закрыть'), onclick: () => sh.close() }))); },
  /** Игра «три в ряд»: свайп или два касания. */
  openMatchGame(mode, level = 0){ this.closeSheets(); let sh, busy = false, sel = -1, hintT = 0, alive = true;
    const st = Match3.create(Math.random, mode, level), L = mode === 'level' ? MATCH.levels[level] : null;
    const board = el('div', { class: 'm3' }), hud = el('div', { class: 'm3hud' }), floatBox = el('div', { class: 'm3float' }), els = new Map();
    board.append(floatBox);
    const curious = Cats.list().some(c => (c.home === 'house' || c.home === 'town') && playerView(c).actions.includes('search'));
    const pos = (e, i) => { e.style.transform = `translate(${(i % 8) * 100}%, ${((i / 8) | 0) * 100}%)`; };
    const render = (cells, fallFrom) => { const seen = new Set();
      cells.forEach((g, i) => { if (!g) return; seen.add(g.id); let e = els.get(g.id);
        if (!e){ e = el('div', { class: 'gem' }); e.dataset.id = g.id; board.append(e); els.set(g.id, e);
          if (fallFrom){ e.style.transition = 'none'; e.style.transform = `translate(${(i % 8) * 100}%, ${(((i / 8) | 0) - 8) * 100}%)`; void e.offsetWidth; e.style.transition = ''; } }
        const key = g.c + ':' + (g.s || '') + (g.dir || ''); if (e.dataset.k !== key){ e.dataset.k = key; e.innerHTML = drawGem(g.c, g.s, g.dir); e.classList.toggle('sp', !!g.s); }
        e.dataset.i = i; pos(e, i); });
      for (const [id, e] of els) if (!seen.has(id)){ e.remove(); els.delete(id); } };
    const goalText = () => { if (!L) return Tr(`Очки: {score} · лучший: {a}`, { score: st.score, a: Math.max(S.match.best || 0, st.score) });
      const left = Match3.goalLeft(st); return Tr(`Ходы: {moves} · очки: {score} · `, { moves: st.moves, score: st.score }) + (L.goal.score ? Tr(`цель: {score}`, { score: L.goal.score }) : Tr('осталось: ') + Object.entries(left).map(([c, n]) => `${MATCH.gems[c].name.toLowerCase()} ${n}`).join(', ')); };
    const upd = () => { hud.textContent = goalText(); };
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const floatT = (t, big) => { const f = el('div', { class: 'm3f' + (big ? ' big' : ''), text: t }); floatBox.append(f); setTimeout(() => f.remove(), 900); };
    const hint = () => { clearTimeout(hintT); board.querySelectorAll('.gem.hint').forEach(e => e.classList.remove('hint'));
      hintT = setTimeout(() => { if (!alive || busy) return; const m = Match3.findMove(st); if (m) m.forEach(i => { const g = st.g[i], e = g && els.get(g.id); if (e) e.classList.add('hint'); }); },
        (curious ? MATCH.hintCurious : MATCH.hintSec) * 1000); };
    const move = async (a, b) => { if (busy || st.over) return; busy = true; sel = -1; board.querySelectorAll('.gem.sel').forEach(e => e.classList.remove('sel'));
      const ph = Match3.play(st, a, b);
      if (!ph){ const e1 = els.get(st.g[a].id), e2 = st.g[b] && els.get(st.g[b].id); [e1, e2].forEach(e => e && (e.classList.remove('no'), void e.offsetWidth, e.classList.add('no'))); Sound.play('soft'); busy = false; return; }
      for (const p of ph){ if (!alive) return;
        if (p.type === 'swap'){ render(p.board); Sound.play('whoosh'); await wait(190); }
        else if (p.type === 'clear'){ p.cleared.forEach(id => { const e = els.get(id); if (e) e.classList.add('pop'); });
          Sound.play(p.combo > 2 ? 'chime' : 'pop'); floatT(`+${p.gain}${p.combo > 1 ? Tr(` · каскад ×{combo}`, { combo: p.combo }) : ''}`, p.combo > 2);
          if (p.made && p.made.length) floatT(p.made.map(k => ({ line: Tr('Молния!'), blast: Tr('Взрыв!'), bomb: Tr('Клубок-бомба!') })[k]).join(' '), true);
          await wait(230); render(p.board, true); await wait(260); }
        else if (p.type === 'shuffle'){ floatT(Tr('Ходов нет — перемешиваем!'), true); Sound.play('whoosh'); render(p.board); await wait(420); } }
      upd(); busy = false; hint();
      if (st.over) end(); };
    const end = () => { const r = Match3.finish(st); alive = false; clearTimeout(hintT);
      const win = st.over === 'win' || mode === 'relax', txt = mode === 'relax' ? Tr(`Счёт: {score}.`, { score: st.score }) : st.over === 'win' ? Tr(`Уровень пройден! Счёт: {score}.`, { score: st.score }) : Tr(`Ходы закончились. Почти получилось! Попробуй ещё раз — без всяких штрафов.`);
      if (win){ FX.burst(innerWidth / 2, innerHeight / 3, 24); Sound.play('fanfare'); }
      // полировка G: общий экран итогов (тексты прежние; дневная строка — всегда)
      sh.close(); this.resultSheet({ icon: win ? '💎' : '🐾', title: win ? Tr('Отлично!') : Tr('Почти!'), main: txt, best: r.best ? Tr('Новый рекорд!') : '',
        gains: [r.coins ? `+${nw(r.coins, 'монета', 'монеты', 'монет')}` : '', r.decor ? Tr(`Подарок: «{a}» — уже в кладовке.`, { a: DECOR[r.decor].name }) : ''],
        cap: DayCap.text('match') + (r.cut ? Tr('. Дальше сегодня — четверть цены, завтра снова полная.') : Tr('. Первый проход уровня — всегда полностью.')),
        buttons: [[Tr('Ещё раз'), () => this.openMatchGame(mode, st.over === 'win' && level + 1 < MATCH.levels.length && mode === 'level' ? level + 1 : level)], [Tr('К уровням'), () => this.openMatch(), true]] }); };
    // управление: свайп или два касания
    let start = null;
    board.addEventListener('pointerdown', e => { const g = e.target.closest('.gem'); if (!g || busy) return; start = { i: +g.dataset.i, x: e.clientX, y: e.clientY }; board.setPointerCapture && board.setPointerCapture(e.pointerId); e.preventDefault(); });
    board.addEventListener('pointermove', e => { if (!start) return; const dx = e.clientX - start.x, dy = e.clientY - start.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
      const i = start.i, x = i % 8, y = (i / 8) | 0; let j = -1; if (Math.abs(dx) > Math.abs(dy)) j = dx > 0 && x < 7 ? i + 1 : dx < 0 && x > 0 ? i - 1 : -1; else j = dy > 0 && y < 7 ? i + 8 : dy < 0 && y > 0 ? i - 8 : -1;
      start = null; if (j >= 0) move(i, j); });
    board.addEventListener('pointerup', () => { if (!start) return; const i = start.i; start = null;
      if (sel >= 0 && Match3.adj(sel, i)) return move(sel, i);
      board.querySelectorAll('.gem.sel').forEach(e => e.classList.remove('sel')); if (sel === i){ sel = -1; return; } sel = i; const g = st.g[i], e = g && els.get(g.id); if (e) e.classList.add('sel'); Sound.play('tap'); });
    render(st.g); upd(); hint();
    sh = this.sheet(el('div', { class: 'title', text: L ? Tr(`Сокровища: {name}`, { name: L.name }) : Tr('Сокровища: расслабленный режим') }), hud, board,
      el('p', { class: 'muted', style: 'text-align:center', text: Tr('Проведи пальцем по фишке или нажми две соседние фишки.') }),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: mode === 'relax' ? Tr('Закончить и забрать монеты') : Tr('Сдаться (без штрафа)'), onclick: () => { if (busy) return; if (mode === 'level') st.over = 'out'; end(); } })));
    sh.bg.addEventListener('click', e => { if (e.target === sh.bg){ alive = false; clearTimeout(hintT); } });
    this._m3 = st; return sh; },
  /** Рыбная лавка / рынок: продать рыбу или угостить котов. */
  openFishShop(){ let sh; const box = el('div');
    const note = el('p', { class: 'muted', style: 'text-align:center;font-weight:800' }), allBtn = el('button', { class: 'btn', text: Tr('Продать всё'), onclick: () => { const r = Fishing.sellAll(); if (r.coins) this.toast(`+${nw(r.coins, 'монета', 'монеты', 'монет')}`); draw(); } });
    const draw = () => { const ids = FISH_IDS.filter(id => S.fish.bag[id]), q = Fishing.quoteAll(); // правки 2.2: перед продажей видно, сколько заплатит лавка
      note.textContent = DayCap.text('fish') + (DayCap.left('fish') ? '' : Tr('. Рыбная лавка сегодня уже закупилась — платит четверть, завтра снова полная цена. Рыба может полежать в ведёрке.'));
      allBtn.textContent = q.raw ? Tr(`Продать всё · {pay} мон.`, { pay: q.pay }) : Tr('Продать всё'); allBtn.disabled = !q.raw;
      box.replaceChildren(...(ids.length ? ids.map(id => { const pic = el('div', { class: 'fishpic sm' }); pic.innerHTML = drawFish(id);
        return el('div', { class: 'lvrow' }, pic, el('span', { style: 'flex:1', text: Tr(`{a} ×{b} · {c}{d} мон.`, { a: FISH[id].name, b: S.fish.bag[id], c: DayCap.quote('fish', FISH[id].price), d: DayCap.quote('fish', FISH[id].price) < FISH[id].price ? Tr(' из ') + FISH[id].price : '' }) }),
          el('button', { class: 'btn small', text: Tr('Продать'), onclick: () => { Fishing.sell(id, 1); draw(); } }),
          el('button', { class: 'btn small alt', text: Tr('Угостить'), onclick: () => { const list = Cats.list().filter(c => c.home === 'house' || c.home === 'town' || c.home === 'retired');
            this.pickCat(Tr('Кого угостить рыбкой?'), list, cid => { const c = Cats.get(cid); Fishing.feed(c, id); Sound.catPurr(c, 1.4, .7); this.toast(Tr(`{name} доволен и сияет! «Ухоженный» на {a}.`, { name: c.name, a: nw(CONFIG.treat.hours, 'час', 'часа', 'часов') })); }); } })); })
        : [el('p', { class: 'muted', text: Tr('Ведёрко пустое. Рыбачить можно на причале в порту или у пруда в парке.') })])); };
    draw();
    sh = this.sheet(el('div', { class: 'title', text: Tr('Продать рыбу') }), el('div', { class: 'sub', text: Tr('Рыбалка — приятный приработок. Рыбой можно и угостить кота: он засияет «Ухоженным».') }), note, box,
      el('div', { class: 'row' }, allBtn,
        el('button', { class: 'btn alt', text: Tr('Закрыть'), onclick: () => sh.close() }))); },
  // ---------- Головоломка ----------
  /** catIds — один кот или пара; ctx — { orderId, weekly } для награды. */
  startPuzzle(levelId, catIds, ctx = {}){
    if (!Array.isArray(catIds)) catIds = [catIds];
    const L = LEVELS[levelId], cats = catIds.map(id => Cats.get(id)).filter(Boolean); if (!L || !cats.length || (L.pair && cats.length < 2) || (L.team && cats.length < L.team)) return;
    this.closeSheets(); const old = $('.pz'); if (old) old.remove();
    const acts = cats.map(c => playerView(c).actions);
    const P = { L, levelId, cats, acts, ctx, st: Puzzle.init(L, acts), hint: 0, hintMove: null };
    const wrap = el('div', { class: 'pz' }), inner = el('div', { class: 'in' }); wrap.append(inner); document.body.append(wrap);
    this.pz = P; P.wrap = wrap; P.inner = inner; this.renderPuzzle();
  },
  /** SVG клетки поля: вид зависит от здания. Только числа и цвета из кода. */
  tileSvg(b, c, X, Y, T){
    const o = [], R = (x, y, w, h, f, extra = '') => o.push(`<rect x="${X + x}" y="${Y + y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`);
    const floor = { library:'#F3E6CC', port:'#E8C99A', bakery:'#F7EEDC', market:'#EFE3C8' }[b] || '#F3E6CC';
    if (c === '~'){ R(0, 0, T, T, '#8FC9E8'); o.push(`<path d="M${X + 6} ${Y + 16} q5 -4 10 0 t10 0 M${X + 12} ${Y + 28} q5 -4 10 0 t10 0" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`); return o.join(''); }
    R(0, 0, T, T, floor, 'stroke="#E2D2B4" stroke-width="1"');
    if (b === 'port' && c !== '#') o.push(`<path d="M${X} ${Y + 13} H${X + T} M${X} ${Y + 27} H${X + T}" stroke="#D2AF7C" stroke-width="1.5"/>`);
    if (b === 'market' && c !== '#') o.push(`<path d="M${X} ${Y} L${X + T} ${Y + T} M${X + T} ${Y} L${X} ${Y + T}" stroke="#E4D3B0" stroke-width="1"/>`);
    if (b === 'market' && c === 'm'){ R(2, 10, T - 4, T - 12, '#C98F5E', 'rx="3" stroke="#2B1F35" stroke-width="2.5"'); 
      o.push(`<path d="M${X + 1} ${Y + 12} L${X + 4} ${Y + 1} H${X + T - 4} L${X + T - 1} ${Y + 12} Z" fill="#E86A86" stroke="#2B1F35" stroke-width="2.5"/><path d="M${X + 14} ${Y + 1} L${X + 13} ${Y + 12} M${X + 26} ${Y + 1} L${X + 27} ${Y + 12}" stroke="#fff" stroke-width="4"/>`); return o.join(''); }
    if (b === 'market' && c === '#'){ R(1, 1, T - 2, T - 2, '#B98F62', 'rx="3"'); o.push(`<path d="M${X + 4} ${Y + 14} H${X + T - 4} M${X + 4} ${Y + 27} H${X + T - 4}" stroke="#8A5A2E" stroke-width="2"/><circle cx="${X + 12}" cy="${Y + 8}" r="4" fill="#E86A86"/><circle cx="${X + 26}" cy="${Y + 21}" r="4" fill="#3FA885"/>`); return o.join(''); }
    if (b === 'market' && c === 'h'){ R(1, 1, T - 2, T - 2, '#B98F62', 'rx="3"'); o.push(`<path d="M${X + 8} ${Y + 34} q4 -3 8 0 t8 0 t8 0" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>`); return o.join(''); }
    if (b === 'bakery' && c !== '#') o.push(`<rect x="${X + 2}" y="${Y + 2}" width="${T - 4}" height="${T - 4}" rx="4" fill="none" stroke="#EADBC0" stroke-width="1.5"/>`);
    if (c === '#' || c === 'h'){
      if (b === 'library'){ R(3, 3, T - 6, T - 6, '#8A5A3C', 'rx="3"'); ['#5B4BC4', '#E86A86', '#3FA885', '#F5C04A'].forEach((f, i) => R(6 + i * 7, 8 + (i % 2) * 3, 5, 22 - (i % 2) * 3, f, 'rx="1"')); }
      else if (b === 'port'){ if (c === 'h'){ R(4, 6, T - 8, T - 12, '#B07B55', 'rx="3" stroke="#2B1F35" stroke-width="2"'); }
        else o.push(`<ellipse cx="${X + 20}" cy="${Y + 28}" rx="10" ry="5" fill="#6E6480"/><rect x="${X + 12}" y="${Y + 10}" width="16" height="18" rx="5" fill="#8C82A3" stroke="#2B1F35" stroke-width="2.5"/><rect x="${X + 10}" y="${Y + 8}" width="20" height="6" rx="3" fill="#6E6480" stroke="#2B1F35" stroke-width="2"/>`); }
      else { R(1, 1, T - 2, T - 2, '#C98F5E', 'rx="3"'); R(1, 1, T - 2, 9, '#E0AF7E', 'rx="3"'); if (c === '#') o.push(`<circle cx="${X + 12}" cy="${Y + 24}" r="4" fill="#F3E6CC" opacity=".8"/><circle cx="${X + 26}" cy="${Y + 26}" r="3" fill="#F3E6CC" opacity=".8"/>`); }
      if (c === 'h') o.push(`<path d="M${X + 8} ${Y + 34} q4 -3 8 0 t8 0 t8 0" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>`);
    }
    if (c === 'x') o.push(`<rect x="${X + 5}" y="${Y + 5}" width="${T - 10}" height="${T - 10}" rx="3" fill="#C98F5E" stroke="#2B1F35" stroke-width="2.5"/><path d="M${X + 8} ${Y + 8} L${X + 32} ${Y + 32} M${X + 32} ${Y + 8} L${X + 8} ${Y + 32}" stroke="#8A5A3C" stroke-width="2.5"/>`);
    if (c === '=') o.push(`<rect x="${X + 3}" y="${Y + 3}" width="${T - 6}" height="${T - 6}" rx="8" fill="#F5C04A" opacity=".55"/><path d="M${X + 20} ${Y + 9} q7 9 0 14 q-7 -5 0 -14z" fill="#F08A4B" opacity=".75"/><path d="M${X + 8} ${Y + 31} q4 -4 8 0 t8 0 t8 0" stroke="#F08A4B" stroke-width="2" fill="none" opacity=".6"/>`);
    if (c === 'c') o.push(`<rect x="${X + 15}" y="${Y + 16}" width="10" height="18" rx="2" fill="#fff" stroke="#2B1F35" stroke-width="2.5"/><path d="M${X + 20} ${Y + 4} q7 8 0 12 q-7 -4 0 -12z" fill="#F5C04A" stroke="#F08A4B" stroke-width="2"/>`);
    if (c === 'D'){ R(3, 2, T - 6, T - 2, '#8A5A3C', 'rx="4" stroke="#2B1F35" stroke-width="2.5"'); o.push(`<path d="M${X + 9} ${Y + 8} V${Y + 36} M${X + 20} ${Y + 6} V${Y + 38} M${X + 31} ${Y + 8} V${Y + 36}" stroke="#6E4428" stroke-width="2"/><circle cx="${X + 28}" cy="${Y + 22}" r="3" fill="#F5C04A" stroke="#2B1F35" stroke-width="1.5"/><rect x="${X + 16}" y="${Y + 17}" width="8" height="9" rx="2" fill="#F5C04A" stroke="#2B1F35" stroke-width="1.5"/>`); }
    if (c === 'B') o.push(`<rect x="${X + 8}" y="${Y + 10}" width="24" height="20" rx="3" fill="#5B4BC4" stroke="#2B1F35" stroke-width="2.5"/><path d="M${X + 20} ${Y + 10} V${Y + 30}" stroke="#F5C04A" stroke-width="2"/><circle cx="${X + 33}" cy="${Y + 8}" r="3" fill="#F5C04A"/>`);
    return o.join('');
  },
  /** Товар рынка: яблоко, сыр, рыбка или кабачок — по клетке. */
  goodSvg(x, y, T, sc = 1, k){ const X = x * T + 20, Y = y * T + 22, i = k != null ? k : (x * 7 + y * 3) % 4, O = '#2B1F35';
    const art = [`<circle r="9" fill="#E86A86" stroke="${O}" stroke-width="2.5"/><path d="M0 -9 q2 -5 6 -6" stroke="${O}" stroke-width="2" fill="none"/><ellipse cx="-3" cy="-3" rx="2.5" ry="1.6" fill="#fff" opacity=".7"/>`,
      `<path d="M-11 6 L11 6 L11 -2 L-11 -8 Z" fill="#F5C04A" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="-3" cy="1" r="2" fill="#E0A82A"/><circle cx="5" cy="2" r="1.6" fill="#E0A82A"/>`,
      `<path d="M-11 0 q8 -9 16 0 q-8 9 -16 0 z M5 0 l7 -6 v12 z" fill="#8FC9E8" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="-5" cy="-1" r="1.4" fill="${O}"/>`,
      `<ellipse rx="12" ry="6" fill="#3FA885" stroke="${O}" stroke-width="2.5" transform="rotate(-20)"/><path d="M8 -6 l4 -4" stroke="${O}" stroke-width="2.5"/>`][i];
    return `<g transform="translate(${X} ${Y}) scale(${sc})" pointer-events="none">${art}</g>`; },
  ratSvg(x, y, T){ const X = x * T, Y = y * T;
    return `<g class="rat"><path d="M${X + 9} ${Y + 27} q-8 2 -6 -6" stroke="#E86A86" stroke-width="2.5" fill="none" stroke-linecap="round"/><ellipse cx="${X + 20}" cy="${Y + 25}" rx="11" ry="8" fill="#A79FB5" stroke="#2B1F35" stroke-width="2.5"/>` +
      `<circle cx="${X + 27}" cy="${Y + 16}" r="4.5" fill="#F2A3B5" stroke="#2B1F35" stroke-width="2"/><circle cx="${X + 28}" cy="${Y + 24}" r="1.8" fill="#2B1F35"/><circle cx="${X + 32}" cy="${Y + 27}" r="1.6" fill="#E86A86"/></g>`; },
  doughSvg(d, T){ const X = d[0] * T, Y = d[1] * T, up = d[2];
    return `<ellipse cx="${X + 20}" cy="${Y + 30}" rx="15" ry="5" fill="#B07B55" stroke="#2B1F35" stroke-width="2.5"/><path d="M${X + 5} ${Y + 29} q15 10 30 0 v-4 h-30 z" fill="#FFFFFF" stroke="#2B1F35" stroke-width="2.5"/><path d="M${X + 8} ${Y + 31} h24" stroke="#8FC9E8" stroke-width="2.5"/>` +
      (up ? `<path d="M${X + 7} ${Y + 25} q-2 -16 13 -17 q15 1 13 17 z" fill="#F0C27A" stroke="#2B1F35" stroke-width="2.5"/><path d="M${X + 14} ${Y + 6} q3 -4 0 -7 M${X + 24} ${Y + 6} q3 -4 0 -7" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>`
          : `<path d="M${X + 7} ${Y + 25} q13 -13 26 0 z" fill="#F7E6C4" stroke="#2B1F35" stroke-width="2.5"/>`); },
  renderPuzzle(){
    const P = this.pz, st = P.st, L = P.L, T = 40, opts = Puzzle.options(st), inner = P.inner, b = L.building, info = BUILDING_INFO[b];
    const tgt = opts.filter(o => o.x != null);
    const svg = [`<svg viewBox="0 0 ${st.P.w * T} ${st.P.h * T}" xmlns="http://www.w3.org/2000/svg">`];
    for (let y = 0; y < st.P.h; y++) for (let x = 0; x < st.P.w; x++){
      const c = Puzzle.tile(st, x, y);
      svg.push(this.tileSvg(b, c === 'G' ? '.' : c, x * T, y * T, T));
      if (Puzzle.nearGuard(st, x, y) && Puzzle.walk(c)) svg.push(`<rect x="${x * T + 1}" y="${y * T + 1}" width="${T - 2}" height="${T - 2}" fill="#E86A86" opacity=".22"/>`);
    }
    if (!st.away){ const [gx, gy] = st.guard, X = gx * T, Y = gy * T;
      svg.push(`<ellipse cx="${X + 20}" cy="${Y + 23}" rx="15" ry="14" fill="#8C82A3" stroke="#2B1F35" stroke-width="2.5"/><path d="M${X + 11} ${Y + 20} q3 2 6 0 M${X + 23} ${Y + 20} q3 2 6 0" stroke="#2B1F35" stroke-width="2" fill="none"/><path d="M${X + 18} ${Y + 25} l2 3 l2 -3z" fill="#F5C04A"/><text x="${X + 30}" y="${Y + 9}" font-size="11" font-weight="900" fill="#5B4BC4">z</text>`); }
    st.dough.forEach(d => svg.push(this.doughSvg(d, T)));
    st.rats.forEach(r => svg.push(this.ratSvg(r[0], r[1], T)));
    st.goods.forEach(g => svg.push(this.goodSvg(g[0], g[1], T)));
    st.keys.forEach(([kx, ky]) => svg.push(`<g transform="translate(${kx * T + 20} ${ky * T + 20})" pointer-events="none"><circle cx="-6" cy="0" r="6" fill="none" stroke="#2B1F35" stroke-width="5"/><circle cx="-6" cy="0" r="6" fill="none" stroke="#F5C04A" stroke-width="3"/><path d="M0 0 h12 M8 0 v6 M12 0 v5" stroke="#2B1F35" stroke-width="5" stroke-linecap="round"/><path d="M0 0 h12 M8 0 v6 M12 0 v5" stroke="#F5C04A" stroke-width="2.5" stroke-linecap="round"/></g>`));
    if (L.patrol && !st.away) L.patrol.forEach(([px, py], i) => { if (L.patrol.findIndex(q => q[0] === px && q[1] === py) === i) svg.push(`<g opacity=".35" pointer-events="none"><circle cx="${px * T + 15}" cy="${py * T + 26}" r="3" fill="#6E6480"/><circle cx="${px * T + 25}" cy="${py * T + 20}" r="3" fill="#6E6480"/></g>`); });
    st.stalls.forEach((m, i) => { if (m[2]) svg.push(this.goodSvg(m[0], m[1], T, .8, i % 4).replace('translate(' + (m[0] * T + 20) + ' ' + (m[1] * T + 22), 'translate(' + (m[0] * T + 20) + ' ' + (m[1] * T + 26))); });
    for (const o of tgt){ const hm = P.hintMove && P.hintMove.x === o.x && P.hintMove.y === o.y;
      svg.push(`<rect x="${o.x * T + 4}" y="${o.y * T + 4}" width="${T - 8}" height="${T - 8}" rx="8" fill="none" stroke="${hm ? '#E86A86' : '#3FA885'}" stroke-width="${hm ? 4 : 3}" stroke-dasharray="${hm ? '' : '5 4'}"/>`); }
    st.cats.forEach((c, i) => { const v = playerView(P.cats[i]), on = i === st.a;
      const catSvg = drawCat(v.pheno, v.seed, { char: v.char, rarity: v.rarity.tier, uid: 'pz' + i }).replace('<svg ', `<svg x="${c.x * T - 4}" y="${c.y * T - 8}" width="${T + 8}" height="${T + 8}" `);
      svg.push(`<g class="pzcat${on ? ' on' : ''}" data-i="${i}" opacity="${on || st.cats.length === 1 ? 1 : .7}">`, st.cats.length > 1 && on ? `<ellipse cx="${c.x * T + 20}" cy="${c.y * T + 36}" rx="15" ry="4" fill="#3FA885" opacity=".6"/>` : '', catSvg, '</g>'); });
    st.cats.forEach(c => { for (let k = 0; k < (c.carry || 0); k++) svg.push(this.goodSvg(c.x, c.y, T, .55, k + 1).replace(/translate\([^)]*\)/, `translate(${c.x * T + 30 - k * 9} ${c.y * T + 4})`)); });
    svg.push('</svg>');
    const board = el('div', { class: 'board' }); board.innerHTML = svg.join('');
    board.firstChild.addEventListener('click', e => {
      const r = board.firstChild.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * st.P.w), y = Math.floor((e.clientY - r.top) / r.height * st.P.h);
      const order = ['drop', 'unlock', 'move', 'push', 'shove', 'jump', 'smother', 'fluff', 'search'], o = tgt.filter(o => o.x === x && o.y === y).sort((a, b) => order.indexOf(a.t) - order.indexOf(b.t))[0];
      if (o) return this.puzzleDo(o);
      const other = st.cats.findIndex((c, i) => i !== st.a && c.x === x && c.y === y); if (other >= 0){ while (st.a !== (other + st.cats.length - 1) % st.cats.length) Puzzle.apply(st, { t: 'switch' }); this.puzzleDo({ t: 'switch' }); } }); // пункт 21: с тремя котами касание выбирает именно этого кота
    const chips = el('div', { class: 'chips' });
    P.acts.forEach((acts, i) => { const d = acts.map(a => info.traits[a]).filter(Boolean);
      const who = P.cats.length > 1 ? P.cats[i].name + ': ' : '';
      if (d.length && who) chips.append(el('span', { class: 'chip', text: who + acts.filter(a => info.traits[a]).map(a => info.traits[a].split(':')[0]).filter((x, j, A) => A.indexOf(x) === j).join(', ') }));
      else if (d.length) d.forEach(t => chips.append(el('span', { class: 'chip', text: t })));
      else chips.append(el('span', { class: 'chip', text: who + Tr('особых черт для этого места нет — пойдёт длинным путём') })); });
    const btns = el('div', { class: 'row' }), lbl = { meow: Tr('Мяукнуть'), knock: Tr('Столкнуть книгу'), scare: Tr('МЯУ на крыс'), warm: Tr('Согреть тесто'), switch: '' };
    opts.filter(o => o.x == null).forEach(o => btns.append(el('button', { class: 'btn small' + (P.hintMove && P.hintMove.t === o.t ? '' : ' alt'),
      text: o.t === 'switch' ? Tr(`Ходит {a} ⇄ {b}`, { a: P.cats[st.a].name, b: P.cats[(st.a + 1) % P.cats.length].name }) : lbl[o.t], onclick: () => this.puzzleDo(o) })));
    btns.append(el('button', { class: 'btn small alt', text: P.hint < 3 ? Tr(`Подсказка {a}/3`, { a: P.hint + 1 }) : Tr('Подсказки'), onclick: () => this.puzzleHint() }),
      el('button', { class: 'btn small alt', text: Tr('Заново'), onclick: () => { P.st = Puzzle.init(L, P.acts); P.hintMove = null; this.renderPuzzle(); } }),
      el('button', { class: 'btn small alt', text: Tr('Выйти'), onclick: () => { P.wrap.remove(); this.pz = null; this.refresh(); } }));
    const hintText = P.hint >= 1 ? el('div', { class: 'coach' }, el('div', { text: P.hint >= 2 ? L.hints[1] : L.hints[0] })) : null;
    const keyTxt = st.P.keys.length ? Tr(` Ключей в лапах: {held}.`, { held: st.held }) : '';
    const status0 = st.stalls.length ? Tr(`Прилавков заполнено: {a} из {n}. В лапах: {b} из {c}.`, { a: st.stalls.filter(m => m[2]).length, n: st.stalls.length, b: Puzzle.cur(st).carry || 0, c: Puzzle.carryCap(Puzzle.cur(st)) }) : st.rats.length ? Tr(`Крыс осталось: {n}.`, { n: st.rats.length }) : st.dough.length ? Tr(`Тесто подошло: {a} из {n}.`, { a: st.dough.filter(d => d[2]).length, n: st.dough.length }) : st.away && st.P.guard ? Tr('Сторож ушёл пить чай.') : '';
    inner.replaceChildren(...[
      el('div', { class: 'hdr' + (P.cats.length > 1 ? ' two' : '') }, ...P.cats.map(c => this.catArt(c, 'pa')), el('div', {}, el('div', { class: 'nm', text: `${BUILDINGS[b]}: ${L.hard ? Tr('Сложно · ') : ''}${L.name}` }), el('div', { class: 'muted', text: L.intro }))),
      el('div', { class: 'muted', style: 'margin:6px 0', text: Tr(`{goal} Ходов: {moves}. ★★★ — до {a}, ★★ — до {b}, ★ — любой путь. Нажимай на клетки в зелёной рамке.`, { goal: info.goal, moves: st.moves, a: nw(L.par[3], 'хода', 'ходов', 'ходов'), b: L.par[2] }) +
        (P.cats.length > 1 ? Tr(' Переключайся между котами кнопкой или касанием кота — это бесплатно.') : '') }),
      chips, board, (status0 || keyTxt) ? el('div', { class: 'muted', text: (status0 || '') + keyTxt }) : null, btns, hintText].filter(Boolean));
  },
  puzzleDo(o){
    const P = this.pz, C = Puzzle.cur(P.st), fx = C.x, fy = C.y, ai = P.st.a, ev = Puzzle.apply(P.st, o); P.hintMove = null;
    const say = { key: Tr('Ключ! Теперь можно открыть дверь.'), unlock: Tr('Щёлк! Дверь открыта.'), pick: Tr('Взял товар!'), drop: Tr('Товар на прилавке. Покупатели уже выстраиваются.'), meow: Tr('МЯУ! Сторож проснулся и ушёл пить чай.'), knock: Tr('Бум! Книга упала, сторож пошёл разбираться — и заодно пить чай.'), smother: Tr('Пф-ф. Свеча погасла от смущения.'),
      search: Tr('Тут потайной ход!'), catch: Tr('Поймал!'), fluff: Tr('Кот сел на тесто. Тесто подошло от уюта.'), warm: Tr('Тёплый кот обнял миски — тесто пыхтит и поднимается.'),
      scare: Tr('МЯУ! Крысы бросились наутёк — прямо до первого препятствия.'), pull: Tr('Тесто прилипло и едет следом.'), shove: Tr('Ух! Сильный кот сдвинул ящик.') };
    if (ev === 'meow' || ev === 'scare') Sound.catMeow(P.cats[ai], 1.2);
    else Sound.play(ev === 'woke' ? 'woke' : ev === 'catch' || ev === 'pick' ? 'pop' : ev === 'drop' ? 'coin' : ev === 'key' ? 'star' : ev === 'unlock' ? 'chime' : o.t === 'jump' ? 'pop' : ev === 'knock' ? 'soft' : ev === 'switch' ? 'blip' : ev === 'fluff' || ev === 'warm' ? 'chime' : 'step');
    if (ev === 'woke') this.toast(P.st.rule === 'hush' ? Tr('Сторож проснулся от подозрительной тишины и отнёс кота ко входу. Топай погромче!') : Tr('Сторож проснулся, вздохнул и отнёс кота ко входу. И снова уснул.'));
    else if (say[ev]) this.toast(say[ev]);
    const moved = ev !== 'woke' && (fx !== C.x || fy !== C.y), hopH = o.t === 'jump' ? 30 : 10;
    // Кот прыгает в новую клетку по дуге; после «сторож отнёс ко входу» — мягко появляется.
    const animCat = () => { const g = P.inner.querySelector(`.pzcat[data-i="${ai}"]`); if (!g || ev === 'switch') return;
      if (ev === 'woke'){ g.setAttribute('opacity', '0'); return Juice.tween(500, e => g.setAttribute('opacity', e.toFixed(2))); }
      if (!moved) return Juice.tween(380, (_, k) => g.setAttribute('transform', `translate(0 ${(-8 * Math.sin(Math.PI * k)).toFixed(1)})`), Ease.linear);
      const dx = (fx - C.x) * 40, dy = (fy - C.y) * 40; g.setAttribute('transform', `translate(${dx} ${dy})`);
      Juice.tween(o.t === 'jump' ? 420 : 240, (e, k) => g.setAttribute('transform', `translate(${(dx * (1 - e)).toFixed(1)} ${(dy * (1 - e) - hopH * Math.sin(Math.PI * k)).toFixed(1)})`), Ease.inOut); };
    if (ev === 'catch'){ const b = P.inner.querySelector('.board svg'); if (b){ const r = b.getBoundingClientRect(); FX.sparkle(r.left + (C.x + .5) / P.st.P.w * r.width, r.top + (C.y + .5) / P.st.P.h * r.height, 8, 24); } }
    if (ev !== 'win'){ this.renderPuzzle(); animCat(); return; }
    const stars = Puzzle.stars(P.L, P.st.moves), info = BUILDING_INFO[P.L.building];
    this.renderPuzzle(); animCat(); Sound.play('fanfare'); FX.burst(innerWidth / 2, innerHeight / 3, 26);
    const res = Orders.finishPuzzle({ levelId: P.levelId, catIds: P.cats.map(c => c.id), ...P.ctx }, stars);
    if (res.coins){ const b = P.inner.querySelector('.board'); if (b){ const [x, y] = Juice.center(b); FX.coinsTo(x, y, Math.min(10, 3 + Math.round(res.coins / 10))); } }
    const st = el('div', { class: 'stars' }); for (let i = 1; i <= 3; i++) st.append(el('span', { class: i <= stars ? '' : 'off', text: '★' }));
    // Звёзды выскакивают по одной, каждая со звоном и искрами
    [...st.children].forEach((sp, i) => { sp.style.transform = 'scale(0)';
      setTimeout(() => { Juice.appear(sp, 0, 500); if (i < stars){ Sound.play('star'); const [x, y] = Juice.center(sp); FX.sparkle(x, y, 6, 24); } }, 700 + i * 320); });
    if (res.gift && res.gift.cat) setTimeout(() => Sound.catMeow(res.gift.cat), 1800); // подарок-кот: одно мяуканье
    const names = res.moved.map(c => c.name).join(Tr(' и '));
    const msg = [Tr(`Ходов: {moves}.`, { moves: P.st.moves }), res.coins ? `+${nw(res.coins, 'монета', 'монеты', 'монет')}.` : '', res.kind === 'weekly' ? Tr('Странный заказ недели выполнен!') : '',
      names ? Tr(`{names} теперь {a} {job} и {b} в городе.`, { names, a: res.moved.length > 1 ? Tr('работают') : Tr('работает'), job: info.job, b: res.moved.length > 1 ? Tr('живут') : Tr('живёт') }) : '',
      res.kind === 'order' && !res.moved.length && Places.freeAt(P.L.building) < 1 ? Tr('В здании нет свободных рабочих мест, поэтому кот вернулся домой.') : '',
      Orders.giftText(res.gift),
      stars < 3 ? Tr('Есть путь короче — может, другой кот или подсказка помогут?') : Tr('Изящно!')].filter(Boolean).join(' ');
    const tutDone = S.flags.tutorial === TUTORIAL.done && !S.flags.tutShown;
    P.inner.append(el('div', { class: 'box', style: 'text-align:center' }, el('h3', { text: info.win }), st, el('p', { text: msg }),
      tutDone ? el('div', { class: 'reveal', text: TUTORIAL.say.done }) : null,
      el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Готово'), onclick: () => { P.wrap.remove(); this.pz = null; this.show('home'); } }))));
    if (tutDone){ S.flags.tutShown = 1; Save.schedule(); }
    P.inner.lastChild.scrollIntoView({ behavior: 'smooth' });
  },
  puzzleHint(){ const P = this.pz; P.hint = Math.min(3, P.hint + 1);
    if (P.hint === 3){ const sol = Puzzle.solve(P.L, P.acts, P.st); P.hintMove = sol ? sol.path[0] : null;
      this.toast(!sol ? Tr('Отсюда не выйдет — нажми «Заново».') : P.hintMove.x != null ? Tr('Первый ход подсвечен розовым') : Tr('Подсказка: нажми кнопку, выделенную ярко')); }
    this.renderPuzzle(); },
});
