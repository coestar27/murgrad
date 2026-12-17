/* Экран «Город»: карта, горожане, сценки, здания, салон. Пункт 19: вынесено из ui.js без изменений поведения. Тексты игрока — только через textContent. */
Object.assign(UI, {
  /** Выбор одного кота или пары (для парных уровней) и запуск головоломки. */
  choosePuzzleCats(levelId, ctx = {}, extra = []){
    const L = LEVELS[levelId], list = [...new Set([...Cats.adults(), ...extra])];
    if (!L.pair) return this.pickCat(Tr('Кто пойдёт?'), list, id => this.startPuzzle(levelId, [id], ctx));
    if (list.length < 2) return this.toast(Tr('Нужны двое взрослых котов.'));
    this.pickCat(Tr('Первый кот (старт снизу)'), list, a => setTimeout(() => this.pickCat(Tr('Второй кот (старт у второго входа)'), list.filter(c => c.id !== a), b => { const A = Cats.get(a), B = Cats.get(b);
      if (Rel.kind(A, B) === 'rivals'){ Sound.play('soft'); return this.toast(Tr(`{name} и {name2} в ссоре и не хотят работать вместе. Помири их в карточке кота.`, { name: A.name, name2: B.name })); }
      this.startPuzzle(levelId, [a, b], ctx); }), 60));
  },
  renderTown(){
    const s = $('#scr-town'), kids = [el('h2', { text: Tr('Город') })], done = S.flags.tutorial >= TUTORIAL.done;
    if (Strays.refresh()) this.toast(Tr('В город пришли новые бродячие коты!'));
    const got = Town.collect(); if (got) setTimeout(() => this.toast(Tr(`Коты-работники заработали +{got}`, { got })), 350);
    // в праздник вместо дождя идёт снег — и подпись, и звук дождя это учитывают
    const phase = Town.phase(), ny = Holiday.look(), rain = Town.raining() && !ny, nW = Town.workers().length;
    kids.push(el('span', { class: 'chip daychip', text: Tr(`{a}{b} · работников: {nW}{c}`, { a: TIME_NAMES[phase], b: ny ? Tr(' · снежок') : rain ? Tr(' · дождик') : '', nW, c: nW ? Tr(` · +{a} в час`, { a: Town.rate() }) : '' }) }),
      this.townMapCached(phase, rain && done),
      (() => { const signs = Social.custom().signs; if (!signs.length) return null;
        const h = Math.floor(Date.now() / 36e5), r = mulberry32(h ^ 0x5161)(); // табличка висит не всегда и меняется раз в час
        return r < CONFIG.social.signChance ? el('div', { class: 'tsign', text: Tr('Табличка: ') + signs[h % signs.length] }) : null; })(),
      el('p', { class: 'muted', text: Tr(`Карту можно двигать пальцем. Нажми на кота, здание, голубей, фонтан или лодку. Закрытые здания открываются за монеты и заказы. Коты-работники копят монеты, даже пока тебя нет (до {a}).`, { a: nw(CONFIG.town.maxHours, 'часа', 'часов', 'часов') }) }));
    if (done){
      const sg = el('div', { class: 'grid' });
      for (const c of S.strays.list){ const v = playerView(c), card = el('div', { class: 'card' }, this.catArt(c), el('div', { class: 'nm', text: c.name }),
          Strays.isRare(c) ? el('div', { class: 'rar rare', text: Tr('Редкий гость') }) : null,
          el('div', { class: 'badge', text: v.actions.map(a => ACTIONS[a].name).join(', ') || Tr('без особых черт') }),
          el('button', { class: 'btn small', text: Tr('Приютить'), onclick: () => { const k = Strays.adopt(c.id); if (!k) return;
            if (k.error){ Sound.play('soft'); return this.toast(Tr('Дома нет свободного спального места. Купи лежанку, открой комнату или пересели кого-нибудь в Мурград.')); }
            Sound.catMeow(k); const [x, y] = Juice.center(card); FX.hearts(x, y, 6);
            this.toast(Tr(`{name} теперь живёт в кошатнике!`, { name: k.name }));
            this.renderTown(); } }));
        card.firstChild.addEventListener('click', () => this.petCat(c, card.firstChild)); sg.append(card); }
      kids.push(el('h2', { id: 'strays', text: Tr('Бродячие коты') }), el('p', { class: 'muted', text: Tr(`Свежая кровь для кошатника: у бродяг бывают гены, которых нет у твоих котов. Новая компания придёт через {a} ч. С каждой {rareEvery}-й компанией приходит редкий гость с мутацией.`, { a: Strays.hoursLeft(), rareEvery: CONFIG.strays.rareEvery }) }),
        el('p', { class: 'muted', text: Tr(`Свободных спальных мест дома: {a} из {b}.`, { a: Places.free(), b: Places.total() }) }),
        S.strays.list.length ? sg : el('p', { class: 'muted', text: Tr('Все бродяги нашли дом. Скоро придут новые.') }));
    }
    if (this.w3Town) kids.push(...this.w3Town()); // этап 3: выставки, экспедиции, тайна старого Мурграда
    const lv = Object.keys(S.puzzles).filter(id => LEVELS[id] && !LEVELS[id].rule && !LEVELS[id].team); // командные задачи — на доске (пункт 21)
    if (lv.length){ kids.push(el('h2', { text: Tr('Здания') }));
      for (const [b, name] of Object.entries(BUILDINGS)){ const mine = lv.filter(id => LEVELS[id].building === b); if (!mine.length) continue;
        const box = el('div', { class: 'box' }, el('h3', { text: name }), el('div', { class: 'muted', text: Tr('Головоломки можно перепройти ради звёзд.') }));
        for (const id of mine) box.append(el('div', { class: 'lvrow' }, el('span', { text: `${LEVELS[id].name} ${'★'.repeat(S.puzzles[id].stars)}${'☆'.repeat(3 - S.puzzles[id].stars)}` }),
          el('button', { class: 'btn small alt', text: Tr('Сыграть'), onclick: () => this.choosePuzzleCats(id, {}) })));
        kids.push(box); } }
    const live = Cats.list().filter(c => c.home === 'town');
    if (live.length){ const grid = el('div', { class: 'grid' }); live.forEach(c => grid.append(el('button', { class: 'card', onclick: () => this.openCat(c.id) }, this.catArt(c), el('div', { class: 'nm', text: c.name }), el('div', { class: 'badge', text: c.job ? Tr('работает: ') + BUILDINGS[c.job] : Tr('гуляет по городу') }))));
      kids.push(el('h2', { text: Tr('Живут в городе') }), el('p', { class: 'muted', text: Tr('Их можно звать на свидания в «Разведение» и на заказы, а в карточке кота — позвать домой.') }), grid); }
    s.replaceChildren(...kids.filter(Boolean));
    Ambient.rain(rain && done);
  },
  /** Правки 3.3: карта та же (фаза, погода, праздник, сезон, здания, декор, коты, бродяги, заказы, качество графики) — берём уже собранную,
      без перестройки. Что-то поменялось — строим заново (townMap). Значок происшествия обновляет обёртка incidents-ui. */
  townMapCached(phase, rain){
    const L = TOWN_MAP.layers(b => Town.isOpen(b)), done = S.flags.tutorial >= TUTORIAL.done;
    const sig = JSON.stringify([L.key, phase, rain, Season.id(), Holiday.on(), document.body.classList.contains('eco'), DayClock.reduced(), done,
      Cats.list().map(c => c.id + c.home + (c.job || '') + (Cats.isGrown(c) ? 1 : 0)).join(), S.strays.list.map(c => c.id).join(), Orders.visible().map(o => { const c = Orders.card(o); return c.building + c.from; }).join()]);
    const C = this._townC;
    if (C && C.sig === sig && C.wrap && C.wrap._resume){ this.townHits = (this.townHits || 0) + 1; C.wrap._resume(); return C.wrap; }
    const wrap = this.townMap(phase, rain); this._townC = { sig, wrap }; return wrap;
  },
  /** Живая карта (дополнение 1): большая, двигается пальцем (или мышью). Работники у зданий, бродяги в парке, гуляющие коты,
      «!» над зданиями с заказами, время суток и дождь. Голуби, фонтан, фонари, флюгеры, лодки и маяк откликаются на касание. */
  townMap(phase, rain){
    const wrap = el('div', { class: 'townmap' + (Holiday.look() ? ' ny' : '') + (Holiday.look() && !Holiday.on() ? ' wint' : '') + ' s-' + Season.id() }); wrap.dataset.time = phase;
    // слои: основа строится и разбирается один раз (кэш), живой слой и верх — свежие, свет — по фазе
    const L = TOWN_MAP.layers(b => Town.isOpen(b)), stack = el('div', { class: 'tstack' }), tmp = document.createElement('div');
    // волна 2: карта ×2 из листов (запад — старый город, восток — новые районы). Лист = основа + живой слой + свет фазы.
    // Основа каждого листа строится и разбирается один раз (кэш). Лист вне экрана скрыт и не анимируется (IntersectionObserver ниже).
    const sheet = (id, [x, y, w, h], src, live, light) => { if (!src.baseEl){ tmp.innerHTML = src.base; src.baseEl = tmp.firstElementChild; }
      const base = src.baseEl.isConnected ? src.baseEl.cloneNode(true) : src.baseEl; base.querySelectorAll('.go').forEach(n => { n.classList.remove('go'); n._busy = false; });
      const d = el('div', { class: 'tsheet' }); d.dataset.s = id; d.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
      tmp.innerHTML = live + light; d.append(base, ...tmp.children); return d; };
    stack.append(sheet('w', [0, 0, TOWN_MAP.WW, TOWN_MAP.H], L, L.live, TOWN_MAP.light(phase, L.light)));
    if (L.east) for (const h of L.east.sheets) stack.append(sheet(h.id, h.box, h, h.live, TOWN_MAP.light(phase, h.light, h.box)));
    tmp.innerHTML = `<svg class="ttop" viewBox="0 0 ${TOWN_MAP.W} ${TOWN_MAP.H}" width="${TOWN_MAP.W}" height="${TOWN_MAP.H}" xmlns="http://www.w3.org/2000/svg">${L.locks || ''}${L.east ? L.east.top : ''}<g class="cats"></g><g class="bangs"></g></svg>`;
    stack.append(tmp.firstElementChild);
    const scroll = el('div', { class: 'tscroll' }); scroll.append(stack);
    // быстрый переход к районам: список-кнопки над картой (карта плавно едет к району)
    const nav = el('div', { class: 'tnav' }), go = ([x, y]) => scroll.scrollTo({ left: x - scroll.clientWidth / 2, top: y - scroll.clientHeight / 2, behavior: DayClock.reduced() ? 'auto' : 'smooth' });
    for (const d of TOWN_MAP.nav()){ const b = el('button', { class: 'chip', text: d.name, onclick: () => go(d.at) }); b.dataset.d = d.id; nav.append(b); }
    wrap.append(nav, scroll, el('div', { class: 'tvig' }));
    // невидимые листы не рисуются и не анимируются
    // игра 5: идёт смена света (DayClock.fadeSheet) — лист за краем ставит её на паузу, показавшийся догоняет общее время
    if (typeof IntersectionObserver === 'function'){ const io = new IntersectionObserver(es => es.forEach(e => { e.target.classList.toggle('off', !e.isIntersecting); if (e.target._fade) e.target._fade.sync(e.isIntersecting); }), { root: scroll, rootMargin: '120px' });
      stack.querySelectorAll('.tsheet').forEach(d => io.observe(d));
      if (this._tio) this._tio.disconnect(); this._tio = io; } // старая карта больше не наблюдается — наблюдатели не копятся
    if (rain && !Holiday.look()) wrap.append(el('div', { class: 'rain' }, el('i')));
    if (Holiday.look()) wrap.append(el('div', { class: 'snow' }, el('i'), el('i'), el('i'))); // дополнение 3: лёгкий снегопад вместо дождя
    // волна 2: атмосфера — тени облаков с параллаксом и листопад/пыльца (частицы — только CSS transform/opacity)
    this.townAir(wrap, scroll, rain);
    // коты и «!» — каждый в своей маленькой картинке поверх карты: идущий кот двигается через CSS transform
    // (видеокарта сдвигает готовую картинку, большая карта не перерисовывается)
    const svg = stack.querySelector('.ttop'), night = phase === 'night', byB = {}; let html = '';
    const box = (inner, x, y, cls = '', vb = [-40, -64, 80, 84]) => `<svg class="tspr${cls}" viewBox="${vb.join(' ')}" width="${vb[2]}" height="${vb[3]}" xmlns="http://www.w3.org/2000/svg" style="transform:translate(${(x + vb[0]).toFixed(1)}px,${(y + vb[1]).toFixed(1)}px)">${inner}</svg>`;
    for (const c of Town.workers()) (byB[c.job] = byB[c.job] || []).push(c);
    // правки 3.1: бюджет анимаций — котики на работе и бродяжки стоят спокойно (класс still), «z» плывёт только над одним спящим; покачиваются гуляющие
    let zzLeft = 1; const restCls = base => night ? (zzLeft-- > 0 ? 'sleep still zzon' : 'sleep still') : base;
    for (const [b, list] of Object.entries(byB)){ const sp = TOWN_MAP.spots(b); if (!sp.length) continue;
      list.slice(0, sp.length).forEach((c, i) => { html += box(Art.contact(2, 1, 15, 4.4) + catSprite(c, 0, 0, 34, restCls('work still'), i % 2 === 1), sp[i][0], sp[i][1]); }); }
    if (S.flags.tutorial >= TUTORIAL.done) S.strays.list.slice(0, TOWN_MAP.strays.length).forEach((c, i) => { const [x, y] = TOWN_MAP.strays[i]; html += box(Art.contact(2, 1, 15, 4.4) + catSprite(c, 0, 0, 32, restCls('still'), i % 2 === 1), x, y); });
    const strollers = Cats.list().filter(c => c.home === 'town' && !c.job), homeAdults = Cats.atHome().filter(c => c.home !== 'guest' && Cats.isGrown(c)).sort(() => Math.random() - .5);
    // гости друзей иногда гуляют по городу с подписью хозяина
    const guests = Cats.list().filter(c => c.home === 'guest' && Cats.isGrown(c) && Math.random() < CONFIG.social.guestWalkChance).sort(() => Math.random() - .5).slice(0, CONFIG.social.guestWalkers);
    [...guests, ...strollers, ...homeAdults].slice(0, Math.max(guests.length, night ? 3 : 8)).forEach(c => { html += box(Art.contact(2, 1, 15, 4.4) + catSprite(c, 0, 0, 34, 'walker'), 0, 0, ' walk'); });
    // игра 2.1: жителей-прохожих больше нет — по холму гуляют барашки (ночью один), у каждого свой маршрут
    html += TOWN_EAST.WALK.slice(0, night ? 1 : TOWN_EAST.WALK.length).map((f, i) => { const fig = TOWN_EAST.figure(f.kind, 0, 0);
      return box(`<g class="rwalk" data-f="${i}"><g class="flip">${f.lamb ? `<g transform="scale(.78)">${fig}</g>` : fig}</g></g>`, 0, 0, ' walk'); }).join('');
    const open = new Set(Orders.visible().map(o => { const b = Orders.card(o).building; return Object.keys(BUILDINGS).find(k => BUILDINGS[k] === b); }));
    // волна 2: «!» и над районами востока, где жители ждут заказ
    // жители 2026-12: заказ жителя без фигурки ждёт в его почтовом ящике — «!» над ящиком, а не над районом
    const cards = Orders.visible().map(o => Orders.card(o)), postR = cards.map(c => RESIDENTS.find(r => r.post && r.name === c.from)).filter(Boolean);
    const dOpen = new Set(cards.filter(c => !RESIDENTS.some(r => r.post && r.name === c.from)).map(c => c.building).map(n => Object.keys(DISTRICTS).find(k => DISTRICTS[k].name === n)).filter(Boolean));
    const bangAt = b => TOWN_MAP.bang(b) || (TOWN_EAST.bang[b] || null);
    html += [...new Set(postR)].map(r => { const P = TOWN_EAST.POST[r.name]; return P ? box(`<g class="bang" pointer-events="none"><circle cx="0" cy="8" r="10" fill="#F5C04A" stroke="#2B1F35" stroke-width="3"/><path d="M0 3 v6" stroke="#2B1F35" stroke-width="3.5" stroke-linecap="round"/><circle cx="0" cy="13.5" r="2" fill="#2B1F35"/></g>`, P[0], P[1] - 62, '', [-16, -6, 32, 34]) : ''; }).join('');
    html += [...open, ...dOpen].filter(b => b && bangAt(b)).map(b => { const [x, y] = bangAt(b);
      return box(`<g class="bang" pointer-events="none"><circle cx="0" cy="8" r="10" fill="#F5C04A" stroke="#2B1F35" stroke-width="3"/><path d="M0 3 v6" stroke="#2B1F35" stroke-width="3.5" stroke-linecap="round"/><circle cx="0" cy="13.5" r="2" fill="#2B1F35"/></g>`, x, y, '', [-16, -6, 32, 34]); }).join('');
    const spr = el('div', { class: 'tsprites' }); spr.innerHTML = html; stack.append(spr);
    // игра 2.1: спрайт за краем видимой части карты получает класс far — его анимации на паузе (CSS), кадры не тратятся
    if (typeof IntersectionObserver === 'function'){ const fio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('far', !e.isIntersecting)), { root: scroll, rootMargin: '60px' });
      spr.querySelectorAll('.tspr:not(.walk)').forEach(n => fio.observe(n)); if (this._fio) this._fio.disconnect(); this._fio = fio; } // гуляющим far ставит сама прогулка (игра 5)
    for (const g of guests){ const node = spr.querySelector(`.walker[data-id="${g.id}"]`); if (!node) continue;
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'text'); t.setAttribute('class', 'owner'); t.setAttribute('y', '12'); t.setAttribute('text-anchor', 'middle');
      t.textContent = g.owner || Tr('друг'); node.append(t); }
    /* Игра 5: прогулка без покадрового JS. Отрезок пути между узлами — одна анимация браузера (Web Animations, transform маленького слоя):
       её считает видеокарта, главный поток в покое не трудится (раньше цикл кадров двигал каждого гуляющего и стоил ~60% процессора при ×4).
       Отрезок целиком за краем видимой части карты не анимируется: кот «идёт» по таймеру и встаёт в конце; прокрутили к нему — анимация
       подхватывается с того места, где он сейчас. x, y — текущее место (считается по времени), wait = N — остановиться на N мс (как раньше). */
    const keys = Object.keys(TOWN_MAP.nodes), tr = (x, y) => `translate(${(x - 40).toFixed(1)}px,${(y - 64).toFixed(1)}px)`, vp = { L: 0, T: 0, W: 0, H: 0 };
    const near = (x0, y0, x1, y1) => vp.W > 0 && (Math.max(x0, x1) + 40 > vp.L - 80 && Math.min(x0, x1) - 40 < vp.L + vp.W + 80 && Math.max(y0, y1) + 20 > vp.T - 80 && Math.min(y0, y1) - 64 < vp.T + vp.H + 80);
    const prog = s => Math.min(1, Math.max(0, (s.anim && s.anim.currentTime != null ? s.anim.currentTime : performance.now() - s.t0) / s.dur));
    let talkT = 5000, sceneT = 3000 + Math.random() * 2000, brainT = 0, shown = true;
    const active = () => spr.isConnected && this.current === 'town' && !document.hidden && shown && !document.body.classList.contains('sheeton'); // полировка F: под открытым окном коты не начинают новых шагов
    const later = (w, ms) => { clearTimeout(w.timer); w.until = performance.now() + ms; w.timer = setTimeout(() => step(w), ms); };
    const stop = w => { const s = w.seg; if (!s) return; const k = prog(s); w.seg = null; clearTimeout(w.timer); if (s.anim) s.anim.cancel();
      w.px = s.x0 + (s.x1 - s.x0) * k; w.py = s.y0 + (s.y1 - s.y0) * k; w.box.style.transform = tr(w.px, w.py); };
    const far = (w, f) => { if (w.box.classList.contains('far') !== f) w.box.classList.toggle('far', f); }; // за краем — внутренние анимации кота на паузе (CSS)
    const arrive = w => { const [tx, ty] = TOWN_MAP.nodes[w.to]; if (w.seg && w.seg.anim) w.seg.anim.cancel(); w.seg = null; w.px = tx; w.py = ty; w.box.style.transform = tr(tx, ty);
      far(w, !near(tx, ty, tx, ty)); w.at = w.to; w.to = null; later(w, Math.random() < .45 ? 1500 + Math.random() * 4000 : 0); };
    const walk = w => { const [tx, ty] = TOWN_MAP.nodes[w.to], dx = tx - w.px, dy = ty - w.py, d = Math.hypot(dx, dy); if (d < .5) return arrive(w);
      if (Math.abs(dx) > .5 && (dx < 0 ? -1 : 1) !== w.dir){ w.dir = dx < 0 ? -1 : 1; w.flip.setAttribute('transform', `scale(${w.dir} 1)`); } // только при развороте
      const s = w.seg = { x0: w.px, y0: w.py, x1: tx, y1: ty, dur: d / w.speed * 1000, t0: performance.now(), anim: null }; w.until = 0;
      if (near(s.x0, s.y0, tx, ty) && typeof w.box.animate === 'function'){ s.anim = w.box.animate([{ transform: tr(s.x0, s.y0) }, { transform: tr(tx, ty) }], { duration: s.dur, easing: 'linear' });
        w.box.style.transform = tr(tx, ty); far(w, false); s.anim.onfinish = () => { if (w.seg === s) arrive(w); }; }
      else { far(w, true); w.timer = setTimeout(() => { if (w.seg === s) arrive(w); }, s.dur); } }; // за краем: без анимации, кот встаёт в конце отрезка
    const step = w => { w.timer = 0; if (!active()){ w.sleep = true; return; } if (w.node._busy) return later(w, 300); // кота гладят — стоит
      if (!w.to && w.route){ const R = w.route; if (R[0] === R[R.length - 1]) w.ri = (w.ri + 1) % (R.length - 1); else { if (w.ri + w.rd < 0 || w.ri + w.rd >= R.length) w.rd = -w.rd; w.ri += w.rd; } w.to = R[w.ri]; }
      if (!w.to){ const nb = TOWN_MAP.edges[w.at]; w.to = nb[(Math.random() * nb.length) | 0]; }
      walk(w); };
    const W = [...spr.querySelectorAll('.walker, .rwalk')].map(node => { const folk = node.classList.contains('rwalk') ? TOWN_EAST.WALK[+node.dataset.f] : null;
      const at = folk ? folk.route[0] : keys[(Math.random() * keys.length) | 0], [x, y] = TOWN_MAP.nodes[at];
      const w = { node, box: node.ownerSVGElement, flip: node.querySelector('.flip'), dir: 1, at, to: null, px: x, py: y, seg: null, timer: 0, until: 0, sleep: false,
        speed: folk ? 11 + Math.random() * 6 : 16 + Math.random() * 10, folk, route: folk && folk.route, ri: 0, rd: 1 };
      Object.defineProperties(w, { x: { get(){ const s = w.seg; return s ? s.x0 + (s.x1 - s.x0) * prog(s) : w.px; } }, y: { get(){ const s = w.seg; return s ? s.y0 + (s.y1 - s.y0) * prog(s) : w.py; } },
        wait: { get(){ return w.seg ? 0 : Math.max(0, w.until - performance.now()); }, set(ms){ const rest = w.seg ? 0 : Math.max(0, w.until - performance.now()); stop(w); if (!w.sleep) later(w, Math.max(+ms || 0, rest)); } } });
      node._w = w; w.box.style.transform = tr(x, y); return w; });
    // прокрутили к коту, который «шёл» за краем без анимации, — подхватываем его с текущего места
    const catchUp = () => { for (const w of W){ const s = w.seg; if (s && !s.anim && near(w.x, w.y, s.x1, s.y1)){ stop(w); walk(w); } else if (!s) far(w, !near(w.px, w.py, w.px, w.py)); } };
    const view = () => { vp.L = scroll.scrollLeft; vp.T = scroll.scrollTop; vp.W = scroll.clientWidth; vp.H = scroll.clientHeight; catchUp(); };
    // голоса и сценки — раз в секунду (раньше считались в цикле кадров); город скрыт — всё засыпает, повторный вход будит (wrap._resume)
    const brain = () => { brainT = 0; if (!spr.isConnected) return; shown = this.current === 'town' && !!wrap.getClientRects().length; if (!active()) return;
      // игра 2.1: коты думают вслух, из окон окликают жители; сценки с котами — 1–2 рядом с тем местом, куда смотрит игрок
      if ((talkT -= 1000) <= 0){ talkT = 7000 + Math.random() * 6000; this.townChatter(W, scroll, stack); }
      if ((sceneT -= 1000) <= 0) sceneT = this.townScenes(wrap);
      brainT = setTimeout(brain, 1000); };
    const wake = () => { if (!spr.isConnected) return; shown = true; if (!brainT) brainT = setTimeout(brain, 1000);
      for (const w of W){ if (w.seg && w.seg.anim && w.seg.anim.playState === 'paused'){ w.seg.anim.play(); continue; } if (w.sleep || (!w.seg && !w.timer)){ w.sleep = false; later(w, w.until ? 0 : Math.random() * 2500); } } }; wake();
    // полировка: ушли с экрана города — идущие коты замирают на месте (иначе браузер ещё до 15 с считал их шаги каждый кадр на скрытом экране)
    this._townWake = wake; // полировка F: окно закрыли — коты идут дальше
    this._townHide = () => { if (spr.isConnected) for (const w of W) if (w.seg && w.seg.anim && w.seg.anim.playState === 'running') w.seg.anim.pause(); };
    // правки 3.3: повторный вход в город с той же картой — без перестройки: будим прохожих и возвращаем карту на прежнее место
    wrap._resume = () => { wake(); requestAnimationFrame(() => { const p = this.townPos; if (p){ scroll.scrollLeft = p[0]; scroll.scrollTop = p[1]; } view(); }); };
    // панорама: палец двигает карту сам (прокрутка), мышью — перетаскиванием
    // правки 1.2: обработчики на window — с signal одного рендера города; новый рендер снимает старые (как наблюдатель _tio)
    if (this._tac) this._tac.abort(); const ac = this._tac = new AbortController(), sig = { signal: ac.signal };
    let drag = null, moved = false;
    scroll.addEventListener('pointerdown', e => { moved = false; if (e.pointerType !== 'mouse') return; drag = { x: e.clientX, y: e.clientY, l: scroll.scrollLeft, t: scroll.scrollTop }; });
    addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      scroll.scrollLeft = drag.l - dx; scroll.scrollTop = drag.t - dy; }, sig);
    addEventListener('pointerup', () => { drag = null; }, sig);
    requestAnimationFrame(() => { const pos = this.townPos; if (pos){ scroll.scrollLeft = pos[0]; scroll.scrollTop = pos[1]; } else { scroll.scrollLeft = 360 - scroll.clientWidth / 2; scroll.scrollTop = 300 - scroll.clientHeight / 2; } view(); });
    scroll.addEventListener('scroll', () => { this.townPos = [scroll.scrollLeft, scroll.scrollTop]; view(); }, { passive: true });
    addEventListener('resize', view, { passive: true, signal: ac.signal }); // игра 5: размер видимой части — для «за краем»
    document.addEventListener('visibilitychange', () => { if (!document.hidden && this.current === 'town') wake(); }, sig); // вкладка снова видна — коты идут дальше
    wrap.addEventListener('click', e => { if (moved){ moved = false; return; }
      const rw = e.target.closest('.rwalk'); if (rw && rw._w){ const w = rw._w, L = TOWN_EAST.SHEEP_SAY; w.wait = 2800; Sound.play('blip'); this.townBubble(stack, L[(Math.random() * L.length) | 0], [w.x, w.y - 30]); return; }
      const sc = e.target.closest('.scene'); if (sc) return this.sceneTap(sc);
      const sp = e.target.closest('.sprite'); if (sp){ const cat = Cats.get(sp.dataset.id) || S.strays.list.find(c => c.id === sp.dataset.id);
        if (cat){ const calm = sp._busy; this.petSprite(sp, cat); if (sp._w) sp._w.wait = 0; /* игра 5: гладят — гуляющий останавливается */ if (!calm && sp.classList.contains('walker') && Math.random() < .2) this.catFind(cat); } return; }
      const pj = e.target.closest('.proj'); if (pj && this.openProject){ Sound.play('blip'); return this.openProject(pj.dataset.p); } // правки 6: стройка на карте открывает проект
      const ob = e.target.closest('.tobj'); if (ob) return this.townPoke(ob);
      const b = e.target.closest('.bld'); if (b) this.openBuilding(b.dataset.b); });
    return wrap;
  },
  /** Отклик мелочей на карте: голуби взлетают, фонтан брызжет, фонарь мигает, флюгер крутится, лодка гудит, маяк светит. */
  townPoke(ob){ const o = ob.dataset.o; if (ob._busy) return; ob._busy = true; const done = ms => setTimeout(() => { ob.classList.remove('go'); ob._busy = false; }, ms);
    ob.classList.add('go');
    if (o === 'pigeon'){ Sound.play('whoosh'); this.toast([Tr('Голуби взлетели и обиженно воркуют с крыши.'), Tr('Голубь сделал круг и вернулся: тут крошки.'), Tr('Курлык! Голуби считают эту площадь своей.')][(Math.random() * 3) | 0]); return done(2600); }
    if (o === 'xtree'){ const g = Holiday.claimGift(); Sound.play(g ? 'fanfare' : 'chime');
      this.toast(g ? g.text : [Tr('Ёлка звенит игрушками. Подарок будет завтра!'), Tr('Котик на верхушке? Нет, это звезда. Пока.'), Tr('Огоньки мигают в такт мурчанию.')][(Math.random() * 3) | 0]);
      if (g){ (ob.closest('.townmap') || ob).querySelectorAll('.ngift').forEach(n => n.remove()); if (Dev.on()) this.devBar(); } return done(1200); }
    if (o === 'fountain'){ Sound.play('splash'); this.toast(Tr('Плюх! Фонтан брызнул. Коты на всякий случай отошли подальше.')); return done(1400); }
    if (o === 'lamp'){ Sound.play('tick'); ob.classList.toggle('lit'); return done(600); }
    if (o === 'vane'){ Sound.play('whoosh'); this.toast(Tr('Флюгер закрутился. Ветер, кажется, дует отовсюду сразу.')); return done(1600); }
    if (o === 'boat'){ Sound.play('horn'); this.toast(Tr('Ту-ту! Лодка покачивается на волнах. Альбатрос-капитан машет крылом.')); return done(1800); }
    if (o === 'lighthouse'){ Sound.play('chime'); this.toast(Tr('Маяк мигнул. Ночью он светит всем котам, которые возвращаются домой.')); return done(1600); }
    // волна 2: новые районы
    if (o === 'res'){ const R = RESIDENTS[+ob.dataset.r]; if (R){ Sound.play('blip'); const os = this.resOrders(R); // жители 2026-12: ящик открывает заказы жителя; житель говорит и, если ждёт заказ, показывает его
      if (R.post){ done(700); return this.openPost(R, os); } this.townBubble(ob, City.say(R)); if (os.length) setTimeout(() => this.openPost(R, os), 650); } return done(700); }
    if (o === 'fairshop'){ Sound.play('chime'); done(600); return this.openFair(); }
    if (o === 'carousel'){ Sound.play('chime'); this.toast([Tr('Карусель закрутилась! Лошадки скачут, коты держатся за гривы.'), Tr('Белка Юла: «Круг — за улыбку!» Улыбка принята.'), Tr('Музыка играет, флажки трепещут. Голова кружится — значит, весело.')][(Math.random() * 3) | 0]); return done(600); }
    if (o === 'tower'){ Sound.play('tick'); done(600); if (this.openTower) return this.openTower(); this.toast(TOWER.text); return; }
    if (o === 'stones'){ Sound.play('soft'); this.toast(Tr('Старые камни покрыты мхом. Если прислушаться, кажется, что они мурчат.')); return done(600); }
    if (o === 'scope'){ Sound.play('blip'); this.toast([Tr('В подзорную трубу виден весь Мурград: крыши, флюгеры и фонтан на площади.'), Tr('Отсюда видно маяк и лодки. А ещё кота, который спит на крыше пекарни.')][(Math.random() * 2) | 0]); return done(600); }
    if (o === 'pondfish'){ done(400); return this.openFishing('park'); }
    if (o === 'capefish'){ done(400); return this.openFishing('cape'); }
    if (o === 'laundry'){ Sound.play('whoosh'); this.toast(Tr('Бельё полощется на ветру. Гусыня Гагуша пересчитывает носки — опять одного не хватает.')); return done(1200); }
    if (o === 'vane2'){ Sound.play('whoosh'); this.toast(Tr('Флюгер повернулся. Бобр Грызь говорит, что он показывает на пирожки.')); return done(800); }
    if (o === 'gull'){ Sound.play('whoosh'); this.toast([Tr('Чайка возмущённо крикнула и отвернулась.'), Tr('Чайка разглядывает твой бутерброд. Бутерброда нет — она не верит.')][(Math.random() * 2) | 0]); return done(700); }
    if (o === 'boatrent'){ Sound.play('horn'); done(600); if (this.openTrips) return this.openTrips(); this.toast(Tr('Лодочный сарай. Лодки чистые, вёсла сухие — коты предпочитают смотреть на воду с берега.')); return; } // этап 3: отсюда уходят экспедиции
    done(800); },
  /** Атмосфера карты (волна 2). Тени облаков лежат на земле и медленно дрейфуют по ветру, листья осенью, пыльца и лепестки весной и летом.
      Частиц не больше 14 (в «Экономно» 6, при «уменьшить движение» — нет). Нажатия пропускает. */
  townAir(wrap, scroll, rain){ const eco = document.body.classList.contains('eco'), still = DayClock.reduced(), m = new Date().getMonth();
    // игра 1.6: тени облаков — внутри карты (едут вместе с ней, без параллакса), каждая — маленький слой, дрейф по ветру и мягкое появление/исчезание.
    // Ночью теней нет (и анимаций для них нет). Большой слой 1600×900 с will-change убран. Правки 3.1: две тени (бюджет анимаций города).
    const stack = scroll.querySelector('.tstack');
    if (stack && wrap.dataset.time !== 'night'){ const shade = el('div', { class: 'tshade' });
      shade.innerHTML = [[150, 130, 1, 0], [900, 330, 1.2, -38]].map(([x, y, k, d]) =>
        `<svg class="cl" style="left:${x}px;top:${y}px;animation-delay:${d}s" width="${Math.round(220 * k)}" height="${Math.round(110 * k)}" viewBox="0 0 220 110" xmlns="http://www.w3.org/2000/svg"><g fill="#2B1F35"><ellipse cx="70" cy="62" rx="62" ry="34"/><ellipse cx="128" cy="48" rx="56" ry="38"/><ellipse cx="170" cy="70" rx="44" ry="26"/></g></svg>`).join('');
      stack.insertBefore(shade, stack.querySelector('.ttop')); }
    const kind = Holiday.look() || m === 11 || m <= 1 ? '' : m >= 8 && m <= 10 ? 'leaf' : rain ? '' : 'pollen', n = still || !kind ? 0 : eco ? 6 : 14;
    if (n){ const fall = el('div', { class: 'tfall ' + kind }); for (let i = 0; i < n; i++){ const p = el('i'); p.style.cssText = `left:${(i * 97 % 100).toFixed(0)}%;animation-delay:-${(i * 1.7 % 12).toFixed(1)}s;animation-duration:${(10 + i * 1.3 % 5).toFixed(1)}s`; p.className = 'p' + (i % 3); fall.append(p); } wrap.append(fall); } },
  /** Облачко с фразой над жителем или котом на карте (текст — через textContent). */
  townBubble(node, text, at = null, ms = 2600){ const stack = node.classList.contains('tstack') ? node : node.closest('.tstack'); if (!stack) return;
    let x, y; if (at) [x, y] = at; else { const bb = node.getBBox ? node.getBBox() : null; if (!bb) return; x = bb.x + bb.width / 2; y = bb.y - 4; }
    const old = [...stack.querySelectorAll('.tbub')]; old.forEach(b => { if (!at && b._at === node) b.remove(); }); if (old.length >= 3) old[0].remove(); // не больше трёх облачков
    const b = el('div', { class: 'tbub', text }); b._at = at ? null : node; b.style.left = x.toFixed(0) + 'px'; b.style.top = y.toFixed(0) + 'px'; stack.append(b);
    // облачко не выходит за край видимой части карты
    const sc = stack.parentElement, half = b.offsetWidth / 2 + 6; if (sc && half > 6){ const lo = sc.scrollLeft + half, hi = sc.scrollLeft + sc.clientWidth - half; if (hi > lo) b.style.left = Math.min(hi, Math.max(lo, x)).toFixed(0) + 'px'; }
    setTimeout(() => b.remove(), ms); return b; },
  /** Игра 2.1: голоса города без прохожих. Гуляющий кот в поле зрения думает вслух (мысли — по времени суток и погоде),
      из окна или двери окликает житель (его самого не видно), барашек блеет. Возвращает, кто говорил: 'think' | 'win' | 'sheep' | null. */
  townChatter(W, scroll, stack){ const L = scroll.scrollLeft, T = scroll.scrollTop, CW = scroll.clientWidth, CH = scroll.clientHeight, wrap = scroll.closest('.townmap');
    const seen = (x, y) => x > L + 40 && x < L + CW - 40 && y > T + 60 && y < T + CH - 10, pick = a => a[(Math.random() * a.length) | 0], night = !!wrap && wrap.dataset.time === 'night';
    const cats = W.filter(w => !w.folk && !w.node._busy && seen(w.x, w.y)), sheep = W.filter(w => w.folk && seen(w.x, w.y));
    const C = TOWN_MAP._cache, wins = C ? [...C.light.wins, ...C.light.doorLamps, ...(C.east ? C.east.sheets.flatMap(s => [...s.light.wins, ...s.light.doorLamps]) : [])].filter(([x, y]) => seen(x, y)) : [];
    const r = Math.random(), m = new Date().getMonth(), snow = !!Holiday.look() || m === 11 || m <= 1;
    if (cats.length && (r < .55 || !wins.length)){ const w = pick(cats), C2 = CITY_TALK, list = night ? C2.thinkNight : snow && Math.random() < .5 ? C2.thinkSnow : Town.raining() && Math.random() < .5 ? C2.thinkRain : C2.think;
      w.wait = Math.max(w.wait, 2600); this.townBubble(stack, pick(list), [w.x, w.y - 40]); return 'think'; }
    if (wins.length && r < .9){ const [x, y] = pick(wins); this.townBubble(stack, pick(night ? CITY_TALK.winNight : CITY_TALK.win), [x, y - 14]); return 'win'; }
    if (sheep.length){ const w = pick(sheep); w.wait = Math.max(w.wait, 2400); this.townBubble(stack, pick(TOWN_EAST.SHEEP_SAY), [w.x, w.y - 30]); return 'sheep'; }
    return null; },
  /** Игра 2.1: сценки с котами — одновременно 1–2 рядом с тем местом, куда смотрит игрок. Каждая живёт 2,5–4 минуты, потом тихо уходит;
      ушедшие далеко от взгляда — тоже. Возвращает паузу до следующей проверки (мс). */
  townScenes(wrap){ const spr = wrap && wrap.querySelector('.tsprites'), scroll = wrap && wrap.querySelector('.tscroll'); if (!spr || !scroll) return 5000;
    const L = scroll.scrollLeft, T = scroll.scrollTop, CW = scroll.clientWidth, CH = scroll.clientHeight, now = Date.now(), night = wrap.dataset.time === 'night';
    const dist = k => { const [x, y] = TOWN_EAST.SCENES[k].at; return Math.max(L + 50 - x, x - (L + CW - 50), T + 70 - y, y - (T + CH - 20), 0); }; // 0 — сценка в кадре
    let live = [...spr.querySelectorAll('.scene:not(.bye)')];
    for (const n of live) if (n._until < now || dist(n.dataset.s) > 700) this.sceneBye(n);
    live = live.filter(n => !n.classList.contains('bye'));
    const have = new Set(live.map(n => n.dataset.s)), cand = Object.keys(TOWN_EAST.SCENES).filter(k => !have.has(k) && k !== this._sceneLast && (!night || TOWN_EAST.SCENES[k].night) && dist(k) <= 160);
    if (!cand.length || live.length >= 2 && live.some(n => !dist(n.dataset.s))) return 5000;
    if (live.length >= 2) this.sceneBye(live.sort((a, b) => dist(b.dataset.s) - dist(a.dataset.s))[0]); // место уступает сценка за кадром
    const inView = cand.filter(k => !dist(k)), pool = inView.length ? inView : cand, id = pool[(Math.random() * pool.length) | 0];
    return this.townScene(id, wrap) ? 20000 + Math.random() * 10000 : 5000; },
  /** Сценка уходит: тает и убирается. */
  sceneBye(n){ if (!n || n.classList.contains('bye')) return; n.classList.add('bye'); this._sceneLast = n.dataset.s; if (this._fio) this._fio.unobserve(n); setTimeout(() => n.remove(), 500); },
  /** Сценка с котами (игра 2.1). В сценку идёт свой взрослый кот, которого сейчас нет на карте (не мифический и не занятый), иначе — соседский.
      Котята с клубком — всегда соседские. id — какая сценка (для тестов); без id выбирается видимая. */
  townScene(id, wrap = document.querySelector('.townmap')){ const spr = wrap && wrap.querySelector('.tsprites'), scroll = wrap && wrap.querySelector('.tscroll'); if (!spr) return null;
    if (!id){ const L = scroll.scrollLeft, T = scroll.scrollTop, vis = Object.keys(TOWN_EAST.SCENES).filter(k => { const [x, y] = TOWN_EAST.SCENES[k].at;
        return x > L + 50 && x < L + scroll.clientWidth - 50 && y > T + 70 && y < T + scroll.clientHeight - 20; }); if (!vis.length) return null; id = vis[(Math.random() * vis.length) | 0]; }
    const S0 = TOWN_EAST.SCENES[id]; if (!S0 || spr.querySelector(`.scene[data-s="${id}"]:not(.bye)`)) return null;
    const R = mulberry32(randSeed()), shown = new Set([...spr.querySelectorAll('.sprite[data-id]')].map(n => n.dataset.id)), cats = [];
    const free = S0.cats ? Cats.list().filter(c => (c.home === 'house' || c.home === 'town') && !c.myth && !c.job && Cats.isGrown(c) && !shown.has(c.id) && !Cats.busy(c)) : [];
    let n1, n2;
    if (free.length){ const c = free[(R() * free.length) | 0]; cats.push(c); n1 = n2 = c.name; }
    else { for (let i = 0; i < (S0.kits || S0.cats || 1); i++) cats.push(Cats.make({ g: Genetics.wildGenotype(R), name: CAT_NAMES[(R() * CAT_NAMES.length) | 0], seed: (R() * 4294967296) >>> 0, origin: 'scene' }));
      n2 = cats[0].name; n1 = Tr('Соседский кот ') + n2; }
    const m = new Date().getMonth(), winter = !!Holiday.look() || m === 11 || m <= 1, [x, y] = S0.at, tmp = document.createElement('div');
    const star = City.st().n < BALANCE.income.life.perDay; // звёздочка — пока сегодня ещё бывают находки
    tmp.innerHTML = `<svg class="tspr scene" data-s="${id}" viewBox="-60 -64 120 92" width="120" height="92" xmlns="http://www.w3.org/2000/svg" style="transform:translate(${x - 60}px,${y - 64}px)">${TOWN_EAST.sceneArt(id, cats, winter)}` +
      (star ? `<g class="scstar"><circle cx="44" cy="-52" r="8" fill="#F5C04A" stroke="${THEME.outline}" stroke-width="2"/><path d="M44 -57 l1.5 3.5 l3.5 .5 l-2.5 2.5 l.6 3.5 l-3.1 -1.7 l-3.1 1.7 l.6 -3.5 l-2.5 -2.5 l3.5 -.5 z" fill="#FFFFFF"/></g>` : '') + '</svg>';
    const node = tmp.firstElementChild; Object.assign(node, { _cat: cats[0], _n1: n1, _n2: n2, _winter: winter && !!S0.winter, _until: Date.now() + 150000 + Math.random() * 90000 });
    spr.append(node); if (this._fio) this._fio.observe(node); return node; },
  /** Нажатие на сценку: кот мурчит, сердечки. В первый раз — маленькая находка (общий предел — 5 в сутки) или просто улыбка. Сценка остаётся. */
  sceneTap(node){ if (node._busy) return null; node._busy = true; setTimeout(() => { node._busy = false; }, 1200);
    const S0 = TOWN_EAST.SCENES[node.dataset.s] || { text: '' }, b = node.getBoundingClientRect();
    Sound.lastAt = performance.now(); if (node._cat) Sound.catPurr(node._cat, 1.6, .8); else Sound.play('soft'); FX.hearts(b.left + b.width / 2, b.top + b.height * .4, 5);
    if (node._tapped) return { again: true };
    node._tapped = true; const st = node.querySelector('.scstar'); if (st) st.remove();
    const r = City.sceneReward(), text = (node._winter ? S0.winter : S0.text).replace('{n}', node._n1 || Tr('Кот')).split('{n}').join(node._n2 || Tr('кот'));
    const tail = r.coins ? Tr(` Находка: +{coins} {a}.`, { coins: r.coins, a: plural(r.coins, 'монета', 'монеты', 'монет') }) : r.treat ? Tr(' Находка: угощение!') : '';
    if (!r.smile) Sound.play('coin'); this.toast(text + tail); return r; },
  /** Иногда гуляющий кот делится находкой у дороги (тот же предел — 5 в сутки). */
  catFind(cat){ setTimeout(() => { if (this.current !== 'town') return; const r = City.sceneReward(); if (r.smile) return;
      Sound.play('coin'); this.toast(Tr(`Находка у дороги! {name} делится: {a}.`, { name: cat.name, a: r.coins ? `+${r.coins} ${plural(r.coins, 'монета', 'монеты', 'монет')}` : Tr('угощение') })); }, 1400); },
  /** Ярмарка: сменный товар на сегодня (угощение и два предмета декора со скидкой). Меняется раз в сутки. */
  openFair(){ let sh; const box = el('div', { class: 'shop' });
    const draw = () => { box.replaceChildren(); for (const it of City.fairStock()){ const name = it.kind === 'treat' ? ITEMS.treat.name : DECOR[it.id].name;
        const art = el('div'); if (it.kind === 'decor') art.innerHTML = `<svg viewBox="-4 -20 68 72" xmlns="http://www.w3.org/2000/svg">${DECOR_ART[it.id].back}${DECOR_ART[it.id].front}</svg>`; else { art.textContent = ITEMS.treat.icon; art.style.cssText = 'font-size:44px;text-align:center'; }
        box.append(el('div', { class: 'it' }, art, el('div', { class: 'nm', text: name }),
          el('div', { class: 'd', text: it.kind === 'treat' ? ITEMS.treat.desc : Tr(`Обычная цена {a} — на ярмарке дешевле.`, { a: DECOR[it.id].price }) }),
          el('button', { class: 'btn small' + (it.sold ? ' alt' : ''), text: it.sold ? Tr('Куплено сегодня') : Tr(`Купить · {price}`, { price: it.price }), disabled: it.sold, onclick: () => { const r = City.buyFair(it.k);
            if (r.error){ Sound.play('soft'); return this.toast(r.error); } Sound.play('coin'); this.toast(Tr(`Куплено: {name}.{a}`, { name, a: it.kind === 'decor' ? Tr(' Лежит в кладовке.') : '' })); draw(); } }))); } };
    draw(); sh = this.sheet(el('div', { class: 'title', text: Tr('Ярмарка: сменный товар') }), el('div', { class: 'sub', text: Tr('Хомяк Пончик привозит новое каждый день. Каждую вещь можно купить один раз за день — без спешки, завтра будет другое.') }), box,
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Закрыть'), onclick: () => sh.close() }))); return sh; },
  /** Здание: интерьер с предметами, хозяином и работниками; рабочие места, заказы, головоломки; закрытое — как открыть. */
  openBuilding(b){
    if (b === 'home') return this.show('home');
    if (Town.isOpen(b)) Guide.visit(b); // путеводитель: первое посещение открывает статью о здании
    if (b === 'casino' && Town.isOpen(b) && this.openCasino) return this.openCasino();
    const name = b === 'houses' ? Tr('Дома жителей') : BUILDINGS[b], info = BUILDING_INFO[b] || {}, own = OWNERS[b], I = INTERIORS[b]; let sh;
    if (BUILDING_SLOTS[b] && !Town.isOpen(b)){ const L = Town.lockOf(b);
      sh = this.sheet(el('div', { class: 'title', text: name + Tr(' · закрыто') }),
        el('div', { class: 'sub', text: own ? Tr(`{name} ждёт, когда здание откроется. Тут появятся {a} рабочих места для котов.`, { name: own.name, a: BUILDING_SLOTS[b] }) : '' }),
        el('div', { class: 'box' }, el('p', { text: Tr(`Чтобы открыть: {a}.`, { a: [L.orders ? Tr(`выполнить заказов: {orders}{a}`, { orders: L.orders, a: L.left ? Tr(` (осталось {left})`, { left: L.left }) : ' ✓' }) : '', L.coins ? `${nw(L.coins, 'монета', 'монеты', 'монет')}` : ''].filter(Boolean).join(Tr(' и ')) }) }),
          L.coins ? el('button', { class: 'btn' + (L.left || S.coins < L.coins ? ' off' : ''), text: Tr(`Открыть за {coins}`, { coins: L.coins }), onclick: () => { const r = Town.unlock(b);
            if (r.error){ Sound.play('soft'); return this.toast(r.error); } Sound.play('fanfare'); FX.burst(innerWidth / 2, innerHeight / 3, 22); sh.close();
            this.toast(Tr(`{name} открыт! +{a} рабочих места в городе.`, { name, a: BUILDING_SLOTS[b] })); this.renderTown(); } }) : el('p', { class: 'muted', text: Tr('Откроется само, когда наберётся нужное число заказов.') })),
        el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Закрыть'), onclick: () => sh.close() })));
      return; }
    const workers = Town.workers().filter(c => c.job === b), slots = BUILDING_SLOTS[b] || 0;
    const scene = el('div', { class: 'intrwrap' }); scene.innerHTML = I ? interiorSvg(b, workers) : '';
    scene.addEventListener('click', e => { const sp = e.target.closest('.sprite'); if (sp){ const cat = Cats.get(sp.dataset.id); if (cat) this.petSprite(sp, cat); return; }
      const ob = e.target.closest('.iobj'); if (!ob || ob._busy) return; ob._busy = true; ob.classList.add('go'); setTimeout(() => { ob.classList.remove('go'); ob._busy = false; }, 1300);
      if (ob.dataset.k === 'owner'){ Sound.play('blip'); return this.toast(`${own.name}: «${own.hi[(Math.random() * own.hi.length) | 0]}»`); }
      const o = I.objs.find(x => x.k === ob.dataset.k); if (!o) return;
      if (o.sfx === 'purr') Sound.purr(1.2, .7); else Sound.play(o.sfx);
      if (b === 'post' && o.k === 'bag' && Math.random() < .5) return this.toast(Tr('Из сумки выпала открытка: «') + POSTCARDS[(Math.random() * POSTCARDS.length) | 0].replace('{name}', Tr('Твой кот')) + '»');
      this.toast(o.say[(Math.random() * o.say.length) | 0]); });
    const orders = Orders.visible().map(o => Orders.card(o)).filter(o => o.building === name);
    const lv = Object.keys(S.puzzles).filter(id => LEVELS[id] && !LEVELS[id].rule && LEVELS[id].building === b);
    sh = this.sheet(el('div', { class: 'title', text: name }),
      own ? el('div', { class: 'sub', text: Tr(`{story} Нажимай на предметы — тут много интересного.`, { story: own.story }) }) : null, scene,
      slots ? el('div', { class: 'muted', style: 'margin:6px 0', text: Tr(`Рабочих мест: {n} из {slots}{a}. `, { n: workers.length, slots, a: workers.length ? Tr(` · +{a} в час`, { a: nw(workers.length * CONFIG.town.coinsPerHour, 'монета', 'монеты', 'монет') }) : '' }) +
        (workers.length < slots ? Tr('Переселить кота на работу можно в его карточке или выполнив заказ-головоломку.') : Tr('Все места заняты.')) }) : null,
      I && I.note ? el('div', { class: 'coach' }, el('div', { text: I.note })) : null,
      b === 'port' || b === 'park' ? el('button', { class: 'btn', text: b === 'port' ? Tr('🎣 Рыбалка на причале') : Tr('🎣 Рыбалка у пруда'), onclick: () => { sh.close(); this.openFishing(b); } }) : null,
      b === 'cafe' ? el('button', { class: 'btn', text: Tr('💎 Кошачьи сокровища (три в ряд)'), onclick: () => { sh.close(); this.openMatch(); } }) : null,
      b === 'fish' || b === 'market' ? el('button', { class: 'btn alt', text: Tr(`🐟 Продать рыбу ({a})`, { a: Fishing.count() }), onclick: () => { sh.close(); this.openFishShop(); } }) : null,
      b === 'salon' ? el('button', { class: 'btn', text: Tr('Устроить уход коту'), onclick: () => this.pickCat(Tr('Кому устроить уход?'), Cats.list().filter(c => (c.home === 'house' || c.home === 'town') && Cats.isGrown(c)), id => { sh.close(); this.openGroom(Cats.get(id)); }) }) : null,
      orders.length ? el('div', { class: 'box' }, el('h3', { text: Tr('Открытые заказы') }), ...orders.map(o => el('div', { class: 'muted', style: 'margin:4px 0', text: `${o.from}: ${Tutorial.fill(o.text)}` })),
        el('button', { class: 'btn small', text: Tr('К заказам'), onclick: () => { sh.close(); this.show('home'); } })) : null,
      lv.length ? el('div', { class: 'box' }, el('h3', { text: Tr('Головоломки') }), ...lv.map(id => el('div', { class: 'lvrow' }, el('span', { text: `${LEVELS[id].name} ${'★'.repeat(S.puzzles[id].stars)}${'☆'.repeat(3 - S.puzzles[id].stars)}` }),
        el('button', { class: 'btn small alt', text: Tr('Сыграть'), onclick: () => { sh.close(); this.choosePuzzleCats(id, {}); } })))) : null,
      el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Закрыть'), onclick: () => sh.close() })));
  },
  /** Уход (дополнение 1): губка, расчёска, когти, украшение. По желанию, без наказаний. Нужно 2 процедуры — кот блестит 6 часов, +20% монет за заказ. */
  /** Жители 2026-12: открытые заказы жителя (по имени на карточке заказа — и ручные, и генератора). */
  resOrders(R){ return Orders.visible().filter(o => Orders.card(o).from === R.name); },
  /** Почтовый ящик жителя (или заказ жителя, который стоит на карте): те же карточки заказов, подписанные его именем. */
  openPost(R, os = this.resOrders(R)){ let sh; const D = DISTRICTS[R.b];
    sh = this.sheet(el('div', { class: 'title', text: (R.post ? '📮 ' : '') + R.name }),
      el('div', { class: 'sub', text: (D ? D.name + ' · ' : '') + (R.post ? Tr('почтовый ящик. Сюда приходят заказы от жителя.') : Tr('житель района.')) }),
      ...(os.length ? os.map(o => this.orderCard(o)) : [this.emptyState(R.name + Tr(' пока ничего не просит. Загляни позже.'))]),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Закрыть'), onclick: () => sh.close() }))); return sh; },  openGroom(cat){
    const done = new Set(), prog = { wash:0, comb:0 }, paws = new Set(); let tool = 'wash', acc = cat.acc || null, sh;
    const v = playerView(cat), box = el('div', { class: 'groom' }), art = el('div'); box.append(art);
    const draw = () => { art.innerHTML = drawCat(v.pheno, v.seed, { char: v.char, rarity: v.rarity.tier, acc: acc && acc !== 'none' ? acc : undefined, groomed: done.size >= GROOM.need }); };
    draw();
    const bar = el('div', { class: 'gbar' }, el('i', { style: 'width:0' })), how = el('div', { class: 'muted', style: 'text-align:center' }), chips = el('div', { class: 'chips' }), extra = el('div');
    const pawsAt = [[22, 80], [40, 86], [60, 86], [78, 80]];
    const setTool = t => { tool = t; how.textContent = GROOM.tools[t].how + (done.has(t) ? ' ✓' : ''); extra.innerHTML = ''; box.querySelectorAll('.paw').forEach(n => n.remove());
      chips.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.t === t));
      bar.firstChild.style.width = (t === 'claws' ? paws.size / GROOM.tools.claws.taps : t === 'style' ? (done.has('style') ? 1 : 0) : Math.min(1, prog[t] / GROOM.tools[t].dist)) * 100 + '%';
      if (t === 'claws') pawsAt.forEach(([px, py], i) => { const pw = el('div', { class: 'paw' + (paws.has(i) ? ' done' : ''), style: `left:${px}%;top:${py}%;transform:translate(-50%,-50%)` });
        pw.addEventListener('click', () => { if (paws.has(i)) return; paws.add(i); pw.classList.add('done'); Sound.play('tick');
          if (paws.size >= GROOM.tools.claws.taps){ mark('claws'); } else if (Math.random() < .3){ art.classList.add('grumpy'); setTimeout(() => art.classList.remove('grumpy'), 500); this.toast(Tr(`{name}: «Мр-р… ну ладно, только аккуратно».`, { name: cat.name })); } setTool('claws'); }); box.append(pw); });
      // правки 6: новые украшения покупаются один раз — сначала примерка на коте, потом кнопка «Купить»; купленное надевается на любого кота
      if (t === 'style'){ const ch = el('div', { class: 'chips' }), own = id => typeof AccShop === 'undefined' || AccShop.owned(id);
        for (const [id, a] of Object.entries(GROOM.acc))
          ch.append(el('button', { class: 'chip' + (acc === id ? ' on' : '') + (own(id) ? '' : ' shopc'), text: own(id) ? a.name : `${a.name} · ${a.price} 🪙`, onclick: () => { acc = id; if (own(id)) mark('style'); draw(); setTool('style'); } }));
        extra.append(ch);
        if (acc && !own(acc)){ const a = GROOM.acc[acc]; extra.append(el('div', { class: 'row' }, el('span', { class: 'muted', text: Tr(`Примерка: «{name}». Купишь один раз — и сможешь надеть на любого кота.`, { name: a.name }) }),
          el('button', { class: 'btn small', text: Tr(`Купить за {price} 🪙`, { price: a.price }), onclick: () => { const r = AccShop.buy(acc); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
            Sound.play('coin'); this.updateCoins && this.updateCoins(); this.toast(Tr(`«{name}» теперь твоё — надевай кому хочешь!`, { name: a.name })); mark('style'); draw(); setTool('style'); } }))); } } };
    const mark = t => { if (done.has(t)) return; done.add(t); Sound.play('chime'); draw(); fin.classList.toggle('off', done.size < GROOM.need);
      chips.querySelectorAll('.chip').forEach(c => { if (done.has(c.dataset.t)) c.textContent = GROOM.tools[c.dataset.t].icon + ' ' + GROOM.tools[c.dataset.t].name + ' ✓'; }); };
    for (const [id, t] of Object.entries(GROOM.tools)){ const b = el('button', { class: 'chip', text: t.icon + ' ' + t.name, onclick: () => setTool(id) }); b.dataset.t = id; chips.append(b); }
    let last = null;
    box.addEventListener('pointerdown', e => { last = [e.clientX, e.clientY]; });
    box.addEventListener('pointerup', () => { last = null; });
    box.addEventListener('pointermove', e => { if (!last || (tool !== 'wash' && tool !== 'comb') || done.has(tool)) return;
      const d = Math.hypot(e.clientX - last[0], e.clientY - last[1]); last = [e.clientX, e.clientY]; prog[tool] += d;
      const R = box.getBoundingClientRect(), fx = el('div', { class: tool === 'wash' ? 'bub' : 'tuft' });
      if (Math.random() < .25){ const sz = 6 + Math.random() * 12; fx.style.cssText = `left:${e.clientX - R.left}px;top:${e.clientY - R.top}px;width:${sz}px;height:${sz}px` +
          (tool === 'comb' ? `;background:${(COATS[v.pheno.color] ? hsl(COATS[v.pheno.color].h, COATS[v.pheno.color].s, COATS[v.pheno.color].l) : '#ccc')};--dx:${(Math.random() * 40 - 20) | 0}px` : ''); box.append(fx); setTimeout(() => fx.remove(), 1400); }
      if (tool === 'wash' && cat.quirk === QUIRK_FX.water && Math.random() < .02){ art.classList.add('grumpy'); setTimeout(() => art.classList.remove('grumpy'), 500); this.toast(Tr(`{name} боится воды и терпит изо всех сил.`, { name: cat.name })); }
      Sound.catPurr(cat, 1.2, .5); // мурчит, пока моют или расчёсывают; затихает, когда рука остановилась
      bar.firstChild.style.width = Math.min(1, prog[tool] / GROOM.tools[tool].dist) * 100 + '%';
      if (prog[tool] >= GROOM.tools[tool].dist) mark(tool); });
    const fin = el('button', { class: 'btn off', text: Tr('Готово'), onclick: () => { const r = Groom.finish(cat, [...done], done.has('style') ? acc : null);
      if (r.error){ Sound.play('soft'); return this.toast(r.error); } sh.close(); Sound.catPurr(cat, 2, .9); FX.burst(innerWidth / 2, innerHeight / 3, 16);
      this.toast(Tr(`{name} сияет! {a} — +{b}% монет за заказы с ним.`, { name: cat.name, a: nw(GROOM.hours, 'час', 'часа', 'часов'), b: Math.round(GROOM.bonus * 100) })); this.openCat(cat.id, { quiet: true }); this.refresh(); } });
    sh = this.sheet(el('div', { class: 'title', text: Tr(`Уход: {name}`, { name: cat.name }) }), el('div', { class: 'sub', text: Tr(`Сделай хотя бы {need} процедуры. Это по желанию: неухоженные коты ничего не теряют.`, { need: GROOM.need }) }),
      chips, box, bar, how, extra, el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Позже'), onclick: () => sh.close() }), fin));
    setTool('wash');
  },
});
