/* =====================================================================
   13. ОТЛАДОЧНЫЕ ИНСТРУМЕНТЫ (самопроверки — в tests.js, грузятся по запросу)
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
    Debug.loadTests().catch(() => {}); // экран отладки — заранее подгружаем самопроверки
    const s = $('#scr-debug'), pre = el('pre', { text: 'Нажми «Запустить проверки».' }), gal = el('div', { class: 'grid' }), ta = el('textarea');
    s.replaceChildren(el('h2', { text: 'Отладка' }),
      el('button', { class: 'btn', text: 'Запустить проверки', onclick: () => { pre.textContent = 'Загружаю проверки…'; Debug.loadTests().then(async () => { const r = Debug.runTests(); pre.textContent = r.join('\n'); const a = Debug.testsAsync ? await Debug.testsAsync() : []; if (a.length) pre.textContent = r.concat('— асинхронные проверки —', a).join('\n'); }, e => { pre.textContent = e.message; }); } }),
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
    box.replaceChildren(el('h3', { style: 'grid-column:1/-1', text: `${MYTH_IDS.length} мифических (за уровни 5, 10, 15, 20, 25, 50, зимний — за подарки под ёлкой, и три волны 3)` }), ...myth, ...tmp.childNodes); },
  galleryFx(box){ const L = this.fxCats(), all = [...L.legendary, ...L.rare], sigs = all.map(c => this.fxSig(c));
    const card = c => { const v = playerView(c), fx = rareFx(v.pheno, c.seed, v.rarity.tier);
      return this.card(c, `${v.rarity.name}: ${rareFxNames(fx).join(', ') || '—'}`); };
    box.replaceChildren(el('h3', { style: 'grid-column:1/-1', text: '12 легендарных' }), ...L.legendary.map(card), el('h3', { style: 'grid-column:1/-1', text: '8 редких' }), ...L.rare.map(card),
      el('p', { style: 'grid-column:1/-1', class: 'muted', text: new Set(sigs).size === sigs.length ? 'Все наборы эффектов разные ✓' : 'Есть совпадения наборов!' })); },
  /** Дополнение 2 (Б1): симуляция рыбалки «аккуратным игроком» (держит, когда центр зоны с учётом скорости ниже рыбы).
      Возвращает долю поклёвок каждого вида, шанс вытащить рыбу и монеты в минуту (поклёвка + вываживание + 2 с на заброс). */
  fishSim(N = 3000, seed = 31, cat = null, spot = 'port', ctx = 'all'){ /* этап 2: ctx 'all' — клюют все 30 рыб (для средних чисел), иначе { night, season } */ const R = mulberry32(seed), B = Fishing.bonus(cat), bites = {}, got = {}, tries = {}; let time = 0, coins = 0, leg = 0;
    for (let i = 0; i < N; i++){ const id = Fishing.pick(R, B.leg, spot, ctx); bites[id] = (bites[id] || 0) + 1; if (FISH[id].tier === 'legendary') leg++;
      time += Fishing.biteDelay(R, cat) + 2; const s = Fishing.start(id, cat, R); let r = null;
      let hold = false, nx = 0; // «человеческая» реакция: решение раз в ~0,2 с, иногда с ошибкой
      while (!r && s.t < 120){ if (s.t >= nx){ hold = (s.z + s.zh / 2 + s.v * .28 < s.f) !== (R() < .12); nx = s.t + .16 + R() * .1; } r = Fishing.step(s, 1 / 30, hold); }
      time += s.t; tries[id] = (tries[id] || 0) + 1; if (r === 'caught'){ got[id] = (got[id] || 0) + 1; coins += FISH[id].price; } }
    const catchRate = Object.fromEntries(FISH_IDS.map(id => [id, +((got[id] || 0) / (tries[id] || 1)).toFixed(2)]));
    return { N, legendaryBite: leg / N, bites, catchRate, coinsPerMin: coins / (time / 60), stuck: 0 }; },
  /** Этап 2: «Мурджек» по настоящей логике — игрок играет простую базовую стратегию. Возврат = выплаты / ставки. */
  jackSim(N = 20000, seed = 7){ const R = mulberry32(seed), keep = S, uc = UI.updateCoins, ss = Save.schedule; S = newState(); S.coins = 1e9; UI.updateCoins = () => {}; Save.schedule = () => {}; let bet = 0, pay = 0; try {
    for (let i = 0; i < N; i++){ const st = Casino.jackStart(10, R); bet += 10; if (st.end){ pay += st.end.pay; continue; }
      let end = null; while (!end){ const r = S.casino.jack, t = Jack.total(r.p), soft = Jack.soft(r.p), d = Jack.val(r.d[0]);
        if (r.p.length === 2 && !soft && (t === 11 || (t === 10 && d < 10) || (t === 9 && d >= 3 && d <= 6))){ bet += 10; end = Casino.jackDouble(R).end; break; }
        const hit = soft ? t <= 17 || (t === 18 && d >= 9) : t <= 11 || (t === 12 && (d < 4 || d > 6)) || (t >= 13 && t <= 16 && d >= 7);
        end = hit ? Casino.jackHit(R).end : Casino.jackStand(R).end; }
      pay += end.pay; } } finally { S = keep; UI.updateCoins = uc; Save.schedule = ss; }
    return { N, rtp: pay / bet }; },
  /** Этап 2: «Кот на шкафу» — игрок всегда забирает на целевом множителе. Возврат = выплаты / ставки, у любой цели ≈ rtp. */
  crashSim(N = 20000, seed = 9, target = 2){ const R = mulberry32(seed), keep = S, uc = UI.updateCoins, ss = Save.schedule; S = newState(); S.coins = 1e9; UI.updateCoins = () => {}; Save.schedule = () => {}; let pay = 0, hist = []; try {
    for (let i = 0; i < N; i++){ Casino.crashStart(10, R); const at = S.casino.crash.at; hist.push(at); pay += at > target ? Casino.crashCash(target).pay : (Casino.crashFall(), 0); } } finally { S = keep; UI.updateCoins = uc; Save.schedule = ss; }
    return { N, rtp: pay / (N * 10), max: hist.reduce((a, b) => Math.max(a, b), 0), instant: hist.filter(x => x < 1.01).length / N }; },  /** Дополнение 2: симуляция казино по настоящей логике выбора призов. Возврат — монеты + декор (по цене) + угощение (CONFIG.casino.treatValue);
      «Ещё раз!» считается как ещё один прокрут (возврат = базовый / (1 − доля «Ещё раз!»)). */
  /** Волна 0: симуляция опыта династии для трёх стилей игры (ожидаемые значения, без случайности).
      Темп — действия за час игры; разовые источники (звёзды головоломок, открытия, рыбы, уровни «три в ряд», статьи) кончаются.
      Возвращает часы игры до уровней 5/10/25/40/50, а для «10 минут в день» — ещё и дни. Debug.balanceSim() → таблица в консоль. */
  STYLES: {
    // этап 6: + выставки и экспедиции (за реальный день: их держат лимит и таймеры), рекорды мини-игр — за час игры
    // Ядро 11: + мечты, раскрытые дела детектива и свои породы (за час игры); vet — проверок у ветеринара за час (для монет)
    // пункт 28: miss — минут в час на «Доске заданий» (ночные дела, происшествия, гости, следы, поручения, дружба), team — командных задач за час
    active:    { name:'Активный',       orders:7,   kittens:9,  fish:5, match:2,  guide:4, sessionMin:60, showsDay:3, tripsDay:5, games:2, dreams:.25, det:1,   breeds:.05, vet:1.5, miss:8, team:.5 },
    collector: { name:'Коллекционер',   orders:3.5, kittens:20, fish:2, match:.5, guide:3, sessionMin:45, showsDay:2, tripsDay:3, games:.5, dreams:.4,  det:1.5, breeds:.15, vet:3, miss:6, team:.3 },
    daily:     { name:'10 минут в день', orders:6,   kittens:10, fish:3, match:1,  guide:3, sessionMin:10, showsDay:1, tripsDay:2, games:.5, dreams:.2,  det:.8,  breeds:.05, vet:1, miss:2, team:.2 },
  },
  balanceSim(style, hours){ if (!style){ const t = {}; for (const k in this.STYLES) t[k] = this.balanceSim(k); console.table(t); return t; }
    const P = this.STYLES[style], X = CONFIG.dynasty.xp, T = CONFIG.dynasty.levels, step = 1 / 60; // шаг — минута игры
    const pool = { stars: Object.values(LEVELS).filter(L => !L.team).length * 3, team: typeof TEAM_LEVELS !== 'undefined' ? Object.keys(TEAM_LEVELS).length * 3 : 0, /* пункт 28: командные задачи — свой темп (P.team) */ disc: Object.keys(BREEDS).length + GENE_IDS.reduce((n, g) => n + Object.values(GENES[g].alleles).filter(a => a.mutant).length, 0),
      genes: GENE_IDS.reduce((n, g) => n + Object.keys(GENES[g].alleles).length, 0), fish: Object.keys(FISH).length, match: MATCH.levels.length, guide: GUIDE_IDS.length, story: typeof STORY !== 'undefined' ? STORY.length + 1 : 0, rec: 40, mybreed: BALANCE.core && BALANCE.core.breed ? BALANCE.core.breed.limit : 0 };
    const left = { ...pool }, take = (k, want) => { const v = Math.min(left[k], want); left[k] -= v; return v; };
    let xp = 0, h = 0; const at = {}, want = [5, 10, 25, 40, T.length], xpAt = [];
    while (h < 400 && (hours ? xpAt.length < hours.length : xp < T[T.length - 1])){ h += step;
      // этап 6: время на выставки (~1,5 мин), экспедиции (~1 мин) и мини-игры (~3 мин) уходит из времени на остальное
      const busy = P.showsDay != null && (X.show || X.trip || X.game) ? Math.min(.6, (P.showsDay / (P.sessionMin / 60) * 1.5 + P.tripsDay / (P.sessionMin / 60) + P.games * 3 + (P.miss || 0)) / 60) : 0, fr = 1 - busy; // пункт 28: + время на доске заданий
      const ord = P.orders * step * fr, kit = P.kittens * step * fr;
      xp += ord * X.order + take('stars', ord * 2.4) * X.star + kit * X.birth + take('team', (P.team || 0) * step * 2.4) * X.star;
      // открытия: чем меньше неоткрытого, тем реже котёнок приносит новое (коллекционер ищет нарочно — чаще)
      const pd = (style === 'collector' ? .1 : .05) * left.disc / pool.disc, pg = .25 * left.genes / pool.genes;
      xp += take('disc', kit * pd) * X.discovery + take('genes', kit * pg) * X.gene;
      xp += take('fish', P.fish * step * fr * .35 * left.fish / pool.fish) * X.fish + take('match', P.match * step * fr * .6) * X.matchLevel + take('guide', P.guide * step) * X.guide;
      // этап 6: выставки и экспедиции — в реальный день (perH = в день / часов игры в день); сюжет — по главе за экспедицию; рекорды мини-игр редеют
      if (P.showsDay != null){ const dayH = P.sessionMin / 60, tr = P.tripsDay / dayH * step;
        xp += P.showsDay / dayH * step * (X.show || 0) + tr * (X.trip || 0) + take('story', tr * .35) * (X.story || 0) + take('rec', P.games * step * .5 * left.rec / pool.rec) * (X.game || 0); }
      // Ядро 11: мечта (опыт), дела детектива (в среднем: 3 из 4 — котятами, часть — почти очевидные), свои породы (как открытие)
      if (P.dreams != null) xp += P.dreams * step * fr * (X.dream || 0) + P.det * step * fr * (.75 * ((X.detective || 0) * .8) + .25 * (X.detectiveVet || 0)) + take('mybreed', P.breeds * step * fr) * (X.discovery || 0) * (BALANCE.core.breed.xp || 1);
      for (const L of want) if (!at[L] && xp >= T[L - 1]) at[L] = +h.toFixed(1);
      while (hours && xpAt.length < hours.length && h >= hours[xpAt.length] - 1e-9) xpAt.push(xp); }
    if (hours) return xpAt;
    const out = { стиль: P.name }; for (const L of want) out['ур.' + L + ', ч'] = at[L] || '>400';
    out['опыт/ч в начале'] = Math.round(P.orders * (X.order + 2.4 * X.star) + P.kittens * X.birth);
    if (P.sessionMin <= 10) for (const L of [10, 25, 50]) out['ур.' + L + ', дней'] = at[L] ? Math.ceil(at[L] * 60 / P.sessionMin) : '—';
    return out; },
  /** Ядро 11: оценка монет для трёх стилей (ожидаемые значения за час игры). Доход: заказы, выставки, экспедиции, рыбалка, мечты, награды за уровни,
      коты-работники (копят по реальному времени, до 12 ч). Траты: постоянные (ветеринар, тихий уголок, угощения на ярмарке) и разовые
      (комнаты, здания, лаборатория, декор дома и города). Возвращает, через сколько часов игры куплено всё разовое и сколько монет остаётся к 30 ч. */
  coinSim(style){ if (!style){ const t = {}; for (const k in this.STYLES) t[k] = this.coinSim(k);
      // правки 6: отдельная строка «долгие траты» — из чего они складываются (монеты самого игрока; в проекты жители добавляют свою долю)
      if (typeof longSpendTotal === 'function'){ const L = longSpendTotal(); t['долгие траты'] = { стиль: 'долгие траты', 'проекты': L.projects, 'отделка комнат': L.finish, 'украшения салона': L.acc, 'всего': L.projects + L.finish + L.acc }; }
      console.table(t); return t; }
    const P = this.STYLES[style], I = BALANCE.income, dayH = P.sessionMin / 60, L = BALANCE.core.lab, trip = Object.values(TRIP_LOCS).reduce((n, t) => n + t.coins, 0) / Object.keys(TRIP_LOCS).length;
    const prize = BALANCE.w3.shows.prize.reduce((a, b) => a + b, 0) / BALANCE.w3.shows.prize.length, dreamC = BALANCE.core.dream.coins + BALANCE.core.dream.perTrait * 3;
    const workers = 4, town = Math.min(24, I.town.maxHours) * I.town.coinsPerHour * workers / dayH; // за реальный день копится до 12 ч, в среднем 4 работника
    const inc = { заказы: P.orders * 22 * (1 - (P.miss || 0) / 60), /* пункт 28: время на доске заданий — вместо части заказов */ выставки: P.showsDay / dayH * prize, экспедиции: P.tripsDay / dayH * trip * .85, рыбалка: P.fish * 5, мечты: P.dreams * dreamC, уровни: 600 / 30, город: town, миссии: this.missionCoins(P).perH };
    const income = Object.values(inc).reduce((a, b) => a + b, 0), ex = P.vet / 3, adv = (L.advert.common + L.advert.uncommon + L.advert.rare) / 3, spendH = P.vet * CONFIG.vetPrice + ex * 10 * CONFIG.vetPrice * L.exam + P.kittens * .3 * L.corner + BALANCE.spend.fair.treat + P.dreams * 2 * adv + P.dreams * 3 * L.strays;
    // по желанию и с пользой: проверки и полный осмотр (≈ треть от числа проверок), 2 объявления и 3 вызова бродяг на мечту
    const once = Object.values(BALANCE.spend.rooms).reduce((a, b) => a + b, 0) + Object.values(BALANCE.spend.buildings).reduce((a, b) => a + b, 0) + L.map + Object.values(L.books).reduce((a, b) => a + b, 0)
      + Object.values(L.upgrades).reduce((a, b) => a + b, 0) + (typeof DECOR !== 'undefined' ? Object.values(DECOR).reduce((n, d) => n + (d.price || 0), 0) : 0) + (typeof TDECOR !== 'undefined' ? Object.values(TDECOR).reduce((n, d) => n + (d.price || 0), 0) : 0);
    const mOnce = this.missionCoins(P).once, net = income - spendH, oPerH = (P.miss || 0) * 8; // пункт 28: разовые награды миссий приходят постепенно — ≈8 монет за минуту на доске заданий
    let all = '>400'; if (net > 0) for (let h = 0, acc = 0, got = 0; h < 400; h += .1){ const o = Math.min(mOnce - got, oPerH * .1); got += o; acc += net * .1 + o; if (acc >= once){ all = +(h + .1).toFixed(1); break; } }
    // правки 6: долгие траты (проекты, отделка, украшения) — после разовых; когда куплено всё и сколько остаётся к 50-му уровню
    const LS = typeof longSpendTotal === 'function' ? longSpendTotal() : null, long = LS ? LS.projects + LS.finish + LS.acc : 0;
    let allL = '>400'; if (net > 0 && long) for (let h = 0, acc = 0, got = 0; h < 400; h += .1){ const o = Math.min(mOnce - got, oPerH * .1); got += o; acc += net * .1 + o; if (acc >= once + long){ allL = +(h + .1).toFixed(1); break; } }
    const h50 = this.balanceSim(style)['ур.50, ч'], left50 = typeof h50 === 'number' ? Math.round(Math.max(0, net * h50 + mOnce - once - long)) : '—';
    const extra = long ? { 'долгие траты': long, 'долгие куплены к, ч': allL, 'остаток к ур.50': left50 } : {};
    return { стиль: P.name, ...extra, 'доход/ч': Math.round(income), 'из них город': Math.round(inc.город), 'из них миссии': Math.round(inc.миссии), 'миссии разово': mOnce, 'доля миссий': +(inc.миссии / income).toFixed(2), 'траты/ч': Math.round(spendH), 'разовые траты': once, 'всё куплено к, ч': all, 'всё куплено к, дней': typeof all === 'number' ? Math.ceil(all / dayH) : '—', 'остаток к 30 ч': Math.round(Math.max(0, net * 30 + mOnce - once)), 'объявлений на остаток': Math.floor(Math.max(0, net * 30 + mOnce - once) / adv) }; },
  /** Пункт 28: монеты с «Доски заданий» для стиля P. perH — повторяемое за час игры: происшествия (не чаще раза в everyMin мин, игрок берёт ~половину),
      ночные дела (~3 готовых за реальный день), блюда на заказ (~2 в день — держат продукты), «Котик в гости» (через день) и сезонные дела (5 за ~90 дней).
      once — разовое: первые победы командных задач, гости, дела «Тайных следов», фотоохота, музей, дружба (в среднем две звезды). */
  missionCoins(P){ const M = BALANCE.missions, dayH = P.sessionMin / 60, share = Math.min(1, (P.miss || 0) / 8), avg = o => Object.values(o).reduce((a, b) => a + b, 0) / Object.keys(o).length;
    const cook = avg(M.errands.cook), lend = M.long.lendDay * 1.5 / 2, season = (M.long.step * 5 + M.long.season) / 90;
    const perH = 60 / M.incident.everyMin * .5 * (M.incident.coins * .7 + M.incident.any * .3) * share + (3 * (M.night.coins * .7 + M.night.two * .3) + 2 * cook + lend + season) / dayH * share;
    const two = o => o[2];
    const once = (typeof TEAM_LEVELS !== 'undefined' ? Object.keys(TEAM_LEVELS).length : 0) * two(M.team.first) + (typeof GUEST_CLIENTS !== 'undefined' ? GUEST_CLIENTS.length : 0) * two(M.guest.first)
      + (typeof TRACE_CASES !== 'undefined' ? TRACE_CASES.length : 0) * two(M.trace.first) + (typeof PHOTO_TASKS !== 'undefined' ? PHOTO_TASKS.length * M.errands.photo + MUSEUM_ITEMS.length * M.errands.museum : 0)
      + (typeof FRIEND_CHAINS !== 'undefined' ? FRIEND_CHAINS.reduce((s, c) => s + c.steps.length * M.long.step + M.long.chain, 0) : 0);
    return { perH: Math.round(perH), once: Math.round(once) }; },  /** «Новые игры»: «Мокрые лапки» по настоящей логике. d — сложность, take — после скольких прыжков забирать (0 — идти до другого берега). Возврат = выплаты / ставки. */
  brookSim(N = 20000, seed = 11, d = 0, take = 0){ const R = mulberry32(seed), keep = S, uc = UI.updateCoins, ss = Save.schedule; S = newState(); S.coins = 1e9; UI.updateCoins = () => {}; Save.schedule = () => {}; let bet = 0, pay = 0, jumps = 0; try {
    const n = CONFIG.casino.brook.modes[d].n, want = take ? Math.min(take, n) : n;
    for (let i = 0; i < N; i++){ Casino.brookStart(10, d, R); bet += 10; while (S.casino.brook){ if (S.casino.brook.k >= want){ pay += Casino.brookCash(R).pay; break; } const r = Casino.brookJump(R); jumps++; if (r.end) pay += r.end.pay; } } }
    finally { S = keep; UI.updateCoins = uc; Save.schedule = ss; } return { ret: pay / bet, jumps: jumps / N }; },
  /** brookN — партий «Мокрых лапок» на каждую сложность и тактику (забирать после 1, 3, 5, 10 прыжков и в конце); по умолчанию столько же, сколько прокрутов. */
  casinoSim(N = 10000, seed = 2024, brookN = N){ const R = mulberry32(seed), C = CONFIG.casino, tot = C.wheel.reduce((n, x) => n + x.w, 0), cnt = {};
    const decAvg = (() => { const l = Object.keys(DECOR).filter(id => !DECOR[id].ny && DECOR[id].price <= C.decorMaxPrice); return l.reduce((n, id) => n + DECOR[id].price, 0) / l.length; })();
    let val = 0, again = 0; for (let i = 0; i < N; i++){ const x = Casino.wheelPick(R); cnt[x.id] = (cnt[x.id] || 0) + 1;
      if (x.kind === 'coins') val += x.n; else if (x.kind === 'decor') val += decAvg; else if (x.kind === 'treat') val += C.treatValue * (x.n || 1); else if (x.kind === 'again') again++; }
    const wheel = C.wheel.map(x => ({ id: x.id, got: (cnt[x.id] || 0) / N, want: x.w / tot }));
    // слот: N оплаченных прокрутов, выпавшие бесплатные прокруты («три лапки») тут же доигрываются
    let any = 0, jack = 0, coins = 0, dec = 0, spins = 0, freeGot = 0; for (let i = 0, fr = 0; i < N || fr > 0; i++){ if (i >= N) fr--; spins++;
      const g = Array.from({ length: 9 }, () => Casino.reelPick(R)), p = Casino.slotPrize(g);
      if (p){ any++; if (p.cat) jack++; coins += p.coins; dec += p.decor; if (p.free){ fr += p.free; freeGot += p.free; } } }
    return { N, wheel, wheelLegendary: (cnt.legendary || 0) / N, wheelReturn: val / N / (1 - again / N) / C.wheelPrice,
      slotAny: any / spins, slotJackpot: jack / spins, slotJackpotPerPaid: jack / N, slotReturn: coins / N / C.slotPrice, slotDecor: dec / N, slotFree: freeGot, slotSpins: spins,
      brook: brookN ? C.brook.modes.map((M, d) => ({ id: M.id, p: M.p, n: M.n, max: Casino.brookMul(d, M.n), take: Object.fromEntries([1, 3, 5, 10, 0].map(t => [t || 'end', this.brookSim(brookN, seed + 101 * d + t, d, t).ret])) })) : null }; },
  /** Проверки этапа 1. Генетика (точный перебор, 1000+ симуляций) — этап 2. */
  /** Пункт 16: самопроверки (tests.js) игрокам не нужны — файл подгружается только по запросу:
      в режиме разработчика, на экране отладки и из tools/run-tests.ps1. Тот же сайт, поэтому CSP (script-src 'self') не мешает,
      и с file:// (двойной щелчок) обычный <script src> тоже работает. */
  _tests: null,
  loadTests(){ if (typeof this.runTests === 'function') return Promise.resolve(true);
    if (this._tests) return this._tests;
    // игра 6: сначала образцы старых сохранений (test-saves.js), потом сами проверки
    return this._tests = new Promise((res, rej) => { const add = (src, next) => { const s = document.createElement('script'); s.src = src; s.onload = next;
        s.onerror = () => { this._tests = null; rej(new Error(src.split('?')[0].split('/').pop() + ' не загрузился')); }; document.head.append(s); };
      add('js/core/test-saves.js?v=' + ASSET_V, () => add('js/core/tests.js?v=' + ASSET_V, () => res(true))); }); },};
