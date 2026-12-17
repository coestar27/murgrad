/* Карточка кота, жизнь кота, блокнот, родословная. Пункт 19: вынесено из ui.js без изменений поведения. Тексты игрока — только через textContent. */
Object.assign(UI, {
  /** Блок в карточке кота: где живёт, теги, друзья и соперники. */
  catLifeBox(cat){
    const box = el('div', { class: 'box' }), re = () => { this.openCat(cat.id, { quiet: true }); this.refresh(); };
    if (cat.home === 'guest'){ box.append(el('div', { class: 'muted', text: Tr(`Гость. Хозяин — {a}. Живёт в кошатнике и иногда гуляет по Мурграду с подписью хозяина. С ним можно разводить котят — они запомнят, от чьего кота родились.`, { a: cat.owner || Tr('твой друг') }) })); return box; }
    if (cat.home === 'retired'){ box.append(el('div', { class: 'lvrow' }, el('span', { text: Tr(`На пенсии: дремлет в кресле у окна, не занимает спального места, иногда даёт советы и поднимает настроение дома (+{a}% монет за заказы, всего не больше {b}%).`, { a: Math.round(CONFIG.retiredMood.each * 100), b: Math.round(CONFIG.retiredMood.max * 100) }) }),
        el('button', { class: 'btn small alt', text: Tr('Вернуть с пенсии'), onclick: () => { const r = Cats.unretire(cat); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
          Sound.catMeow(cat); this.toast(Tr(`{name} снова в строю!`, { name: cat.name })); re(); } }))); return box; }
    const where = cat.home === 'house' ? Tr(`Живёт в кошатнике, комната «{a}».`, { a: ROOMS[Places.roomOf(cat)].name }) : cat.job ? Tr(`Работает: {a} · +{b} в час.`, { a: BUILDINGS[cat.job], b: nw(CONFIG.town.coinsPerHour, 'монета', 'монеты', 'монет') }) : Tr('Живёт в Мурграде: гуляет и иногда присылает открытки.');
    box.append(el('div', { class: 'lvrow' }, el('span', { text: where }),
      cat.home === 'house' ? el('button', { class: 'btn small alt', text: Tr(`Переселить в Мурград (мест: {a})`, { a: Places.townFree() }), onclick: () => { const r = Town.moveToTown(cat);
          if (r.error){ Sound.play('soft'); return this.toast(r.error); } Sound.play('whoosh'); this.toast(Tr(`{name} {a} в Мурград и работает: {b}. Позвать обратно можно в любой момент.`, { name: cat.name, a: catG(cat, 'переехал', 'переехала'), b: BUILDINGS[r.job] })); re(); } })
        : el('button', { class: 'btn small alt', text: Tr('Позвать домой'), onclick: () => { const r = Town.callHome(cat); if (r.error){ Sound.play('soft'); return this.toast(r.error); } Sound.catMeow(cat); this.toast(Tr(`{name} {a} в кошатник!`, { name: cat.name, a: catG(cat, 'вернулся', 'вернулась') })); re(); } })));
    if (cat.home === 'house' && Places.openRooms().length > 1){ const rr = el('div', { class: 'chips', style: 'margin-top:8px' });
      for (const r of Places.openRooms()){ const on = Places.roomOf(cat) === r;
        rr.append(el('button', { class: 'chip' + (on ? ' on' : ''), text: ROOMS[r].name, onclick: () => { const x = Cats.moveRoom(cat, r); if (x.error){ Sound.play('soft'); return this.toast(x.error); }
          Sound.play('pop'); if (!on) this.toast(`${cat.name} ${catG(cat, 'переехал', 'переехала')}: ${ROOMS[r].name}.`); re(); } })); }
      box.append(el('div', { class: 'muted', style: 'margin-top:6px', text: Tr('Комната:') }), rr); }
    if (Cats.isGrown(cat)) box.append(el('div', { class: 'row', style: 'justify-content:flex-start;margin:8px 0 0' },
      el('button', { class: 'btn small', text: Cats.groomed(cat) ? Tr('Уход ✨') : Tr('Уход'), onclick: () => this.openGroom(cat) }),
      Items.count('treat') ? el('button', { class: 'btn small', text: Tr(`{icon} Угостить ({a})`, { icon: ITEMS.treat.icon, a: Items.count('treat') }), onclick: () => { const r = Items.feed(cat); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
        Sound.catPurr(cat, 1.4, .7); this.toast(Tr(`{name} хрустит угощением и сияет! {a} — «Ухоженный».`, { name: cat.name, a: nw(CONFIG.treat.hours, 'час', 'часа', 'часов') })); re(); } }) : null,
      el('button', { class: 'btn small alt', text: Tr('Отправить на пенсию'), onclick: () => { const r = Cats.retire(cat); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
        Sound.catPurr(cat, 1.4, .6); this.toast(Tr(`{name} {a} на заслуженный отдых в кресло у окна. Спальное место освободилось.`, { name: cat.name, a: catG(cat, 'ушёл', 'ушла') })); re(); } })));
    const tags = el('div', { class: 'chips', style: 'margin-top:8px' });
    Object.entries(CAT_TAGS).forEach(([id, t]) => { const on = cat.tags.includes(id);
      tags.append(el('button', { class: 'chip', style: on ? 'background:var(--violet);color:#fff' : '', text: t, onclick: () => {
        cat.tags = on ? cat.tags.filter(x => x !== id) : [...cat.tags, id].slice(0, 20); Save.schedule(); Sound.play('tap'); re(); } })); });
    box.append(tags);
    // дополнение 3: праздничный наряд — только украшение, по желанию; виден в праздники
    if (Holiday.on() && !cat.myth){ const hr = el('div', { class: 'chips', style: 'margin-top:8px' });
      [[null, Tr('Без наряда')], ...Object.entries(Holiday.HATS)].forEach(([id, t]) => { const on = (cat.hol || null) === id;
        hr.append(el('button', { class: 'chip' + (on ? ' on' : ''), text: (id === 'hat' ? '🎅 ' : id === 'scarf' ? '🧣 ' : '') + t, onclick: () => {
          if (id) cat.hol = id; else delete cat.hol; Save.schedule(); Sound.play('pop'); re(); } })); });
      box.append(el('div', { class: 'muted', style: 'margin-top:6px', text: Tr('Праздничный наряд:') }), hr); }
    const R = Rel.of(cat);
    if (R.friends.length) box.append(el('div', { class: 'rel', text: Tr(`♥ Дружит: {a}{b}. С друзьями чаще рождается большой помёт.`, { a: R.friends.slice(0, 6).map(c => c.name).join(', '), b: R.friends.length > 6 ? '…' : '' }) }));
    for (const r of R.rivals.slice(0, 3)) box.append(el('div', { class: 'lvrow rel' }, el('span', { text: Tr(`В ссоре: {name}. Вместе на заказ не пойдут.`, { name: r.name }) }),
      el('button', { class: 'btn small', text: Tr(`Помирить · {peacePrice}`, { peacePrice: CONFIG.rel.peacePrice }), onclick: () => { const x = Rel.makePeace(cat, r); if (x.error){ Sound.play('soft'); return this.toast(x.error); }
        Sound.catPurr(cat, 1.4, .8); this.toast(Tr(`{name} и {name2} поделили рыбку и помирились.`, { name: cat.name, name2: r.name })); re(); } })));
    if (!R.friends.length && !R.rivals.length) box.append(el('div', { class: 'rel muted', text: Tr('Пока ни с кем особенно не дружит. Совместные свидания и заказы сближают.') }));
    return box;
  },
  // ---------- Кот: карточка, ячейки аллелей, блокнот, ветеринар ----------
  openCat(id, opts = {}){
    const cat = Cats.get(id); if (!cat) return; this.closeSheets();
    const v = playerView(cat), ch = CHARACTERS.find(c => c.id === v.char), breed = Genetics.breedOf(v.pheno);
    const table = el('table', { class: 'genes' });
    for (const gid of GENE_IDS){
      const gv = v.genes[gid], G = GENES[gid], cell = el('td');
      gv.slots.forEach(sl => {
        const editable = sl.state === 'unknown' || sl.state === 'hypo';
        const sp = el('span', { class: 'slot ' + sl.state + (sl.sure ? ' sure' : '') + (editable ? ' click' : ''),
          text: sl.allele ? (sl.state === 'hypo' ? (sl.sure ? '' : '~') + G.alleles[sl.allele].name : G.alleles[sl.allele].name) : '?',
          title: sl.state === 'unknown' ? Tr('Пока загадка — нажми, чтобы записать догадку') : sl.state === 'hypo' ? Tr('Твоя догадка') : '' });
        if (editable) sp.addEventListener('click', () => this.notebookPicker(cat, gid));
        cell.append(sp); });
      const vet = Know.fullyKnown(cat, gid) ? el('td') : el('td', {}, el('button', { class: 'btn small alt', text: Tr('Вет'), title: Tr(`Ветеринар: {a}`, { a: nw(CONFIG.vetPrice, 'монета', 'монеты', 'монет') }), onclick: () => {
        const r = Know.vet(cat, gid); if (r.error){ Sound.play('soft'); return this.toast(r.error); } Sound.play('chime'); if (!r.hypo) this.toast(Tr('Ветеринар посмотрел: всё записано'));
        const [x, y] = Juice.center(cell); this.openCat(id, { quiet: true }); this.refresh(); FX.sparkle(x, y, 8, 30); } }));
      table.append(el('tr', {}, el('td', { class: 'gn' }, el('div', { text: G.name }), el('div', { style: 'color:var(--ink)', text: phenoLabel(gid, gv.pheno) })), cell, vet));
    }
    const chips = el('div', { class: 'chips' });
    v.actions.forEach(a => chips.append(el('span', { class: 'chip', text: ACTIONS[a] ? ACTIONS[a].name : a })));
    if (!v.actions.length) chips.append(el('span', { class: 'chip', text: Tr('Пока ничего не умеет — зато очень старается') }));
    const carried = Pedigree.carried(cat);
    const nameBox = el('div', { class: 'title', text: v.name + (typeof Adv !== 'undefined' ? Adv.sign(cat) : '') + (cat.dev ? ' 🛠' : '') }), art = this.catArt(cat, 'big');
    art.addEventListener('click', () => this.petCat(cat, art));
    const sh = this.sheet(art, nameBox,
      el('div', { class: 'sub', text: `${ch ? ch.name : ''} · ${QUIRKS[v.quirk] || ''}${v.owner ? Tr(' · хозяин: ') + v.owner : ''}` }),
      el('div', { class: 'caption', text: funnyCaption(v) }),
      cat.fa ? el('div', { class: 'sub', style: 'color:var(--pink);font-weight:800;margin-top:-6px', text: Social.lineText(cat) }) : null,
      cat.joke ? el('div', { class: 'sub', style: 'font-style:italic;margin-top:-4px', text: '«' + cat.joke + '»' }) : null,
      cat.dev ? el('div', { class: 'sub', style: 'margin-top:-4px', text: Tr('🛠 Тестовый кот: получен в режиме разработчика') }) : null,
      cat.myth && MYTHS[cat.myth] ? el('div', { class: 'sub', style: 'color:#7A3FD0;font-weight:800;margin-top:-4px', text: '✨ ' + MYTHS[cat.myth].ability }) : null,
      cat.myth && MYTHS[cat.myth] ? el('div', { class: 'sub', style: 'margin-top:-4px', text: MYTHS[cat.myth].desc + (MYTHS[cat.myth].story ? ' ' + MYTHS[cat.myth].story : '') }) : null,
      cat.mythOf && MYTHS[cat.mythOf] ? el('div', { class: 'sub', style: 'color:#7A3FD0;margin-top:-4px', text: Tr(`Потомок: {a}`, { a: MYTHS[cat.mythOf].name }) }) : null,
      el('div', { class: 'agebox' }, el('span', {}, Tr('Возраст: '), el('b', { text: Cats.ageText(cat) })), el('span', { class: 'muted', text: Cats.lifeText(cat) })),
      el('div', { style: 'text-align:center;margin-bottom:8px' }, el('span', { class: 'rar ' + v.rarity.tier, text: v.rarity.name }),
        breed ? el('span', { class: 'badge', style: 'margin-left:6px', text: breed.name }) : null,
        !Cats.isGrown(cat) ? el('span', { class: 'badge', style: 'margin-left:6px', text: Tr(`подрастёт через {a} мин`, { a: Cats.minutesToGrow(cat) }) }) : null),
      v.rarity.why.length ? el('div', { class: 'muted', style: 'text-align:center;font-size:12px;margin:-4px 0 8px', text: Tr('Редкость: ') + v.rarity.why.join(', ') }) : null,
      chips,
      carried.length ? el('div', { class: 'reveal', text: Tr('Известно, что носит скрытно: ') + carried.map(x => GENES[x.gid].alleles[x.a].name).join(', ') }) : null,
      table,
      el('p', { class: 'muted', text: Tr(`Яркая ячейка — проявленный аллель, бледная — известный скрытый, «?» — загадка (нажми, чтобы записать догадку), пунктир — твоя догадка. «Вет» раскрывает ген за {a}.`, { a: nw(CONFIG.vetPrice, 'монету', 'монеты', 'монет') }) }),
      this.catLifeBox(cat),
      el('div', { class: 'row' },
        el('button', { class: 'btn alt', text: Tr('Родословная'), onclick: () => this.openPedigree(cat) }),
        el('button', { class: 'btn alt', text: Tr('Поделиться'), onclick: () => this.openShare(cat) }),
        el('button', { class: 'btn alt', text: Tr('Имя'), onclick: () => {
          const inp = el('input', { class: 'name', maxlength: String(CONFIG.limits.name), value: cat.name });
          nameBox.replaceChildren(inp, el('button', { class: 'btn small', text: 'OK', onclick: () => { const n = sanitizeText(inp.value, CONFIG.limits.name); if (n){ cat.name = n; Save.schedule(); } this.openCat(id, { quiet: true }); this.refresh(); } })); inp.focus(); } }),
        el('button', { class: 'btn', text: Tr('Закрыть'), onclick: () => sh.close() })),
      el('p', { class: 'muted', style: 'text-align:center', text: Tr('Погладь кота — нажми на него.') }));
    if (!opts.quiet){ Juice.appear(art.firstElementChild, 60, 600); }
    return sh;
  },
  notebookPicker(cat, gid){
    const G = GENES[gid], cur = Cats.hypo(cat, gid), note = el('textarea', { placeholder: Tr('Заметка (по желанию): почему так думаешь?'), maxlength: String(CONFIG.limits.note) });
    note.value = cur && cur.note || ''; note.style.minHeight = '54px';
    const list = el('div');
    for (const a of Notebook.choices(cat, gid)){
      const pick = sure => { Notebook.set(cat, gid, a, sure, note.value); Sound.play('blip'); this.openCat(cat.id, { quiet: true }); if (this.current === 'breed') this.renderBreed(); };
      list.append(el('div', { style: 'display:flex;align-items:center;gap:6px;margin:6px 0' },
        el('span', { style: 'flex:1', text: G.alleles[a].name + (cur && cur.a === a ? Tr(' (сейчас)') : '') }),
        el('button', { class: 'btn small alt', text: Tr('возможно'), onclick: () => pick(false) }), el('button', { class: 'btn small', text: Tr('уверен'), onclick: () => pick(true) })));
    }
    this.closeSheets();
    const sh = this.sheet(el('div', { class: 'title', text: Tr(`{name}: догадка`, { name: G.name }) }), el('div', { class: 'sub', text: Tr(`Что, по-твоему, прячет {name} во второй ячейке?`, { name: cat.name }) }),
      list, note, el('div', { class: 'row' },
        cur ? el('button', { class: 'btn alt', text: Tr('Стереть догадку'), onclick: () => { Notebook.clear(cat, gid); this.openCat(cat.id, { quiet: true }); } }) : null,
        el('button', { class: 'btn alt', text: Tr('Назад'), onclick: () => this.openCat(cat.id, { quiet: true }) })));
    return sh;
  },
  openNotebook(){
    const rows = el('div');
    for (const [cid, n] of Object.entries(S.notebook)){ const cat = Cats.get(cid); if (!cat) continue;
      for (const [gid, h] of Object.entries(n)) rows.append(el('div', { class: 'order', onclick: () => this.openCat(cid) },
        el('div', { text: Tr(`{name} · {a}: {b}, что есть «{c}»`, { name: cat.name, a: GENES[gid].name, b: h.sure ? Tr('уверен') : Tr('думаю'), c: GENES[gid].alleles[h.a].name }) }),
        h.note ? el('div', { class: 'muted', text: h.note }) : null)); }
    if (!rows.children.length) rows.append(this.emptyState(Tr('Пока пусто. Нажми «?» в ячейке гена у любого кота, чтобы записать догадку.')));
    const sh = this.sheet(el('div', { class: 'title', text: Tr('Блокнот') }), el('div', { class: 'sub', text: Tr(`Подтверждённых догадок (Знаток): {a}`, { a: S.flags.expert || 0 }) }), rows,
      el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Закрыть'), onclick: () => sh.close() })));
    return sh;
  },
  /** Родословная; hl = {gid, a} подсвечивает котов, про которых известно, что они несут аллель (путь гена). */
  openPedigree(cat, hl){
    this.closeSheets();
    const named = p => el('div', { class: 'pnode none', text: p && p.n ? p.n + (p.o ? ' · ' + p.o : '') : (cat.home === 'guest' ? Tr('неизвестно') : Tr('из Мурграда')) });
    if (!cat.parents && cat.ped){ const sh = this.sheet(el('div', { class: 'title', text: Tr('Родословная') }),
        el('p', { class: 'muted', style: 'text-align:center', text: Tr(`Родители {name} живут у хозяина. Известны только имена.`, { name: cat.name }) }),
        el('div', { class: 'tree' }, el('div', { class: 'lvl' }, ...cat.ped.map(named)), el('div', { class: 'lvl' }, el('div', { class: 'pnode', onclick: () => this.openCat(cat.id) }, this.catArt(cat, 'pa'), el('div', { class: 'n', text: cat.name })))),
        el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Закрыть'), onclick: () => sh.close() }))); return; }
    const node = t => { if (!t || !t.cat) return el('div', { class: 'pnode none', text: Tr('из Мурграда') });
      const c = t.cat, on = hl && Pedigree.knownCarrier(c, hl.gid, hl.a), car = Pedigree.carried(c);
      return el('div', { class: 'pnode' + (on ? ' hl' : ''), onclick: () => this.openCat(c.id) }, this.catArt(c, 'pa'), el('div', { class: 'n', text: c.name }),
        car.length ? el('div', { class: 'muted', style: 'font-size:10px', text: Tr('носит: ') + car.map(x => GENES[x.gid].alleles[x.a].name).join(', ') }) : null); };
    const T = Pedigree.tree(cat), gp = [...(T.parents[0] ? T.parents[0].parents : [null, null]), ...(T.parents[1] ? T.parents[1].parents : [null, null])];
    const sh = this.sheet(el('div', { class: 'title', text: Tr('Родословная') }),
      hl ? el('div', { class: 'reveal', text: Tr(`Путь гена «{a}»: подсвечены коты, про которых это уже известно. Кто ещё носитель — разгадай сам!`, { a: GENES[hl.gid].alleles[hl.a].name }) }) : null,
      el('div', { class: 'tree' }, gp.some(Boolean) ? el('div', { class: 'lvl' }, ...gp.map(node)) : null,
        el('div', { class: 'lvl' }, ...T.parents.map(node)), el('div', { class: 'lvl' }, node(T))),
      el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Закрыть'), onclick: () => sh.close() })));
  },

});
