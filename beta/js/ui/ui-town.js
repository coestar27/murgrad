/* Экран «Город»: карта, горожане, сценки, здания, салон. Пункт 19: вынесено из ui.js без изменений поведения. Тексты игрока — только через textContent. */
Object.assign(UI, {
  /** Выбор одного кота или пары (для парных уровней) и запуск головоломки. */
  choosePuzzleCats(levelId, ctx = {}, extra = []){
    const L = LEVELS[levelId], list = [...new Set([...Cats.adults(), ...extra])];
    if (!L.pair) return this.pickCat('Кто пойдёт?', list, id => this.startPuzzle(levelId, [id], ctx));
    if (list.length < 2) return this.toast('Нужны двое взрослых котов.');
    this.pickCat('Первый кот (старт снизу)', list, a => setTimeout(() => this.pickCat('Второй кот (старт у второго входа)', list.filter(c => c.id !== a), b => { const A = Cats.get(a), B = Cats.get(b);
      if (Rel.kind(A, B) === 'rivals'){ Sound.play('soft'); return this.toast(`${A.name} и ${B.name} в ссоре и не хотят работать вместе. Помири их в карточке кота.`); }
      this.startPuzzle(levelId, [a, b], ctx); }), 60));
  },
  renderTown(){
    const s = $('#scr-town'), kids = [el('h2', { text: 'Город' })], done = S.flags.tutorial >= TUTORIAL.done;
    if (Strays.refresh()) this.toast('В город пришли новые бродячие коты!');
    const got = Town.collect(); if (got) setTimeout(() => this.toast(`Коты-работники заработали +${got}`), 350);
    // в праздник вместо дождя идёт снег — и подпись, и звук дождя это учитывают
    const phase = Town.phase(), ny = Holiday.look(), rain = Town.raining() && !ny, nW = Town.workers().length;
    kids.push(el('span', { class: 'chip daychip', text: `${TIME_NAMES[phase]}${ny ? ' · снежок' : rain ? ' · дождик' : ''} · работников: ${nW}${nW ? ` · +${Town.rate()} в час` : ''}` }),
      this.townMapCached(phase, rain && done),
      (() => { const signs = Social.custom().signs; if (!signs.length) return null;
        const h = Math.floor(Date.now() / 36e5), r = mulberry32(h ^ 0x5161)(); // табличка висит не всегда и меняется раз в час
        return r < CONFIG.social.signChance ? el('div', { class: 'tsign', text: 'Табличка: ' + signs[h % signs.length] }) : null; })(),
      el('p', { class: 'muted', text: `Карту можно двигать пальцем. Нажми на кота, здание, голубей, фонтан или лодку. Закрытые здания открываются за монеты и заказы. Коты-работники копят монеты, даже пока тебя нет (до ${CONFIG.town.maxHours} часов).` }));
    if (done){
      const sg = el('div', { class: 'grid' });
      for (const c of S.strays.list){ const v = playerView(c), card = el('div', { class: 'card' }, this.catArt(c), el('div', { class: 'nm', text: c.name }),
          Strays.isRare(c) ? el('div', { class: 'rar rare', text: 'Редкий гость' }) : null,
          el('div', { class: 'badge', text: v.actions.map(a => ACTIONS[a].name).join(', ') || 'без особых черт' }),
          el('button', { class: 'btn small', text: 'Приютить', onclick: () => { const k = Strays.adopt(c.id); if (!k) return;
            if (k.error){ Sound.play('soft'); return this.toast('Дома нет свободного спального места. Купи лежанку, открой комнату или пересели кого-нибудь в Мурград.'); }
            Sound.catMeow(k); const [x, y] = Juice.center(card); FX.hearts(x, y, 6);
            this.toast(`${k.name} теперь живёт в питомнике!`);
            this.renderTown(); } }));
        card.firstChild.addEventListener('click', () => this.petCat(c, card.firstChild)); sg.append(card); }
      kids.push(el('h2', { id: 'strays', text: 'Бродячие коты' }), el('p', { class: 'muted', text: `Свежая кровь для питомника: у бродяг бывают гены, которых нет у твоих котов. Новая компания придёт через ${Strays.hoursLeft()} ч. С каждой ${CONFIG.strays.rareEvery}-й компанией приходит редкий гость с мутацией.` }),
        el('p', { class: 'muted', text: `Свободных спальных мест дома: ${Places.free()} из ${Places.total()}.` }),
        S.strays.list.length ? sg : el('p', { class: 'muted', text: 'Все бродяги нашли дом. Скоро придут новые.' }));
    }
    if (this.w3Town) kids.push(...this.w3Town()); // этап 3: выставки, экспедиции, тайна старого Мурграда
    const lv = Object.keys(S.puzzles).filter(id => LEVELS[id] && !LEVELS[id].rule && !LEVELS[id].team); // командные задачи — на доске (пункт 21)
    if (lv.length){ kids.push(el('h2', { text: 'Здания' }));
      for (const [b, name] of Object.entries(BUILDINGS)){ const mine = lv.filter(id => LEVELS[id].building === b); if (!mine.length) continue;
        const box = el('div', { class: 'box' }, el('h3', { text: name }), el('div', { class: 'muted', text: 'Головоломки можно перепройти ради звёзд.' }));
        for (const id of mine) box.append(el('div', { class: 'lvrow' }, el('span', { text: `${LEVELS[id].name} ${'★'.repeat(S.puzzles[id].stars)}${'☆'.repeat(3 - S.puzzles[id].stars)}` }),
          el('button', { class: 'btn small alt', text: 'Сыграть', onclick: () => this.choosePuzzleCats(id, {}) })));
        kids.push(box); } }
    const live = Cats.list().filter(c => c.home === 'town');
    if (live.length){ const grid = el('div', { class: 'grid' }); live.forEach(c => grid.append(el('button', { class: 'card', onclick: () => this.openCat(c.id) }, this.catArt(c), el('div', { class: 'nm', text: c.name }), el('div', { class: 'badge', text: c.job ? 'работает: ' + BUILDINGS[c.job] : 'гуляет по городу' }))));
      kids.push(el('h2', { text: 'Живут в городе' }), el('p', { class: 'muted', text: 'Их можно звать на свидания в «Разведение» и на заказы, а в карточке кота — позвать домой.' }), grid); }
    s.replaceChildren(...kids.filter(Boolean));
    Ambient.rain(rain && done);
  },
  /** Правки 3.3: карта та же (фаза, погода, праздник, сезон, здания, декор, коты, бродяги, заказы, качество графики) — берём уже собранную,
      без перестройки. Что-то поменялось — строим заново (townMap). Значок происшествия обновляет обёртка incidents-ui. */
  townMapCached(phase, rain){
    const L = TOWN_MAP.layers(b => Town.isOpen(b)), done = S.flags.tutorial >= TUTORIAL.done;
    const sig = JSON.stringify([L.key, phase, rain, Season.id(), Holiday.on(), document.body.classList.contains('eco'), DayClock.reduced(), done,
      Cats.list().map(c => c.id + c.home + (c.job || '') + (Cats.isGrown(c) ? 1 : 0)).join(), S.strays.list.map(c => c.id).join(), Orders.visible().map(o => Orders.card(o).building).join()]);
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
    if (typeof IntersectionObserver === 'function'){ const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('off', !e.isIntersecting)), { root: scroll, rootMargin: '120px' });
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
    // волна 2: горожане, у каждого свой маршрут (днём все, ночью двое)
    html += TOWN_EAST.WALK.slice(0, night ? 2 : TOWN_EAST.WALK.length).map((f, i) => box(`<g class="rwalk" data-f="${i}"><g class="flip">${TOWN_EAST.figure(f.kind, 0, 0)}</g></g>`, 0, 0, ' walk')).join('');
    const open = new Set(Orders.visible().map(o => { const b = Orders.card(o).building; return Object.keys(BUILDINGS).find(k => BUILDINGS[k] === b); }));
    // волна 2: «!» и над районами востока, где жители ждут заказ
    const dOpen = new Set(Orders.visible().map(o => Orders.card(o).building).map(n => Object.keys(DISTRICTS).find(k => DISTRICTS[k].name === n)).filter(Boolean));
    const bangAt = b => TOWN_MAP.bang(b) || (TOWN_EAST.bang[b] || null);
    html += [...open, ...dOpen].filter(b => b && bangAt(b)).map(b => { const [x, y] = bangAt(b);
      return box(`<g class="bang" pointer-events="none"><circle cx="0" cy="8" r="10" fill="#F5C04A" stroke="#2B1F35" stroke-width="3"/><path d="M0 3 v6" stroke="#2B1F35" stroke-width="3.5" stroke-linecap="round"/><circle cx="0" cy="13.5" r="2" fill="#2B1F35"/></g>`, x, y, '', [-16, -6, 32, 34]); }).join('');
    const spr = el('div', { class: 'tsprites' }); spr.innerHTML = html; stack.append(spr);
    for (const g of guests){ const node = spr.querySelector(`.walker[data-id="${g.id}"]`); if (!node) continue;
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'text'); t.setAttribute('class', 'owner'); t.setAttribute('y', '12'); t.setAttribute('text-anchor', 'middle');
      t.textContent = g.owner || 'друг'; node.append(t); }
    const keys = Object.keys(TOWN_MAP.nodes), pos = (w, x, y) => { w.box.style.transform = `translate(${(x - 40).toFixed(1)}px,${(y - 64).toFixed(1)}px)`; };
    const W = [...spr.querySelectorAll('.walker, .rwalk')].map(node => { const folk = node.classList.contains('rwalk') ? TOWN_EAST.WALK[+node.dataset.f] : null;
      const at = folk ? folk.route[0] : keys[(Math.random() * keys.length) | 0], [x, y] = TOWN_MAP.nodes[at];
      const w = { node, box: node.ownerSVGElement, flip: node.querySelector('.flip'), dir: 1, at, to: null, x, y, wait: Math.random() * 2500, speed: folk ? 11 + Math.random() * 6 : 16 + Math.random() * 10, folk, route: folk && folk.route, ri: 0, rd: 1 };
      node._w = w; pos(w, x, y); return w; });
    let last = performance.now(), talkT = 4000, sceneT = 45000 + Math.random() * 30000, active = false;
    // правки 3.2/3.3: город скрыт — шаги прохожих снимаются с цикла кадров (он засыпает); повторный вход будит их (wrap._resume)
    const loop = t => { if (!spr.isConnected){ active = false; return false; } const dt = Math.min(100, t - last); last = t;
      if (this.current !== 'town' || !wrap.getClientRects().length){ active = false; return false; }
      // волна 2: горожане здороваются и болтают, раз в несколько минут — сценка там, куда смотрит игрок
      if ((talkT -= dt) <= 0){ talkT = 7000 + Math.random() * 6000; this.townChatter(W, scroll, stack); }
      if ((sceneT -= dt) <= 0) sceneT = this.townScene(null, wrap) ? 150000 + Math.random() * 90000 : 20000;
      for (const w of W){ if (w.node._busy) continue;
        if (w.wait > 0){ w.wait -= dt; continue; }
        if (!w.to && w.route){ const R = w.route; if (R[0] === R[R.length - 1]) w.ri = (w.ri + 1) % (R.length - 1); else { if (w.ri + w.rd < 0 || w.ri + w.rd >= R.length) w.rd = -w.rd; w.ri += w.rd; } w.to = R[w.ri]; }
        if (!w.to){ const nb = TOWN_MAP.edges[w.at]; w.to = nb[(Math.random() * nb.length) | 0]; }
        const [tx, ty] = TOWN_MAP.nodes[w.to], dx = tx - w.x, dy = ty - w.y, d = Math.hypot(dx, dy), step = w.speed * dt / 1000;
        if (Math.abs(dx) > .5 && (dx < 0 ? -1 : 1) !== w.dir){ w.dir = dx < 0 ? -1 : 1; w.flip.setAttribute('transform', `scale(${w.dir} 1)`); } // только при развороте
        if (d <= step){ w.x = tx; w.y = ty; w.at = w.to; w.to = null; if (Math.random() < .45) w.wait = 1500 + Math.random() * 4000; }
        else { w.x += dx / d * step; w.y += dy / d * step; }
        pos(w, w.x, w.y); } };
    const wake = () => { if (W.length && !active){ active = true; last = performance.now(); Anim.add(loop); } }; wake();
    // правки 3.3: повторный вход в город с той же картой — без перестройки: будим прохожих и возвращаем карту на прежнее место
    wrap._resume = () => { wake(); requestAnimationFrame(() => { const p = this.townPos; if (p){ scroll.scrollLeft = p[0]; scroll.scrollTop = p[1]; } }); };
    // панорама: палец двигает карту сам (прокрутка), мышью — перетаскиванием
    // правки 1.2: обработчики на window — с signal одного рендера города; новый рендер снимает старые (как наблюдатель _tio)
    if (this._tac) this._tac.abort(); const ac = this._tac = new AbortController(), sig = { signal: ac.signal };
    let drag = null, moved = false;
    scroll.addEventListener('pointerdown', e => { moved = false; if (e.pointerType !== 'mouse') return; drag = { x: e.clientX, y: e.clientY, l: scroll.scrollLeft, t: scroll.scrollTop }; });
    addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      scroll.scrollLeft = drag.l - dx; scroll.scrollTop = drag.t - dy; }, sig);
    addEventListener('pointerup', () => { drag = null; }, sig);
    requestAnimationFrame(() => { const pos = this.townPos; if (pos){ scroll.scrollLeft = pos[0]; scroll.scrollTop = pos[1]; } else { scroll.scrollLeft = 360 - scroll.clientWidth / 2; scroll.scrollTop = 300 - scroll.clientHeight / 2; } });
    scroll.addEventListener('scroll', () => { this.townPos = [scroll.scrollLeft, scroll.scrollTop]; }, { passive: true });
    wrap.addEventListener('click', e => { if (moved){ moved = false; return; }
      const rw = e.target.closest('.rwalk'); if (rw && rw._w){ const w = rw._w; w.wait = 2800; Sound.play('blip'); this.townBubble(stack, City.say({ b: w.folk.d }), [w.x, w.y - 34]); return; }
      const sc = e.target.closest('.scene'); if (sc) return this.sceneTap(sc);
      const sp = e.target.closest('.sprite'); if (sp){ const cat = Cats.get(sp.dataset.id) || S.strays.list.find(c => c.id === sp.dataset.id); if (cat) this.petSprite(sp, cat); return; }
      const pj = e.target.closest('.proj'); if (pj && this.openProject){ Sound.play('blip'); return this.openProject(pj.dataset.p); } // правки 6: стройка на карте открывает проект
      const ob = e.target.closest('.tobj'); if (ob) return this.townPoke(ob);
      const b = e.target.closest('.bld'); if (b) this.openBuilding(b.dataset.b); });
    return wrap;
  },
  /** Отклик мелочей на карте: голуби взлетают, фонтан брызжет, фонарь мигает, флюгер крутится, лодка гудит, маяк светит. */
  townPoke(ob){ const o = ob.dataset.o; if (ob._busy) return; ob._busy = true; const done = ms => setTimeout(() => { ob.classList.remove('go'); ob._busy = false; }, ms);
    ob.classList.add('go');
    if (o === 'pigeon'){ Sound.play('whoosh'); this.toast(['Голуби взлетели и обиженно воркуют с крыши.', 'Голубь сделал круг и вернулся: тут крошки.', 'Курлык! Голуби считают эту площадь своей.'][(Math.random() * 3) | 0]); return done(2600); }
    if (o === 'xtree'){ const g = Holiday.claimGift(); Sound.play(g ? 'fanfare' : 'chime');
      this.toast(g ? g.text : ['Ёлка звенит игрушками. Подарок будет завтра!', 'Котик на верхушке? Нет, это звезда. Пока.', 'Огоньки мигают в такт мурчанию.'][(Math.random() * 3) | 0]);
      if (g){ (ob.closest('.townmap') || ob).querySelectorAll('.ngift').forEach(n => n.remove()); if (Dev.on()) this.devBar(); } return done(1200); }
    if (o === 'fountain'){ Sound.play('splash'); this.toast('Плюх! Фонтан брызнул. Коты на всякий случай отошли подальше.'); return done(1400); }
    if (o === 'lamp'){ Sound.play('tick'); ob.classList.toggle('lit'); return done(600); }
    if (o === 'vane'){ Sound.play('whoosh'); this.toast('Флюгер закрутился. Ветер, кажется, дует отовсюду сразу.'); return done(1600); }
    if (o === 'boat'){ Sound.play('horn'); this.toast('Ту-ту! Лодка покачивается на волнах. Альбатрос-капитан машет крылом.'); return done(1800); }
    if (o === 'lighthouse'){ Sound.play('chime'); this.toast('Маяк мигнул. Ночью он светит всем котам, которые возвращаются домой.'); return done(1600); }
    // волна 2: новые районы
    if (o === 'res'){ const R = RESIDENTS[+ob.dataset.r]; if (R){ Sound.play('blip'); this.townBubble(ob, City.say(R)); } return done(700); }
    if (o === 'fairshop'){ Sound.play('chime'); done(600); return this.openFair(); }
    if (o === 'carousel'){ Sound.play('chime'); this.toast(['Карусель закрутилась! Лошадки скачут, коты держатся за гривы.', 'Белка Юла: «Круг — за улыбку!» Улыбка принята.', 'Музыка играет, флажки трепещут. Голова кружится — значит, весело.'][(Math.random() * 3) | 0]); return done(600); }
    if (o === 'tower'){ Sound.play('tick'); done(600); if (this.openTower) return this.openTower(); this.toast(TOWER.text); return; }
    if (o === 'stones'){ Sound.play('soft'); this.toast('Старые камни покрыты мхом. Если прислушаться, кажется, что они мурчат.'); return done(600); }
    if (o === 'scope'){ Sound.play('blip'); this.toast(['В подзорную трубу виден весь Мурград: крыши, флюгеры и фонтан на площади.', 'Отсюда видно маяк и лодки. А ещё кота, который спит на крыше пекарни.'][(Math.random() * 2) | 0]); return done(600); }
    if (o === 'pondfish'){ done(400); return this.openFishing('park'); }
    if (o === 'capefish'){ done(400); return this.openFishing('cape'); }
    if (o === 'laundry'){ Sound.play('whoosh'); this.toast('Бельё полощется на ветру. Гусыня Гагуша пересчитывает носки — опять одного не хватает.'); return done(1200); }
    if (o === 'vane2'){ Sound.play('whoosh'); this.toast('Флюгер повернулся. Бобр Грызь говорит, что он показывает на пирожки.'); return done(800); }
    if (o === 'gull'){ Sound.play('whoosh'); this.toast(['Чайка возмущённо крикнула и отвернулась.', 'Чайка разглядывает твой бутерброд. Бутерброда нет — она не верит.'][(Math.random() * 2) | 0]); return done(700); }
    if (o === 'boatrent'){ Sound.play('horn'); done(600); if (this.openTrips) return this.openTrips(); this.toast('Лодочный сарай. Лодки чистые, вёсла сухие — коты предпочитают смотреть на воду с берега.'); return; } // этап 3: отсюда уходят экспедиции
    done(800); },
  /** Атмосфера карты (волна 2). Тени облаков плывут и сдвигаются медленнее карты (параллакс), листья осенью, пыльца и лепестки весной и летом.
      Частиц не больше 14 (в «Экономно» 6, при «уменьшить движение» — нет). Слой сверху карты, нажатия пропускает. */
  townAir(wrap, scroll, rain){ const eco = document.body.classList.contains('eco'), still = DayClock.reduced(), m = new Date().getMonth();
    const sky = el('div', { class: 'tsky' }), inner = el('div', { class: 'tsky-in' });
    // правки 3.1: две тени облаков (было 5) — бюджет анимаций города
    inner.innerHTML = [[60, 80, 1, 0], [980, 120, 1.2, -30]].map(([x, y, k, d]) =>
      `<svg class="cl" style="left:${x}px;top:${y}px;animation-delay:${d}s" width="${Math.round(220 * k)}" height="${Math.round(110 * k)}" viewBox="0 0 220 110" xmlns="http://www.w3.org/2000/svg"><g fill="#2B1F35"><ellipse cx="70" cy="62" rx="62" ry="34"/><ellipse cx="128" cy="48" rx="56" ry="38"/><ellipse cx="170" cy="70" rx="44" ry="26"/></g></svg>`).join('');
    sky.append(inner); wrap.append(sky);
    if (!still){ let q = 0; scroll.addEventListener('scroll', () => { if (q) return; q = requestAnimationFrame(() => { q = 0; inner.style.transform = `translate3d(${(-scroll.scrollLeft * .35).toFixed(0)}px,${(-scroll.scrollTop * .35).toFixed(0)}px,0)`; }); }, { passive: true }); }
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
  /** Горожане в поле зрения здороваются: двое рядом — короткий разговор, рядом кот — «кис-кис», иначе фраза своего района. */
  townChatter(W, scroll, stack){ const L = scroll.scrollLeft, T = scroll.scrollTop, seen = w => w.x > L + 30 && w.x < L + scroll.clientWidth - 30 && w.y > T + 50 && w.y < T + scroll.clientHeight - 10;
    const folk = W.filter(w => w.folk && seen(w) && w.wait <= 0); if (!folk.length) return null;
    for (const a of folk) for (const b of W) if (b !== a && seen(b) && Math.hypot(a.x - b.x, a.y - b.y) < 70){
      if (b.folk){ const [p, q] = CITY_TALK.chat[(Math.random() * CITY_TALK.chat.length) | 0]; a.wait = b.wait = 5600; this.townBubble(stack, p, [a.x, a.y - 34]); setTimeout(() => this.townBubble(stack, q, [b.x, b.y - 34]), 2000); return 'chat'; }
      a.wait = 2800; this.townBubble(stack, CITY_TALK.cat[(Math.random() * CITY_TALK.cat.length) | 0], [a.x, a.y - 34]); return 'cat'; }
    const a = folk[(Math.random() * folk.length) | 0]; a.wait = 2800; this.townBubble(stack, City.say({ b: a.folk.d }), [a.x, a.y - 34]); return 'hi'; },
  /** Сценка (волна 2): появляется там, куда смотрит игрок, живёт 30 секунд. id — для тестов (без него выбирается видимая). */
  townScene(id, wrap = document.querySelector('.townmap')){ const spr = wrap && wrap.querySelector('.tsprites'), scroll = wrap && wrap.querySelector('.tscroll'); if (!spr || spr.querySelector('.scene')) return null;
    if (!id){ const L = scroll.scrollLeft, T = scroll.scrollTop, vis = Object.keys(TOWN_EAST.SCENES).filter(k => { const [x, y] = TOWN_EAST.SCENES[k].at;
        return x > L + 50 && x < L + scroll.clientWidth - 50 && y > T + 70 && y < T + scroll.clientHeight - 20; }); if (!vis.length) return null; id = vis[(Math.random() * vis.length) | 0]; }
    const S0 = TOWN_EAST.SCENES[id]; if (!S0) return null; const [x, y] = S0.at, tmp = document.createElement('div');
    tmp.innerHTML = `<svg class="tspr scene" data-s="${id}" viewBox="-60 -64 120 84" width="120" height="84" xmlns="http://www.w3.org/2000/svg" style="transform:translate(${x - 60}px,${y - 64}px)">${TOWN_EAST.sceneArt(id)}` +
      `<g class="scstar"><circle cx="44" cy="-52" r="8" fill="#F5C04A" stroke="${THEME.outline}" stroke-width="2"/><path d="M44 -57 l1.5 3.5 l3.5 .5 l-2.5 2.5 l.6 3.5 l-3.1 -1.7 l-3.1 1.7 l.6 -3.5 l-2.5 -2.5 l3.5 -.5 z" fill="#FFFFFF"/></g></svg>`;
    const node = tmp.firstElementChild; spr.append(node); node._t = setTimeout(() => node.remove(), 30000); return node; },
  /** Нажатие на сценку: маленькая награда (не больше 5 в сутки) или просто улыбка. */
  sceneTap(node){ if (node._busy) return null; node._busy = true; clearTimeout(node._t); const S0 = TOWN_EAST.SCENES[node.dataset.s] || { text: '' }, r = City.sceneReward();
    const tail = r.coins ? ` +${r.coins} ${r.coins === 1 ? 'монета' : 'монеты'}.` : r.treat ? ' Тебе досталось угощение!' : ' 😊';
    Sound.play(r.smile ? 'soft' : 'coin'); this.toast(S0.text + tail); node.classList.add('bye'); setTimeout(() => node.remove(), 500); return r; },
  /** Ярмарка: сменный товар на сегодня (угощение и два предмета декора со скидкой). Меняется раз в сутки. */
  openFair(){ let sh; const box = el('div', { class: 'shop' });
    const draw = () => { box.replaceChildren(); for (const it of City.fairStock()){ const name = it.kind === 'treat' ? ITEMS.treat.name : DECOR[it.id].name;
        const art = el('div'); if (it.kind === 'decor') art.innerHTML = `<svg viewBox="-4 -20 68 72" xmlns="http://www.w3.org/2000/svg">${DECOR_ART[it.id].back}${DECOR_ART[it.id].front}</svg>`; else { art.textContent = ITEMS.treat.icon; art.style.cssText = 'font-size:44px;text-align:center'; }
        box.append(el('div', { class: 'it' }, art, el('div', { class: 'nm', text: name }),
          el('div', { class: 'd', text: it.kind === 'treat' ? ITEMS.treat.desc : `Обычная цена ${DECOR[it.id].price} — на ярмарке дешевле.` }),
          el('button', { class: 'btn small' + (it.sold ? ' alt' : ''), text: it.sold ? 'Куплено сегодня' : `Купить · ${it.price}`, disabled: it.sold, onclick: () => { const r = City.buyFair(it.k);
            if (r.error){ Sound.play('soft'); return this.toast(r.error); } Sound.play('coin'); this.toast(`Куплено: ${name}.${it.kind === 'decor' ? ' Лежит в кладовке.' : ''}`); draw(); } }))); } };
    draw(); sh = this.sheet(el('div', { class: 'title', text: 'Ярмарка: сменный товар' }), el('div', { class: 'sub', text: 'Хомяк Пончик привозит новое каждый день. Каждую вещь можно купить один раз за день — без спешки, завтра будет другое.' }), box,
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Закрыть', onclick: () => sh.close() }))); return sh; },
  /** Здание: интерьер с предметами, хозяином и работниками; рабочие места, заказы, головоломки; закрытое — как открыть. */
  openBuilding(b){
    if (b === 'home') return this.show('home');
    if (Town.isOpen(b)) Guide.visit(b); // путеводитель: первое посещение открывает статью о здании
    if (b === 'casino' && Town.isOpen(b) && this.openCasino) return this.openCasino();
    const name = b === 'houses' ? 'Дома жителей' : BUILDINGS[b], info = BUILDING_INFO[b] || {}, own = OWNERS[b], I = INTERIORS[b]; let sh;
    if (BUILDING_SLOTS[b] && !Town.isOpen(b)){ const L = Town.lockOf(b);
      sh = this.sheet(el('div', { class: 'title', text: name + ' · закрыто' }),
        el('div', { class: 'sub', text: own ? `${own.name} ждёт, когда здание откроется. Тут появятся ${BUILDING_SLOTS[b]} рабочих места для котов.` : '' }),
        el('div', { class: 'box' }, el('p', { text: `Чтобы открыть: ${[L.orders ? `выполнить заказов: ${L.orders}${L.left ? ` (осталось ${L.left})` : ' ✓'}` : '', L.coins ? `${L.coins} монет` : ''].filter(Boolean).join(' и ')}.` }),
          L.coins ? el('button', { class: 'btn' + (L.left || S.coins < L.coins ? ' off' : ''), text: `Открыть за ${L.coins}`, onclick: () => { const r = Town.unlock(b);
            if (r.error){ Sound.play('soft'); return this.toast(r.error); } Sound.play('fanfare'); FX.burst(innerWidth / 2, innerHeight / 3, 22); sh.close();
            this.toast(`${name} открыт! +${BUILDING_SLOTS[b]} рабочих места в городе.`); this.renderTown(); } }) : el('p', { class: 'muted', text: 'Откроется само, когда наберётся нужное число заказов.' })),
        el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Закрыть', onclick: () => sh.close() })));
      return; }
    const workers = Town.workers().filter(c => c.job === b), slots = BUILDING_SLOTS[b] || 0;
    const scene = el('div', { class: 'intrwrap' }); scene.innerHTML = I ? interiorSvg(b, workers) : '';
    scene.addEventListener('click', e => { const sp = e.target.closest('.sprite'); if (sp){ const cat = Cats.get(sp.dataset.id); if (cat) this.petSprite(sp, cat); return; }
      const ob = e.target.closest('.iobj'); if (!ob || ob._busy) return; ob._busy = true; ob.classList.add('go'); setTimeout(() => { ob.classList.remove('go'); ob._busy = false; }, 1300);
      if (ob.dataset.k === 'owner'){ Sound.play('blip'); return this.toast(`${own.name}: «${own.hi[(Math.random() * own.hi.length) | 0]}»`); }
      const o = I.objs.find(x => x.k === ob.dataset.k); if (!o) return;
      if (o.sfx === 'purr') Sound.purr(1.2, .7); else Sound.play(o.sfx);
      if (b === 'post' && o.k === 'bag' && Math.random() < .5) return this.toast('Из сумки выпала открытка: «' + POSTCARDS[(Math.random() * POSTCARDS.length) | 0].replace('{name}', 'Твой кот') + '»');
      this.toast(o.say[(Math.random() * o.say.length) | 0]); });
    const orders = Orders.visible().map(o => Orders.card(o)).filter(o => o.building === name);
    const lv = Object.keys(S.puzzles).filter(id => LEVELS[id] && !LEVELS[id].rule && LEVELS[id].building === b);
    sh = this.sheet(el('div', { class: 'title', text: name }),
      own ? el('div', { class: 'sub', text: `${own.story} Нажимай на предметы — тут много интересного.` }) : null, scene,
      slots ? el('div', { class: 'muted', style: 'margin:6px 0', text: `Рабочих мест: ${workers.length} из ${slots}${workers.length ? ` · +${workers.length * CONFIG.town.coinsPerHour} монет в час` : ''}. ` +
        (workers.length < slots ? 'Переселить кота на работу можно в его карточке или выполнив заказ-головоломку.' : 'Все места заняты.') }) : null,
      I && I.note ? el('div', { class: 'coach' }, el('div', { text: I.note })) : null,
      b === 'port' || b === 'park' ? el('button', { class: 'btn', text: b === 'port' ? '🎣 Рыбалка на причале' : '🎣 Рыбалка у пруда', onclick: () => { sh.close(); this.openFishing(b); } }) : null,
      b === 'cafe' ? el('button', { class: 'btn', text: '💎 Кошачьи сокровища (три в ряд)', onclick: () => { sh.close(); this.openMatch(); } }) : null,
      b === 'fish' || b === 'market' ? el('button', { class: 'btn alt', text: `🐟 Продать рыбу (${Fishing.count()})`, onclick: () => { sh.close(); this.openFishShop(); } }) : null,
      b === 'salon' ? el('button', { class: 'btn', text: 'Устроить уход коту', onclick: () => this.pickCat('Кому устроить уход?', Cats.list().filter(c => (c.home === 'house' || c.home === 'town') && Cats.isGrown(c)), id => { sh.close(); this.openGroom(Cats.get(id)); }) }) : null,
      orders.length ? el('div', { class: 'box' }, el('h3', { text: 'Открытые заказы' }), ...orders.map(o => el('div', { class: 'muted', style: 'margin:4px 0', text: `${o.from}: ${Tutorial.fill(o.text)}` })),
        el('button', { class: 'btn small', text: 'К заказам', onclick: () => { sh.close(); this.show('home'); } })) : null,
      lv.length ? el('div', { class: 'box' }, el('h3', { text: 'Головоломки' }), ...lv.map(id => el('div', { class: 'lvrow' }, el('span', { text: `${LEVELS[id].name} ${'★'.repeat(S.puzzles[id].stars)}${'☆'.repeat(3 - S.puzzles[id].stars)}` }),
        el('button', { class: 'btn small alt', text: 'Сыграть', onclick: () => { sh.close(); this.choosePuzzleCats(id, {}); } })))) : null,
      el('div', { class: 'row' }, el('button', { class: 'btn', text: 'Закрыть', onclick: () => sh.close() })));
  },
  /** Уход (дополнение 1): губка, расчёска, когти, украшение. По желанию, без наказаний. Нужно 2 процедуры — кот блестит 6 часов, +20% монет за заказ. */
  openGroom(cat){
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
          if (paws.size >= GROOM.tools.claws.taps){ mark('claws'); } else if (Math.random() < .3){ art.classList.add('grumpy'); setTimeout(() => art.classList.remove('grumpy'), 500); this.toast(`${cat.name}: «Мр-р… ну ладно, только аккуратно».`); } setTool('claws'); }); box.append(pw); });
      // правки 6: новые украшения покупаются один раз — сначала примерка на коте, потом кнопка «Купить»; купленное надевается на любого кота
      if (t === 'style'){ const ch = el('div', { class: 'chips' }), own = id => typeof AccShop === 'undefined' || AccShop.owned(id);
        for (const [id, a] of Object.entries(GROOM.acc))
          ch.append(el('button', { class: 'chip' + (acc === id ? ' on' : '') + (own(id) ? '' : ' shopc'), text: own(id) ? a.name : `${a.name} · ${a.price} 🪙`, onclick: () => { acc = id; if (own(id)) mark('style'); draw(); setTool('style'); } }));
        extra.append(ch);
        if (acc && !own(acc)){ const a = GROOM.acc[acc]; extra.append(el('div', { class: 'row' }, el('span', { class: 'muted', text: `Примерка: «${a.name}». Купишь один раз — и сможешь надеть на любого кота.` }),
          el('button', { class: 'btn small', text: `Купить за ${a.price} 🪙`, onclick: () => { const r = AccShop.buy(acc); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
            Sound.play('coin'); this.updateCoins && this.updateCoins(); this.toast(`«${a.name}» теперь твоё — надевай кому хочешь!`); mark('style'); draw(); setTool('style'); } }))); } } };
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
      if (tool === 'wash' && cat.quirk === QUIRK_FX.water && Math.random() < .02){ art.classList.add('grumpy'); setTimeout(() => art.classList.remove('grumpy'), 500); this.toast(`${cat.name} боится воды и терпит изо всех сил.`); }
      Sound.catPurr(cat, 1.2, .5); // мурчит, пока моют или расчёсывают; затихает, когда рука остановилась
      bar.firstChild.style.width = Math.min(1, prog[tool] / GROOM.tools[tool].dist) * 100 + '%';
      if (prog[tool] >= GROOM.tools[tool].dist) mark(tool); });
    const fin = el('button', { class: 'btn off', text: 'Готово', onclick: () => { const r = Groom.finish(cat, [...done], done.has('style') ? acc : null);
      if (r.error){ Sound.play('soft'); return this.toast(r.error); } sh.close(); Sound.catPurr(cat, 2, .9); FX.burst(innerWidth / 2, innerHeight / 3, 16);
      this.toast(`${cat.name} сияет! ${GROOM.hours} часов — +${Math.round(GROOM.bonus * 100)}% монет за заказы с ним.`); this.openCat(cat.id, { quiet: true }); this.refresh(); } });
    sh = this.sheet(el('div', { class: 'title', text: `Уход: ${cat.name}` }), el('div', { class: 'sub', text: `Сделай хотя бы ${GROOM.need} процедуры. Это по желанию: неухоженные коты ничего не теряют.` }),
      chips, box, bar, how, extra, el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Позже', onclick: () => sh.close() }), fin));
    setTool('wash');
  },
});
