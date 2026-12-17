/* Пункт 27: «Долгая игра» — карточки дружбы, сезонных дел и «Котик в гости» на доске. Тексты — textContent. */
Object.assign(UI, {
  /** Выполнить шаг: для визита — выбрать подходящего кота, остальное — сразу. */
  longStep(s, run){ if (s.k !== 'visit') return run(null);
    const list = Cats.adults().filter(c => c.home !== 'guest' && !Cats.busy(c) && Orders.matches(c, s.need));
    if (!list.length){ Sound.play('soft'); return this.toast(Tr(`Нужен кот: {a}. Просьба подождёт.`, { a: Orders.needText(s.need) || Tr('любой') })); }
    this.pickCat(Tr('Кто пойдёт в гости?'), list, id => run(id)); },
  longDone(r, what){ if (r.error){ Sound.play('soft'); return this.toast(r.error); } Sound.play(r.fin ? 'fanfare' : 'coin'); if (r.fin) FX.burst(innerWidth / 2, innerHeight / 3, 22);
    this.updateCoins && this.updateCoins(); this.toast(`${what} +${nw(r.coins, 'монета', 'монеты', 'монет')}.`); this.navDots && this.navDots(); },
  friendCard(it, ctx){
    if (it.lend){ const L = it.lend, h = LEND_HOSTS.find(x => x.id === L.host), cat = Cats.get(L.cat), now = Date.now(), back = now >= L.until, left = Math.ceil((L.until - now) / 36e5);
      return el('div', { class: 'order friendcard' }, el('div', { class: 'who', text: Tr(`🏡 Котик в гостях · {a}`, { a: h ? h.who : '' }) }),
        el('div', { class: 'txt', text: back ? Tr(`{a} {b} и ждёт, когда его заберут. С гостинцем!`, { a: cat ? cat.name : Tr('Кот'), b: catG(cat, 'нагостился', 'нагостилась') }) : Tr(`{a} гостит. Вернётся примерно через {left} ч.`, { a: cat ? cat.name : Tr('Кот'), left }) }),
        el('div', { class: 'row', style: 'justify-content:flex-start' }, el('button', { class: 'btn small' + (back ? '' : ' alt'), text: back ? Tr('Встретить') : Tr('Забрать раньше (без гостинца)'), onclick: () => { ctx && ctx.close();
          const r = Longplay.lendBack(); if (r.error) return this.toast(r.error); Sound.play(r.full ? 'coin' : 'soft'); this.updateCoins && this.updateCoins();
          this.toast(r.full ? Tr(`{a} дома! Гостинец: +{b}.`, { a: cat ? cat.name : Tr('Кот'), b: nw(r.coins, 'монета', 'монеты', 'монет') }) : Tr(`{a} {b} домой пораньше.`, { a: cat ? cat.name : Tr('Кот'), b: catG(cat, 'вернулся', 'вернулась') })); if (cat) Sound.catMeow(cat); this.navDots && this.navDots(); } }))); }
    if (it.ask){ const h = it.ask, list = Longplay.lendCats(h);
      return el('div', { class: 'order friendcard' }, el('div', { class: 'who', text: Tr(`🏡 Котик в гости · {who}`, { who: h.who }) }), el('div', { class: 'txt', text: h.t }),
        el('div', { class: 'muted', text: Tr(`Нужен кот: {a}. На {b} ч (настоящих) — пока он в гостях, он занят. Вернётся с гостинцем: +{c} 🪙.`, { a: Orders.needText(h.need) || Tr('любой'), b: h.days * LEND_HOURS, c: Longplay.B().lendDay * h.days }) }),
        el('div', { class: 'row', style: 'justify-content:flex-start' }, el('button', { class: 'btn small' + (list.length ? '' : ' alt'), text: list.length ? Tr('Одолжить кота') : Tr('Нет подходящего кота'), onclick: () => {
          if (!list.length){ Sound.play('soft'); return this.toast(Tr('Завтра попросит кто-нибудь другой.')); } ctx && ctx.close();
          this.pickCat(Tr(`Кто поедет к жителю: {who}?`, { who: h.who }), list, id => { const r = Longplay.lendStart(h.id, id); if (r.error) return this.toast(r.error); Sound.play('blip'); this.toast(Tr(`{a} {b} в гости. Скоро вернётся!`, { a: Cats.get(id).name, b: catG(Cats.get(id), 'уехал', 'уехала') })); this.navDots && this.navDots(); }); } }))); }
    const ch = it.fr, i = Longplay.fstep(ch.id), s = ch.steps[i], st = Longplay.stepState(s);
    return el('div', { class: 'order friendcard' }, el('div', { class: 'who', text: `💛 ${ch.who} · ${'♥'.repeat(i)}${'♡'.repeat(ch.steps.length - i)}` }), el('div', { class: 'txt', text: s.t }),
      el('div', { class: 'muted', text: s.k === 'visit' ? Tr(`Нужен кот: {need}.`, { need: st.need }) : s.k === 'dish' ? Tr(`Блюдо: {need}.`, { need: st.need }) : st.need }),
      el('div', { class: 'row', style: 'justify-content:flex-start' }, el('button', { class: 'btn small' + (st.ok ? '' : ' alt'), text: st.ok ? Tr('Выполнить') : Tr('Пока не готово'), onclick: () => {
        if (!st.ok){ Sound.play('soft'); return this.toast(Tr('Просьба подождёт — торопиться некуда.')); } ctx && ctx.close();
        this.longStep(s, id => this.longDone(Longplay.friendDo(ch.id, id), i + 1 >= ch.steps.length ? Tr(`{who} — теперь лучший друг!`, { who: ch.who }) : Tr(`{who} рад(а)!`, { who: ch.who }))); } }),
        el('span', { class: 'muted', text: `  +${Longplay.B().step} 🪙` }))); },
  seasonCard(it, ctx){ const s = it.s, st = Longplay.stepState(s), ch = SEASON_CHAINS[Season.id()], done = Longplay.sdone().length;
    return el('div', { class: 'order seasoncard' }, el('div', { class: 'who', text: Tr(`🍂 {name} · {done} из {n}`, { name: ch.name, done, n: ch.steps.length }) }), el('div', { class: 'txt', text: s.t }),
      el('div', { class: 'muted', text: s.k === 'visit' ? Tr(`Нужен кот: {need}.`, { need: st.need }) : s.k === 'dish' ? Tr(`Блюдо: {need}.`, { need: st.need }) : st.need }),
      el('div', { class: 'row', style: 'justify-content:flex-start' }, el('button', { class: 'btn small' + (st.ok ? '' : ' alt'), text: st.ok ? Tr('Выполнить') : Tr('Пока не готово'), onclick: () => {
        if (!st.ok){ Sound.play('soft'); return this.toast(Tr('Сезон длинный — успеется.')); } ctx && ctx.close();
        this.longStep(s, id => this.longDone(Longplay.seasonDo(it.i, id), done + 1 >= ch.steps.length ? Tr(`{name}: всё сделано!`, { name: ch.name }) : Tr('Сезонное дело сделано!'))); } }),
        el('span', { class: 'muted', text: `  +${Longplay.B().step} 🪙` }))); },
});
