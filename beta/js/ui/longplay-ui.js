/* Пункт 27: «Долгая игра» — карточки дружбы, сезонных дел и «Котик в гости» на доске. Тексты — textContent. */
Object.assign(UI, {
  /** Выполнить шаг: для визита — выбрать подходящего кота, остальное — сразу. */
  longStep(s, run){ if (s.k !== 'visit') return run(null);
    const list = Cats.adults().filter(c => c.home !== 'guest' && !Cats.busy(c) && Orders.matches(c, s.need));
    if (!list.length){ Sound.play('soft'); return this.toast(`Нужен кот: ${Orders.needText(s.need) || 'любой'}. Просьба подождёт.`); }
    this.pickCat('Кто пойдёт в гости?', list, id => run(id)); },
  longDone(r, what){ if (r.error){ Sound.play('soft'); return this.toast(r.error); } Sound.play(r.fin ? 'fanfare' : 'coin'); if (r.fin) FX.burst(innerWidth / 2, innerHeight / 3, 22);
    this.updateCoins && this.updateCoins(); this.toast(`${what} +${r.coins} монет.`); this.navDots && this.navDots(); },
  friendCard(it, ctx){
    if (it.lend){ const L = it.lend, h = LEND_HOSTS.find(x => x.id === L.host), cat = Cats.get(L.cat), now = Date.now(), back = now >= L.until, left = Math.ceil((L.until - now) / 36e5);
      return el('div', { class: 'order friendcard' }, el('div', { class: 'who', text: `🏡 Котик в гостях · ${h ? h.who : ''}` }),
        el('div', { class: 'txt', text: back ? `${cat ? cat.name : 'Кот'} нагостился и ждёт, когда его заберут. С гостинцем!` : `${cat ? cat.name : 'Кот'} гостит. Вернётся примерно через ${left} ч.` }),
        el('div', { class: 'row', style: 'justify-content:flex-start' }, el('button', { class: 'btn small' + (back ? '' : ' alt'), text: back ? 'Встретить' : 'Забрать раньше (без гостинца)', onclick: () => { ctx && ctx.close();
          const r = Longplay.lendBack(); if (r.error) return this.toast(r.error); Sound.play(r.full ? 'coin' : 'soft'); this.updateCoins && this.updateCoins();
          this.toast(r.full ? `${cat ? cat.name : 'Кот'} дома! Гостинец: +${r.coins} монет.` : `${cat ? cat.name : 'Кот'} вернулся домой пораньше.`); if (cat) Sound.catMeow(cat); this.navDots && this.navDots(); } }))); }
    if (it.ask){ const h = it.ask, list = Longplay.lendCats(h);
      return el('div', { class: 'order friendcard' }, el('div', { class: 'who', text: `🏡 Котик в гости · ${h.who}` }), el('div', { class: 'txt', text: h.t }),
        el('div', { class: 'muted', text: `Нужен кот: ${Orders.needText(h.need) || 'любой'}. На ${h.days === 1 ? 'один день' : 'два дня'} (настоящих) — пока он в гостях, он занят. Вернётся с гостинцем: +${Longplay.B().lendDay * h.days} 🪙.` }),
        el('div', { class: 'row', style: 'justify-content:flex-start' }, el('button', { class: 'btn small' + (list.length ? '' : ' alt'), text: list.length ? 'Одолжить кота' : 'Нет подходящего кота', onclick: () => {
          if (!list.length){ Sound.play('soft'); return this.toast('Завтра попросит кто-нибудь другой.'); } ctx && ctx.close();
          this.pickCat(`Кто поедет к жителю: ${h.who}?`, list, id => { const r = Longplay.lendStart(h.id, id); if (r.error) return this.toast(r.error); Sound.play('blip'); this.toast(`${Cats.get(id).name} уехал в гости. Скоро вернётся!`); this.navDots && this.navDots(); }); } }))); }
    const ch = it.fr, i = Longplay.fstep(ch.id), s = ch.steps[i], st = Longplay.stepState(s);
    return el('div', { class: 'order friendcard' }, el('div', { class: 'who', text: `💛 ${ch.who} · ${'♥'.repeat(i)}${'♡'.repeat(ch.steps.length - i)}` }), el('div', { class: 'txt', text: s.t }),
      el('div', { class: 'muted', text: s.k === 'visit' ? `Нужен кот: ${st.need}.` : s.k === 'dish' ? `Блюдо: ${st.need}.` : st.need }),
      el('div', { class: 'row', style: 'justify-content:flex-start' }, el('button', { class: 'btn small' + (st.ok ? '' : ' alt'), text: st.ok ? 'Выполнить' : 'Пока не готово', onclick: () => {
        if (!st.ok){ Sound.play('soft'); return this.toast('Просьба подождёт — торопиться некуда.'); } ctx && ctx.close();
        this.longStep(s, id => this.longDone(Longplay.friendDo(ch.id, id), i + 1 >= ch.steps.length ? `${ch.who} — теперь лучший друг!` : `${ch.who} рад(а)!`)); } }),
        el('span', { class: 'muted', text: `  +${Longplay.B().step} 🪙` }))); },
  seasonCard(it, ctx){ const s = it.s, st = Longplay.stepState(s), ch = SEASON_CHAINS[Season.id()], done = Longplay.sdone().length;
    return el('div', { class: 'order seasoncard' }, el('div', { class: 'who', text: `🍂 ${ch.name} · ${done} из ${ch.steps.length}` }), el('div', { class: 'txt', text: s.t }),
      el('div', { class: 'muted', text: s.k === 'visit' ? `Нужен кот: ${st.need}.` : s.k === 'dish' ? `Блюдо: ${st.need}.` : st.need }),
      el('div', { class: 'row', style: 'justify-content:flex-start' }, el('button', { class: 'btn small' + (st.ok ? '' : ' alt'), text: st.ok ? 'Выполнить' : 'Пока не готово', onclick: () => {
        if (!st.ok){ Sound.play('soft'); return this.toast('Сезон длинный — успеется.'); } ctx && ctx.close();
        this.longStep(s, id => this.longDone(Longplay.seasonDo(it.i, id), done + 1 >= ch.steps.length ? `${ch.name}: всё сделано!` : 'Сезонное дело сделано!')); } }),
        el('span', { class: 'muted', text: `  +${Longplay.B().step} 🪙` }))); },
});
