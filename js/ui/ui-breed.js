/* Экран «Разведение»: пара, прогноз, рождение. Пункт 19: вынесено из ui.js без изменений поведения. Тексты игрока — только через textContent. */
Object.assign(UI, {
  // ---------- Разведение ----------
  pair: [null, null],
  /** Полировка C: пустая лежанка для свободного места родителя (рисует игра, без текста игрока). */
  emptyCushion(){ const O = THEME.outline; return `<svg viewBox="0 0 120 84" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="60" cy="73" rx="44" ry="6" fill="${O}" opacity=".12"/><path d="M16 58 Q14 40 36 38 H84 Q106 40 104 58 Q104 72 84 72 H36 Q16 72 16 58 Z" fill="#C9B8F0" stroke="${O}" stroke-width="3"/><path d="M27 52 Q29 46 40 46 H80 Q91 46 93 52 Q91 60 80 60 H40 Q29 60 27 52 Z" fill="#E4DAFB"/><path d="M30 49 Q40 47 52 47" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".8"/><path d="M36 66 H84" stroke="#fff" stroke-width="2" stroke-dasharray="3 4" stroke-linecap="round" opacity=".7"/><circle cx="60" cy="22" r="14" fill="#FFFDF6" stroke="${O}" stroke-width="3"/><path d="M60 15 V29 M53 22 H67" stroke="#5B4BC4" stroke-width="3.4" stroke-linecap="round"/></svg>`; },
  renderBreed(){
    const s = $('#scr-breed'), kids = [el('h2', { text: Tr('Разведение') })], c = this.coach('breed'); if (c) kids.push(c);
    this.pair = this.pair.map(id => { const x = id && Cats.get(id); return x && Breeding.canBreed(x) ? id : null; });
    const slot = i => { const id = this.pair[i], cat = id && Cats.get(id);
      const b = el('button', { class: 'pslot' + (cat ? ' full' : ''), onclick: () => this.pickCat(Tr('Выбери родителя'), Cats.adults().filter(x => x.id !== this.pair[1 - i]), cid => { this.pair[i] = cid; this.renderBreed(); }) });
      if (cat){ b.append(this.catArt(cat, 'pa'), el('div', { class: 'nm', text: cat.name })); }
      else b.append(svgBox('pempty', this.emptyCushion()), el('div', { text: Tr('выбрать кота') })); // полировка C: вместо голого «+» — пустая лежанка с плюсиком
      return b; };
    // монеты и день, свободные места (дополнение 1)
    const tut = Breeding.tutorialActive(), free = Places.free();
    kids.push(el('div', { class: 'daybar' }, el('span', { class: 'chip', text: Tr(`День {a}`, { a: gameDay() }) }), el('span', { class: 'chip', text: Tr(`Монеты: {coins}`, { coins: S.coins }) }),
      el('span', { class: 'chip' + (!tut && free < CONFIG.places.breedNeed ? ' warn' : ''), text: tut ? Tr('Обучение: места не нужны') : Tr(`Свободных мест: {free} из {a}`, { free, a: Places.total() }) })));
    kids.push(el('div', { class: 'pair' }, slot(0), el('div', { class: 'heart', text: '♥' }), slot(1)));
    const [A, B] = this.pair.map(id => id && Cats.get(id));
    if (A || B) kids.push(this.allelePanel(A, B));
    if (A && B){ const rk = Rel.kind(A, B);
      if (rk) kids.push(el('p', { class: 'muted', style: 'text-align:center;margin:6px 0 0', text: rk === 'friends' ? Tr(`♥ {name} и {name2} дружат — у друзей чаще рождается двойня.`, { name: A.name, name2: B.name }) : Tr(`{name} и {name2} немного дуются друг на друга. Котятам это не мешает.`, { name: A.name, name2: B.name }) }));
      kids.push(this.previewBox(A, B));
      const can = Places.canBreed();
      if (!can) kids.push(el('div', { class: 'limit', text: Places.noRoomText }));
      kids.push(el('div', { class: 'row' }, el('button', { class: 'btn big' + (can ? '' : ' off'), text: Tr('Скрестить'), onclick: () => this.doBreed() })));
      if (!can) kids.push(el('div', { class: 'row', style: 'margin-top:0' }, el('button', { class: 'btn small alt', text: Tr('Магазин декора'), onclick: () => this.openShop() }),
        el('button', { class: 'btn small alt', text: Tr('В кошатник'), onclick: () => this.show('home') })));
    } else kids.push(el('p', { class: 'muted', style: 'text-align:center', text: Tr('Выбери двух взрослых котов — покажу честный прогноз котят.') }));
    kids.push(el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Блокнот'), onclick: () => this.openNotebook() })));
    s.replaceChildren(...kids);
  },
  /** Ячейки аллелей обоих родителей прямо на экране разведения: ярко — проявленный, бледно — известный скрытый,
      «?» — загадка (нажми, чтобы записать догадку), пунктир — догадка. Только сведения игрока (playerView). */
  allelePanel(A, B){
    const vs = [A, B].map(c => c ? playerView(c) : null), t = el('table', { class: 'genes pairgenes' });
    t.append(el('tr', {}, el('th', { text: '' }), ...vs.map(v => el('th', { text: v ? v.name : '—' }))));
    for (const gid of GENE_IDS){ const G = GENES[gid], row = el('tr', {}, el('td', { class: 'gn', text: G.name }));
      vs.forEach((v, i) => { const td = el('td'); if (v){ const cat = i ? B : A;
          v.genes[gid].slots.forEach(sl => { const editable = sl.state === 'unknown' || sl.state === 'hypo';
            const sp = el('span', { class: 'slot ' + sl.state + (sl.sure ? ' sure' : '') + (editable ? ' click' : ''),
              text: sl.allele ? (sl.state === 'hypo' && !sl.sure ? '~' : '') + G.alleles[sl.allele].name : '?' });
            if (editable) sp.addEventListener('click', () => this.notebookPicker(cat, gid)); td.append(sp); }); }
        row.append(td); });
      t.append(row); }
    return el('details', { class: 'box allele', open: '' }, el('summary', { text: Tr('Ячейки генов родителей') }), t,
      el('p', { class: 'muted', style: 'font-size:12px;margin:6px 0 0', text: Tr('Ярко — проявленный ген, бледно — известный скрытый, «?» — загадка (нажми, чтобы записать догадку), пунктир — твоя догадка.') })); },
  previewBox(A, B){
    const useHypo = !!S.settings.useHypo, va = playerView(A, { useHypo }), vb = playerView(B, { useHypo }), pv = Genetics.previewPair(va, vb);
    const anyHypo = [A, B].some(c => S.notebook[c.id] && Object.keys(S.notebook[c.id]).length);
    const box = el('div', { class: 'box' }, el('h3', { text: Tr('Прогноз котят') }));
    const tg = el('input', { type: 'checkbox' }); tg.checked = useHypo;
    tg.addEventListener('change', () => { S.settings.useHypo = tg.checked; Save.schedule(); this.renderBreed(); });
    box.append(el('label', { class: 'toggle' }, tg, el('span', { text: Tr('Учитывать мои гипотезы') })));
    if (useHypo && anyHypo) box.append(el('div', { class: 'reveal', text: Tr('Если твои догадки верны — прогноз такой:') }));
    box.append(el('div', { class: 'muted', text: pv.precise ? Tr('Точный прогноз: все гены родителей известны.') : Tr('Примерно: часть генов — загадка. «≈» — оценка, в скобках — возможный разброс.') }));
    // превью возможных котят: самый вероятный + два из распределения (детерминированно)
    const top = {}, R = mulberry32(0xBEEF), prev = el('div', { class: 'prev', style: 'margin-top:6px' });
    for (const gid of GENE_IDS){ const L = pv.genes[gid].list; top[gid] = L.length ? L[0].pheno : va.pheno[gid]; }
    const phs = [top]; for (let t = 0; t < 30 && phs.length < 3; t++){ const ph = {};
      for (const gid of GENE_IDS){ const L = pv.genes[gid].list; if (!L.length){ ph[gid] = top[gid]; continue; } let r = R(), k = L[L.length - 1].pheno; for (const x of L){ r -= x.p; if (r < 0){ k = x.pheno; break; } } ph[gid] = k; }
      if (!phs.some(p => JSON.stringify(p) === JSON.stringify(ph))) phs.push(ph); }
    phs.forEach((ph, i) => { const d = el('div'); d.innerHTML = drawCat(ph, 9000 + i, { char: 'calm' }); d.append(el('div', { text: i ? Tr('возможный') : Tr('самый вероятный') })); prev.append(d); });
    box.append(prev);
    const t = el('table', { class: 'odds' }), pct = x => Math.round(x * 100);
    for (const gid of GENE_IDS){ const g = pv.genes[gid], td = el('td');
      if (g.contradiction) td.append(el('span', { class: 'odd', text: Tr('догадки противоречат фактам') }));
      else if (g.list.length === 1) td.append(el('span', { class: 'odd sure', text: Tr('точно: ') + phenoLabel(gid, g.list[0].pheno) }));
      else for (const x of g.list){ if (x.p < 0.005 && !g.exact) continue;
        const range = !g.exact && x.hi - x.lo > 0.02 ? ` (${pct(x.lo)}–${pct(x.hi)}%)` : '';
        td.append(el('span', { class: 'odd' + (useHypo && anyHypo ? ' hy' : ''), text: `${phenoLabel(gid, x.pheno)} ${g.exact ? '' : '≈'}${pct(x.p) || '<1'}%${range}` })); }
      t.append(el('tr', {}, el('td', { text: GENES[gid].name }), td)); }
    box.append(t);
    box.append(el('p', { class: 'muted', text: Tr(`Шанс редкого котёнка: {a}{b}%. Мутация: около {c}% на котёнка. В помёте {min}–{max} котёнка.`, { a: pv.precise ? '' : '≈', b: pct(pv.rare) || '<1', c: pct(pv.mutation), min: CONFIG.litter.min, max: CONFIG.litter.max }) }));
    return box;
  },
  async doBreed(){
    const r = Breeding.breed(this.pair[0], this.pair[1]); if (!r) return this.toast(Tr('Эти коты пока не могут'));
    if (r.error){ Sound.play('soft'); this.toast(r.error); return this.renderBreed(); } // правки 1.1: ушедший кот убирается из пары
    Sound.play('pop');
    if (S.flags.tutorial < 2) S.flags.tutorial = Orders.done('library1') ? TUTORIAL.done : Orders.done('breed_quiet') ? 2 : 1;
    Save.schedule();
    if (this.birthReveal && S.flags.tutorial >= TUTORIAL.done) await this.birthReveal(r); // Ядро 3: знакомство с котятами
    const { kittens, firsts } = r, reveals = r.reveals.filter(x => x.allele !== 'none');
    const muts = firsts.filter(f => f.gid && Genetics.isVisibleMutation(f.gid, f.pid)), breeds = firsts.filter(f => f.breed);
    if (reveals.length){ const g = reveals[0];
      await FX.celebrate(Tr('Семейная тайна!'), Tr(`{name} — {a}! Значит, {b} — тайные носители.`, { name: g.kitten.name, a: Genetics.phenoInfo(g.gid, g.allele).name.toLowerCase(), b: r.parents.map(p => p.name).join(Tr(' и ')) }), 'big', this.catArt(g.kitten, 'cel')); }
    for (const m of muts) await FX.celebrate(Tr('Мутация!'), `${m.cat.name}: ${Genetics.phenoInfo(m.gid, m.pid).name}. ${Genetics.phenoInfo(m.gid, m.pid).desc}`, 'big', this.catArt(m.cat, 'cel'));
    for (const b of breeds) await FX.celebrate(Tr('Новая порода!'), `${b.cat.name} — ${b.breed.name}. ${b.breed.desc}`, 'big', this.catArt(b.cat, 'cel'));
    // Рождение редкого или легендарного котёнка: особое окно с лучами и свой звук (не больше двух окон на помёт)
    const rares = r.kittens.map(k => [k, playerView(k).rarity]).filter(([, rr]) => rr.tier === 'rare' || rr.tier === 'legendary')
      .sort((a, b) => b[1].score - a[1].score).slice(0, 2);
    for (const [k, rr] of rares) await FX.celebrate(rr.tier === 'legendary' ? Tr('Легендарный котёнок!') : Tr('Редкий котёнок!'),
      rr.tier === 'legendary' ? Tr(`{name} {a} с золотой короной из шерсти. Такое бывает очень нечасто — покажи друзьям!`, { name: k.name, a: catG(k, 'родился', 'родилась') }) : Tr(`{name} — редкий котёнок со звёздным мехом.`, { name: k.name }),
      rr.tier, this.catArt(k, 'cel'), Tr('Почему: ') + rr.why.join(', '));
    r.celebratedRare = rares.length > 0;
    this.birthSheet(r); this.renderBreed();
  },
  birthSheet(r){
    const grid = el('div', { class: 'grid' });
    const rareCards = [];
    r.kittens.forEach((k, i) => { const art = this.catArt(k), tier = playerView(k).rarity.tier;
      const c = el('button', { class: 'card pop', style: `animation-delay:${i * .18}s`, onclick: () => this.openCat(k.id) }, art, el('div', { class: 'nm', text: k.name }), el('div', { class: 'rar ' + tier, text: playerView(k).rarity.name }));
      Juice.appear(art.firstElementChild, 120 + i * 180, 650); // котёнок «выпрыгивает» с растяжением
      setTimeout(() => { Sound.play('pop'); if (i === 0) Sound.catMeow(k, .7); }, 150 + i * 180); // одно мяуканье на весь помёт
      if (tier === 'rare' || tier === 'legendary') rareCards.push([c, i]);
      grid.append(c); });
    // Искры над редкими котятами в общем списке (особое окно уже показано выше)
    rareCards.forEach(([c, i], n) => setTimeout(() => { if (!c.isConnected) return; const [x, y] = Juice.center(c); if (!r.celebratedRare) Sound.play('rare'); FX.sparkle(x, y, 12, 60); FX.burst(x, y, 10); }, 300 + r.kittens.length * 180 + n * 700));
    const rev = []; const seen = new Set();
    for (const x of r.reveals.filter(x => x.allele !== 'none')){ const key = x.gid + x.allele; if (seen.has(key)) continue; seen.add(key);
      const who = r.reveals.filter(y => y.gid === x.gid && y.allele === x.allele).map(y => y.cat.name).join(Tr(' и '));
      rev.push(el('div', { class: 'reveal' }, el('div', { text: Tr(`Тайна раскрыта: {who} — носитель «{a}».`, { who, a: GENES[x.gid].alleles[x.allele].name }) }),
        el('button', { class: 'btn small', style: 'margin-top:6px', text: Tr('Путь гена в родословной'), onclick: () => this.openPedigree(x.kitten, { gid: x.gid, a: x.allele }) }))); }
    const tut = Breeding.tutorialActive();
    const sh = this.sheet(el('div', { class: 'title', text: r.kittens.length === 1 ? Tr('Родился котёнок!') : Tr(`Родились котята: {n}!`, { n: r.kittens.length }) }),
      el('div', { class: 'sub', text: tut ? Tr('В обучении котята вырастают сразу.') : Tr('Их уже можно рассматривать, называть и записывать догадки. Подрастут через 15–30 минут.') }),
      ...rev, grid, el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Ура!'), onclick: () => sh.close() })));
  },

});
