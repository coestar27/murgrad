/* Экраны «Приключений»: выставки, экспедиции, башня. Пункт 19: вынесено из ui/wave3-ui.js без изменений поведения. */
/* Этап 3 (ночь 16.12): экраны волны 3 — выставки, экспедиции, сюжет, старая башня и музей. Текст игрока и друзей — только textContent. */
const W3Art = {
  /** Экспонат музея на подставке: форма по типу находки, всё кодом (SVG), общий контур. */
  shapes:{ acorn:'#C98A4B', owlfeather:'#E8D3A8', mushroom:'#9FE8C8', shell:'#F2A3B5', bottle:'#8FC9E8', lily:'#E6ECF8', crystal:'#B48CFF', bell:'#F5C04A', fossil:'#B9AC98',
    coin:'#F5C04A', lamp:'#E8A04A', mosaic:'#5BB8B0', map:'#E8D3A8', moonstone:'#D7DDF2', gear:'#D9A84A', diary:'#9C5A3A', key:'#F5C04A' },
  item(id, got = true){ const O = THEME.outline, c = got ? (this.shapes[id] || '#C9B8F0') : '#D8D2E0', st = `fill="${c}" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"`, hl = got ? `<path d="M30 22 q4 -4 9 -3" stroke="#fff" stroke-width="2.4" fill="none" opacity=".7" stroke-linecap="round"/>` : '';
    const body = { acorn:`<ellipse cx="40" cy="36" rx="11" ry="13" ${st}/><path d="M27 28 q13 -12 26 0 z" fill="#8A5A2E" stroke="${O}" stroke-width="2.4"/>`,
      owlfeather:`<path d="M40 14 Q54 30 42 52 Q30 34 40 14 Z" ${st}/><path d="M40 18 V52" stroke="${O}" stroke-width="1.6"/>`,
      mushroom:`<path d="M24 34 Q40 12 56 34 Z" ${st}/><rect x="35" y="34" width="10" height="14" rx="3" fill="#FFF8E6" stroke="${O}" stroke-width="2.2"/>`,
      shell:`<path d="M24 46 Q40 10 56 46 Z" ${st}/><path d="M40 46 V24 M32 46 L36 26 M48 46 L44 26" stroke="${O}" stroke-width="1.6"/>`,
      bottle:`<rect x="32" y="22" width="16" height="28" rx="6" ${st}/><rect x="36" y="14" width="8" height="10" rx="2" fill="#C98A4B" stroke="${O}" stroke-width="2"/><path d="M36 32 h8 M36 38 h8" stroke="#fff" stroke-width="2"/>`,
      lily:`<path d="M40 22 L46 36 L58 34 L48 46 H32 L22 34 L34 36 Z" ${st}/>`, crystal:`<path d="M40 12 L52 30 L44 50 H36 L28 30 Z" ${st}/><path d="M40 12 V50" stroke="${O}" stroke-width="1.4" opacity=".5"/>`,
      bell:`<path d="M28 46 Q28 22 40 20 Q52 22 52 46 Z" ${st}/><circle cx="40" cy="48" r="3.5" fill="${O}"/>`, fossil:`<ellipse cx="40" cy="34" rx="16" ry="14" ${st}/><path d="M34 30 h.01 M40 26 h.01 M46 30 h.01 M40 38 a4 3 0 1 0 .01 0" stroke="${O}" stroke-width="3.4" stroke-linecap="round"/>`,
      coin:`<circle cx="40" cy="34" r="14" ${st}/><path d="M40 26 l2 6 h6 l-5 4 2 6 -5 -4 -5 4 2 -6 -5 -4 h6z" fill="#FFF3B0" stroke="${O}" stroke-width="1.2"/>`,
      lamp:`<path d="M26 44 Q40 30 54 44 Z" ${st}/><path d="M54 44 q8 -2 6 -8" fill="none" stroke="${O}" stroke-width="2.4"/><path d="M40 30 q-4 -8 0 -14 q4 6 0 14" fill="#FFE27A" stroke="${O}" stroke-width="1.6"/>`,
      mosaic:`<path d="M24 22 H56 V48 H24 Z" ${st}/><path d="M32 22 V48 M40 22 V48 M48 22 V48 M24 30 H56 M24 39 H56" stroke="${O}" stroke-width="1.2" opacity=".6"/><path d="M34 35 h.01 M46 35 h.01" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`,
      map:`<path d="M24 22 L34 18 L46 22 L56 18 V46 L46 50 L34 46 L24 50 Z" ${st}/><path d="M30 34 q8 -6 16 2 t8 -2" fill="none" stroke="#C9693F" stroke-width="2" stroke-dasharray="3 3"/>`,
      moonstone:`<ellipse cx="40" cy="34" rx="14" ry="16" ${st}/><path d="M44 24 a10 10 0 1 0 0 20 a8 8 0 1 1 0 -20" fill="#FFF3B0"/>`,
      gear:`<circle cx="40" cy="34" r="13" ${st}/><circle cx="40" cy="34" r="5" fill="#FFF8E6" stroke="${O}" stroke-width="2"/><path d="M40 16 v6 M40 46 v6 M22 34 h6 M52 34 h6 M27 21 l4 4 M49 43 l4 4 M53 21 l-4 4 M31 43 l-4 4" stroke="${O}" stroke-width="4" stroke-linecap="round"/>`,
      diary:`<rect x="26" y="18" width="28" height="32" rx="3" ${st}/><path d="M30 18 V50" stroke="${O}" stroke-width="2"/><path d="M36 28 h12 M36 34 h12" stroke="#F5C04A" stroke-width="2"/>`,
      key:`<circle cx="32" cy="34" r="8" ${st}/><path d="M40 34 H58 M52 34 v6 M56 34 v4" stroke="${O}" stroke-width="5" stroke-linecap="round"/><path d="M40 34 H58 M52 34 v6 M56 34 v4" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>` }[id] || `<circle cx="40" cy="34" r="12" ${st}/>`;
    return `<svg viewBox="0 0 80 72" class="exh${got ? '' : ' sil'}" xmlns="http://www.w3.org/2000/svg"><ellipse cx="40" cy="66" rx="24" ry="4" fill="#2B1F35" opacity=".15"/><path d="M22 56 h36 l-4 10 h-28 z" fill="#B9AC98" stroke="${O}" stroke-width="2.2"/><rect x="18" y="52" width="44" height="6" rx="2" fill="#D9CBB0" stroke="${O}" stroke-width="2.2"/>${got ? `<ellipse cx="40" cy="34" rx="24" ry="22" fill="${c}" opacity=".18"/>` : ''}${body}${hl}</svg>`; },
};

Object.assign(UI, {
  /** Раздел «Приключения» на экране города. */
  w3Town(){ const w = W3.st(), th = W3.theme(), act = w.trips.active, ready = act.filter(t => W3.left(t) === 0).length, ch = W3.chapter();
    const row = (icon, title, sub, fn, hot) => el('button', { class: 'w3row' + (hot ? ' hot' : ''), onclick: fn }, el('span', { class: 'w3i', text: icon }), el('span', { class: 'w3t' }, el('b', { text: title }), el('span', { class: 'muted', text: sub })));
    const today = Object.keys(SHOW_CATS).filter(k => !W3.entered(k)).length;
    return [el('h2', { text: 'Приключения' }), el('div', { class: 'w3list' },
      row('🏆', 'Выставка котов', `Тема недели: «${th.name}». ${today ? `Сегодня можно участвовать: ${today} из ${Object.keys(SHOW_CATS).length}` : 'Сегодня уже участвовали — завтра новая выставка'}.`, () => this.openShows(), today > 0),
      row('🧭', 'Экспедиции', act.length ? `${ready ? `Вернулись: ${ready}! ` : ''}В пути: ${act.length - ready}.` : 'Отправь команду котов в лес, на озеро или в горы.', () => this.openTrips(), ready > 0),
      ...(typeof Garden !== 'undefined' && this.openGarden ? this.w5Rows(row) : []),
      typeof Play !== 'undefined' && this.openPlayground ? row('🎲', 'Игровой дворик', `Котопад, Котята 2048, Котики по корзинкам. ${Play.task().done ? 'Задание дня выполнено.' : 'Есть задание дня — по желанию.'}`, () => this.openPlayground()) : null,
      row('🗼', W3.towerOpen() ? 'Музей в старой башне' : 'Тайна старого Мурграда', W3.towerOpen() ? 'Находки, мифические коты и награды.' : `Глава ${w.story.ch + 1} из ${STORY.length}: «${ch.title}».${W3.chapterReady() ? '' : ` Откроется на уровне династии ${W3.chapterLevel()}.`}`, () => this.openTower()))]; },

  /* ---------- Выставки ---------- */
  openShows(){ const th = W3.theme(), w = W3.st(); let sh;
    const cats = el('div', { class: 'w3cats' });
    for (const [k, C] of Object.entries(SHOW_CATS)){ const e = W3.entered(k);
      cats.append(el('div', { class: 'box w3cat' }, el('h3', { text: C.name }), el('div', { class: 'muted', text: C.text }),
        e ? el('p', { style: 'font-weight:800', text: `${e.n}: ${e.p}-е место (${e.s} очков). ${e.p === 1 ? '🏆' : e.p <= 3 ? '🎀' : '🐾'}` })
          : el('button', { class: 'btn', text: 'Выставить кота', onclick: () => this.showPick(k, sh) }))); }
    const code = el('input', { class: 'inp', placeholder: 'Код выставки друга (MGS1-…)', maxlength: '400' });
    const friends = el('div', { class: 'muted' }); const drawF = () => { const F = w.shows.friends.filter(f => f.w === Weekly.week()); friends.textContent = F.length ? 'Друзья на этой неделе: ' + F.map(f => f.name).join(', ') : 'Коды друзей появятся в таблицах как соперники.'; }; drawF();
    const hist = w.shows.hist.slice(0, 8).map(h => el('div', { class: 'muted', text: `${h.d} · ${SHOW_CATS[h.cat].name} · ${h.n} — ${h.p}-е место` }));
    sh = this.sheet(el('div', { class: 'title', text: 'Выставка котов' }),
      el('div', { class: 'box w3theme' }, el('b', { text: `Тема недели: «${th.name}»` }), el('div', { text: th.text }),
        el('div', { class: 'muted', text: `Подходят: ${W3.themeIds(th).map(id => Genetics.phenoInfo(th.key, id).name.toLowerCase()).join(', ')}. Тема меняется в понедельник. Участвовать можно каждый день — по желанию.` })),
      cats,
      el('details', { class: 'odds' }, el('summary', { text: 'Как судят' }),
        el('div', { text: '«Тема недели»: главное — подходит ли кот к теме (+50). Немного добавляют умения, ухоженность и редкость. Подходящий обычный кот часто обыгрывает неподходящего легендарного.' }),
        el('div', { text: '«Обаяние»: умения, характер (каждую неделю жюри любит свой), ухоженность. «Редкий облик»: редкость внешности и немного тема.' }),
        el('div', { text: `Призы: 1-е место — ${BALANCE.w3.shows.prize[0]} монет, 2-е — ${BALANCE.w3.shows.prize[1]}, 3-е — ${BALANCE.w3.shows.prize[2]}, остальным — ${BALANCE.w3.shows.prize[3]}. Мифические коты — вне конкурса (почётные гости).` }),
        el('div', { text: `Побед: ${w.shows.wins}. Говорят, после ${BALANCE.w3.shows.forestWins} побед на выставку заглядывает кто-то из леса…` })),
      el('h3', { text: 'Выставки с друзьями' }), friends,
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Мой код', onclick: () => { const c = W3.showCode(); if (!c) return this.toast('Сначала поучаствуй в выставке на этой неделе.');
        const ta = el('textarea', { class: 'inp', readonly: 'readonly', rows: '3' }); ta.value = c; this.sheet(el('div', { class: 'title', text: 'Код выставки' }), el('p', { class: 'muted', text: 'Отправь другу: у него твои коты появятся соперниками до конца недели. В коде только имя и очки, никаких генов.' }), ta);
        ta.select(); try { navigator.clipboard && navigator.clipboard.writeText(c); } catch (e) {} } })),
      code, el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Добавить друга', onclick: () => { const r = W3.addFriend(code.value); if (r.error) return this.toast(r.error); code.value = ''; drawF(); this.toast(`${r.name} теперь на твоих выставках этой недели!`); } })),
      hist.length ? el('h3', { text: 'История' }) : null, ...hist,
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Закрыть', onclick: () => sh.close() }))); },
  showPick(cat, parent){ const th = W3.theme(), list = Cats.list().filter(c => W3.canEnter(c)).sort((a, b) => (W3.fits(b, th) - W3.fits(a, th)) || a.name.localeCompare(b.name));
    const myth = Cats.list().filter(c => c.myth && c.home !== 'guest');
    if (!list.length) return this.toast(myth.length ? 'Мифические коты — вне конкурса, а других взрослых котов нет дома.' : 'Нет взрослых котов для выставки.');
    const grid = el('div', { class: 'grid' }); let sh;
    for (const c of list) grid.append(el('button', { class: 'card', onclick: () => { sh.close(); this.showResult(W3.enter(c.id, cat), parent); } }, this.catArt(c), el('div', { class: 'nm', text: c.name }),
      el('div', { class: 'badge', text: (cat !== 'charm' && W3.fits(c, th) ? '✓ подходит к теме' : cat === 'charm' && BALANCE.w3.shows.charm[th.id] === c.char ? '✓ жюри любит такой характер' : '—') + (Cats.groomed(c) ? ' · ухожен' : '') })));
    sh = this.sheet(el('div', { class: 'title', text: `Кого выставить: «${SHOW_CATS[cat].name}»?` }), myth.length ? el('p', { class: 'muted', text: 'Мифические коты на выставках — почётные гости, вне конкурса.' }) : null, grid,
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Отмена', onclick: () => sh.close() }))); },
  showResult(r, parent){ if (r.error) return this.toast(r.error); if (parent) parent.close(); let sh;
    const tbl = el('div', { class: 'w3tbl' }, ...r.table.map((x, i) => el('div', { class: 'w3tr' + (x.me ? ' me' : '') + (x.friend ? ' fr' : '') }, el('span', { text: `${i + 1}.` }), el('span', { text: x.name }), el('b', { text: String(x.score) }))));
    if (r.place === 1){ Sound.play('fanfare'); FX.burst(innerWidth / 2, innerHeight / 3, 24); } else Sound.play(r.place <= 3 ? 'chime' : 'pop');
    sh = this.sheet(el('div', { class: 'title', text: r.place === 1 ? 'Победа! 🏆' : r.place <= 3 ? `${r.place}-е место! 🎀` : `${r.place}-е место` }),
      el('p', { class: 'muted', text: `Тема «${r.theme.name}». +${r.coins} монет. ${r.place === 1 ? 'Запись — в летописи.' : 'Завтра — новая выставка и новые соперники.'}` }), tbl,
      el('div', { class: 'row' }, el('button', { class: 'btn', text: 'К выставке', onclick: () => { sh.close(); this.openShows(); } }), el('button', { class: 'btn alt', text: 'Закрыть', onclick: () => sh.close() })));
    this.refresh && this.refresh(); },

  /* ---------- Экспедиции ---------- */
  openTrips(){ const w = W3.st(); let sh, tm = 0;
    const act = el('div'), drawAct = () => { act.replaceChildren(...w.trips.active.map(t => { const L = TRIP_LOCS[t.loc], left = W3.left(t), names = t.cats.map(id => (Cats.get(id) || {}).name || '?').join(', ');
        return el('div', { class: 'box w3trip' + (left ? '' : ' ready') }, el('b', { text: `${L.icon} ${L.name}` }), el('div', { class: 'muted', text: names }),
          left ? el('div', { text: `Вернутся через ${Math.ceil(left / 60e3)} мин.` }) : el('button', { class: 'btn', text: 'Встретить команду', onclick: () => { clearInterval(tm); sh.close(); this.tripEvent(t); } })); }));
      if (!w.trips.active.length) act.append(el('p', { class: 'muted', text: 'Сейчас никто не в пути.' })); };
    drawAct(); tm = setInterval(() => { if (!document.body.contains(act)) return clearInterval(tm); drawAct(); }, 15000);
    const locs = Object.entries(TRIP_LOCS).map(([id, L]) => { const open = W3.locOpen(id);
      return el('div', { class: 'box w3loc' + (open ? '' : ' locked') }, el('b', { text: `${L.icon} ${L.name}` }), el('div', { class: 'muted', text: open ? `${L.text} В пути: ${L.min < 60 ? L.min + ' мин' : L.min / 60 + ' ч'}.` : 'Откроется по ходу «Тайны старого Мурграда».' }),
        el('div', { class: 'muted', text: `Находки для музея: ${Object.keys(L.art).filter(a => w.trips.art[a]).length} из ${Object.keys(L.art).length}` + (id === 'mountains' && !S.dyn.got.storm ? ` · грозовых искр: ${w.trips.sparks} из ${BALANCE.w3.trips.sparks}` : '') }),
        open ? el('button', { class: 'btn small', text: 'Собрать команду', onclick: () => { clearInterval(tm); sh.close(); this.tripTeam(id); } }) : null); });
    const ch = W3.chapter();
    sh = this.sheet(el('div', { class: 'title', text: 'Экспедиции' }), el('div', { class: 'sub', text: 'Команда из 2–3 котов уходит в путь по настоящему времени. Коты всегда возвращаются целыми и довольными — в худшем случае с меньшей добычей и смешной историей.' }),
      ch ? el('div', { class: 'box w3theme' }, el('b', { text: `Тайна: «${ch.title}»` }), el('div', { class: 'muted', text: W3.chapterReady() ? `Нужно: ${ch.item}${ch.loc === 'any' ? ' — в любой экспедиции' : ` — место: ${TRIP_LOCS[ch.loc].name}`}.` : `Следующая глава откроется на уровне династии ${W3.chapterLevel()}. Спешить некуда.` })) : null,
      el('h3', { text: 'В пути' }), act, el('h3', { text: 'Куда отправиться' }), ...locs,
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Закрыть', onclick: () => { clearInterval(tm); sh.close(); } }))); },
  tripTeam(loc){ const L = TRIP_LOCS[loc], pick = new Set(); let sh;
    const list = Cats.list().filter(c => W3.canGo(c)), go = el('button', { class: 'btn', text: 'Отправить', disabled: 'disabled', onclick: () => { const r = W3.start(loc, [...pick]); if (r.error) return this.toast(r.error);
      sh.close(); Sound.play('whoosh'); this.toast(`Команда ушла: ${L.name}. Вернётся через ${L.min} мин.`); this.refresh && this.refresh(); this.openTrips(); } });
    const grid = el('div', { class: 'grid' });
    for (const c of list){ const b = el('button', { class: 'card', onclick: () => { if (pick.has(c.id)) pick.delete(c.id); else if (pick.size < 3) pick.add(c.id); b.classList.toggle('on', pick.has(c.id)); go.disabled = pick.size < 2; go.textContent = `Отправить (${pick.size})`; } },
      this.catArt(c), el('div', { class: 'nm', text: c.name }), el('div', { class: 'badge', text: (playerView(c).actions.map(a => ACTIONS[a].name).join(', ') || 'без особых черт') + ` · ${(CHARACTERS.find(x => x.id === c.char) || {}).name || ''}` }));
      grid.append(b); }
    sh = this.sheet(el('div', { class: 'title', text: `${L.icon} ${L.name}: команда` }), el('p', { class: 'muted', text: 'Выбери 2–3 котов. Разные умения и характеры помогают в пути: ловкие прыгают, тихие крадутся, любопытные находят тайники, водоплавающие плавают.' }),
      list.length >= 2 ? grid : el('p', { class: 'muted', text: 'Нужно хотя бы два свободных взрослых кота.' }), el('div', { class: 'row' }, go, el('button', { class: 'btn alt', text: 'Отмена', onclick: () => sh.close() }))); },
  tripEvent(t){ const E = TRIP_EVENTS[t.loc][t.ev] || TRIP_EVENTS[t.loc][0], L = TRIP_LOCS[t.loc]; let sh;
    const pickOpt = i => { const r = W3.finish(t.id, i); sh.close(); if (r.error) return this.toast(r.error); this.tripResult(r); };
    sh = this.sheet(el('div', { class: 'title', text: `${L.icon} ${L.name}` }), el('p', { class: 'muted', text: `${t.cats.map(id => (Cats.get(id) || {}).name || '?').join(', ')} рассказывают:` }), el('p', { style: 'font-weight:700', text: E.text }),
      el('div', { class: 'col' }, ...E.opts.map((o, i) => el('button', { class: 'btn' + (i ? ' alt' : ''), text: o.t, onclick: () => pickOpt(i) }))),
      el('p', { class: 'muted', text: 'Что бы ни выбрал — коты вернутся домой целыми. Подходящие умения в команде принесут больше находок.' })); },
  tripResult(r){ let sh; Sound.play(r.ok ? 'fanfare' : 'pop'); if (r.ok) FX.burst(innerWidth / 2, innerHeight / 3, 14);
    const lines = [`+${r.coins} монет`, r.art ? `Находка для музея: «${r.art}»` : '', r.card ? `${r.card} — в летописи` : '', r.sparks ? `Грозовых искр: +${r.sparks} (${W3.st().trips.sparks} из ${BALANCE.w3.trips.sparks})` : ''].filter(Boolean);
    sh = this.sheet(el('div', { class: 'title', text: r.ok ? 'Удачная экспедиция!' : 'Весёлая экспедиция' }), el('p', { text: r.text }), ...lines.map(t => el('p', { style: 'font-weight:800', text: t })),
      r.story ? el('div', { class: 'box w3theme' }, el('b', { text: `Тайна старого Мурграда: «${r.story.item}»` }), el('p', { text: r.story.found })) : null,
      r.finale ? el('div', { class: 'box w3theme' }, el('b', { text: 'Башня открыта!' }), el('p', { text: STORY_FINALE })) : null,
      el('div', { class: 'row' }, el('button', { class: 'btn', text: r.finale ? 'В музей' : 'К экспедициям', onclick: () => { sh.close(); r.finale ? this.openTower() : this.openTrips(); } }), el('button', { class: 'btn alt', text: 'Закрыть', onclick: () => sh.close() })));
    this.refresh && this.refresh(); },

  /* ---------- Башня: сюжет и музей ---------- */
  openTower(){ const w = W3.st(); let sh;
    if (!W3.towerOpen()){ const ch = W3.chapter();
      const done = STORY.slice(0, w.story.ch).map(s => el('div', { class: 'w3done' }, svgBox('exhw', W3Art.item(s.id)), el('div', {}, el('b', { text: s.title }), el('div', { class: 'muted', text: s.found }))));
      sh = this.sheet(el('div', { class: 'title', text: 'Старая башня · Тайна старого Мурграда' }), el('div', { class: 'sub', text: 'Дверь заперта на старинный замок. Чтобы открыть башню, нужно собрать пять находок — их приносят экспедиции.' }),
        ...done, el('div', { class: 'box w3theme' }, el('b', { text: `Глава ${w.story.ch + 1}: «${ch.title}» — ${ch.who}` }), el('p', { text: ch.intro }), el('div', { class: 'muted', text: `Нужно: «${ch.item}» — ${ch.loc === 'any' ? 'любая экспедиция' : TRIP_LOCS[ch.loc].name}.` + (W3.chapterReady() ? '' : ` Глава откроется на уровне династии ${W3.chapterLevel()} — спешить некуда.`) })),
        el('div', { class: 'row' }, el('button', { class: 'btn', text: 'К экспедициям', onclick: () => { sh.close(); this.openTrips(); } }), el('button', { class: 'btn alt', text: 'Закрыть', onclick: () => sh.close() })));
      return; }
    const M = W3.museum(), hall = (title, kids) => el('div', { class: 'box' }, el('h3', { text: title }), el('div', { class: 'exhgrid' }, ...kids));
    sh = this.sheet(el('div', { class: 'title', text: 'Музей Мурграда в старой башне' }), el('div', { class: 'sub', text: 'Всё, что нашли твои коты: находки экспедиций, ключи тайны, мифические гости и награды.' }),
      hall(`Находки экспедиций (${M.arts.filter(a => a.got).length} из ${M.arts.length})`, M.arts.map(a => el('div', { class: 'exh' }, svgBox('exhw', W3Art.item(a.id, !!a.got)), el('div', { class: 'nm', text: a.got ? a.name : '???' }), el('div', { class: 'muted', text: a.loc })))),
      hall('Тайна старого Мурграда', [...M.story.map((s, i) => el('div', { class: 'exh' }, svgBox('exhw', W3Art.item(STORY[i].id, !!s.got)), el('div', { class: 'nm', text: s.name })))]),
      hall(`Мифические коты (${M.myths.length} из ${MYTH_IDS.length})`, M.myths.length ? M.myths.map(c => el('button', { class: 'exh', onclick: () => { sh.close(); this.openCat(c.id); } }, this.catArt(c), el('div', { class: 'nm', text: c.name }))) : [el('p', { class: 'muted', text: 'Пока пусто. Мифические коты приходят за уровни династии, победы на выставках, грозовые искры и разгаданную тайну.' })]),
      el('div', { class: 'box' }, el('h3', { text: 'Зал наград' }), el('div', { text: `🏆 Побед на выставках: ${M.wins} (всего выставок: ${M.shows})` }), el('div', { text: `🧭 Экспедиций: ${M.trips}` }),
        el('div', { text: `🎣 Видов рыб: ${M.fish} из ${FISH_IDS.length}` }), el('div', { text: `👑 Уровень династии: ${Dynasty.level()}` })),
      el('details', { class: 'odds' }, el('summary', { text: 'История башни' }), el('p', { text: STORY_FINALE })),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Закрыть', onclick: () => sh.close() }))); },
});
