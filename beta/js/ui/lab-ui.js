/* Генетическая лаборатория — окно. Пункт 19: вынесено из ui/yadro-ui.js без изменений поведения. */
/* ===== Ядро 10: «Генетическая лаборатория» — окно, блок на «Разведении», кнопки в карточке кота ===== */
Object.assign(UI, {
  openLab(){ const B = Lab.B(); let sh; const done = (r, msg) => { if (r.error){ Sound.play('soft'); return this.toast(r.error); } Sound.play('coin'); this.toast(msg); sh.close(); this.openLab(); if (this.current === 'breed') this.renderBreed(); };
    const item = (icon, title, text, price, has, fn) => el('div', { class: 'labrow' }, el('span', { class: 'labi', text: icon }), el('div', { class: 'labt' }, el('b', { text: title }), el('div', { class: 'muted', text })),
      has ? el('span', { class: 'labok', text: '✓' }) : el('button', { class: 'btn small', text: price + ' 🪙', onclick: fn }));
    const K = Lab.growing().length;
    sh = this.sheet(el('div', { class: 'title', text: Tr('🧪 Генетическая лаборатория') }), el('div', { class: 'sub', text: Tr('Траты, которые помогают узнавать и планировать. Шансы котят они не меняют.') }),
      el('h3', { text: Tr('Помощь') }),
      item('🧬', Tr('Генетическая карта рода'), Tr('В карточке кота: что известно про ген у кота, родителей, бабушек и дедушек — на одном листе.'), B.map, Lab.has('map'), () => done(Lab.buyMap(), Tr('Карта рода теперь в карточке каждого кота'))),
      ...(Lab.has('map') ? [el('div', { class: 'row', style: 'margin-top:-2px' }, el('button', { class: 'btn small alt', text: Tr('🧬 Открыть карту рода'), onclick: () => this.openGeneMap() }))] : []),
      K ? item('🧸', Tr('Тихий уголок'), Tr(`Растущим котятам ({K}) — вдвое меньше ждать.`, { K }), Lab.cornerPrice(), false, () => done(Lab.corner(), Tr('Котята сладко спят в тихом уголке — растут вдвое быстрее')))
        : el('div', { class: 'labrow' }, el('span', { class: 'labi', text: '🧸' }), el('div', { class: 'labt' }, el('b', { text: Tr('Тихий уголок') }), el('div', { class: 'muted', text: Tr(`Пригодится, когда родятся котята: вдвое меньше ждать, {a} за котёнка.`, { a: nw(Lab.B().corner, 'монета', 'монеты', 'монет') }) }))),
      el('div', { class: 'muted', style: 'font-size:12px;margin:2px 0 8px', text: Tr(`Полный осмотр у ветеринара — в карточке кота: все неизвестные гены сразу, со скидкой {a}%.`, { a: Math.round((1 - B.exam) * 100) }) }),
      el('h3', { text: Tr('Газета и бродяги') }),
      (() => { const A = Lab.advertChoices(); if (!A.length) return el('p', { class: 'muted', text: Tr('Объявления появятся, когда встретишь первые признаки.') });
        const sel = el('select', { class: 'w6sel', 'aria-label': Tr('Признак для объявления') }); A.forEach((x, i) => sel.append(el('option', { value: String(i), text: `${GENES[x.gid].name}: ${x.name} — ${x.price} 🪙` })));
        return el('div', { class: 'labrow' }, el('span', { class: 'labi', text: '📰' }), el('div', { class: 'labt' }, el('b', { text: Tr('Объявление в газете') }), el('div', { class: 'muted', text: Tr('В город придёт бродяга с этим видимым признаком. Остальные гены — как у любого бродяги. Мутаций по объявлению не бывает.') }),
            el('div', { class: 'labsel' }, sel, el('button', { class: 'btn small', text: Tr('Дать'), onclick: () => { const x = A[+sel.value]; done(Lab.advert(x.gid, x.pid), Tr(`По объявлению пришёл бродяга — загляни в «Город».`)); } })))); })(),
      item('🐾', Tr('Позвать бродяг сейчас'), Tr('Новая компания бродячих котов — без ожидания.'), B.strays, false, () => done(Lab.callStrays(), Tr('В город пришли новые бродячие коты!'))),      el('h3', { text: Tr('Книги библиотеки') }),
      ...Object.entries(LAB_BOOKS).map(([id, b]) => Lab.has('b', id) ? el('div', { class: 'labrow' }, el('span', { class: 'labi', text: b.icon }), el('div', { class: 'labt' }, el('b', { text: b.name }), el('div', { class: 'muted', text: b.text })))
        : item(b.icon, b.name, id === 'carriers' ? Tr('Подсказки, как искать носителей, и шансы носительства в карточке кота.') : Tr('Подсказки о генетике котов.'), B.books[id], false, () => done(Lab.buyBook(id), Tr(`«{name}» — на полке. Открой лабораторию, чтобы прочитать.`, { name: b.name })))),
      el('h3', { text: Tr('Улучшения кошатника') }),
      item('🔆', Tr('Тёплая детская'), Tr(`Новые котята растут на {a}% быстрее.`, { a: Math.round(B.nurseryCut * 100) }), B.upgrades.nursery, Lab.has('u', 'nursery'), () => done(Lab.buyUpgrade('nursery'), Tr('Детская стала тёплой и уютной'))),
      item('🩺', Tr('Кабинет ветеринара'), Tr(`Проверка гена дешевле на {a}% ({b} вместо {vetPrice}).`, { a: Math.round(B.cabinetCut * 100), b: Math.max(1, Math.round(CONFIG.vetPrice * (1 - B.cabinetCut))), vetPrice: CONFIG.vetPrice }), B.upgrades.cabinet, Lab.has('u', 'cabinet'), () => done(Lab.buyUpgrade('cabinet'), Tr('Ветеринар обустроил кабинет — проверки дешевле'))),
      el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Закрыть'), onclick: () => sh.close() })));
    return sh; },
  openGeneMap(cat){ if (typeof cat === 'string') cat = Cats.get(cat); // пункт 18: без кота — выбор кота или понятное сообщение, а не падение
    if (!cat || !isObj(cat) || !cat.g){ const list = Cats.list().filter(c => !c.myth && c.home !== 'guest');
      if (!list.length){ Sound.play('soft'); this.toast(Tr('Карта рода строится для кота. Пока котов нет — заведи первого, и карта заработает.')); return null; }
      return this.pickCat(Tr('🧬 Чью карту рода открыть?'), list, id => this.openGeneMap(Cats.get(id)), true); }
    let sh, gid = GENE_IDS.find(g => !Know.fullyKnown(cat, g)) || GENE_IDS[0]; const body = el('div'), sel = el('select', { class: 'w6sel', 'aria-label': Tr('Ген') });
    GENE_IDS.forEach(g => sel.append(el('option', { value: g, text: GENES[g].name }))); sel.value = gid;
    const draw = () => { body.replaceChildren(...Lab.map(cat, sel.value).map(r => el('div', { class: 'gmrow' + (r.slots ? '' : ' none') }, el('span', { class: 'muted', text: r.who }), el('b', { text: r.name }),
      el('span', { class: 'gmal', text: r.slots ? r.slots.map(a => a ? GENES[sel.value].alleles[a].name : '?').join(' / ') : Tr('нет сведений') })))); };
    sel.addEventListener('change', draw); draw();
    sh = this.sheet(el('div', { class: 'title', text: Tr(`🧬 Карта рода: {name}`, { name: cat.name }) }), el('div', { class: 'sub', text: Tr('Только то, что ты знаешь: видимое, проверенное у ветеринара и понятое по котятам. «?» — пока загадка.') }), sel, body,
      el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Закрыть'), onclick: () => sh.close() })));
    return sh; },
  labCatExtras(cat){ if (!cat || cat.myth || cat.home === 'guest') return null; const n = Lab.unknown(cat).length, box = el('div', { class: 'labcat' });
    if (n) box.append(el('button', { class: 'btn small alt', text: Tr(`🩺 Полный осмотр: {n} ген. — {a} 🪙`, { n, a: Lab.examPrice(cat) }), onclick: () => { const r = Lab.exam(cat); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
      Sound.play('chime'); this.toast(Tr(`Ветеринар осмотрел {name}: узнано генов — {n}`, { name: cat.name, n: r.n })); this.openCat(cat.id, { quiet: true }); this.refresh(); } }));
    if (Lab.has('map') && Array.isArray(cat.parents)) box.append(el('button', { class: 'btn small alt', text: Tr('🧬 Карта рода'), onclick: () => this.openGeneMap(cat) }));
    if (Lab.has('b', 'carriers')){ const C = Lab.carrierChances(cat); if (C.length) box.append(el('div', { class: 'muted labch', text: Tr('Может носить скрыто (по твоим сведениям): ') + C.map(x => `${GENES[x.gid].alleles[x.a].name} ~${Math.round(x.p * 100)}%`).join(', ') })); }
    return box.children.length ? box : null; },
});
UI.breedExtras.push(() => el('div', { class: 'box labbox' }, el('div', { class: 'row' }, el('span', { text: Tr('🧪 Генетическая лаборатория: карта рода, книги, тихий уголок, улучшения.') }), el('button', { class: 'btn small', text: Tr('Открыть'), onclick: () => UI.openLab() }))));
(function(){ const oc = UI.openCat; UI.openCat = function(id, opts){ const r = oc.call(this, id, opts), cat = Cats.get(id), tb = r && r.sh && r.sh.querySelector('table.genes'); if (tb && cat){ const x = this.labCatExtras(cat); if (x) tb.after(x); } return r; }; })();
