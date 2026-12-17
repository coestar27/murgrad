/* Достижения, «Новая династия», продвинутая генетика — экраны. Пункт 19: вынесено из ui/wave6-ui.js без изменений поведения. */
/* Этап 6 (ночь 16.12): экраны волны 6 — достижения и титулы, «Новая династия», переключатель продвинутой генетики. */
Object.assign(UI, {
  /** Дополнительные строки листа «Уровень династии». */
  w6Dyn(){ const fresh = Ach.claim(), got = Object.keys(Ach.st().got).length, total = Object.keys(ACH_CATS).length * 3, t = Ach.title(), pr = Prestige.count();
    if (fresh.length) setTimeout(() => { Sound.play('fanfare'); this.toast(Tr(`Новые достижения: {n}! +{a}`, { n: fresh.length, a: nw(fresh.reduce((a, x) => a + x.coins, 0), 'монета', 'монеты', 'монет') })); }, 300);
    const crest = el('div', { class: 'w6crest' }); crest.innerHTML = Prestige.crest(pr, 56);
    const adv = el('input', { type: 'checkbox' }); adv.checked = Adv.on();
    adv.addEventListener('change', () => { Adv.set(adv.checked); Sound.play('tap'); this.toast(adv.checked ? Tr('Продвинутая генетика включена: у котов есть пол.') + (Adv.lastFix ? Tr(` Чтобы была пара, {name} — {a}.`, { name: Adv.lastFix.name, a: Adv.word(Adv.lastFix) }) : '') : Tr('Обычная генетика. Ничего не потеряно.')); this.refresh(); });
    return [el('h3', { text: Tr('Достижения и титулы') }),
      el('div', { class: 'box w6me' }, crest, el('div', {}, el('b', { text: (S.playerName || Tr('Ты')) + (t ? ` — ${t}` : '') }), el('div', { class: 'muted', text: Tr(`Достижений: {got} из {total}{a}`, { got, total, a: pr ? Tr(` · новых династий: {pr}`, { pr }) : '' }) }))),
      el('div', { class: 'row' }, el('button', { class: 'btn small', text: Tr('Все достижения'), onclick: () => this.openAch() })),
      el('h3', { text: Tr('Новая династия') }),
      el('p', { class: 'muted', text: Prestige.can() ? Tr('Ты прошёл все 50 уровней! Можно начать новую династию: уровень снова 1, награды за уровни — снова твои. Все коты, монеты, вещи, мифические коты, знания и город остаются. Новый герб и особые титулы.') : Tr(`Откроется на 50-м уровне. Сейчас: {a}. Спешить некуда.`, { a: Dynasty.level() }) }),
      Prestige.can() ? el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Начать новую династию'), onclick: () => this.prestigeAsk() })) : null,
      el('h3', { text: Tr('Продвинутая генетика') }),
      el('label', { class: 'setrow' }, el('span', { text: Tr('Включить') }), adv),
      el('p', { class: 'muted', text: Tr('По желанию. Скрещивать можно только кота и кошку. Сын получает рыжий (или кремовый) окрас только от мамы, поэтому черепаховые почти всегда кошки (кот-черепаховый — 1 из 300). Прогноз пары это учитывает. Выключить можно в любой момент.') })].filter(Boolean); },
  openAch(){ let sh; const st = Ach.st(), L = Ach.list(), list = el('div');
    for (const [k, C] of Object.entries(ACH_CATS)){ const row = L.filter(a => a.cat === k);
      list.append(el('div', { class: 'box w6ach' }, el('b', { text: `${C.icon} ${C.name}` }), el('div', { class: 'muted', text: Tr(`Сейчас: {a} {unit}`, { a: row[0].val, unit: C.unit }) }),
        el('div', { class: 'w6steps' }, ...row.map(a => el('div', { class: 'w6step' + (st.got[a.id] ? ' on' : '') }, el('b', { text: a.title }), el('span', { text: `${a.need} ${C.unit} · +${a.coins}` })))))); }
    const titles = Ach.titles(), sel = el('select', { class: 'w6sel', 'aria-label': Tr('Титул') }); sel.append(el('option', { value: '', text: Tr('Без титула') })); titles.forEach(t => sel.append(el('option', { value: t, text: t }))); sel.value = Ach.title();
    sel.addEventListener('change', () => { Ach.setTitle(sel.value); Sound.play('tap'); this.toast(sel.value ? Tr(`Титул: {value}`, { value: sel.value }) : Tr('Без титула')); });
    sh = this.sheet(el('div', { class: 'title', text: Tr('Достижения') }), el('div', { class: 'sub', text: Tr('Считаются по тому, что ты уже сделал. Ничего не сгорает, сроков нет.') }),
      el('div', { class: 'setrow' }, el('span', { text: Tr('Титул рядом с именем') }), sel), list, el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Закрыть'), onclick: () => sh.close() }))); },
  prestigeAsk(){ let sh; sh = this.sheet(el('div', { class: 'title', text: Tr('Новая династия?') }),
      el('p', { text: Tr('Уровень династии станет 1, и награды за уровни можно будет получить снова. Остаются: все коты (и мифические), монеты, вещи, декор, знания, город, достижения. Перед этим игра сделает резервную копию.') }),
      el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Начать'), onclick: () => { const r = Prestige.start(); sh.close(); if (r.error) return this.toast(r.error); this.closeSheets(); Sound.play('fanfare'); FX.burst(innerWidth / 2, innerHeight / 3, 24);
        this.toast(Tr(`Новая династия №{a}! Новый герб и титул «{b}».`, { a: r.n + 1, b: PRESTIGE_TITLES[Math.min(r.n, 3) - 1] })); this.refresh(); } }),
        el('button', { class: 'btn alt', text: Tr('Пока нет'), onclick: () => sh.close() }))); },
});
