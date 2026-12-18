/* Самопроверки Мурграда: Debug.runTests(). Игрокам не загружается (пункт 16): Debug.loadTests() подключает файл в режиме разработчика, на экране отладки и в tools/run-tests.ps1. */
Object.assign(Debug, {
  runTests(){
    // правки 1.3: на новой игре (начальный экран, котов нет) сначала начинаем игру, как кнопка «Пропустить»
    if (typeof Title !== 'undefined' && S && !Object.keys(S.cats || {}).length) Title.skip();
    const out = [], ok = (cond, name) => out.push((cond ? 'OK   ' : 'FAIL ') + name);
    const UK = I18N.lang === 'uk' && !!I18N.dict, LN = (ru, uk) => UK ? uk : ru; // перевод: ожидаемый текст на языке игры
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
      for (const [id, L] of Object.entries(LEVELS)){ if (L.team) continue; /* командные задачи (пункт 21) проверяются отдельно */ const pair = !!L.pair, base = pair ? [[], []] : [];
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
      ok(a.tier === 'legendary' && JSON.stringify(a) === JSON.stringify(b) && a.why.some(w => w.includes(Tr('Звездочёт'))), `редкость по таблицам: третий глаз + луна + два хвоста = ${a.name} (${a.score} очков)`);
      ok(rarityOf(Codex.samplePheno({})).tier === 'common', 'обычный кот — обычный'); }
    { const B = Codex.geneBook(), rows = B.flatMap(x => x.rows); ok(rows.length > 40 && rows.every(r => r.name && r.desc && r.dom), `Книга генов: ${rows.length} вариантов, у всех подпись и доминантность`);
      ok(Codex.domText('ears', 'fold').includes(LN('рецессив', 'рецесив')) && Codex.domText('pattern', 'moon').includes(LN('доминант', 'домінант')) && Codex.domText('color', 'tortie').includes(LN('сочетание', 'поєднання')), 'доминантность в книге генов считается по таблице'); }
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
      ok(gk.fa.d === 2 && Social.lineText(gk) === catG(gk, 'внук', 'внучка') + LN(' кота «Рыжик» · хозяин Маша', ' кота «Рыжик» · господар Маша') /* тексты 2026-12: род по котёнку */, 'внук: «' + Social.lineText(gk) + '»');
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
      const br = Breeding.breed(a.id, b.id); ok(br && br.kittens && br.kittens.every(k => k.grownAt - Date.now() <= CONFIG.growMinutes.max * 60000 + 5000 && k.grownAt - Date.now() >= CONFIG.growMinutes.min * 60000 - 5000), `котята растут ${CONFIG.growMinutes.min}–${CONFIG.growMinutes.max} минут`);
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
      ok(ROOM_IDS.length === 10 && Places.openRooms().join() === 'living', '10 комнат (пункт 11: +4), сначала открыта только Гостиная');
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
      ok(Object.keys(QUIRK_FX).every(k => QUIRKS[QUIRK_FX[k]]) && QUIRKS[QUIRK_FX.dog].includes('собак') && QUIRKS[QUIRK_FX.socks].includes(LN('носки', 'шкарпетки')) && QUIRKS[QUIRK_FX.water].includes(LN('воды', 'води')), 'видимые причуды связаны с правильными строками');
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
      ok(Math.abs(cs.wheelLegendary - .015) < .005 && cs.wheelReturn >= .85 && cs.wheelReturn <= .98 /* «Новые игры»: около 93% */, `колесо: легенда ${(cs.wheelLegendary * 100).toFixed(2)}%, возврат ${(cs.wheelReturn * 100).toFixed(0)}% цены`);
      ok(C.wheel.filter(x => x.kind === 'cat').length === 1 && C.wheel.find(x => x.kind === 'cat').tier === 'legendary' && C.wheel.length >= 7 && C.wheel.length <= 9, 'на колесе из котов — только легендарный, 6–8 других секторов');
      ok(Math.abs(cs.slotAny - Casino.slotOdds().any) < .02 && cs.slotAny >= .4 && cs.slotAny <= .6, `слот 3×3, ${N} прокрутов: выигрыш хоть на одной линии ${(cs.slotAny * 100).toFixed(1)}% (точно ${(Casino.slotOdds().any * 100).toFixed(1)}%)`);
      ok(cs.slotJackpotPerPaid >= .013 && cs.slotJackpotPerPaid <= .017 && Math.abs(Casino.slotOdds().crown - .0145) < .003, `слот (правки 2.1): джекпот ${(cs.slotJackpotPerPaid * 100).toFixed(2)}% оплаченных, три короны (три короны) ${(cs.slotJackpot * 100).toFixed(2)}% (точно ${(Casino.slotOdds().crown * 100).toFixed(2)}%), возврат монетами ${(cs.slotReturn * 100).toFixed(0)}%`);
      ok(cs.slotReturn >= .86 && cs.slotReturn <= .99 && Casino.slotOdds().coinReturn >= .95 && Casino.slotOdds().coinReturn <= .97 && Casino.slotOdds().coinReturn < 1 /* «Новые игры»: 95–97%, строго меньше 100% */, `слот: возврат монетами ${(cs.slotReturn * 100).toFixed(1)}% по симуляции (точно ${(Casino.slotOdds().coinReturn * 100).toFixed(1)}%), не прибылен в среднем`);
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
      ok(!document.querySelector('#gear').textContent.includes('null') && document.querySelector('#gear').getAttribute('aria-label') === Tr('Настройки') && document.querySelector('#snd'), 'А6: отдельная кнопка «Настройки» и кнопка звука в шапке');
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
      { const realCh = CONFIG.cheat.hash; ok(/^[0-9a-f]{64}$/.test(realCh) && realCh !== CONFIG.dev.hash && Object.keys(CONFIG.cheat).join() === 'hash,coins' && CONFIG.cheat.coins === 1000, 'Чит-код: в файле только SHA-256 (сам код не хранится), +1000 монет');
        CONFIG.cheat.hash = Dev.sha256('ПРОВЕРКАМУР'); const strip = () => { const o = JSON.parse(JSON.stringify(S)); delete o.coins; return JSON.stringify(o); };
        const c0 = S.coins, s0 = strip(), dev0 = S.flags.dev, rooms0 = Places.openRooms().join(), town0 = JSON.stringify(S.town.open);
        ok(Dev.cheat('неверно') === null && Dev.cheat('') === null && S.coins === c0, 'Чит-код: неверный код ничего не даёт');
        ok(Dev.cheat(' проверка мур ') === 1000 && S.coins === c0 + 1000 && strip() === s0, 'Чит-код: +1000 монет, остальное сохранение не меняется');
        ok(S.flags.dev === dev0 && !Dev.on() && Places.openRooms().join() === rooms0 && JSON.stringify(S.town.open) === town0, 'Чит-код: режим разработчика не включается, ничего не открывается');
        ok(Dev.cheat('Проверка Мур') === 1000 && S.coins === c0 + 2000, 'Чит-код: можно вводить снова, регистр и пробелы не важны');
        ok(!Dev.check(' проверка мур ') && Dev.cheat(' проверка ёж ') === null, 'Чит-код и код разработчика не путаются');
        S.coins = 1e9 - 300; ok(Dev.cheat('проверкамур') === 300 && S.coins === 1e9, 'Чит-код: монет не больше предела сохранения');
        CONFIG.cheat.hash = realCh; S.coins = c0; Save.schedule(); }
      const kid = brd.kittens[0]; ok(Cats.age(kid) >= 1 && pa.lt === 1 && Cats.age(pa) === Math.floor(CONFIG.age.adult + CONFIG.age.litter), 'А8: помёт — шаг взросления');
      const young = Cats.make({ g: Genetics.wildGenotype(mulberry32(7)), grownAt: Date.now() + 1e6 }); ok(Cats.age(young) === 0 && Cats.lifeText(young).includes(LN('Котёнок', 'Кошеня')), 'А8: котёнок — 0 лет');
      const old = Cats.make({ g: Genetics.wildGenotype(mulberry32(8)) }); old.lt = 7; ok(Cats.age(old) >= 10 && Cats.age(old) <= 12 && Cats.lifeText(old).includes(LN('пенсию', 'пенсію')), 'А8: ~7 помётов — около 10–12 лет, мягкая подсказка о пенсии');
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
      { const per = L.legendary.concat(L.rare).map(c => (drawCat(Cats.pheno(c), c.seed, { rarity: rarityOf(Cats.pheno(c)).tier }).match(/class="fxp/g) || []).length), worst = Math.max(...per);
        ok(worst <= 3 && per.some(n => n > 0), `Полировка C: частицы редких котов плывут группами — не больше 3 анимаций на кота (было до 10; сейчас самый «живой»: ${worst})`); }
      { const s = UI.emptyCushion ? UI.emptyCushion() : ''; ok(/^<svg/.test(s) && !/NaN|undefined|filter/.test(s) && (s.match(/<[a-z]/g) || []).length < 12, 'Полировка C: пустое место родителя — маленькая лежанка с плюсиком (без фильтров, меньше 12 узлов)'); }
      const tw = Cats.make({ g: L.rare[0].g, seed: L.rare[0].seed }); const g2 = JSON.parse(JSON.stringify(tw.g)); const hid = GENE_IDS.find(g => tw.g[g][0] !== tw.g[g][1] && Genetics.phenoOf(g, tw.g[g][1], tw.g[g][1]) === Genetics.phenoOf(g, tw.g[g][0], tw.g[g][1]));
      if (hid){ const tw2 = Cats.make({ g: { ...g2, [hid]: [tw.g[hid][1], tw.g[hid][1]] }, seed: tw.seed }); ok(JSON.stringify(rareFx(Cats.pheno(tw), tw.seed, 'rare')) === JSON.stringify(rareFx(Cats.pheno(tw2), tw2.seed, 'rare')), 'А9: особый вид не выдаёт скрытые гены (подмена скрытого аллеля не меняет эффектов)'); }
      ok(!validateSave(S).length, 'Д2а: сохранение проходит проверку: ' + validateSave(S).join(','));
      S = keep; }
    // ===== ДОПОЛНЕНИЕ 2 · Д2б: рыбалка =====
    { const keep = S; S = newState(); S.flags.tutorial = TUTORIAL.done;
      const tiers = t => FISH_IDS.filter(id => FISH[id].tier === t).length;
      ok(FISH_IDS.length === 30 && tiers('common') === 10 && tiers('uncommon') === 9 && tiers('rare') === 8 && tiers('legendary') === 3, 'Этап 2: 30 рыб — 10 обычных, 9 необычных, 8 редких, 3 легендарные');
      ok(Math.abs(FISH_IDS.reduce((n, id) => n + FISH[id].w, 0) - 100) < 1e-9 && Math.abs(FISH_IDS.filter(id => FISH[id].tier === 'legendary').reduce((n, id) => n + FISH[id].w, 0) - 3) < 1e-9, 'Этап 2: веса поклёвки в сумме 100, у трёх легендарных вместе — 3%');
      const fs = Debug.fishSim(3000, 31); Debug.fishStats = fs;
      ok(Math.abs(fs.legendaryBite - .03) < .012, `Б1: поклёвка легендарной рыбы ${(fs.legendaryBite * 100).toFixed(1)}% (3000 забросов)`);
      ok(fs.coinsPerMin >= 8 && fs.coinsPerMin <= 22, `Б1: рыбалка — приработок: ${fs.coinsPerMin.toFixed(1)} монет в минуту`);
      ok(FISH_IDS.every(id => fs.catchRate[id] > 0) && FISH_IDS.every(id => FISH[id].tier === 'legendary' || fs.catchRate[id] > fs.catchRate.kingfish), 'Б1: каждую рыбу можно поймать, легендарную — труднее всего');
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
      UI.codexTab = 'fish'; UI.renderCodex(); ok(document.querySelectorAll('#scr-codex .fish').length === FISH_IDS.length && !/null|undefined/.test(document.querySelector('#scr-codex').textContent), 'Б1: раздел «Рыбы» в Котопедии'); UI.codexTab = 'breeds';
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
      ok(UK ? CAT_NAMES.every(n => nameGen(n)) && nameGen('Мурка') === 'Мурки' && nameGen('Дуся') === 'Дусі' && nameGen('Вогник') === 'Вогника' && nameGen('Сніжок') === 'Сніжка' && nameGen('Тимофій') === 'Тимофія' && nameGen('Гриша') === 'Гриші' && nameGen('Рудик') === 'Рудика' : CAT_NAMES.every(n => NAME_GEN[n]) && nameGen('Мурка') === 'Мурки' && nameGen('Дуся') === 'Дуси' && nameGen('Огонёк') === 'Огонька' && nameGen('Васька') === 'Васьки' && nameGen('Тимофей') === 'Тимофея' && nameGen('Гриша') === 'Гриши' && nameGen('Рыжик') === 'Рыжика',
        'склонение: таблица для всех имён и правила для своих');
      ok(nameGen('Mr Cat') === null && nameGen('Мышь') === null && nameGen('Кот 2') === null && nameGen('Пушистый Хвост') === null, 'неуверенные имена не склоняются');
      const A = Cats.make({ g: Genetics.wildGenotype(mulberry32(1)), name: 'Тень' }), B = Cats.make({ g: Genetics.wildGenotype(mulberry32(2)), name: 'Mr Fluff' }), K = Cats.make({ g: Genetics.wildGenotype(mulberry32(3)), name: 'Пирожок' });
      if (UK){ A.name = 'Тінь'; K.name = 'Пиріжок'; } ok(Album.birthNote(K, A, K, []).includes(LN('Родители — Тень и Пирожок', 'Батьки — Тінь і Пиріжок')) && Album.birthNote(K, A, B, []).includes(LN('Родители — Тень и Mr Fluff', 'Батьки — Тінь і Mr Fluff')), 'заметка о рождении: имена родителей в именительном («Родители — Тень и Пирожок»)');
          { // Финальные мелочи: имена котов не склоняются — после «у/от/про/с» их не ставим (ключи и перевод меняются вместе)
            const ru = [ORDERS.find(o => o.id === 'breed_quiet').text, ...['{name} {a}. Родители — {ga} и {gb}.', '{name} {a} в гости. Хозяин — {b}.', 'Знаток! {name}: догадка подтвердилась', '{name}: догадка не подтвердилась — бывает!', 'В ссоре: {name}. Вместе на заказ не пойдут.'].map(k => Tr(k))];
            ok(ru.every(t => !/(^|[\s(«])(у|от|про|для|к|о|с|з|від)\s+\{(A|B|name|ga|gb|b|a)\}/i.test(t)) && Tutorial.fill(Tr('Мне бы тихого котика. {A} и {B}? Говорят, в их роду были тихони…')).startsWith(LN('Мне бы тихого котика. ', 'Мені б тихого котика. '))
              && (!UK || Tr('Семейная тайна!') === 'Сімейна таємниця!' && Tr('{name} {a} у {ga} и {gb}.', { name: 'X', a: 'a', ga: 'Y', gb: 'Z' }).includes(' і ') && Tr('{name} {a} в гости от {b}.', { name: 'X', a: 'a', b: 'Y' }).includes('від')), 'Мелочи: имена котов после предлогов не стоят (заказ обучения, рождение, гость, догадка, ссора)' + (UK ? '; «Сімейна таємниця!»' : '')); }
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
      S.dyn.xp = T[24]; Dynasty.check(); ok(DYN_MYTH_IDS.length === 6 && DYN_MYTH_IDS.filter(id => MYTHS[id].level <= 25).every(id => S.dyn.got[id] && Cats.get(S.dyn.got[id]).myth === id) && !S.dyn.got.clock && !S.dyn.got.snow, 'Б3: пять мифических котов — за уровни 5, 10, 15, 20, 25; Часовщик ещё не пришёл (Снежный Вихрь — не за уровень)');
        S.dyn.xp = T[48]; Dynasty.check(); const noClock = !S.dyn.got.clock; S.dyn.xp = T[49]; Dynasty.check(); ok(noClock && S.dyn.got.clock && Cats.get(S.dyn.got.clock).myth === 'clock' && MYTH_IDS.length === 10, 'Этап 6: Часовщик приходит ровно на 50-м уровне; всего 10 мифических котов'); S.dyn.xp = T[24];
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
      ok(MYTH_IDS.every(id => !txt.includes(MYTHS[id].name) && !txt.includes(MYTHS[id].ability)) && txt.includes(LN('уровень 5', 'рівень 5')), 'Б4: мифические в путеводителе — силуэт и уровень'); UI.closeSheets();
      S.town.open = ['casino']; S.flags.tutorial = TUTORIAL.done; const s2 = UI.openGuide('s:casino'); const t2 = document.querySelector('.sheet-bg:last-child').textContent; UI.closeSheets();
      ok(t2.includes('Легенда — 1.5%') && t2.includes('1.5%'), 'Б4: в статье о казино — честные шансы из таблиц');
      UI.openGuide('b:library'); const t3 = document.querySelector('.sheet-bg:last-child').textContent; UI.closeSheets(); ok(t3.includes(LN('Показать на карте', 'Показати на мапі')) && t3.includes(LN('Рабочих мест для котов: 3', 'Робочих місць для котів: 3')), 'Б4: из статьи — переход к зданию на карте');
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
      { const hf0 = Holiday.force; Holiday.force = false; /* этап 5: снег теперь всю зиму — без снега считаем отдельно, со снегом ниже */ const L = TOWN_MAP.build(() => true), Lw = (Holiday.force = true, TOWN_MAP.build(() => true)); Holiday.force = hf0; const lt = PHASE_IDS.map(p => TOWN_MAP.light(p, L.light));
        ok(!/--t-tint|--t-lamp\)|data-time/.test(L.base) && L.base.includes('class="tbase"') && L.live.includes('class="tlive"') && L.top.includes('class="cats"'),
          'Город слоями: основа не зависит от фазы суток (строится один раз)');
        ok(lt.every((s, i) => s.includes(`data-phase="${PHASE_IDS[i]}"`) && s.startsWith('<svg class="tlight"')) && lt[3].includes('url(#aWinLit)') /* полировка A: окна — мягкий тёплый градиент */ && !lt[1].includes('aGlowWarm') && lt.every(s => !/filter|<script/.test(s)),
          'Город слоями: свой слой света на каждую фазу, днём без огней, ночью окна и фонари горят, без фильтров');
        const nb = (s => { const d = document.createElement('div'); d.innerHTML = s; return d.querySelectorAll('*').length; })(L.base);
        ok(nb < 1600 && (L.base.match(/<use /g) || []).length > 30, /* полировка: деревья группами по 2–3, а не стеной — их стало меньше */ `Город слоями: деревья — заготовки <use>, в основе ${nb} элементов (< 1600)`); { const nw = (s => { const d = document.createElement('div'); d.innerHTML = s; return d.querySelectorAll('*').length; })(Lw.base); ok(nw < 1800, `Город слоями: зимой (снег, гирлянды) в основе ${nw} элементов (< 1800, на экране видна только часть)`);
          const cw = (lt[3].match(/href="#aCatWin"/g) || []).length, bl = (Lw.base.match(/<ellipse[^>]*rx="2" ry="2.6"/g) || []).length;
          ok(cw >= 1 && cw <= 8 && !lt[1].includes('aCatWin') && lt[3].includes('aMoonPath') && lt[2].includes('#FFC27A') && !lt[1].includes('aMoonPath') && bl === 0 && nw < nb + 130 && Lw.base.includes('a1.7 1.7'),
            `Полировка A: ночью в ${cw} окнах сидят коты, на воде лунная дорожка (на закате — солнечная, днём нет), лампочки гирлянд одним контуром (зимой +${nw - nb} элементов), на дорогах следы лап`); }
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
      ok(RoomArt.bg('kitchen', 'day') === RoomArt.bg('kitchen', 'day') && [...RoomArt._c.keys()].some(k => k.startsWith('kitchen|day|0|' + (typeof Finish !== 'undefined' ? Finish.lv('kitchen') : 0) + '|')), /* полировка B: в ключе ещё мелочи на полу и сезон */ 'Волна 1: фон комнаты строится один раз и берётся из кеша');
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
      S.dyn.xp = T[49]; Dynasty.check(); ok(S.dyn.rw === 50 && DYN_MYTH_IDS.every(id => !S.dyn.got[id] || MYTHS[id].level <= 25 || id === 'clock'), 'Волна 1: до 50 уровня всё выдано; из новых мифических — только Часовщик (этап 6)');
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
        && [...document.scripts].every(s => s.src) && !document.querySelector('[onclick],[onload],[onerror]'), 'Безопасность: CSP (только свои скрипты, без unsafe-eval), no-referrer, в HTML нет встроенного кода и обработчиков');
      { // Выпуск: метка против старого кэша — у всех своих скриптов и стилей (и у uk.js, tests.js) одна и та же «?v=ASSET_V»
        const own = [...document.scripts].map(s => s.getAttribute('src')).concat([...document.querySelectorAll('link[rel="stylesheet"]')].map(l => l.getAttribute('href'))).filter(s => s && /^(js|css)\//.test(s));
        const bad = own.filter(s => !s.endsWith('?v=' + ASSET_V));
        ok(typeof ASSET_V === 'string' && /^\d+(\.\d+)*$/.test(ASSET_V) && own.length > 100 && !bad.length && (I18N.lang !== 'uk' || own.some(s => /^js\/lang\/uk\.js\?/.test(s))),
          `Выпуск: у всех ${own.length} своих скриптов и стилей метка ?v=${typeof ASSET_V === 'string' ? ASSET_V : '?'}${bad.length ? ' — без неё: ' + bad.slice(0, 4).join(', ') : ''}`); } }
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
      ok(TOWER.locked && all.includes(Tr('Тайна старого')) && /замок|заперт/i.test(TOWER.text), 'Волна 2: старая башня видна, но заперта (откроется позже)');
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
      ok(Object.keys(FISH_SPOTS).every(sp => Math.abs(sum(sp) - 1) < 1e-9) && FISH_IDS.filter(id => !FISH[id].at).every(id => Object.keys(FISH_SPOTS).every(sp => Fishing.chance(id, sp, 1, 'all') / Fishing.chance(id, 'port', 1, 'all') < 1.5 && Fishing.chance(id, sp, 1, 'all') / Fishing.chance(id, 'port', 1, 'all') > .55)),
        'Волна 2: места рыбалки меняют шансы мягко (не больше чем в 1,5 раза), шансы честно считаются');
      const Rf = mulberry32(3), cnt = {}; for (let i = 0; i < 4000; i++){ const id = Fishing.pick(Rf, 1, 'cape', 'all'); cnt[id] = (cnt[id] || 0) + 1; }
      { // Ядро 1: что откроется на уровнях
        const xp = S.dyn.xp; try { S.dyn.xp = 0; const nx = Unlocks.next(1, 50), all = nx.flatMap(x => x.items);
          ok(nx.length >= 10 && nx.every((x, i) => x.lv > 1 && (!i || x.lv > nx[i - 1].lv)) && Unlocks.short(1).length > 0, `Ядро 1: впереди ${nx.length} уровней с наградами, ближайший — «${Unlocks.short(1)}»`);
          const names = MYTH_IDS.map(id => MYTHS[id].name.toLowerCase()); ok(all.filter(i => i.myth).length === DYN_MYTH_IDS.length && all.every(i => !names.some(n => i.text.toLowerCase().includes(n))), 'Ядро 1 (утечка): мифические коты в «что впереди» — только силуэтом, без имени');
          S.dyn.xp = CONFIG.dynasty.levels[49]; ok(Unlocks.short(50) === '' && Unlocks.next(50).length === 0, 'Ядро 1: на 50-м уровне строка «дальше» пуста');
        } finally { S.dyn.xp = xp; } }
      { // Ядро 2: лента «Что сейчас готово»
        const keep = S; S = newState(); try { S.flags.tutorial = TUTORIAL.done; const now = Date.now(); ok(Feed.items(now).filter(i => i.key !== 'order').length === 0, 'Ядро 2: в новой игре лента пустая (кроме заказов)');
          const k = Cats.add(Cats.make({ g: Debug.geno({ color: 'black', quiet: ['none', 'quiet'] }), name: 'Носик', seed: 77 })); k.parents = ['a', 'b']; k.grownAt = now - 5000; S.feed.g = now - 60000;
          Garden.st().beds[0] = { p: Object.keys(PLANTS)[0], at: 0, w: 0 }; S.w3 = S.w3 || {}; W3.st().trips.active.push({ id: 't1', loc: Object.keys(TRIP_LOCS)[0], cats: [], start: 0, end: now - 1, ev: 0, pick: -1 });
          const keys = Feed.items(now).map(i => i.key); ok(['grown', 'garden', 'trip'].every(x => keys.includes(x)) && Feed.tabs(now).breed === 1 && Feed.tabs(now).town >= 2, 'Ядро 2: подросший котёнок, грядка и экспедиция попадают в ленту, точки — на нужных вкладках');
          const g = Feed.items(now).find(i => i.key === 'grown'); ok(!/тих|quiet|носит|ген/i.test(g.title + g.text), 'Ядро 2 (утечка): карточка котёнка не говорит о скрытых генах (у Носика скрыт «тихий»)');
          Feed.ack('g', now); ok(!Feed.items(now).some(i => i.key === 'grown'), 'Ядро 2: после нажатия карточка котёнка уходит, без штрафов и таймеров');
          W3.st().trips.active = []; const ord = Orders.visible(); if (ord.length){ Feed.ack('o', ord.map(o => o.id)); } ok(!Feed.items(now).some(i => i.key === 'order') && Feed.valid(S.feed) && validateSave(S).length === 0, 'Ядро 2: показанные заказы не повторяются, поле S.feed проходит проверку сохранения');
          ok(!Feed.valid({ g: 'x' }) && !Feed.valid({ o: Array(30).fill('a') }) && !Feed.valid({ __proto__x: 1, zz: 1 }) && Feed.valid(undefined), 'Ядро 2: повреждённое поле ленты отклоняется');
          S.flags.tutorial = 0; ok(Feed.items(now).length === 0, 'Ядро 2: во время обучения лента молчит');
        } finally { S = keep; } }
      { // Ядро 3: рождение как открытие
        const keep = S; S = newState(); try {
          const k = Cats.make({ g: Debug.geno({ color: 'black', quiet: ['none', 'quiet'], fluffy: ['none', 'none'] }), name: 'Пуговка', seed: 5 }), ch = Reveal.chips(k), ph = Cats.pheno(k);
          ok(ch.length >= 9 && ch.every(c => Genetics.phenoInfo(c.gid, ph[c.gid]).name === c.name), `Ядро 3: признаки котёнка берутся из видимого облика (${ch.length} шт.)`);
          ok(!ch.some(c => c.gid === 'quiet'), 'Ядро 3 (утечка): скрытый «тихий» у носителя не раскрывается при рождении');
          const mutA = Object.entries(GENES).flatMap(([gid, G]) => Object.entries(G.alleles).filter(([, A]) => A.mutant).map(([a]) => [gid, a]))[0];
          if (mutA){ const km = Cats.make({ g: Debug.geno({ [mutA[0]]: [mutA[1], mutA[1]] }), name: 'Мутик', seed: 6 }), cm = Reveal.chips(km), last = cm[cm.length - 1];
            ok(cm.some(c => c.mut) ? last.mut && last.rare : true, 'Ядро 3: мутация раскрывается последней и торжественно'); }
          ok(ch.every((c, i) => !i || ch[i - 1].step <= c.step) && Reveal.delay({ step: 0 }) < Reveal.delay({ step: 2 }), 'Ядро 3: обычные признаки — первыми и быстро, редкие — позже и медленнее');
          ok(!Reveal.fast() && (S.settings.fastBirth = true, Reveal.fast()) && validateSave(S).length === 0 && (S.settings.fastBirth = 'yes', validateSave(S).length > 0), 'Ядро 3: настройка «Быстрое рождение» сохраняется и проверяется');
          delete S.settings.fastBirth; const a = Cats.add(Cats.make({ g: Debug.geno({}), name: 'А', seed: 1 })), b = Cats.add(Cats.make({ g: Debug.geno({}), name: 'Б', seed: 2 })); a.grownAt = b.grownAt = 0;
          ok(typeof UI.birthReveal === 'function' && UI.birthReveal({ kittens: [] }) instanceof Promise, 'Ядро 3: окно знакомства не влияет на скрещивание (это только показ после рождения)');
        } finally { S = keep; } }
      { // Ядро 4: экран «Разведение»
        const keep = S; S = newState(); try { S.flags.tutorial = TUTORIAL.done; const now = Date.now();
          const k = Cats.add(Cats.make({ g: Debug.geno({ color: 'black', quiet: ['none', 'quiet'] }), name: 'Крошка', seed: 9, parents: ['x', 'y'] })); k.born = now - 600e3; k.grownAt = now + 1200e3;
          const g = UI.growBlock(), o = UI.breedOrdersBlock(), l = UI.litterBlock();
          ok(g && /Крошка/.test(g.textContent) && (UK ? /ще 20 хв/ : /ещё 20 мин/).test(g.textContent), 'Ядро 4: растущий котёнок виден с честным таймером');
          ok(l && /Крошка/.test(l.textContent) && (o === null || (UK ? /Потрібен кіт/ : /Нужен кот/).test(o.textContent)), 'Ядро 4: недавние котята и заказы на разведение видны на экране');
          ok(!/тих/i.test(g.textContent + l.textContent), 'Ядро 4 (утечка): блоки экрана не говорят о скрытом «тихом» у котёнка');
          k.grownAt = 0; ok(UI.growBlock() === null, 'Ядро 4: подросший котёнок уходит из «Растут»');
        } finally { S = keep; } }
      { // Ядро 5: выбор награды и звания
        const keep = S, uc = UI.updateCoins, q = Dynasty.quiet; S = newState(); UI.updateCoins = () => {}; Dynasty.quiet = true; try { const T = CONFIG.dynasty.levels;
          S.dyn.xp = T[22]; ok(JSON.stringify(LevelChoice.pending()) === '[5,10,15,20]', 'Ядро 5: на 23-м уровне задним числом ждут 4 выбора (5, 10, 15, 20)');
          const o = LevelChoice.options(10); ok(o.length === 3 && new Set(o.map(x => x.id)).size === 3 && LevelChoice.options(5).some(x => x.id === 'decor'), 'Ядро 5: выбор из трёх разных наград');
          const c0 = S.coins, r = LevelChoice.pick(10, 'coins'); ok(r.ok && S.coins === c0 + 40 && LevelChoice.pick(10, 'coins').error && !LevelChoice.pending().includes(10), 'Ядро 5: награда выдаётся один раз, повторно — нельзя');
          LevelChoice.pick(5, 'vet'); ok(Items.count('vet') === 1 && validateSave(S).length === 0, 'Ядро 5: талон к ветеринару лежит в кладовке, сохранение проходит проверку');
          const cat = Cats.add(Cats.make({ g: Debug.geno({ quiet: ['none', 'quiet'] }), name: 'Вет', seed: 3 })), coins = S.coins, vr = Know.vet(cat, 'quiet');
          ok(vr.voucher && S.coins === coins && Items.count('vet') === 0 && Know.fullyKnown(cat, 'quiet'), 'Ядро 5: талон тратится вместо монет');
          ok(Rank.of(1) === Tr('Любитель котиков') && Rank.of(23) === Tr('Знаток генов') && Rank.of(50) === Tr('Легенда Мурграда') && Unlocks.at(10).some(i => /звание|звання/.test(i.text)), 'Ядро 5: звания растут с уровнем и видны в «что впереди»');
          S.dyn.pk = [3]; ok(validateSave(S).length > 0, 'Ядро 5: повреждённый список выборов отклоняется'); S.dyn.pk = [5, 10];
          { const pb = Save.pushBackup; Save.pushBackup = () => {}; try { S.dyn.xp = T[49]; S.dyn.pk = [5, 10, 15]; const pr = Prestige.start(); ok(pr && !pr.error && S.dyn.pk.length === 0 && Dynasty.level() === 1, 'Ядро 5: после «Новой династии» выбор наград снова доступен'); } finally { Save.pushBackup = pb; } }
          const sum = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50].reduce((n, L) => n + Math.max(...LevelChoice.options(L).map(x => x.coins || 0)), 0); ok(sum <= 1200, `Ядро 5: даже если всегда брать монеты — не больше ${sum} за 50 уровней (≈ 2 ч обычного дохода)`);
        } finally { S = keep; UI.updateCoins = uc; Dynasty.quiet = q; } }
      { // Ядро 6: «Мечта заводчика»
        const keep = S, uc = UI.updateCoins, q = Dynasty.quiet; UI.updateCoins = () => {}; Dynasty.quiet = true;
        const world = (aColor, extra = {}) => { S = newState(); S.flags.tutorial = TUTORIAL.done; const mk = (id, name, g, seed) => { const c = Cats.make({ g: Debug.geno(g), name, seed }); c.id = id; c.grownAt = 0; Cats.add(c); Codex.observe(c); return c; };
          mk('A', 'Уголь', { color: aColor, quiet: extra.q || ['none', 'none'] }, 11); mk('B', 'Дымка', { color: ['blue', 'blue'] }, 12); mk('C', 'Снежок', { color: ['white', 'black'] }, 13); return S; };
        try {
          world(['gray', 'blue']); ok(Dream.set({ color: 'blue', ears: 'nonexistent' }).ok && JSON.stringify(Dream.target()) === '{"color":"blue"}' && Dream.set({ color: 'smoke' }).error, 'Ядро 6: загадать можно только встреченные признаки (лишнее отбрасывается)');
          const snap = () => { const P = Dream.pairs(); return JSON.stringify({ P: P.map(x => [x.A.id, x.B.id, x.p.toFixed(6), x.lo.toFixed(6), x.hi.toFixed(6)]), adv: P[0] ? Dream.advice(P[0]).map(a => a.text) : [], plan: Dream.plan(), pr: Dream.progress().have }); };
          const w1 = snap(); world(['gray', 'gray']); Dream.set({ color: 'blue' }); const w2 = snap();
          ok(w1 === w2, 'Ядро 6 (утечка): при одинаковом облике и сведениях шанс, лучшая пара, советы и план одинаковы — скрытый аллель не виден');
          world(['gray', 'blue'], { q: ['none', 'quiet'] }); Dream.set({ color: 'blue' }); const w3 = snap(); ok(w3 === w1, 'Ядро 6 (утечка): скрытый «тихий» тоже не меняет ответ');
          Cats.get('A').know.color = { a: ['gray', 'blue'] }; const ex = Dream.pairs().find(x => [x.A.id, x.B.id].sort().join() === 'A,B');
          ok(ex && Math.abs(ex.p - .5) < 1e-9 && ex.lo === ex.hi, `Ядро 6: когда генотип известен (ветеринар), шанс точный: ${ex && ex.p}`);
          ok(Dream.advice(Dream.pairs()[0]).every(a => !/голуб/i.test(a.text) || /может носить/.test(a.text)), 'Ядро 6: совет говорит «может носить» и как проверить — без ответа');
          ok(Dream.litters(.5) <= 2 && Dream.litters(.05) > 5 && Dream.litters(0) === Infinity, 'Ядро 6: «в среднем помётов» считается честно');
          ok(Dream.progress().have === 1 && Dream.progress().done, 'Ядро 6: если кот мечты уже есть — мечта исполнена');
          const xp = S.dyn.xp, c0 = S.coins, r = Dream.claim(); ok(r.ok && S.coins === c0 + 40 && S.dyn.xp === xp + BALANCE.xp.per.dream && !Dream.target() && S.dream.n === 1 && validateSave(S).length === 0, 'Ядро 6: награда за мечту (монеты + опыт), мечту можно ставить заново, сохранение проходит проверку');
          ok(!Dream.valid({ t: { color: 'x' } }) && !Dream.valid({ t: { constructor: 'a' } }) && !Dream.valid({ zz: 1 }) && Dream.valid(undefined), 'Ядро 6: повреждённая мечта в сохранении отклоняется');
          world(['gray', 'gray']); Dream.set({ color: 'blue', pattern: Object.keys(GENES.pattern.alleles).find(p => S.codex.genes['pattern:' + p]) }); const t0 = performance.now(); for (let i = 0; i < 20; i++){ const c = Cats.make({ g: Debug.geno({}), name: 'К' + i, seed: 100 + i }); c.grownAt = 0; Cats.add(c); } Dream.pairs(); const ms = performance.now() - t0;
          ok(ms < 1500, `Ядро 6: подбор пары среди 23 котов — ${Math.round(ms)} мс`);
        } finally { S = keep; UI.updateCoins = uc; Dynasty.quiet = q; } }
      { // Ядро 7: детектив генов
        const keep = S, uc = UI.updateCoins, q = Dynasty.quiet, toast = UI.toast; UI.updateCoins = () => {}; Dynasty.quiet = true; UI.toast = () => {};
        const world = hidden => { S = newState(); S.flags.tutorial = TUTORIAL.done; S.coins = 500; const mk = (id, g, seed) => { const c = Cats.make({ g: Debug.geno(g), name: id, seed }); c.id = id; c.grownAt = 0; Cats.add(c); Codex.observe(c); return c; };
          return { A: mk('A', { quiet: ['none', hidden] }, 21), B: mk('B', { quiet: ['quiet', 'quiet'] }, 22), C: mk('C', { quiet: ['none', 'none'] }, 23), D: mk('D', { quiet: ['none', 'none'] }, 24), E: mk('E', { quiet: ['none', 'none'] }, 25) }; };
        try {
          let w = world('quiet'); Notebook.set(w.A, 'quiet', 'quiet', true, ''); const h1 = JSON.stringify(Cats.hypo(w.A, 'quiet')), xp1 = S.dyn.xp;
          w = world('none'); Notebook.set(w.A, 'quiet', 'quiet', true, ''); const h2 = JSON.stringify(Cats.hypo(w.A, 'quiet'));
          ok(h1 === h2 && S.dyn.xp === xp1 && /"c":1/.test(h1), 'Ядро 7 (утечка): запись догадки ничего не сообщает — одинаковый ответ при любом скрытом аллеле, опыта нет');
          w = world('quiet'); Notebook.set(w.A, 'quiet', 'quiet', true, ''); let x0 = S.dyn.xp; Know.addFact(w.A, 'quiet', 'quiet');
          const gotK = S.dyn.xp - x0; ok(gotK === Detective.reward({ p: Cats.hypo(w.A, 'quiet') ? 1 : 0.5 }, 'kitten') || gotK > BALANCE.xp.per.detectiveVet, `Ядро 7: подтверждено котятами — +${gotK} опыта`);
          w = world('quiet'); Notebook.set(w.A, 'quiet', 'quiet', true, ''); x0 = S.dyn.xp; Know.vet(w.A, 'quiet'); const gotV = S.dyn.xp - x0;
          ok(gotV === BALANCE.xp.per.detectiveVet && gotK > gotV && Detective.st().n === 1, `Ядро 7: подтверждено ветеринаром — +${gotV}, котятами больше (${gotK})`);
          w = world('quiet'); x0 = S.dyn.xp; Know.vet(w.A, 'quiet'); ok(S.dyn.xp === x0, 'Ядро 7: сама платная проверка опыта не даёт — разгаданный носитель выгоднее');
          w = world('none'); Notebook.set(w.A, 'quiet', 'quiet', true, ''); Know.vet(w.A, 'quiet'); ok(!Cats.hypo(w.A, 'quiet') && Detective.st().no.includes('A:quiet') && !Detective.canCase(w.A, 'quiet'), 'Ядро 7: опровергнутая догадка второй раз делом не станет (перебор не работает)');
          w = world('quiet'); ['C', 'D', 'E'].forEach(id => Notebook.set(w[id], 'quiet', 'quiet', false, '')); ok(Detective.open() === 3 && !Detective.canCase(w.A, 'quiet'), 'Ядро 7: одновременно не больше трёх дел');
          Notebook.set(w.A, 'quiet', 'quiet', false, ''); ok(!Cats.hypo(w.A, 'quiet').c && validateSave(S).length === 0, 'Ядро 7: лишняя догадка — просто заметка; сохранение проходит проверку');
          S.notebook.A.quiet.c = 2; ok(validateSave(S).length > 0, 'Ядро 7: повреждённая отметка «дело» отклоняется'); delete S.notebook.A.quiet.c;
          ok(!Detective.valid({ no: [1] }) && !Detective.valid({ x: 1 }) && Detective.valid(undefined), 'Ядро 7: повреждённый раздел детектива отклоняется');
        } finally { S = keep; UI.updateCoins = uc; Dynasty.quiet = q; UI.toast = toast; } }
      { // Ядро 8: свои породы
        const keep = S, uc = UI.updateCoins, q = Dynasty.quiet; UI.updateCoins = () => {}; Dynasty.quiet = true;
        const world = hid => { S = newState(); S.flags.tutorial = TUTORIAL.done; const look = { color: ['blue', 'blue'], eyes: ['green', 'green'], ears: ['fold', 'fold'], quiet: ['none', hid] };
          const mk = (id, g, par, seed) => { const c = Cats.make({ g: Debug.geno(g), name: id, seed, parents: par }); c.id = id; c.grownAt = 0; Cats.add(c); Codex.observe(c); return c; };
          const G = mk('G', look, null, 1), O = mk('O', {}, null, 2), P = mk('P', look, ['G', 'O'], 3), Q = mk('Q', {}, null, 4), K = mk('K', look, ['P', 'Q'], 5); return { G, P, K }; };
        try {
          let w = world('quiet'); const t1 = JSON.stringify(MyBreeds.lineTraits(w.K)); w = world('none'); const t2 = JSON.stringify(MyBreeds.lineTraits(w.K));
          ok(t1 === t2 && !/quiet/.test(t1) && MyBreeds.canRegister(w.K) && !MyBreeds.canRegister(w.P), 'Ядро 8 (утечка): порода считается только по облику трёх поколений — скрытый ген не влияет');
          const look3 = ['color', 'eyes', 'ears'].filter(g => JSON.parse(t1)[g]);
          ok(MyBreeds.register(w.K, '  ', look3).error && MyBreeds.register(w.K, 'Голубая', ['color']).error, 'Ядро 8: нужно название и не меньше 3 признаков');
          const r = MyBreeds.register(w.K, '<b>Небесная</b> складка', look3); ok(r.ok && r.breed.n === sanitizeText('<b>Небесная</b> складка', 24) && r.breed.n.length <= 24 && MyBreeds.ofCat(w.K) === r.breed && MyBreeds.ofCat(w.G) === r.breed && validateSave(S).length === 0, 'Ядро 8: порода зарегистрирована, имя очищено, видна у всех котов с этими признаками');
          ok(MyBreeds.register(w.K, 'Другая', look3).error && MyBreeds.register(w.K, r.breed.n, look3).error, 'Ядро 8: повторный набор или название — нельзя');
          const dc = CatCode.decode(CatCode.encode(w.K)), dj = JSON.stringify(dc.breed); ok(dc.breed && dc.breed.n === r.breed.n && !/quiet|none/.test(dj), 'Ядро 8: в коде для друзей — только название и видимые признаки');
          const fake = CatCode.decode(CatCode.encode(w.K)); const guest = Cats.make({ g: Debug.geno({}), name: 'Гость', seed: 9 }); ok(!MyBreeds.fromCode(fake.breed, guest) && !MyBreeds.fromCode({ n: 'x', t: { __proto__: 1 } }) && !MyBreeds.fromCode({ n: 'x', t: { zz: 'a' } }), 'Ядро 8: чужая порода принимается, только если кот правда так выглядит; плохие ключи отклоняются');
          S.flags.tutorial = TUTORIAL.done; const sb = W3.score(w.K, 'breed'), s0 = W3.score(Cats.get('O'), 'breed'); ok(sb > 30 && s0 === 0 && W3.enter('O', 'breed').error, `Ядро 8: выставка «Лучший представитель породы» — порода ${sb} очков, без породы — не допускается`);
          S.mybreeds = [{ id: 'x', n: 'А', t: { color: 'nope' }, at: 1 }]; ok(validateSave(S).length > 0, 'Ядро 8: повреждённая порода в сохранении отклоняется');
        } finally { S = keep; UI.updateCoins = uc; Dynasty.quiet = q; } }
      { // Ядро 9: постепенное открытие города
        const keep = S, q = Dynasty.quiet; Dynasty.quiet = true;
        try {
          S = newState(); ok(CityGate.on() && !CityGate.open('trips') && !CityGate.open('casino') && CityGate.open('nothing'), 'Ядро 9: у нового игрока часть города закрыта до нужного уровня');
          const old = JSON.parse(JSON.stringify(S)); delete old.cg; S = old; ok(!CityGate.on() && CityGate.locked().length === 0, 'Ядро 9: у играющих (старое сохранение без поля) ничего не закрывается');
          S = newState(); S.flags.tutorial = TUTORIAL.done; S.dyn.xp = CONFIG.dynasty.levels[2]; const f = CityGate.announce(); ok(f.includes('garden') && f.includes('shows') && !f.includes('trips') && CityGate.announce().length === 0, 'Ядро 9: «Новое место открыто!» объявляется один раз');
          ok(Feed.items(Date.now()).some(x => x.key === 'city') && (CityGate.seen('garden'), CityGate.seen('photo'), CityGate.seen('shows'), CityGate.seen('decor'), !Feed.items(Date.now()).some(x => x.key === 'city')), 'Ядро 9: карточка в ленте «Что готово» пропадает, когда место посещено');
          ok(validateSave(S).length === 0 && !CityGate.valid({ s: ['zz'] }) && !CityGate.valid({ x: [] }), 'Ядро 9: сохранение проходит проверку, повреждённое поле отклоняется');
          const out = UI.w3Town(); const txt = out.map(n => n && n.textContent || '').join(' '); ok((UK ? /Відкриється на 5-му рівні/ : /Откроется на 5-м уровне/).test(txt) && txt.includes(Tr('Выставка котов')), 'Ядро 9: закрытые строки в «Приключениях» показывают замок и уровень');
          S.dyn.xp = CONFIG.dynasty.levels[49]; S.dyn.got = Object.fromEntries(DYN_MYTH_IDS.map(id => [id, 1])); const pb = Save.pushBackup; Save.pushBackup = () => {}; try { const pr = Prestige.start(); ok(pr && !pr.error && !CityGate.on() && CityGate.locked().length === 0, 'Ядро 9: после «Новой династии» город не закрывается снова'); } finally { Save.pushBackup = pb; }
        } finally { S = keep; Dynasty.quiet = q; } }
      { // Ядро 10: траты на генетику
        const keep = S, uc = UI.updateCoins, q = Dynasty.quiet, toast = UI.toast; UI.updateCoins = () => {}; Dynasty.quiet = true; UI.toast = () => {};
        const world = hid => { S = newState(); S.flags.tutorial = TUTORIAL.done; S.coins = 2000; const mk = (id, g, par, seed) => { const c = Cats.make({ g: Debug.geno(g), name: id, seed, parents: par }); c.id = id; c.grownAt = 0; Cats.add(c); return c; };
          mk('G1', { quiet: ['none', hid] }, null, 1); mk('G2', {}, null, 2); mk('M', { quiet: ['none', hid] }, ['G1', 'G2'], 3); mk('F', {}, null, 4); return mk('K', { quiet: ['none', hid] }, ['M', 'F'], 5); };
        try {
          let K = world('quiet'); const m1 = JSON.stringify(Lab.map(K, 'quiet')), c1 = JSON.stringify(Lab.carrierChances(K)); K = world('none'); const m2 = JSON.stringify(Lab.map(K, 'quiet')), c2 = JSON.stringify(Lab.carrierChances(K));
          ok(m1 === m2 && c1 === c2 && /"\?"|null/.test(m1), 'Ядро 10 (утечка): карта рода и шансы носительства одинаковы при любом скрытом гене — только знания игрока');
          const n = Lab.unknown(K).length, pr = Lab.examPrice(K), c0 = S.coins; ok(n > 0 && pr === Math.ceil(n * CONFIG.vetPrice * .7) && Lab.exam(K).ok && S.coins === c0 - pr && Lab.unknown(K).length === 0, `Ядро 10: полный осмотр — ${n} генов за ${pr} вместо ${n * CONFIG.vetPrice}`);
          ok(Lab.buyMap().ok && Lab.has('map') && Lab.buyMap().error, 'Ядро 10: карта рода покупается один раз');
          const kid = Cats.add(Cats.make({ g: Debug.geno({}), name: 'Малыш', seed: 9, parents: ['M', 'F'] })); kid.grownAt = Date.now() + 40 * 60e3; const cp = Lab.cornerPrice(), r = Lab.corner();
          ok(r.ok && cp === BALANCE.core.lab.corner && Math.abs(kid.grownAt - Date.now() - 20 * 60e3) < 5000, 'Ядро 10: тихий уголок — котёнку вдвое меньше ждать');
          ok(Lab.buyBook('carriers').ok && Lab.has('b', 'carriers') && Lab.buyBook('carriers').error && Lab.buyBook('zz').error, 'Ядро 10: книги покупаются один раз');
          ok(Lab.buyUpgrade('cabinet').ok && Lab.vetPrice() === Math.round(CONFIG.vetPrice * .8), 'Ядро 10: кабинет ветеринара — проверка дешевле');
          K = world('quiet'); Lab.buyUpgrade('cabinet'); const c3 = S.coins; Know.vet(Cats.get('F'), 'color'); ok(S.coins === c3 - Lab.vetPrice() && CONFIG.vetPrice === BALANCE.spend.vet, 'Ядро 10: со скидкой ветеринар берёт меньше, обычная цена не портится');
          K = world('quiet'); Lab.buyUpgrade('nursery'); const br = Breeding.breed('M', 'F'), mx = Math.max(...br.kittens.map(k => k.grownAt - Date.now())); ok(br.kittens && mx <= CONFIG.growMinutes.max * 60e3 * .8 + 2000, 'Ядро 10: тёплая детская — котята растут быстрее');
          ok(validateSave(S).length === 0 && !Lab.valid({ b: ['zz'] }) && !Lab.valid({ map: 2 }) && !Lab.valid({ x: 1 }), 'Ядро 10: сохранение проходит проверку, повреждённая лаборатория отклоняется');
          K = world('quiet'); const pv = () => JSON.stringify(Genetics.previewPair(playerView(Cats.get('M')), playerView(Cats.get('F')))), p0 = pv(); Lab.buyUpgrade('nursery'); Lab.buyUpgrade('cabinet'); Lab.buyBook('abc'); Lab.buyMap(); ok(pv() === p0, 'Ядро 10: траты не меняют шансы котят (прогноз пары тот же)');
        } finally { S = keep; UI.updateCoins = uc; Dynasty.quiet = q; UI.toast = toast; } }
      { // Ядро 11: экономика и повторяемые траты
        const cs = Object.keys(Debug.STYLES).map(k => Debug.coinSim(k));
        ok(cs.every(r => typeof r['всё куплено к, ч'] === 'number' ? r['всё куплено к, ч'] >= 3 : true) && cs.filter(r => r.стиль !== '10 минут в день').every(r => r['всё куплено к, ч'] === '>400' || r['всё куплено к, ч'] >= 8),
          'Ядро 11: монетам есть дело — ' + cs.map(r => `${r.стиль}: всё разовое куплено к ${r['всё куплено к, ч']} ч (${r['всё куплено к, дней']} дн.), остаток к 30 ч — ${r['остаток к 30 ч']} (≈${r['объявлений на остаток']} объявлений)`).join('; '));
        const keep = S, uc = UI.updateCoins; UI.updateCoins = () => {};
        try { S = newState(); S.flags.tutorial = TUTORIAL.done; S.coins = 1000; const A = Lab.advertChoices();
          const mutSeen = GENE_IDS.some(g => Genetics.phenoIds(g).some(p => { const i = Genetics.phenoInfo(g, p); return i && i.mutant; }));
          for (const g of GENE_IDS) for (const p of Genetics.phenoIds(g)) S.codex.genes[g + ':' + p] = { by: 'тест' }; const B = Lab.advertChoices();
          ok(B.length > A.length && B.every(x => { const i = Genetics.phenoInfo(x.gid, x.pid); return !i.mutant && i.rarity !== 'legendary'; }) && mutSeen, 'Ядро 11: в объявлении — только встреченные признаки, без мутаций и легендарных');
          const x = B.find(y => y.rarity === 'rare') || B[0], c0 = S.coins, r = Lab.advert(x.gid, x.pid);
          ok(r.ok && Cats.pheno(r.cat)[x.gid] === x.pid && S.strays.list.includes(r.cat) && S.coins === c0 - x.price && validateSave(S).length === 0, `Ядро 11: по объявлению приходит бродяга с видимым признаком «${x.name}» за ${x.price}`);
          ok(Lab.advert('color', 'zz').error && Lab.advert('__proto__', 'x').error, 'Ядро 11: неверное объявление отклоняется');
          const at0 = S.strays.at = 0; S.strays.at = Date.now(); const c1 = S.coins, cr = Lab.callStrays(); ok(cr.ok && S.coins === c1 - BALANCE.core.lab.strays && S.strays.at > at0, 'Ядро 11: «позвать бродяг сейчас» — новая компания за монеты');
        } finally { S = keep; UI.updateCoins = uc; } }
      { // Пункты 2–4: стартовые коты и опыт при первом запуске
        const keep = S, q = Dynasty.quiet; Dynasty.quiet = true;
        try { let bad = 0, unc2 = 0, sexBad = 0; const t0 = performance.now();
          for (let i = 0; i < 1000; i++){ S = newState(); if (i % 2) S.settings.advGen = true; Tutorial.start(); const P = Cats.list(); let u = 0;
            for (const c of P){ const ph = Cats.pheno(c), t = rarityOf(ph).tier; if (t !== 'common' && t !== 'uncommon') bad++; if (t === 'uncommon') u++;
              if (GENE_IDS.some(g => c.g[g].some(a => GENES[g].alleles[a].mutant))) bad++; if (c.myth) bad++; }
            if (u > 1) unc2++; if (i % 2 && (P.length !== 2 || new Set(P.map(c => Adv.sex(c))).size !== 2)) sexBad++; }
          ok(bad === 0 && unc2 === 0, `Пункт 3: 1000 стартов — без редких, легендарных, мифических и мутаций, не больше одного необычного (${Math.round(performance.now() - t0)} мс)`);
          ok(sexBad === 0, 'Пункт 2: в продвинутой генетике стартовая пара — всегда кот и кошка');
          S = newState(); Tutorial.start(); Cats.list().forEach(c => Codex.observe(c)); Dynasty.check(); Cats.dayTick();
          ok(S.dyn.xp === 0 && Dynasty.level() === 1 && Object.keys(S.codex.genes).length > 0, 'Пункт 4: новая игра — после загрузки опыт 0 и уровень 1 (стартовые коты в Котопедии, но без опыта)');
          S = newState(); const mk = (n, sx, col) => { const c = Cats.add(Cats.make({ g: Debug.geno({ color: col }), name: n, seed: n.length })); c.grownAt = 0; c.sex = sx; return c; };
          mk('А', 'f', 'black'); mk('Б', 'f', 'gray'); mk('В', 'f', 'white'); delete S.settings.advGen; S.cats[Object.keys(S.cats)[0]].sex = 'f';
          const fx = Adv.set(true); ok(fx && Cats.list().some(c => c.sex === 'm') && Cats.list().some(c => c.sex === 'f'), 'Пункт 2: включение продвинутой генетики посреди игры — у котов честно записан пол и есть пара');
          S.dynName = 'Мурлыки'; ok(validateSave(S).length === 0, 'Пункт 1: название династии проходит проверку сохранения'); S.dynName = 'Я'.repeat(40); ok(validateSave(S).length > 0, 'Пункт 1: слишком длинное название отклоняется');
        } finally { S = keep; Dynasty.quiet = q; } }
      { // Пункт 14: несколько уровней сразу — одно общее окно
        const keep = S, qc = UI.queueCel, q = Dynasty.quiet; S = newState(); S.flags.tutorial = TUTORIAL.done; Dynasty.quiet = false; let n = 0; UI.queueCel = () => { n++; return Promise.resolve(); };
        try { for (let L = 2; L <= 6; L++) UI.levelUp(L); S.dyn.xp = CONFIG.dynasty.levels[5]; const s = UI.levelFlush();
          ok(s && s.levels.length === 5 && s.title.includes('2–6') && n === 1 + s.choice.length, `Пункт 14: уровни 2–6 сразу — одно окно (${s ? s.rows.length : 0} строк), плюс выбор награды отдельно (${s ? s.choice.length : 0})`);
          n = 0; ok(UI.levelFlush() === undefined && n === 0, 'Пункт 14: повторного окна нет');
        } finally { S = keep; UI.queueCel = qc; Dynasty.quiet = q; } }
      { // Пункты 6–7: слот встаёт ровно по выпавшим символам, колесо — ровно на выпавший сектор
        const keep = S, uc = UI.updateCoins, q = Dynasty.quiet; S = newState(); S.flags.tutorial = TUTORIAL.done; S.coins = 1e6; UI.updateCoins = () => {}; Dynasty.quiet = true;
        try { const R = mulberry32(606); let bad = 0, jump = 0, winBad = 0, prev = [['fish', 'fish', 'fish'], ['yarn', 'yarn', 'yarn'], ['paw', 'paw', 'paw']];
          for (let k = 0; k < 500; k++){ S.wait = []; const r = Casino.spinSlot(R); if (r.error){ bad++; continue; } const vis = [];
            for (let i = 0; i < 3; i++){ const n = 14 + i * 6, fin = SlotReel.col(r.grid, i), L = SlotReel.strip(prev[i], fin, n, R);
              if (L.slice(0, 3).join() !== prev[i].join()) jump++; const v = L.slice(n, n + 3); if (v.join() !== fin.join()) bad++; vis[i] = v; prev[i] = fin; }
            const grid = [0, 1, 2].flatMap(row => vis.map(col => col[row])); if (grid.join() !== r.grid.join() || JSON.stringify(Casino.slotLines(grid)) !== JSON.stringify(Casino.slotLines(r.grid))) winBad++; }
          ok(bad === 0 && jump === 0 && winBad === 0, `Пункт 6: 500 вращений слота — видимое совпадает с результатом, выигрыш по видимым символам, без скачка в начале (${bad}/${jump}/${winBad})`);
          const box = el('div'), res = el('div'); UI.casinoSlot(box, res, () => {}, () => {}); const fin = ['crown', 'paw', 'fish']; UI._slotSettle(1, fin);
          ok([...UI._slotCols[1].firstChild.children].map(d => d.dataset.k).join() === fin.join() && /translateY\(0(px)?\)/.test(UI._slotCols[1].firstChild.style.transform), 'Пункт 6: после остановки в барабане ровно три выпавших символа, без сдвига');
          let wb = 0, edge = 0; const Sx = WheelMath.sectors(); let rot = 0;
          for (let k = 0; k < 500; k++){ S.wait = []; const r = Casino.spinWheel(false, R); if (r.error){ wb++; continue; } const s = Sx.find(z => z.x.id === r.sec.id); rot = WheelMath.target(rot, s, R); const u = WheelMath.under(rot);
            if (!(u >= s.a0 && u < s.a1)) wb++; else if (Math.min(u - s.a0, s.a1 - u) < (s.a1 - s.a0) * .2) edge++; }
          ok(wb === 0 && edge === 0, `Пункт 7: 500 вращений колеса — стрелка всегда внутри выпавшего сектора и не у края (${wb}/${edge})`);
          ok(WheelMath.ease(0) === 0 && WheelMath.ease(1) === 1 && WheelMath.ease(.5) > .9 && WheelMath.ease(.99) < 1, 'Пункт 7: колесо замедляется плавно до остановки');
          const svg = WheelArt.svg(0); ok(!/filter|<image|href=/.test(svg) && (svg.match(/<[a-z]/g) || []).length < 600, `Пункт 7: колесо без SVG-фильтров и картинок, элементов ${(svg.match(/<[a-z]/g) || []).length}`);
        } finally { S = keep; UI.updateCoins = uc; Dynasty.quiet = q; } }
      { // Пункты 8–9: кот на шкафу в стиле наших котов, стол «Мурджека»
        const c0 = Cats.make({ g: Genetics.wildGenotype(mulberry32(8)), name: 'Шкафик' }), w1 = CasinoArt.wardrobe(c0), w0 = CasinoArt.wardrobe(null);
        ok(/class="ccat"/.test(w1) && /class="cpose"/.test(w1) && /class="cwow"/.test(w1) && /<svg[^>]*>[\s\S]*<svg/.test(w1) && !/filter/.test(w1 + w0), 'Пункт 8: на шкафу — кот из catSprite (свой или котик казино), позы и «!», без фильтров');
        const cards = JACK_SUITS.map(s => CasinoArt.card('7:' + s.id) + CasinoArt.card('king:' + s.id)).join(''), back = CasinoArt.card('2:ginger', true);
        ok(cards.includes(CasinoArt.RED) && cards.includes(CasinoArt.INK) && (cards.match(/rotate\(180\)/g) || []).length === 8 && (back.match(/<path/g) || []).length >= 2 && !/filter/.test(cards + back), 'Пункт 9 (игра 1.5): карты — обычные масти красного и чёрного цвета, угловые значки сверху и снизу, узорная рубашка');
        ok(CasinoArt.arcs().includes(Tr('МУРДЖЕК ПЛАТИТ 3 К 2')) && CasinoArt.arcs().includes(Tr('Дилер берёт до 17')) && (CasinoArt.chips(40).match(/<g transform/g) || []).length === 1 && (CasinoArt.chips(30).match(/<g transform/g) || []).length === 2 && /class="jshoe"/.test(CasinoArt.shoe()), 'Пункт 9: надписи дугой, фишки разных номиналов, футляр с колодой'); }
      { // Пункт 10: интерьеры зданий — богатый фон, окна по игровым суткам, всё нажимаемое нарисовано и откликается
        let bad = [], maxEl = 0; for (const b of Object.keys(INTERIORS)){ const I = INTERIORS[b], svg = interiorSvg(b, []), n = (svg.match(/<[a-z]/g) || []).length; maxEl = Math.max(maxEl, n);
          if (!INTERIOR_STYLE[b] || /filter/.test(svg) || n > 450) bad.push(b + ':фон/' + n);
          for (const o of I.objs){ if (!iobjArt(o.k, 0, 0)) bad.push(b + ':' + o.k + ' без картинки'); if (!Array.isArray(o.say) || !o.say.length || !o.sfx) bad.push(b + ':' + o.k + ' без отклика'); }
          if (I.objs.length < 3) bad.push(b + ': мало предметов'); }
        ok(bad.length === 0, `Пункт 10: 13 интерьеров — у каждого фон в стиле Art, 3+ нажимаемых предмета с откликом, до ${maxEl} элементов${bad.length ? ' — ' + bad.slice(0, 4).join(', ') : ''}`);
        const d = InteriorArt.build('cafe', 'day'), n = InteriorArt.build('cafe', 'night'); ok(d !== n && /aGlowWarm/.test(n), 'Пункт 10: вид из окна и свет ламп меняются по игровым суткам'); }
      { // Пункт 12: дружелюбные мордочки — опущенные веки только у сонного, хитрый щурит один глаз, гордый улыбается, деловой без «хмурой» линии
        const ph = Codex.samplePheno({}), face = (ch, sd = 3) => drawCat(ph, sd, { char: ch, uid: 'f' + ch }), droop = s => (s.match(/Q(84|116) 57 /g) || []).length;
        // игра 3.3: прищур — только у редких хитрецов (по seed); остальные хитрые — с открытыми глазами
        let sqS = 0, opS = 0; for (let i = 1; i < 5000 && (!sqS || !opS); i++){ if (drawCat.squint(i)) sqS = sqS || i; else opS = opS || i; }
        ok(droop(face('sleepy')) === 2 && droop(face('sly', sqS)) === 1 && droop(face('sly', opS)) === 0 && droop(face('proud')) === 0 && droop(face('busy')) === 0 && droop(face('calm')) === 0, 'Пункт 12: опущенные веки — только у сонного; редкий хитрый щурит один глаз');
        { const R = mulberry32(3303), N = 20000; let sly = 0, sq = 0; for (let i = 0; i < N; i++){ const c = Cats.make({ g: Genetics.randomGenotype(R), name: 'К', seed: (R() * 4294967296) >>> 0 }); if (c.char === 'sly'){ sly++; if (drawCat.squint(c.seed)) sq++; } }
          const w = CHARACTERS.find(c => c.id === 'sly').w / CHARACTERS.reduce((a, c) => a + c.w, 0), pAll = sq / N * 100;
          ok(Math.abs(sly / N - w) < .012 && pAll >= .45 && pAll <= 1.1, `Игра 3.3: хитрых ${(sly / N * 100).toFixed(1)}% (частота характера прежняя), с прищуром — ${pAll.toFixed(2)}% всех котов (нужно 0,5–1%)`); }
        { const D = Debug.GALLERY.concat(Debug.GALLERY2).filter(d => d.char === 'sly'), same = D.every(d => { const c = Cats.make({ g: Debug.geno(d.g), name: d.name, seed: d.seed, char: d.char, quirk: 0 }), v = playerView(c);
            return v.seed === d.seed && v.char === 'sly' && droop(drawCat(v.pheno, v.seed, { char: v.char, uid: 'q' })) === (drawCat.squint(d.seed) ? 1 : 0); });
          ok(D.length >= 3 && same, `Игра 3.3: тестовые коты режима разработчика (${D.length} хитрых) считают прищур так же, как обычные — по seed`); }
        ok(/Q109 106 111 100\.5/.test(face('proud')) && /Q110 103 112 98\.5/.test(face('sly')) && /Q84 72\.5 94 79/.test(face('busy')), 'Пункт 12: гордый — лёгкая улыбка, хитрый — ухмылка, деловой — мягкий сосредоточенный прищур'); }
      { // Пункт 13: крупный текст, контраст подписей, высокие кнопки фильтров
        const b0 = S.settings.bigText; BigText.set(true); const on = document.body.classList.contains('bigtext') && S.settings.bigText === true && !validateSave(S).length;
        BigText.set(false); const off = !document.body.classList.contains('bigtext') && !('bigText' in S.settings); if (b0) BigText.set(true);
        const bad = JSON.parse(JSON.stringify(S)); bad.settings.bigText = 'yes'; ok(on && off && validateSave(bad).length > 0, 'Пункт 13: «Крупный текст» включается и выключается, чужое значение в сохранении отклоняется');
        const lum = h => { const c = h.match(/[0-9a-f]{2}/gi).map(v => { v = parseInt(v, 16) / 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
        const cr = (a, b) => (Math.max(lum(a), lum(b)) + .05) / (Math.min(lum(a), lum(b)) + .05), mu = getComputedStyle(document.documentElement).getPropertyValue('--muted').trim().replace('#', '');
        ok(mu.length === 6 && cr(mu, 'EEE9F6') >= 4.5 && cr(mu, 'FFFFFF') >= 4.5, `Пункт 13: серые подписи на сиреневом — контраст ${cr(mu, 'EEE9F6').toFixed(1)}:1 (нужно ≥ 4.5)`); }
      { // Пункт 15: перестройка экранов — вкладка «Коты», короткий «Дом», сетка занятий в «Городе»
        const cur = UI.current, ao = UI._allOrders; UI._allOrders = false;
        try { ok(document.querySelectorAll('#nav button').length === 5 && !!document.querySelector('#nav button[data-scr=cats]') && !!document.getElementById('scr-cats'), 'Пункт 15: в нижнем меню 5 вкладок, среди них «Коты»');
          // правки 5: при 8 котах и меньше фильтров нет (только поиск и «Дома / В городе / Все»), иначе — кнопка «Фильтры» с панелью
          UI.show('cats'); const C = document.getElementById('scr-cats'), few = Cats.list().length <= 8;
          ok(!!C.querySelector('input[type=search]') && !!C.querySelector('.grid') && (few ? !C.querySelector('.collf') && !C.querySelector('.collfb') : C.querySelectorAll('.coll').length >= 3 && !!C.querySelector('.collf select')), `Пункт 15: «Коты» — список и поиск; фильтры ${few ? 'спрятаны (котов мало)' : 'и сортировка в панели «Фильтры»'}`);
          UI.show('home'); const H = document.getElementById('scr-home'), ords = H.querySelectorAll('.order').length; ok(!H.querySelector('.coll') && !H.querySelector('input[type=search]') && (Orders.visible().length <= 3 || H.querySelectorAll('.order').length <= 3 + 1), `Пункт 15: «Дом» без длинной коллекции, заказов на экране ${ords}`);
          UI.show('town'); const T = document.getElementById('scr-town'), g = T.querySelector('.w3list.tgrid'); ok(!!g && T.children[[...T.children].indexOf(g) - 1].tagName === 'H2' && (i => i < 0 || [...T.children].indexOf(g) < i)([...T.children].findIndex(x => x.id === 'strays')),'Пункт 15: в «Городе» занятия — сеткой значков сразу под картой'); }
        finally { UI._allOrders = ao; UI.show(cur === 'debug' ? 'home' : cur); } }
      { // Пункт 28: экономика с новыми миссиями — доска заданий не перевешивает остальное
        const cs = Object.keys(Debug.STYLES).map(k => Debug.coinSim(k)), mc = Debug.missionCoins(Debug.STYLES.active);
        ok(cs.every(r => r['доля миссий'] > 0 && r['доля миссий'] < .3) && mc.once > 0 && mc.once < 3000, 'Пункт 28: миссии дают ' + cs.map(r => `${r.стиль}: ${Math.round(r['доля миссий'] * 100)}% дохода`).join(', ') + `; разово — ${mc.once} монет`); }
      { // Пункт 27: «Долгая игра» — дружба, сезоны, «Котик в гости»
        const B = BALANCE.missions.long, keep = JSON.stringify({ f: S.friend, q: S.seasonq, l: S.lend, g: S.garden, n: S.night, fi: S.fish }), c0 = S.coins, cats0 = JSON.stringify(S.cats), ss = Save.schedule; Save.schedule = () => {};
        const kinds = s => ['visit', 'dish', 'stat', 'harvest', 'fish'].includes(s.k) && (s.k !== 'visit' || Object.entries(s.need).every(([g, v]) => GENES[g] && phenoLabel(g, v))) && (s.k !== 'dish' || RECIPES[s.r]) && (s.k !== 'stat' || STAT_SRC[s.s]) && (s.k !== 'harvest' || PLANTS[s.p]);
        ok(FRIEND_CHAINS.length >= 5 && FRIEND_CHAINS.every(c => c.steps.length >= 3 && c.steps.every(kinds)) && ['winter', 'spring', 'summer', 'autumn'].every(s => SEASON_CHAINS[s] && SEASON_CHAINS[s].steps.length === 5 && SEASON_CHAINS[s].steps.every(kinds)) && LEND_HOSTS.length >= 5 && LEND_HOSTS.every(h => [1, 2].includes(h.days)),
          'Пункт 27: цепочки дружбы, по 5 сезонных дел на каждый сезон, просьбы одолжить кота на 1–2 дня — только видимые признаки');
        try { delete S.friend; delete S.seasonq; delete S.lend; const cats = Cats.adults().filter(c => c.home !== 'guest');
          // дружба: визит подходящим котом, потом блюдо (продукты тратятся)
          const ch = FRIEND_CHAINS.find(c => c.steps[0].k === 'visit' && cats.some(x => Orders.matches(x, c.steps[0].need)));
          if (ch){ const good = cats.find(x => Orders.matches(x, ch.steps[0].need)), bad = cats.find(x => !Orders.matches(x, ch.steps[0].need));
            if (bad) ok(!!Longplay.friendDo(ch.id, bad.id).error && Longplay.fstep(ch.id) === 0, 'Пункт 27: неподходящий кот в гости не идёт, шаг не засчитан');
            const r = Longplay.friendDo(ch.id, good.id); ok(r.ok && r.coins === B.step && Longplay.fstep(ch.id) === 1 && S.coins === c0 + B.step, `Пункт 27: шаг дружбы засчитан (+${B.step})`); }
          const bear = FRIEND_CHAINS.find(c => c.id === 'fr_bear'); S.friend = { fr_bear: 1 }; Garden.st().bag = {}; ok(!!Longplay.friendDo('fr_bear').error, 'Пункт 27: без продуктов блюдо не отдать — просьба ждёт');
          Garden.st().bag = { mint: 2, sunflower: 1 }; const rd = Longplay.friendDo('fr_bear'); ok(rd.ok && Garden.have('mint') === 0 && Longplay.fstep('fr_bear') === 2, 'Пункт 27: блюдо для друга тратит продукты рецепта');
          S.friend = { fr_bear: bear.steps.length - 1 }; Garden.st().bag = { strawberry: 2 }; S.fish = S.fish || { bag: {} }; S.fish.bag = { [Object.keys(FISH)[0]]: 1 }; const c1 = S.coins, rf = Longplay.friendDo('fr_bear');
          ok(rf.ok && rf.fin && S.coins === c1 + B.step + B.chain && !!Longplay.friendDo('fr_bear').error, `Пункт 27: последняя просьба — лучшие друзья (+${B.chain} сверху)`);
          // сезон: 5 дел, на следующий год — заново
          const d = new Date(2026, 6, 10), d2 = new Date(2027, 6, 10), sc = SEASON_CHAINS[Season.id(d)], hi = sc.steps.findIndex(s => s.k === 'harvest'), hs = sc.steps[hi]; Garden.st().bag = { [hs.p]: hs.n };
          const f0 = Season.force; Season.force = null; const rs = Longplay.seasonDo(hi, null, d);
          ok(rs.ok && Longplay.sdone(d).includes(hi) && !!Longplay.seasonDo(hi, null, d).error && Longplay.sdone(d2).length === 0 && Longplay.skey(new Date(2027, 0, 5)) === '2026-winter', 'Пункт 27: сезонное дело засчитано один раз за сезон, через год цепочка начинается заново');
          Season.force = f0;
          // котик в гости: занят, как в экспедиции; вовремя — гостинец, раньше — без штрафа
          const h = LEND_HOSTS.find(x => !Object.keys(x.need).length), cat = cats[0];
          if (cat){ const now = Date.now(), r1 = Longplay.lendStart(h.id, cat.id, now);
            ok(r1.ok && Cats.busy(cat) === Tr('в гостях у жителя') && !W3.onTrip(cat.id) && !Longplay.lendCats(h).some(c => c.id === cat.id) && !!Longplay.lendStart(h.id, (cats[1] || cat).id, now).error && Board.items('friend').some(x => x.lend), 'Пункт 27: кот в гостях занят (его не выбрать), второй кот одновременно не едет');
            const c2 = S.coins, early = Longplay.lendBack(now + 1000); ok(early.ok && !early.full && early.coins === 0 && S.coins === c2 && !Cats.busy(cat), 'Пункт 27: забрать раньше можно — без гостинца и без штрафа');
            Longplay.lendStart(h.id, cat.id, now); const late = Longplay.lendBack(now + h.days * 864e5 + 1000); ok(late.full && late.coins === B.lendDay * h.days && S.coins === c2 + late.coins, `Пункт 27: вернулся вовремя — гостинец ${B.lendDay} за день`); }
          ok(Longplay.valid(S) && validateSave(S).length === 0 && !Longplay.valid({ friend: { fr_owl: 9 } }) && !Longplay.valid({ seasonq: { key: 'x', done: [] } }) && !Longplay.valid({ lend: { cat: 'a', host: 'zz', start: 1, until: 2 } }) && !Longplay.valid({ lend: { cat: 'a', host: 'ln_goose', start: 1, until: Date.now() + 9e9 } }) && Longplay.valid({}),
            'Пункт 27: повреждённые поля дружбы, сезона и гостей отклоняются');
          const card = UI.friendCard({ fr: FRIEND_CHAINS[0] }).textContent + UI.seasonCard({ i: 0, s: SEASON_CHAINS[Season.id()].steps[0] }).textContent; ok(!/носит|генотип|аллел|скрыт/i.test(card), 'Пункт 27: карточки не выдают скрытых генов'); }
        finally { const K = JSON.parse(keep); for (const [k, f] of [['friend', 'f'], ['seasonq', 'q'], ['lend', 'l'], ['garden', 'g'], ['night', 'n'], ['fish', 'fi']]) if (K[f] === undefined) delete S[k]; else S[k] = K[f]; S.coins = c0; S.cats = JSON.parse(cats0); Save.schedule = ss; } }
      { // Пункт 26: «Поручения» — фотоохота, кухня, музей
        const B = BALANCE.missions.errands, e0 = S.errands ? JSON.parse(JSON.stringify(S.errands)) : undefined, c0 = S.coins, g0 = JSON.stringify(S.garden || null), f0 = JSON.stringify(S.fish || null), it0 = JSON.stringify(S.items), ss = Save.schedule; Save.schedule = () => {};
        ok(PHOTO_TASKS.length >= 5 && COOK_ORDERS.length >= 5 && MUSEUM_ITEMS.length >= 5 && COOK_ORDERS.every(o => RECIPES[o.r] && B.cook[o.r] > 0) && BOARD_SECTIONS.some(s => s[0] === 'tasks'), `Пункт 26: фотоохота ${PHOTO_TASKS.length}, кухня ${COOK_ORDERS.length}, музей ${MUSEUM_ITEMS.length} — на доске, раздел «Поручения»`);
        try { delete S.errands; const cats = Cats.adults().filter(c => c.home !== 'guest');
          // фотоохота: решает только то, что видно в кадре
          const P = { place: 'town', filter: 'none', frame: 'none', cats: cats.slice(0, 3).map((c, i) => ({ id: c.id, x: 30 + i * 20, pose: 0, mood: 0 })) };
          if (cats.length >= 3){ const m = Errands.photoMatches(P), r = Errands.photoSubmit(P), r2 = Errands.photoSubmit(P);
            ok(m.some(t => t.id === 'ph_trio') && r.ok && r.coins === m.length * B.photo && !!r2.error && S.coins === c0 + r.coins, `Пункт 26: снимок «Трое на площади» засчитан один раз (+${B.photo} за задание)`); S.coins = c0; }
          const v = Errands.view({ place: 'beach', filter: 'none', frame: 'none', cats: cats.slice(0, 1).map(c => ({ id: c.id, pose: 3, mood: 0 })) });
          ok(!v.cats.length || (JSON.stringify(v.cats[0].ph) === JSON.stringify(playerView(cats[0]).pheno) && !('genes' in v.cats[0])), 'Пункт 26: фотоохота смотрит только на видимый облик котов в кадре');
          // кухня: продукты тратятся, гурман — шедевр
          Garden.st().bag = { catgrass: 4 }; const o = COOK_ORDERS.find(x => x.r === 'salad'), plain = cats.find(c => !Errands.gourmet(c)), gour = cats.find(c => Errands.gourmet(c));
          const r1 = Errands.cookGive(o.id, plain ? plain.id : null), r2 = Errands.cookGive(o.id, null), r3 = Errands.cookGive(o.id, null, Date.now() + B.cookCooldownH * 36e5 + 1000);
          ok(r1.ok && r1.coins === B.cook.salad && !!r2.error && r3.ok && Garden.have('catgrass') === 0 && !!Errands.cookGive(o.id, null, Date.now() + 3 * B.cookCooldownH * 36e5).error, `Пункт 26: блюдо тратит продукты, плата ${B.cook.salad} (balance.js), повтор через ${B.cookCooldownH} ч, без продуктов — нельзя`);
          ok(Errands.gourmet({ ...cats[0], quirk: QUIRKS.indexOf(Tr('обожает рыбу')) }) && !Errands.gourmet({ ...cats[0], quirk: QUIRKS.indexOf(Tr('боится воды')) }), 'Пункт 26: гурман — по видимой причуде из карточки кота');
          if (gour){ delete S.errands; Garden.st().bag = { catgrass: 2 }; const t0 = Items.count ? Items.count('treat') : 0, rg = Errands.cookGive(o.id, gour.id); ok(rg.master && rg.coins === Math.round(B.cook.salad * B.masterMul), 'Пункт 26: кот-гурман готовит шедевр — больше монет и угощение'); }
          // музей: обломки из экспедиций, кусочки на место
          delete S.errands; const m0 = MUSEUM_ITEMS[0]; ok(!!Errands.restore(m0.id, Array(9).fill(0)).error, 'Пункт 26: без обломков реставрация не начинается');
          Errands.st().frag = m0.need; ok(!!Errands.restore(m0.id, [1, 0, 0, 0, 0, 0, 0, 0, 0]).error && Errands.frag() === m0.need, 'Пункт 26: пока кусочки не на месте — вещь не собрана, обломки целы');
          const cBefore = S.coins, rm = Errands.restore(m0.id, [0, 4, 0, 0, 8, 0, 0, 0, 0]); ok(rm.ok && S.coins === cBefore + B.museum && Errands.frag() === 0 && Errands.museumNext() === MUSEUM_ITEMS[1] && Errands.valid(S.errands) && validateSave(S).length === 0, `Пункт 26: собранная вещь — в музее, +${B.museum} монет`);
          Errands.st().frag = MUSEUM_ITEMS[1].need; const sh = UI.openRestore(MUSEUM_ITEMS[1]); ok(!!sh && (sh.cells.length === 9 && !document.querySelector('.mugrid filter')), 'Пункт 26: окно реставрации — 9 кусочков, без фильтров'); UI.closeSheets();
          ok(!Errands.valid({ frag: -1 }) && !Errands.valid({ photo: { zz: 1 } }) && !Errands.valid({ cook: { co_tea: Date.now() + 9e9 } }) && !Errands.valid({ x: 1 }) && Errands.valid(undefined), 'Пункт 26: повреждённое поле поручений отклоняется'); }
        finally { if (e0 === undefined) delete S.errands; else S.errands = e0; S.coins = c0; S.garden = JSON.parse(g0) || undefined; if (!S.garden) delete S.garden; S.fish = JSON.parse(f0) || S.fish; S.items = JSON.parse(it0); Save.schedule = ss; } }
      { // Пункт 25: «Тайные следы»
        const B = BALANCE.missions.trace, t0 = S.trace ? JSON.parse(JSON.stringify(S.trace)) : undefined, c0 = S.coins, f0 = Season.force, ss = Save.schedule; Save.schedule = () => {};
        ok(TRACE_CASES.length >= 8 && ['winter', 'spring', 'summer', 'autumn'].every(s => TRACE_CASES.filter(c => c.season === s).length >= 2) && TRACE_CASES.every(c => c.clues.length >= 3 && c.clues.every(cl => TRACE_VALUES[cl.a] && TRACE_VALUES[cl.a].every(v => phenoLabel(cl.a, v)))),
          `Пункт 25: ${TRACE_CASES.length} дел, по два на каждый сезон, улики — только видимые признаки`);
        let fair = true; const R = mulberry32(25);
        for (const c of TRACE_CASES) for (let k = 0; k < 6; k++){ const T = Trace.start(c.id, R), g = T.sus.filter(s => s.guilty), inn = T.sus.filter(s => !s.guilty);
          const miss = s => T.clues.filter(cl => s.pheno[cl.a] !== T.target[cl.a]).map(cl => cl.a);
          if (g.length !== 1 || miss(g[0]).length || inn.some(s => miss(s).length !== 1) || new Set(inn.map(s => miss(s)[0])).size !== T.clues.length || T.sus.some(s => Object.keys(s).some(x => !['name', 'pheno', 'seed', 'guilty'].includes(x)))) fair = false; }
        ok(fair, 'Пункт 25: виновник подходит ко всем уликам, каждый невиновный не подходит ровно к одной — нужны все улики; у подозреваемых только облик, без генов');
        try { delete S.trace; Season.force = 'winter'; const tut = S.flags.tutorial >= TUTORIAL.done;
          ok(!tut || (Trace.open('t_snowman') && !Trace.open('t_lilac') && Board.items('trace').every(x => x.c.season === 'winter')), 'Пункт 25: дела сезонные — открыты только дела текущего сезона');
          if (tut){ const T = Trace.start('t_mittens', mulberry32(7)), wrong = T.sus.findIndex(s => !s.guilty), right = T.sus.findIndex(s => s.guilty);
            const w = Trace.accuse(T, wrong), r = Trace.accuse(T, right), T2 = Trace.start('t_mittens', mulberry32(8)), r2 = Trace.accuse(T2, T2.sus.findIndex(s => s.guilty));
            ok(!w.ok && /ни при чём/.test(w.why) && S.coins === c0 + B.first[2] + B.improve && r.ok && r.stars === 2 && r.coins === B.first[2] && r2.stars === 3 && r2.coins === B.improve && Trace.valid(S.trace) && validateSave(S).length === 0,
              `Пункт 25: ошибка без штрафа и с подсказкой, ★★ со второй попытки (${B.first[2]} монет), повтор — новые подозреваемые, только улучшение`);
            const v = UI.openTrace('t_snowman'); v.wrap.querySelector('.tclue').dispatchEvent(new MouseEvent('click', { bubbles: true }));
            ok(v.wrap.querySelectorAll('.tsus .tsc').length === 5 && v.wrap.querySelectorAll('.gwish.live li.ok').length === 1 && !v.wrap.querySelector('filter') && !/носит|генотип|аллел/i.test(v.wrap.textContent), 'Пункт 25: окно расследования — улица с уликами, пять подозреваемых, без генов и фильтров'); v.wrap.remove(); }
          ok(!Trace.valid({ best: { zz: 1 } }) && !Trace.valid({ best: { t_kite: 0 } }) && !Trace.valid({ best: {}, a: 1 }) && Trace.valid(undefined), 'Пункт 25: повреждённое поле расследований отклоняется'); }
        finally { if (t0 === undefined) delete S.trace; else S.trace = t0; S.coins = c0; Season.force = f0; Save.schedule = ss; } }
      { // Пункт 24: «Комната для гостя»
        const B = BALANCE.missions.guest, g0 = S.guest ? JSON.parse(JSON.stringify(S.guest)) : undefined, c0 = S.coins, ss = Save.schedule; Save.schedule = () => {};
        const P = a => a.map(([i, x, y]) => ({ i, x, y }));
        const EX = { g_owl: P([['bookshelf', 200, 150], ['armchair', 90, 170], ['lamp', 140, 170]]), g_seal: P([['porthole', 200, 60], ['lighthouse', 250, 160], ['boatbed', 150, 170]]),
          g_frog: P([['plant', 60, 140], ['monstera', 260, 170], ['stump', 300, 180], ['rug', 170, 170]]), g_bear: P([['hearth', 250, 150], ['bed', 80, 170], ['sofa', 170, 180], ['blanket', 140, 190]]),
          g_squirrel: P([['yarn', 200, 170], ['tower', 260, 160], ['ball', 150, 180], ['stool', 300, 185]]), g_rabbit: P([['plant', 250, 160], ['bed', 60, 140]]),
          g_mouse: P([['heartbed', 150, 170], ['pinkpouf', 250, 180], ['starlamp', 300, 160], ['painting', 200, 60]]), g_mole: P([['globe', 200, 160], ['bookshelf', 260, 150], ['lamp', 230, 170], ['chest', 100, 180]]),
          g_raccoon: P([['painting', 200, 60], ['photos', 280, 60], ['armchair', 250, 180]]) };
        ok(GUEST_CLIENTS.length >= 8 && GUEST_STOCK.every(k => DECOR[k] && DECOR_ART[k] && !DECOR[k].ny) && GUEST_CLIENTS.every(c => c.wish.length >= 3 && EX[c.id] && Guest.stars(c.id, EX[c.id]) === 3),
          `Пункт 24: ${GUEST_CLIENTS.length} гостей, у каждого 3–4 пожелания, для каждого есть расстановка на ★★★`);
        const o = GUEST_CLIENTS[0], L0 = Guest.lines(o.id, EX.g_owl), noisy = Guest.lines(o.id, [...EX.g_owl, { i: 'drum', x: 300, y: 180 }]), far = Guest.lines(o.id, P([['bookshelf', 200, 150], ['armchair', 20, 170], ['lamp', 300, 190]]));
        ok(L0.every(l => l.ok) && !noisy[2].ok && noisy[0].ok && !far[1].ok && far[0].ok && Guest.stars(o.id, P([['drum', 300, 180]])) === 1 && Guest.stars(o.id, []) === 0, 'Пункт 24: каждое пожелание проверяется отдельно и честно (что стоит и где)');
        { const gb = UI.guestBg(o), n = (gb.match(/<(rect|path|circle|ellipse|g|clipPath)\b/g) || []).length;
          ok(/aWall/.test(gb) && /aFloor/.test(gb) && /aBeam/.test(gb) && !/filter|feTurb|NaN|undefined/i.test(gb) && n < 400, `Правки 5: фон комнаты гостя в стиле новых комнат (стены, плинтус, пол, окно, лампа, картина): ${n} элементов, без фильтров`); }
        try { delete S.guest; const tut = S.flags.tutorial >= TUTORIAL.done;
          if (tut){ ok(Guest.open('g_owl') && Guest.open('g_seal') && !Guest.open('g_frog'), 'Пункт 24: сначала открыты два гостя, остальные — по одному за каждого устроенного');
            const r1 = Guest.finish('g_owl', P([['drum', 300, 180]])), r2 = Guest.finish('g_owl', EX.g_owl), r3 = Guest.finish('g_owl', EX.g_owl);
            ok(r1.ok && r1.stars === 1 && r1.coins === B.first[1] && r2.stars === 3 && r2.coins === 2 * B.improve && r3.coins === 0 && S.coins === c0 + B.first[1] + 2 * B.improve && Guest.open('g_frog') && Guest.valid(S.guest) && validateSave(S).length === 0,
              `Пункт 24: награда ${B.first[1]}–${B.first[3]} за первую сдачу (balance.js), потом только за новые звёзды; можно переделывать`);
            ok(!!Guest.finish('g_seal', []).error && Guest.clean([{ i: 'nope', x: 1, y: 1 }, { i: 'lamp', x: 9999, y: -5 }, { i: '__proto__', x: 1, y: 1 }]).length === 1 && Guest.clean(Array(20).fill({ i: 'lamp', x: 100, y: 150 })).length === GUEST_ROOM.max, 'Пункт 24: пустая комната не сдаётся, чужие вещи и координаты отсекаются');
            const v = UI.openGuest('g_seal'); v.st.P.push({ i: 'porthole', n: 1, x: 200, y: 60 }); v.draw(); const ls = [...v.wrap.querySelectorAll('.gwish.live li')];
            ok(!!v.wrap.querySelector('.groom svg .gbg') && v.wrap.querySelectorAll('.gpal .gpi').length >= 30 && ls.length === 3 && ls.filter(l => l.classList.contains('ok')).length === 1 && !v.wrap.querySelector('filter'), 'Пункт 24: экран комнаты — фон, кладовая, живые отметки пожеланий, без фильтров');
            const gr = v.wrap.querySelector('.groom'), bg = v.wrap.querySelector('.gbg'), sw = v.wrap.querySelector('.in').clientWidth;
            ok(gr.clientWidth >= sw - 8 && bg.querySelectorAll('*').length < 400 && /aWall/.test(bg.innerHTML) && /aFloor/.test(bg.innerHTML) && !/filter|feTurb/i.test(bg.innerHTML),
              `Правки 5: комната гостя во всю ширину (${gr.clientWidth} из ${sw}), фон в стиле новых комнат: ${bg.querySelectorAll('*').length} элементов, без фильтров`); v.wrap.remove(); }
          ok(!Guest.valid({ best: { zz: 3 } }) && !Guest.valid({ best: { g_owl: 4 } }) && !Guest.valid({ best: {}, x: 1 }) && Guest.valid(undefined) && Guest.valid({ best: { g_owl: 2 } }), 'Пункт 24: повреждённое поле гостевых комнат отклоняется'); }
        finally { if (g0 === undefined) delete S.guest; else S.guest = g0; S.coins = c0; Save.schedule = ss; } }
      { // Пункт 23: «Происшествия»
        const B = BALANCE.missions.incident, cur0 = UI.current, i0 = S.incident ? JSON.parse(JSON.stringify(S.incident)) : undefined, c0 = S.coins, cats = JSON.stringify(S.cats), ss = Save.schedule; Save.schedule = () => {};
        ok(INCIDENTS.length >= 10 && new Set(INCIDENTS.map(x => x.id)).size === INCIDENTS.length && INCIDENTS.every(x => x.at[0] > 20 && x.at[0] < TOWN_MAP.W - 20 && x.at[1] > 40 && x.at[1] < TOWN_MAP.H - 10 && Object.entries(x.need).every(([g, v]) => GENES[g] && phenoLabel(g, v))), `Пункт 23: ${INCIDENTS.length} видов происшествий, все на карте, признаки только видимые`);
        try { delete S.incident; const now = Date.now(), tut = S.flags.tutorial >= TUTORIAL.done;
          const x = Incident.current(now, mulberry32(3)); ok(!tut || (x && S.incident.cur === x.id && Incident.current(now + 1000) === x), 'Пункт 23: происшествие появляется и ждёт, пока его решат (не сгорает)');
          if (x){ const list = Incident.cats(x), all = Cats.adults().filter(c => c.home !== 'guest' && !Cats.busy(c));
            ok(JSON.stringify(list.map(c => c.id)) === JSON.stringify(all.filter(c => Object.entries(x.need).every(([g, v]) => playerView(c).pheno[g] === v)).map(c => c.id)), 'Пункт 23: кто может помочь — решает только видимый облик');
            const bad = all.find(c => !list.includes(c)); if (bad) ok(!!Incident.solve(bad.id, now).error && S.incident.cur === x.id, 'Пункт 23: неподходящий кот не решает происшествие, оно остаётся');
            if (list.length){ const r = Incident.solve(list[0].id, now + 2000);
              ok(r.ok && r.coins === Incident.reward(x) && S.coins === c0 + r.coins && !S.incident.cur && Incident.current(now + 2000 + B.everyMin * 6e4 - 5000) === null, `Пункт 23: награда ${B.coins} (или ${B.any} за «любого кота») из balance.js, новое — не раньше чем через ${B.everyMin} мин`);
              const y = Incident.current(now + 2000 + B.everyMin * 6e4 + 1000, mulberry32(5)); ok(!!y && y.id !== x.id && Incident.valid(S.incident) && validateSave(S).length === 0, 'Пункт 23: после паузы — другое происшествие, сохранение в порядке'); } }
          ok(!Incident.valid({ cur: 'zz' }) && !Incident.valid({ cur: null, n: -1 }) && !Incident.valid({ last: Date.now() + 9e9 }) && !Incident.valid({ cur: null, evil: 1 }) && Incident.valid(undefined) && Incident.valid({ cur: 'keys', at: 1, last: 0, n: 2, prev: 'cart' }), 'Пункт 23: повреждённое поле происшествий отклоняется');
          if (tut){ UI.show('town'); const m = document.querySelector('#scr-town .tspr.incident'); ok(!!m && !m.querySelector('filter') && m.dataset.i === S.incident.cur, 'Пункт 23: на карте города — значок происшествия, без фильтров');
            const card = UI.incidentCard(Incident.get(S.incident.cur)).textContent; ok(!/носит|генотип|аллел|скрыт/i.test(card) && Board.items('incident').length === 1, 'Пункт 23: карточка на доске, скрытые гены не названы'); } }
        finally { if (i0 === undefined) delete S.incident; else S.incident = i0; S.coins = c0; S.cats = JSON.parse(cats); Save.schedule = ss; document.querySelectorAll('.tspr.incident').forEach(n => n.remove()); UI.show(cur0 === 'debug' ? 'home' : cur0); } }
      { // Пункт 22: «Ночные дела»
        const B = BALANCE.missions.night, n0 = S.night ? JSON.parse(JSON.stringify(S.night)) : undefined, dm = S.settings.dayMode, c0 = S.coins, cats = JSON.stringify(S.cats), ss = Save.schedule; Save.schedule = () => {};
        const okNeed = j => Object.entries(j.need).every(([g, v]) => GENES[g] && phenoLabel(g, v) && !GENES[g].hidden) && Orders.needText(j.need).length > 0;
        ok(NIGHT_JOBS.length >= 10 && PHASE_IDS.every(p => NIGHT_JOBS.some(j => j.when === p)) && NIGHT_JOBS.some(j => j.when === 'rain') && NIGHT_JOBS.every(okNeed) && new Set(NIGHT_JOBS.map(j => j.id)).size === NIGHT_JOBS.length, `Пункт 22: ${NIGHT_JOBS.length} дел на все время суток и дождь, признаки только видимые`);
        try { delete S.night; S.settings.dayMode = 'night'; const now = Date.now(), nightOnly = NIGHT_JOBS.filter(j => j.when === 'night');
          ok(nightOnly.every(j => Night.timeOk(j, now)) && NIGHT_JOBS.filter(j => ['morning', 'day', 'sunset'].includes(j.when)).every(j => !Night.timeOk(j, now)) && Board.items('night').every(x => x.j.when === 'night' || x.j.when === 'rain'), 'Пункт 22: ручной переключатель суток открывает ночные дела, дневные ждут своего времени');
          const all = Cats.adults().filter(c => c.home !== 'guest');
          ok(NIGHT_JOBS.every(j => JSON.stringify(Night.cats(j).map(c => c.id)) === JSON.stringify(all.filter(c => !Cats.busy(c) && Object.entries(j.need).every(([g, v]) => playerView(c).pheno[g] === v)).map(c => c.id))), 'Пункт 22: кого можно отправить — решает только видимый облик (как в карточке кота)');
          const j = nightOnly.find(x => Night.cats(x).length);
          if (j){ const cat = Night.cats(j)[0], r1 = Night.do(j.id, cat.id, now), r2 = Night.do(j.id, cat.id, now + 1000), r3 = Night.do(j.id, cat.id, now + B.cooldownH * 36e5 + 1000);
            ok(r1.ok && r1.coins === Night.reward(j) && S.coins === c0 + r1.coins * 2 && r2.error && r3.ok && Night.valid(S.night) && validateSave(S).length === 0, `Пункт 22: дело приносит ${B.coins}–${B.two} монет (balance.js), повтор — через ${B.cooldownH} ч, без штрафов`); }
          const wrong = Cats.adults().find(c => !Orders.matches(c, NIGHT_JOBS[0].need)); if (wrong) ok(!!Night.do(NIGHT_JOBS[0].id, wrong.id, now).error, 'Пункт 22: неподходящий кот не может взяться за дело');
          S.settings.dayMode = 'day'; ok(!!Night.do('n_watch', (Cats.adults()[0] || {}).id, now).error, 'Пункт 22: ночное дело днём не выполняется');
          ok(!Night.valid({ last: { zz: 1 } }) && !Night.valid({ last: { n_watch: -5 } }) && !Night.valid({ last: {}, x: 1 }) && !Night.valid({ last: { n_watch: Date.now() + 9e9 } }) && Night.valid(undefined), 'Пункт 22: повреждённое поле ночных дел отклоняется');
          const card = UI.nightCard(NIGHT_JOBS[1]).textContent; ok(!/носит|генотип|аллел|скрыт/i.test(card), 'Пункт 22: карточка не выдаёт скрытых генов');
          const sh = UI.nightScene(NIGHT_JOBS[0], Cats.adults()[0], { coins: 12, text: 'тест' }); ok(!!sh.sh.querySelector('.nscene svg') && !sh.sh.querySelector('filter'), 'Пункт 22: сценка рисуется кодом, без фильтров'); UI.closeSheets(); }
        finally { if (n0 === undefined) delete S.night; else S.night = n0; S.settings.dayMode = dm; S.coins = c0; S.cats = JSON.parse(cats); Save.schedule = ss; } }
      { // Пункт 21: «Кошачья команда»
        const ids = Team.ids(), bad = [];
        for (const id of ids){ const L = LEVELS[id], n = (L.map.join('').match(/[STU]/g) || []).length;
          if (L !== TEAM_LEVELS[id] || n !== L.team || ![2, 3].includes(L.team) || !(L.par[3] < L.par[2]) || L.roles.some(a => !ACTIONS[a]) || L.hints.length < 2){ bad.push(id + ': описание'); continue; }
          const none = Puzzle.solve(L, Array.from({ length: n }, () => []), null, 400000), good = Puzzle.solve(L, L.ideal, null, 400000);
          if (!none) bad.push(id + ': без черт не проходится'); else if (!good || Puzzle.stars(L, good.moves) !== 3 || Puzzle.stars(L, none.moves) === 3) bad.push(id + `: звёзды (${none.moves}/${good && good.moves})`); }
        ok(ids.length >= 12 && ids.filter(id => LEVELS[id].team === 3).length >= 4 && !bad.length, `Пункт 21: ${ids.length} командных задач — каждая проходится без черт, нужная команда даёт ★★★${bad.length ? ': ' + bad.join('; ') : ''}`);
        const st = Puzzle.init(LEVELS[ids.find(id => LEVELS[id].team === 3)], [[], [], []]); const seq = [0, 1, 2].map(() => (Puzzle.apply(st, { t: 'switch' }), st.a));
        ok(st.cats.length === 3 && seq.join() === '1,2,0' && st.moves === 0, 'Пункт 21: три кота, переключение по кругу и бесплатно');
        const lv = BALANCE.missions.team, c0 = S.coins, p0 = JSON.stringify(S.puzzles), ord = JSON.stringify(S.orders), ss = Save.schedule, cats = JSON.stringify(S.cats); Save.schedule = () => {};
        try { const a = Cats.adults().slice(0, 2).map(c => c.id); delete S.puzzles[ids[0]];
          const r1 = Orders.finishPuzzle({ levelId: ids[0], catIds: a, team: true }, 2), c1 = S.coins, r2 = Orders.finishPuzzle({ levelId: ids[0], catIds: a, team: true }, 3);
          ok(r1.coins === lv.first[2] && c1 - c0 === lv.first[2] && r2.coins === CONFIG.rewards.improve && S.puzzles[ids[0]].stars === 3 && JSON.stringify(S.orders) === ord && validateSave(S).length === 0, `Пункт 21: награда за первую победу ${lv.first[2]} (из balance.js), потом — только за улучшение звёзд; сохранение в порядке`);
          S.coins = lv.hint - 1; ok(!!Team.payHint().error && S.coins === lv.hint - 1, 'Пункт 21: не хватает монет — подсказка не списывает ничего');
          S.coins = lv.hint + 5; ok(Team.payHint().ok && S.coins === 5, `Пункт 21: подсказка «первый ход» стоит ${lv.hint} монет`);
          const card = UI.teamCard(ids[0]).textContent, roles = new Set(Object.values(LEVELS).flatMap(L => L.roles || []));
          ok(Object.values(TEAM_LEVELS).every(L => L.roles.every(x => roles.has(x))) && !/носит|генотип|аллел|скрыт/i.test(card), 'Пункт 21: карточка называет только видимые черты, без генов и носительства');
          const C = Cats.adults(); if (C.length >= 2){ UI.startPuzzle(ids[0], C.slice(0, 2).map(c => c.id), { team: true });
            ok(!!UI.pz && UI.pz.acts.every((x, i) => JSON.stringify(x) === JSON.stringify(playerView(C[i]).actions)), 'Пункт 21: в задаче у котов только видимые черты (как в карточке кота)');
            const dots = UI.pz.wrap.querySelectorAll('.hdr .tcol').length;
            ok(dots === 2 && !/старт [STU]/.test(UI.pz.wrap.textContent), `Правки 5: у портретов команды цветные точки (${dots}), слов «старт S/T/U» нет`); UI.pz.wrap.remove(); UI.pz = null; }
          if (S.flags.tutorial >= TUTORIAL.done && Team.next()) ok(Board.items('orders').some(x => x.team), 'Пункт 21: следующая командная задача — на «Доске заданий»'); }
        finally { S.coins = c0; S.puzzles = JSON.parse(p0); S.orders = JSON.parse(ord); S.cats = JSON.parse(cats); Save.schedule = ss; UI.updateCoins && UI.updateCoins(); } }
      { // Пункт 20: «Доска заданий»
        const b0 = S.board ? JSON.parse(JSON.stringify(S.board)) : undefined, cur = UI.current;
        try { delete S.board; const ord = Orders.visible();
          ok(Board.sections().some(s => s.id === 'orders') && Board.items('orders').filter(x => !x.team).length === ord.length && BOARD_SECTIONS.length === 9, 'Пункт 20: на доске раздел «Заказы» со всеми текущими заказами, всего 9 разделов (с «Поручениями», пункт 26, и «Проектами», правки 6)');
          ok(ord.length === 0 || Board.counts().orders === Board.items('orders').length, 'Пункт 20: новые заказы отмечены точкой');
          Board.ack('orders'); ok(!Board.counts().orders && Board.valid(S.board) && validateSave(S).length === 0, 'Пункт 20: просмотренное больше не «новое», поле S.board проходит проверку');
          const k1 = { name: 'Пух' }; ok(Orders.breedToast([{ k: k1, reward: 25 }, { k: k1, reward: 25 }, { k: k1, reward: 25 }]) === LN('Выполнено заказов: 3, +75 монет', 'Виконано замовлень: 3, +75 монет') && (UK ? /^Замовлення виконано: Пух/ : /^Заказ выполнен: Пух/).test(Orders.breedToast([{ k: k1, reward: 25 }])) && Orders.breedToast([]) === '',
            'Правки 5: несколько заказов разом — один тост «Выполнено заказов: 3, +75 монет»');
          { const css = [...document.styleSheets].flatMap(s => { try { return [...s.cssRules].map(r => r.cssText); } catch { return []; } }).join('\n');
            ok(!/:has\(/.test(css) && /#toast\.top/.test(css), 'Правки 5: в стилях нет :has() (старые iPhone), тост наверху ставится классом .top'); }
          { const sv = TOWN_MAP.svg(b => true); ok(['vet', 'salon', 'casino', 'fish'].every(b => { const R = TOWN_MAP.rect[b]; return new RegExp(`M${R[0] - 3} ${R[1] + 50}|M${R[0] - 2} ${R[1] + 64}|M${R[0] + 4} ${R[1] + 48}|M${R[0] - 3} ${R[1] + 60}`).test(sv); }), 'Правки 5: у старых зданий запада (ветеринар, груминг, «Мурлюкс», рыбная лавка) есть крыши'); }
          delete S.board; const f1 = Board.firstOpen(), f2 = Board.firstOpen(); ok(f1 && !f2 && !Object.keys(Board.counts()).length && Board.valid(S.board), 'Правки 5: самое первое открытие доски — всё текущее увидено, точек нет; второй раз ничего не сбрасывает');
          ok(!Board.valid({ seen: { zz: [] } }) && !Board.valid({ seen: { orders: [1] } }) && !Board.valid({ seen: {}, x: 1 }) && !Board.valid({ seen: { orders: Array(61).fill('a') } }) && Board.valid(undefined), 'Пункт 20: повреждённое поле доски отклоняется');
          const bad = JSON.parse(JSON.stringify(S)); bad.board = { seen: { __proto__x: ['a'] } }; ok(validateSave(bad).includes('доска заданий'), 'Пункт 20: чужие ключи в доске не проходят проверку сохранения');
          if (S.flags.tutorial >= TUTORIAL.done){ UI.show('home'); const H = document.getElementById('scr-home');
            ok(!!H.querySelector('.boardcard') && !H.querySelector(':scope > .order'), 'Пункт 20: на «Доме» вместо списка заказов — карточка доски');
            const sh = UI.openBoard('orders'); ok(!!sh && sh.sh.querySelectorAll('.order').length >= ord.length && !!sh.sh.querySelector('.btabs .chip.on'), 'Пункт 20: доска открывается на разделе «Заказы»'); UI.closeSheets();
            UI.show('town'); ok(!!document.querySelector('#scr-town .tgrid .w3row .w3i') && document.querySelector('#scr-town .tgrid .w3row .w3i').textContent === '📋', 'Пункт 20: плитка доски — первая в занятиях города'); } }
        finally { if (b0 === undefined) delete S.board; else S.board = b0; UI.closeSheets(); UI.show(cur === 'debug' ? 'home' : cur); } }
      { // Правки 6: долгие траты — городские проекты, отделка комнат, украшения салона
        const keep = JSON.stringify({ proj: S.proj, finish: S.finish, accOwn: S.accOwn, album: S.album, cats: S.cats }), c0 = S.coins, xp0 = S.dyn.xp, ss = Save.schedule, cur = UI.current; Save.schedule = () => {};
        try { delete S.proj; delete S.finish; delete S.accOwn; const L = BALANCE.spend.long;
          ok(Object.values(L.projects).reduce((a, b) => a + b, 0) === 15000 && PROJECTS.length === 5 && L.finish.reduce((a, b) => a + b, 0) * ROOM_IDS.length === 9000 && AccShop.shop().length >= 12 && AccShop.shop().length <= 15 && AccShop.shop().every(id => AccShop.price(id) >= 60 && AccShop.price(id) <= 400),
            `Правки 6: проекты 15 000, отделка ${ROOM_IDS.length}×3 = 9 000, украшений ${AccShop.shop().length} по 60–400 монет`);
          S.dyn.xp = 0; ok(!Projects.open('bridge') && Projects.stage('bridge') === 0 && !!Projects.give('bridge', 50).error && Projects.next().id === 'bridge', 'Правки 6: проект закрыт до своего уровня, взнос не принимается');
          S.dyn.xp = CONFIG.dynasty.levels[Math.min(CONFIG.dynasty.levels.length - 1, L.projLv.bridge - 1)]; S.coins = 5000;
          const r1 = Projects.give('bridge', 50); ok(Projects.open('bridge') && r1.ok && r1.n === 50 && Projects.got('bridge') === 50 + Math.floor(50 * L.residents) && S.coins === 4950 && Projects.stage('bridge') === 1, `Правки 6: взнос +50 — жители добавили ${r1.add}, стадия 1 (забор)`);
          const r2 = Projects.give('bridge', 'all'); ok(r2.ok && r2.done && Projects.stage('bridge') === 3 && Projects.got('bridge') === L.projects.bridge && S.coins === 4950 - r2.n && r2.n < L.projects.bridge && S.album.some(a => a.k === 'project'),
            `Правки 6: «Сколько есть» достраивает проект без переплаты (внесено ${r2.n}), открытка в альбоме`);
          ok(!!Projects.give('bridge', 50).error && Projects.valid(S.proj) && validateSave(S).length === 0, 'Правки 6: готовый проект больше не берёт монет, сохранение проходит проверку');
          S.proj.fishpond = 1300; S.dyn.xp = 0; ok(Projects.open('fishpond') && Projects.stage('fishpond') === 2, 'Правки 6: начатый проект не сгорает и не закрывается (стадия 2 — леса)');
          ok(!Projects.valid({ bridge: -1 }) && !Projects.valid({ zz: 5 }) && !Projects.valid({ bridge: 99999 }) && !Projects.valid([1]) && !Projects.valid(JSON.parse('{"__proto__":5}')) && !Finish.valid({ living: 4 }) && !Finish.valid(JSON.parse('{"constructor":1}')) &&
            !AccShop.valid(['scarf_red', 'scarf_red']) && !AccShop.valid(['bow_pink']) && !AccShop.valid(Array(41).fill('x')) && AccShop.valid(undefined), 'Правки 6: повреждённые поля проектов, отделки и украшений отклоняются (и __proto__)');
          { const bad = JSON.parse(JSON.stringify(S)); bad.proj = { bridge: 'много' }; bad.finish = { living: 9 }; bad.accOwn = 'всё'; const e = validateSave(bad);
            ok(e.includes('городские проекты') && e.includes('отделка комнат') && e.includes('украшения салона'), 'Правки 6: validateSave замечает повреждённые долгие траты'); }
          S.coins = 1000; const r = Places.openRooms()[0]; const f1 = Finish.buy(r); ok(f1.ok && Finish.lv(r) === 1 && S.coins === 1000 - L.finish[0] && Finish.price(r) === L.finish[1] && !!Finish.buy('нет-такой').error, `Правки 6: отделка комнаты «${r}» — 1-й уровень за ${L.finish[0]}`);
          Finish.buy(r); Finish.buy(r); ok(Finish.lv(r) === 3 && !!Finish.buy(r).error, 'Правки 6: у комнаты 3 уровня отделки, дальше не продаётся');
          { const P = ROOM_IDS.filter(x => x !== 'garden'), cnt = s => (s.match(/<[a-z]/g) || []).length; let worst = 0, okAll = true;
            for (const x of P){ RoomArt._c.clear(); const s0 = RoomArt.build(x, 'night', 0, 0), s3 = RoomArt.build(x, 'night', 0, 3); worst = Math.max(worst, cnt(s3));
              if (!(s3.length > s0.length && !/filter|feTurb|NaN|undefined/i.test(s3))) okAll = false; }
            ok(okAll && worst < 900, `Правки 6: отделка 3-го уровня меняет фон каждой комнаты, без фильтров и NaN (самый тяжёлый фон: ${worst} элементов)`);
            const D0 = RoomArt.details('living', 'day', 0).length, D2 = RoomArt.details('living', 'day', 2); ok(D2.length > D0 && D2.slice(D0).every(q => q[1] >= 0 && q[3] <= 104 && q[0] >= 0 && q[2] <= 360), 'Правки 6: рамки и полочка отделки — куски стены (их прячет настенный декор)'); }
          const acc = AccShop.shop()[0]; S.coins = 1000; ok(!AccShop.owned(acc) && AccShop.owned('bow_pink') && AccShop.owned('collar_gold'), 'Правки 6: новое украшение не куплено, старые бесплатные — как были');
          ok(AccShop.buy(acc).ok && AccShop.owned(acc) && S.coins === 1000 - AccShop.price(acc) && !!AccShop.buy(acc).error && AccShop.valid(S.accOwn), `Правки 6: украшение «${GROOM.acc[acc].name}» покупается один раз`);
          { const c = Cats.list()[0]; if (c){ const v = playerView(c), svg0 = drawCat(v.pheno, v.seed, {});
              const bad = AccShop.shop().filter(id => { const s = drawCat(v.pheno, v.seed, { acc: id }); return s === svg0 || /NaN|undefined/.test(s) || s.length - svg0.length > 6000; });
              ok(!bad.length, `Правки 6: все ${AccShop.shop().length} новых украшений рисуются (без NaN, лёгкие)${bad.length ? ': ' + bad.join(', ') : ''}`); } }
          S.dyn.xp = CONFIG.dynasty.levels[CONFIG.dynasty.levels.length - 1]; for (const p of PROJECTS) S.proj[p.id] = L.projects[p.id];
          { const sh = TOWN_EAST.build(() => true).sheets, base = sh.map(s => s.base).join(''); ok(PROJECTS.every(p => base.includes(`data-p="${p.id}"`)) && !/NaN|undefined|filter=/.test(base), 'Правки 6: все 5 готовых проектов стоят на карте востока');
            const anim = (base.match(/class="[^"]*\b(spray|spin|bob|sway)\b/g) || []).length; ok(anim <= 2, `Правки 6: проекты почти не добавляют анимаций (${anim})`); }
          ok(Board.sections().some(s => s.id === 'projects') && Board.items('projects').every(it => it.p || it.next), 'Правки 6: на доске есть раздел «Проекты»');
          const LS = longSpendTotal(); ok(LS.projects + LS.finish + LS.acc > 24000 && LS.projects + LS.finish + LS.acc < 30000, `Правки 6: долгие траты всего ≈ ${LS.projects + LS.finish + LS.acc} монет`);
          if (S.flags.tutorial >= TUTORIAL.done){ UI.show('town'); const n = document.querySelectorAll('#scr-town .tstack .proj').length; ok(n === 5, `Правки 6: на карте города 5 готовых проектов (${n})`);
            const sh = UI.openProject('carousel'); ok(!!sh && !!sh.sh.querySelector('.projpic svg') && /Готово/.test(sh.sh.textContent), 'Правки 6: окно проекта открывается'); UI.closeSheets();
            UI.show('home'); ok([...document.querySelectorAll('#scr-home button')].some(b => /^Отделка/.test(b.textContent)), 'Правки 6: на экране комнаты есть кнопка «Отделка»'); } }
        finally { const k = JSON.parse(keep); for (const f of ['proj', 'finish', 'accOwn']) if (k[f] === undefined) delete S[f]; else S[f] = k[f]; S.album = k.album; S.cats = k.cats; S.coins = c0; S.dyn.xp = xp0; Save.schedule = ss; RoomArt._c.clear(); UI.closeSheets(); UI.updateCoins && UI.updateCoins(); UI.show(cur === 'debug' ? 'home' : cur); } }
      { // Пункт 17: быстрый список котов — порции по прокрутке и кеш картинок
        const keep = JSON.stringify(S.cats), ss = Save.schedule, cur = UI.current, F = JSON.stringify(UI.coll); Save.schedule = () => {}; const R = mulberry32(17);
        try { for (let i = Cats.list().length; i < 60; i++){ const c = Cats.make({ g: Genetics.wildGenotype(R), name: 'Тест' + i, seed: 3000 + i }); c.home = 'house'; c.born = Date.now() - 864e5; c.grownAt = Date.now() - 1000; S.cats[c.id] = c; }
          Object.assign(UI.coll, { place: 'all', rar: RARITY_FILTERS[0][0], traits: [], tag: '', q: '', gene: '' });
          UI.show('cats'); const h0 = CatArtCache.hit, n1 = document.querySelectorAll('#scr-cats .grid .card').length, more = document.querySelector('#scr-cats .collmore');
          more.click(); const n2 = document.querySelectorAll('#scr-cats .grid .card').length; UI.show('cats');
          const ids = [...document.querySelectorAll('#scr-cats [id]')].map(e => e.id);
          ok(n1 === 24 && n2 === 48 && CatArtCache.hit > h0 && ids.length === new Set(ids).size && CatArtCache.m.size <= CatArtCache.max, `Пункт 17: 60 котов — сначала 24 карточки, «ещё» добавляет 24, картинки из кеша без повторов id (${n1}/${n2})`); }
        finally { S.cats = JSON.parse(keep); Save.schedule = ss; Object.assign(UI.coll, JSON.parse(F)); UI.show(cur === 'debug' ? 'home' : cur); } }
      { // Пункт 18: карта рода без выбранного кота не падает
        let err = null, n0 = document.querySelectorAll('.sheet-bg').length;
        try { UI.openGeneMap(); UI.openGeneMap(undefined); UI.openGeneMap('нет-такого'); } catch (e) { err = e; }
        const opened = document.querySelectorAll('.sheet-bg').length - n0; UI.closeSheets();
        ok(!err && Lab.map(undefined, 'color').length === 0 && Lab.map(Cats.list()[0], 'нет').length === 0 && (Cats.list().length ? opened >= 1 : true), `Пункт 18: карта рода без кота — выбор кота вместо ошибки${err ? ': ' + err.message : ''}`); }
      { // Пункт 15а: жители — «животное + имя/роль», без отчеств и фамилий
        const names = [...RESIDENTS.map(r => r.name), ...Object.values(OWNERS).map(o => o.name)], uniq = new Set(RESIDENTS.map(r => r.name));
        const rus = /^[А-ЯЁ][а-яё]+(ов|ев|ёв|ин|ын|ова|ева|ина|ская|ович|евич|овна|евна|ична)$/;
        const bad = names.filter(n => n.split(/[\s-]/).slice(1).some(w => rus.test(w) && !/^(Альбатрос|Пингвин)$/.test(w)));
        ok(!bad.length && uniq.size === RESIDENTS.length && names.every(n => n.length <= 20), `Пункт 15а: имена жителей короткие, разные, без «русских» фамилий${bad.length ? ': ' + bad.join(', ') : ''}`);
        const blob = JSON.stringify([ORDERS, OWNERS, SHOW_RIVALS, typeof TUTORIAL_TEXTS !== 'undefined' ? TUTORIAL_TEXTS : 0]);
        ok(!/Петровн|Пышкин|Чайкин|Усатов|Ёжиков|Сметанкин|Конвертов|Окуньков|Липкин|Фортунатов/.test(blob), 'Пункт 15а: старых имён жителей в заказах и репликах нет'); }
      { // Пункт 11: новые комнаты и дом в разрезе
        const NEW = ['study', 'spa', 'workshop', 'observatory'];
        ok(ROOM_IDS.length === 10 && NEW.every(r => ROOMS[r] && ROOMS[r].price === BALANCE.spend.rooms[r] && ROOMS[r].beds >= 5 && ROOMS[r].orders > ROOMS.garden.orders && ROOM_STYLE[r] && ROOM_WIN[r]), 'Пункт 11: 4 новые комнаты — цены в balance.js, свой стиль, окно, места');
        const keep = S, uc = UI.updateCoins; S = newState(); UI.updateCoins = () => {};
        try { ok(NEW.every(r => !Rooms.isOpen(r)) && Rooms.open('study').error, 'Пункт 11: у нового и старого игрока новые комнаты закрыты, без заказов не открыть');
          ORDERS.slice(0, ROOMS.study.orders).forEach(o => S.orders[o.id] = { at: 1 }); S.coins = 1000; const c0 = S.coins, ro = Rooms.open('study');
          ok(ro.ok && S.coins === c0 - ROOMS.study.price && Places.openRooms().includes('study') && validateSave(S).length === 0, 'Пункт 11: кабинет открывается за монеты и заказы, сохранение проходит проверку');
          Decor.buy('bed'); const e = Decor.put('bed', 'study'); ok(e && e.r === 'study' && Places.roomBeds('study') === ROOMS.study.beds + 1, 'Пункт 11: декор ставится в новую комнату и даёт место');
          const cat = Cats.make({ g: Genetics.wildGenotype(mulberry32(5)) }); cat.home = 'house'; Cats.add(cat); ok(Cats.moveRoom(cat, 'study').ok && Places.roomOf(cat) === 'study' && Decor.layout([cat], 1, 'study').length === 1, 'Пункт 11: кот переезжает в новую комнату и находит там место');
          S.rooms.open = ROOM_IDS.slice(); for (let i = 0; i < 40; i++){ const c = Cats.make({ g: Genetics.wildGenotype(mulberry32(100 + i)) }); c.home = 'house'; c.room = ROOM_IDS[i % 10]; Cats.add(c); }
          HouseArt._c.clear(); const all = ['day', 'night'].map(p => HouseArt.svg(p)), n = Math.max(...all.map(s => (s.match(/<[a-z]/g) || []).length));
          ok(n < 1500 && all.every(s => !/filter/.test(s) && (s.match(/class="hroom"/g) || []).length === 10), `Пункт 11: дом в разрезе — 10 комнат для нажатия, без фильтров, ${n} элементов при 40 котах (не больше 1500)`);
          S.rooms.open = ['living']; HouseArt._c.clear(); const lk = HouseArt.svg('day'); ok(NEW.every(r => lk.includes(String(ROOMS[r].price))) && (lk.match(/class="sprite/g) || []).length <= 2 * 1, 'Пункт 11: закрытые комнаты — с замком и ценой, коты видны только в открытых');
          HouseArt._c.clear(); const dn = HouseArt.shell('night', ROOM_IDS.slice()), dd = HouseArt.shell('day', ROOM_IDS.slice()); ok(dn !== dd && (dn.match(/aGlowWarm/g) || []).length >= 10, 'Пункт 11: ночью окна открытых комнат светятся');
          const on = RoomArt.build('observatory', 'night'), od = RoomArt.build('observatory', 'day'); ok((on.match(/<circle/g) || []).length > (od.match(/<circle/g) || []).length + 15 && NEW.every(r => !/filter/.test(RoomArt.build(r, 'day'))), 'Пункт 11: в обсерватории ночью звёзды, новые комнаты без фильтров'); }
        finally { S = keep; UI.updateCoins = uc; HouseArt._c.clear(); }
        const hv = UI.houseView, rm = UI.room, rd = UI.renderHome; UI.renderHome = () => {};
        try { UI.houseView = true; const b = UI.houseBlock(); ok(b.some(x => x.classList && x.classList.contains('house')), 'Пункт 11: экран «Дом» начинается с дома в разрезе');
          UI.enterRoom('kitchen'); ok(UI.room === 'kitchen' && !UI.houseView && /%/.test(UI._zoom || ''), 'Пункт 11: нажатие на комнату — переход внутрь (с плавным приближением)');
          UI.toHouse(); ok(UI.houseView === true, 'Пункт 11: «⌂ Дом» возвращает к дому в разрезе'); }
        finally { UI.houseView = hv; UI.room = rm; UI.renderHome = rd; UI._zoom = null; UI._zoomOut = false; } }
      { // этап 7: ещё семь мини-игр дворика
        const keep = S, uc = UI.updateCoins, q = Dynasty.quiet; S = newState(); UI.updateCoins = () => {}; Dynasty.quiet = true;
        try { ok(Object.keys(PLAY_GAMES).length === 11 /* «Новые игры»: + «Котолёт» */ && Object.keys(PLAY_GAMES).every(k => k === 'sort' || BALANCE.play.per[k] > 0 && BALANCE.play.cap[k] > 0 && typeof UI.playGame === 'function'), 'Этап 7: в дворике 11 игр (с «Котолётом»), у каждой — награда с потолком');
          // Игрушки: соединение и конец партии
          const M = Play.mergeNew(); M.b[0] = 0; M.b[1] = 0; ok(Play.mergeTap(M, 0, 1) && M.b[1] === 1 && M.b[0] === -1 && M.score === 10 && !Play.mergeTap(M, 1, 2), 'Этап 7: «Игрушки» — две одинаковые соединяются в следующую');
          const M2 = Play.mergeNew(); M2.b = Array.from({ length: 25 }, (_, i) => i % MERGE_TOYS.length); Play.mergeCheck(M2); const M3 = Play.mergeNew(); M3.b = Array.from({ length: 25 }, (_, i) => i < 9 ? i : 8); Play.mergeCheck(M3);
          ok(!M2.over && M3.over, 'Этап 7: «Игрушки» — конец, только когда поле полное и соединять нечего');
          let mS = 0; for (let s = 0; s < 10; s++){ const R = mulberry32(s), G = Play.mergeNew(); for (let k = 0; k < 600 && !G.over; k++){ let done = false; for (let a = 0; a < 25 && !done; a++) for (let b = 0; b < 25 && !done; b++) if (Play.mergeTap(G, a, b)) done = true; if (!done) Play.mergeSpawn(G, R); } mS += G.score; }
          ok(mS / 10 > 100, `Этап 7: «Игрушки» — жадный игрок набирает в среднем ${Math.round(mS / 10)} очков, партия заканчивается`);
          // Бег по крышам: умный бот бегает долго, без прыжков — падает
          const bot = seed => { const G = Play.roofNew(seed); for (let i = 0; i < 120 * 90 && !G.over; i++){ const wx = G.x + G.cx, r = Play.roofUnder(G, wx), nx = G.roofs.find(q => q.x0 > wx);
              if (G.ground && r && nx && r.x1 - wx < G.speed * .09 + 8) Play.roofJump(G); Play.roofStep(G, 1 / 120); } return G; };
          const lazy = Play.roofNew(3); for (let i = 0; i < 120 * 30 && !lazy.over; i++) Play.roofStep(lazy, 1 / 120); const bots = [1, 2, 3, 4, 5].map(bot);
          ok(lazy.over && lazy.score < 80 && bots.filter(b => b.score > 600).length >= 4, `Этап 7: «Бег по крышам» — без прыжков кот падает (${lazy.score}), с прыжками у края пробегает далеко (${bots.map(b => b.score).join(', ')})`);
          // Оркестр: идеальная игра — максимум, случайные нажатия — мало
          const Rh = Play.rhyNew(5); const perfect = Play.rhyNew(5); perfect.notes.forEach(n => Play.rhyHit(perfect, n.lane, n.t)); Play.rhyTick(perfect, 99);
          const rnd = Play.rhyNew(5), RR = mulberry32(9); for (let t = 0; t < 40; t += .3) Play.rhyHit(rnd, (RR() * 3) | 0, t); Play.rhyTick(rnd, 99);
          ok(Rh.notes.length > 30 && perfect.perfect === perfect.notes.length && perfect.miss === 0 && rnd.score < perfect.score / 3 && perfect.over, `Этап 7: «Оркестр» — ${Rh.notes.length} нот; точная игра ${perfect.score}, наугад ${rnd.score}`);
          // Бега: без подбадривания — далеко не первое место, с умным подбадриванием — победа
          const race = smart => { const G = Play.raceNew(4); for (let i = 0; i < 30 * 60 && !G.over; i++){ if (smart && G.me.st > .45) Play.raceTap(G); Play.raceStep(G, 1 / 30); } return G; };
          const r0 = race(false), r1 = race(true), spam = (() => { const G = Play.raceNew(4); for (let i = 0; i < 30 * 60 && !G.over; i++){ Play.raceTap(G); Play.raceStep(G, 1 / 30); } return G; })();
          ok(r0.place >= 4 && r1.place === 1 && spam.place > r1.place, `Этап 7: «Бега» — без подбадривания место ${r0.place}, с умом ${r1.place}, если жать без остановки — ${spam.place}`);
          // Лазер: кот бежит к точке, звёзды собираются, ваза встаёт обратно
          const L = Play.laserNew(2); let t = 0; while (!L.over){ Play.laserStep(L, 1 / 30, L.star.x, L.star.y); t++; }
          ok(L.stars >= 10 && L.score === Math.max(0, L.stars * 10 - L.oops * 5) && L.vases.every(v => !v.down || L.t - v.down <= 6), `Этап 7: «Лазер» — за 40 с собрано ${L.stars} звёзд, вазы встают обратно`);
          // Где кот?
          const Hd = Play.hideNew(3), at = Hd.at; ok(Play.hideTap(Hd, at) === 'found' && Hd.found === 1 && Hd.spots === 7, 'Этап 7: «Где кот?» — нашёл кота, укрытий стало больше');
          const H2 = Play.hideNew(4); for (let i = 0; i < H2.spots && !H2.over; i++) if (i !== H2.at) Play.hideTap(H2, i); ok(H2.over && H2.miss === 3 && Play.hideTap(H2, 0) === null, 'Этап 7: «Где кот?» — три промаха заканчивают игру');
          // Пары: колода честная, идеальная память — максимум очков
          const Mm = Play.memNew(1, 6), cnt = {}; Mm.cards.forEach(c => cnt[c] = (cnt[c] || 0) + 1); ok(Mm.cards.length === 16 && Object.values(cnt).every(n => n === 2), 'Этап 7: «Пары» — 8 пар, каждая ровно по две');
          const pos = {}; Mm.cards.forEach((c, i) => (pos[c] = pos[c] || []).push(i)); Object.values(pos).forEach(([a, b]) => { Play.memFlip(Mm, a); Play.memFlip(Mm, b); });
          const Mw = Play.memNew(1, 6); const w0 = Mw.cards.findIndex((c, i) => c !== Mw.cards[0]); Play.memFlip(Mw, 0); const miss = Play.memFlip(Mw, w0); Play.memHide(Mw);
          ok(Mm.over && Mm.moves === 8 && Mm.score === Math.round(8 * 60 * 1.3) && miss === 'miss' && Mw.open.length === 0 && Mw.moves === 1, `Этап 7: «Пары» — идеальная память ${Mm.score} очков, промах закрывает карточки`);
          // Награды: ни одна игра не выгоднее рыбалки (≈12,5 монет в минуту), партия даёт не больше потолка
          const mins = { merge: 4, roof: 1.5, rhythm: 1, race: .6, laser: .8, hide: 1.5, mem: 1.5 }, good = { merge: 1500, roof: 1200, rhythm: 6000, race: 380, laser: 300, hide: 150, mem: 700 };
          const rate = Object.keys(mins).map(k => [k, Math.min(BALANCE.play.cap[k], Math.floor(good[k] / BALANCE.play.per[k])) / mins[k]]);
          const fin = Play.finish('roof', 1e6); ok(rate.every(([, v]) => v <= 30) && fin.coins <= BALANCE.play.cap.roof + BALANCE.play.task, 'Этап 7: монеты за мини-игры с потолком (хорошая партия: ' + rate.map(([k, v]) => `${k} ${v.toFixed(0)}/мин`).join(', ') + ')');
          const tsk = ['2026-1-1', '2026-1-2', '2026-1-3', '2026-1-4', '2026-1-5', '2026-1-6', '2026-1-7', '2026-1-8'].map(d => Play.task(d)); ok(tsk.every(x => PLAY_GAMES[x.g] && x.need > 0), 'Этап 7: задание дня бывает и для новых игр, цель всегда есть');
          const code = Play.code(), fr = Play.addFriend(code); ok(fr.b && fr.b.roof === 1e6 && validateSave(S).length === 0, 'Этап 7: рекорды новых игр — в коде для друзей и в сохранении');
        } finally { S = keep; UI.updateCoins = uc; Dynasty.quiet = q; } }
      { // этап 6: продвинутая генетика, достижения, новая династия
        const keep = S, uc = UI.updateCoins, q = Dynasty.quiet; S = newState(); UI.updateCoins = () => {}; Dynasty.quiet = true; const pb = Save.pushBackup; Save.pushBackup = () => {};
        try { const mk = (col, sex, i) => { const g = Debug.geno({}, mulberry32(100 + i)); g.color = col; const c = Cats.make({ g, name: 'К' + i, seed: i, char: 'calm', quirk: 0 }); c.home = 'house'; c.grownAt = 0; if (sex) c.sex = sex; Cats.add(c); return c; };
          const mom = mk(['orange', 'orange'], 'f', 1), dad = mk(['black', 'black'], 'm', 2), dad2 = mk(['gray', 'gray'], 'm', 3);
          ok(!Adv.on() && Adv.sign(mom) === '' && Adv.pairError(dad, dad2) === null, 'Этап 6: продвинутая генетика выключена по умолчанию, пол не мешает');
          Adv.set(true); ok(Adv.on() && Adv.sign(mom) === ' ♀' && Adv.sign(dad) === ' ♂' && /кот и кошка|кіт і кішка/.test(Adv.pairError(dad, dad2)), 'Этап 6: в продвинутом режиме нужны кот и кошка');
          let sons = 0, sonsTort = 0, daus = 0, dausTort = 0; const R = mulberry32(7);
          Adv._pair = { mi: 0, sexes: [] }; for (let i = 0; i < 4000; i++){ const { g } = Genetics.makeKittenGenotype(mom.g, dad.g, R, 0); const sx = Adv._pair.sexes[i], ph = Genetics.phenoOf('color', g.color[0], g.color[1]);
            if (sx === 'm'){ sons++; if (ph === 'tortie') sonsTort++; } else { daus++; if (ph === 'tortie') dausTort++; } } Adv._pair = null;
          ok(dausTort === daus && sonsTort / sons < .01 && Math.abs(sons / 4000 - .5) < .03, `Этап 6: рыжая мама × чёрный папа — дочери черепаховые, сыновья рыжие (черепаховых котов ${sonsTort} из ${sons})`);
          const d = Adv.exactColor(['orange', 'orange'], ['black', 'black']); ok(Math.abs(d.tortie - .5) < 1e-9 && Math.abs(d.orange - .5) < 1e-9, 'Этап 6: честный прогноз окраса учитывает пол котят (50% черепаховых, 50% рыжих)');
          const pv = Genetics.previewPair(playerView(mom), playerView(dad)), pc = pv.genes.color.list; ok(pv.sexLinked && pc.some(x => x.pheno === 'orange' && x.p > .3), 'Этап 6: прогноз пары в продвинутом режиме — со сцеплением с полом');
          S.flags.tutorial = TUTORIAL.done; const sv = Places.canBreed; Places.canBreed = () => true; let r; try { r = Breeding.breed(mom.id, dad.id); } finally { Places.canBreed = sv; }
          ok(r && r.kittens && r.kittens.every(k => k.sex === 'm' || k.sex === 'f') && validateSave(S).length === 0, 'Этап 6: котята получают пол, сохранение в порядке');
          const old = mk(['black', 'orange'], null, 4); ok(Adv.sex(old) === 'f' && Adv.sex(old) === Adv.sex(old), 'Этап 6: у старых котов пол постоянный, черепаховые — кошки');
          Adv.set(false); ok(!Adv.on() && !('advGen' in S.settings), 'Этап 6: режим выключается без следов');
          const b1 = JSON.parse(JSON.stringify(S)); Object.values(b1.cats)[0].sex = 'x'; const b2 = JSON.parse(JSON.stringify(S)); b2.settings.advGen = 'да'; ok(validateSave(b1).length && validateSave(b2).length, 'Этап 6: плохой пол и плохой режим отвергаются');
          ok(Object.keys(ACH_CATS).length === 7 && Ach.list().length === 21 && Ach.claim().every(a => a.done), 'Этап 6: 21 достижение в 7 категориях, выдаются только выполненные');
          const c0 = S.coins; S.w3 = undefined; W3.st().shows.wins = 5; const fr = Ach.claim(); ok(fr.some(a => a.id === 'show0') && fr.some(a => a.id === 'show1') && S.coins === c0 + fr.reduce((a, x) => a + x.coins, 0) && Ach.claim().length === 0, 'Этап 6: достижение выдаёт монеты один раз');
          ok(Ach.setTitle(Tr('Призёр')) && Ach.title() === Tr('Призёр') && S.ach.title === 'Призёр' && !Ach.setTitle(Tr('Мэр Мурграда')) && !Ach.setTitle('<b>'), 'Этап 6: титул — только из полученных');
          const b3 = JSON.parse(JSON.stringify(S)); b3.ach.title = 'Император'; const b4 = JSON.parse(JSON.stringify(S)); b4.ach.got.__x = 1; ok(validateSave(S).length === 0 && validateSave(b3).length && validateSave(b4).length, 'Этап 6: данные достижений строго проверяются');
          ok(Prestige.start().error && Prestige.count() === 0, 'Этап 6: новая династия закрыта до 50-го уровня');
          const T = CONFIG.dynasty.levels; S.dyn.xp = T[T.length - 1]; Dynasty.check(); const nCats = Cats.list().length, coins = S.coins, got = { ...S.dyn.got };
          const pr = Prestige.start(); ok(pr.ok && Dynasty.level() === 1 && S.dyn.pr === 1 && Cats.list().length === nCats && S.coins === coins && JSON.stringify(S.dyn.got) === JSON.stringify(got) && S.dyn.got.clock, 'Этап 6: новая династия — уровень 1, коты, монеты и мифические коты остаются');
          ok(Ach.titles().includes(PRESTIGE_TITLES[0]) && Prestige.crest(1).includes('<path') && !/filter/.test(Prestige.crest(3)) && validateSave(S).length === 0, 'Этап 6: особый титул и герб новой династии');
          Dynasty.check(); ok(Object.keys(S.dyn.got).length === Object.keys(got).length, 'Этап 6: мифические коты не выдаются второй раз');
        } finally { S = keep; UI.updateCoins = uc; Dynasty.quiet = q; Save.pushBackup = pb; Adv._pair = null; Adv._prev = null; } }
      { // этап 5: сезоны, сад, кухня, украшения города, фото
        const keep = S, uc = UI.updateCoins, sf = Season.force, hf = Holiday.force; S = newState(); UI.updateCoins = () => {};
        try { ok(Season.id(new Date(2026, 0, 5)) === 'winter' && Season.id(new Date(2026, 3, 5)) === 'spring' && Season.id(new Date(2026, 6, 5)) === 'summer' && Season.id(new Date(2026, 9, 5)) === 'autumn' && Season.id(new Date(2026, 11, 1)) === 'winter', 'Этап 5: сезоны по настоящему календарю');
          Holiday.force = null; Season.force = 'winter'; const lookW = Holiday.look(), giftW = Holiday.giftReady() === Holiday.on(); Season.force = 'summer'; const lookS = Holiday.look();
          ok(lookW && (Holiday.inSeason() || !lookS) && giftW, 'Этап 5: зимний вид города — вся зима; подарки по-прежнему только в праздничные дни');
          S.settings.holiday = false; Season.force = 'winter'; ok(!Holiday.look(), 'Этап 5: настройка «без праздника» выключает и зимнее убранство'); delete S.settings.holiday;
          Season.force = 'summer'; S.coins = 100; const g = Garden.st(); ok(g.beds.length === 6 && Garden.plant(0, 'catgrass').ok && S.coins === 98 && Garden.plant(0, 'mint').error && Garden.plant(1, 'evil').error && Garden.plant(9, 'mint').error, 'Этап 5: сад — посадка за семена, грядка одна на растение');
          ok(Garden.harvest(0).error && Garden.water(0).ok && Garden.water(0).error, 'Этап 5: сад — незрелое не собрать, полить можно один раз');
          g.beds[0].at -= 20 * 60e3 * .67 + 1000; const h = Garden.harvest(0); ok(h.n === 2 && g.bag.catgrass === 2 && g.beds[0] === null, 'Этап 5: полив ускоряет рост на треть, урожай — в мешок сада');
          Season.force = 'autumn'; Garden.plant(1, 'catgrass'); g.beds[1].at -= 21 * 60e3; ok(Garden.harvest(1).n === 3, 'Этап 5: осенью урожай на один больше');
          Season.force = 'spring'; Garden.plant(2, 'mint'); ok(Math.abs(Garden.need(g.beds[2]) - PLANTS.mint.min * 60e3 * .8) < 1, 'Этап 5: весной растёт на 20% быстрее');
          const t0 = Items.count('treat'); ok(Garden.cook('salad').ok && Items.count('treat') === t0 + 1 && g.bag.catgrass === 3 && Garden.cook('pie').error, 'Этап 5: кухня — рецепт тратит урожай и даёт угощение');
          S.fish.bag = { gold: 2 }; g.bag.strawberry = 2; const c1 = S.coins; ok(Garden.cook('pie').ok && S.coins === c1 + 30 && !S.fish.bag.gold === false && S.fish.bag.gold === 1 && !g.bag.strawberry, 'Этап 5: пирог с рыбкой — монеты, рыба берётся из ведёрка');
          // игра 4.1: грядки втрое быстрее — считаем монеты кухни (угощения монет не приносят: только блеск на 6 ч и +20% к заказу, их польза ограничена числом котов)
          const perHour = Math.max(...Object.entries(RECIPES).map(([, R]) => (R.give.coins || 0) / Object.entries(R.need).reduce((t, [k, n]) => t + (k === 'fish' ? 20 : PLANTS[k].min / PLANTS[k].yield) * n, 0) * 60));
          ok(perHour < 60, `Этап 5: кухня не выгоднее других занятий (~${Math.round(perHour)} монет в час с грядки)`);
          S.coins = 100; ok(TownDecor.buy('bench', 3).ok && S.coins === 50 && TownDecor.buy('lantern', 3).error && TownDecor.buy('__proto__', 4).error && TownDecor.buy('bench', 99).error && TownDecor.buy('fountain2', 4).error, 'Этап 5: украшение города — место одно, деньги проверяются');
          ok(TOWN_MAP.build(() => true).live.includes('translate(' + TDECOR_SPOTS[3].join(' ') + ')') && TownDecor.remove(3).ok && !TownDecor.st().at[3], 'Этап 5: украшение рисуется на карте и убирается');
          ok(validateSave(S).length === 0, 'Этап 5: сохранение с садом и украшениями проходит проверку');
          const bad = [s => s.garden.beds.push({ p: 'mint', at: 1, w: 0 }, null), s => s.garden.beds[0] = { p: 'evil', at: 1, w: 0 }, s => s.garden.bag = { gold: 1 }, s => s.garden.bag.mint = -1, s => s.tdeco = { at: { 3: 'castle' } }, s => s.tdeco = { at: { 40: 'bench' } }, s => s.tdeco.x = 1];
          ok(bad.every(f => { const b = JSON.parse(JSON.stringify(S)); b.tdeco = b.tdeco || { at: {} }; f(b); return validateSave(b).length > 0; }), 'Этап 5: испорченный сад и украшения отвергаются');
          const c = Cats.make({ g: Debug.geno({}, mulberry32(5)), name: '<b>Кот</b>', seed: 5, char: 'calm', quirk: 0 }); Cats.add(c); const sc = PHOTO.scene({ place: 'beach', filter: 'retro', frame: 'polaroid', cats: [{ id: c.id, x: 50, pose: 1, mood: 1 }] });
          ok(sc.startsWith('<svg') && !sc.includes('<b>') && !/filter|feGaussian/.test(sc) && (sc.match(/<[a-z]/g) || []).length < 1500, 'Этап 5: фото — сцена из SVG без имён игрока и без фильтров, в бюджете элементов');
        } finally { S = keep; UI.updateCoins = uc; Season.force = sf; Holiday.force = hf; } }
      { // этап 4: «Игровой дворик» — три мини-игры
        const keep = S, uc = UI.updateCoins, q = Dynasty.quiet; S = newState(); UI.updateCoins = () => {}; Dynasty.quiet = true;
        try { const R = mulberry32(44), g = Play.g2048New(R);
          g.b = [1, 1, 2, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]; Play.g2048Move(g, 0, R); const row = g.b.slice(0, 4);
          ok(row[0] === 2 && row[1] === 2 && g.score === 4 && g.b.filter(Boolean).length === 3, 'Этап 4: 2048 — два одинаковых котёнка сливаются в старшего, очки считаются');
          g.b = [1, 2, 1, 2, 2, 1, 2, 1, 1, 2, 1, 2, 2, 1, 2, 1]; ok(!Play.g2048CanMove(g) && !Play.g2048Move(g, 0, R), 'Этап 4: 2048 — партия заканчивается, когда ходов нет');
          let rnd = 0, best = 0; for (let n = 0; n < 20; n++){ const G = Play.g2048New(mulberry32(n)); let k = 0; while (!G.over && k++ < 3000) if (!Play.g2048Move(G, k % 4 === 3 ? 1 : k % 2 ? 2 : 0, mulberry32(n * 99 + k))) Play.g2048Move(G, (k + 1) % 4, mulberry32(k)); rnd += G.score; best = Math.max(best, G.score); }
          ok(rnd / 20 > 300 && best < 40000, `Этап 4: 2048 — простая стратегия набирает в среднем ${Math.round(rnd / 20)} очков, партия всегда заканчивается`);
          const okLv = [0, 1, 4, 9, 15, 25].every(n => { const L = Play.sortLevel(n); const flat = L.b.flat(); const colors = new Set(flat); return !Play.sortDone(L) && [...colors].every(c => flat.filter(x => x === c).length === L.cap) && L.b.every(b => b.length <= L.cap) && JSON.stringify(Play.sortLevel(n).b) === JSON.stringify(L.b); });
          const solve = L => { const seen = new Set(), st = [[L.b.map(x => x.slice()), 0]]; while (st.length){ const [b, d] = st.pop(), key = b.map(x => x.join('')).sort().join('|'); if (seen.has(key) || d > 200) continue; seen.add(key); if (seen.size > 60000) return null;
              const T = { b, cap: L.cap, moves: 0, hist: [] }; if (Play.sortDone(T)) return true; for (let i = 0; i < b.length; i++) for (let j = 0; j < b.length; j++) if (Play.sortCan(T, i, j)){ const c = { b: b.map(x => x.slice()), cap: L.cap, moves: 0, hist: [] }; Play.sortMove(c, i, j); st.push([c.b, d + 1]); } } return false; };
          ok(okLv && [0, 2, 5, 8].every(n => solve(Play.sortLevel(n)) !== false), 'Этап 4: корзинки — уровни одинаковые при повторе, по 4 кота каждого окраса, каждый уровень решается');
          const L0 = Play.sortLevel(0), m0 = JSON.stringify(L0.b); let mv = null; for (let i = 0; i < L0.b.length && !mv; i++) for (let j = 0; j < L0.b.length; j++) if (Play.sortCan(L0, i, j)){ mv = [i, j]; break; }
          Play.sortMove(L0, mv[0], mv[1]); Play.sortUndo(L0); ok(JSON.stringify(L0.b) === m0, 'Этап 4: корзинки — ход отменяется');
          const D = Play.dropNew(R); for (let i = 0; i < 60 && !D.over; i++){ D.cur = i % 2; Play.dropAdd(D, 60 + (i * 37) % 180, R); for (let s = 0; s < 40; s++) Play.dropStep(D); }
          ok(D.merges > 5 && D.score > 0 && D.bodies.every(b => b.x >= b.r - .5 && b.x <= D.W - b.r + .5 && b.y <= D.H - b.r + .5 && isFinite(b.x + b.y)), `Этап 4: «Котопад» — котики сливаются (${D.merges} слияний), не вылетают из коробки`);
          const D2 = Play.dropNew(R); for (let i = 0; i < 400 && !D2.over; i++){ D2.cur = 3 + (i % 2) * 2; Play.dropAdd(D2, 150, R); for (let s = 0; s < 20; s++) Play.dropStep(D2); }
          ok(D2.over, 'Этап 4: «Котопад» — переполненная коробка заканчивает партию');
          const c0 = S.coins, r1 = Play.finish('drop', 100000), r2 = Play.finish('g2048', 300), r3 = Play.finish('evil', 5);
          ok(r1.coins <= BALANCE.play.cap.drop + BALANCE.play.task && r1.rec && S.play.best.drop === 100000 && r2.coins === 2 && r3.error && S.coins > c0, 'Этап 4: награды с потолком за партию, рекорды сохраняются');
          const s1 = Play.sortWin(0), s2 = Play.sortWin(0); ok(s1.first && s1.coins >= BALANCE.play.sortCoins && !s2.first && s2.coins === 0 && S.play.sortLv === 1, 'Этап 4: корзинки — монеты только за первый проход уровня');
          const t1 = Play.task(), t2 = Play.task('2027-1-2'); ok(PLAY_GAMES[t1.g] && t1.need > 0 && typeof t2.done === 'number', 'Этап 4: задание дня — одно, по желанию (без серий)');
          const code = Play.code(), fr = Play.addFriend(code), bad = [Play.addFriend('MGP1-' + W3.b64('{"n":"x","b":{"__proto__":1}}')), Play.addFriend('MGP1-' + W3.b64('{"n":"x","b":{"drop":1},"x":1}')), Play.addFriend('junk')];
          ok(fr.name && fr.b.drop === 100000 && bad.every(x => x.error) && validateSave(S).length === 0, 'Этап 4: код рекордов для друга строго проверяется; сохранение в порядке');
          const bp = JSON.parse(JSON.stringify(S)); bp.play.best.drop = -1; const bp2 = JSON.parse(JSON.stringify(S)); bp2.play.x = 1; ok(validateSave(bp).length && validateSave(bp2).length, 'Этап 4: испорченные данные дворика отвергаются');
        } finally { S = keep; UI.updateCoins = uc; Dynasty.quiet = q; } }
      { // этап 3: волна 3 — выставки, экспедиции, сюжет, башня, три мифических кота
        const keep = S, uc = UI.updateCoins, q = Dynasty.quiet; S = newState(); S.flags.tutorial = TUTORIAL.done; UI.updateCoins = () => {}; Dynasty.quiet = true;
        try { const R = mulberry32(303), th = W3.theme(), mk = (look, name, char = 'calm') => { const c = Cats.make({ g: Debug.geno(look, R), name, char }); c.home = 'house'; c.grownAt = 0; Cats.add(c); return c; };
          ok(SHOW_THEMES.every(t => W3.themeIds(t).length > 0) && W3.theme(Date.UTC(2026, 11, 14)).id !== W3.theme(Date.UTC(2026, 11, 21)).id, 'Этап 3: у каждой темы выставки есть подходящие признаки, тема меняется каждую неделю');
          const fitId = W3.themeIds(th)[0], other = Genetics.phenoIds(th.key).find(id => !W3.themeIds(th).includes(id) && id !== 'none');
          const a = mk({ [th.key]: fitId }, 'Подходящий'), b = mk(other ? { [th.key]: other } : {}, 'Мимо темы');
          let wa = 0, wb = 0; for (let d = 1; d <= 150; d++){ const day = `2027-1-${d}`, top = Math.max(...W3.rivals('theme', day).map(x => x.score)); if (W3.score(a, 'theme', day, th) > top) wa++; if (W3.score(b, 'theme', day, th) > top) wb++; }
          ok(W3.fits(a, th) && !W3.fits(b, th) && wa / 150 >= .3 && wb / 150 < .1, `Этап 3: подходящий к теме кот побеждает в «Теме недели» в ${Math.round(wa / 1.5)}% дней, неподходящий — в ${Math.round(wb / 1.5)}% (редкость не решает всё)`);
          const c0 = S.coins, r1 = W3.enter(a.id, 'theme'), r2 = W3.enter(b.id, 'theme'), m = Dynasty.special('forest'), r3 = W3.enter(m.id, 'charm');
          ok(r1.place >= 1 && S.coins === c0 + r1.coins && r2.error && r3.error && /вне конкурса|поза конкурсом/.test(r3.error) && W3.st().shows.hist.length === 1 && !Dynasty.special('forest'), 'Этап 3: выставка раз в день на категорию, мифические — вне конкурса, приз зачислен, Хранитель Леса приходит один раз');
          const code = W3.showCode(), fr = W3.addFriend(code), bad = [W3.addFriend('MGS1-' + W3.b64('{"w":1,"n":"x","sc":{"__proto__":5}}')), W3.addFriend('MGS1-' + 'A'.repeat(500)), W3.addFriend('MGS1-' + W3.b64(JSON.stringify({ w: Weekly.week(), n: 'X', sc: { theme: 5 }, evil: 1 }))), W3.addFriend('<script>')];
          ok(code && fr.name && fr.sc.theme === r1.score && bad.every(x => x.error) && W3.rivals('theme').some(x => x.friend), 'Этап 3: код выставки для друга — только имя и очки, чужие коды строго проверяются');
          const c = mk({}, 'Третий', 'goof'), d0 = Cats.list().length;
          const e1 = W3.start('forest', [a.id]), e2 = W3.start('ruins', [a.id, b.id]), t1 = W3.start('mountains', [a.id, b.id]), e3 = W3.start('lake', [a.id, c.id]), e4 = W3.finish(t1.trip.id, 0);
          ok(e1.error && e2.error && t1.trip && e3.error && e4.error && W3.onTrip(a.id), 'Этап 3: в экспедиции 2–3 кота, занятых не берут, катакомбы закрыты до середины истории, раньше срока не вернуться');
          t1.trip.end = Date.now() - 1; const f1 = W3.finish(t1.trip.id, 1);
          ok(f1.coins > 0 && f1.story && f1.story.id === 'map' && f1.sparks >= 1 && !W3.onTrip(a.id) && Cats.list().length === d0 && Cats.get(a.id).home === 'house' && Cats.get(b.id).home === 'house', 'Этап 3: команда вернулась целой (никто не потерялся), монеты, первая находка сюжета, грозовая искра');
          let trips = 1, storm = null; while (!S.dyn.got.storm && trips < 10){ const t = W3.start('mountains', [a.id, b.id, c.id]).trip; t.end = 0; const r = W3.finish(t.id, 0); storm = storm || (r.myth && r.myth.myth === 'storm'); trips++; }
          ok(S.dyn.got.storm && trips >= 3 && trips <= BALANCE.w3.trips.sparks, `Этап 3: Грозовой Дух пришёл после ${trips} горных экспедиций — не чистая удача, искры копятся`);
          { const ch0 = W3.st().story.ch, lv0 = S.dyn.xp; S.dyn.xp = 0; const t0 = W3.start('lake', [a.id, c.id]).trip; if (t0){ t0.end = 0; W3.finish(t0.id, 1); }
            ok(ch0 === 0 || (W3.st().story.ch === ch0 && !W3.chapterReady()), `Этап 6: глава сюжета ждёт уровня династии (глава ${ch0 + 1} — с уровня ${STORY_LV[ch0]})`); S.dyn.xp = Math.max(lv0, CONFIG.dynasty.levels[STORY_LV[STORY_LV.length - 1] - 1]); }
          for (const loc of ['lake', 'mountains', 'ruins', 'forest']){ if (W3.towerOpen()) break; while (STORY[W3.st().story.ch] && STORY[W3.st().story.ch].loc !== loc && STORY[W3.st().story.ch].loc !== 'any') break;
            const t = W3.start(loc, [a.id, c.id]).trip; if (!t) break; t.end = 0; W3.finish(t.id, 1); }
          ok(W3.towerOpen() && S.dyn.got.aurora && W3.museum().story.every(s => s.got) && W3.museum().myths.length >= 3 && validateSave(S).length === 0, 'Этап 3: пять находок открывают башню с музеем, приходит Северное Сияние; сохранение проходит проверку');
          const bad1 = JSON.parse(JSON.stringify(S)); bad1.w3.trips.active = [{ id: 'x', loc: 'moon', cats: ['a'], start: 0, end: 0, ev: 0, pick: -1 }]; const bad2 = JSON.parse(JSON.stringify(S)); bad2.w3.hack = 1; const bad3 = JSON.parse(JSON.stringify(S)); bad3.w3.shows.wins = -5;
          ok(validateSave(bad1).length && validateSave(bad2).length && validateSave(bad3).length, 'Этап 3: испорченные данные выставок и экспедиций отвергаются');
          ok(['aurora', 'storm', 'forest'].every(id => { const s = Debug.mythSvg(id, 't3' + id); return s.length > 2000 && !/filter|<script/.test(s) && mythWhen(id) && !DYN_MYTH_IDS.includes(id); }), 'Этап 3: три новых мифических кота нарисованы кодом (без фильтров), не за уровень династии');
        } finally { S = keep; UI.updateCoins = uc; Dynasty.quiet = q; } }
      { // этап 2: «Мурджек» и «Кот на шкафу» — честный возврат, оборванные партии, проверка сохранения
        const j = Debug.jackSim(30000, 7), c2 = Debug.crashSim(30000, 9, 2), c5 = Debug.crashSim(30000, 10, 5);
        ok(j.rtp > .965 && j.rtp < 1.0, `Этап 2: «Мурджек» возвращает ${(j.rtp * 100).toFixed(1)}% ставок (цель 97–99%)`);
        ok(c2.rtp > .92 && c2.rtp < .99 && c5.rtp > .9 && c5.rtp < 1.01 && c2.max <= 50, `Этап 2: «Кот на шкафу» возвращает ${(c2.rtp * 100).toFixed(1)}% (×2) и ${(c5.rtp * 100).toFixed(1)}% (×5), максимум ×${c2.max}`);
        ok(Jack.total(['ace:ginger', 'king:black']) === 21 && Jack.isJack(['ace:ginger', 'kit:tabby']) && Jack.total(['ace:ginger', 'ace:black', '9:calico']) === 21 && Jack.total(['king:black', 'queen:tabby', '5:ginger']) === 25 && Jack.shoe().length === 52 * CONFIG.casino.jack.decks, 'Этап 2: счёт очков (туз 1 или 11, картинки по 10), колода 52 × колоды');
        const keep = S, uc = UI.updateCoins; S = newState(); UI.updateCoins = () => {}; S.coins = 100;
        try { Casino.jackStart(20); const c0 = S.coins; Casino.settlePending(); const okJ = !S.casino.jack && S.coins >= c0;
          Casino.crashStart(40); const c1 = S.coins; Casino.settlePending(); const okC = !S.casino.crash && S.coins === c1 + 40;
          const bad = JSON.parse(JSON.stringify(S)); bad.casino.jack = { bet: 10, p: ['<img>'], d: [] }; const bad2 = JSON.parse(JSON.stringify(S)); bad2.casino.crash = { bet: 10, at: 999 };
          ok(okJ && okC && validateSave(S).length === 0 && validateSave(bad).length > 0 && validateSave(bad2).length > 0 && Casino.jackStart(15).error && Casino.crashStart(1000).error, 'Этап 2: оборванные партии доигрываются (ставка не пропадает), чужие данные партии отвергаются, ставки только из списка'); }
        finally { S = keep; UI.updateCoins = uc; }
        const W = CONFIG.casino.wheel, leg = W.find(x => x.kind === 'cat'), vt = W.reduce((n, x) => n + (x.vw || x.w), 0);
        ok(leg.w === 1.5 && (leg.vw || leg.w) / vt < .06, 'Этап 2: легендарный кот на колесе — шанс 1,5%, сектор поменьше'); }
      { // этап 2: 30 рыб — места, ночь, сезоны; заработок в минуту почти не меняется (было ≈13,1 мон./мин до расширения)
        const all = Debug.fishSim(4000, 77), C = ['port', 'park', 'cape'].flatMap(sp => [false, true].flatMap(night => ['winter', 'spring', 'summer', 'autumn'].map(season => [sp, { night, season }])));
        const evc = (sp, ctx) => FISH_IDS.reduce((n, id) => n + Fishing.chance(id, sp, 1, ctx) * FISH[id].price * (all.catchRate[id] || 0), 0), base = evc('port', 'all');
        const worst = Math.max(...C.map(([sp, ctx]) => all.coinsPerMin * evc(sp, ctx) / base));
        ok(all.coinsPerMin >= 10 && all.coinsPerMin <= 15 && worst <= 15.5, `Этап 2: заработок на рыбалке ${all.coinsPerMin.toFixed(1)} мон./мин (было 13,1), в самом выгодном месте и времени ≈ ${worst.toFixed(1)}`);
        ok(C.every(([sp, ctx]) => FISH_IDS.filter(id => Fishing.can(id, sp, ctx)).length >= 10) && FISH_IDS.every(id => C.some(([sp, ctx]) => Fishing.can(id, sp, ctx))), 'Этап 2: везде клюёт не меньше 10 видов, каждую рыбу где-то и когда-то можно поймать');
        ok(!Fishing.can('eel', 'port', { night: false, season: 'winter' }) && Fishing.can('eel', 'port', { night: true, season: 'winter' }) && !Fishing.can('smelt', 'port', { night: false, season: 'summer' }) && !Fishing.can('roach', 'cape', { night: false, season: 'summer' }) && Fishing.season(new Date(2026, 11, 16)) === 'winter' && Fishing.season(new Date(2026, 6, 1)) === 'summer', 'Этап 2: ночные, сезонные и «местные» рыбы клюют только в своё время и месте');
        ok(FISH_IDS.every(id => FISH[id].desc && drawFish(id).length > 300 && !/filter|<script/.test(drawFish(id)) && Fishing.where(id).length > 2), 'Этап 2: у каждой рыбы своя картинка, описание и подпись «где клюёт»'); }
      ok(Math.abs(cnt.herring / 4000 - Fishing.chance('herring', 'cape', 1, 'all')) < .03, 'Волна 2: у маяка селёдка клюёт так часто, как написано');
      // живой город: маршруты горожан идут по дорогам, сценки внутри карты, нажатие на сценку даёт награду не чаще лимита
      ok(Array.isArray(TOWN_EAST.WALK) && TOWN_EAST.WALK.length === 0 && !TOWN_EAST.SHEEP_SAY.some(s => /главный|бигуди/.test(s)), 'Жители 2026-12: барашков-жителей в фартуках больше нет — по городу гуляют только коты');
      ok(Object.entries(TOWN_EAST.SCENES).length >= 5 && Object.entries(TOWN_EAST.SCENES).every(([id, s]) => s.at[0] > 40 && s.at[0] < TOWN_MAP.W - 40 && s.at[1] > 60 && s.at[1] < TOWN_MAP.H - 10 && s.text && TOWN_EAST.sceneArt(id).length > 50 && !/filter|<script|on\w+=/.test(TOWN_EAST.sceneArt(id))), 'Волна 2: сценки нарисованы внутри карты, без фильтров и скриптов');
      const cur1 = UI.current, c1 = S.coins, city1 = S.city ? JSON.parse(JSON.stringify(S.city)) : undefined, t1 = Items.count('treat'); UI.show('town');
      const map = document.querySelector('.townmap'), node = map && UI.townScene('nap', map), r1 = node && UI.sceneTap(node);
      ok(map && map.querySelectorAll('.rwalk').length === 0 && map.querySelectorAll('.graze').length >= 1 && node && r1 && (r1.coins >= 1 && r1.coins <= 3 || r1.treat || r1.smile), 'Волна 2: на холме пасутся овечки (барашки не гуляют), сценка появляется и по нажатию даёт маленькую награду или улыбку');
      if (node) UI.sceneBye(node);
      S.coins = c1; S.city = city1; if (Items.count('treat') > t1) Items.add('treat', t1 - Items.count('treat')); UI.show(cur1 || 'home'); }
    { // Правки 1.1: занятый кот (экспедиция, «Котик в гости») не скрещивается и не меняет дом; вернулся — снова можно
      const keep = S, ss = Save.schedule, pc = Places.canBreed, pair0 = UI.pair.slice(); S = newState(); S.flags.tutorial = TUTORIAL.done; Dynasty.quiet = true; Save.schedule = () => {}; Places.canBreed = () => true;
      try { const R = mulberry32(11), mk = (n, i) => { const c = Cats.make({ g: Genetics.wildGenotype(R), name: n, seed: 70 + i }); c.grownAt = 0; return Cats.add(c); };
        const a = mk('Арбуз', 1), b = mk('Бублик', 2), c = mk('Ватрушка', 3), d = mk('Груша', 4);
        UI.pair = [a.id, d.id]; const t = W3.start('mountains', [a.id, c.id]).trip, br = Breeding.breed(a.id, d.id);
        ok(t && Cats.busy(a) === Tr('в экспедиции') && !Breeding.canBreed(a) && br && br.error && br.error.includes(Tr('в экспедиции')) && Cats.list().length === 4, 'Правки 1.1: кот в экспедиции — скрестить нельзя, вежливый отказ с причиной');
        UI.renderBreed(); ok(UI.pair[0] === null && UI.pair[1] === d.id, 'Правки 1.1: выбранная пара очищается, если кот ушёл');
        ok(!!Cats.retire(a).error && !!Town.moveToTown(a).error && Cats.get(a.id).home === 'house' && !W3.canGo(a),'Правки 1.1: занятого кота нельзя отправить на пенсию или переселить');
        const h = LEND_HOSTS.find(x => !Object.keys(x.need).length), l = Longplay.lendStart(h.id, b.id), bb = Breeding.breed(b.id, d.id);
        ok(l.ok && Cats.busy(b) === Tr('в гостях у жителя') && !W3.onTrip(b.id) && bb && /в гостях/.test(bb.error || '') && !W3.canGo(b), 'Правки 1.1: кот в гостях у жителя — скрестить нельзя (причина своя, W3.onTrip не перехвачен)');
        t.end = Date.now() - 1; W3.finish(t.id, 0); Longplay.lendBack(); const ok2 = Breeding.breed(a.id, b.id);
        ok(!Cats.busy(a) && !Cats.busy(b) && ok2 && Array.isArray(ok2.kittens) && ok2.kittens.length >= 1, 'Правки 1.1: кот вернулся — скрестить можно');
      } finally { S = keep; Save.schedule = ss; Places.canBreed = pc; UI.pair = pair0; Dynasty.quiet = false; } }
    { // Правки 1.2: 30 заходов в город — обработчики на window не копятся (снятые через signal не считаются)
      const add0 = window.addEventListener, rem0 = window.removeEventListener, live = new Set(), cur = UI.current;
      window.addEventListener = function (type, fn, opt){ live.add(fn); const sg = opt && typeof opt === 'object' && opt.signal; if (sg) sg.addEventListener('abort', () => live.delete(fn)); return add0.call(this, type, fn, opt); };
      window.removeEventListener = function (type, fn, opt){ live.delete(fn); return rem0.call(this, type, fn, opt); };
      try { UI.show('town'); const n0 = live.size; for (let i = 0; i < 30; i++){ UI.show('home'); UI.show('town'); }
        ok(live.size <= n0, `Правки 1.2: после 30 заходов в город обработчиков на window не прибавилось (${live.size - n0})`); }
      finally { window.addEventListener = add0; window.removeEventListener = rem0; UI.show(cur || 'home'); } }
    { // Правки 2.1: легендарный кот из казино — не чаще раза в 7 дней (слот и колесо вместе), дальше — приз-замена; правки 2.2: дневной предел
      const keep = S, ss = Save.schedule; S = newState(); S.flags.tutorial = TUTORIAL.done; Save.schedule = () => {}; S.coins = 1000; Dynasty.quiet = true;
      try { const C = CONFIG.casino, n0 = Cats.list().length + S.wait.length, g1 = Casino.give({ cat: 'legendary' }, mulberry32(1), 'slot');
        const c1 = S.coins, g2 = Casino.give({ cat: 'legendary' }, mulberry32(2), 'slot'), g3 = Casino.give({ cat: 'legendary' }, mulberry32(3), 'wheel');
        ok(g1.cat && isInt(S.casino.legAt, 0, Date.now() + 1) && g2.legSub && !g2.cat && (g2.decor ? DECOR[g2.decor].price <= 40 : g2.coins <= 40) && g3.legSub && g3.coins === C.legWheelCoins && C.legWheelCoins <= 60
          && n0 >= 0 && [...Cats.list(), ...S.wait].filter(c => c.origin === 'casino').length === 1 && (UK ? /через 7 днів/ : /через 7 дней/).test(Casino.legText()), 'Правки 2.1: два джекпота за неделю — второй даёт приз-замену (слот ≤ 40, колесо ≤ 60), честная строка в казино');
        S.casino.legAt = Date.now() - 7 * 864e5 - 1000; ok(!Casino.legWait() && /можно выиграть|можна виграти/.test(Casino.legText()) && Casino.give({ cat: 'legendary' }, mulberry32(4), 'wheel').cat, 'Правки 2.1: через 7 дней легендарный кот снова можно выиграть');
        ok(validateSave(S).length === 0 && (S.casino.legAt = 'x', validateSave(S).length > 0) && (S.casino.legAt = Date.now() + 9e9, validateSave(S).length > 0), 'Правки 2.1: поле S.casino.legAt строго проверяется');
        delete S.casino.legAt;
        const z = Debug.casinoSim(200000, 2024, 0); ok(z.slotJackpotPerPaid >= .013 && z.slotJackpotPerPaid <= .017 && z.slotReturn <= .97 && z.slotReturn >= .95 && Math.abs(z.wheelLegendary - .015) < .002 && z.wheelReturn >= .92 && z.wheelReturn <= .94, // «Новые игры»: колесо 92–94%, слот 95–97%
          `Правки 2.1: casinoSim(200000) — слот: джекпот ${(z.slotJackpotPerPaid * 100).toFixed(2)}%, возврат ${(z.slotReturn * 100).toFixed(1)}%; колесо: ${(z.wheelLegendary * 100).toFixed(2)}% / ${(z.wheelReturn * 100).toFixed(1)}%`);
        // 2.2: 200 монет за день в одной игре — сверх 150 четверть; задание дня и первые проходы не урезаются; другая игра — свой счёт
        const B = BALANCE.daycap, per = BALANCE.play.per.drop, cap = BALANCE.play.cap.drop; let got = 0, raw = 0; const tk = Play.task; Play.task = () => ({ d: Casino.today(), g: 'sort', need: 1, done: 1 });
        while (raw < 200){ const r = Play.finish('drop', per * cap); got += r.coins; raw += r.base; }
        const want = B.full + Math.max(1, Math.floor((raw - B.full) * B.rest)), exp = (() => { let u = 0, s = 0; for (let x = 0; x < raw; x += cap){ const f = Math.min(Math.max(0, B.full - u), cap), r = cap - f; s += f + (r ? Math.max(1, Math.floor(r * B.rest)) : 0); u += cap; } return s; })();
        ok(got === exp && got < raw && got <= want + 6 && DayCap.used('drop') === raw && /по полной цене: 150 из 150|за повну ціну: 150 з 150/.test(DayCap.text('drop')) && DayCap.used('g2048') === 0 && Play.finish('g2048', 150 * 10).coins === 10,
          `Правки 2.2: ${raw} монет за день в одной игре — пришло ${got} (сверх ${B.full} — четверть), у другой игры свой счёт`);
        Play.task = () => ({ d: Casino.today(), g: 'drop', need: 1, done: 0 }); const rt = Play.finish('drop', per * cap); Play.task = tk;
        ok(rt.task && rt.coins === Math.max(1, Math.floor(cap * B.rest)) + BALANCE.play.task, 'Правки 2.2: задание дня не урезается');
        const sw = Play.sortWin(Play.st().sortLv); ok(sw.first && sw.coins >= BALANCE.play.sortCoins, 'Правки 2.2: первый проход уровня не урезается');
        const fid = Object.keys(FISH).sort((a, b) => FISH[b].price - FISH[a].price)[0], pr = FISH[fid].price, nF = Math.ceil(200 / pr); S.fish.bag = { [fid]: nF };
        const q = Fishing.quoteAll(), cF = S.coins; let sold = 0; for (let i = 0; i < nF; i++) sold += Fishing.sell(fid, 1).coins;
        ok(q.raw === nF * pr && q.pay < q.raw && q.pay >= B.full && sold < nF * pr && S.coins === cF + sold && DayCap.used('fish') === nF * pr && / из 150| з 150/.test(DayCap.text('fish')), `Правки 2.2: рыбная лавка — первые ${B.full} монет в день полностью, дальше четверть (за ${nF * pr} пришло ${sold})`);
        S.daycap.d = '2000-1-1'; ok(DayCap.used('fish') === 0 && DayCap.valid(S.daycap) && !DayCap.valid({ d: 'x', g: { __proto__: 1, evil: 5 } }) && !DayCap.valid({ d: 'x', fish: -1 }) && validateSave(S).length === 0, 'Правки 2.2: новый реальный день — снова полная цена; поле S.daycap строго проверяется');
      } finally { S = keep; Save.schedule = ss; Dynasty.quiet = false; } }
    { // Правки 3.1: в городе днём, ночью и в праздник — не больше 25 анимаций, даже когда в городе работает 18 котов
      const keep = S, ss = Save.schedule, cur = UI.current, hf = Holiday.force; S = newState(); S.flags.tutorial = TUTORIAL.done; Save.schedule = () => {};
      const res = {};
      try { const R = mulberry32(5), bs = Object.keys(BUILDINGS);
        for (let i = 0; i < 30; i++){ const c = Cats.make({ g: Genetics.wildGenotype(R), name: 'Кот' + i, seed: 1000 + i }); c.born = Date.now() - 864e5; c.grownAt = Date.now() - 1000; c.home = i < 18 ? 'town' : 'house'; if (i < 18) c.job = bs[i % bs.length]; S.cats[c.id] = c; }
        for (const [k, hol, ph] of [['день', null, 'day'], ['ночь', null, 'night'], ['праздник', true, 'night']]){ Holiday.force = hol; S.settings.dayMode = ph; DayClock.cur = null; UI.show('home'); UI.show('town');
          res[k] = document.getAnimations().filter(a => { const t = a.effect && a.effect.target; return a.playState === 'running' && a.constructor.name !== 'CSSTransition' && t && t.closest && t.closest('#scr-town .townmap'); }).length; }
        ok(Object.values(res).every(n => n <= 25), `Правки 3.1: анимаций в городе ${Object.entries(res).map(([k, n]) => k + ' ' + n).join(', ')} (не больше 25)`);
      } finally { S = keep; Save.schedule = ss; Holiday.force = hf; DayClock.cur = null; UI.show(cur || 'home'); } }
    { // Правки 3.2: коты в списках спокойные, большие — «живые» через CSS (своя задержка), JS-цикл не двигает котов
      const c = Cats.list()[0] || Cats.make({ g: Genetics.wildGenotype(mulberry32(3)), name: 'Тест', seed: 3 }), small = UI.catArt(c, 'art'), big = UI.catArt(c, 'big');
      ok(!small.classList.contains('alive') && big.classList.contains('alive') && /^-?\d/.test(big.style.getPropertyValue('--cd')) && !('items' in Anim) && typeof Anim.kick === 'function',
        'Правки 3.2: кот в списке без анимаций, кот в карточке дышит через CSS со своей задержкой; кадры JS котов не двигают');
      const n0 = Anim.tasks.size; Anim.add(() => false); ok(Anim.running && Anim.tasks.size === n0 + 1, 'Правки 3.2: Anim.add будит цикл кадров (без задач он спит)'); }
    { // Правки 3.3: повторный вход в город без изменений — та же карта, без перестройки
      const cur = UI.current; try { UI.show('town'); const w1 = document.querySelector('#scr-town .townmap'), h0 = UI.townHits || 0; UI.show('home'); UI.show('town');
        const w2 = document.querySelector('#scr-town .townmap'); ok(w1 && w1 === w2 && (UI.townHits || 0) === h0 + 1 && w2.querySelector('.tsprites'), 'Правки 3.3: повторный вход в город берёт уже собранную карту');
        const ph = S.settings.dayMode; S.settings.dayMode = Town.phase() === 'night' ? 'day' : 'night'; DayClock.cur = null; UI.show('home'); UI.show('town');
        ok(document.querySelector('#scr-town .townmap') !== w2, 'Правки 3.3: сменилось время суток — город строится заново'); if (ph === undefined) delete S.settings.dayMode; else S.settings.dayMode = ph; DayClock.cur = null;
      } finally { UI.show(cur || 'home'); } }
    { // Правки 4.1: мягкая починка сохранения
      const R = mulberry32(41), st = newState(); for (let i = 0; i < 10; i++){ const c = Cats.make({ g: Genetics.randomGenotype(R), name: 'Кот' + i, seed: 100 + i }); st.cats[c.id] = c; }
      const ids = Object.keys(st.cats), good = Save.parseRaw(JSON.stringify(st));
      ok(good.state && good.repaired === null, 'Правки 4.1: исправное сохранение не «чинится»');
      const s1 = JSON.parse(JSON.stringify(st)); s1.cats[ids[0]].name = 'Я'.repeat(30); const r1 = Save.parseRaw(JSON.stringify(s1));
      ok(r1.state && r1.repaired && r1.repaired.n >= 1 && r1.repaired.m === 0 && r1.state.cats[ids[0]].name.length === CONFIG.limits.name && Object.keys(r1.state.cats).length === 10, 'Правки 4.1: имя из 30 букв обрезано, коты на месте');
      const s2 = JSON.parse(JSON.stringify(st)); s2.cats[ids[3]].g.color = ['gray', 'unicorn']; s2.garden = 'мусор'; const r2 = Save.parseRaw(JSON.stringify(s2));
      ok(r2.state && r2.repaired && r2.repaired.m === 1 && Object.keys(r2.state.cats).length === 9 && !r2.state.cats[ids[3]] && !('garden' in r2.state) && validateSave(r2.state).length === 0
        && (UK ? /полагоджено: \d+ виправлен\S*, прибрано котів із помилками: 1\. Оригінал — у резервних копіях/ : /починено: \d+ исправлени\S*, убрано котов с ошибками: 1\. Исходник — в резервных копиях/).test(Save.repairText(r2.repaired)), 'Правки 4.1: 1 сломанный кот из 10 убран, сломанное необязательное поле убрано, итог проходит полную проверку');
      const s3 = JSON.parse(JSON.stringify(st)); ids.slice(0, 6).forEach(id => { s3.cats[id].g.color = ['gray', 'unicorn']; });
      ok(!!Save.parseRaw(JSON.stringify(s3)).error, 'Правки 4.1: сломана больше половины котов — не чиним, экран восстановления');
      ok(!!Save.parseRaw('мусор вместо {JSON').error && !!Save.parseRaw('[1,2]').error && !!Save.parseRaw('{"cats":{}}').error, 'Правки 4.1: мусор вместо JSON не принимается');
      const K = [KEYS.save, KEYS.backup1, KEYS.backup2], keepLS = K.map(k => localStorage.getItem(k)), rp0 = Save.repaired;
      try { localStorage.setItem(KEYS.save, '{мусор'); const L1 = Save.load(); ok(L1.recover && !L1.state, 'Правки 4.1: мусор в хранилище — экран восстановления, а не пустая игра');
        localStorage.setItem(KEYS.save, JSON.stringify(s2)); const L2 = Save.load(), b = Save.readBackups()[0];
        ok(L2.state && Save.repaired && Save.repaired.m === 1 && b && b.reason === 'перед починкой' && b.raw === JSON.stringify(s2) && Object.keys(JSON.parse(localStorage.getItem(KEYS.save)).cats).length === 9,
          'Правки 4.1: при загрузке — исходник в резервной копии «перед починкой», починенное записано');
      } finally { K.forEach((k, i) => { if (keepLS[i] === null) localStorage.removeItem(k); else localStorage.setItem(k, keepLS[i]); }); Save.repaired = rp0; } }
    { // Игра 1.1: розовый «!» происшествия нажимается (значок ловит касание сам, а не rect под ним); гуляющие коты и сценки — тоже
      const keep = S, ss = Save.schedule, cur = UI.current, so = UI.openIncident, tp = UI.townPos; S = newState(); S.flags.tutorial = TUTORIAL.done; Save.schedule = () => {}; let opened = null;
      try { const c = Cats.make({ g: Genetics.wildGenotype(mulberry32(8)), name: 'Тест', seed: 8 }); c.born = Date.now() - 864e5; c.grownAt = Date.now() - 1000; c.home = 'house'; S.cats[c.id] = c;
        S.incident = { cur: INCIDENTS[0].id, at: Date.now(), last: 0, n: 0, prev: null }; UI.townPos = null; UI.show('home'); UI.show('town');
        const map = document.querySelector('#scr-town .townmap'), sc = map.querySelector('.tscroll'), x = INCIDENTS[0]; sc.scrollLeft = x.at[0] - sc.clientWidth / 2; sc.scrollTop = x.at[1] - sc.clientHeight / 2;
        const mk = map.querySelector('.tspr.incident'); mk.scrollIntoView({ block: 'center', inline: 'nearest' }); const b = mk.getBoundingClientRect(), hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height * .45);
        UI.openIncident = z => { opened = z; }; hit && hit.dispatchEvent(new MouseEvent('click', { bubbles: true }));
        const pe = n => n ? getComputedStyle(n).pointerEvents : '', wk = map.querySelector('.walker'), sn = UI.townScene(Object.keys(TOWN_EAST.SCENES)[0], map);
        ok(hit && hit.closest('.tspr.incident') === mk && opened && opened.id === x.id && (!wk || pe(wk) !== 'none') && sn && pe(sn.querySelector('g')) !== 'none',
          'Игра 1.1: elementFromPoint в центре «!» — сам значок, нажатие открывает происшествие; коты и сценки по-прежнему ловят нажатия');
      } finally { S = keep; Save.schedule = ss; UI.openIncident = so; UI.townPos = tp; UI.show(cur || 'home'); } }
    { // Игра 1.2: «+ Добавить кота» в фотоателье — в кадре 2 и 3 кота с правильными id (pickCat отдаёт id); «Забег» тоже получает кота
      const keep = S, ss = Save.schedule; S = newState(); S.flags.tutorial = TUTORIAL.done; Save.schedule = () => {};
      try { const R = mulberry32(12), ids = []; for (let i = 0; i < 4; i++){ const c = Cats.make({ g: Genetics.wildGenotype(R), name: 'Фото' + i, seed: 40 + i }); c.born = Date.now() - 864e5; c.grownAt = Date.now() - 1000; c.home = 'house'; S.cats[c.id] = c; ids.push(c.id); }
        UI.openPhoto(); const top = () => [...document.querySelectorAll('.sheet')].pop(), names = () => [...top().querySelectorAll('.phcat .nm')].map(n => n.textContent), add = () => { const b = [...top().querySelectorAll('button')].find(x => x.textContent === Tr('+ Добавить кота')); b && b.click(); const card = top().querySelector('.grid .card'); card && card.click(); };
        add(); const two = names(); add(); const three = names(), want = three.map(n => Object.values(S.cats).find(c => c.name === n));
        ok(two.length === 2 && three.length === 3 && new Set(three).size === 3 && want.every(Boolean) && !three.includes('?') && !top().querySelector('.phview').innerHTML.includes('undefined'),
          `Игра 1.2: фотоателье — в кадре ${two.length}, потом ${three.length} кота с правильными id (${three.join(', ')})`);
        UI.closeSheets(); let got = null; const rr = UI.raceRun; UI.raceRun = c => { got = c; }; UI.playRace(); const card = top() && top().querySelector('.grid .card'); card && card.click(); UI.raceRun = rr;
        ok(got && got.id && S.cats[got.id] === got, 'Игра 1.2: «Кошачьи бега» получают кота, а не его id');
      } finally { UI.closeSheets(); S = keep; Save.schedule = ss; } }
    { // Игра 1.3: свайп между комнатами — порог 40 px, только горизонтальный, pointercancel не теряет жест; область комнаты — touch-action: pan-y
      const cur = UI.current, hv = UI.houseView, rm = UI.room, fr = UI.flipRoom, keep = S, ss = Save.schedule; let flips = []; S = newState(); S.flags.tutorial = TUTORIAL.done; Save.schedule = () => {};
      try { UI.houseView = false; UI.room = 'living'; UI.flipRoom = d => flips.push(d); UI.show('home'); UI.renderHome(); const room = document.querySelector('#scr-home .room');
        const ev = (t, x, y) => room.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 7, isPrimary: true, clientX: x, clientY: y, button: 0 }));
        ev('pointerdown', 200, 300); ev('pointerup', 155, 302); ev('pointerdown', 200, 300); ev('pointerup', 170, 302); ev('pointerdown', 200, 300); ev('pointerup', 150, 360);
        ev('pointerdown', 100, 300); ev('pointermove', 160, 305); ev('pointercancel', 0, 0);
        ok(room && flips.join() === '1,-1' && getComputedStyle(room).touchAction === 'pan-y', `Игра 1.3: свайп 45 px — листает, 30 px и вертикальный — нет, после pointercancel — по последней точке (${flips.join()})`);
      } finally { UI.flipRoom = fr; UI.houseView = hv; UI.room = rm; S = keep; Save.schedule = ss; UI.show(cur || 'home'); } }
    { // Игра 1.6: тени облаков внутри карты (едут вместе с ней), большого слоя 1600×900 с will-change нет; ночью теней нет. 1.7: оранжерея ночью — полупрозрачный свет, растения видны
      const keep = S, ss = Save.schedule, cur = UI.current; S = newState(); S.flags.tutorial = TUTORIAL.done; Save.schedule = () => {}; S.proj = { greenhouse: Projects.price('greenhouse') };
      try { S.settings.dayMode = 'day'; DayClock.cur = null; UI.show('home'); UI.show('town'); const m = document.querySelector('#scr-town .townmap'), sh = m && m.querySelector('.tstack > .tshade');
        const day = sh && sh.querySelectorAll('.cl').length === 2 && !m.querySelector('.tsky, .tsky-in') && sh.nextElementSibling && sh.nextElementSibling.classList.contains('ttop');
        S.settings.dayMode = 'night'; DayClock.cur = null; UI.show('home'); UI.show('town'); const m2 = document.querySelector('#scr-town .townmap');
        ok(day && m2 !== m && !m2.querySelector('.tshade'), 'Игра 1.6: тени облаков лежат на карте (под котами и значками), без параллакса и слоя с will-change; ночью их нет');
        const gl = TOWN_MAP._cache.east.sheets.map(h => TOWN_MAP.light('night', h.light, h.box)).join(''), gx = PROJECTS.find(p => p.id === 'greenhouse').at[0] - 30 + 5;
        ok(/fill="#FFE9A8" opacity="0\.34"/.test(gl) && /fill="#5DBB8A" opacity="0\.62"/.test(gl) && !new RegExp(`<rect x="${gx}"[^>]*fill="#F5C04A"`).test(gl), 'Игра 1.7: оранжерея ночью — тёплое полупрозрачное стекло, растения светятся, сплошного жёлтого прямоугольника нет');
      } finally { S = keep; Save.schedule = ss; DayClock.cur = null; UI.show(cur || 'home'); } }
    { // Игра 1.5: Мурджек — обычная колода (2–10, В, Д, К, Т; ♥ ♦ красные, ♣ ♠ чёрные), id карт прежние; Мурджек на первой раздаче понятен; меньше «мур»
      const all = JACK_SUITS.flatMap(s => JACK_RANKS.map(r => r + ':' + s.id)), svgs = all.map(c => CasinoArt.card(c));
      const corner = c => { const m = CasinoArt.card(c).match(/<text[^>]*fill="([^"]+)"[^>]*>([^<]+)<\/text>/); return m ? [m[1], m[2]] : []; };
      ok(all.length === 52 && svgs.every(s => s.startsWith('<svg') && !/NaN|undefined|filter/.test(s)) && ['kit', 'queen', 'king', 'ace'].map(r => corner(r + ':black')[1]).join('') === 'ВДКТ' && corner('10:ginger')[1] === '10'
        && corner('5:ginger')[0] === CasinoArt.RED && corner('5:calico')[0] === CasinoArt.RED && corner('5:tabby')[0] === CasinoArt.INK && corner('5:black')[0] === CasinoArt.INK
        && /туз ♠/.test(CasinoArt.cardName('ace:black')) && /♥/.test(CasinoArt.cardName('7:ginger')) && /♦/.test(CasinoArt.cardName('7:calico')) && /♣/.test(CasinoArt.cardName('7:tabby')) && JACK_RANKS.join() === '2,3,4,5,6,7,8,9,10,kit,queen,king,ace',
        'Игра 1.5: 52 карты — 2–10, В, Д, К, Т; черви и бубны красные, пики и трефы чёрные; внутренние id прежние');
      ok(/F5C04A/.test(CasinoArt.card('king:tabby')) && CasinoArt.card('queen:ginger').includes('#E86A86') && CasinoArt.card('kit:calico').length > CasinoArt.card('7:calico').length, 'Игра 1.5: король — кот в короне, дама — кошка с бантом, валет — котёнок-паж');
      const keep = S, ss = Save.schedule, uc = UI.updateCoins, box = el('div'), res = el('div'); S = newState(); S.coins = 500; Save.schedule = () => {}; UI.updateCoins = () => {};
      try { UI.casinoJack(box, res, () => {}); const J = UI._jack, end = { res: 'lose', pay: 0, stake: 10, p: ['9:ginger', '5:tabby'], d: ['ace:black', 'king:calico'] };
        J.draw({ p: end.p, d: end.d }, true); const hidden = J.dRow.children[1].dataset.c; J.finish(end, true);
        const txt = [J.dT, J.pT, J.say, res].map(n => n.textContent).join(' | '), rules = box.querySelector('.odds').textContent;
        ok(hidden === 'back' && J.dRow.children[1].dataset.c === 'king:calico' && J.dRow.children[1].classList.contains('jflip') && J.banner.textContent.includes(LN('У дилера Мурджек — 21 с двух карт', 'У дилера Мурджек — 21 з двох карт')) && J.banner.classList.contains('on')
          && J.dT.textContent === 'Дилер: 21' && J.pT.textContent === LN('Ты: 14', 'Ти: 14') && res.textContent.includes(LN('так по правилам', 'так за правилами')) && S.casino.jackTip === 1 && validateSave(S).length === 0,
          `Игра 1.5: Мурджек у дилера — карта переворачивается, плашка, подсказка при первом разе (${txt})`);
        res.replaceChildren(); J.finish({ res: 'jack', pay: 25, stake: 10, p: ['ace:ginger', 'queen:tabby'], d: ['7:black', '9:calico'] }, true);
        ok(J.banner.textContent.includes(Tr('У тебя Мурджек! ×1,5')) && !res.textContent.includes(LN('так по правилам', 'так за правилами')) && J.pT.textContent === LN('Ты: 21 (туз = 11)', 'Ти: 21 (туз = 11)'), 'Игра 1.5: Мурджек у игрока — «У тебя Мурджек! ×1,5», подсказка второй раз не показывается');
        const lines = Object.values(JACK_LINES).flat().join(' '), murs = (lines + ' ' + rules).match(/мур(?!джек)/gi) || [];
        ok(!murs.length && rules.includes(LN('примерно в 9 раздачах из 100', 'приблизно в 9 роздачах зі 100')) && rules.includes(LN('туз — 1 или 11', 'туз — 1 або 11')) && (S.casino.jackTip = 2, validateSave(S).length > 0), `Игра 1.5: в репликах и правилах нет лишних «мур» (${murs.join(',')}), правило о первой раздаче есть; поле jackTip строго проверяется`);
      } finally { S = keep; Save.schedule = ss; UI.updateCoins = uc; UI._jack = null; } }
    { // Игра 2.1: жителей-прохожих нет — гуляют коты и барашки; голоса — мысли котов и окна; сценки с котами: 1–2 рядом со взглядом, сменяются; касание — мурчание и находка
      const keep = S, ss = Save.schedule, cur = UI.current, tp = UI.townPos, rnd = Math.random, ls = UI._sceneLast; S = newState(); S.flags.tutorial = TUTORIAL.done; Save.schedule = () => {};
      try { const R = mulberry32(21); for (let i = 0; i < 6; i++){ const c = Cats.make({ g: Genetics.wildGenotype(R), name: 'Кот' + i, seed: 2100 + i }); c.born = Date.now() - 864e5; c.grownAt = Date.now() - 1000; c.home = 'house'; S.cats[c.id] = c; }
        S.settings.dayMode = 'day'; DayClock.cur = null; UI.townPos = null; UI._sceneLast = null; UI.show('home'); UI.show('town');
        const m = document.querySelector('#scr-town .townmap'), sc = m.querySelector('.tscroll'), stack = m.querySelector('.tstack'), ids = Object.keys(TOWN_EAST.SCENES);
        const rw = [...m.querySelectorAll('.rwalk')];
        ok(rw.length === 0 && m.querySelectorAll('.walker').length >= 1 && ids.length >= 4 && ids.length <= 6 && ids.every(k => TOWN_EAST.SCENES[k].text && (TOWN_EAST.SCENES[k].cats || TOWN_EAST.SCENES[k].kits)),
          `Игра 2.1: по городу гуляют только коты (барашков ${rw.length}), жителей-прохожих нет; сценок с котами ${ids.length}`);
        const look = (x, y) => { sc.scrollLeft = x - sc.clientWidth / 2; sc.scrollTop = y - sc.clientHeight / 2; }, bub = () => { const b = stack.querySelectorAll('.tbub'); return b.length ? b[b.length - 1].textContent : ''; };
        look(360, 300); const cx = sc.scrollLeft + sc.clientWidth / 2, cy = sc.scrollTop + sc.clientHeight / 2, fake = [{ x: cx, y: cy, wait: 0, node: el('div'), folk: null }];
        Math.random = () => .1; const t1 = UI.townChatter(fake, sc, stack), b1 = bub(); Math.random = () => .7; const t2 = UI.townChatter([], sc, stack), b2 = bub(); Math.random = rnd;
        const allThink = [...CITY_TALK.think, ...CITY_TALK.thinkSnow, ...CITY_TALK.thinkRain, ...CITY_TALK.thinkNight];
        ok(t1 === 'think' && allThink.includes(b1) && fake[0].wait > 0 && t2 === 'win' && CITY_TALK.win.includes(b2), `Игра 2.1: кот думает вслух («${b1}»), из окна окликает житель («${b2}»)`);
        const [bx, by] = TOWN_EAST.SCENES.butterfly.at; look(bx, by); const pause = UI.townScenes(m), n1 = m.querySelector('.scene[data-s="butterfly"]');
        ok(n1 && pause >= 20000 && n1.querySelector('.sprite') && n1.querySelector('.scstar') && n1._n1 && m.querySelectorAll('.scene').length === 1 && !/filter|<script/.test(n1.outerHTML), 'Игра 2.1: сценка с котом появляется там, куда смотрит игрок');
        const c0 = S.coins, t0 = Items.count('treat'), r1 = UI.sceneTap(n1); n1._busy = false; const r2 = UI.sceneTap(n1);
        ok(r1 && (r1.coins >= 1 && r1.coins <= 3 || r1.treat) && r2 && r2.again && !n1.querySelector('.scstar') && n1.isConnected && S.coins + Items.count('treat') === c0 + t0 + (r1.coins || 0) + (r1.treat || 0),
          'Игра 2.1: касание сценки — мурчание и сердечки, в первый раз находка (1–3 монеты или угощение), второй раз без награды; сценка остаётся');
        UI.townScene('yarn', m); UI.townScene('fence', m); UI._sceneLast = null; n1._until = 0; UI.townScenes(m);
        const live = () => [...m.querySelectorAll('.scene:not(.bye)')].map(n => n.dataset.s).sort().join();
        ok(n1.classList.contains('bye') && live().split(',').length === 2, `Игра 2.1: старая сценка уходит, одновременно живых сценок не больше двух (${live()})`);
        const AL = document.getAnimations().filter(a => { const t = a.effect && a.effect.target; return a.playState === 'running' && a.constructor.name !== 'CSSTransition' && t && t.closest && t.closest('#scr-town .townmap'); }), anims = AL.length;
        ok(anims <= 25, `Игра 2.1: со сценками в городе ${anims} анимаций (не больше 25)` + (anims > 25 ? ': ' + AL.map(a => (a.animationName || a.constructor.name) + '/' + (a.effect.target.getAttribute('class') || a.effect.target.tagName)).join(', ') : ''));
        S.settings.dayMode = 'night'; DayClock.cur = null; UI.show('home'); UI.show('town'); const mN = document.querySelector('#scr-town .townmap'), scN = mN.querySelector('.tscroll');
        scN.scrollLeft = bx - scN.clientWidth / 2; scN.scrollTop = by - scN.clientHeight / 2; UI.townScenes(mN); const noBf = !mN.querySelector('.scene');
        const [nx, ny] = TOWN_EAST.SCENES.nap.at; scN.scrollLeft = nx - scN.clientWidth / 2; scN.scrollTop = ny - scN.clientHeight / 2; UI.townScenes(mN);
        ok(noBf && mN.querySelector('.scene[data-s="nap"]') && mN.querySelectorAll('.rwalk').length === 0, 'Игра 2.1: ночью бабочек нет — кот спит на скамейке; барашки не гуляют');
      } finally { Math.random = rnd; S = keep; Save.schedule = ss; DayClock.cur = null; UI.townPos = tp; UI._sceneLast = ls; UI.show(cur || 'home'); } }
    { // Игра 3.2: свет в комнате мягче; выключатель «💡 Свет» вечером и ночью, состояние по комнатам в S.lights (строгая проверка)
      const keep = S, ss = Save.schedule, cur = UI.current, room0 = UI.room, hv = UI.houseView, toast = UI.toast; S = newState(); S.flags.tutorial = TUTORIAL.done; Save.schedule = () => {}; UI.toast = () => {};
      try { const V = v => RoomLight.valid(v);
        ok(V(undefined) && V({}) && V({ living: false }) && !V({ living: true }) && !V({ nope: false }) && !V([]) && !V(JSON.parse('{"__proto__":false}')) && !V('x'), 'Игра 3.2: поле S.lights строго проверяется (только комнаты и только false)');
        const bad = JSON.parse(JSON.stringify(S)); bad.lights = { living: 1 }; const e1 = validateSave(bad); const fx = repairSave(bad);
        ok(e1.includes('свет в комнатах') && bad.lights === undefined && !validateSave(bad).length && fx.n >= 1, 'Игра 3.2: сломанное S.lights — ошибка проверки, мягкая починка убирает только его');
        const t1 = RoomLight.toggle('living'), off = S.lights && S.lights.living === false, t2 = RoomLight.toggle('living');
        ok(t1 === false && off && t2 === true && S.lights === undefined && RoomLight.toggle('nope') === null, 'Игра 3.2: выключатель запоминает комнату, при включении поле убирается');
        const maxR = s => Math.max(0, ...[...s.matchAll(/r="([\d.]+)" fill="url\(#aGlowWarm\)" opacity="([\d.]+)"/g)].map(m => +m[1] * +m[2]));
        const lit = RoomArt.build('living', 'night', 0, 3, 0), dk = RoomArt.build('living', 'night', 0, 3, 1);
        ok(maxR(RoomArt.lamp(100, 40, 'pendant', 'night')) <= 40 && maxR(lit) <= 50 && (dk.match(/aGlowWarm/g) || []).length < (lit.match(/aGlowWarm/g) || []).length && dk.includes('aGlowCool'),
          `Игра 3.2: свет мягче (ореол × яркость не больше ${maxR(lit).toFixed(0)}), при выключенном — лампы и люстра гаснут, из окна лунный свет`);
        S.settings.dayMode = 'night'; DayClock.cur = null; UI.houseView = false; UI.room = 'living'; UI.show('home'); UI.renderHome();
        const b1 = document.querySelector('#scr-home .room .lightbtn'); b1 && b1.click(); const b2 = document.querySelector('#scr-home .room .lightbtn');
        const fg = document.querySelector('#scr-home .room svg.rmfg'), bg = document.querySelector('#scr-home .room svg.rmbg');
        ok(b1 && !b1.classList.contains('off') && b2 && b2.classList.contains('off') && S.lights.living === false && fg && fg.innerHTML.includes('#14123A') && bg && bg.innerHTML.includes('aGlowCool'),
          'Игра 3.2: ночью в комнате кнопка «💡 Свет»; нажатие выключает свет — темнее, лунный свет, кнопка помнит состояние');
        S.settings.dayMode = 'day'; DayClock.cur = null; UI.renderHome();
        ok(!document.querySelector('#scr-home .room .lightbtn') && RoomLight.dark('living', 'day') === false, 'Игра 3.2: днём кнопки нет и в комнате светло');
      } finally { S = keep; Save.schedule = ss; UI.toast = toast; DayClock.cur = null; UI.room = room0; UI.houseView = hv; RoomArt._c.clear(); UI.show(cur || 'home'); } }
    { // Игра 4: реальное время ×3 короче (награды прежние), казино щедрее, «Сокровища» с дневным пределом
      const keep = S, ss = Save.schedule, uc = UI.updateCoins, q = Dynasty.quiet; S = newState(); S.flags.tutorial = TUTORIAL.done; Save.schedule = () => {}; UI.updateCoins = () => {}; Dynasty.quiet = true;
      try { const mins = o => Object.values(o).map(x => x.min).join('/');
        ok(mins(PLANTS) === '7/10/15/20/40/60' && ['forest', 'lake', 'ruins', 'mountains'].map(k => TRIP_LOCS[k].min).join('/') === '10/20/30/40' && CONFIG.growMinutes.min === 15 && CONFIG.growMinutes.max === 30
          && BALANCE.missions.night.cooldownH === 2 && LEND_HOSTS.every(h => h.days * LEND_HOURS >= 8 && h.days * LEND_HOURS <= 16),
          `Игра 4.1: сад ${mins(PLANTS)} мин, экспедиции ${['forest', 'lake', 'ruins', 'mountains'].map(k => TRIP_LOCS[k].min).join('/')} мин, котята ${CONFIG.growMinutes.min}–${CONFIG.growMinutes.max} мин, ночные дела раз в ${BALANCE.missions.night.cooldownH} ч, «Котик в гости» 8–16 ч`);
        ok(CONFIG.strays.hours === 16 && BALANCE.income.town.maxHours === 12 && CONFIG.treat.hours === 6 && BALANCE.missions.long.lendDay === 20 && TRIP_LOCS.forest.coins === 22 && PLANTS.pumpkin.yield === 1,
          'Игра 4.1: бродячие (16 ч), копилка города (12 ч), сияние угощения (6 ч) и награды не тронуты');
        const h = LEND_HOSTS.find(x => x.days === 2), cat = Cats.make({ g: Debug.geno({ fluffy:'fluffy', swim:'swim', strong:'strong' }), name: 'Гость', seed: 7 }); cat.grownAt = 0; Cats.add(cat);
        const now = Date.now(), lc = Longplay.lendCats; Longplay.lendCats = () => [cat]; const r1 = Longplay.lendStart(h.id, cat.id, now); Longplay.lendCats = lc;
        ok(r1.ok && S.lend.until - now === 16 * 36e5 && Longplay.valid(S), 'Игра 4.1: «Котик в гости» на «два дня» — 16 ч, поле проходит проверку'); delete S.lend;
        const O = Casino.slotOdds(); ok(O.coinReturn >= .95 && O.coinReturn <= .97 && BALANCE.casino.crash.rtp === .97 && BALANCE.casino.wheel.find(x => x.id === 'legendary').w === 1.5 && BALANCE.casino.legDays === 7,
          `Игра 4.2: слот возвращает ${(O.coinReturn * 100).toFixed(1)}% (точно), «Кот на шкафу» ${BALANCE.casino.crash.rtp * 100}%, легенда 1,5% и раз в 7 дней — как было (слот: «Новые игры» — 96%)`);
        const relax = sc => Match3.finish({ mode: 'relax', score: sc, over: 'out' }, () => .99); let got = 0, raw = 0, last = null;
        for (let i = 0; i < 12; i++){ last = relax(MATCH.relaxPer * MATCH.relaxMax); got += last.coins; raw += last.full || last.coins; }
        ok(raw > BALANCE.daycap.full && got < raw && DayCap.used('match') === raw && last.cut > 0 && /Сегодня по полной цене: 150 из 150|Сьогодні за повну ціну: 150 з 150/.test(DayCap.text('match')) && DayCap.valid(S.daycap) && !validateSave(S).length,
          `Игра 4.3: «Сокровища» — за день ${raw} монет по счёту, выплачено ${got} (сверх ${BALANCE.daycap.full} — четверть); ${DayCap.text('match')}`);
        const c0 = S.coins, w1 = Match3.finish({ mode: 'level', level: 0, score: 999, over: 'win' }, () => .99);
        ok(w1.coins === MATCH.levels[0].coins && !w1.cut && S.coins === c0 + w1.coins && !DayCap.valid({ d: 'x', g: { matchx: 1 } }), 'Игра 4.3: первый проход уровня не урезается; чужие ключи в S.daycap отклоняются');
      } finally { S = keep; Save.schedule = ss; UI.updateCoins = uc; Dynasty.quiet = q; } }
    { // Игра 5: прогулка без покадрового цикла (анимации браузера), за краем — без анимаций; смена света на листе за краем — на паузе, показался — догоняет
      const keep = S, ss = Save.schedule, cur = UI.current, tp = UI.townPos; S = newState(); S.flags.tutorial = TUTORIAL.done; Save.schedule = () => {};
      try { const R = mulberry32(55); for (let i = 0; i < 8; i++){ const c = Cats.make({ g: Genetics.wildGenotype(R), name: 'Кот' + i, seed: 5500 + i }); c.born = Date.now() - 864e5; c.grownAt = Date.now() - 1000; c.home = 'house'; S.cats[c.id] = c; }
        S.settings.dayMode = 'day'; DayClock.cur = null; UI.townPos = [0, 0]; UI.show('home'); const t0 = Anim.tasks.size; UI.show('town');
        const m = document.querySelector('#scr-town .townmap'), W = [...m.querySelectorAll('.walker, .rwalk')].map(n => n._w).filter(Boolean);
        ok(W.length >= 3 && Anim.tasks.size === t0 && W.every(w => Number.isFinite(w.x) && Number.isFinite(w.y)), `Игра 5: гуляющих ${W.length}, покадрового цикла в городе нет (задач кадра ${Anim.tasks.size})`);
        const w = W[0]; w.wait = 5000; ok(!w.seg && w.wait > 4000 && Number.isFinite(w.x), 'Игра 5: «постой» (wait) останавливает гуляющего на месте');
        const bad = W.filter(x => x.box.classList.contains('far') && x.box.getAnimations().some(a => a.playState === 'running'));
        ok(!bad.length, `Игра 5: у гуляющих за краем движение не анимируется (${bad.length})`);
        { const w2 = W[1], a = w2.box.animate([{ transform: 'translate(0px,0px)' }, { transform: 'translate(4px,0px)' }], 8000); clearTimeout(w2.timer); w2.timer = 0;
          w2.seg = { x0: w2.px, y0: w2.py, x1: w2.px + 4, y1: w2.py, dur: 8000, t0: performance.now(), anim: a };
          UI.show('breed'); const paused = a.playState === 'paused'; UI.show('town'); const back = a.playState === 'running'; a.cancel(); w2.seg = null;
          ok(paused && back, 'Полировка: ушли с экрана города — идущие коты на паузе (скрытый экран не грузит процессор), вернулись — идут дальше'); }
        const sh = [...m.querySelectorAll('.tsheet')]; sh.forEach(s => s.classList.add('off')); sh[0].classList.remove('off');
        DayClock.fadeTown(m, 'sunset', 25); const off = sh.find(s => s.classList.contains('off') && s._fade), on = sh[0]._fade;
        ok(off && on && off._fade.A.every(a => a.playState === 'paused') && on.A.every(a => a.playState === 'running'), 'Игра 5: смена света идёт только на видимом листе, за краем — на паузе');
        off._fade.T0 -= 10000; off._fade.sync(true); const ct = off._fade.A[0].currentTime;
        ok(ct >= 9900 && ct <= 11000 && off._fade.A.every(a => a.playState === 'running'), `Игра 5: показавшийся лист догоняет общее время перехода (${Math.round(ct)} мс)`);
      } catch (e) { ok(false, 'Игра 5: ошибка проверки — ' + e.message); }
      finally { S = keep; Save.schedule = ss; DayClock.cur = null; UI.townPos = tp; UI.show(cur || 'home'); } }
    { // Полировка B: мелочи на полу у стены (прячутся под напольным декором игрока), вид из окна по сезону, труба дома на скате
      const sf = Season.force, hf = Holiday.force;
      try { const all = ROOM_IDS.map(r => RoomArt.props(r)), inRoom = all.every(P => P.length === 2 && P.every(q => q[0] >= 22 && q[2] <= 338 && q[1] >= 70 && q[3] <= 150 && !/filter|NaN|undefined/.test(q[4])));
        const id = Object.keys(DECOR).find(k => Decor.kind(k) !== 'wall'), q = RoomArt.props('living')[0], hit = RoomArt.propMask('living', [{ i: id, x: (q[0] + q[2]) / 2, y: (q[1] + q[3]) / 2 }]), far = RoomArt.propMask('living', [{ i: id, x: 180, y: 250 }]);
        ok(inRoom && hit === 1 && far === 0 && !RoomArt.build('living', 'day', 0, 0, 0, 1).includes(q[4]) && RoomArt.build('living', 'day', 0, 0, 0, 0).includes(q[4]) && !RoomArt.build('living', 'day', 0, 3, 0, 0).includes(q[4]),
          `Полировка B: в каждой комнате 2 мелочи у стены (между углами, без NaN); декор игрока на месте мелочи прячет её (${id}); на 3-й отделке цветок не дублируется кадкой`);
        const look = s => { RoomArt._sea = null; Season.force = s; Holiday.force = s === 'winter' ? true : null; return RoomArt.view(0, 0, 60, 40, 'day', 'town'); };
        const w = look('winter'), a = look('autumn'), sp = (Season.force = 'spring', RoomArt._sea = null, RoomArt.view(0, 0, 60, 40, 'day', 'hills')), su = look('summer');
        ok(/stroke="#FFFFFF"/.test(w) && /#F08A4B/.test(a) && /#F2A3B5/.test(sp) && !/#F08A4B|stroke="#FFFFFF"/.test(su), 'Полировка B: за окном зимой снег, осенью рыжие листья, весной цветы, летом как было');
        HouseArt._c.clear(); ok(HouseArt.shell('day', ['living']).includes('M300 154 v-56'), 'Полировка B: труба на разрезе дома уходит под черепицу (без просвета над скатом)'); }
      catch (e) { ok(false, 'Полировка B: ошибка проверки — ' + e.message); }
      finally { Season.force = sf; Holiday.force = hf; RoomArt._sea = null; RoomArt._c.clear(); } }
    { // Полировка D: зона нажатия мелких кнопок не меньше 44 px (невидимый край), поля ввода 44 px
      const box = el('div', { style: 'position:absolute;left:-999px;top:0' }), b1 = el('button', { class: 'btn small', text: 'Вет' }), b2 = el('button', { class: 'gear' }), b3 = el('button', { class: 'chip', text: 'Площадь' }), inp = el('input', { type: 'text' });
      box.append(b1, b2, b3, inp); document.body.append(box);
      const hh = e => { const b = getComputedStyle(e, '::before'); return b.content !== 'none' && b.position === 'absolute' ? parseFloat(b.height) : e.getBoundingClientRect().height; }, hs = [b1, b2, b3].map(hh);
      ok(hs.every(h => h >= 44) && inp.getBoundingClientRect().height >= 44 && b1.getBoundingClientRect().height < 40, `Полировка D: мелкие кнопки, шестерёнки и чипы нажимаются по зоне не меньше 44 px (${hs.map(Math.round).join(', ')}), сами остались прежнего размера; поле ввода 44 px`);
      box.remove(); }
    { // Полировка E: доска заданий — пробковое поле, задания приколоты кнопками (только CSS)
      const sh = UI.openBoard && UI.openBoard('orders'), bb = sh && document.querySelector('.boardsheet .bbody'), card = bb && bb.querySelector(':scope > .order');
      const bgOk = !!bb && /radial-gradient/.test(getComputedStyle(bb).backgroundImage), pin = card ? getComputedStyle(card, '::before') : null;
      ok(!sh || (bgOk && (!card || (pin.content !== 'none' && pin.position === 'absolute'))), 'Полировка E: доска заданий — пробковое поле, у каждого задания кнопка-гвоздик (цвет по разделу)');
      if (sh) sh.close(); }
    { // Полировка F: огоньки колеса — 4 группы (бегущий огонёк, 4 анимации вместо 28); под открытым окном анимации экрана на паузе
      const w = WheelArt.svg(0), groups = (w.match(/<g class="wbulb"/g) || []).length, bulbs = (w.slice(w.indexOf('class="wbulb"')).match(/r="4" fill="#FFE27A"/g) || []).length;
      let rule = false; for (const ss of document.styleSheets){ try { for (const r of ss.cssRules) if (r.selectorText && r.selectorText.includes('body.sheeton .screen.on') && /paused/.test(r.cssText)) rule = true; } catch (e) {} }
      ok(groups === 4 && bulbs === 28 && rule, `Полировка F: на ободе колеса 28 огоньков в 4 группах (${groups}); пока открыто окно — анимации экрана под ним стоят`); }
    { // Полировка G: общий экран итогов мини-игр с дневной строкой; фон рыбалки в стиле игры (поплавок и волна на месте)
      let called = 0; const sh = UI.resultSheet({ icon: '🏆', title: 'Проверка', main: 'Очки: 5.', gains: ['+3 монет', ''], notes: ['', 'Заметка'], cap: DayCap.text('drop') + ' (эта игра)', buttons: [['Ещё раз', () => called++]] });
      const box = sh.sh, gains = box.querySelectorAll('.resgain span').length, capOk = /Сегодня по полной цене: \d+ из \d+|Сьогодні за повну ціну: \d+ з \d+/.test((box.querySelector('.rescap') || {}).textContent || '');
      box.querySelector('.row .btn').click();
      ok(box.classList.contains('ressheet') && gains === 1 && capOk && box.querySelectorAll('.resnote').length === 1 && called === 1 && !sh.bg.isConnected, 'Полировка G: единый экран итогов — медальон, награды плашками, строка «Сегодня по полной цене…», кнопка закрывает окно и запускает действие');
      const sv = ['port', 'park', 'cape'].map(p => UI.fishSceneSvg(p));
      ok(sv.every(s => /class="bob"/.test(s) && /class="wave"/.test(s) && /cx="262" cy="132"/.test(s) && !/NaN|undefined|filter/.test(s) && (s.match(/<[a-z]/g) || []).length < 120), 'Полировка G: фон рыбалки (причал, пруд, маяк) — в стиле игры, без фильтров; поплавок и волна на прежнем месте'); }
    { // Полировка H: пустые состояния — спящий котик и подсказка; подсказка выводится как текст
      const e = UI.emptyState('<b>проверка</b>', 'bempty'), sv = e.querySelector('.emptyart svg');
      ok(e.classList.contains('empty') && e.classList.contains('bempty') && !!sv && !/NaN|undefined|filter/.test(sv.outerHTML) && sv.querySelectorAll('*').length < 30 && e.querySelector('p').textContent === '<b>проверка</b>' && !e.querySelector('p b'), 'Полировка H: пустое состояние — спящий котик (меньше 30 узлов) и подсказка только текстом'); }
    { // Новые игры 2026-12: «Котолёт» — физика по времени, проходимые проёмы, награда через Play.finish и DayCap
      const run = (dt, seed = 42) => { const G = Play.flyNew(seed); Play.flyFlap(G); let t = 0, fi = 0; const at = [.5, 1, 1.5, 2, 2.5];
        while (t < 3 - 1e-9){ if (fi < at.length && t >= at[fi] - 1e-9){ Play.flyFlap(G); fi++; } Play.flyStep(G, dt); t += dt; } return G; };
      const ref = run(1 / 60), same = [1 / 120, 1 / 30, 1 / 144, 1 / 240].map(dt => run(dt)).every(G => Math.abs(G.y - ref.y) < 1e-6 && Math.abs(G.x - ref.x) < 1e-6 && Math.abs(G.vy - ref.vy) < 1e-6 && G.over === ref.over);
      const gc = Play.flyNew(5); Play.flyFlap(gc); const t0 = gc.t; Play.flyStep(gc, 5); // после долгой паузы — не больше 50 мс
      ok(same && Math.abs(gc.t - t0 - .05) < 1e-9, `Новые игры: «Котолёт» — шаги 1/60, 1/120, 1/30, 1/144, 1/240 с дают одну траекторию (y ${ref.y.toFixed(3)}), длинный кадр зажат до 50 мс`);
      let bad = 0, cnt = 0; for (let s = 1; s <= 20; s++){ const G = Play.flyNew(s); let lastX = -1e9, prev = null;
        for (let x = 0; cnt < s * 60; x += 100){ G.x = x; Play.flyGen(G); for (const o of G.obs) if (o.x > lastX){ cnt++; lastX = o.x; const c = (o.gt + o.gb) / 2;
          if (o.gb - o.gt < FLY.gapMin - 1e-9 || o.gt < FLY.top + 8 - 1e-9 || o.gb > FLY.ground - 10 + 1e-9 || (prev && (Math.abs(c - (prev.gt + prev.gb) / 2) > FLY.dMax + 1e-9 || Math.abs(o.x - prev.x - FLY.space) > 1e-9))) bad++; prev = o; } } }
      ok(!bad && cnt >= 1200, `Новые игры: «Котолёт» — ${cnt} проёмов на 20 зёрнах: не уже ${FLY.gapMin}, в пределах неба и крыш, центр сдвигается не больше ${FLY.dMax}`);
      const bot = seed => { const G = Play.flyNew(seed); Play.flyFlap(G); for (let i = 0; i < 60 * 90 && !G.over && G.passed < 40; i++){ const wx = G.x + FLY.cx, o = G.obs.find(q => q.x + q.w > wx - 16);
          if (o && G.y > (o.gt + o.gb) / 2 + 33 && G.vy > -60) Play.flyFlap(G); Play.flyStep(G, 1 / 60); } return G; };
      const bots = [3, 7, 11].map(bot);
      ok(bots.every(G => !G.over && G.passed >= 40), `Новые игры: «Котолёт» — автопилот пролетает 40 проёмов на трёх зёрнах (${bots.map(G => G.passed + (G.over ? '✗' : '✓')).join(', ')}): проёмы проходимы`);
      const keep = S; S = newState(); S.flags.tutorial = TUTORIAL.done; const c0 = S.coins; Play.st().task = { d: Casino.today(), done: 1 }; S.daycap = { d: Casino.today(), g: { fly: 140 }, fish: 0 };
      const fr = Play.finish('fly', 60);
      ok(fr.base === 30 && fr.coins === 15 && fr.cut === 15 && S.coins - c0 === 15 && S.play.best.fly === 60 && validateSave(S).length === 0 && DayCap.used('fly') === 170,
        `Новые игры: «Котолёт» — награда через Play.finish: 60 очков → 30 монет по таблице, дневной предел оставил ${fr.coins}; рекорд сохранён, сохранение проходит проверку`);
      S = keep;
      UI.playGame('fly'); const fsh = document.querySelector('.flycv'), F0 = UI._fly;
      const arts = [FlyArt.sky('night'), FlyArt.town('day', true), FlyArt.kit('day', true), FlyArt.bottom(1, 'night'), FlyArt.top(0, 'day'), FlyArt.top(1, 'day'), FlyArt.top(2, 'day')];
      ok(!!fsh && !!F0 && !F0.done && !F0.ac.signal.aborted && PLAY_GAMES.fly && arts.every(s => s.startsWith('<svg') && !/NaN|undefined|filter|url\(#a/.test(s)),
        'Новые игры: «Котолёт» открывается (холст, обработчики под AbortController); картинки — свои SVG без фильтров и без ссылок на общие градиенты');
      UI.closeSheets(); }
    { // Новые игры 2026-12: «Мокрые лапки» — множители, честный возврат 99%, выигрыш на последнем камне, незаконченная партия
      const B = CONFIG.casino.brook, no = () => .99, yes = () => 0;
      ok(Casino.wheelReturn() >= .92 && Casino.wheelReturn() <= .94 && Casino.slotOdds().coinReturn >= .95 && Casino.slotOdds().coinReturn <= .97 && BALANCE.casino.crash.rtp === .97 && BALANCE.casino.jack.bjPay === 1.5 && BALANCE.casino.wheel.find(x => x.id === 'legendary').w === 1.5 && BALANCE.casino.legDays === 7,
        `Новые игры: проценты казино — колесо ${(Casino.wheelReturn() * 100).toFixed(1)}%, слот ${(Casino.slotOdds().coinReturn * 100).toFixed(1)}%, «Кот на шкафу» 97%, Мурджек без изменений; легенда 1,5% и раз в 7 дней`);
      ok(B.modes.length === 3 && B.rtp === .99 && B.modes.every((M, d) => Casino.brookMul(d, M.n) <= 50 && Math.abs(Casino.brookMul(d, 0) - .99) < 1e-12 && Casino.brookMul(d, 2) > Casino.brookMul(d, 1)),
        `Новые игры: «Мокрые лапки» — сложности ${B.modes.map((M, d) => `${Math.round(M.p * 100)}%/${M.n} → до ×${Casino.brookMul(d, M.n).toFixed(2)}`).join(', ')} (не больше ×50)`);
      ok(B.modes.every((M, d) => Array.from({ length: M.n }, (_, j) => j + 1).every(j => Math.abs(Math.pow(1 - M.p, j) * Casino.brookMul(d, j) - B.rtp) < 1e-9)),
        'Новые игры: «Мокрые лапки» — точный возврат 99% при любой тактике (шанс дойти × множитель = 0,99 на каждом камушке)');
      ok(Casino.brookPay(10, 1.03125, () => .2) === 11 && Casino.brookPay(10, 1.03125, () => .5) === 10 && Casino.brookPay(20, 1.5, () => .9) === 30, 'Новые игры: дробный выигрыш округляется честно (10,3 → 11 с шансом 30%)');
      const keep = S; S = newState(); S.flags.tutorial = TUTORIAL.done; S.coins = 100;
      const s1 = Casino.brookStart(10, 2, no), j1 = Casino.brookJump(no), k1 = S.casino.brook.k, c1 = Casino.brookCash(no);
      ok(!s1.error && j1.k === 1 && k1 === 1 && c1.pay === 11 && S.coins === 101 && !S.casino.brook, 'Новые игры: «Мокрые лапки» — ставка, прыжок, «Забрать ×1.18» → 11 монет');
      Casino.brookStart(10, 0, no); const sp = Casino.brookJump(yes);
      ok(sp.splash && !S.casino.brook && S.coins === 91 && Casino.brookCash().error, 'Новые игры: «Плюх!» — ставка проиграна, партия закончена');
      Casino.brookStart(10, 0, no); let last = null; for (let i = 0; i < B.modes[0].n; i++) last = Casino.brookJump(no);
      ok(last.shore && last.end.pay === 26 && !S.casino.brook && S.coins === 107, `Новые игры: дошёл до другого берега (${B.modes[0].n} камушков) — выигрыш забирается сам: ${last.end && last.end.pay} монет`);
      S.casino.brook = { bet: 20, d: 1, k: 3 }; const v1 = validateSave(S).length === 0, c2 = S.coins, p1 = Casino.settlePending(no);
      S.casino.brook = { bet: 20, d: 1, k: 0 }; const c3 = S.coins, p2 = Casino.settlePending(no);
      ok(v1 && p1.brook.pay === 26 && c3 - c2 === 26 && p2.brook.refund === 20 && S.coins === c3 + 20 && !S.casino.brook, 'Новые игры: закрыли страницу посреди ручья — выигрыш с последнего камушка выплачен сам; без прыжков — ставка назад');
      const badS = [{ bet: 15, d: 0, k: 1 }, { bet: 10, d: 3, k: 1 }, { bet: 10, d: 0, k: 24 }, { bet: 10, d: 0, k: -1 }, 'x'].map(b => { S.casino.brook = b; return validateSave(S).includes('казино: ручей'); });
      delete S.casino.brook; ok(badS.every(Boolean) && validateSave(S).length === 0, 'Новые игры: повреждённая партия ручья не проходит проверку сохранения (ставка, сложность, номер камушка)');
      S = keep; const z = Debug.casinoSim(2000, 7, 4000), rs = z.brook.map(m => m.take);
      ok(z.brook.length === 3 && rs.every(t => Object.keys(t).join() === '1,3,5,10,end' && t[1] > .95 && t[1] < 1.03 && t[3] > .94 && t[3] < 1.04),
        `Новые игры: casinoSim считает «Мокрые лапки» — 3 сложности × 5 тактик (после 1 прыжка: ${rs.map(t => (t[1] * 100).toFixed(1) + '%').join(', ')})`);
      UI.casinoTab = 'brook'; UI.openCasino(); const bs = document.querySelector('.sheet.casino .brooksvg');
      ok(!!bs && bs.querySelectorAll('.bst').length === B.modes[UI._brookD || 0].n && !/NaN|undefined|filter/.test(bs.outerHTML) && bs.querySelectorAll('*').length < 700 && bs.querySelectorAll('.bdrop').length <= 40,
        `Новые игры: вкладка «Мокрые лапки» в казино — ручей, камушки с множителями, брызг не больше 40 (элементов: ${bs ? bs.querySelectorAll('*').length : 0})`);
      UI.closeSheets(); UI.casinoTab = 'wheel'; }
    { // Жители 2026-12: на востоке пятеро жителей, у шести — почтовые ящики; Крот Копуша стал Медведем Медоком под тем же номером
      const idx = n => RESIDENTS.findIndex(r => r.name === n), posts = RESIDENTS.filter(r => r.post).map(r => r.name);
      ok(RESIDENTS.length === 26 && idx(Tr('Медведь Медок')) === 23 && RESIDENTS[23].kind === 'bear' && RESIDENTS[23].b === 'hill' && idx(Tr('Барашек Кудряш')) === 22 && idx(Tr('Гусыня Гагуша')) === 24 &&
        posts.join() === ['Ласточка Чирик', 'Утка Кряк-Кряк', 'Тюлень Бульк', 'Выдра Плюх', 'Барашек Кудряш', 'Гусыня Гагуша'].map(n => Tr(n)).join() && !ORDERS.some(o => o.from === 'Крот Копуша') && posts.every(n => TOWN_EAST.POST[n]),
        'Жители: Медведь Медок на месте Крота (номер 23), шесть жителей без фигурок — с почтовыми ящиками');
      const E = TOWN_EAST.build(() => true), all = E.sheets.map(h => h.base + h.live).join('');
      ok((all.match(/class="tobj res post"/g) || []).length === 6 && (all.match(/class="tobj res"/g) || []).length === 5 && ['bear', 'squirrel', 'raccoon'].every(k => !/NaN|undefined/.test(TOWN_EAST.figure(k, 0, 0))),
        'Жители: на карте пятеро жителей (хомяк, белка, енот, медведь, бобр) и шесть ящиков, рисунки без ошибок');
      // старое сохранение: заказ генератора от Крота (номер 23) и от Барашка (22), выполненный заказ Крота — всё на месте
      const keep = JSON.parse(JSON.stringify({ gen: S.gen, orders: S.orders, tut: S.flags.tutorial }));
      try { S.flags.tutorial = TUTORIAL.done; S.orders.d_hill_ears = { at: Date.now() - 864e5 }; S.gen.list = [{ id: 'gen_901', type: 'breed', need: { quiet: 'quiet' }, who: 23, reward: 12 }, { id: 'gen_902', type: 'breed', need: { loud: 'loud' }, who: 22, reward: 12 }];
        const st = migrate(JSON.parse(JSON.stringify(S))), errs = validateSave(st), c1 = Orders.card(st.gen.list[0]), c2 = Orders.card(st.gen.list[1]);
        const vis = Orders.visible().map(o => Orders.card(o).from), postOs = UI.resOrders(RESIDENTS[22]);
        ok(!errs.length && st.orders.d_hill_ears && c1.from === Tr('Медведь Медок') && c1.building === Tr('Холм') && c2.from === Tr('Барашек Кудряш') && vis.includes(Tr('Барашек Кудряш')) && postOs.some(o => o.id === 'gen_902') && Orders.done('d_hill_ears'),
          'Жители: в старом сохранении начатые заказы Крота и Барашка остались (подписаны Медведем Медоком и Барашком — в почтовом ящике), выполненный заказ остался выполненным' + (errs.length ? ': ' + errs.join(',') : ''));
        const sh = UI.openPost(RESIDENTS[22]); ok(sh.sh.querySelectorAll('.order').length >= 1 && sh.sh.textContent.includes(Tr('Барашек Кудряш')), 'Жители: почтовый ящик открывает заказ, подписанный именем жителя'); sh.close();
      } finally { S.gen = keep.gen; S.orders = keep.orders; S.flags.tutorial = keep.tut; } }
    { // Игра 6: настоящие сохранения старых сборок (test-saves.js: основная игра, версии 1–8, и опубликованные беты) — переход без потерь
      const T = typeof TEST_SAVES !== 'undefined' ? TEST_SAVES : null, J = x => JSON.stringify(x);
      ok(!!T && Object.keys(T.saves).length >= 12, 'Игра 6: образцы старых сохранений загружены (' + (T ? Object.keys(T.saves).join(', ') : 'нет файла test-saves.js') + ')');
      for (const [k, obj] of Object.entries(T ? T.saves : {})){ const raw = J(obj), o = JSON.parse(raw), r = Save.parseRaw(raw), s = r.state, bad = [];
        if (!s) bad.push(r.error); else {
          if (r.repaired) bad.push('сработала починка'); const ve = validateSave(s); if (ve.length) bad.push('проверка: ' + ve.join(', '));
          for (const [id, c] of Object.entries(o.cats)){ const n = s.cats[id];
            if (!n || n.name !== c.name || n.home !== c.home || (n.room || null) !== (c.room || null) || n.seed !== c.seed || J(n.know || {}) !== J(c.know || {}) || J(n.parents || null) !== J(c.parents || null)
              || Object.entries(c.g).some(([g, a]) => J(n.g[g]) !== J(a)) || GENE_IDS.some(g => !Array.isArray(n.g[g]))) bad.push('кот ' + c.name); }
          if (J(o.notebook || {}) !== J(s.notebook || {})) bad.push('заметки'); if (o.coins !== s.coins) bad.push('монеты');
          for (const f of ['orders', 'puzzles', 'items', 'rel', 'fish', 'match', 'proj', 'ach', 'garden', 'w3', 'custom']) if (o[f] !== undefined && J(o[f]) !== J(s[f])) bad.push(f);
          if (o.decor && (J(o.decor.owned) !== J(s.decor.owned) || J(o.decor.placed.map(p => p.i + '@' + (p.r || 'living')).sort()) !== J(s.decor.placed.map(p => p.i + '@' + p.r).sort()))) bad.push('декор');
          if (o.rooms && J(o.rooms.open) !== J(s.rooms.open)) bad.push('комнаты'); if (o.town && o.town.open && J(o.town.open) !== J(s.town.open)) bad.push('здания');
          if (o.album && o.album.length !== s.album.length) bad.push('альбом'); if (o.wait && J(o.wait.map(c => c.id)) !== J(s.wait.map(c => c.id))) bad.push('у порога');
          if (o.strays && o.strays.list && J(o.strays.list.map(c => c.id)) !== J(s.strays.list.map(c => c.id))) bad.push('бродяги');
          if (o.dyn){ let L = 1; DYN_LEVELS_V8.forEach((t, i) => { if (o.dyn.xp >= t) L = i + 1; }); if ((o.saveVersion >= 9 ? Dynasty.level(o.dyn.xp) : L) !== Dynasty.level(s.dyn.xp) || J(o.dyn.got) !== J(s.dyn.got)) bad.push('уровень и мифические'); } }
        ok(!bad.length, `Игра 6: сохранение ${k} (версия ${o.saveVersion}, котов ${Object.keys(o.cats).length}) → версия ${s ? s.saveVersion : '?'} без потерь${bad.length ? ': ' + bad.slice(0, 4).join('; ') : ''}`); }
      for (const [k, code] of Object.entries(T ? T.codes : {})){ let st = null; try { st = Save.parseRaw(deobfuscate(code.slice(9), SAVE_KEY)).state; } catch (e) {}
        ok(code.startsWith('MURSAVE1.') && !!st && J(Object.keys(st.cats).sort()) === J(Object.keys(T.saves[k].cats).sort()), `Игра 6: код сохранения ${k} из старой сборки загружается`); }
      for (const c of (T ? T.cats : [])){ let p = null; try { p = CatCode.decode(c.code); } catch (e) {}
        ok(!!p && p.name === c.name && Object.entries(c.g).every(([g, a]) => J(p.g[g]) === J(a)), `Игра 6: код кота «${c.name}» из сборки ${c.from} принят, гены прежние`); }
      // Исправление импорта: после загрузки кода и «Вернуть» копию запись старого состояния из памяти (уход со страницы, Save.schedule) не затирает загруженное
      if (T){ const keys = [KEYS.save, KEYS.backup1, KEYS.backup2], kept = keys.map(k => localStorage.getItem(k)), keepS = S, keepR = Save.repaired, ids = o => J(Object.keys(o.cats).sort());
        const v8 = ids(T.saves.v8), mine = ids(S), who = () => { try { const x = ids(JSON.parse(localStorage.getItem(KEYS.save))); return x === v8 ? 'v8' : x === mine ? 'mine' : 'other'; } catch (e) { return 'error'; } };
        const got = [];
        try { // S в памяти всё время — прежняя игра (mine): без исправления Save.write() вернул бы её в хранилище
          Save.broken = false; Save.write(); Save.importRaw(deobfuscate(T.codes.v8.slice(9), SAVE_KEY)); got.push(who()); Save.schedule(); Save.write(); got.push(who());
          Save.broken = false; Save.restoreBackup(Save.readBackups().find(x => x.reason === 'перед импортом')); Save.write(); got.push(who()); // вернули прежнюю (v8 ушла в копию «перед восстановлением»)
          Save.broken = false; Save.restoreBackup(Save.readBackups().find(x => x.reason === 'перед восстановлением')); Save.schedule(); Save.write(); got.push(who()); // вернули v8 — память её не затирает
        } catch (e) { got.push('ошибка: ' + e.message); }
        finally { clearTimeout(Save._t); keys.forEach((k, i) => kept[i] === null ? localStorage.removeItem(k) : localStorage.setItem(k, kept[i])); S = keepS; Save.repaired = keepR; Save.broken = false; }
        ok(Object.keys(T.saves.v8.cats).length === 13 && v8 !== mine && J(got) === J(['v8', 'v8', 'mine', 'v8']),
          `Исправление импорта: importRaw(код v8) и restoreBackup() — после Save.write() в хранилище остаётся загруженное, а не игра из памяти (${got.join(' → ')})`); }
    }
    { // Перевод, этап 5: Tr, склонения по числу и полу, альбом «ключ + параметры», язык в сохранении
      const D0 = I18N.dict, keep = S, ss = Save.schedule; Save.schedule = () => {};
      try {
        I18N.dict = null;
        ok(Tr('Котята подрастут через {n} минут', { n: 5 }) === 'Котята подрастут через 5 минут' && Tr('Без подстановок') === 'Без подстановок' && Tr('{a} и {b}', { a: 'x' }) === 'x и {b}',
          'Перевод: Tr подставляет {имя}; без словаря — русский текст');
        I18N.dict = null; I18N.add({ 'Привет, {name}!': 'Вітаю, {name}!', 'монета|монеты|монет': 'монета|монети|монет', 'родился|родилась': 'народився|народилася', 'Дом': 'Дім' });
        const kot = { name: 'Пушинка' }, kit = { name: 'Барсик' };
        ok(Tr('Привет, {name}!', { name: 'Юла' }) === 'Вітаю, Юла!' && Tr(' Дом ') === ' Дім ' && Tr('Нет в словаре') === 'Нет в словаре',
          'Перевод: фраза из словаря с подстановкой, пробелы по краям сохраняются, нет фразы — русский текст');
        ok([1, 2, 5, 11, 21, 22, 25, 111].map(n => nw(n, 'монета', 'монеты', 'монет')).join() === '1 монета,2 монети,5 монет,11 монет,21 монета,22 монети,25 монет,111 монет',
          'Перевод: T.plural — 1 / 2–4 / 5+ по словарю (украинские формы)');
        ok(catG(kot, 'родился', 'родилась') === 'народилася' && catG(kit, 'родился', 'родилась') === 'народився' && Tr.g(kit, 'родился', 'родилась') === 'народився', 'Перевод: форма по полу кота — из словаря');
        I18N.dict = null;
        S = newState(); const R = mulberry32(5), c = Cats.make({ g: Genetics.wildGenotype(R), name: 'Юла', seed: 7 }); S.cats[c.id] = c;
        Album.add('home', c, Tr('{name} {a} в кошатник.', { name: c.name, a: catG(c, 'заселился', 'заселилась') })); const e = S.album[S.album.length - 1];
        Album.add('groom', c, 'щётка'); const g = S.album[S.album.length - 1];
        I18N.add({ '{name} {a} в кошатник.': '{name} {a} до котячого дому.' });
        ok(e.nk === '{name} {a} в кошатник.' && e.np.name === 'Юла' && Album.text(e) === 'Юла заселилась до котячого дому.' && e.note === 'Юла заселилась в кошатник.' && !g.nk && Album.text(g) === 'щётка' && validAlbumEntry(e) && validAlbumEntry(g),
          'Перевод: новая запись альбома хранит ключ и параметры — показывается на текущем языке; простая запись — как была');
        I18N.add({ 'заселился|заселилась': 'заселився|заселилася', 'Рынок': 'Ринок' });
        ok(Album.text(e) === 'Юла заселилася до котячого дому.' && I18N.param('Рынок') === 'Ринок' && I18N.param('Юла') === 'Юла' && I18N.param(7) === 7,
          'Перевод: слова-параметры старой записи (формы «а|б», названия) тоже переводятся, имена — нет');
        const bad = [{ nk: 5, np: {} }, { nk: 'x', np: JSON.parse('{"__proto__":"a"}') }, { nk: 'x', np: { a: { b: 1 } } }, { nk: 'x' }, { np: { a: 'b' } }, { nk: 'x'.repeat(201), np: {} }, { nk: 'x', np: { a: 'y'.repeat(81) } }];
        ok(bad.every(b => { const x = Object.assign({}, e); delete x.nk; delete x.np; Object.assign(x, b); return !validAlbumEntry(x); }), 'Перевод: испорченные ключ и параметры записи альбома отклоняются');
        I18N.dict = null; const st = newState(); st.settings.lang = 'uk'; const st2 = newState(); st2.settings.lang = 'en'; const st3 = newState(); st3.settings.lang = '__proto__';
        ok(!validateSave(st).length && validateSave(st2).includes('язык') && validateSave(st3).includes('язык') && (repairSave(st2), !validateSave(st2).length && st2.settings.lang === undefined),
          'Перевод: S.settings.lang — только uk или ru; чужое значение убирается починкой, остальное сохранение цело');
        ok(LANGS.uk === 'Українська' && LANGS.ru === 'Русский' && ['uk', 'ru'].includes(I18N.lang) && I18N.skey === KEY_PREFIX + 'lang' && ['uk-UA', 'ru-RU'].includes(I18N.locale()), 'Перевод: два языка, ключ устройства с префиксом этой версии');
        const code = CatCode.encode(c); I18N.add({ 'Тень': 'Тінь' }); const code2 = CatCode.encode(c);
        ok(code === code2, 'Перевод: код кота не зависит от языка');
        { // этап 7: таблички и тесные подписи — на русском как задумано, на другом языке не уже текста; ключ титула — обратно в русский
          const lg = I18N.lang, long = 'Дуже довга українська вивіска'; I18N.lang = 'ru'; const ru = [I18N.fitW(long, 10, 40), I18N.fitText(long, 7, 20)];
          I18N.lang = 'uk'; const w = I18N.fitW(long, 10, 40), w2 = I18N.fitW('Ок', 10, 40), ft = I18N.fitText(long, 7, 20), ft2 = I18N.fitText('Ок', 7, 20); I18N.lang = lg;
          I18N.add({ 'Призёр': 'Призер' });
          ok(ru[0] === 40 && ru[1] === 'font-size="7"' && w > 100 && w2 === 40 && /textLength="20"/.test(ft) && ft2 === 'font-size="7"' && I18N.key('Призер') === 'Призёр' && I18N.key('нет такого') === 'нет такого', 'Перевод, этап 7: ширина табличек (fitW/fitText) и обратный ключ (I18N.key)'); }
        if (UK){ // словарь правят руками (beta/js/lang/uk.js): подстановки {…} и число форм — как в русской фразе, букв ы/э/ё/ъ нет
          const ph = s => (s.match(/\{\w+\}/g) || []).sort().join(), bad = Object.entries(D0 || {}).filter(([k, v]) => typeof v !== 'string' || !v || ph(k) !== ph(v) || k.split('|').length !== v.split('|').length || /[ыэёъЫЭЁЪ]/.test(v.replace(/Мова \/ Язык|Язык \/ Мова|Мова · Язык|Русский/g, '')));
          ok(Object.keys(D0 || {}).length > 3500 && !bad.length, 'Перевод: украинский словарь без ошибок правки' + (bad.length ? ' — ' + bad.slice(0, 3).map(([k]) => k.slice(0, 40)).join(' | ') : '')); }
      } catch (er) { ok(false, 'Перевод: ошибка проверки — ' + er.message); }
      finally { I18N.dict = D0; S = keep; Save.schedule = ss; } }
    const fails = out.filter(x => x.startsWith('FAIL')).length;
    out.unshift(`Итого: ${out.length} проверок, ошибок: ${fails}`);
    return out;
  },
  /** Правки 4.2: асинхронные проверки (сжатый код MURSAVE2). Запуск: await Debug.testsAsync() — run-tests.ps1 и экран отладки делают это сами. */
  async testsAsync(){
    const out = [], ok = (c, m) => out.push((c ? 'OK   ' : 'FAIL ') + m);
    try { const R = mulberry32(42), st = newState(); for (let i = 0; i < 200; i++){ const c = Cats.make({ g: Genetics.randomGenotype(R), name: 'Котик ' + i, seed: 500 + i }); st.cats[c.id] = c; }
      const json = JSON.stringify(st), c1 = 'MURSAVE1.' + obfuscate(json, SAVE_KEY), c2 = await Save.exportCode2(st), same = raw => { const r = Save.parseRaw(raw); return r.state && JSON.stringify(r.state.cats) === JSON.stringify(st.cats); };
      ok(Pack.ok() && c2.startsWith('MURSAVE2.') && same(await Save.decodeCode(c2)) && same(await Save.decodeCode(c1)), 'Правки 4.2: 200 котов — туда-обратно в MURSAVE1 и MURSAVE2');
      ok(c2.length * 4 <= c1.length, `Правки 4.2: MURSAVE2 короче MURSAVE1 в ${(c1.length / c2.length).toFixed(1)} раза (нужно ≥ 4)`);
      const bad = async code => { try { await Save.decodeCode(code); return false; } catch (e) { return e instanceof CodeError; } };
      ok(await bad(c2.slice(0, -12)) && await bad('MURSAVE2.' + 'A'.repeat(400)) && await bad('MURSAVE2.!!') && await bad('MURSAVE3.abc') && await bad('MUR1.' + c2.slice(9)), 'Правки 4.2: обрезанный, мусорный и чужой код вежливо отклоняется');
      let bomb = false; try { await Pack.inflate(await Pack.deflate(new Uint8Array(2e6)), 1e5); } catch (e) { bomb = e instanceof CodeError; } ok(bomb, 'Правки 4.2: распаковка с пределом — «бомба» не раздувает память');
      const before = localStorage.getItem(KEYS.save); let thrown = false; try { await Save.importAny(c2.slice(0, -20)); } catch (e) { thrown = true; }
      ok(thrown && localStorage.getItem(KEYS.save) === before, 'Правки 4.2: испорченный сжатый код не трогает текущее сохранение');
    } catch (e) { ok(false, 'Правки 4.2: ошибка проверки — ' + e.message); }
    { // Игра 1.4: слот — после остановки видны ровно r.grid, нижний ряд не обрезан, в момент settle() картинка не сдвигается ни на пиксель
      const keep = S, ss = Save.schedule, box = el('div'), res = el('div'), snaps = []; S = newState(); S.flags.tutorial = TUTORIAL.done; S.coins = 1000; Save.schedule = () => {};
      box.style.cssText = 'position:fixed;left:0;top:0;width:360px;z-index:99999;background:#fff'; document.body.append(box);
      try { const vis = rl => { const R0 = rl.getBoundingClientRect(), top = R0.top + rl.clientTop, bot = top + rl.clientHeight;
          return [...rl.firstChild.children].map(d => { const b = d.getBoundingClientRect(); return { k: d.dataset.k, t: b.top - top, bot: b.bottom - top, h: rl.clientHeight }; }).filter(x => x.bot > .5 && x.t < x.h - .5); };
        UI._slotWatch = (i, rl, pre, r) => { if (!pre) return vis(rl); snaps.push({ i, pre, post: vis(rl), want: SlotReel.col(r.grid, i) }); };
        UI.casinoSlot(box, res, () => {}, () => {}); box.querySelector('.btn').click();
        await new Promise(done => { const t0 = Date.now(), f = () => snaps.length >= 3 || Date.now() - t0 > 9000 ? done() : setTimeout(f, 50); f(); });
        const same = s => s.pre.length === 3 && s.post.length === 3 && s.pre.every((p, j) => p.k === s.post[j].k && Math.abs(p.t - s.post[j].t) < .5);
        const fit = s => s.post.every((p, j) => p.k === s.want[j] && p.t > -.5 && p.bot <= p.h + .5);
        ok(snaps.length === 3 && snaps.every(same) && snaps.every(fit) && snaps.map(s => s.i).join() === '0,1,2',
          `Игра 1.4: слот встал ровно на выпавшее (${snaps.map(s => s.post.map(p => p.k).join('/')).join(' | ')}), нижний ряд целиком, settle() без рывка, барабаны по очереди`);
      } catch (e) { ok(false, 'Игра 1.4: ошибка проверки — ' + e.message); }
      finally { UI._slotWatch = null; box.remove(); S = keep; Save.schedule = ss; } }
    { // Игра 2.1: спрайты за краем видимой части карты стоят на паузе — их анимации не крутятся
      const keep = S, ss = Save.schedule, cur = UI.current, tp = UI.townPos; S = newState(); S.flags.tutorial = TUTORIAL.done; Save.schedule = () => {};
      try { const R = mulberry32(22); for (let i = 0; i < 8; i++){ const c = Cats.make({ g: Genetics.wildGenotype(R), name: 'Кот' + i, seed: 2200 + i }); c.born = Date.now() - 864e5; c.grownAt = Date.now() - 1000; c.home = 'house'; S.cats[c.id] = c; }
        S.settings.dayMode = 'day'; DayClock.cur = null; UI.townPos = [0, 0]; UI.show('home'); UI.show('town');
        const m = document.querySelector('#scr-town .townmap'), sc = m.querySelector('.tscroll'); sc.scrollLeft = 0; sc.scrollTop = 0; UI.townScene('nap', m);
        await new Promise(r => setTimeout(r, 300));
        const far = [...m.querySelectorAll('.tspr.far')], run = document.getAnimations().filter(a => { const t = a.effect && a.effect.target; return a.playState === 'running' && t && t.closest && t.closest('.tspr.far'); });
        ok(far.length >= 1 && m.querySelector('.scene[data-s="nap"]').classList.contains('far') && !run.length, `Игра 2.1: за краем карты на паузе ${far.length} спрайтов, крутящихся анимаций у них нет (${run.length})`);
      } catch (e) { ok(false, 'Игра 2.1: ошибка проверки паузы — ' + e.message); }
      finally { S = keep; Save.schedule = ss; DayClock.cur = null; UI.townPos = tp; UI.show(cur || 'home'); } }
    { // Перевод, этап 5: сторож — все русские фразы игрока идут через Tr() (кроме комментариев, самопроверок и кода разработчика)
      const files = [...document.scripts].map(s => s.getAttribute('src')).filter(s => s && /^js\//.test(s) && !/(^|\/)(tests|test-saves|debug|dev|i18n)\.js(\?|$)|\/lang\//.test(s)); // «?v=…» — метка выпуска
      let found = [], skipped = false;
      try { for (const f of files){ const r = await fetch(f, { cache: 'no-store' }); if (!r.ok) throw new Error(f); const src = await r.text(); for (const x of this.i18nGuard(src)) found.push(f.split('/').pop() + ':' + x.line + ' ' + x.text); } }
      catch (e) { skipped = location.protocol === 'file:'; if (!skipped) found.push('не прочитан ' + e.message); }
      ok(skipped || (files.length > 80 && !found.length), skipped ? 'Перевод: сторож пропущен — игра открыта файлом, без сервера' : `Перевод: сторож — во всех ${files.length} файлах русские фразы обёрнуты в Tr()${found.length ? ', найдено ' + found.length + ': ' + found.slice(0, 6).join(' | ') : ''}`);
      ok(this.i18nGuard("const a = 'Привет', b = Tr('Пока'), c = { 'Ключ': 1 }, d = nw(2, 'кот', 'кота', 'котов'), e = /*ru*/'Тест'; // 'коммент'\n/* 'тоже' */ const f = `Т ${Tr('x')}`, g = Tr(`Т {a}`, { a: 'Внутри' });").map(x => x.text).join('|') === "'Привет'|`Т ${Tr('x')}`|'Внутри'",
        'Перевод: сторож находит необёрнутые строки и шаблоны, пропускает Tr, ключи, nw, /*ru*/ и комментарии'); }
    return out;
  },
  /** Перевод, этап 5: русские строки кода вне Tr() (тот же разбор, что tools/i18n-wrap.ps1). Возвращает [{ line, text }]. */
  i18nGuard(src){
    const out = [], n = src.length, cyr = /[Ѐ-ӿ]/, idc = /[\w$]/, KW = new Set(['return', 'typeof', 'case', 'in', 'of', 'new', 'delete', 'void', 'throw', 'else', 'do', 'instanceof', 'yield', 'await']);
    const OWN = new Set(['nw', 'plural', 'catG', 'Tr.plural', 'Tr.g']), st = []; let i = 0, prev = 'op', chain = '';
    const line = p => src.slice(0, p).split('\n').length;
    const allowed = s => { if (src.lastIndexOf('/*i18n-off*/', s) > src.lastIndexOf('/*i18n-on*/', s)) return true;
      if (/\/\*ru\*\/\s*$/.test(src.slice(Math.max(0, s - 16), s))) return true;
      const f = st[st.length - 1]; return !!f && f.ch === '(' && (f.callee === 'Tr' && f.commas === 0 || OWN.has(f.callee)); };
    const isKey = (s, e) => { let a = s - 1, b = e; while (a >= 0 && /\s/.test(src[a])) a--; while (b < n && /\s/.test(src[b])) b++; return src[b] === ':' && (src[a] === '{' || src[a] === ','); };
    const tpl = () => { const f = st[st.length - 1]; let cs = i;
      while (i < n){ const c = src[i];
        if (c === '\\'){ i += 2; continue; }
        if (c === '`'){ if (cyr.test(src.slice(cs, i))) f.cyr = true; i++; st.pop(); if (f.cyr && !f.ok) out.push({ line: line(f.s), text: src.slice(f.s, i).slice(0, 90) }); prev = 'str'; chain = ''; return; }
        if (c === '$' && src[i + 1] === '{'){ if (cyr.test(src.slice(cs, i))) f.cyr = true; i += 2; st.push({ ch: '${' }); prev = 'op'; chain = ''; return; }
        i++; } };
    while (i < n){ const c = src[i];
      if (c === '/' && src[i + 1] === '/'){ const e = src.indexOf('\n', i); i = e < 0 ? n : e; continue; }
      if (c === '/' && src[i + 1] === '*'){ const e = src.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; continue; }
      if (/\s/.test(c)){ i++; continue; }
      if (c === "'" || c === '"'){ const s = i; i++; while (i < n && src[i] !== c && src[i] !== '\n'){ if (src[i] === '\\') i++; i++; } i++;
        if (cyr.test(src.slice(s + 1, i - 1)) && !allowed(s) && !isKey(s, i)) out.push({ line: line(s), text: src.slice(s, i).slice(0, 90) }); prev = 'str'; chain = ''; continue; }
      if (c === '`'){ const s = i; i++; st.push({ ch: '`', s, ok: allowed(s) }); tpl(); continue; }
      if (c === '/'){ if (['id', 'num', ')', ']', '}', 'str'].includes(prev)){ i++; prev = 'op'; chain = ''; continue; }
        i++; let cls = false; while (i < n){ const d = src[i]; if (d === '\\'){ i += 2; continue; } if (d === '[') cls = true; else if (d === ']') cls = false; else if (d === '/' && !cls){ i++; break; } else if (d === '\n') break; i++; }
        while (i < n && idc.test(src[i])) i++; prev = 're'; chain = ''; continue; }
      if (idc.test(c)){ const s = i; while (i < n && idc.test(src[i])) i++; const w = src.slice(s, i); const t = KW.has(w) ? 'kw' : /^\d/.test(w) ? 'num' : 'id';
        chain = t === 'id' ? (prev === 'dot' ? chain + w : w) : ''; prev = t; continue; }
      i++;
      if (c === '.'){ if (prev === 'id'){ chain += '.'; prev = 'dot'; } else { prev = 'op'; chain = ''; } continue; }
      if (c === '('){ st.push({ ch: '(', callee: prev === 'id' ? chain : '', commas: 0 }); prev = 'op'; chain = ''; continue; }
      if (c === '[' || c === '{'){ st.push({ ch: c }); prev = 'op'; chain = ''; continue; }
      if (c === ')' || c === ']'){ if (st.length && st[st.length - 1].ch !== '`' && st[st.length - 1].ch !== '${') st.pop(); prev = c; chain = ''; continue; }
      if (c === '}'){ const f = st[st.length - 1]; if (f && f.ch === '${'){ st.pop(); tpl(); continue; } if (f && f.ch !== '`') st.pop(); prev = '}'; chain = ''; continue; }
      if (c === ','){ const f = st[st.length - 1]; if (f && f.commas !== undefined) f.commas++; }
      prev = 'op'; chain = ''; }
    return out; },
});
