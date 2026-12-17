/* Свои породы — экраны. Пункт 19: вынесено из ui/yadro-ui.js без изменений поведения. */
/* ===== Ядро 8: свои породы — карточка кота, регистрация, «Мои породы» в Котопедии ===== */
CODEX_TABS.splice(1, 0, ['mybreeds', Tr('Мои породы')]);
Object.assign(UI, {
  breedLine(cat){ const b = MyBreeds.ofCat(cat), can = !b && MyBreeds.canRegister(cat);
    if (!b && !can) return null;
    return el('div', { class: 'mybline' }, b ? el('div', {}, Tr('🏅 Порода: '), el('b', { text: `«${b.n}»` }), el('span', { class: 'muted', text: b.friend ? Tr(' — порода друга') : Tr(' — твоя порода') }))
      : el('div', { text: Tr('🧬 Три поколения подряд с одинаковыми признаками — можно зарегистрировать свою породу!') }),
      can ? el('button', { class: 'btn small', text: Tr('Зарегистрировать породу'), onclick: () => this.breedRegister(cat) }) : null); },
  breedRegister(cat){ const line = MyBreeds.lineTraits(cat), B = MyBreeds.B(), rk = g => { const i = Genetics.phenoInfo(g, line[g]); return (RARITY.points[i.rarity] || 0) + (i.mutant ? 9 : 0) + (GENES[g].kind === 'trait' ? 1 : 0); }, order = Object.keys(line).sort((x, y) => rk(y) - rk(x)), pick = new Set(order.slice(0, Math.max(B.min, Math.min(B.max, order.filter(g => rk(g) > 0).length)))); let sh;
    const name = el('input', { class: 'name', maxlength: String(B.nameMax), placeholder: Tr('Название породы') }), cnt = el('div', { class: 'muted' }), upd = () => cnt.textContent = Tr(`Признаков: {size} (нужно {min}–{max})`, { size: pick.size, min: B.min, max: B.max });
    const rows = order.map(g => [g, line[g]]).map(([g, p]) => { const cb = el('input', { type: 'checkbox' }); cb.checked = pick.has(g);
      cb.addEventListener('change', () => { if (cb.checked){ if (pick.size >= B.max){ cb.checked = false; return this.toast(Tr(`Не больше {a}.`, { a: nw(B.max, 'признака', 'признаков', 'признаков') })); } pick.add(g); } else pick.delete(g); upd(); });
      return el('label', { class: 'setrow' }, el('span', { text: `${GENES[g].name}: ${Genetics.phenoInfo(g, p).name}` }), cb); });
    upd(); sh = this.sheet(el('div', { class: 'title', text: Tr('Новая порода') }), el('div', { class: 'sub', text: Tr(`{name}, его родитель и дед (или бабушка) похожи по этим признакам. Выбери, что войдёт в породу, и придумай название.`, { name: cat.name }) }),
      cnt, ...rows, name, el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Отмена'), onclick: () => sh.close() }), el('button', { class: 'btn', text: Tr('Зарегистрировать'), onclick: () => {
        const r = MyBreeds.register(cat, name.value, [...pick]); if (r.error){ Sound.play('soft'); return this.toast(r.error); } sh.close(); Sound.play('fanfare');
        FX.celebrate(Tr('Новая порода!'), Tr(`«{n}»: {a}. Её видно в карточке кота, в Котопедии и в коде для друзей.`, { n: r.breed.n, a: MyBreeds.traitsText(r.breed.t) }), 'big', this.catArt(cat, 'cel')).then(() => this.openCat(cat.id, { quiet: true })); } })));
    return sh; },
});
(function(){ const oc = UI.openCat, rc = UI.renderCodex;
  UI.openCat = function(id, opts){ const r = oc.call(this, id, opts), cat = Cats.get(id), t = r && r.sh && r.sh.querySelector('.title'); if (t && cat){ const L = this.breedLine(cat); if (L) t.after(L); } return r; };
  UI.renderCodex = function(){ rc.call(this); if (this.codexTab !== 'mybreeds') return; const s = $('#scr-codex'), tabs = s.querySelector('.tabs'); if (!tabs) return;
    while (tabs.nextSibling) tabs.nextSibling.remove(); const L = MyBreeds.list(), B = MyBreeds.B();
    s.append(el('p', { class: 'muted', text: L.length ? Tr(`Твоих пород: {n} из {limit}.`, { n: L.length, limit: B.limit }) : Tr(`Своих пород пока нет. Если у кота, его родителя и деда (или бабушки) совпадают {min}–{max} видимых признака — в карточке кота появится кнопка «Зарегистрировать породу».`, { min: B.min, max: B.max }) }));
    const grid = el('div', { class: 'cdx' });
    L.forEach((b, i) => { const ph = Codex.samplePheno(b.t), n = Cats.list().filter(c => !c.myth && c.home !== 'guest' && MyBreeds.matches(c, b.t)).length;
      grid.append(el('div', { class: 'cdxe on' }, svgBox('art', drawCat(ph, 5150 + i * 11, { char: 'calm', uid: 'mb' + i })), el('div', { class: 'k', text: Tr('своя порода') }), el('div', { class: 'nm', text: b.n }),
        el('div', { class: 'hint', text: MyBreeds.traitsText(b.t) }), el('div', { class: 'muted', style: 'font-size:11px', text: Tr(`Котов этой породы у тебя: {n}`, { n }) }))); });
    if (L.length) s.append(grid); };
})();
