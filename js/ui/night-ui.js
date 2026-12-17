/* Пункт 22: «Ночные дела» — карточки на доске и маленькая сценка после дела (SVG из кода, без фильтров). Тексты — textContent. */
Object.assign(UI, {
  nightCard(j, ctx){ const list = Night.cats(j), need = Orders.needText(j.need);
    return el('div', { class: 'order nightcard n-' + j.when }, el('div', { class: 'who', text: `${j.from} · ${{ morning:'🌅', day:'☀', sunset:'🌇', night:'🌙', rain:'🌧' }[j.when]} ${j.name}` }),
      el('div', { class: 'txt', text: j.text }), el('div', { class: 'muted', text: Tr(`Нужен кот: {need}.`, { need }) }),
      el('div', { class: 'row', style: 'justify-content:flex-start' },
        el('button', { class: 'btn small' + (list.length ? '' : ' alt'), text: list.length ? Tr('Отправить кота') : Tr('Нет подходящего кота'), onclick: () => {
          if (!list.length){ Sound.play('soft'); return this.toast(Tr(`Нужен кот: {need}. Такой может родиться у пары с этим признаком.`, { need })); }
          ctx && ctx.close(); this.pickCat(Tr(`{name}: кто пойдёт?`, { name: j.name }), list, id => { const r = Night.do(j.id, id); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
            Sound.play('coin'); this.updateCoins && this.updateCoins(); this.nightScene(j, Cats.get(id), r); }); } }),
        el('span', { class: 'muted', text: `  +${Night.reward(j)} 🪙` }))); },
  /** Остальные дела — серым: когда бывают и когда можно повторить. */
  nightLater(){ const now = Date.now(), rest = NIGHT_JOBS.filter(j => !Night.ready(j, now)); if (!rest.length) return null;
    return el('details', { class: 'box nightlater' }, el('summary', { text: Tr(`Другие дела · {n}`, { n: rest.length }) }),
      ...rest.map(j => { const w = Night.wait(j, now);
        return el('div', { class: 'muted', text: Tr(`{name} — {a} · нужен кот: {b}`, { name: j.name, a: w ? Tr('сделано, снова через ') + Math.ceil(w / 36e5) + Tr(' ч') : Tr('бывает ') + Night.whenText(j), b: Orders.needText(j.need) }) }); })); },
  /** Сценка: небо по времени дела, крыши, кот и его рассказ. */
  nightScene(j, cat, r, note){ const O = THEME.outline, sky = { morning:['#FFD9B8', '#FFF1DA'], day:['#9ED8F5', '#E2F4FF'], sunset:['#F08A4B', '#F5C04A'], night:['#2B2350', '#4B3F7A'], rain:['#7C8DA6', '#B8C4D4'] }[j.when];
    const dark = j.when === 'night', u = 'ns' + (++_catUid);
    const art = [`<svg viewBox="0 0 320 150" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient></defs>`,
      `<rect width="320" height="150" rx="14" fill="url(#${u})"/>`,
      dark ? `<circle cx="262" cy="34" r="16" fill="#FFF3C4"/><circle cx="270" cy="29" r="14" fill="#4B3F7A"/>` + [[40, 24], [90, 40], [150, 18], [205, 44], [300, 70]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2" fill="#FFF3C4"/>`).join('') : '',
      j.when === 'rain' ? [20, 60, 100, 140, 180, 220, 260, 300].map((x, i) => `<path d="M${x} ${12 + (i % 3) * 14} l-5 12" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".7"/>`).join('') : '',
      !dark && j.when !== 'rain' ? `<circle cx="262" cy="${j.when === 'sunset' ? 92 : 36}" r="18" fill="#FFF3C4" opacity=".9"/>` : '',
      `<path d="M0 112 L0 82 L30 62 L60 82 L60 70 L95 46 L130 70 L130 86 L170 60 L210 86 L210 74 L250 52 L290 74 L290 90 L320 76 L320 112 Z" fill="${dark ? '#3A3160' : '#C98F5E'}" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/>`,
      [[22, 88], [100, 76], [180, 90], [262, 82]].map(([x, y]) => `<rect x="${x}" y="${y}" width="12" height="12" rx="2" fill="${dark ? '#F5C04A' : '#E2F4FF'}" stroke="${O}" stroke-width="2"/>`).join(''),
      `<rect x="0" y="110" width="320" height="40" fill="${dark ? '#2F3B5C' : '#8DBF6A'}"/><path d="M0 110 H320" stroke="${O}" stroke-width="2.5"/><ellipse cx="160" cy="132" rx="34" ry="6" fill="${O}" opacity=".18"/></svg>`].join('');
    const box = svgBox('nscene', art), c = this.catArt(cat, 'nscat'); let sh;
    sh = this.sheet(el('div', { class: 'title', text: `${j.name} · +${r.coins} 🪙` }), el('div', { class: 'nwrap' }, box, c), el('p', { text: r.text }),
      el('div', { class: 'muted', text: note || Tr(`Снова это дело можно будет сделать через {cooldownH} ч. Провалов не бывает.`, { cooldownH: Night.B().cooldownH }) }),
      el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Мур!'), onclick: () => sh.close() })));
    return sh; },
});
