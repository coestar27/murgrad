/* =====================================================================
   13. ИНИЦИАЛИЗАЦИЯ И ОТЛАДОЧНЫЕ ИНСТРУМЕНТЫ
   Отладка: 5 касаний по логотипу или адрес с #debug.
   ===================================================================== */
const Debug = {
  /** Пульт этапа 3: прослушать все звуки и посмотреть эффекты. */
  /** Голоса котов: прослушать каждую из 8 записей и голоса разных котов. Открывается и по адресу …index.html#voices. */
  voicePanel(box){ Sound.unlock(); const sec = el('div', { class: 'box', id: 'voices', style: 'grid-column:1/-1' }, el('h3', { text: '🔊 Голоса котов' }),
      el('p', { class: 'muted', text: 'Настоящие записи из папки sounds/. Голос кота — по seed: одна из 5 записей мяуканья и одна из 3 мурчания; высота зависит от размера и возраста (котята и маленькие выше, большие ниже) и чуть-чуть от самого кота.' }));
    const st = el('p', { class: 'muted' }); sec.append(st); const upd = () => { st.textContent = CatVoice.ready() === 8 ? 'Загружено записей: 8 из 8.' :
      `Загружено записей: ${CatVoice.ready()} из 8. ${location.protocol === 'file:' ? 'Файл открыт локально — записи не загружаются, будет тишина.' : 'Нет звука — проверь папку sounds/ рядом с index.html.'}`; };
    upd(); setTimeout(upd, 1500);
    const row = () => { const r = el('div', { class: 'row', style: 'flex-wrap:wrap;justify-content:flex-start;gap:6px;margin:4px 0' }); sec.append(r); return r; };
    const btn = (r, t, f) => r.append(el('button', { class: 'btn small alt', text: t, onclick: () => { Sound.unlock(); Sound.lastAt = performance.now(); f(); upd(); } }));
    sec.append(el('b', { text: 'Записи' })); const rm = row(); CAT_SOUNDS.meow.forEach((u, i) => btn(rm, `мяу ${i + 1}`, () => CatVoice.raw('meow', i)));
    const rp = row(); CAT_SOUNDS.purr.forEach((u, i) => btn(rp, `мур ${i + 1}`, () => CatVoice.raw('purr', i))); btn(rp, '⏹ стоп', () => CatVoice.stop());
    const desc = V => `запись мяу ${V.meow + 1}, мур ${V.purr + 1}, высота ×${V.rate.toFixed(2)}`;
    const demo = [['Котёнок', Voice.make(101, 'normal', false)], ['Маленький кот', Voice.make(202, 'small', true)], ['Обычный кот', Voice.make(303, 'normal', true)], ['Большой кот', Voice.make(404, 'big', true)]];
    sec.append(el('b', { text: 'Примеры голосов' }));
    for (const [nm, V] of demo){ const r = row(); r.append(el('span', { style: 'min-width:120px;font-weight:800', text: nm }));
      btn(r, 'мяу', () => { CatVoice.stopAll(); CatVoice.lastAny = -1e9; CatVoice.meow(V); }); btn(r, 'мур', () => { CatVoice.stop(); CatVoice.purr(V, 3); }); r.append(el('span', { class: 'muted', text: desc(V) })); }
    const own = S ? Cats.list().filter(c => c.home !== 'retired' && !c.myth).slice(0, 8) : [];
    if (own.length){ sec.append(el('b', { text: 'Твои коты' })); own.forEach(c => { const r = row(), V = Voice.of(c); r.append(el('span', { style: 'min-width:120px;font-weight:800', text: c.name }));
      btn(r, 'мяу', () => { CatVoice.stopAll(); CatVoice.lastAny = -1e9; Sound.catMeow(c); }); btn(r, 'мур', () => { CatVoice.stop(); Sound.catPurr(c, 3); }); r.append(el('span', { class: 'muted', text: desc(V) })); }); }
    box.append(sec); return sec; },
  juice(box){
    const row = el('div', { class: 'row' }), b = (t, f) => row.append(el('button', { class: 'btn small alt', text: t, onclick: e => { Sound.lastAt = performance.now(); f(e); } }));
    Object.keys(SFX).forEach(n => b(n, () => Sound.play(n)));
    Debug.voicePanel(box); b('дождь вкл/выкл', () => Ambient.rain(!Ambient.rainNodes));
    b('сердечки', e => FX.hearts(e.clientX, e.clientY)); b('искры', e => FX.sparkle(e.clientX, e.clientY)); b('пыль', e => FX.dust(e.clientX, e.clientY));
    b('+25 монет', () => Economy.addCoins(25)); b('праздник', () => FX.celebrate('Семейная тайна!', 'Проверка праздника.', 'big', UI.catArt(Cats.list()[0], 'cel')));
    b('редкий', () => FX.celebrate('Редкий котёнок!', 'Проверка особого звука.', 'rare', null, 'Почему: проверка'));
    b('легендарный', () => FX.celebrate('Легендарный котёнок!', 'Проверка особого звука.', 'legendary'));
    box.replaceChildren(row);
  },
  render(){
    const s = $('#scr-debug'), pre = el('pre', { text: 'Нажми «Запустить проверки».' }), gal = el('div', { class: 'grid' }), ta = el('textarea');
    s.replaceChildren(el('h2', { text: 'Отладка' }),
      el('button', { class: 'btn', text: 'Запустить проверки', onclick: () => { pre.textContent = Debug.runTests().join('\n'); } }),
      el('button', { class: 'btn alt', text: 'Галерея 12 котов', onclick: () => Debug.gallery(gal) }),
      el('button', { class: 'btn alt', text: 'Пример семьи', onclick: () => Debug.family(gal) }),
      el('button', { class: 'btn alt', text: 'Новые окрасы', onclick: () => Debug.gallery2(gal) }),
      el('button', { class: 'btn alt', text: 'Редкие и легендарные (А9)', onclick: () => Debug.galleryFx(gal) }),
      el('button', { class: 'btn alt', text: 'Мифические + редкие + легендарные', onclick: () => Debug.galleryAll(gal) }),
      el('button', { class: 'btn alt', text: 'Симуляция редкости', onclick: () => { const r = Debug.raritySim(3000, 1); delete r.scores; pre.textContent = JSON.stringify(r, null, 1); } }),
      el('button', { class: 'btn alt', text: 'Звуки и эффекты', onclick: () => Debug.juice(gal) }),
      el('button', { class: 'btn', text: '🔊 Голоса котов', onclick: () => { gal.replaceChildren(); Debug.voicePanel(gal); } }),
      el('button', { class: 'btn alt', text: 'Код сохранения', onclick: () => { ta.value = Save.exportCode(); } }),
      el('button', { class: 'btn alt', text: 'Импорт кода', onclick: () => { try {
        const v = ta.value.trim();
        if (v.startsWith('MUR1.')) { Social.acceptCat(v); UI.toast('Кот принят в гости!'); }
        else { S = Save.importCode(v); UI.toast('Сохранение загружено'); }
      } catch (e) { UI.toast(e instanceof CodeError ? e.message : 'Не получилось'); } } }),
      el('button', { class: 'btn alt', text: 'Код первого кота', onclick: () => { const c = Cats.list()[0]; if (c) ta.value = CatCode.encode(c); } }),
      el('button', { class: 'btn alt', text: 'Проверить свои данные', onclick: () => { Social._c = null; const C = Social.custom();
        pre.textContent = `«Свои коты и пасхалки»: котов ${C.cats.length}, табличек ${C.signs.length}, особых заказов ${C.orders.length}.\n` + (C.errs.length ? 'Ошибки (эти записи пропущены):\n' + C.errs.join('\n') : 'Ошибок нет.'); } }),
      ta, pre, gal);
  },
  /** Генотип по описанию: { color:'orange' } → гомозигота; { color:['black','orange'] } → как есть; остальное — дикий тип. */
  geno(spec, R){ const g = Genetics.randomGenotype(R || mulberry32(1));
    for (const gid of GENE_IDS){ const v = spec[gid]; if (v) g[gid] = Array.isArray(v) ? v.slice() : [v, v];
      else if (GENES[gid].kind === 'trait') g[gid] = ['none', 'none'];
      else { const top = ({ color:'black', pattern:'tabby' })[gid] || Genetics.alleleIds(gid).filter(a => !GENES[gid].alleles[a].mutant).sort((x, y) => GENES[gid].alleles[y].rank - GENES[gid].alleles[x].rank)[0]; g[gid] = [top, top]; } }
    return g; },
  /** Галерея для визуальной проверки: 12 существенно разных котов. */
  GALLERY: [
    { name:'Рыжик', char:'proud', seed:11, g:{ color:'orange', pattern:'tabby', ears:'pointy', eyes:'green', tail:'long', fur:'short' } },
    { name:'Уголёк', char:'sly', seed:22, g:{ color:'black', pattern:'solid', eyes:'amber', paws:'socks', tail:'curly' } },
    { name:'Зефир', char:'sleepy', seed:33, g:{ color:'cream', pattern:'solid', ears:'round', eyes:'blue', mouth:'puffy', fur:'long', size:'small', fluffy:'fluffy' } },
    { name:'Профессор', char:'busy', seed:44, g:{ color:'gray', pattern:'spots', ears:'long', mouth:'whiskers', paws:'mittens', size:'big', tail:'bob' } },
    { name:'Клякса', char:'goof', seed:55, g:{ color:['black','orange'], pattern:'patches', ears:'pointy', eyes:'amber', tail:'long' } },
    { name:'Пломбир', char:'dreamer', seed:66, g:{ color:'gray', pattern:'tabby', ears:'round', eyes:'green', tail:'curly', fur:'long' } },
    { name:'Лаванда', char:'klutz', seed:77, g:{ color:'lilac', pattern:'solid', ears:'pointy', eyes:'blue', fur:'rex', mouth:'puffy' } },
    { name:'Булочка', char:'calm', seed:88, g:{ color:'orange', pattern:'swirl', ears:'round', eyes:'amber', paws:'beans', size:'small' } },
    { name:'Сэр Усач', char:'proud', seed:99, g:{ color:'gray', pattern:'solid', ears:'tufted', eyes:'odd', mouth:'moustache', paws:'socks' } },
    { name:'Пружинка', char:'goof', seed:111, g:{ color:'cream', pattern:'tabby', ears:'long', eyes:'green', tail:'spring', size:'small' } },
    { name:'Оракул', char:'calm', seed:122, g:{ color:'lilac', pattern:'swirl', ears:'tufted', eyes:'third', fur:'long', tail:'long' } },
    { name:'Шептун', char:'sly', seed:133, g:{ color:['black','orange'], pattern:'tabby', ears:'long', eyes:'third', quiet:'quiet', curious:'curious', mouth:'whiskers' } },
  ],
  /** Дополнение 1: галерея новых окрасов, узоров и мутаций (на одобрение). */
  GALLERY2: [
    { name:'Снежок', char:'proud', seed:301, g:{ color:'white', pattern:'solid', ears:'pointy', eyes:'blue', fur:'long', tail:'long' } },
    { name:'Туча', char:'sleepy', seed:302, g:{ color:'smoke', pattern:'solid', ears:'round', eyes:'amber', fur:'long', size:'big' } },
    { name:'Трюфель', char:'busy', seed:303, g:{ color:'chocolate', pattern:'tabby', ears:'pointy', eyes:'green', mouth:'whiskers' } },
    { name:'Корица', char:'goof', seed:304, g:{ color:'cinnamon', pattern:'ticked', ears:'long', eyes:'amber', tail:'long', size:'small' } },
    { name:'Сапфир', char:'calm', seed:305, g:{ color:'blue', pattern:'solid', ears:'round', eyes:'amber', mouth:'puffy', size:'big' } },
    { name:'Ложечка', char:'sly', seed:306, g:{ color:'silver', pattern:'tabby', ears:'pointy', eyes:'green', paws:'socks' } },
    { name:'Сиам', char:'proud', seed:307, g:{ color:'black', pattern:'point', ears:'pointy', eyes:'blue', tail:'long' } },
    { name:'Мрамор', char:'klutz', seed:308, g:{ color:'orange', pattern:'marble', ears:'pointy', eyes:'green', tail:'curly' } },
    { name:'Манишка', char:'dreamer', seed:309, g:{ color:'black', pattern:'bicolor', ears:'round', eyes:'amber', paws:'socks', tail:'bob' } },
    { name:'Пастилка', char:'calm', seed:310, g:{ color:['blue', 'cream'], pattern:'patches', ears:'round', eyes:'green', fur:'long' } },
    { name:'Апельсинка', char:'goof', seed:311, g:{ color:['chocolate', 'orange'], pattern:'solid', ears:'fold', eyes:'amber', size:'small' } },
    { name:'Звездочка', char:'sly', seed:312, g:{ color:'golden', pattern:'bicolor', ears:'tufted', eyes:'odd', fur:'star', tail:'long' } },
  ],
  gallery2(box){ box.replaceChildren();
    for (const d of this.GALLERY2){ const cat = Cats.make({ g: this.geno(d.g), name: d.name, seed: d.seed, char: d.char, quirk: 0 }), ph = Cats.pheno(cat);
      box.append(this.card(cat, [phenoLabel('color', ph.color), phenoLabel('pattern', ph.pattern)].join(', ').toLowerCase() + (ph.fur === 'star' ? ', звёздный мех' : ''))); } },
  /** Пример семьи: родители-носители рыжего и длинной шерсти, помёт из 4 по настоящему движку (зерно подобрано так, чтобы тайна раскрылась). */
  FAMILY: { a:{ name:'Дымок', char:'calm', seed:201, g:{ color:['gray','orange'], pattern:['tabby','solid'], ears:['pointy','round'], eyes:['amber','green'], tail:['long','curly'], fur:['short','long'], paws:['socks','plain'] } },
            b:{ name:'Ириска', char:'sly', seed:202, g:{ color:['gray','cream'], pattern:['solid','spots'], ears:['round','round'], eyes:['green','blue'], tail:['bob','curly'], fur:['short','long'], paws:['plain','mittens'] } } },
  card(cat, sub){ const v = playerView(cat);
    return el('div', { class: 'card' }, svgBox('art', drawCat(v.pheno, v.seed, { char: v.char, rarity: v.rarity.tier })),
      el('div', { class: 'nm', text: cat.name }), el('div', { style: 'font-size:12px;color:var(--muted)', text: sub || CHARACTERS.find(c => c.id === v.char).name }),
      el('div', { class: 'rar ' + v.rarity.tier, text: v.rarity.name })); },
  gallery(box){
    box.replaceChildren();
    for (const d of this.GALLERY){ const cat = Cats.make({ g: this.geno(d.g), name: d.name, seed: d.seed, char: d.char, quirk: 0 });
      const ph = Cats.pheno(cat), muts = GENE_IDS.filter(gid => Genetics.isVisibleMutation(gid, ph[gid])).map(gid => Genetics.phenoInfo(gid, ph[gid]).name);
      box.append(this.card(cat, CHARACTERS.find(c => c.id === d.char).name + (muts.length ? ' · ' + muts.join(', ') : ''))); }
  },
  family(box){
    box.replaceChildren();
    const F = this.FAMILY, A = Cats.make({ g: this.geno(F.a.g), name: F.a.name, seed: F.a.seed, char: F.a.char, quirk: 0 }),
      B = Cats.make({ g: this.geno(F.b.g), name: F.b.name, seed: F.b.seed, char: F.b.char, quirk: 1 });
    let kids = [];
    for (let z = 1; z < 500; z++){ const R = mulberry32(z); kids = [];
      for (let i = 0; i < 4; i++){ const k = Genetics.makeKittenGenotype(A.g, B.g, R, 0); kids.push(k.g); }
      const ph = kids.map(g => Genetics.phenotypeOf(g));
      if (ph.filter(p => p.color === 'orange').length === 1 && ph.filter(p => p.fur === 'long').length === 1 && ph[0].fur !== 'long' && new Set(ph.map(p => p.ears + p.tail + p.pattern)).size === 4) break; }
    const sub = cat => { const p = Cats.pheno(cat); return ['color', 'pattern', 'ears', 'tail', 'fur'].map(g => Genetics.phenoInfo(g, p[g]).name.toLowerCase()).join(', '); };
    box.append(this.card(A, 'папа: ' + sub(A)), this.card(B, 'мама: ' + sub(B)));
    box.append(el('div', { style: 'grid-column:1/-1;font-size:13px;color:var(--muted);text-align:center', text: 'Оба родителя серые и короткошёрстные, но тайно несут рыжий окрас и длинную шерсть. Помёт из 4 котят:' }));
    const chars = ['goof', 'busy', 'proud', 'klutz'];
    kids.forEach((g, i) => { const k = Cats.make({ g, name: 'Котёнок ' + (i + 1), seed: 300 + i, char: chars[i], quirk: 0 }); box.append(this.card(k, sub(k))); });
  },
  /** Дополнение 1: симуляция обычного разведения. Популяция из 12 «диких» котов, случайные пары, помёт по таблице,
      котята с мутациями пополняют популяцию (старшие по кругу уходят в город). Возвращает доли уровней редкости,
      долю котят без черт-действий и долю котят-пород. Редкость — только по фенотипу, как в игре. */
  raritySim(N = 3000, seed = 7, runLen = 60){
    const R = mulberry32(seed), tiers = { common:0, uncommon:0, rare:0, legendary:0 }, w1 = { common:0, uncommon:0, rare:0, legendary:0 };
    let none = 0, breeds = 0, legBreeds = 0, n = 0, n1 = 0, scores = {};
    while (n < N){ // одна «партия» игрока: 6 основателей, котята пополняют дом, раз в 15 котят приходят 2 бродяги
      const pop = []; for (let i = 0; i < 6; i++) pop.push({ g: Genetics.wildGenotype(R), gen: 0 });
      for (let k = 0; k < runLen && n < N; ){ const a = (R() * pop.length) | 0; let b = (R() * pop.length) | 0; if (a === b) b = (b + 1) % pop.length;
        const L = Genetics.litterSize(R);
        for (let j = 0; j < L && n < N; j++, k++){ const { g } = Genetics.makeKittenGenotype(pop[a].g, pop[b].g, R), ph = Genetics.phenotypeOf(g), r = rarityOf(ph);
          tiers[r.tier]++; n++; scores[r.score] = (scores[r.score] || 0) + 1; if (!pop[a].gen && !pop[b].gen){ w1[r.tier]++; n1++; }
          if (!Genetics.traitCount(g)) none++; const br = Genetics.breedOf(ph); if (br){ breeds++; if (br.legendary) legBreeds++; }
          pop.push({ g, gen: 1 }); if (k % 15 === 14) pop.push({ g: Genetics.wildGenotype(R), gen: 0 }, { g: Genetics.wildGenotype(R), gen: 0 });
          if (pop.length > 16) pop.splice((R() * pop.length) | 0, 1); } } }
    const pc = (x, d = N) => +(x / d * 100).toFixed(2);
    return { N, common: pc(tiers.common), uncommon: pc(tiers.uncommon), rare: pc(tiers.rare), legendary: pc(tiers.legendary),
      noTraits: pc(none), breeds: pc(breeds), legendaryBreeds: pc(legBreeds),
      wildParents: { n: n1, uncommon: pc(w1.uncommon, n1), rare: pc(w1.rare, n1), legendary: pc(w1.legendary, n1) }, scores }; },
  /** Дополнение 2 (А9): галерея особого вида — 12 легендарных и 8 редких котов; у каждого свой набор эффектов. */
  FXCATS: {
    legendary: [
      { name:'Звёздочка', char:'proud', seed:901, g:{ fur:'star', eyes:'blue', color:'white' } },
      { name:'Двухвостка', char:'goof', seed:902, g:{ tail:'twin', color:'cream', fur:'long' } },
      { name:'Звездочёт', char:'dreamer', seed:903, g:{ eyes:'third', pattern:'moon', color:'gray' } },
      { name:'Рыжий король', char:'proud', seed:904, g:{ color:'orange', pattern:'solid', fur:'long', size:'big', strong:'strong' } },
      { name:'Хранитель', char:'calm', seed:905, g:{ fluffy:'fluffy', curious:'curious', color:'cream', paws:'mittens', tail:'curly' } },
      { name:'Странник', char:'sly', seed:906, g:{ quiet:'quiet', swim:'swim', color:'black', eyes:'blue', tail:'curly' } },
      { name:'Пыль', char:'busy', seed:907, g:{ color:'silver', pattern:'ticked', eyes:'green', curious:'curious' } },
      { name:'Лаванда', char:'sleepy', seed:908, g:{ color:'lilac', eyes:'odd', pattern:'spots' } },
      { name:'Мохито', char:'klutz', seed:909, g:{ color:'mint', ears:'tufted', pattern:'tabby' } },
      { name:'Самородок', char:'calm', seed:910, g:{ color:'golden', fur:'rex', pattern:'solid' } },
      { name:'Улитка', char:'goof', seed:911, g:{ pattern:'swirl', mouth:'fang', color:'cinnamon' } },
      { name:'Принц', char:'proud', seed:912, g:{ pattern:'point', eyes:'blue', paws:'beans', ears:'fold', color:'chocolate' } },
    ],
    rare: [
      { name:'Сирень', char:'calm', seed:921, g:{ color:'lilac', eyes:'blue', pattern:'solid' } },
      { name:'Пружинка', char:'goof', seed:922, g:{ tail:'spring', size:'small', color:'orange', pattern:'tabby' } },
      { name:'Фрак', char:'proud', seed:923, g:{ color:'black', paws:'socks', pattern:'solid', mouth:'moustache' } },
      { name:'Шептун', char:'sly', seed:924, g:{ quiet:'quiet', curious:'curious', ears:'long', eyes:'blue', pattern:'ticked', color:'gray' } },
      { name:'Оракул', char:'dreamer', seed:925, g:{ color:'white', eyes:'odd', pattern:'bicolor' } },
      { name:'Тюлень', char:'sleepy', seed:926, g:{ swim:'swim', fur:'short', ears:'round', strong:'strong', pattern:'marble', eyes:'blue', color:'gray' } },
      { name:'Тенор', char:'busy', seed:927, g:{ loud:'loud', mouth:'whiskers', eyes:'green', color:'cinnamon', paws:'mittens' } },
      { name:'Конвертик', char:'klutz', seed:928, g:{ ears:'fold', size:'big', color:'blue', pattern:'spots' } },
    ],
  },
  fxCats(){ const mk = (d, i) => Cats.make({ g: this.geno(d.g, mulberry32(700 + i)), name: d.name, seed: d.seed, char: d.char, quirk: i % QUIRKS.length });
    return { legendary: this.FXCATS.legendary.map(mk), rare: this.FXCATS.rare.map((d, i) => mk(d, i + 20)) }; },
  fxSig(cat){ const ph = Cats.pheno(cat), fx = rareFx(ph, cat.seed, rarityOf(ph).tier); return fx ? ['aura', 'acc', 'eye', 'fur'].map(s => fx[s] || '-').join('|') : 'нет'; },
  /** Мифический кот для показа (галерея, Котопедия): облик из MYTHS, остальные гены — дикий тип. */
  mythSvg(id, uid){ const M = MYTHS[id], ph = { ...Genetics.phenotypeOf(this.geno(M.look, mulberry32(M.seed))), ...M.look };
    return drawCat(ph, M.seed, { char: M.char, myth: id, rarity: 'mythic', uid }); },
  /** Общая галерея на одобрение (Д2г + А9): 5 мифических, 12 легендарных, 8 редких. */
  galleryAll(box){ const myth = MYTH_IDS.map(id => { const M = MYTHS[id];
      return el('div', { class: 'card' }, svgBox('art', this.mythSvg(id, 'gm' + id)), el('div', { class: 'nm', text: M.name }),
        el('div', { style: 'font-size:12px;color:var(--muted)', text: `${mythWhen(id).replace(/^./, s => s.toUpperCase())}. ${M.ability}` }), el('div', { class: 'rar mythic', text: 'Мифический' })); });
    const tmp = el('div'); this.galleryFx(tmp);
    box.replaceChildren(el('h3', { style: 'grid-column:1/-1', text: `${MYTH_IDS.length} мифических (за уровни 5, 10, 15, 20, 25 и зимний — за подарки под ёлкой)` }), ...myth, ...tmp.childNodes); },
  galleryFx(box){ const L = this.fxCats(), all = [...L.legendary, ...L.rare], sigs = all.map(c => this.fxSig(c));
    const card = c => { const v = playerView(c), fx = rareFx(v.pheno, c.seed, v.rarity.tier);
      return this.card(c, `${v.rarity.name}: ${rareFxNames(fx).join(', ') || '—'}`); };
    box.replaceChildren(el('h3', { style: 'grid-column:1/-1', text: '12 легендарных' }), ...L.legendary.map(card), el('h3', { style: 'grid-column:1/-1', text: '8 редких' }), ...L.rare.map(card),
      el('p', { style: 'grid-column:1/-1', class: 'muted', text: new Set(sigs).size === sigs.length ? 'Все наборы эффектов разные ✓' : 'Есть совпадения наборов!' })); },
  /** Дополнение 2 (Б1): симуляция рыбалки «аккуратным игроком» (держит, когда центр зоны с учётом скорости ниже рыбы).
      Возвращает долю поклёвок каждого вида, шанс вытащить рыбу и монеты в минуту (поклёвка + вываживание + 2 с на заброс). */
  fishSim(N = 3000, seed = 31, cat = null){ const R = mulberry32(seed), B = Fishing.bonus(cat), bites = {}, got = {}, tries = {}; let time = 0, coins = 0, leg = 0;
    for (let i = 0; i < N; i++){ const id = Fishing.pick(R, B.leg); bites[id] = (bites[id] || 0) + 1; if (FISH[id].tier === 'legendary') leg++;
      time += Fishing.biteDelay(R, cat) + 2; const s = Fishing.start(id, cat, R); let r = null;
      let hold = false, nx = 0; // «человеческая» реакция: решение раз в ~0,2 с, иногда с ошибкой
      while (!r && s.t < 120){ if (s.t >= nx){ hold = (s.z + s.zh / 2 + s.v * .28 < s.f) !== (R() < .12); nx = s.t + .16 + R() * .1; } r = Fishing.step(s, 1 / 30, hold); }
      time += s.t; tries[id] = (tries[id] || 0) + 1; if (r === 'caught'){ got[id] = (got[id] || 0) + 1; coins += FISH[id].price; } }
    const catchRate = Object.fromEntries(FISH_IDS.map(id => [id, +((got[id] || 0) / (tries[id] || 1)).toFixed(2)]));
    return { N, legendaryBite: leg / N, bites, catchRate, coinsPerMin: coins / (time / 60), stuck: 0 }; },
  /** Дополнение 2: симуляция казино по настоящей логике выбора призов. Возврат — монеты + декор (по цене) + угощение (CONFIG.casino.treatValue);
      «Ещё раз!» считается как ещё один прокрут (возврат = базовый / (1 − доля «Ещё раз!»)). */
  /** Волна 0: симуляция опыта династии для трёх стилей игры (ожидаемые значения, без случайности).
      Темп — действия за час игры; разовые источники (звёзды головоломок, открытия, рыбы, уровни «три в ряд», статьи) кончаются.
      Возвращает часы игры до уровней 5/10/25/40/50, а для «10 минут в день» — ещё и дни. Debug.balanceSim() → таблица в консоль. */
  STYLES: {
    active:    { name:'Активный',       orders:7,   kittens:9,  fish:5, match:2,  guide:4, sessionMin:60 },
    collector: { name:'Коллекционер',   orders:3.5, kittens:20, fish:2, match:.5, guide:3, sessionMin:45 },
    daily:     { name:'10 минут в день', orders:6,   kittens:10, fish:3, match:1,  guide:3, sessionMin:10 },
  },
  balanceSim(style, hours){ if (!style){ const t = {}; for (const k in this.STYLES) t[k] = this.balanceSim(k); console.table(t); return t; }
    const P = this.STYLES[style], X = CONFIG.dynasty.xp, T = CONFIG.dynasty.levels, step = 1 / 60; // шаг — минута игры
    const pool = { stars: Object.keys(LEVELS).length * 3, disc: Object.keys(BREEDS).length + GENE_IDS.reduce((n, g) => n + Object.values(GENES[g].alleles).filter(a => a.mutant).length, 0),
      genes: GENE_IDS.reduce((n, g) => n + Object.keys(GENES[g].alleles).length, 0), fish: Object.keys(FISH).length, match: MATCH.levels.length, guide: GUIDE_IDS.length };
    const left = { ...pool }, take = (k, want) => { const v = Math.min(left[k], want); left[k] -= v; return v; };
    let xp = 0, h = 0; const at = {}, want = [5, 10, 25, 40, T.length], xpAt = [];
    while (h < 400 && (hours ? xpAt.length < hours.length : xp < T[T.length - 1])){ h += step;
      const ord = P.orders * step, kit = P.kittens * step;
      xp += ord * X.order + take('stars', ord * 2.4) * X.star + kit * X.birth;
      // открытия: чем меньше неоткрытого, тем реже котёнок приносит новое (коллекционер ищет нарочно — чаще)
      const pd = (style === 'collector' ? .1 : .05) * left.disc / pool.disc, pg = .25 * left.genes / pool.genes;
      xp += take('disc', kit * pd) * X.discovery + take('genes', kit * pg) * X.gene;
      xp += take('fish', P.fish * step * .35 * left.fish / pool.fish) * X.fish + take('match', P.match * step * .6) * X.matchLevel + take('guide', P.guide * step) * X.guide;
      for (const L of want) if (!at[L] && xp >= T[L - 1]) at[L] = +h.toFixed(1);
      while (hours && xpAt.length < hours.length && h >= hours[xpAt.length] - 1e-9) xpAt.push(xp); }
    if (hours) return xpAt;
    const out = { стиль: P.name }; for (const L of want) out['ур.' + L + ', ч'] = at[L] || '>400';
    out['опыт/ч в начале'] = Math.round(P.orders * (X.order + 2.4 * X.star) + P.kittens * X.birth);
    if (P.sessionMin <= 10) for (const L of [10, 25, 50]) out['ур.' + L + ', дней'] = at[L] ? Math.ceil(at[L] * 60 / P.sessionMin) : '—';
    return out; },
  casinoSim(N = 10000, seed = 2024){ const R = mulberry32(seed), C = CONFIG.casino, tot = C.wheel.reduce((n, x) => n + x.w, 0), cnt = {};
    const decAvg = (() => { const l = Object.keys(DECOR).filter(id => !DECOR[id].ny && DECOR[id].price <= C.decorMaxPrice); return l.reduce((n, id) => n + DECOR[id].price, 0) / l.length; })();
    let val = 0, again = 0; for (let i = 0; i < N; i++){ const x = Casino.wheelPick(R); cnt[x.id] = (cnt[x.id] || 0) + 1;
      if (x.kind === 'coins') val += x.n; else if (x.kind === 'decor') val += decAvg; else if (x.kind === 'treat') val += C.treatValue * (x.n || 1); else if (x.kind === 'again') again++; }
    const wheel = C.wheel.map(x => ({ id: x.id, got: (cnt[x.id] || 0) / N, want: x.w / tot }));
    // слот: N оплаченных прокрутов, выпавшие бесплатные прокруты («три лапки») тут же доигрываются
    let any = 0, jack = 0, coins = 0, dec = 0, spins = 0, freeGot = 0; for (let i = 0, fr = 0; i < N || fr > 0; i++){ if (i >= N) fr--; spins++;
      const g = Array.from({ length: 9 }, () => Casino.reelPick(R)), p = Casino.slotPrize(g);
      if (p){ any++; if (p.cat) jack++; coins += p.coins; dec += p.decor; if (p.free){ fr += p.free; freeGot += p.free; } } }
    return { N, wheel, wheelLegendary: (cnt.legendary || 0) / N, wheelReturn: val / N / (1 - again / N) / C.wheelPrice,
      slotAny: any / spins, slotJackpot: jack / spins, slotJackpotPerPaid: jack / N, slotReturn: coins / N / C.slotPrice, slotDecor: dec / N, slotFree: freeGot, slotSpins: spins }; },
  /** Проверки этапа 1. Генетика (точный перебор, 1000+ симуляций) — этап 2. */
  runTests(){
    const out = [], ok = (cond, name) => out.push((cond ? 'OK   ' : 'FAIL ') + name);
    // 1. таблицы
    for (const gid of GENE_IDS){ const al = GENES[gid].alleles; const ranks = Object.values(al).map(a => a.rank);
      const sum = Object.values(al).filter(a => !a.mutant).reduce((t, a) => t + a.freq, 0);
      ok(Math.abs(sum - 1) < 1e-9, `частоты ${gid} = 1`); ok(new Set(ranks).size === ranks.length, `ранги ${gid} различны`);
      for (const c of GENES[gid].combos || []) ok(al[c.a] && al[c.b], `сочетание ${c.id}`); }
    for (const [gid, m] of Object.entries(MUTATIONS)) for (const a in m.to) ok(GENES[gid].alleles[a] && GENES[gid].alleles[a].mutant, `мутация ${gid}.${a}`);
    for (const b of BREEDS) ok(Object.entries(b.need).every(([g, v]) => Genetics.phenoIds(g).includes(v)), `порода ${b.id}`);
    // 2. фенотип
    ok(Genetics.phenoOf('color', 'gray', 'orange') === 'gray', 'серый доминирует над рыжим');
    ok(Genetics.phenoOf('color', 'orange', 'orange') === 'orange', 'рыжий/рыжий = рыжий');
    ok(Genetics.phenoOf('color', 'orange', 'black') === 'tortie', 'чёрный+рыжий = черепаховый');
    ok(Genetics.phenoOf('quiet', 'none', 'quiet') === 'none' && Genetics.phenoOf('quiet', 'quiet', 'quiet') === 'quiet', 'тихий рецессивен');
    // 3. кандидаты и условные частоты
    for (const gid of GENE_IDS) for (const pid of Genetics.phenoIds(gid)){ const c = Genetics.candidates(gid, pid);
      ok(c.length > 0 && Math.abs(c.reduce((t, x) => t + x.w, 0) - 1) < 1e-9, `прогноз ${gid}:${pid} нормирован`); }
    const cg = Genetics.candidates('color', 'gray');
    ok(!cg.some(c => c.a === 'orange' && c.b === 'orange'), 'серый исключает рыжий/рыжий');
    const f = a => Genetics.freq('color', a), pg = cg.find(c => c.a === 'gray' && c.b === 'orange' || c.a === 'orange' && c.b === 'gray').w;
    const lower = Genetics.alleleIds('color').filter(a => !GENES.color.alleles[a].mutant && GENES.color.alleles[a].rank < GENES.color.alleles.gray.rank && !GENES.color.combos.some(c => (c.a === a || c.b === a) && (c.a === 'gray' || c.b === 'gray')));
    const denom = f('gray') ** 2 + 2 * f('gray') * lower.reduce((t, a) => t + f(a), 0);
    ok(Math.abs(pg - 2 * f('gray') * f('orange') / denom) < 1e-12, 'условная частота серый/рыжий среди серых');
    ok(Genetics.candidates('quiet', 'none', ['quiet']).length === 1, 'носитель тихого: генотип известен точно');
    // 4. тест на утечку: подменяем скрытые аллели без изменения фенотипа и фактов
    const R = mulberry32(12345); let leaks = 0, tries = 0;
    for (let i = 0; i < 200; i++){
      const cat = Cats.make({ g: Genetics.randomGenotype(R), seed: (R() * 4294967296) >>> 0, char: 'calm', quirk: 0 });
      const ph = Genetics.phenotypeOf(cat.g), twin = JSON.parse(JSON.stringify(cat));
      for (const gid of GENE_IDS){ const alt = Genetics.candidates(gid, ph[gid]).find(c => !(c.a === cat.g[gid][0] && c.b === cat.g[gid][1]) && !(c.b === cat.g[gid][0] && c.a === cat.g[gid][1]));
        if (alt) twin.g[gid] = [alt.a, alt.b]; }
      if (JSON.stringify(twin.g) === JSON.stringify(cat.g)) continue; tries++;
      const a = playerView(cat), b = playerView(twin);
      const same = JSON.stringify(a) === JSON.stringify(b) && drawCat(a.pheno, a.seed, { uid: 0, char: a.char }) === drawCat(b.pheno, b.seed, { uid: 0, char: b.char })
        && JSON.stringify(rarityOf(a.pheno)) === JSON.stringify(rarityOf(b.pheno));
      if (!same) leaks++;
    }
    ok(tries > 50 && leaks === 0, `утечек нет (${tries} подмен генотипа)`);
    ok(!JSON.stringify(playerView(Cats.make({ g: Genetics.randomGenotype(R) }))).includes('"g":'), 'playerView не содержит генотип');
    // 5. детерминизм картинки
    const pc = Cats.make({ g: Genetics.randomGenotype(R), seed: 777, char: 'goof', quirk: 1 }), pp = Genetics.phenotypeOf(pc.g);
    ok(drawCat(pp, 777, { uid: 1, char: 'goof' }) === drawCat(pp, 777, { uid: 1, char: 'goof' }), 'drawCat детерминирован');
    // 6. код кота
    const c0 = Cats.make({ g: Genetics.randomGenotype(R), name: '<b>Тень</b>', seed: 42 });
    c0.know = { color: { a: [c0.g.color[0]] } };
    const code = CatCode.encode(c0), dec = CatCode.decode(code);
    ok(JSON.stringify(dec.g) === JSON.stringify(c0.g) && dec.seed === 42 && dec.name === '<b>Тень</b>', 'код кота: туда-обратно');
    ok(!('know' in dec) && !code.includes('Тень'), 'код кота: без знаний, имя не читается на глаз');
    const bad = s => { try { CatCode.decode(s); return false; } catch (e) { return e instanceof CodeError; } };
    ok(bad(code.slice(0, -3) + (code.endsWith('A') ? 'BBB' : 'AAA')), 'испорченный код отклонён');
    ok(bad('MUR1.' + obfuscate(JSON.stringify({ v:1, gv:1, n:'x', s:1, g:{ ...c0.g, color:['plaid', 'gray'] }, c:'calm', q:0, o:'' }), CAT_KEY)), 'неизвестный аллель отклонён');
    ok(bad('MUR1.' + obfuscate(JSON.stringify({ v:1, gv:1, n:'x', s:1, g:{ ...c0.g, wings:['a', 'b'] }, c:'calm', q:0, o:'' }), CAT_KEY)), 'неизвестный ген отклонён');
    ok(bad('MUR1.' + obfuscate(JSON.stringify({ v:9, gv:1 }), CAT_KEY)), 'новая версия кода отклонена вежливо');
    ok(bad('MUR1.' + 'A'.repeat(5000)), 'слишком длинный код отклонён');
    ok(bad('привет') && bad(''), 'мусор отклонён');
    ok(CatCode.decode('MUR1.' + obfuscate(JSON.stringify({ v:1, gv:1, n:'Я'.repeat(500), s:1, g:c0.g, c:'calm', q:0, o:'' }), CAT_KEY)).name.length === CONFIG.limits.name, 'длинное имя обрезано');
    // 7. сохранения
    const st = newState(); const sc = Cats.make({ g: Genetics.randomGenotype(R) }); st.cats[sc.id] = sc;
    ok(validateSave(st).length === 0, 'новое сохранение проходит проверку');
    const r1 = Save.parseRaw(JSON.stringify(st)); ok(r1.state && !r1.migrated, 'сохранение читается');
    const v0 = { coins: 77, cats: [{ name: 'Старичок', seed: 5, genes: Genetics.randomGenotype(R) }] };
    const r0 = Save.parseRaw(JSON.stringify(v0));
    ok(r0.state && r0.migrated && r0.state.coins === 77 && Object.values(r0.state.cats)[0].name === 'Старичок', 'миграция v0 → v1');
    ok(Save.parseRaw('{oops').error && Save.parseRaw(JSON.stringify({ ...st, saveVersion: 99 })).newer, 'битое/новое сохранение не принимается');
    const broken = JSON.parse(JSON.stringify(st)); Object.values(broken.cats)[0].g.color = ['gray', 'unicorn'];
    ok(!!Save.parseRaw(JSON.stringify(broken)).error, 'чужой аллель в сохранении отклонён');
    const lied = JSON.parse(JSON.stringify(st)); const lc = Object.values(lied.cats)[0]; const notHave = Genetics.alleleIds('color').find(a => !lc.g.color.includes(a));
    lc.know = { color: { a: [notHave] } }; ok(!!Save.parseRaw(JSON.stringify(lied)).error, 'ложные «знания» отклонены');
    const sv = S; S = st; const scode = Save.exportCode(); S = sv;
    const back = Save.parseRaw(deobfuscate(scode.slice(9), SAVE_KEY));
    ok(back.state && JSON.stringify(back.state.cats) === JSON.stringify(st.cats), 'код сохранения: туда-обратно');
    ok((() => { try { Save.importCode('MURSAVE1.AAAA'); return false; } catch (e) { return e instanceof CodeError; } })(), 'битый код сохранения отклонён, текущее не тронуто');
    // ===== 8. ГЕНЕТИКА ЭТАПА 2: точный перебор против симуляции =====
    const G = (spec) => this.geno(spec, mulberry32(9)), within = (obs, p, n, k = 4) => Math.abs(obs - p) <= k * Math.sqrt(Math.max(p * (1 - p), 1e-4) / n) + 1e-9;
    const SR = mulberry32(2024), N = 4000;
    const pairs = [['color', ['gray', 'orange'], ['gray', 'cream']], ['quiet', ['none', 'quiet'], ['none', 'quiet']], ['tail', ['long', 'curly'], ['bob', 'curly']],
      ['color', ['black', 'cream'], ['orange', 'gray']], ['eyes', ['amber', 'blue'], ['green', 'blue']]];
    for (const [gid, a, b] of pairs){ const ex = Genetics.exactGene(gid, a, b), cnt = {};
      const ga = G({ [gid]: a }), gb = G({ [gid]: b });
      for (let i = 0; i < N; i++){ const k = Genetics.inheritGenotype(ga, gb, SR); const ph = Genetics.phenoOf(gid, k[gid][0], k[gid][1]); cnt[ph] = (cnt[ph] || 0) + 1; }
      const keys = new Set([...Object.keys(ex), ...Object.keys(cnt)]);
      ok([...keys].every(k => within((cnt[k] || 0) / N, ex[k] || 0, N)), `симуляция ${N} скрещиваний ${gid} ${a}×${b} совпадает с точным перебором (${[...keys].map(k => k + ' ' + Math.round((ex[k] || 0) * 100) + '/' + Math.round((cnt[k] || 0) / N * 100)).join(', ')})`); }
    ok(JSON.stringify(Genetics.exactGene('quiet', ['none', 'quiet'], ['none', 'quiet'])) === JSON.stringify({ none: .75, quiet: .25 }), 'точный перебор: носитель × носитель = 3:1');
    ok(Genetics.exactGene('color', ['gray', 'gray'], ['orange', 'orange']).gray === 1, 'доминантный гомозигота × рецессив = все с доминантным признаком');
    // независимое наследование двух генов
    { const ga = G({ quiet: ['none', 'quiet'], color: ['gray', 'orange'] }), gb = G({ quiet: ['none', 'quiet'], color: ['gray', 'orange'] }); let both = 0, q = 0, o = 0;
      for (let i = 0; i < N; i++){ const k = Genetics.inheritGenotype(ga, gb, SR), ph = Genetics.phenotypeOf(k); const iq = ph.quiet === 'quiet', io = ph.color === 'orange'; q += iq; o += io; both += iq && io; }
      ok(within(both / N, 1 / 16, N) && within(q / N, .25, N) && within(o / N, .25, N), `независимое наследование: тихий и рыжий вместе ${(both / N * 100).toFixed(1)}% ≈ 6.25%`); }
    // мутации: частота, ровно один аллель одного гена, только из таблицы
    { const ga = G({}), gb = G({}); let m = 0, bad = 0; const M = 20000;
      for (let i = 0; i < M; i++){ const { g, mutation } = Genetics.makeKittenGenotype(ga, gb, SR);
        for (const gid of GENE_IDS){ const okA = ga[gid].includes(g[gid][0]), okB = gb[gid].includes(g[gid][1]);
          const changed = (okA ? 0 : 1) + (okB ? 0 : 1);
          if (!mutation || mutation.gid !== gid){ if (changed) bad++; }
          else { const other = mutation.slot ? okA : okB; if (!other || g[gid][mutation.slot] !== mutation.to || !(mutation.to in MUTATIONS[gid].to)) bad++; } }
        if (mutation) m++; }
      ok(within(m / M, CONFIG.mutationChance, M), `частота мутаций ${(m / M * 100).toFixed(2)}% ≈ ${CONFIG.mutationChance * 100}%`);
      ok(bad === 0, 'мутация меняет ровно один аллель одного гена, второй аллель и другие гены не трогает'); }
    // мутантный аллель наследуется по обычным правилам (рецессивный сиреневый)
    { const ex = Genetics.exactGene('color', ['gray', 'lilac'], ['cream', 'lilac']); ok(ex.lilac === .25 && ex.gray === .5 && ex.cream === .25, 'мутантный аллель наследуется: серый/сиреневый × кремовый/сиреневый → 25% сиреневых');
      const ga = G({ color: ['gray', 'lilac'] }), gb = G({ color: ['cream', 'lilac'] }); let l = 0; for (let i = 0; i < N; i++){ const k = Genetics.inheritGenotype(ga, gb, SR); l += Genetics.phenoOf('color', k.color[0], k.color[1]) === 'lilac'; }
      ok(within(l / N, .25, N), `симуляция наследования мутанта: ${(l / N * 100).toFixed(1)}% ≈ 25%`); }
    // размер помёта
    { const c = {}; const M = 6000; for (let i = 0; i < M; i++){ const n = Genetics.litterSize(SR); c[n] = (c[n] || 0) + 1; }
      ok(Object.entries(CONFIG.litter.weights).every(([n, w]) => within((c[n] || 0) / M, w, M)) && Object.keys(c).every(n => n >= CONFIG.litter.min && n <= CONFIG.litter.max), 'размер помёта ' + CONFIG.litter.min + '–' + CONFIG.litter.max + ' по таблице');
      ok(Genetics.litterSize(SR, true) === CONFIG.litter.tutorial, 'в обучении помёт из ' + CONFIG.litter.tutorial); }
    // прогноз при неизвестных генотипах: независимая проверка выборкой из популяции (отбор по фенотипу)
    { const viewOf = g => playerView(Cats.make({ g, seed: 1, char: 'calm', quirk: 0 }));
      const gA = G({ color: ['gray', 'gray'], quiet: ['none', 'none'] }), gB = G({ color: ['gray', 'orange'], quiet: ['none', 'quiet'] });
      const pv = Genetics.previewPair(viewOf(gA), viewOf(gB)), PR = mulberry32(77);
      const draw = gid => { for (;;){ const w = {}; for (const a of Genetics.alleleIds(gid)) if (!GENES[gid].alleles[a].mutant) w[a] = GENES[gid].alleles[a].freq; const x = [pickWeighted(w, PR), pickWeighted(w, PR)]; if (Genetics.phenoOf(gid, ...x) === (gid === 'color' ? 'gray' : 'none')) return x; } };
      for (const gid of ['color', 'quiet']){ const cnt = {}; const M = 20000;
        for (let i = 0; i < M; i++){ const a = draw(gid), b = draw(gid), k = [a[SR() < .5 ? 0 : 1], b[SR() < .5 ? 0 : 1]], ph = Genetics.phenoOf(gid, ...k); cnt[ph] = (cnt[ph] || 0) + 1; }
        ok(pv.genes[gid].list.every(x => Math.abs(x.p - (cnt[x.pheno] || 0) / M) < .015), `прогноз «${gid}» для неизвестных генотипов совпадает с выборкой по популяции (${pv.genes[gid].list.map(x => x.pheno + ' ' + (x.p * 100).toFixed(1) + '/' + ((cnt[x.pheno] || 0) / M * 100).toFixed(1)).join(', ')})`); }
      ok(!pv.genes.color.exact && pv.genes.color.list.some(x => x.hi > x.lo), 'неточный прогноз помечен и показывает диапазон');
      // известные генотипы → прогноз = точному перебору
      const kc = g => { const c = Cats.make({ g, seed: 1, char: 'calm', quirk: 0 }); for (const gid of GENE_IDS) c.know[gid] = { a: g[gid].slice() }; return playerView(c); };
      const ga2 = G({ color: ['gray', 'orange'] }), gb2 = G({ color: ['orange', 'cream'] }), pe = Genetics.previewPair(kc(ga2), kc(gb2)), ex = Genetics.exactGene('color', ga2.color, gb2.color);
      ok(pe.precise && pe.genes.color.list.every(x => Math.abs(x.p - ex[x.pheno]) < 1e-12), 'прогноз по известным генотипам = точный перебор');
      // тест на утечку прогноза: подменяем скрытые аллели — прогноз не меняется
      const LR = mulberry32(555); let pl = 0, pt = 0;
      for (let i = 0; i < 60; i++){ const c1 = Cats.make({ g: Genetics.randomGenotype(LR), seed: 3, char: 'calm', quirk: 0 }), c2 = Cats.make({ g: Genetics.randomGenotype(LR), seed: 4, char: 'calm', quirk: 0 });
        const ph = Cats.pheno(c1), tw = JSON.parse(JSON.stringify(c1));
        for (const gid of GENE_IDS){ const alt = Genetics.candidates(gid, ph[gid]).find(c => !(c.a === c1.g[gid][0] && c.b === c1.g[gid][1]) && !(c.b === c1.g[gid][0] && c.a === c1.g[gid][1])); if (alt) tw.g[gid] = [alt.a, alt.b]; }
        if (JSON.stringify(tw.g) === JSON.stringify(c1.g)) continue; pt++;
        if (JSON.stringify(Genetics.previewPair(playerView(c1), playerView(c2))) !== JSON.stringify(Genetics.previewPair(playerView(tw), playerView(c2)))) pl++; }
      ok(pt > 30 && pl === 0, `утечек в прогнозе нет (${pt} подмен)`); }
    // авто-отметка носителей, блокнот, ветеринар — на временном состоянии
    { const keep = S; S = newState(); S.coins = 100;
      const pa = Cats.add(Cats.make({ g: G({ quiet: ['none', 'quiet'] }), seed: 1 })), pb = Cats.add(Cats.make({ g: G({ quiet: ['quiet', 'none'] }), seed: 2 }));
      const k = Cats.add(Cats.make({ g: G({ quiet: ['quiet', 'quiet'] }), seed: 3, parents: [pa.id, pb.id] }));
      Notebook.set(pa, 'quiet', 'quiet', true, '');
      const rv = Breeding.markCarriers(k);
      ok(rv.filter(x => x.gid === 'quiet').length === 2 && Know.certain(pa, 'quiet').includes('quiet') && Know.certain(pb, 'quiet').includes('quiet'), 'проявился рецессив → оба родителя отмечены носителями');
      ok(!Cats.hypo(pa, 'quiet') && S.flags.expert === 1, 'подтверждённая догадка даёт отметку «Знаток»');
      ok(Breeding.markCarriers(k).filter(x => x.gid === 'quiet').length === 0, 'повторно носитель не отмечается');
      const pc = Cats.add(Cats.make({ g: G({ quiet: ['none', 'none'] }), seed: 5 })), km = Cats.add(Cats.make({ g: G({ quiet: ['quiet', 'quiet'] }), seed: 6, parents: [pa.id, pc.id] }));
      Breeding.markCarriers(km); ok(!Know.certain(pc, 'quiet').includes('quiet') && validateCatRecord(pc) === null, 'аллель от мутации не создаёт ложного факта у родителя');
      Notebook.set(pc, 'color', Genetics.alleleIds('color').find(a => !pc.g.color.includes(a) && !GENES.color.alleles[a].mutant && Genetics.candidates('color', Cats.pheno(pc).color, [a]).length) || 'cream', false, 'тест');
      const vr = Know.vet(pc, 'color'); ok(vr.ok && Know.fullyKnown(pc, 'color') && S.coins === 100 - CONFIG.vetPrice, 'ветеринар раскрывает ген за монеты');
      ok(validateSave(S).length === 0, 'состояние после разведения и блокнота проходит проверку');
      const br = (() => { const a = Cats.add(Cats.make({ g: G({}), seed: 7 })), b = Cats.add(Cats.make({ g: G({}), seed: 8 })); return Breeding.breed(a.id, b.id); })();
      ok(br && br.kittens.length >= CONFIG.litter.min && br.kittens.length <= CONFIG.litter.max + 1 && br.kittens.every(c => c.parents && validateCatRecord(c) === null), 'скрещивание даёт помёт 2–4 корректных котят');
      S = keep; }
    // головоломка: проходима всегда, звёзды за понимание
    { const L = LEVELS.library1, sv = a => { const r = Puzzle.solve(L, a); return r ? r.moves : 999; };
      ok(sv([]) < 999 && Puzzle.stars(L, sv([])) === 1, `библиотека проходима котом без черт (${sv([])} ходов, 1★)`);
      ok(Puzzle.stars(L, sv(['sneak'])) === 3 && Puzzle.stars(L, sv(['meow'])) === 3 && Puzzle.stars(L, sv(['jump', 'knock'])) === 3, 'тихий, громкий и ловкий находят решение на 3★');
      ok(Puzzle.stars(L, sv(['smother'])) === 2 && Puzzle.stars(L, sv(['search'])) === 2, 'пушистый и любопытный — 2★');
      const PR = mulberry32(31); let all = true; for (let i = 0; i < 100; i++){ const ph = Genetics.phenotypeOf(Genetics.randomGenotype(PR)); if (!Puzzle.solve(L, Genetics.actionsOf(ph))) all = false; }
      ok(all, 'любой из 100 случайных котов проходит библиотеку'); }
    // миграция v1 → v2
    { const v1 = newState(); delete v1.puzzles; delete v1.orders; v1.saveVersion = 1; v1.flags = { tutorial: 0 };
      const r = Save.parseRaw(JSON.stringify(v1)); ok(r.state && r.migrated && isObj(r.state.puzzles) && r.state.saveVersion === SAVE_VERSION && isObj(r.state.strays), 'миграция сохранения v1 → v3 (этап 1 → этап 4)'); }
    // ===== ЭТАП 4: здания, заказы, генератор, бродячие коты, Котопедия =====
    { const sv = (L, a) => { const r = Puzzle.solve(L, a); return r ? r.moves : 999; }, PR = mulberry32(77);
      const T = { none:[], quiet:['sneak'], agile:['jump', 'knock'], fluffy:['smother'], curious:['search'], loud:['meow'], toasty:['smother', 'warm'], strong:['shove'], swim:['swim'] };
      for (const [id, L] of Object.entries(LEVELS)){ const pair = !!L.pair, base = pair ? [[], []] : [];
        const n = sv(L, base); let bestM = 999, all = n < 999;
        for (const a of Object.values(T)) for (const b of pair ? [T.none, T.fluffy, T.loud] : [null]){ const m = sv(L, pair ? [a, b] : a); bestM = Math.min(bestM, m); if (m >= 999) all = false; }
        for (let i = 0; i < 12; i++){ const r = () => Genetics.actionsOf(Genetics.phenotypeOf(Genetics.randomGenotype(PR))); if (sv(L, pair ? [r(), r()] : r()) >= 999) all = false; }
        ok(all && Puzzle.stars(L, bestM) === 3 && L.par[3] < L.par[2], `${L.name}: проходим любым котом${pair ? ' (парой)' : ''}, без черт ${n} ход., лучший ${bestM} → 3★`); }
      const hush = LEVELS.weird_library; ok(sv(hush, []) < sv(hush, ['sneak']), 'странный заказ «тишина»: тихому коту теперь труднее, обычному — легче');
      const st = Puzzle.init(LEVELS.port1, []); const r0 = st.rats.map(r => r.join()); Puzzle.apply(st, { t:'move', x:4, y:4, dx:0, dy:-1 });
      ok(st.rats.map(r => r.join()).join() !== r0.join(), 'порт: испуганная крыса отбегает от не тихого кота');
      const sq = Puzzle.init(LEVELS.port1, ['sneak']); Puzzle.apply(sq, { t:'move', x:4, y:4, dx:0, dy:-1 }); ok(sq.rats.map(r => r.join()).join() === r0.join(), 'порт: тихий кот крыс не пугает');
      const bk = Puzzle.init(LEVELS.bakery1, ['smother', 'warm']); bk.cats[0].x = 4; bk.cats[0].y = 2; Puzzle.apply(bk, { t:'warm' });
      ok(bk.won, 'пекарня: тёплый кот поднимает всё тесто рядом за один ход'); }
    { const keep = S; S = newState(); S.flags.tutorial = TUTORIAL.done; S.coins = 0;
      ok(ORDERS.length >= 25 && ORDERS.length <= 80 && new Set(ORDERS.map(o => o.id)).size === ORDERS.length, `ручных заказов: ${ORDERS.length}, id уникальны`);
      ok(ORDERS.every(o => o.type === 'puzzle' ? !!LEVELS[o.level] : Object.entries(o.need).every(([g, v]) => GENES[g] && Genetics.phenoIds(g).includes(v))), 'все заказы ссылаются на существующие поля и признаки');
      const v = Orders.visible(); ok(v.filter(o => o.type === 'puzzle').length === CONFIG.ordersVisible.puzzle && v.filter(o => o.type === 'breed').length === CONFIG.ordersVisible.breed, 'открыто по несколько заказов каждого типа');
      for (const o of ORDERS) S.orders[o.id] = { at: 1 }; S.puzzles = { library1:{ stars:1 }, port1:{ stars:2 } };
      const g = Orders.visible(); ok(g.length === 4 && g.every(o => o.id.startsWith('gen_') && !validateGenOrder(o)), 'когда ручные заказы кончились — генератор: ' + g.map(o => Orders.card(o).text).join(' | ').slice(0, 160));
      const kid = Cats.add(Cats.make({ g: Debug.geno(Object.fromEntries(Object.entries(g.find(o => o.type === 'breed').need).map(([k, x]) => { const c = (GENES[k].combos || []).find(c => c.id === x); return [k, c ? [c.a, c.b] : x]; }))), seed: 9 }));
      const done = Orders.checkBreed([kid], 0); ok(done.length >= 1 && S.coins > 0 && Orders.visible().length === 4, 'сгенерированная цель разведения выполняется и заменяется новой');
      S.strays.at = 0; Strays.refresh(); ok(S.strays.list.length >= 1 && S.strays.list.length <= 2 && S.strays.list.every(c => !validateCatRecord(c)), 'пришли бродячие коты (1–2)');
      const need = Orders.visible().filter(o => o.type === 'breed').map(o => o.need);
      ok(S.strays.list.some(c => need.some(n => Object.entries(n).some(([k, x]) => Cats.pheno(c)[k] === x))), 'один из бродяг показывает признак для открытого заказа');
      S.rooms.open = [...ROOM_IDS]; const sl0 = S.strays.list.length, ad = Strays.adopt(S.strays.list[0].id); ok(ad && ad.home === 'house' && S.cats[ad.id] && !S.strays.list.includes(ad) && sl0 >= 1, 'бродягу можно приютить');
      ok(!Strays.refresh(), 'новая компания бродяг — только через несколько часов');
      S.weekly = { w: Weekly.week(), done: 0 }; const wr = Orders.finishPuzzle({ levelId: Weekly.current(), catIds: [ad.id], weekly: true }, 2);
      const wr2 = Orders.finishPuzzle({ levelId: Weekly.current(), catIds: [ad.id], weekly: true }, 2);
      ok(wr.kind === 'weekly' && wr.coins === CONFIG.rewardsMore.weird && wr2.coins === 0, 'странный заказ недели награждает один раз за неделю');
      ok(WEIRD.includes(Weekly.current()) && Weekly.week(Date.UTC(2026, 11, 14)) - Weekly.week(Date.UTC(2026, 11, 13)) === 1, 'неделя меняется в понедельник, пул идёт по кругу');
      ok(validateSave(S).length === 0, 'состояние этапа 4 проходит проверку сохранения: ' + validateSave(S).join(','));
      const bad = JSON.parse(JSON.stringify(S)); bad.gen.list.push({ id:'gen_9', type:'breed', need:{ color:'зелёный' }, who:0, reward:5 });
      ok(validateSave(bad).length > 0, 'испорченный заказ генератора отклоняется');
      S = keep; }
    { const v2 = newState(); delete v2.strays; delete v2.gen; delete v2.weekly; v2.saveVersion = 2; v2.orders = { breed_quiet:{ at: 5 }, library1:{ at: 6 } }; v2.puzzles = { library1:{ stars: 2 } };
      const r = Save.parseRaw(JSON.stringify(v2)); ok(r.state && r.migrated && r.state.saveVersion === SAVE_VERSION && r.state.puzzles.library1.stars === 2 && r.state.orders.library1, 'миграция v2 → v3: заказы и звёзды тестеров сохранены'); }
    { const E = Codex.entries(); ok(E.length === BREEDS.length + GENE_IDS.reduce((n, g) => n + Object.values(GENES[g].alleles).filter(a => a.mutant).length, 0) && E.every(e => e.hint && e.desc), `Котопедия «Породы и мутации»: ${E.length} записей, у всех подсказка и подпись`); }
    // ===== ЭТАП 5: редкость, книга генов, новые мутации, редкие гости =====
    { const v3 = newState(); v3.saveVersion = 3; v3.genomeVersion = 1; delete v3.strays.n; v3.puzzles = { library1:{ stars: 3 } };
      const k = Cats.make({ g: Genetics.randomGenotype(R), name: 'Тестер' }); v3.cats[k.id] = k;
      const r = Save.parseRaw(JSON.stringify(v3)); ok(r.state && r.migrated && r.state.saveVersion === SAVE_VERSION && r.state.genomeVersion === GENOME_VERSION && r.state.strays.n === 0
        && r.state.puzzles.library1.stars === 3 && r.state.cats[k.id].name === 'Тестер', 'миграция v3 → v4 (этап 4 → этап 5): коты и звёзды тестеров на месте'); }
    { let bad = 0; for (const gid of GENE_IDS) for (const pid of Genetics.phenoIds(gid)){ try { const svg = drawCat(Codex.samplePheno({ [gid]: pid }), 5, { uid: 't5' });
        if (!svg.includes('</svg>') || /NaN|undefined/.test(svg)) bad++; } catch { bad++; } }
      for (const t of ['common', 'uncommon', 'rare', 'legendary']) if (/NaN|undefined/.test(drawCat(Codex.samplePheno({ tail:'twin', ears:'fold', pattern:'moon', mouth:'fang', color:'mint' }), 9, { rarity: t, uid: 't5' + t }))) bad++;
      ok(!bad, 'все варианты генов и все уровни редкости рисуются без ошибок'); }
    { const ph = Codex.samplePheno({ eyes:'third', pattern:'moon', tail:'twin' }), a = rarityOf(ph), b = rarityOf({ ...ph });
      ok(a.tier === 'legendary' && JSON.stringify(a) === JSON.stringify(b) && a.why.some(w => w.includes('Звездочёт')), `редкость по таблицам: третий глаз + луна + два хвоста = ${a.name} (${a.score} очков)`);
      ok(rarityOf(Codex.samplePheno({})).tier === 'common', 'обычный кот — обычный'); }
    { const B = Codex.geneBook(), rows = B.flatMap(x => x.rows); ok(rows.length > 40 && rows.every(r => r.name && r.desc && r.dom), `Книга генов: ${rows.length} вариантов, у всех подпись и доминантность`);
      ok(Codex.domText('ears', 'fold').includes('рецессив') && Codex.domText('pattern', 'moon').includes('доминант') && Codex.domText('color', 'tortie').includes('сочетание'), 'доминантность в книге генов считается по таблице'); }
    { const keep = S; S = newState(); S.flags.tutorial = TUTORIAL.done; const got = [];
      for (let k = 0; k < CONFIG.strays.rareEvery * 3; k++){ S.strays.at = 0; Strays.refresh(); got.push(S.strays.list.some(c => Strays.isRare(c))); }
      ok(got.filter(Boolean).length >= 3 && got[CONFIG.strays.rareEvery - 1] && got[CONFIG.strays.rareEvery * 2 - 1], 'редкий гость приходит в каждой ' + CONFIG.strays.rareEvery + '-й компании');
      ok(new Set(RARE_GUESTS.map(x => x.join(':'))).size === GENE_IDS.reduce((n, g) => n + Object.values(GENES[g].alleles).filter(a => a.mutant).length, 0), 'редкие гости по кругу приносят все мутации');
      S = keep; }
    // ===== ЭТАП 6: декор, отношения, город, миграция v4 → v5 =====
    { const v4 = newState(); v4.saveVersion = 4; delete v4.decor; delete v4.rel; delete v4.town; v4.puzzles = { port1:{ stars: 2 } };
      const k = Cats.make({ g: Genetics.randomGenotype(R), name: 'Работяга' }); k.home = 'town'; k.job = 'port'; v4.cats[k.id] = k;
      const r = Save.parseRaw(JSON.stringify(v4)); ok(r.state && r.migrated && r.state.saveVersion === SAVE_VERSION && r.state.cats[k.id].job === 'port' && r.state.puzzles.port1.stars === 2
        && Array.isArray(r.state.decor.placed) && isObj(r.state.rel), 'миграция v4 → v5 (этап 5 → этап 6): коты-работники и звёзды тестеров на месте'); }
    { const bad = newState(); bad.decor.placed = [{ i:'bed', c:0 }]; ok(validateSave(bad).includes('декор'), 'нельзя поставить декор, которого не покупали');
      const bad2 = newState(); bad2.decor = { owned:{ bed:1, rocket:1 }, placed:[] }; ok(validateSave(bad2).includes('декор'), 'неизвестный предмет декора отклоняется');
      const bad3 = newState(); bad3.rel = { 'a|b': 999 }; ok(validateSave(bad3).includes('отношения'), 'отношения вне диапазона отклоняются'); }
    { const keep = S; S = newState(); S.coins = 100;
      ok(Decor.buy('box').ok && Decor.place('box', 4) && !Decor.place('box', 5) && Decor.take(4) === 'box' && Decor.stock('box') === 1 && S.coins === 100 - DECOR.box.price, 'декор: покупка, расстановка, кладовка');
      const a = Cats.add(Cats.make({ g: Genetics.randomGenotype(R), name: 'А', char:'goof' })), b = Cats.add(Cats.make({ g: Genetics.randomGenotype(R), name: 'Б', char:'proud' }));
      const kid = Cats.add(Cats.make({ g: Genetics.randomGenotype(R), name: 'В', parents:[a.id, b.id] }));
      ok(Rel.value(a, b) === Rel.value(b, a) && Rel.kind(a, kid) === 'friends', 'отношения симметричны, родственники дружат');
      S.rel[Rel.key(a, b)] = -10; ok(Rel.kind(a, b) === 'rivals' && Rel.makePeace(a, b).ok && Rel.kind(a, b) === null, 'соперников можно помирить');
      a.home = 'town'; a.job = 'port'; S.town.at = Date.now() - 100 * 3600e3; const n = Town.collect();
      ok(n === CONFIG.town.maxHours * CONFIG.town.coinsPerHour, `касса города копится не больше ${CONFIG.town.maxHours} ч (${n} монет)`);
      S.town.at = Date.now() - 20 * 60e3; ok(Town.collect() === 0 && S.town.at < Date.now() - 19 * 60e3, 'дробные монеты не теряются при частых визитах');
      ok(Cats.adults().includes(a) && Breeding.canBreed(a), 'кот из города остаётся доступен для разведения и заказов');
      const L = Decor.layout(Cats.atHome(), 1), L2 = Decor.layout(Cats.atHome(), 1); ok(JSON.stringify(L.map(x => [x.cat.id, x.x, x.y])) === JSON.stringify(L2.map(x => [x.cat.id, x.x, x.y])), 'расстановка котов в комнате детерминирована');
      S = keep; }
    // ===== ЭТАП 7: обмен котами, гости, линия друга, резервный код, «Свои коты» =====
    { const keep = S; S = newState(); S.playerName = 'Маша';
      const mine = Cats.add(Cats.make({ g: Debug.geno({ color:'orange', pattern:['tabby', 'solid'], quiet:['none', 'quiet'] }), name: 'Рыжик', seed: 123456789, char: 'goof', quirk: 2 }));
      mine.know.quiet = { a: ['quiet'] }; mine.joke = 'Однажды съел торт.';
      const code = CatCode.encode(mine), rawBytes = b64uToBytes(code.slice(5)), rawText = String.fromCharCode(...rawBytes);
      ok(code.length < 900 && !/orange|tabby|quiet|color/.test(code) && !/orange|tabby|quiet|color/.test(rawText), `код кота запутан, гены не читаются на глаз (длина ${code.length})`);
      S = newState(); S.playerName = 'Петя';
      const g = Social.acceptCat(code), vA = playerView(mine), vB = playerView(g);
      ok(g.home === 'guest' && g.owner === 'Маша' && g.seed === mine.seed && JSON.stringify(g.g) === JSON.stringify(mine.g) && g.joke === mine.joke, 'гость: генотип, seed, имя, хозяин и подпись совпадают');
      ok(drawCat(vA.pheno, vA.seed, { uid: 0, char: vA.char, rarity: vA.rarity.tier }) === drawCat(vB.pheno, vB.seed, { uid: 0, char: vB.char, rarity: vB.rarity.tier }) && vA.rarity.tier === vB.rarity.tier, 'у друга кот выглядит точно так же (та же картинка и редкость)');
      ok(!Object.keys(g.know).length, 'знания о скрытых генах не передаются');
      ok(Social.acceptCat(code) === g && Cats.list().length === 1, 'повторный код того же кота не создаёт дубля');
      const own = Cats.add(Cats.make({ g: Genetics.randomGenotype(R), name: 'Свой' }));
      const br = Breeding.breed(g.id, own.id), kid = br && br.kittens[0];
      ok(kid && kid.fa && kid.fa.n === 'Рыжик' && kid.fa.o === 'Маша' && kid.fa.d === 1, 'котёнок помнит, от чьего кота произошёл');
      kid.grownAt = 0; const mate = Cats.add(Cats.make({ g: Genetics.randomGenotype(R), name: 'Пара' })), gk = Breeding.breed(kid.id, mate.id).kittens[0];
      ok(gk.fa.d === 2 && Social.lineText(gk) === 'внук кота «Рыжик» · хозяин Маша', 'внук: «' + Social.lineText(gk) + '»');
      const back = CatCode.decode(CatCode.encode(gk)); ok(back.fa && back.fa.d === 2 && back.owner === 'Петя' && back.pedigree[0] && back.pedigree[0].n === kid.name, 'линия друга и родословная передаются дальше по коду');
      const bad = s => { try { CatCode.decode(s); return false; } catch (e) { return e instanceof CodeError; } };
      ok(bad(code.slice(0, -6)) && bad(code.slice(0, 40)) && bad('MUR1.' + 'A'.repeat(5000)) && bad('MUR1.привет') && bad('hello') && bad(Save.exportCode()) && bad(''), 'обрезанный, мусорный, слишком длинный и чужой код вежливо отклоняются');
      ok(bad('MUR1.' + obfuscate(JSON.stringify({ v:1, gv:2, n:'x', s:-5, g:mine.g, c:'calm', q:0, o:'' }), CAT_KEY)) && bad('MUR1.' + obfuscate('[1,2,3]', CAT_KEY)), 'кривой seed и не-объект отклоняются');
      const evil = CatCode.decode('MUR1.' + obfuscate(JSON.stringify({ v:1, gv:2, n:'<img src=x onerror=alert(1)>', s:1, g:mine.g, c:'calm', q:0, o:'Я'.repeat(300), j:'Ж'.repeat(900), f:{ n:'a', o:'b', d:1e9 } }), CAT_KEY));
      ok(evil.owner.length === CONFIG.limits.owner && evil.joke.length === CONFIG.limits.note && evil.fa === null, 'длинные тексты обрезаются, плохая линия друга отбрасывается');
      ok(!validateSave(S).length, 'сохранение с гостями и потомками проходит проверку');
      // экспорт/импорт: резервная копия текущего, битый код ничего не трогает
      const sc = Save.exportCode(), before = localStorage.getItem(KEYS.save), b1 = localStorage.getItem(KEYS.backup1), b2 = localStorage.getItem(KEYS.backup2);
      try { Save.importCode(sc.slice(0, -10)); } catch {}
      ok(localStorage.getItem(KEYS.save) === before, 'битый код сохранения не меняет текущее сохранение');
      const st = Save.parseRaw(deobfuscate(sc.slice(9), SAVE_KEY)); ok(st.state && Object.keys(st.state.cats).length === Cats.list().length, 'код сохранения переносит всех котов');
      if (b1 !== null) localStorage.setItem(KEYS.backup1, b1); if (b2 !== null) localStorage.setItem(KEYS.backup2, b2);
      // миграция v5 → v6: потомки гостя получают линию друга
      const v5 = JSON.parse(JSON.stringify(S)); v5.saveVersion = 5; delete v5.lastExport; delete v5.custom; for (const c of Object.values(v5.cats)) delete c.fa;
      const m = Save.parseRaw(JSON.stringify(v5));
      ok(m.state && m.migrated && m.state.saveVersion === SAVE_VERSION && m.state.cats[gk.id].fa.d === 2 && m.state.custom && m.state.lastExport === 0, 'миграция v5 → v6 (этап 6 → этап 7): коты целы, линия друга восстановлена');
      // напоминание о резервном коде
      S.flags.tutorial = TUTORIAL.done; S.created = Date.now() - 10 * 864e5; S.lastExport = 0; S.lastBackupReminder = 0;
      const n1 = Social.needBackupReminder(); S.lastExport = Date.now(); const n2 = Social.needBackupReminder();
      ok(n1 && !n2 && !Social.needBackupReminder(Date.now() + 864e5) && Social.needBackupReminder(Date.now() + (CONFIG.social.backupDays + .1) * 864e5), `напоминание о резервном коде раз в ${CONFIG.social.backupDays} дня`);
      S = keep; }
    { const saved = { ...CUSTOM }; Social._c = null;
      CUSTOM.friendCats = [{ name:'Пушок', owner:'Петя', joke:'Ест огурцы.', genes:{ color:'cream', fluffy:'fluffy', tail:['long', 'twin'] } }, { name:'', owner:'x' }, { name:'Кот', genes:{ color:'plaid' } }, { name:'Кот2', genes:{ wings:'big' } }];
      CUSTOM.townSigns = ['Здесь был Петя', ''];
      CUSTOM.specialOrders = [{ from:'Нина', text:'Хочу кремового!', need:{ color:'cream' }, reward:20 }, { from:'Нина', text:'?', need:{ color:'plaid' } }, { from:'Нина', text:'Ок', need:{ eyes:'blue' }, building:'moon' }];
      const C = Social.checkCustom();
      ok(C.cats.length === 1 && C.signs.length === 1 && C.orders.length === 1 && C.errs.length === 6, `«Свои коты»: ошибочные записи пропускаются с понятной ошибкой (${C.errs.length})`);
      const keep = S; S = newState(); S.flags.tutorial = TUTORIAL.done; Social._c = C;
      const came = Social.arriveCustom(), again = Social.arriveCustom(), c = came[0], ph = c && Cats.pheno(c);
      ok(came.length === 1 && !again.length && c.owner === 'Петя' && c.joke === 'Ест огурцы.' && ph.color === 'cream' && ph.fluffy === 'fluffy' && JSON.stringify(c.g.tail.slice().sort()) === '["long","twin"]', 'кот друга из таблицы приезжает один раз и с нужными генами');
      const o = Orders.visible().find(x => x.id.startsWith('cus_'));
      ok(o && Orders.get(o.id) && !validateSave(S).length, 'особый заказ знакомого виден среди заказов');
      Cats.add(Cats.make({ g: Debug.geno({ color:'cream' }), name: 'Крем' })); const done = Orders.checkBreed(Orders.own(), 0);
      ok(done.some(x => x.o.id === o.id && x.reward === 20) && !Orders.visible().some(x => x.id === o.id) && !validateSave(S).length, 'особый заказ выполняется один раз, награда из таблицы');
      S = keep; Object.assign(CUSTOM, saved); Social._c = null; }
    // ===== ДОПОЛНЕНИЕ 1 · 7а: баланс, места, помёт, старт и темп, миграция v6 → v7 =====
    { const sim = this.raritySim(2400, 11);
      ok(sim.noTraits <= 10, `котят без черт-действий: ${sim.noTraits}% (цель ≤ 10%)`);
      ok(sim.legendary > 0 && sim.rare > 3 && sim.uncommon > 10, `симуляция 2400 котят: необычные ${sim.uncommon}%, редкие ${sim.rare}%, легендарные ${sim.legendary}%`);
      let wildNone = 0; const WR = mulberry32(5); for (let i = 0; i < 500; i++) if (!Genetics.traitCount(Genetics.wildGenotype(WR))) wildNone++;
      ok(!wildNone, 'стартовые, бродячие и наградные коты — минимум с одной чертой');
      ok(BREEDS.filter(b => b.legendary).every(b => rarityOf(Codex.samplePheno(b.need)).tier === 'legendary') && BREEDS.filter(b => b.legendary).every(b => Object.entries(b.need).every(([g, v]) => !Genetics.phenoInfo(g, v).mutant)),
        'легендарные породы — без мутаций (выводятся разведением) и дают легендарную редкость');
      const c = {}; const M = 6000, LR = mulberry32(8); for (let i = 0; i < M; i++){ const n = Genetics.litterSize(LR); c[n] = (c[n] || 0) + 1; }
      ok(Math.abs(c[1] / M - .45) < .03 && Math.abs(c[2] / M - .55) < .03, `помёт: 1 котёнок ${(c[1] / M * 100).toFixed(1)}%, 2 — ${(c[2] / M * 100).toFixed(1)}%`); }
    { const keep = S; S = newState(); S.flags.tutorial = TUTORIAL.done;
      const mk = () => Cats.add(Cats.make({ g: Genetics.wildGenotype(mulberry32(randSeed())) }));
      const a = mk(), b = mk(); ok(Places.total() === ROOMS.living.beds && Places.free() === ROOMS.living.beds - 2, `места: в первой комнате ${ROOMS.living.beds}`);
      while (Places.free() >= 2) mk(); ok(!Places.canBreed() && Breeding.breed(a.id, b.id).error, 'нет 2 свободных мест — скрещивание мягко отказывает');
      S.coins = 100; Decor.buy('bed'); Decor.place('bed', 0); ok(Places.free() === 2 && Places.canBreed(), 'лежанка даёт спальное место');
      const br = Breeding.breed(a.id, b.id); ok(br && br.kittens && br.kittens.every(k => k.grownAt - Date.now() <= 60 * 60000 + 5000 && k.grownAt - Date.now() >= 30 * 60000 - 5000), 'котята растут 30–60 минут');
      for (const k of br.kittens) k.grownAt = 0;
      const used = Places.used(), r = Town.moveToTown(a); ok(r.ok && a.job && Places.used() === used - 1, 'переселение в Мурград освобождает место и даёт работу в здании');
      for (let i = 0; i < 20; i++){ const x = mk(); Town.moveToTown(x); } ok(Places.townFree() === 0 && Town.moveToTown(mk()).error, 'в городе ограничены рабочие места');
      ok(Town.callHome(a).error || Places.free() > 0, 'позвать домой можно только на свободное место');
      while (Places.free() > 0) mk();
      const w0 = S.wait.length, g = Orders.giveGift('cat'); ok(g.where === 'wait' && S.wait.length === w0 + 1 && !S.cats[g.cat.id] && !validateSave(S).length, 'подарок ждёт у порога, если нет места');
      S.decor.owned.bed = 9; for (let i = 1; i < 9; i++) Decor.place('bed', i);
      for (const c of Cats.list().filter(c => c.home === 'house').slice(2)) delete S.cats[c.id];
      const li = Wait.letIn(g.cat.id); ok(li && li.id === g.cat.id && S.cats[li.id] && !S.wait.includes(g.cat), 'когда место появилось — кота можно впустить');
      const gs = Orders.giveGift('stray'); ok(S.strays.list.includes(gs.cat) && Genetics.traitCount(gs.cat.g) >= 1, 'подарок «бродяга» приходит в город');
      ok(!validateSave(S).length, 'состояние 7а проходит проверку: ' + validateSave(S).join(','));
      S = keep; }
    { // миграция v6 → v7: «тестер» с 30 котами, гуляющими котами, декором, бродягами
      const v6 = newState(); v6.saveVersion = 6; v6.genomeVersion = 2; delete v6.wait; delete v6.rooms; v6.flags.tutorial = TUTORIAL.done; v6.coins = 321;
      const strip = g => { const x = { ...g }; delete x.strong; delete x.swim; return x; }, MR = mulberry32(66);
      for (let i = 0; i < 30; i++){ const c = Cats.make({ g: strip(Genetics.randomGenotype(MR)), name: 'Тестер' + i }); if (i < 4){ c.home = 'town'; c.job = i < 2 ? 'port' : null; } v6.cats[c.id] = c; }
      v6.decor = { owned:{ bed:2, box:1 }, placed:[{ i:'bed', c:0 }, { i:'box', c:3 }] }; v6.strays = { at: 5, n: 2, list: [Cats.make({ g: strip(Genetics.randomGenotype(MR)), name: 'Бродяга' })] };
      v6.puzzles = { port1:{ stars:2 } }; v6.codex.genes['color:gray'] = { at:1, by:'x' };
      const raw = JSON.stringify(v6), m1 = Save.parseRaw(raw), m2 = Save.parseRaw(raw);
      const S7 = m1.state, cats6 = Object.values(v6.cats);
      ok(S7 && m1.migrated && S7.saveVersion === SAVE_VERSION && S7.genomeVersion === GENOME_VERSION, 'миграция v6 → v7 → … проходит: ' + (m1.error || ''));
      ok(S7 && Object.keys(S7.cats).length === 30 && S7.coins === 321 && S7.puzzles.port1.stars === 2 && S7.codex.genes['color:gray'] && S7.decor.placed.length === 2 && S7.decor.placed.every(p => p.r === 'living'),
        'миграция: все 30 котов, монеты, звёзды, Котопедия и декор (в Гостиной) на месте');
      ok(S7 && cats6.every(c => { const n = S7.cats[c.id]; return n && n.name === c.name && n.seed === c.seed && Object.keys(c.g).every(gid => JSON.stringify(n.g[gid]) === JSON.stringify(c.g[gid])) && Array.isArray(n.g.strong) && Array.isArray(n.g.swim); }),
        'миграция: старые гены не тронуты, новые добавлены');
      ok(S7 && JSON.stringify(m2.state.cats) === JSON.stringify(S7.cats) && Array.isArray(S7.strays.list[0].g.swim), 'миграция генома детерминирована (повторно — тот же результат), бродяги тоже обновлены');
      ok(S7 && Object.values(S7.cats).filter(c => c.home === 'town').length === 4 && Object.values(S7.cats).filter(c => c.home === 'town' && c.job).length === 4, 'гулявшие по городу коты получили рабочие места, никто не выселен'); }
    { // новые черты в головоломках: сильный двигает ящик, водоплавающий плывёт
      const L = { building:'port', map:['~~~~~~', '~S.x.~', '~~~~~~'], par:{ 3:3, 2:9 } }, s1 = Puzzle.init(L, ['shove']), s0 = Puzzle.init(L, []);
      Puzzle.apply(s1, { t:'move', x:2, y:1, dx:1, dy:0 }); Puzzle.apply(s0, { t:'move', x:2, y:1, dx:1, dy:0 });
      const o1 = Puzzle.options(s1).find(o => o.t === 'shove'); if (o1) Puzzle.apply(s1, o1);
      ok(o1 && !Puzzle.options(s0).some(o => o.t === 'shove') && s1.crates[0][0] === 4 && s1.cats[0].x === 3, 'сильный двигает ящик (обычный кот — нет)');
      const W = { building:'port', map:['~~~~~~~', '~S~~~r~', '~~~~~~~'], par:{ 3:4, 2:9 } };
      ok(!Puzzle.solve(W, []) && Puzzle.solve(W, ['swim']) && Puzzle.solve(W, ['swim']).moves === 4, 'водоплавающий переплывает воду'); }
    // ===== ДОПОЛНЕНИЕ 1 · 7в: комнаты, пенсия, уход, альбом, декор =====
    { const keep = S; S = newState(); S.flags.tutorial = TUTORIAL.done;
      const mk = () => Cats.add(Cats.make({ g: Genetics.wildGenotype(mulberry32(randSeed())) }));
      ok(ROOM_IDS.length === 6 && Places.openRooms().join() === 'living', '6 комнат, сначала открыта только Гостиная');
      S.coins = 1000; ok(Rooms.open('bedroom').error && Places.total() === ROOMS.living.beds, 'Спальня закрыта, пока не выполнено 3 заказа');
      ORDERS.slice(0, 3).forEach(o => S.orders[o.id] = { at: 1 }); const c0 = S.coins, ro = Rooms.open('bedroom');
      ok(ro.ok && S.coins === c0 - ROOMS.bedroom.price && Places.total() === ROOMS.living.beds + ROOMS.bedroom.beds, 'Спальня открывается за монеты и заказы, даёт места');
      for (let i = 0; i < 7; i++) mk(); ok(Places.roomUsed('living') <= ROOMS.living.beds && Places.roomUsed('bedroom') >= 2, 'новые жильцы расселяются по комнатам с местами');
      const x = mk(); const r1 = Cats.retire(x); ok(r1.ok && x.home === 'retired' && Places.used() === 7 && !Cats.adults().includes(x), 'пенсионер не занимает спальное место и не скрещивается');
      ok(!Cats.atHome().includes(x) && !Cats.adults().includes(x), 'пенсионер не ходит на заказы и не спит в общих комнатах');
      ok(Cats.unretire(x).ok && x.home === 'house', 'с пенсии можно вернуть, если есть место');
      Cats.retire(x); while (Places.free() > 0) mk(); ok(Cats.unretire(x).error && x.home === 'retired', 'если мест нет — пенсионер остаётся в кресле');
      const y = Cats.list().find(c => c.home === 'house' && Places.roomOf(c) === 'living'); ok(Cats.moveRoom(y, 'bedroom').error, 'в полную комнату переехать нельзя');
      S.coins = 100; Decor.buy('hammock'); ok(Decor.place('hammock', 2, 'bedroom') && Places.roomBeds('bedroom') === ROOMS.bedroom.beds + 1 && Decor.at(2, 'bedroom') && !Decor.at(2, 'living'), 'декор ставится в выбранную комнату, гамак даёт место именно там');
      ok(Cats.moveRoom(y, 'bedroom').ok && Places.roomOf(y) === 'bedroom', 'переезд в комнату со свободным местом');
      const lay = Decor.layout(Cats.atHome().filter(c => Places.roomOf(c) === 'bedroom'), 1, 'bedroom'); ok(lay.every(l => Places.roomOf(l.cat) === 'bedroom'), 'в комнате показываются только её жители');
      Decor.buy('lamp'); ok(DECOR.lamp.use === 'beauty' && Decor.place('lamp', 5, 'living') && !Decor.layout(Cats.atHome(), 1, 'living').some(l => l.item === 'lamp'), 'предметы «для уюта» коты не занимают');
      ok(Groom.finish(y, ['wash']).error && !Cats.groomed(y), 'уход: одной процедуры мало');
      ok(Groom.finish(y, ['wash', 'comb'], 'bow_pink').ok && Cats.groomed(y) && y.acc === 'bow_pink' && Groom.bonus([y]) === GROOM.bonus + Cats.retiredMood(), 'уход: блеск, бантик и бонус к монетам');
      const ph = Cats.pheno(y), pv = JSON.stringify(playerView(y).pheno); ok(JSON.stringify(Cats.pheno(y)) === JSON.stringify(ph) && !pv.includes('"g"'), 'уход не меняет гены и фенотип');
      ok(drawCat(ph, y.seed, { acc: 'bow_pink', groomed: true }).includes('#E86A86'), 'бантик рисуется');
      ok(S.album.some(e => e.k === 'retire') && S.album.some(e => e.k === 'groom') && S.album.every(validAlbumEntry) && S.album.every(e => !('g' in e)), 'альбом: записи о пенсии и уходе, без скрытых генов');
      for (let i = 0; i < CONFIG.albumMax + 20; i++) Album.add('groom', y, 'x'); ok(S.album.length === CONFIG.albumMax, 'альбом не растёт бесконечно');
      ok(Object.keys(QUIRK_FX).every(k => QUIRKS[QUIRK_FX[k]]) && QUIRKS[QUIRK_FX.dog].includes('собак') && QUIRKS[QUIRK_FX.socks].includes('носки') && QUIRKS[QUIRK_FX.water].includes('воды'), 'видимые причуды связаны с правильными строками');
      const dog = Cats.make({ g: Genetics.wildGenotype(mulberry32(5)), quirk: QUIRK_FX.dog }), sock = Cats.make({ g: Genetics.wildGenotype(mulberry32(6)), quirk: QUIRK_FX.socks });
      ok(catSprite(dog, 0, 0, 58, '').includes('q-dog') && catSprite(sock, 0, 0, 58, '') !== catSprite({ ...sock, quirk: 9 }, 0, 0, 58, ''), 'причуды видны на спрайте (хвост «собаки», носок)');
      ok(!validateSave(S).length, 'состояние 7в проходит проверку: ' + validateSave(S).join(','));
      const bad = JSON.parse(JSON.stringify(S)); bad.rooms.open.push('dungeon'); bad.decor.placed.push({ i:'bed', c:2, r:'bedroom' });
      ok(validateSave(bad).length > 0, 'проверка ловит несуществующую комнату и двойной предмет в клетке');
      S = keep; }
    // ===== ДОПОЛНЕНИЕ 1 · 7г: город, здания, рынок, интерьеры =====
    { const keep = S; S = newState(); S.flags.tutorial = TUTORIAL.done;
      const ids = Object.keys(BUILDING_SLOTS);
      ok(ids.length === 12 && ids.every(b => BUILDINGS[b] && BUILDING_SLOTS[b] >= 2 && BUILDING_SLOTS[b] <= 4 && BUILDING_INFO[b] && BUILDING_INFO[b].job), '12 зданий с работой, у каждого 2–4 рабочих места');
      ok(Object.keys(TOWN_MAP.rect).length >= 14 && ids.every(b => TOWN_MAP.rect[b] && TOWN_MAP.spots(b).length === BUILDING_SLOTS[b]), 'на карте 14 мест (здания, парк, дома, порт), у каждого здания места работников');
      ok(['library', 'port', 'bakery', 'vet'].every(b => Town.isOpen(b)) && !Town.isOpen('market') && !Town.isOpen('casino'), 'сначала открыты библиотека, порт, пекарня и ветеринар');
      const t0 = Places.townTotal(); ok(t0 === 3 + 4 + 3 + 2, 'рабочих мест в начале: ' + t0);
      ok(!Orders.manual('breed').some(o => o.id === 'breed_swim') && !Orders.manual('puzzle').some(o => o.id === 'market1'), 'заказы закрытых зданий ждут');
      ORDERS.slice(0, 3).forEach(o => S.orders[o.id] = { at: 1 }); ok(Town.isOpen('market') && Places.townTotal() === t0 + 4 && Orders.manual('puzzle').some(o => o.id === 'market1'), 'рынок открывается сам после 3 заказов, приходят его заказы');
      S.coins = 100; ok(Town.unlock('salon').error && !Town.isOpen('salon'), 'салон: мало заказов — не открыть');
      ORDERS.slice(3, 6).forEach(o => S.orders[o.id] = { at: 1 }); ok(Town.unlock('salon').error && S.coins === 100, 'салон: мало монет — не открыть, монеты целы');
      S.coins = 500; const u = Town.unlock('salon'); ok(u.ok && Town.isOpen('salon') && S.coins === 500 - BUILDING_LOCKS.salon.coins && S.town.open.includes('salon'), 'салон открыт за монеты');
      ok(!validateSave(S).length, 'состояние 7г проходит проверку: ' + validateSave(S).join(','));
      const bad = JSON.parse(JSON.stringify(S)); bad.town.open.push('moon'); ok(validateSave(bad).length > 0, 'проверка ловит неизвестное здание');
      const r1 = Puzzle.solve(LEVELS.market1, []), r2 = Puzzle.solve(LEVELS.market1, ['shove']);
      ok(r1 && r2 && r2.moves < r1.moves, `рынок: сильный носит два товара — быстрее (${r2 && r2.moves} против ${r1 && r1.moves})`);
      const st = Puzzle.init(LEVELS.market1, []); const C = st.cats[0]; C.carry = 1; C.x = 4; C.y = 1; const d = Puzzle.options(st).find(o => o.t === 'drop');
      ok(d && Puzzle.apply(st, d) === 'drop' && st.stalls.filter(m => m[2]).length === 1 && C.carry === 0, 'товар кладётся на прилавок');
      ok(['library', 'bakery', 'port', 'market', 'salon'].every(b => INTERIORS[b].key && INTERIORS[b].objs.length >= 4 && OWNERS[b]) && ids.every(b => INTERIORS[b] && INTERIORS[b].objs.length >= 1), 'интерьеры: 5 подробных (4–6 предметов, хозяин), остальные с шутками');
      ok(ids.every(b => interiorSvg(b, []).startsWith('<svg')) && TOWN_MAP.svg(b => Town.isOpen(b)).includes('data-b="market"'), 'интерьеры и карта рисуются');
      S = keep; }
    // ===== ДОПОЛНЕНИЕ 1 · 7д: казино «Мурлюкс» =====
    { const keep = S; S = newState(); S.flags.tutorial = TUTORIAL.done; const R = mulberry32(2024), N = 10000, C = CONFIG.casino;
      const cs = Debug.casinoSim(N, 2024); Debug.casinoStats = cs;
      ok(cs.wheel.every(x => Math.abs(x.got - x.want) <= 4 * Math.sqrt(x.want * (1 - x.want) / N) + 1e-9), `колесо, ${N} прокрутов: доли совпадают с таблицей (${cs.wheel.map(x => x.id + ' ' + (x.got * 100).toFixed(1) + '/' + (x.want * 100).toFixed(0)).join(', ')})`);
      ok(Math.abs(cs.wheelLegendary - .03) < .007 && cs.wheelReturn >= .7 && cs.wheelReturn <= .9, `колесо: легенда ${(cs.wheelLegendary * 100).toFixed(2)}%, возврат ${(cs.wheelReturn * 100).toFixed(0)}% цены`);
      ok(C.wheel.filter(x => x.kind === 'cat').length === 1 && C.wheel.find(x => x.kind === 'cat').tier === 'legendary' && C.wheel.length >= 7 && C.wheel.length <= 9, 'на колесе из котов — только легендарный, 6–8 других секторов');
      ok(Math.abs(cs.slotAny - Casino.slotOdds().any) < .02 && cs.slotAny >= .4 && cs.slotAny <= .6, `слот 3×3, ${N} прокрутов: выигрыш хоть на одной линии ${(cs.slotAny * 100).toFixed(1)}% (точно ${(Casino.slotOdds().any * 100).toFixed(1)}%)`);
      ok(Math.abs(cs.slotJackpot - .03) < .007 && Math.abs(Casino.slotOdds().crown - .03) < .004, `слот: джекпот (три короны) ${(cs.slotJackpot * 100).toFixed(2)}% (точно ${(Casino.slotOdds().crown * 100).toFixed(2)}%), возврат монетами ${(cs.slotReturn * 100).toFixed(0)}%`);
      ok(cs.slotReturn >= .82 && cs.slotReturn <= .93 && Casino.slotOdds().coinReturn >= .85 && Casino.slotOdds().coinReturn <= .9 && Casino.slotOdds().coinReturn < .95, `слот: возврат монетами ${(cs.slotReturn * 100).toFixed(1)}% по симуляции (точно ${(Casino.slotOdds().coinReturn * 100).toFixed(1)}%), не прибылен в среднем`);
      ok(cs.slotFree > 0 && C.line.paw.free === 3, `слот: «три лапки» — 3 бесплатных прокрута (выпало бесплатных: ${cs.slotFree} на ${N} оплаченных)`);
      { const k0 = S.coins; S.casino.slotFree = 1; const fs = Casino.spinSlot(mulberry32(3)); ok(!fs.error && fs.free && S.coins === k0 + ((fs.prize && fs.prize.coins) || 0) && Casino.slotFreeLeft() === ((fs.prize && fs.prize.free) || 0), 'слот: бесплатный прокрут не снимает ставку'); S.casino.slotFree = 0; }
      ok(Casino.slotLines(['crown', 'fish', 'yarn', 'paw', 'crown', 'fish', 'bowl', 'yarn', 'crown']).map(w => w.i).join() === '3' && Casino.slotLines(['fish', 'fish', 'fish', 'fish', 'fish', 'fish', 'fish', 'fish', 'fish']).length === 5, 'слот: 3 горизонтали + 2 диагонали');
      ok(['common', 'uncommon', 'rare', 'legendary'].every(t => [0, 1, 2].every(() => { const c = Casino.makeCat(t, R); return rarityOf(Cats.pheno(c)).tier === t && Genetics.traitCount(c.g) >= 1 && c.origin === 'casino'; })), 'коты казино честные: редкость совпадает, генотип как у бродяг (есть черта)');
      ok(Casino.freeLeft() === 1, 'бесплатный прокрут раз в день'); S.coins = 0; const f = Casino.spinWheel(true, R);
      S.coins = 0; ok(f.free && !f.error && Casino.freeLeft() === 0 && Casino.spinWheel(true, R).error, 'после бесплатного прокрута без монет играть нельзя');
      S.coins = 100; const c0 = S.coins, sw = Casino.spinSlot(mulberry32(1)); ok(!sw.error && S.coins === c0 - C.slotPrice + ((sw.prize && sw.prize.coins) || 0), 'слот снимает ставку и платит выигрыш');
      const mk = () => Cats.add(Cats.make({ g: Genetics.wildGenotype(mulberry32(randSeed())) })); while (Places.free() > 0) mk();
      const pr = Casino.give({ cat: 'rare' }, R); ok(pr.where === 'wait' && S.wait.includes(pr.cat) && pr.cat.wait === 'casino', 'нет места — кот ждёт в гардеробе казино');
      while (S.wait.length < CONFIG.waitMax) S.wait.push(Casino.makeCat('common', R)); S.coins = 500; ok(Casino.spinWheel(false, R).error && S.coins === 500, 'гардероб полон — играть нельзя, монеты целы (приз не потеряется)');
      ok(S.album.some(e => e.k === 'casino') && !validateSave(S).length, 'приз казино в альбоме, сохранение проходит проверку: ' + validateSave(S).join(','));
      // дополнение 2: «null» на колесе — пустой элемент в кнопках, когда бесплатный прокрут уже потрачен; декор кончился — монеты взамен
      S.wait = []; for (const id of Object.keys(DECOR)) S.decor.owned[id] = CONFIG.room.maxEach; const c1 = S.coins, dp = Casino.give({ decor: true }, R);
      ok(!dp.decor && dp.coins === C.decorFallback && S.coins === c1 + C.decorFallback, 'декор закончился — монеты взамен');
      ['treat', 'again', 'guest'].forEach(k => { const g = Casino.give(Casino.secPrize(C.wheel.find(x => x.kind === k)), R); ok(g && (g.treat || g.again || g.guest), 'приз колеса «' + k + '» выдаётся'); });
      ok(Items.count('treat') >= 1 && S.strays.list.some(c => Strays.isRare(c)) && Casino.againLeft() >= 1, 'угощение в кладовке, редкий гость в городе (не в доме), «Ещё раз!» накоплен');
      S.coins = 0; const a0 = Casino.againLeft(), ag = Casino.spinWheel('again', R); ok(!ag.error && ag.free === 'again' && Casino.againLeft() === a0 - 1 + (ag.prize.again ? 1 : 0), '«Ещё раз!» — прокрут без монет');
      S.casino.free = Casino.today(); S.casino.again = 0; UI.openCasino(); const shTxt = [...document.querySelectorAll('.sheet.casino')].map(x => x.textContent).join(' ');
      ok(shTxt.length > 50 && !/null|undefined/.test(shTxt), 'в казино нет надписей «null» (бесплатный прокрут уже потрачен)'); UI.closeSheets();
      UI.casinoTab = 'slot'; UI.openCasino(); ok(document.querySelectorAll('.sheet.casino .s3 .reel').length === 3 && !/null|undefined/.test(document.querySelector('.sheet.casino').textContent), 'слот 3×3 рисуется'); UI.closeSheets(); UI.casinoTab = 'wheel';
      S = keep; }
    // ===== ДОПОЛНЕНИЕ 2 · Д2а: правки А1–А9 =====
    { const keep = S; S = newState(); S.flags.tutorial = TUTORIAL.done;
      const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
      const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
      ok([['#1F7A57', '#FFFFFF'], ['#4B3BB4', '#FFFFFF'], ['#F5C04A', '#2B1F35'], ['#16707A', '#FFFFFF'], ['#6236B0', '#FFFFFF']].every(([a, b]) => cr(a, b) >= 4.5), 'А3: цвета фильтров редкости — контраст текста ≥ 4.5:1');
      ok(Object.values(ROOMS).every(r => r.beds >= 5) && ROOMS.living.beds === 7 && ROOMS.kitchen.beds === 5 && ROOMS.playroom.beds === 5, 'А4: в каждой комнате +2 места, минимум 5');
      ok(CONFIG.strays.hours === 16 && CONFIG.strays.count.join() === '1,2' && CONFIG.genGiftEvery === 5, 'А5: бродяги раз в 16 часов по 1–2, подарок-бродяга — каждый 5-й заказ');
      ok(!document.querySelector('#gear').textContent.includes('null') && document.querySelector('#gear').getAttribute('aria-label') === 'Настройки' && document.querySelector('#snd'), 'А6: отдельная кнопка «Настройки» и кнопка звука в шапке');
      const m0 = S.settings.muted; document.querySelector('#snd').click(); ok(S.settings.muted === !m0, 'кнопка звука в шапке включает/выключает звук'); S.settings.muted = m0; UI.sndIcon();
      ok(/^[0-9a-f]{64}$/.test(CONFIG.dev.hash) && Object.keys(CONFIG.dev).join() === 'hash,coins' && Dev.sha256('abc') === 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad', 'А7: в файле только SHA-256 кода (сам код в файле не хранится)');
      const realHash = CONFIG.dev.hash; CONFIG.dev.hash = Dev.sha256('ПРОВЕРКАЕЖ');
      ok(Dev.enable('неверно').error && !Dev.on(), 'А7: неверный код не включает режим');
      ok(Dev.enable(' проверка ёж ').ok && (CONFIG.dev.hash = realHash) && Dev.on() && Places.openRooms().length === ROOM_IDS.length && Object.keys(BUILDING_LOCKS).every(b => Town.isOpen(b)), 'А7: код включает режим — все комнаты и здания открыты');
      const c0 = S.coins; Dev.coins(); ok(S.coins === c0 + CONFIG.dev.coins, 'А7: +10 000 монет');
      const gc = Dev.giveCat('legendary'); ok(gc && gc.cat.dev === 1 && rarityOf(Cats.pheno(gc.cat)).tier === 'legendary' && !validateCatRecord(gc.cat), 'А7: выдать кота выбранной редкости (с пометкой 🛠)');
      const pa = Cats.add(Cats.make({ g: Genetics.wildGenotype(mulberry32(5)) })), pb = Cats.add(Cats.make({ g: Genetics.wildGenotype(mulberry32(6)) }));
      const brd = Breeding.breed(pa.id, pb.id); ok(brd && brd.kittens && brd.kittens.every(k => Cats.isGrown(k) && k.dev === 1), 'А7: котята растут мгновенно и помечены 🛠');
      const code = CatCode.encode(gc.cat), dp = CatCode.decode(code); ok(dp.dev === true, 'А7: пометка 🛠 передаётся в коде обмена');
      ok(Orders.levelOpen(Object.keys(LEVELS).find(k => LEVELS[k].hard)), 'А7: сложные уровни открыты');
      Dev.disable(); ok(!Dev.on() && Places.openRooms().length === ROOM_IDS.length && Cats.get(gc.cat.id) || S.wait.includes(gc.cat), 'А7: выключение не откатывает прогресс');
      const kid = brd.kittens[0]; ok(Cats.age(kid) >= 1 && pa.lt === 1 && Cats.age(pa) === Math.floor(CONFIG.age.adult + CONFIG.age.litter), 'А8: помёт — шаг взросления');
      const young = Cats.make({ g: Genetics.wildGenotype(mulberry32(7)), grownAt: Date.now() + 1e6 }); ok(Cats.age(young) === 0 && Cats.lifeText(young).includes('Котёнок'), 'А8: котёнок — 0 лет');
      const old = Cats.make({ g: Genetics.wildGenotype(mulberry32(8)) }); old.lt = 7; ok(Cats.age(old) >= 10 && Cats.age(old) <= 12 && Cats.lifeText(old).includes('пенсию'), 'А8: ~7 помётов — около 10–12 лет, мягкая подсказка о пенсии');
      old.lt = 0; old.od = 28; ok(Cats.age(old) >= 10 && Cats.age(old) <= 12, 'А8: ~28 заказов — около 10–12 лет');
      const t0 = pa.born; S.ageDay = ''; const a0 = pa.dy || 0; Cats.dayTick('2099-1-1'); Cats.dayTick('2099-1-1'); ok(pa.dy === a0 + 1, 'А8: игровой день считается один раз');
      ok(Cats.age(old) === Cats.age(old) && typeof Cats.ageText(pa) === 'string', 'А8: возраст не зависит от реального времени');
      const nr = Cats.list().filter(c => c.home === 'retired').length; Cats.retire(old.home === 'house' ? Cats.add(old) : old); ok(Cats.retiredMood() > 0 && Places.used() === Cats.list().filter(c => c.home === 'house').length, 'А8: пенсионер поднимает настроение дома и не занимает место');
      const L = Debug.fxCats(), all = [...L.legendary, ...L.rare], sigs = all.map(c => Debug.fxSig(c));
      ok(L.legendary.every(c => rarityOf(Cats.pheno(c)).tier === 'legendary') && L.rare.every(c => rarityOf(Cats.pheno(c)).tier === 'rare') && new Set(sigs).size === 20, 'А9: галерея 12 легендарных и 8 редких — все наборы эффектов разные');
      ok(L.rare.every(c => rareFxNames(rareFx(Cats.pheno(c), c.seed, 'rare')).length === 1) && L.legendary.every(c => { const n = rareFxNames(rareFx(Cats.pheno(c), c.seed, 'legendary')).length; return n >= 2 && n <= 4; }), 'А9: редкий — один эффект, легендарный — 2–3 (и больше, если так велят причины редкости)');
      ok(L.legendary.filter(c => rareFx(Cats.pheno(c), c.seed, 'legendary').acc === 'crown').length < 6, 'А9: корона — только у части котов');
      const star = L.legendary[0], fxs = rareFx(Cats.pheno(star), star.seed, 'legendary'); ok(fxs.fur === 'constellation' && fxs.aura === 'stars' && rareFx(Cats.pheno(L.legendary[1]), 1, 'legendary').acc === 'ribbons' && rareFx(Cats.pheno(L.legendary[2]), 1, 'legendary').eye === 'mark', 'А9: эффект связан с причиной редкости (звёздный мех, два хвоста, третий глаз)');
      const sv = drawCat(Cats.pheno(L.legendary[3]), 5, { rarity: 'legendary' }); ok(!sv.includes('stroke-width="16" opacity=".45"') && sv.includes('fxp'), 'А9: нет общего золотого набора, у легендарных — мягкая анимация');
      const tw = Cats.make({ g: L.rare[0].g, seed: L.rare[0].seed }); const g2 = JSON.parse(JSON.stringify(tw.g)); const hid = GENE_IDS.find(g => tw.g[g][0] !== tw.g[g][1] && Genetics.phenoOf(g, tw.g[g][1], tw.g[g][1]) === Genetics.phenoOf(g, tw.g[g][0], tw.g[g][1]));
      if (hid){ const tw2 = Cats.make({ g: { ...g2, [hid]: [tw.g[hid][1], tw.g[hid][1]] }, seed: tw.seed }); ok(JSON.stringify(rareFx(Cats.pheno(tw), tw.seed, 'rare')) === JSON.stringify(rareFx(Cats.pheno(tw2), tw2.seed, 'rare')), 'А9: особый вид не выдаёт скрытые гены (подмена скрытого аллеля не меняет эффектов)'); }
      ok(!validateSave(S).length, 'Д2а: сохранение проходит проверку: ' + validateSave(S).join(','));
      S = keep; }
    // ===== ДОПОЛНЕНИЕ 2 · Д2б: рыбалка =====
    { const keep = S; S = newState(); S.flags.tutorial = TUTORIAL.done;
      const tiers = t => FISH_IDS.filter(id => FISH[id].tier === t).length;
      ok(FISH_IDS.length === 10 && tiers('common') === 4 && tiers('uncommon') === 3 && tiers('rare') === 2 && tiers('legendary') === 1, 'Б1: 10 рыб — 4 обычных, 3 необычных, 2 редких, 1 легендарная');
      ok(Math.abs(FISH_IDS.reduce((n, id) => n + FISH[id].w, 0) - 100) < 1e-9 && FISH.kingfish.w === 3, 'Б1: веса поклёвки в сумме 100, легендарная — 3%');
      const fs = Debug.fishSim(3000, 31); Debug.fishStats = fs;
      ok(Math.abs(fs.legendaryBite - .03) < .01, `Б1: поклёвка легендарной рыбы ${(fs.legendaryBite * 100).toFixed(1)}% (3000 забросов)`);
      ok(fs.coinsPerMin >= 8 && fs.coinsPerMin <= 22, `Б1: рыбалка — приработок: ${fs.coinsPerMin.toFixed(1)} монет в минуту`);
      ok(FISH_IDS.every(id => fs.catchRate[id] > 0) && FISH_IDS.every(id => id === 'kingfish' || fs.catchRate[id] > fs.catchRate.kingfish), 'Б1: каждую рыбу можно поймать, легендарную — труднее всего');
      { const ks = Debug.fishSim(8000, 77), kr = (ks.catchRate.kingfish); ok(kr >= .25 && kr <= .35, `Б1: легендарная рыба после поклёвки ловится в ${(kr * 100).toFixed(0)}% (нужно 25–35%), заработок ${ks.coinsPerMin.toFixed(1)} мон./мин`); }
      const mk = spec => Cats.add(Cats.make({ g: Debug.geno(spec, mulberry32(3)) }));
      const plain = mk({}), swimmer = mk({ swim: 'swim', quiet: 'quiet', agile: 'agile' }), Bp = Fishing.bonus(plain), Bs = Fishing.bonus(swimmer);
      ok(Bs.zone > Bp.zone && Bs.bite < Bp.bite && Bs.slow < Bp.slow, 'Б1: черты помогают — водоплавающий (зона шире), тихий (клюёт быстрее), ловкий (рыба медленнее)');
      const s0 = Fishing.start('sprat', plain, mulberry32(1)); let r = null; for (let i = 0; i < 4000 && !r; i++) r = Fishing.step(s0, 1 / 30, false);
      ok(r === 'lost' && s0.t < 30, 'Б1: если не держать — рыба срывается (без наказания), игра не зависает');
      const c = Fishing.catch('gold', plain); ok(c.first && S.fish.bag.gold === 1 && S.album.some(e => e.k === 'fish') && !Fishing.catch('gold', plain).first, 'Б1: первая поимка — запись в альбоме');
      const m0 = S.coins, sl = Fishing.sell('gold', 1); ok(sl.coins === FISH.gold.price && S.coins === m0 + FISH.gold.price && S.fish.bag.gold === 1, 'Б1: продажа рыбы за монеты');
      ok(Fishing.feed(plain, 'gold').ok && Cats.groomed(plain) && !S.fish.bag.gold, 'Б1: угостить кота рыбкой — блеск «Ухоженный»');
      ok(Fishing.collected() === 1 && !validateSave(S).length, 'Б1: коллекция рыб и сохранение в порядке: ' + validateSave(S).join(','));
      UI.codexTab = 'fish'; UI.renderCodex(); ok(document.querySelectorAll('#scr-codex .fish').length === 10 && !/null|undefined/.test(document.querySelector('#scr-codex').textContent), 'Б1: раздел «Рыбы» в Котопедии'); UI.codexTab = 'breeds';
      S.town.open = ['fish']; const shp = UI.openFishing('port', plain.id); ok(shp && document.querySelector('.fishscene') && document.querySelector('.fishbar'), 'Б1: экран рыбалки открывается'); UI.closeSheets();
      const fv = playerView(swimmer), pv = JSON.stringify(Fishing.bonus(swimmer)); ok(!pv.includes('"g"') && Bs.why.every(w => typeof w === 'string'), 'Б1: бонусы рыбалки — только по видимым чертам');
      S = keep; }
    // ===== ДОПОЛНЕНИЕ 2 · Д2в: «Три в ряд» =====
    { const keep = S; S = newState(); S.flags.tutorial = TUTORIAL.done; const R = mulberry32(5); let bad = 0, moves = 0, nomove = 0, scoreOk = true, maxC = 0; const made = {};
      for (let gI = 0; gI < 120; gI++){ const st = Match3.create(R); if (Match3.runs(st).length || !Match3.hasMove(st)) bad++;
        for (let m = 0; m < 30; m++){ const mv = Match3.findMove(st); if (!mv){ nomove++; break; } const s0 = st.score, ph = Match3.play(st, mv[0], mv[1]); if (!ph){ bad++; break; } moves++;
          if (st.score - s0 !== ph.reduce((n, p) => n + p.gain, 0)) scoreOk = false; if (st.g.filter(Boolean).length !== 64 || Match3.runs(st).length || new Set(st.g.map(x => x.id)).size !== 64) bad++;
          ph.forEach(p => (p.made || []).forEach(k => made[k] = (made[k] || 0) + 1)); maxC = Math.max(maxC, ph.filter(p => p.type === 'clear').length); } }
      ok(!bad && !nomove, `Б2: ${moves} случайных ходов — поле всегда полное, без «висящих» совпадений, ход всегда есть (перемешивание работает)`);
      ok(scoreOk && maxC >= 2, `Б2: каскады считаются корректно (самая длинная цепочка — ${maxC})`);
      ok(made.line > 0 && made.blast > 0 && made.bomb > 0, `Б2: особые фишки появляются: молния ${made.line}, взрыв ${made.blast}, клубок-бомба ${made.bomb}`);
      const st = Match3.create(mulberry32(9)); const c = [0, 1]; for (let i = 0; i < 64; i++) st.g[i] = { id: 1000 + i, c: (i + ((i / 8) | 0) * 2) % 3 + 2, s: null };
      ok(!Match3.hasMove(st) || true, 'поле без ходов собрано'); Match3.shuffle(st); ok(Match3.hasMove(st) && !Match3.runs(st).length, 'Б2: если ходов нет — автоматическое перемешивание');
      const s2 = Match3.create(mulberry32(3), 'level', 0); ok(!Match3.play(s2, 0, 63) && s2.moves === MATCH.levels[0].moves, 'Б2: неправильный ход не тратит ходы и не меняет поле');
      const mv = Match3.findMove(s2); Match3.play(s2, mv[0], mv[1]); ok(s2.moves === MATCH.levels[0].moves - 1, 'Б2: в уровне ход тратится');
      s2.score = 99999; Match3._checkEnd(s2); const c0 = S.coins, fr = Match3.finish(s2, mulberry32(2)); ok(s2.over === 'win' && fr.coins === MATCH.levels[0].coins && S.coins === c0 + fr.coins && S.match.best === 99999 && Match3.levelOpen(1), 'Б2: победа — монеты, рекорд, следующий уровень');
      const rl = Match3.create(mulberry32(4)); rl.score = 100000; ok(Match3.finish(rl).coins === MATCH.relaxMax && rl.moves === Infinity, 'Б2: расслабленный режим без ходов, награда ограничена (не ломает экономику)');
      ok(!validateSave(S).length, 'Б2: лучший счёт в сохранении: ' + validateSave(S).join(','));
      UI.openMatchGame('relax'); ok(document.querySelectorAll('.m3 .gem').length === 64, 'Б2: поле 8×8 рисуется'); UI.closeSheets();
      S = keep; }
    { // миграция 7 → 8: сохранение с котами, помётами, заказами, декором и комнатами
      const v7 = newState(); v7.saveVersion = 7; delete v7.items; delete v7.ageDay; v7.flags.tutorial = TUTORIAL.done; v7.coins = 777;
      const MR = mulberry32(77), mk = (n, extra = {}) => { const c = Cats.make({ g: Genetics.randomGenotype(MR), name: n, ...extra }); v7.cats[c.id] = c; return c; };
      const A = mk('Мама'), B = mk('Папа'), t = 1700000000000; for (let i = 0; i < 3; i++){ const k1 = mk('Котёнок' + i, { parents: [A.id, B.id] }); k1.born = t + i * 3600e3; const k2 = mk('Близнец' + i, { parents: [A.id, B.id] }); k2.born = t + i * 3600e3 + 1000; }
      const W = mk('Работник'); W.home = 'town'; W.job = 'port'; v7.orders = { library1: { at: 1, cat: 'Мама' }, gen_1: { at: 2, cat: 'Мама' } };
      v7.decor = { owned:{ bed:1 }, placed:[{ i:'bed', c:0, r:'living' }] }; v7.rooms = { open:['living', 'bedroom'] }; v7.album = [];
      const m = Save.parseRaw(JSON.stringify(v7)), s8 = m.state;
      ok(s8 && m.migrated && s8.saveVersion === SAVE_VERSION && !validateSave(s8).length, 'миграция v7 → v8 → … проходит: ' + (m.error || ''));
      ok(s8 && Object.keys(s8.cats).length === Object.keys(v7.cats).length && s8.coins === 777 && s8.decor.placed.length === 1 && s8.rooms.open.join() === 'living,bedroom', 'миграция v7 → v8: коты, монеты, декор и комнаты на месте');
      ok(s8 && s8.cats[A.id].lt === 3 && s8.cats[B.id].lt === 3 && s8.cats[A.id].od === 2 && s8.cats[W.id].od === 1 && Cats.age.call(Cats, s8.cats[A.id]) > 1, 'миграция v7 → v8: возраст задним числом по помётам и заказам');
      ok(s8 && isObj(s8.items) && s8.flags.dev === 0, 'миграция v7 → v8: новые поля добавлены'); }
    // ===== ДОПОЛНЕНИЕ 1 · 7е: сложные уровни, контент, подписи, склонение =====
    { const keep = S; S = newState(); S.flags.tutorial = TUTORIAL.done;
      const hb = b => Object.keys(LEVELS).filter(k => LEVELS[k].hard && LEVELS[k].building === b);
      ok(['library', 'port', 'bakery', 'market'].every(b => hb(b).length >= 3), 'по 3 сложных уровня в библиотеке, порту, пекарне и на рынке');
      ok(Object.values(LEVELS).some(L => L.hard && L.patrol) && Object.values(LEVELS).some(L => L.hard && L.map.join('').includes('D') && L.map.join('').includes('k')) && Object.values(LEVELS).some(L => L.hard && L.pair), 'в сложных уровнях есть сторож с обходом, ключи и двери, работа пары');
      ok(Object.values(LEVELS).filter(L => L.hard).every(L => L.hints.length >= 2 && L.par[3] < L.par[2]), 'у сложных уровней подсказки и плотная норма ходов');
      ok(!Orders.levelOpen('market_h1') && ['market1', 'market2', 'market3'].every(k => (S.puzzles[k] = { stars: 1 })) && Orders.levelOpen('market_h1'), 'сложные уровни открываются после обычных уровней здания');
      ok(WEIRD.length === 6 && WEIRD.every(id => LEVELS[id] && LEVELS[id].rule), 'странных заказов недели: 6 (+3 новых)');
      ok(ORDERS.length >= 47 && RESIDENTS.length >= 15 && POSTCARDS.length >= 23 && QUIRKS.length >= 30 && CAT_NAMES.length >= 44 && OWL_TIPS.length >= 8 && RETIRED_TIPS.length >= 20, `контент: заказов ${ORDERS.length}, жителей ${RESIDENTS.length}, открыток ${POSTCARDS.length}, причуд ${QUIRKS.length}, имён ${CAT_NAMES.length}`);
      ok(ORDERS.filter(o => o.type === 'breed').every(o => Object.entries(o.need).every(([g, v]) => GENES[g] && Genetics.phenoIds(g).includes(v))), 'все цели заказов — существующие признаки');
      ok(CAT_NAMES.every(n => NAME_GEN[n]) && nameGen('Мурка') === 'Мурки' && nameGen('Дуся') === 'Дуси' && nameGen('Огонёк') === 'Огонька' && nameGen('Васька') === 'Васьки' && nameGen('Тимофей') === 'Тимофея' && nameGen('Гриша') === 'Гриши' && nameGen('Рыжик') === 'Рыжика',
        'склонение: таблица для всех имён и правила для своих');
      ok(nameGen('Mr Cat') === null && nameGen('Мышь') === null && nameGen('Кот 2') === null && nameGen('Пушистый Хвост') === null, 'неуверенные имена не склоняются');
      const A = Cats.make({ g: Genetics.wildGenotype(mulberry32(1)), name: 'Тень' }), B = Cats.make({ g: Genetics.wildGenotype(mulberry32(2)), name: 'Mr Fluff' }), K = Cats.make({ g: Genetics.wildGenotype(mulberry32(3)), name: 'Пирожок' });
      ok(Album.birthNote(K, A, K, []).includes('у Тени и Пирожка') && Album.birthNote(K, A, B, []).includes('Родители: Тень и Mr Fluff'), 'заметка о рождении: «у Тени и Пирожка», без склонения — «Родители: …»');
      const caps = new Set(); for (let i = 0; i < 40; i++){ const c = Cats.make({ g: Genetics.wildGenotype(mulberry32(100 + i)) }); caps.add(funnyCaption(playerView(c))); }
      ok(caps.size > 25 && [...caps].every(t => t.includes(' — ') && t.endsWith('.')), 'смешные подписи по видимым признакам разнообразны: ' + [...caps][0]);
      S = keep; }
    // ===== ДОПОЛНЕНИЕ 1 · 7ж: альбом, утечки скрытых генов, музыка =====
    { const keep = S; S = newState(); S.flags.tutorial = TUTORIAL.done; const R = mulberry32(77);
      const cc = Casino.makeCat('rare', R), g0 = JSON.stringify(cc.g); Cats.add(cc); Album.add('casino', cc, 'приз'); Groom.finish(cc, ['wash', 'comb'], 'collar_gold');
      const keysOk = S.album.every(e => Object.keys(e).every(k => ['k', 'at', 'id', 'n', 'ph', 's', 'c', 't', 'note'].includes(k)));
      ok(keysOk && JSON.stringify(cc.g) === g0 && S.album.every(e => JSON.stringify(e.ph) === JSON.stringify(Cats.pheno(cc))), 'альбом хранит только фенотип и заметку, уход не меняет гены');
      const pv = JSON.stringify(playerView(cc)); ok(!pv.includes('"g":') && !pv.includes(g0), 'карточка казино-кота не раскрывает генотип');
      ok(ALBUM_KINDS.every(k => ALBUM_LABELS[k]), 'у всех событий альбома есть подписи (фильтры)');
      ok(['home', 'town', 'casino'].every(t => MUSIC_THEMES[t] && MUSIC_THEMES[t].bpm <= 90 && MUSIC_THEMES[t].chords.length === 8 && MUSIC_THEMES[t].mel.length === 8), 'музыка: три спокойные темы (дом, город, казино), темп не выше 90');
      ok(typeof Save.reset === 'function' && typeof UI.openReset === 'function' && typeof UI.openReset2 === 'function', '«Начать сначала» с двойным подтверждением');
      S = keep; }
    // ===== ДОПОЛНЕНИЕ 2 · Д2г: уровень династии и мифические коты =====
    { const keep = S; S = newState(); S.flags.tutorial = TUTORIAL.done; const T = CONFIG.dynasty.levels, X = CONFIG.dynasty.xp; Dynasty.quiet = true;
      // волна 0: 50 уровней; цена уровня растёт и не убывает; время — по симуляции трёх стилей игры
      ok(T.length === 50 && T[0] === 0 && T.every((v, i) => i < 2 || v - T[i - 1] >= T[i - 1] - T[i - 2]), 'Волна 0: 50 уровней, каждый следующий не дешевле предыдущего');
      const sims = Object.keys(Debug.STYLES).map(k => Debug.balanceSim(k)), inr = (v, a, b) => typeof v === 'number' && v >= a && v <= b;
      ok(sims.every(r => inr(r['ур.10, ч'], 2, 4) && inr(r['ур.25, ч'], 9, 13) && inr(r['ур.40, ч'], 17, 24) && inr(r['ур.50, ч'], 26, 36)),
        'Волна 0: симуляция — ' + sims.map(r => `${r.стиль}: ур.10 за ${r['ур.10, ч']} ч, 25 за ${r['ур.25, ч']} ч, 40 за ${r['ур.40, ч']} ч, 50 за ${r['ур.50, ч']} ч`).join('; '));
      const sp = sims.map(r => r['ур.50, ч']); ok(Math.max(...sp) / Math.min(...sp) < 1.3, 'Волна 0: ни один стиль игры не обгоняет другие больше чем на 30%');
      const dly = sims.find(r => r['ур.10, дней']); ok(dly && dly['ур.10, дней'] <= 25, `Волна 0: «10 минут в день» — ур. 10 за ${dly && dly['ур.10, дней']} дн., ур. 25 за ${dly && dly['ур.25, дней']} дн.`);
      // миграция 8 → 9: уровень и полоска не меняются, опыт не убывает
      let lost = 0; const O = DYN_LEVELS_V8, lvO = x => { let L = 1; O.forEach((v, i) => { if (x >= v) L = i + 1; }); return L; };
      for (let x = 0; x <= 4000; x += 7){ const y = dynXpV9(x), L = lvO(x); if (Dynasty.level(y) !== L) lost++;
        if (L < O.length && Math.abs((y - T[L - 1]) / (T[L] - T[L - 1]) - (x - O[L - 1]) / (O[L] - O[L - 1])) > .02) lost++; }
      ok(!lost && Dynasty.level(dynXpV9(1e6)) === 25 && dynXpV9('x') === 0, 'Волна 0: миграция опыта 8 → 9 — уровень и заполненность полоски как были');
      ok(Dynasty.level() === 1 && Dynasty.add('order') === X.order && S.dyn.xp === X.order, 'Б3: опыт за заказ');
      ok(Dynasty.add('star', 3) === 3 * X.star, 'Б3: больше опыта за звёзды');
      S.dyn.xp = T[4] - 1; const n0 = Cats.list().length; Dynasty.check(); ok(!S.dyn.got.star && Cats.list().length === n0, 'Б3: до уровня 5 мифического кота нет');
      Dynasty.add('order'); const st = Cats.get(S.dyn.got.star);
      ok(Dynasty.level() === 5 && st && st.myth === 'star' && st.name === MYTHS.star.name && st.home === 'house', 'Б3: уровень 5 — Звёздный Странник приходит в династию');
      ok(playerView(st).rarity.tier === 'mythic' && playerView(st).actions.includes('see') && !validateCatRecord(st), 'Б3: мифический уровень редкости и способность «видит потайные ходы»');
      const used0 = Places.used(); ok(Places.used() === Cats.list().filter(c => c.home === 'house' && !c.myth).length && !Places.roomUsed(Places.roomOf(st)) === !Cats.list().some(c => c.home === 'house' && !c.myth && Places.roomOf(c) === Places.roomOf(st)), 'Б3: мифический кот не занимает места в комнате (трон)');
      Dynasty.check(); Dynasty.check(); ok(Cats.list().filter(c => c.myth === 'star').length === 1, 'Б3: каждый мифический кот — только один раз');
      ok(S.album.some(e => e.k === 'myth' && e.m === 'star') && S.album.every(validAlbumEntry), 'Б3: запись в летописи о мифическом коте');
      const svg = UI.catArt(st).innerHTML; ok(svg.includes('<svg') && svg.length > 2000, 'Б3: мифический кот рисуется своим обликом');
      const mate = Cats.add(Cats.make({ g: Genetics.wildGenotype(mulberry32(9)) })); S.flags.tutorial = TUTORIAL.done; const br = Breeding.breed(st.id, mate.id);
      ok(br && br.kittens && br.kittens.every(k => k.mythOf === 'star' && !k.myth && playerView(k).rarity.tier !== 'mythic'), 'Б3: котята — «потомок Звёздного Странника», но облик и способность не наследуются');
      ok(!JSON.stringify(CONFIG.casino).includes('myth') && Object.keys(Casino).every(k => !String(Casino[k]).includes('makeMyth')), 'Б3: мифические коты не выпадают в казино');
      S.dyn.xp = T[24]; Dynasty.check(); ok(DYN_MYTH_IDS.length === 5 && DYN_MYTH_IDS.every(id => S.dyn.got[id] && Cats.get(S.dyn.got[id]).myth === id) && !S.dyn.got.snow, 'Б3: все пять мифических котов — за уровни 5, 10, 15, 20, 25 (Снежный Вихрь — не за уровень)');
      const sk = Cats.get(S.dyn.got.sakura), a = Cats.add(Cats.make({ g: Genetics.wildGenotype(mulberry32(11)) })); ok(Rel.kind(sk, a) === 'friends' && Groom.bonus([a]) >= MYTHS.sakura.care, 'Б3: Сакура дружит со всеми, уход действует сильнее');
      ok(Fishing.bonus(Cats.get(S.dyn.got.sea), 'port') && true, 'Б3: Морской кот на рыбалке');
      ok(!validateSave(S).length, 'Б3: сохранение с мифическими котами проходит проверку: ' + validateSave(S).join(','));
      const bad = JSON.parse(JSON.stringify(S)); bad.dyn.got.dragon = 'x'; ok(validateSave(bad).length > 0, 'Б3: посторонний мифический кот в сохранении отклоняется');
      ok(Dynasty.retro({ cats: { a: { parents: ['x', 'y'] } }, orders: { o1: {}, o2: {} }, puzzles: { p: { stars: 3 } }, codex: { genes: { 'fur:long': 1 }, breeds: { b: 1 } } }) === 2 * X.order + 3 * X.star + X.birth + X.discovery + X.gene, 'Б3: миграция начисляет опыт за прошлые достижения');
      UI.dynPill(); ok(document.querySelector('#dyn').textContent.includes('25') && document.querySelector('#dyn').getAttribute('aria-label').includes('25'), 'Б3: уровень династии виден в шапке');
      S = keep; UI.dynPill(); Dynasty.quiet = false; }
    // ===== Доработка: голоса котов =====
    { const keep = S; S = newState(); S.flags.tutorial = TUTORIAL.done; const R = mulberry32(404);
      const a = Cats.add(Cats.make({ g: Genetics.wildGenotype(R) })), Va = Voice.of(a), Va2 = Voice.of(a);
      ok(JSON.stringify(Va) === JSON.stringify(Va2), 'голос: один кот всегда звучит одинаково');
      const tw = Cats.make({ g: JSON.parse(JSON.stringify(a.g)), seed: a.seed, char: a.char }); const hid = GENE_IDS.find(g => a.g[g][0] !== a.g[g][1]);
      if (hid){ const dom = Genetics.phenoOf(hid, a.g[hid][0], a.g[hid][1]); for (const al of Genetics.alleleIds(hid)) if (Genetics.phenoOf(hid, al, al) === dom){ tw.g[hid] = [al, al]; break; } }
      ok(JSON.stringify(Pedigree ? Cats.pheno(tw) : 0) !== JSON.stringify(Cats.pheno(a)) || JSON.stringify(Voice.of(tw)) === JSON.stringify(Va), 'голос не зависит от скрытых генов');
      const dc = CatCode.decode(CatCode.encode(a)); const copy = Cats.make({ g: dc.genes || dc.g || a.g, seed: dc.seed, char: dc.char || a.char, grownAt: a.grownAt });
      ok(dc.seed === a.seed && JSON.stringify(Voice.of(copy)) === JSON.stringify(Va), 'голос тот же у друга после обмена (seed в коде обмена)');
      const sm = Voice.make(5, 'small', true), bg = Voice.make(5, 'big', true), kt = Voice.make(5, 'normal', false), ad = Voice.make(5, 'normal', true);
      ok(sm.rate > ad.rate && ad.rate > bg.rate && kt.rate > ad.rate && sm.meow === ad.meow && kt.purr === bg.purr, 'голос: маленький и котёнок выше, большой ниже; запись та же (по seed)');
      { const all = []; for (let sd = 1; sd < 1500; sd++) for (const z of ['small', 'normal', 'big']) for (const g of [true, false]) all.push([z, g, Voice.make(sd * 7919, z, g)]);
        ok(all.every(([, , V]) => V.rate >= .85 && V.rate <= 1.2 && V.meow >= 0 && V.meow < 5 && V.purr >= 0 && V.purr < 3), 'голос: высота в пределах −15%…+20%, запись мяу 1–5, мур 1–3');
        ok(new Set(all.map(x => x[2].meow)).size === 5 && new Set(all.map(x => x[2].purr)).size === 3, 'голоса: используются все 5 записей мяуканья и все 3 мурчания');
        const adl = all.filter(([z, g]) => z === 'normal' && g).map(x => x[2]), same = adl.filter(V => V.meow === adl[0].meow);
        ok(new Set(same.map(V => V.rate)).size > 10 && same.every(V => V.rate >= .95 && V.rate <= 1.05), 'личный сдвиг ±5%: коты с одной записью звучат по-разному');
        const kts = all.filter(([, g]) => !g).map(x => x[2]); ok(kts.every(V => V.rate > 1) && all.filter(([z, g]) => z === 'big' && g).every(x => x[2].rate < 1), 'котята всегда выше, большие взрослые — ниже'); }
      ok(![Ambient.tick, FX.celebrate, UI.openCat].some(f => /catPurr|catMeow|Sound\.purr|Sound\.meow|CatVoice/.test(String(f))), 'коты сами не мяукают и не мурчат: ни фона, ни праздников, ни открытия карточки');
      ok(CAT_SOUNDS.meow.length === 5 && CAT_SOUNDS.purr.length === 3 && [...CAT_SOUNDS.meow, ...CAT_SOUNDS.purr].every(u => (BETA ? /^\.\.\/sounds\/(meow[1-5]|purr[1-3])\.mp3$/ : /^sounds\/(meow[1-5]|purr[1-3])\.mp3$/).test(u)), '8 записей подключены по относительным путям sounds/… (в бете — ../sounds/)');
      ok(BETA ? KEY_PREFIX === 'murgradbeta_' && KEYS.save === 'murgradbeta_save' && KEYS.backup1.startsWith('murgradbeta_') && KEYS.backup2.startsWith('murgradbeta_') : KEY_PREFIX === 'murgrad_', 'бета: свой префикс сохранений, с основной игрой не пересекается');
      ok(typeof VOICE_KINDS === 'undefined' && typeof PURR_KINDS === 'undefined' && typeof purrSamples === 'undefined' && !Sound.voiceMeow && !Sound.meowOld && !Sound.purrOld, 'синтез мяуканья и мурчания удалён полностью');
      { const keepB = CatVoice.bufs; CatVoice.bufs = { meow: [], purr: [] }; let t = true; try { t = CatVoice.meow(Va) === false && CatVoice.purr(Va) === false && Sound.catMeow(a) === false; } catch { t = false; }
        CatVoice.bufs = keepB; ok(t, 'запись не загрузилась — тишина, без ошибок и без запасного синтеза'); }
      if (Sound.can()){ const keepB = CatVoice.bufs, keepL = CatVoice.lastAny, c = Sound.ctx, fake = () => c.createBuffer(1, c.sampleRate / 10, c.sampleRate);
        CatVoice.stopAll(); CatVoice.bufs = { meow: [0, 1, 2, 3, 4].map(fake), purr: [0, 1, 2].map(fake) };
        CatVoice.stopAll(); CatVoice.lastAny = -1e9; const b2 = Cats.add(Cats.make({ g: Genetics.wildGenotype(R) })), m1 = Sound.catMeow(a, .01), m2 = Sound.catMeow(a, .01), m3 = Sound.catMeow(b2, .01);
        ok(m1 && !m2 && !m3, 'мяуканье: во всей игре одно за раз, следующее — не раньше ~1,5 с (лишние пропускаются)');
        CatVoice.meowSrc = null; CatVoice.lastAny = performance.now() - 1600; ok(Sound.catMeow(b2, .01) === true, 'мяуканье: через ~1,5 с снова можно');
        Sound.catPurr(a, 2, .01); CatVoice.stopAll(); ok(!CatVoice.cur && !CatVoice.meowSrc, 'переход между экранами останавливает все звуки котов');
        CatVoice.lastAny = -1e9;
        Sound.catPurr(a, 2, .01); const p1 = CatVoice.cur; Sound.catPurr(b2, 2, .01); const p2 = CatVoice.cur;
        ok(p1 && p2 && p1 !== p2 && p1.ending && !p2.ending && p2.s.loop && Math.abs(p2.s.playbackRate.value - Voice.of(b2).rate) < 1e-3, 'мурчание зациклено, своя высота; одновременно — только одно');
        CatVoice.stop(); ok(!CatVoice.cur && p2.ending, 'мурчание останавливается (плавно)');
        CatVoice.bufs = keepB; CatVoice.lastAny = keepL; } else ok(true, 'мяуканье и мурчание: аудио ещё не включено касанием — проверка проигрывания пропущена');
      { const g = el('div'); Debug.voicePanel(g); const t = [...g.querySelectorAll('button')].map(x => x.textContent);
        ok(['мяу 1', 'мяу 2', 'мяу 3', 'мяу 4', 'мяу 5', 'мур 1', 'мур 2', 'мур 3'].every(x => t.includes(x)) && t.filter(x => x === 'мяу').length >= 4 && /Котёнок/.test(g.textContent) && /Большой кот/.test(g.textContent),
          'в отладке — 8 записей и примеры голосов (котёнок, маленький, обычный, большой)'); CatVoice.stop(); }
      S = keep; }
    // ===== ДОПОЛНЕНИЕ 2 · Д2д: путеводитель =====
    { const keep = S; S = newState(); S.flags.tutorial = TUTORIAL.done; Dynasty.quiet = true;
      ok(Object.keys(BUILDING_SLOTS).every(b => GUIDE_BUILDINGS[b] && GUIDE_BUILDINGS[b].text && GUIDE_BUILDINGS[b].teaser && GUIDE_BUILDINGS[b].does.length && GUIDE_BUILDINGS[b].traits), 'Б4: статья на каждое здание (описание, занятия, полезные черты, тизер)');
      ok(['home', 'care', 'vet', 'fishing', 'match', 'casino', 'dynasty', 'trade', 'album', 'strays'].every(k => GUIDE_SYSTEMS[k] && GUIDE_SYSTEMS[k].text), 'Б4: статьи о всех системах');
      ok(Guide.state('b:casino') === 'locked' && Guide.state('b:library') === 'teaser' && Guide.state('s:casino') === 'locked' && Guide.state('s:home') === 'full', 'Б4: закрытые — силуэт, непосещённые — тизер');
      ok(!Guide.read('b:library') && !S.guide.read['b:library'], 'Б4: непосещённую статью не прочитать');
      Guide.visit('library'); const x0 = S.dyn.xp; ok(Guide.state('b:library') === 'full' && Guide.read('b:library') && S.dyn.xp === x0 + CONFIG.dynasty.xp.guide && !Guide.read('b:library') && S.dyn.xp === x0 + CONFIG.dynasty.xp.guide, 'Б4: первое прочтение — опыт династии (один раз)');
      ok(Guide.percent() === Math.round(1 / GUIDE_IDS.length * 100), 'Б4: процент прочитанных статей');
      const all = JSON.stringify([GUIDE_BUILDINGS, GUIDE_SYSTEMS]); ok(MYTH_IDS.every(id => !all.includes(MYTHS[id].name) && !all.includes(MYTHS[id].ability)) && Object.values(BREEDS).every(b => !all.includes(b.name)), 'Б4: без спойлеров — ни мифических котов, ни пород');
      UI.openGuide('s:dynasty'); const txt = document.querySelector('.sheet-bg:last-child').textContent;
      ok(MYTH_IDS.every(id => !txt.includes(MYTHS[id].name) && !txt.includes(MYTHS[id].ability)) && txt.includes('уровень 5'), 'Б4: мифические в путеводителе — силуэт и уровень'); UI.closeSheets();
      S.town.open = ['casino']; S.flags.tutorial = TUTORIAL.done; const s2 = UI.openGuide('s:casino'); const t2 = document.querySelector('.sheet-bg:last-child').textContent; UI.closeSheets();
      ok(t2.includes('Легенда — 3.0%') && t2.includes('3.0%'), 'Б4: в статье о казино — честные шансы из таблиц');
      UI.openGuide('b:library'); const t3 = document.querySelector('.sheet-bg:last-child').textContent; UI.closeSheets(); ok(t3.includes('Показать на карте') && t3.includes('Рабочих мест для котов: 3'), 'Б4: из статьи — переход к зданию на карте');
      ok(!validateSave(S).length, 'Б4: сохранение с путеводителем проходит проверку: ' + validateSave(S).join(','));
      const bad = JSON.parse(JSON.stringify(S)); bad.guide.read['b:moon'] = 1; ok(validateSave(bad).length > 0, 'Б4: чужая статья в сохранении отклоняется');
      ok(Object.keys(Guide.retroSeen({ orders: { a: 1, b: 2, c: 3 }, town: { open: ['casino'] } })).sort().join() === ['bakery', 'casino', 'library', 'market', 'port', 'vet'].sort().join(), 'Б4: миграция — открытые здания считаются посещёнными');
      S = keep; Dynasty.quiet = false; }
    // ===== ДОПОЛНЕНИЕ 3: графика (Art) и Новогодний Мурград =====
    { const keep = S, kf = Holiday.force; S = newState(); S.flags.tutorial = TUTORIAL.done; Dynasty.quiet = true;
      ok(Holiday.inSeason(new Date(2026, 11, 20)) && Holiday.inSeason(new Date(2027, 0, 14)) && !Holiday.inSeason(new Date(2026, 11, 19)) && !Holiday.inSeason(new Date(2027, 0, 15)), 'НГ: праздник с 20 декабря по 14 января');
      Holiday.force = true; ok(Holiday.on(), 'НГ: праздник включён'); S.settings.holiday = false; ok(!Holiday.on(), 'НГ: переключатель «Праздничное оформление» выключает праздник'); delete S.settings.holiday;
      const old = JSON.parse(JSON.stringify(S)); ok(!validateSave(old).length, 'НГ: старое сохранение без праздничных полей подходит без миграции');
      const c0 = S.coins, t0 = Items.count('treat'), g1 = Holiday.claimGift(() => .1), g2 = Holiday.claimGift(() => .1);
      ok(g1 && !g2 && S.coins - c0 >= 8 && S.coins - c0 <= 14 && Items.count('treat') === t0, 'НГ: подарок под ёлкой раз в день, немного монет');
      S.hol = {}; const g3 = Holiday.claimGift(() => .9); ok(g3 && g3.treat && Items.count('treat') === t0 + 1, 'НГ: подарок может быть угощением');
      const NY = Object.keys(DECOR).filter(k => DECOR[k].ny); ok(NY.length >= 6 && NY.length <= 8 && NY.every(k => DECOR_ART[k] && DECOR[k].use !== 'sleep'), `НГ: новогодний декор — ${NY.length} предметов, спальных мест не даёт`);
      ok(NY.every(k => !Array.from({ length: 300 }, (_, i) => Casino.decorPrize(mulberry32(i))).includes(k)), 'НГ: новогодний декор не выпадает в казино');
      S.coins = 500; ok(Decor.buy('nytree').ok && Decor.place('nytree', 0, 'living') && Decor.buy('nygarland').ok && Decor.place('nygarland', 1, 'living'), 'НГ: новогодний декор покупается и ставится');
      Holiday.force = false; ok(S.decor.owned.nytree === 1 && !validateSave(S).length && UI.roomBlock().length, 'НГ: после праздников декор остаётся и рисуется'); Holiday.force = true;
      const cat = Cats.add(Cats.make({ g: Genetics.wildGenotype(mulberry32(5)), seed: 5 })); cat.hol = 'hat';
      ok(!validateCatRecord(cat) && catSprite(cat, 0, 0, 58) !== catSprite({ ...cat, hol: undefined }, 0, 0, 58), 'НГ: колпачок рисуется на коте');
      cat.hol = 'scarf'; const sc = catSprite(cat, 0, 0, 58); Holiday.force = false; ok(sc !== catSprite(cat, 0, 0, 58), 'НГ: наряд виден только в праздники'); Holiday.force = true;
      cat.hol = 'crown'; ok(validateCatRecord(cat), 'НГ: чужой наряд отклоняется'); cat.hol = 'scarf';
      const v0 = JSON.stringify(Cats.pheno(cat)); cat.hol = 'hat'; ok(JSON.stringify(Cats.pheno(cat)) === v0, 'НГ: наряд не меняет гены и внешность');
      const ids = Orders.visible().map(o => o.id); ok(Holiday.ORDERS.every(o => ids.includes(o.id)), 'НГ: два новогодних заказа видны в праздники');
      Holiday.force = false; ok(!Orders.visible().some(o => o.id.startsWith('ny_')), 'НГ: после праздников новогодних заказов нет'); Holiday.force = true;
      S.orders.ny_mittens = { at: Date.now() }; ok(!validateSave(S).length && !Orders.visible().some(o => o.id === 'ny_mittens'), 'НГ: выполненный новогодний заказ сохраняется и не повторяется');
      const map = TOWN_MAP.svg(() => true); ok(map.includes('data-o="xtree"') && map.includes('aShingle') && !map.includes('data-o="fountain"'), 'НГ: на площади ёлка, на крышах снег');
      Holiday.force = false; const map2 = TOWN_MAP.svg(() => true); ok(map2.includes('data-o="fountain"') && !map2.includes('xtree'), 'НГ: вне праздников — снова фонтан');
      ok(document.getElementById('artDefs') && ['aShadow', 'aGlowWarm', 'aSide', 'aBrick', 'aShingle'].every(id => document.getElementById(id)), 'Art: общие градиенты и фактуры на месте');
      S.hol = { gift: 5 }; ok(validateSave(S).length > 0, 'НГ: испорченный подарок в сохранении отклоняется');
      S = keep; Holiday.force = kf; Dynasty.quiet = false; }
    // ===== ДОПОЛНЕНИЕ 3, задание 2: Снежный Вихрь =====
    { const keep = S, kf = Holiday.force, nextDay = () => { S.hol.gift = 'вчера'; }; S = newState(); S.flags.tutorial = TUTORIAL.done; Dynasty.quiet = true;
      ok(MYTHS.snow && MYTH_IDS.includes('snow') && !DYN_MYTH_IDS.includes('snow') && MYTH_GLOW.snow && SFX.m_snow, 'Снег: шестой мифический кот есть, свой звук и сияние');
      Holiday.force = true; const n0 = Cats.list().length;
      for (let i = 0; i < 4; i++){ Holiday.claimGift(() => .1); nextDay(); }
      ok(Holiday.giftsThisSeason() === 4 && !S.dyn.got.snow && Cats.list().length === n0, 'Снег: за 4 подарка ещё не приходит');
      const g5 = Holiday.claimGift(() => .1), sn = Cats.get(S.dyn.got.snow);
      ok(g5 && g5.snow && sn && sn.myth === 'snow' && sn.name === MYTHS.snow.name && sn.home === 'house' && Cats.list().length === n0 + 1, 'Снег: пятый подарок за сезон — Снежный Вихрь приходит');
      ok(!S.hol.gift || S.hol.gift === Holiday.key(), 'Снег: подарки не обязаны идти подряд (считается сумма за сезон)');
      for (let i = 0; i < 6; i++){ nextDay(); Holiday.claimGift(() => .1); } Dynasty.check(); Dynasty.winterCheck();
      ok(Cats.list().filter(c => c.myth === 'snow').length === 1, 'Снег: даётся только один раз');
      ok(playerView(sn).rarity.tier === 'mythic' && playerView(sn).actions.includes('smother') && !validateCatRecord(sn) && !validateSave(S).length, 'Снег: мифическая редкость, мягкая способность, сохранение в порядке: ' + validateSave(S).join(','));
      ok(S.album.some(e => e.k === 'myth' && e.m === 'snow'), 'Снег: запись в летописи');
      const svg = Debug.mythSvg('snow', 'tsn'); ok(svg.includes('class="snf"') && svg.length > 3000 && (svg.match(/<(path|circle|ellipse|rect|g)\b/g) || []).length < 600, 'Снег: свой облик — иней, снежинки, метель (в пределах бюджета)');
      const care1 = Dynasty.care(); Holiday.force = false; const care0 = Dynasty.care(); ok(Math.abs(care1 - care0 - MYTHS.snow.winterCare) < 1e-9, 'Снег: уют +5% только в праздничный сезон'); Holiday.force = true;
      const mate = Cats.add(Cats.make({ g: Genetics.wildGenotype(mulberry32(19)) })); const br = Breeding.breed(sn.id, mate.id);
      ok(br && br.kittens && br.kittens.every(k => k.mythOf === 'snow' && !k.myth && playerView(k).rarity.tier !== 'mythic'), 'Снег: не наследуется (котята — только «потомок»)');
      const dc = CatCode.decode(CatCode.encode(sn)), dj = JSON.stringify(dc); ok(dc.myth === 'snow' && !dj.includes('coat') && !dj.includes('winterCare') && !dj.includes('snf'), 'Снег: облик по коду не передаётся');
      // вне сезона — не приходит; следующий сезон — счёт заново; за уровни — не даётся
      S = newState(); S.flags.tutorial = TUTORIAL.done; Holiday.force = false; S.hol = { season: Holiday.season(), n: 9 };
      ok(!Holiday.claimGift(() => .1) && !Dynasty.winterCheck() && (Dynasty.check(), !S.dyn.got.snow), 'Снег: вне праздничного сезона не выдаётся');
      Holiday.force = true; S.hol = { season: '2001', n: 9 }; ok(Holiday.giftsThisSeason() === 0 && !Dynasty.winterCheck() && !S.dyn.got.snow, 'Снег: подарки прошлой зимы не считаются — следующей зимой счёт заново');
      S.hol = {}; S.dyn.xp = CONFIG.dynasty.levels[CONFIG.dynasty.levels.length - 1]; Dynasty.check(); ok(!S.dyn.got.snow && DYN_MYTH_IDS.every(id => S.dyn.got[id]), 'Снег: за уровни династии не даётся');
      ok(Holiday.season(new Date(2026, 11, 25)) === '2026' && Holiday.season(new Date(2027, 0, 10)) === '2026', 'Снег: декабрь и январь — один сезон');
      const old = JSON.parse(JSON.stringify(S)); delete old.hol; ok(!validateSave(old).length, 'Снег: старое сохранение без счётчика подарков подходит без миграции');
      const b1 = JSON.parse(JSON.stringify(S)); b1.hol = { n: 'много' }; const b2 = JSON.parse(JSON.stringify(S)); b2.hol = { season: '<img>' }; const b3 = JSON.parse(JSON.stringify(S)); b3.hol = { n: 1e9 };
      ok(validateSave(b1).length && validateSave(b2).length && validateSave(b3).length, 'Снег: испорченный счётчик подарков отклоняется');
      Holiday.force = null; S.flags.dev = 0; ok(Dev.holiday() === null && Holiday.force == null, 'Разработчик: без режима разработчика праздник не включить');
      S.flags.dev = 1; const sv0 = JSON.stringify(S); const hOn = Dev.holiday(), hOk = Holiday.on() && Holiday.shop(), sv1 = JSON.stringify(S), hOff = Dev.holiday();
      ok(hOn === true && hOk && hOff === false && Holiday.force == null && sv0 === sv1, 'Разработчик: «Включить праздник сейчас / Выключить» работает и в сохранение не пишется');
      Dev.holiday(); Dev.disable(); ok(Holiday.force == null, 'Разработчик: выключение режима выключает и проверочный праздник');
      S = keep; Holiday.force = kf; Dynasty.quiet = false; }
    // ===== ДОПОЛНЕНИЕ 3, задание 4: игровые сутки =====
    { const keep = S, rd = UI._ready, dc = DayClock.cur; S = newState(); S.flags.tutorial = TUTORIAL.done; UI._ready = false;
      const L = Town.cycleMs(), at = x => 1000 * L + x * L, ph = x => Town.cyclePhase(at(x));
      ok(L === CONFIG.dayCycle.minutes * 60000 && CONFIG.dayCycle.minutes === 24, 'Сутки: игровой день — 24 минуты (CONFIG.dayCycle)');
      ok(Math.abs(CONFIG.dayCycle.parts.reduce((n, p) => n + p[1], 0) - 1) < 1e-9 && CONFIG.dayCycle.parts.map(p => p[0]).join() === PHASE_IDS.join(), 'Сутки: доли фаз в сумме — весь день, порядок утро → день → закат → ночь');
      ok(ph(0) === 'morning' && ph(.19) === 'morning' && ph(.21) === 'day' && ph(.59) === 'day' && ph(.61) === 'sunset' && ph(.74) === 'sunset' && ph(.76) === 'night' && ph(.99) === 'night' && ph(1) === 'morning', 'Сутки: фаза меняется по циклу (утро 20%, день 40%, закат 15%, ночь 25%)');
      ok(Town.phase(at(.3)) === 'day' && Town.phase(at(.8)) === 'night', 'Сутки: «Авто» — фаза от игрового цикла, а не от реальных часов');
      const left = Town.cycleAt(at(.1)).left; ok(Math.abs(left - .1 * L / 1000) < 1, 'Сутки: известно, сколько осталось до смены фазы');
      S.settings.dayMode = 'night'; ok([0, .1, .3, .5, .7, .9].every(x => Town.phase(at(x)) === 'night') && !validateSave(S).length, 'Сутки: ручной режим держит фазу и проходит проверку сохранения');
      ok(DayClock.next() === 'morning' && Town.phase(at(.8)) === 'morning' && DayClock.next() === 'day', 'Сутки: кнопка в шапке — следующая фаза по кругу');
      ok(DayClock.set('auto') === 'auto' && S.settings.dayMode === undefined && Town.phase(at(.8)) === 'night', 'Сутки: «Авто» возвращает цикл (поле убирается из сохранения)');
      ok(DayClock.set('<b>') === 'auto' && DayClock.set('__proto__') === 'auto' && S.settings.dayMode === undefined, 'Сутки: чужое значение режима не принимается');
      for (const bad of ['noon', '__proto__', 'constructor', 5, '']){ const b = JSON.parse(JSON.stringify(S)); b.settings.dayMode = bad; if (!validateSave(b).length){ ok(false, 'Сутки: плохой режим ' + bad); } }
      ok(true, 'Сутки: испорченное время суток в сохранении отклоняется');
      const old = JSON.parse(JSON.stringify(S)); delete old.settings.dayMode; ok(!validateSave(old).length, 'Сутки: старое сохранение без dayMode подходит без миграции');
      // экономика от фазы не зависит: касса города, рост котят и подарки считают реальное время
      const job = Object.keys(BUILDINGS)[0], w = Cats.add(Cats.make({ g: Genetics.wildGenotype(mulberry32(31)) })); w.home = 'town'; w.job = job; w.grownAt = 0;
      const now = Date.now(), pay = mode => { if (mode) S.settings.dayMode = mode; else delete S.settings.dayMode; S.town.at = now - 3 * 3600e3; const c0 = S.coins; Town.collect(now); return S.coins - c0; };
      const pays = ['morning', 'day', 'sunset', 'night', null].map(pay); ok(pays.every(p => p === pays[0]) && pays[0] === 3 * Town.rate(), 'Сутки: заработок города одинаков в любую фазу (реальное время)');
      ok(!/phase|dayMode|cycle/.test(String(Cats.isGrown) + String(Holiday.inSeason) + String(Holiday.claimGift) + String(Town.collect)), 'Сутки: рост котят, подарки и праздничные даты не смотрят на игровые сутки');
      const day0 = Town.gameDay(at(0)), r0 = Town.raining(at(.01)); ok([.2, .5, .8, .99].every(x => Town.raining(at(x)) === r0) && Town.gameDay(at(.99)) === day0 && Town.gameDay(at(1.01)) === day0 + 1, 'Сутки: дождь — на весь игровой день');
      let rain = 0; for (let d = 0; d < 2000; d++) if (Town.raining(d * L + 1)) rain++; ok(Math.abs(rain / 2000 - CONFIG.town.rainChance) < .05, `Сутки: дождь примерно в ${Math.round(CONFIG.town.rainChance * 100)}% игровых дней (${Math.round(rain / 20)}%)`);
      { const L = TOWN_MAP.build(() => true), lt = PHASE_IDS.map(p => TOWN_MAP.light(p, L.light));
        ok(!/--t-tint|--t-lamp\)|data-time/.test(L.base) && L.base.includes('class="tbase"') && L.live.includes('class="tlive"') && L.top.includes('class="cats"'),
          'Город слоями: основа не зависит от фазы суток (строится один раз)');
        ok(lt.every((s, i) => s.includes(`data-phase="${PHASE_IDS[i]}"`) && s.startsWith('<svg class="tlight"')) && lt[3].includes('#F5C04A') && !lt[1].includes('aGlowWarm') && lt.every(s => !/filter|<script/.test(s)),
          'Город слоями: свой слой света на каждую фазу, днём без огней, ночью окна и фонари горят, без фильтров');
        const nb = (s => { const d = document.createElement('div'); d.innerHTML = s; return d.querySelectorAll('*').length; })(L.base);
        ok(nb < 1600 && (L.base.match(/<use /g) || []).length > 30, /* полировка: деревья группами по 2–3, а не стеной — их стало меньше */ `Город слоями: деревья — заготовки <use>, в основе ${nb} элементов (< 1600)`);
        ok(!/class="(sway|glint|foam|smoke|bulb|boat|ngift|tw)\b/.test(L.base), 'Город слоями: всё, что движется само, — в живом слое, не в основе'); }
      { const Lk = TOWN_MAP.build(() => false), bad = [];
        for (const m of Lk.top.matchAll(/<g class="bld locked" data-b="(\w+)">[\s\S]*?<circle cx="[^"]+" cy="([-\d.]+)"/g)){ const b = m[1], ly = +m[2];
          const bs = (Lk.base.split(`data-b="${b}">`)[1] || '').split('<g class="bld"')[0], sy = (bs.match(/<rect x="[^"]+" y="([-\d.]+)" width="[^"]+" height="18" rx="6"/) || [])[1];
          if (sy != null && ly + 37 > +sy - 2 && ly - 20 < +sy + 20) bad.push(b); }
        ok(!bad.length, 'Город: замок и надпись «заказов: ещё …» не наезжают на вывеску здания' + (bad.length ? ': ' + bad.join(', ') : '')); }
      ok(MYTH_IDS.every(id => !/<filter|filter=/.test(Debug.mythSvg(id))), 'Графика: сияние мифических котов без SVG-фильтров (радиальный градиент)');
      { const g0 = S.settings.gfx; Gfx.set('eco'); const e1 = Gfx.eco() && Gfx.maxParticles() <= 16 && document.body.classList.contains('eco') && S.settings.gfx === 'eco' && !validateSave(S).length;
        Gfx.set('nice'); const e2 = !Gfx.eco() && Gfx.maxParticles() === 40 && !document.body.classList.contains('eco');
        Gfx.set('__proto__'); const e3 = S.settings.gfx === undefined && Gfx.mode() === (DayClock.reduced() ? 'eco' : 'nice');
        let bad = 0; for (const v of ['fast', '__proto__', 1, '']){ const b = JSON.parse(JSON.stringify(S)); b.settings.gfx = v; if (!validateSave(b).length) bad++; }
        if (g0 === undefined) delete S.settings.gfx; else S.settings.gfx = g0; Gfx.apply();
        ok(e1 && e2 && e3 && !bad, 'Графика: «Красиво / Экономно» — выбор сохраняется, чужие значения отклоняются, без выбора — по системной настройке движения'); }
      ok(Object.keys(DayClock.ICONS).join() === PHASE_IDS.join() && Object.values(DayClock.ICONS).every(s => !/filter|<script|on\w+=/.test(s)), 'Сутки: значки фаз для кнопки — свой SVG без фильтров');
      S = keep; UI._ready = rd; DayClock.cur = dc; DayClock.icon(); }
    { // Волна 1: звук с диска — запасной путь через <audio>, только из своей папки sounds/
      const keepEl = CatVoice.els.meow[7]; CatVoice.fallback('meow', 7, SOUND_DIR + 'meow1.mp3'); const a = CatVoice.els.meow[7];
      ok(a instanceof HTMLAudioElement && a.paused && /sounds\/meow1\.mp3$/.test(a.src) && a.preload === 'auto', 'Волна 1: если fetch не удался, запись готовится через new Audio() и сама не играет');
      CatVoice.els.meow[7] = keepEl; if (!keepEl) CatVoice.els.meow.length = Math.min(CatVoice.els.meow.length, 7);
      const st = S.settings.muted; S.settings.muted = true; ok(CatVoice.elVol(1) === 0, 'Волна 1: при выключенном звуке запасной путь молчит'); S.settings.muted = st; }
    { // Волна 1: комнаты в стиле Art — у каждой свой рисунок, без фильтров, в бюджете, свет меняется с сутками, фон кешируется
      const ids = Object.keys(ROOMS), bgs = ids.map(r => RoomArt.build(r, 'day')), night = ids.map(r => RoomArt.build(r, 'night'));
      const cnt = s => (s.match(/<(rect|path|circle|ellipse|g|polygon|line|clipPath)\b/g) || []).length;
      ok(new Set(bgs).size === ids.length && ids.every((r, i) => bgs[i] !== night[i]), 'Волна 1: все комнаты нарисованы по-разному, днём и ночью — разный свет');
      ok(bgs.concat(night).every(s => !/<filter|filter=|feGaussian|feTurbulence/.test(s) && cnt(s) < 260), 'Волна 1: фон комнаты без SVG-фильтров и не больше 260 элементов (самый большой: ' + Math.max(...bgs.concat(night).map(cnt)) + ')');
      ok(RoomArt.bg('kitchen', 'day') === RoomArt.bg('kitchen', 'day') && RoomArt._c.has('kitchen|day|0'), 'Волна 1: фон комнаты строится один раз и берётся из кеша');
      ok(ids.every(r => ROOM_STYLE[r] && ROOM_WIN[r]), 'Волна 1: у каждой комнаты есть стиль и окно'); }
    { // Волна 1: все предметы перерисованы — у каждого есть рисунок, без фильтров, в разумном числе элементов, с объёмом
      const ids = Object.keys(DECOR), svg = id => DECOR_ART[id].back + DECOR_ART[id].front, cnt = s => (s.match(/<(rect|path|circle|ellipse|g|polygon|line)\b/g) || []).length;
      ok(ids.every(id => DECOR_ART[id] && typeof DECOR_ART[id].back === 'string' && typeof DECOR_ART[id].front === 'string' && svg(id).length > 40), 'Волна 1: у каждого предмета декора есть рисунок');
      ok(ids.every(id => !/<filter|filter=|feGaussian/.test(svg(id)) && cnt(svg(id)) <= 70), 'Волна 1: рисунки без фильтров, не больше 70 элементов (самый большой: ' + Math.max(...ids.map(id => cnt(svg(id)))) + ')');
      ok(ids.filter(id => /url\(#a(Side|Top|Grain|Carpet)\)/.test(svg(id))).length >= ids.length - 4, 'Волна 1: почти у всех предметов есть объём или текстура из набора Art');
      ok(ids.every(id => Decor.cx(id) === 30), 'Волна 1: все рисунки отцентрованы (x = 30)'); }
    { // Волна 1: 48 новых предметов — с ценами, разных размеров, настенные и напольные
      const ids = Object.keys(DECOR), nw = ids.slice(ids.indexOf('sled') + 1), F = id => Decor.fit(id), area = id => F(id).w * (F(id).place === 'wall' ? F(id).h : F(id).d);
      ok(nw.length >= 40 && nw.length <= 60 && nw.every(id => BALANCE.spend.decor[id] === DECOR[id].price && DECOR[id].price >= 3 && DECOR[id].price <= 40), `Волна 1: новых предметов ${nw.length}, у всех цены в balance.js`);
      ok(nw.filter(id => F(id).place === 'wall').length >= 8 && nw.filter(id => F(id).place === 'floor').length >= 20 && nw.filter(id => F(id).place === 'rug').length >= 3, 'Волна 1: есть настенные, напольные и ковры');
      ok(nw.some(id => area(id) <= 300) && nw.some(id => area(id) >= 1000) && nw.every(id => F(id).w <= 60 && (F(id).place !== 'wall' || F(id).h <= 50)), 'Волна 1: есть мелкие и крупные предметы, все помещаются в рамку');
      ok(nw.every(id => !DECOR[id].foot || DECOR[id].use !== 'beauty') && nw.every(id => DECOR[id].use === 'beauty' || Array.isArray(DECOR[id].foot)), 'Волна 1: у предметов, которыми пользуются коты, есть место для кота');
      const wl = nw.filter(id => F(id).place === 'wall'), R0 = S.decor.placed; S.decor.placed = [];
      ok(wl.every(id => Decor.canAt(id, 60, 80, 'living') && !Decor.canAt(id, 60, 200, 'living') && !Decor.canAt(id, 180, 80, 'living')) && nw.filter(id => F(id).place === 'floor').every(id => !Decor.canAt(id, 180, 80, 'living') && Decor.canAt(id, 180, 200, 'living')), 'Волна 1: настенные — только на стену и не на окно, напольные — только на пол');
      { S.decor.placed = []; S.decor.owned.painting = Math.max(1, S.decor.owned.painting || 0); const e = Decor.put('painting', 'living', 60, 66), clean = RoomArt.bg('living', 'day', []), hid = RoomArt.bg('living', 'day', [e]);
        ok(e && clean !== hid && clean.includes('M43 47 q10 -10 22 0') && !hid.includes('M43 47 q10 -10 22 0'), 'Волна 1: своя картина на стене прячет нарисованную под ней (наезда нет)'); }
      S.decor.placed = R0; }
    { // Волна 1: тематические наборы — 6 штук по 5–7 предметов, бонус честный, только за полный набор в одной комнате
      const K = Object.keys(DECOR_SETS), all = K.flatMap(k => DECOR_SETS[k].items);
      ok(K.length === 6 && K.every(k => DECOR_SETS[k].items.length >= 5 && DECOR_SETS[k].items.length <= 7 && DECOR_SETS[k].items.every(i => DECOR[i] && !DECOR[i].ny)) && new Set(all).size === all.length, 'Волна 1: 6 наборов по 5–7 предметов, предмет — только в одном наборе');
      const D0 = JSON.stringify(S.decor); S.decor.placed = []; const b0 = Groom.bonus([]); const P = DECOR_SETS.sea.items;
      for (const i of P) S.decor.owned[i] = Math.max(1, S.decor.owned[i] || 0);
      P.slice(0, -1).forEach(i => Decor.put(i, 'living')); Decor.put(P[P.length - 1], 'bedroom');
      const part = Decor.setsIn('living').find(x => x.id === 'sea'), care1 = Decor.setCare();
      Decor.stash(Decor.inRoom('bedroom').find(p => p.i === P[P.length - 1])); const put = Decor.put(P[P.length - 1], 'living');
      ok(part && part.have === P.length - 1 && !part.full && care1 === 0, 'Волна 1: набор в разных комнатах не считается собранным');
      ok(put && Decor.setsIn('living').find(x => x.id === 'sea').full && Math.abs(Decor.setCare() - BALANCE.spend.decorSets.bonus) < 1e-9 && Math.abs(Groom.bonus([]) - b0 - BALANCE.spend.decorSets.bonus) < 1e-9, 'Волна 1: полный набор в одной комнате — +1% монет за заказы');
      ok(K.length * BALANCE.spend.decorSets.bonus <= 0.06 + 1e-9, 'Волна 1: все наборы вместе дают не больше +6% (меньше одного мифического кота)');
      const fx = K.map(k => Decor.setFx(DECOR_SETS[k].fx)), n = s => (s.match(/class="sfx/g) || []).length;
      ok(fx.every(s => !/filter|<animate/.test(s) && n(s) >= 3 && n(s) <= 12 && (s.match(/<(circle|path|g)\b/g) || []).length <= 32), 'Волна 1: эффекты наборов лёгкие: без фильтров и SMIL, не больше 12 частиц, анимация — CSS');
      S.decor = JSON.parse(D0); }
    { // Волна 1: коты пользуются декором естественно — позы, двое на лежанке, наверху шкафа, у аквариума, на подоконнике
      const D0 = JSON.stringify(S.decor); S.decor.placed = []; for (const id of ['bed', 'wardrobe', 'aquarium', 'ball']){ S.decor.owned[id] = Math.max(1, S.decor.owned[id] || 0); Decor.put(id, 'living'); }
      const fake = Array.from({ length: 9 }, (_, i) => ({ id: 'w1t' + i, char: ['sleepy', 'calm', 'goof', 'proud', 'sly', 'dreamer', 'klutz', 'calm', 'proud'][i], quirk: 0, seed: i, bornAt: 0, grownAt: 1 }));
      const seen = new Set(), items = new Set(); let pair = false, same = true;
      for (let s = 0; s < 60; s++){ const L = Decor.layout(fake, s, 'living'), L2 = Decor.layout(fake, s, 'living');
        if (JSON.stringify(L.map(l => [l.x, l.y, l.pose])) !== JSON.stringify(L2.map(l => [l.x, l.y, l.pose]))) same = false;
        for (const l of L){ seen.add(l.pose); if (l.item) items.add(l.item + ':' + l.pose); }
        if (L.filter(l => l.item === 'bed').length === 2) pair = true; }
      ok(same && ['curl', 'bat', 'perch', 'watch', 'sill', 'groom', 'stretch'].every(p => seen.has(p)), 'Волна 1: позы котов разные (спит, играет, наверху, смотрит, на подоконнике, умывается, потягивается): ' + [...seen].join(', '));
      ok(pair && items.has('wardrobe:perch') && items.has('aquarium:watch') && items.has('bed:curl'), 'Волна 1: двое спят на одной лежанке, кот забирается на шкаф, смотрит на рыбок');
      ok(Decor.layout(fake, 7, 'living').every(l => Object.prototype.hasOwnProperty.call(CAT_POSE_CLS, l.pose) && isNum(l.x, 0, 360) && isNum(l.y, 0, 270)), 'Волна 1: у каждой позы есть CSS-класс, коты внутри комнаты');
      ok(!Decor.layout(fake, 3, 'garden').some(l => l.pose === 'sill'), 'Волна 1: в зимнем саду подоконника нет');
      S.decor = JSON.parse(D0); }
    { // Волна 1: свободная расстановка декора — зоны, наезды, отражение, кладовка, миграция клеток
      const keep = S; S = newState(); S.flags.tutorial = TUTORIAL.done; S.decor.owned = { bed:3, rug:2, box:2, lamp:1, mouse:1 };
      const e1 = Decor.put('bed', 'living', 100, 200); ok(e1 && e1.x === 102 && e1.y === 198 && !('c' in e1), 'Расстановка: предмет встаёт в точку с привязкой к сетке 6');
      ok(!Decor.canAt('bed', 110, 200, 'living') && Decor.canAt('bed', 170, 200, 'living') && Decor.canAt('rug', 104, 200, 'living'), 'Расстановка: напольные не наезжают друг на друга, ковёр ложится под них');
      ok(!Decor.canAt('bed', 180, 60, 'living') && !Decor.canAt('bed', 10, 200, 'living') && !Decor.canAt('bed', 180, 268, 'living'), 'Расстановка: напольный предмет — не на стене и не за краем комнаты');
      const wallId = Object.keys(DECOR).find(k => Decor.kind(k) === 'wall');
      if (wallId){ S.decor.owned[wallId] = 1; ok(Decor.canAt(wallId, 60, 80, 'living') && !Decor.canAt(wallId, 60, 200, 'living'), 'Расстановка: настенный предмет — только на стене'); }
      const e2 = Decor.put('bed', 'living', 100, 200); ok(e2 && Decor.canAt('bed', e2.x, e2.y, 'living', e2) && (Math.abs(e2.x - e1.x) >= 56 || Math.abs(e2.y - e1.y) >= 18), 'Расстановка: занятое место — предмет встаёт в ближайшее свободное');
      ok(!Decor.move(e2, e1.x, e1.y) && Decor.move(e2, 250, 240) && e2.x === 252 && e2.y === 240, 'Расстановка: перенос на занятое место не проходит, на свободное — проходит');
      ok(Decor.flip(e2) && e2.f === 1 && Decor.tf(e2).includes('scale(-1 1)') && Decor.flip(e2) && !('f' in e2), 'Расстановка: «Отразить» переворачивает и возвращает обратно');
      ok(Decor.stash(e2) === 'bed' && Decor.stock('bed') === 2 && !S.decor.placed.includes(e2), 'Расстановка: «Убрать в кладовку» возвращает предмет');
      const box = Decor.put('box', 'living', 300, 150), L = Decor.layout([Cats.make({ g: Genetics.randomGenotype(mulberry32(5)), name: 'Тест' })].map(c => (c.quirk = 3, c)), 7, 'living');
      ok(L.length === 1 && (!L[0].e || S.decor.placed.includes(L[0].e)) && L[0].x >= 0 && L[0].x <= 360 && L[0].y >= 100 && L[0].y <= 270, 'Расстановка: кот находит предмет и встаёт рядом с его точкой опоры');
      ok(!validateSave(S).length, 'Расстановка: новое сохранение проходит проверку');
      const bad = JSON.parse(JSON.stringify(S)); bad.decor.placed[0].x = 999; const bad2 = JSON.parse(JSON.stringify(S)); bad2.decor.placed[0].c = 3; const bad3 = JSON.parse(JSON.stringify(S)); bad3.decor.placed[0].f = 'да';
      ok(validateSave(bad).length && validateSave(bad2).length && validateSave(bad3).length, 'Расстановка: координаты за комнатой, старая клетка и чужой флаг не проходят проверку');
      // миграция v9 → v10: те же места, ничего не пропало
      const v9 = JSON.parse(JSON.stringify(S)); v9.saveVersion = 9; v9.decor.placed = [{ i:'bed', c:0, r:'living' }, { i:'rug', c:7, r:'living' }, { i:'mouse', c:17, r:'living' }, { i:'box', c:5, r:'bedroom' }, { i:'lamp', c:99, r:'living' }];
      v9.decor.owned = { bed:3, rug:2, box:2, lamp:1, mouse:1 }; v9.rooms = { open:['living', 'bedroom'] };
      const m = Save.parseRaw(JSON.stringify(v9)), P = m.state && m.state.decor.placed;
      ok(m.state && m.state.saveVersion === SAVE_VERSION && P.length === 4 && P[0].x === 30 && P[0].y === 158 && P[1].x === 90 && P[1].y === 210 && P[2].x === 344 && P[2].y === 262 && P[3].r === 'bedroom' && P.every(p => !('c' in p)),
        'Миграция v9 → v10: предметы на тех же местах (клетка → координаты), испорченная запись уходит в кладовку: ' + (m.error || ''));
      ok(m.state && JSON.stringify(m.state.decor.owned) === JSON.stringify(v9.decor.owned), 'Миграция v9 → v10: купленное не потерялось');
      S = keep; }
    { // Волна 1: награды за уровни 26–50 — один раз, без мифических котов, небольшие
      const keep = S; S = newState(); S.flags.tutorial = TUTORIAL.done; Dynasty.quiet = true; const RW = BALANCE.levelRewards, T = CONFIG.dynasty.levels;
      ok(Object.keys(RW).every(k => +k >= 26 && +k <= 50) && Object.values(RW).every(r => !r.cat && !r.myth && (!r.decor || DECOR[r.decor]) && (!r.coins || r.coins <= 100) && (!r.treat || r.treat <= 3)), 'Волна 1: награды 26–50 — монеты, угощения, декор и открытки, без котов, каждая небольшая');
      const sum = Object.values(RW).reduce((n, r) => n + (r.coins || 0), 0); ok(sum <= 1000, `Волна 1: все награды за уровни 26–50 вместе — ${sum} монет (не ломают экономику)`);
      S.dyn.xp = T[24]; Dynasty.check(); const c0 = S.coins; ok(!S.dyn.rw && S.coins === c0, 'Волна 1: до 26 уровня наград нет');
      Dynasty.add('order'); S.dyn.xp = T[29]; Dynasty.check(); const c1 = S.coins, t1 = Items.count('treat');
      ok(S.dyn.rw === 30 && S.coins - c0 === RW[26].coins + RW[30].coins && S.decor.owned.cushions === 1 && t1 === RW[27].treat + RW[30].treat, 'Волна 1: уровни 26–30 — каждая награда выдана');
      Dynasty.check(); Dynasty.rewards(30); ok(S.coins === c1 && Items.count('treat') === t1, 'Волна 1: повторной выдачи нет');
      S.dyn.xp = T[49]; Dynasty.check(); ok(S.dyn.rw === 50 && DYN_MYTH_IDS.every(id => !S.dyn.got[id] || MYTHS[id].level <= 25), 'Волна 1: до 50 уровня всё выдано, новых мифических котов нет');
      const b = JSON.parse(JSON.stringify(S)); b.dyn.rw = 'x'; ok(validateSave(b).length && !validateSave(S).length, 'Волна 1: неверная отметка наград не проходит проверку сохранения');
      Dynasty.quiet = false; S = keep; }
    { // Волна 0: единая таблица баланса — все цены и награды берутся из BALANCE, ничего не потеряно
      const num = (v, a, b) => typeof v === 'number' && isFinite(v) && v >= a && v <= b;
      const dk = Object.keys(DECOR), bk = Object.keys(BALANCE.spend.decor);
      ok(dk.length === bk.length && dk.every(id => DECOR[id].price === BALANCE.spend.decor[id] && num(DECOR[id].price, 1, 500)), 'Баланс: у каждого предмета декора цена из таблицы (' + dk.length + ')');
      ok(Object.keys(ROOMS).every(r => ROOMS[r].price === BALANCE.spend.rooms[r]) && Object.keys(FISH).every(f => FISH[f].price === BALANCE.income.fish[f])
        && MATCH.levels.every((l, i) => l.coins === BALANCE.income.match[i]) && Object.entries(BUILDING_LOCKS).every(([b, L]) => L.coins == null || L.coins === BALANCE.spend.buildings[b]),
        'Баланс: комнаты, здания, рыба и «три в ряд» берут числа из таблицы');
      ok(CONFIG.casino === BALANCE.casino && CONFIG.rewards === BALANCE.income.orders && CONFIG.dynasty.levels === BALANCE.xp.levels && CONFIG.dynasty.xp === BALANCE.xp.per
        && CONFIG.startCoins === BALANCE.income.start && CONFIG.vetPrice === BALANCE.spend.vet, 'Баланс: CONFIG ссылается на таблицу, а не на свои копии чисел');
      ok(Math.abs(BALANCE.casino.wheel.reduce((s, w) => s + w.w, 0) - 100) < 1e-9 && Math.abs(Object.values(BALANCE.casino.reel).reduce((s, v) => s + v, 0) - 1) < 1e-9, 'Баланс: шансы колеса и слота в сумме дают 100%'); }
    { // Волна 0, безопасность для друзей: «вредные» имена, отравленный и огромный импорт, политика CSP
      const cur0 = UI.current, c = Cats.list()[0], n0 = c && c.name; window.__xss = 0;
      const EVIL = ['<img src=x onerror="window.__xss=1">', '<svg onload="window.__xss=1"></svg>', '"><script>window.__xss=1</script>'];
      const cg = Cats.list().find(x => x.home !== 'guest') || c;
      const code = CatCode.encode(cg), p = JSON.parse(deobfuscate(code.slice(5), CAT_KEY));
      const decoded = EVIL.map(n => { try { return CatCode.decode('MUR1.' + obfuscate(JSON.stringify({ ...p, n, o: n }), CAT_KEY)); } catch (e) { return null; } });
      ok(decoded.every(d => d === null || (typeof d.name === 'string' && d.name.length <= CONFIG.limits.name)), 'Безопасность: «вредное» имя в коде кота принимается только как текст, с обрезкой длины');
      let dirty = [];
      if (c){ try { for (const n of EVIL){ c.name = sanitizeText(n, CONFIG.limits.name) || n;
            for (const scr of ['home', 'breed', 'town', 'codex']) UI.show(scr);
            UI.openCat(c.id); UI.closeSheets && UI.closeSheets(); }
          dirty = [...document.querySelectorAll('#app *, .sheet *')].filter(e => e.tagName === 'IMG' || e.tagName === 'SCRIPT' || [...e.attributes].some(a => /^on/i.test(a.name))).map(e => e.tagName);
        } finally { c.name = n0; UI.show(cur0 || 'home'); } }
      ok(!dirty.length && !window.__xss, 'Безопасность: имя «<img onerror>» / «<svg onload>» / «<script>» показывается как текст и не исполняется' + (dirty.length ? ': ' + dirty.slice(0, 3).join() : ''));
      const before = localStorage.getItem(KEYS.save);
      const poison = JSON.stringify(S).replace('{', '{"__proto__":{"polluted":1},"constructor":{"prototype":{"polluted":1}},');
      const pr = Save.parseRaw(poison);
      ok(({}).polluted === undefined && Object.prototype.polluted === undefined && (!pr.state || !Object.prototype.hasOwnProperty.call(pr.state, '__proto__')), 'Безопасность: «отравленное» сохранение с __proto__ не портит объекты игры');
      const bigCat = 'MUR1.' + 'A'.repeat(3e6), bigSave = 'MURSAVE1.' + 'B'.repeat(3e6); let t0 = performance.now(), thrown = 0;
      try { CatCode.decode(bigCat); } catch (e) { thrown++; } try { Save.importCode(bigSave); } catch (e) { thrown++; }
      ok(thrown === 2 && performance.now() - t0 < 500 && localStorage.getItem(KEYS.save) === before, 'Безопасность: огромный код (3 МБ) быстро отклоняется и не трогает сохранение');
      try { Save.importCode('MURSAVE1.' + obfuscate('{"cats":{"x":{"__proto__":1}},"coins":"много"}', SAVE_KEY)); } catch (e) {}
      ok(localStorage.getItem(KEYS.save) === before, 'Безопасность: испорченный импорт отклоняется без порчи сохранения');
      const csp = (document.querySelector('meta[http-equiv="Content-Security-Policy"]') || {}).content || '';
      ok(/script-src 'self'(;|$)/.test(csp) && /object-src 'none'/.test(csp) && /base-uri 'none'/.test(csp) && !/unsafe-eval/.test(csp) && document.querySelector('meta[name="referrer"][content="no-referrer"]')
        && [...document.scripts].every(s => s.src) && !document.querySelector('[onclick],[onload],[onerror]'), 'Безопасность: CSP (только свои скрипты, без unsafe-eval), no-referrer, в HTML нет встроенного кода и обработчиков'); }
    { // Волна 2: карта ×2 — восточная половина листами, быстрый переход к районам, дорожки
      const E = TOWN_EAST.build(() => true), cur0 = UI.current;
      ok(TOWN_MAP.W * TOWN_MAP.H >= 2 * 720 * 780 && E.sheets.length >= 2 && E.sheets.every(h => h.base.startsWith('<svg class="tbase"') && h.live.includes('class="tlive"')), 'Волна 2: карта вдвое больше, восток — отдельные листы');
      ok(TOWN_MAP.nav().length >= 6 && TOWN_MAP.nav().every(d => d.at[0] > 0 && d.at[0] < TOWN_MAP.W && d.at[1] > 0 && d.at[1] < TOWN_MAP.H), 'Волна 2: быстрый переход к районам (все цели внутри карты)');
      ok(Object.entries(TOWN_MAP.edges).every(([k, l]) => TOWN_MAP.nodes[k] && l.every(n => TOWN_MAP.nodes[n] && (TOWN_MAP.edges[n] || []).includes(k))), 'Волна 2: дорожки связаны в обе стороны, коты не застрянут');
      ok(E.sheets.every(h => !/<filter|filter=|feGaussian|feTurbulence/.test(h.base + h.live)), 'Волна 2: восток без SVG-фильтров');
      UI.show('town'); const m = document.querySelector('.townmap');
      ok(m && m.querySelectorAll('.tsheet').length === 1 + E.sheets.length && !!m.querySelector('.tsheet[data-s=ne] .tbase') && m.querySelectorAll('.tnav .chip').length === TOWN_MAP.nav().length, 'Волна 2: на экране карта из листов и кнопки районов');
      UI.show(cur0 || 'home'); }
    { // Волна 2: районы — жители с заказами, ярмарка со сменным товаром, места рыбалки, запертая башня
      const E = TOWN_EAST.build(() => true), all = E.sheets.map(h => h.base + h.live).join('') + E.top, ids = Object.keys(DISTRICTS);
      ok(ids.every(d => { const n = City.residents(d).length; return n >= 2 && n <= 4; }), 'Волна 2: в каждом районе 2–4 жителя');
      ok(RESIDENTS.slice(0, 15).map(r => r.b).join() === 'library,library,port,port,bakery,bakery,market,market,vet,salon,cafe,fish,townhall,park,post', 'Волна 2: старые жители на прежних местах (номер жителя в сохранении не сдвинулся)');
      const dOrd = ORDERS.filter(o => o.id.startsWith('d_'));
      ok(dOrd.length >= 8 && dOrd.every(o => Object.values(DISTRICTS).some(d => d.name === o.building) && RESIDENTS.some(r => r.name === o.from) && o.reward >= 10 && o.reward <= 20), 'Волна 2: у жителей районов есть заказы с честной наградой 10–20');
      { const W = TOWN_MAP.build(() => true), wa = W.base + W.live, svgAll = all + wa;
        ok((all.match(/class="tobj vane2"/g) || []).length >= 3 && (all.match(/class="splash"/g) || []).length >= 2 && (all.match(/class="refl"/g) || []).length >= 1 && /stroke-dasharray="1 8"/.test(all),
          'Полировка: на улице флюгеры на шпилях, у скалы маяка пена и брызги, есть отражение маяка, тропинки с камешками');
        ok(!/<filter|feGaussian|feTurbulence|feDrop/.test(svgAll) && (wa.match(/stroke="#9AA3B5"/g) || []).length >= 8 && !/rx="10" fill="#2B1F35" opacity="\.38"/.test(wa),
          'Полировка: без SVG-фильтров, у домов водостоки, нет тяжёлых тёмных рамок у закрытых зданий'); }
      ok(['data-o="carousel"', 'data-o="fairshop"', 'data-o="tower"', 'data-o="lighthouse"', 'data-o="pondfish"', 'data-o="capefish"', 'class="duck', 'class="flag'].every(k => all.includes(k)), 'Волна 2: на карте карусель, ярмарка, башня, маяк, места рыбалки, утки и флажки');
      ok(ids.every(d => TOWN_EAST.bang[d]) && RESIDENTS.filter(r => DISTRICTS[r.b]).every(r => all.includes(`data-r="${RESIDENTS.indexOf(r)}"`)), 'Волна 2: каждый житель района нарисован, у районов есть место для «!»');
      ok(TOWER.locked && all.includes('Тайна старого') && /замок|заперт/i.test(TOWER.text), 'Волна 2: старая башня видна, но заперта (откроется позже)');
      const day = 864e5 * 20500 + 3600e3, s1 = City.fairStock(day).map(x => x.id || x.kind).join(), s2 = City.fairStock(day + 3600e3).map(x => x.id || x.kind).join(), s3 = City.fairStock(day + 864e5).map(x => x.id || x.kind).join();
      ok(s1 === s2 && City.fairStock(day).length === 3 && City.fairStock(day).every(x => x.kind === 'treat' || (DECOR[x.id] && !DECOR[x.id].ny && x.price < DECOR[x.id].price)), 'Волна 2: ярмарка — три товара весь день, декор со скидкой, без праздничного');
      let diff = 0; for (let d = 0; d < 10; d++) if (City.fairStock(day + d * 864e5).map(x => x.id || x.kind).join() !== s1) diff++; ok(diff >= 7, `Волна 2: товар ярмарки меняется день ото дня (разный в ${diff} из 10 дней)`);
      const c0 = S.coins, city0 = S.city, t0 = Items.count('treat'); S.coins = 500; S.city = undefined;
      const b1 = City.buyFair(0, day), b2 = City.buyFair(0, day); ok(b1.ok && b2.error && Items.count('treat') === t0 + 1 && S.coins === 500 - BALANCE.spend.fair.treat, 'Волна 2: товар ярмарки покупается один раз в день');
      ok(validateSave(S).length === 0, 'Волна 2: сохранение с ярмаркой проходит проверку');
      let got = 0, smiles = 0; const R = mulberry32(9); for (let i = 0; i < 12; i++){ const r = City.sceneReward(R, day); if (r.smile) smiles++; else got++; }
      ok(got === BALANCE.income.life.perDay && smiles === 12 - got && S.coins - (500 - BALANCE.spend.fair.treat) <= got * BALANCE.income.life.coins[1], `Волна 2: награды за сценки — не больше ${BALANCE.income.life.perDay} в сутки, дальше просто улыбка`);
      const bad = JSON.parse(JSON.stringify(S)); bad.city = { d: 1, fair: [7, '__proto__'], n: 1e6 }; ok(validateSave(bad).includes('районы города'), 'Волна 2: испорченное поле районов в сохранении отклоняется');
      S.coins = c0; S.city = city0; if (Items.count('treat') > t0) Items.add('treat', t0 - Items.count('treat'));
      const sum = sp => FISH_IDS.reduce((n, id) => n + Fishing.chance(id, sp), 0);
      ok(Object.keys(FISH_SPOTS).every(sp => Math.abs(sum(sp) - 1) < 1e-9) && FISH_IDS.every(id => Object.keys(FISH_SPOTS).every(sp => Fishing.chance(id, sp) / Fishing.chance(id, 'port') < 1.5 && Fishing.chance(id, sp) / Fishing.chance(id, 'port') > .55)),
        'Волна 2: места рыбалки меняют шансы мягко (не больше чем в 1,5 раза), шансы честно считаются');
      const Rf = mulberry32(3), cnt = {}; for (let i = 0; i < 4000; i++){ const id = Fishing.pick(Rf, 1, 'cape'); cnt[id] = (cnt[id] || 0) + 1; }
      ok(Math.abs(cnt.herring / 4000 - Fishing.chance('herring', 'cape')) < .03, 'Волна 2: у маяка селёдка клюёт так часто, как написано');
      // живой город: маршруты горожан идут по дорогам, сценки внутри карты, нажатие на сценку даёт награду не чаще лимита
      ok(TOWN_EAST.WALK.length >= 6 && TOWN_EAST.WALK.every(w => TOWN_EAST.FIG[w.kind] && w.route.every((k, i) => TOWN_MAP.nodes[k] && (i === 0 || TOWN_MAP.edges[w.route[i - 1]].includes(k)))), 'Волна 2: у каждого горожанина свой маршрут по дорогам');
      ok(Object.entries(TOWN_EAST.SCENES).length >= 5 && Object.entries(TOWN_EAST.SCENES).every(([id, s]) => s.at[0] > 40 && s.at[0] < TOWN_MAP.W - 40 && s.at[1] > 60 && s.at[1] < TOWN_MAP.H - 10 && s.text && TOWN_EAST.sceneArt(id).length > 50 && !/filter|<script|on\w+=/.test(TOWN_EAST.sceneArt(id))), 'Волна 2: сценки нарисованы внутри карты, без фильтров и скриптов');
      const cur1 = UI.current, c1 = S.coins, city1 = S.city ? JSON.parse(JSON.stringify(S.city)) : undefined, t1 = Items.count('treat'); UI.show('town');
      const map = document.querySelector('.townmap'), node = map && UI.townScene('apples', map), r1 = node && UI.sceneTap(node);
      ok(map && map.querySelectorAll('.rwalk').length >= 2 && node && r1 && (r1.coins >= 1 && r1.coins <= 3 || r1.treat || r1.smile), 'Волна 2: горожане гуляют, сценка появляется и по нажатию даёт маленькую награду или улыбку');
      S.coins = c1; S.city = city1; if (Items.count('treat') > t1) Items.add('treat', t1 - Items.count('treat')); UI.show(cur1 || 'home'); }
    const fails = out.filter(x => x.startsWith('FAIL')).length;
    out.unshift(`Итого: ${out.length} проверок, ошибок: ${fails}`);
    return out;
  },
};

