/* «Мечта заводчика» — экран. Пункт 19: вынесено из ui/yadro-ui.js без изменений поведения. */
/* ===== Ядро 6: «Мечта заводчика» — блок на экране «Разведение» и окно выбора признаков ===== */
Object.assign(UI, {
  dreamBlock(){ const t = Dream.target(), pct = x => x >= .995 ? '100' : x >= .1 ? Math.round(x * 100) + '' : x >= .01 ? (x * 100).toFixed(1).replace('.', ',') : x > 0 ? '<1' : '0';
    if (!t) return el('div', { class: 'box dream empty' }, el('h3', { text: Tr('🌟 Мечта заводчика') }), el('p', { class: 'muted', text: Tr('Загадай, какого кота хочешь вывести: окрас, узор, глаза, черты — до 5 признаков. Покажу честный шанс по тому, что ты знаешь, лучшую пару и план.') }),
      el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Загадать мечту'), onclick: () => this.dreamEdit() })));
    const pr = Dream.progress(t), names = Object.entries(t).map(([g, p]) => ({ g, n: Genetics.phenoInfo(g, p).name, ok: pr.best && Cats.pheno(pr.best)[g] === p }));
    const box = el('div', { class: 'box dream' }, el('h3', { text: Tr('🌟 Мечта заводчика') }),
      el('div', { class: 'dchips' }, ...names.map(x => el('span', { class: 'dchip' + (x.ok ? ' ok' : ''), text: (x.ok ? '✓ ' : '') + x.n }))),
      el('div', { class: 'bar' }, el('i', { style: `width:${Math.round(pr.have / pr.need * 100)}%` })),
      el('div', { class: 'muted', text: pr.best ? Tr(`Ближе всех: {name} — {have} из {need}.`, { name: pr.best.name, have: pr.have, need: pr.need }) : Tr(`Пока ни у кого нет этих признаков.`) }));
    if (pr.done){ box.append(el('div', { class: 'dwin', text: Tr(`Мечта исполнилась: {name}!`, { name: pr.done.name }) }), el('div', { class: 'row' }, el('button', { class: 'btn big', text: Tr('Забрать награду'), onclick: () => {
        const r = Dream.claim(); if (r.error) return this.toast(r.error); Sound.play('fanfare'); FX.celebrate(Tr('Мечта исполнилась!'), Tr(`{name} — именно тот кот, о котором ты мечтал. +{a} и опыт династии. Можно загадать новую мечту!`, { name: r.cat.name, a: nw(r.coins, 'монета', 'монеты', 'монет') }), 'big', this.catArt(r.cat, 'cel')).then(() => this.renderBreed()); } })));
      return box; }
    const P = Dream.pairs(t, 3);
    if (!P.length) box.append(el('p', { class: 'dnote', text: Tr('Среди твоих котов пока нет пары, которая может дать такого котёнка. Смотри план ниже.') }));
    else { const b = P[0], wide = b.hi - b.lo > .02 && b.hi > b.lo * 1.5;
      box.append(el('div', { class: 'dpair' }, el('b', { text: Tr(`Лучшая пара: {name} × {name2}`, { name: b.A.name, name2: b.B.name }) }),
        el('div', { text: Tr(`Шанс на котёнка мечты: {a}%`, { a: pct(b.p) }) + (wide ? Tr(` (по твоим сведениям — от {a} до {b}%)`, { a: pct(b.lo), b: pct(b.hi) }) : '') + (b.p > 0 ? (Dream.litters(b.p) <= 30 ? Tr(` · в среднем ~{a} помёт(ов)`, { a: Dream.litters(b.p) }) : Tr(' · за один шаг долго — проще собрать признаки по частям (см. план)')) : '') }),
        el('button', { class: 'btn small', text: Tr('Выбрать эту пару'), onclick: () => { this.pair = [b.A.id, b.B.id]; this.renderBreed(); window.scrollTo({ top: 0, behavior: 'smooth' }); } })));
      if (P.length > 1) box.append(el('div', { class: 'muted', text: Tr('Ещё варианты: ') + P.slice(1).map(x => `${x.A.name} × ${x.B.name} — ${pct(x.p)}%`).join('; ') }));
      const adv = Dream.advice(b, t); if (adv.length || b.p < .01) box.append(el('div', { class: 'dadv' }, el('b', { text: adv.length ? Tr('Не хватает сведений — прогноз станет точнее, если проверить:') : Tr('Шанс пока очень мал.') }), ...adv.map(a => el('div', { text: '• ' + a.text })))); }
    box.append(el('details', { class: 'dplan' }, el('summary', { text: Tr('План на несколько поколений') }), ...Dream.plan(t).map((s, i) => el('div', { text: `${i + 1}. ${s}` }))),
      el('div', { class: 'row' }, el('button', { class: 'btn small alt', text: Tr('Изменить мечту'), onclick: () => this.dreamEdit() }), el('button', { class: 'btn small alt', text: Tr('Отказаться'), onclick: () => { Dream.clear(); this.renderBreed(); } })));
    return box; },
  dreamEdit(pre){ const cur = { ...(pre || Dream.target() || {}) }, rows = []; let sh; const count = el('div', { class: 'muted' }), upd = () => count.textContent = Tr(`Выбрано: {a} из {max}`, { a: Object.keys(cur).length, max: BALANCE.core.dream.max });
    for (const gid of GENE_IDS){ const ch = Dream.choices(gid); if (!ch.length) continue; const sel = el('select', { class: 'w6sel', 'aria-label': GENES[gid].name });
      sel.append(el('option', { value: '', text: Tr('не важно') })); ch.forEach(p => sel.append(el('option', { value: p, text: Genetics.phenoInfo(gid, p).name }))); sel.value = cur[gid] || '';
      sel.addEventListener('change', () => { if (sel.value){ if (!cur[gid] && Object.keys(cur).length >= BALANCE.core.dream.max){ sel.value = ''; return this.toast(Tr(`Не больше {a}.`, { a: nw(BALANCE.core.dream.max, 'признака', 'признаков', 'признаков') })); } cur[gid] = sel.value; } else delete cur[gid]; upd(); });
      rows.push(el('label', { class: 'setrow' }, el('span', { text: GENES[gid].name }), sel)); }
    upd(); sh = this.sheet(el('div', { class: 'title', text: Tr('Какого кота ты хочешь?') }), el('div', { class: 'sub', text: Tr('В списках — только признаки, которые ты уже встречал (они есть в Котопедии).') }), count, ...rows,
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Отмена'), onclick: () => sh.close() }), el('button', { class: 'btn', text: Tr('Загадать'), onclick: () => { const r = Dream.set(cur); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
        Sound.play('chime'); sh.close(); if (this.current !== 'breed') this.show('breed'); else this.renderBreed(); } })));
    return sh; },
  dreamFromNeed(need){ const t = {}; for (const [g, p] of Object.entries(need || {})) if (Dream.choices(g).includes(p)) t[g] = p; if (!Object.keys(t).length) return this.toast(Tr('Таких признаков ты ещё не встречал — мечту пока не загадать.')); this.dreamEdit(t); },
});
UI.breedExtras.unshift(() => UI.dreamBlock());
