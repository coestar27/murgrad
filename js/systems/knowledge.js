const Wait = {
  add(cat, why){ cat.home = 'house'; cat.wait = why || 'gift'; if (Dev.on()) cat.dev = 1;
    if (Places.free() > 0 && !Breeding.tutorialActive()){ delete cat.wait; Cats.add(cat); Codex.observe(cat); Album.add('home', cat, Tr(`{name} {a} в кошатник.`, { name: cat.name, a: catG(cat, 'заселился', 'заселилась') })); Orders.checkBreed([cat], 900); return 'home'; }
    S.wait.push(cat); if (S.wait.length > CONFIG.waitMax) S.wait.shift().home = 'house'; Save.schedule(); return 'wait'; },
  letIn(id){ const c = S.wait.find(x => x.id === id); if (!c) return null; if (Places.free() < 1) return { error: Places.noRoomText };
    S.wait = S.wait.filter(x => x !== c); delete c.wait; c.born = Date.now(); Cats.add(c); Codex.observe(c); Album.add('home', c, Tr(`{name} {a} места и заселился в кошатник.`, { name: c.name, a: catG(c, 'дождался', 'дождалась') })); Orders.checkBreed([c], 900); Save.schedule(); return c; },
};

/* Знания игрока: факты (ветеринар, авто-отметка носителей) и проверка гипотез блокнота.
   Факт всегда правдив (он берётся из настоящего генотипа в момент раскрытия). */
const Know = {
  /** Аллели, которые игрок знает наверняка (из фенотипа + фактов). */
  certain(cat, gid){ return Genetics.certainAlleles(Genetics.candidates(gid, Cats.pheno(cat)[gid], Cats.facts(cat, gid))); },
  fullyKnown(cat, gid){ return this.certain(cat, gid).length === 2; },
  addFact(cat, gid, a){ cat.know[gid] = { a: [...Cats.facts(cat, gid), a] }; Notebook.verify(cat, gid); Save.schedule(); },
  /** Ветеринар раскрывает оба аллеля гена за монеты. */
  vet(cat, gid){
    if (this.fullyKnown(cat, gid)) return { error:Tr('Тут и так всё известно.') };
    if (S.coins < CONFIG.vetPrice) return { error:Tr(`Нужно {a}. Заказы помогут!`, { a: nw(CONFIG.vetPrice, 'монета', 'монеты', 'монет') }) };
    Economy.addCoins(-CONFIG.vetPrice);
    cat.know[gid] = { a: cat.g[gid].slice() };
    const r = Notebook.verify(cat, gid); Save.schedule(); return { ok:true, hypo:r };
  },
};
/* Блокнот: гипотезы игрока. Никогда не считаются фактами; в прогнозе — только при включённом переключателе. */
const Notebook = {
  set(cat, gid, a, sure, note){ (S.notebook[cat.id] = S.notebook[cat.id] || {})[gid] = { a, sure: !!sure, note: sanitizeText(note, CONFIG.limits.note) }; Save.schedule(); },
  clear(cat, gid){ const n = S.notebook[cat.id]; if (n){ delete n[gid]; if (!Object.keys(n).length) delete S.notebook[cat.id]; } Save.schedule(); },
  /** Варианты для догадки по «?»: аллели, совместимые с фенотипом и фактами (мутанты — только уже встреченные в Котопедии). */
  choices(cat, gid){ const pid = Cats.pheno(cat)[gid], cands = Genetics.candidates(gid, pid, Cats.facts(cat, gid)), cert = Know.certain(cat, gid), set = new Set();
    for (const c of cands) for (const x of Genetics.alleleIds(gid)) if (containsMultiset([c.a, c.b], [...cert, x])) set.add(x);
    return [...set].filter(x => !GENES[gid].alleles[x].mutant || Codex.seenAllele(gid, x)); },
  /** Проверка гипотезы по фактам: подтвердилась → «Знаток», опровергнута → мягко стираем. */
  verify(cat, gid){ const h = Cats.hypo(cat, gid); if (!h) return null;
    const pid = Cats.pheno(cat)[gid], facts = Cats.facts(cat, gid);
    if (containsMultiset(Know.certain(cat, gid), [h.a])){ this.clear(cat, gid); S.flags.expert = (S.flags.expert || 0) + 1;
      UI.toast(Tr(`Знаток! {name}: догадка подтвердилась`, { name: cat.name })); return 'confirmed'; }
    if (!Genetics.candidates(gid, pid, [...facts, h.a]).length){ this.clear(cat, gid); UI.toast(Tr(`{name}: догадка не подтвердилась — бывает!`, { name: cat.name })); return 'refuted'; }
    return null; },
};

/** ЕДИНСТВЕННЫЙ путь данных о коте в интерфейс. Генотип сюда не попадает.
    Одинаковые фенотип + факты + гипотезы → одинаковый результат при любом скрытом генотипе. */
function playerView(cat, { useHypo = false } = {}){
  const pheno = Cats.pheno(cat), genes = {};
  for (const gid of GENE_IDS){
    const pid = pheno[gid], facts = Cats.facts(cat, gid), hy = Cats.hypo(cat, gid);
    const factCands = Genetics.candidates(gid, pid, facts);
    const certain = Genetics.certainAlleles(factCands);
    // ячейки: сначала проявленные аллели, затем остальные известные, затем «?»
    const info = Genetics.phenoInfo(gid, pid);
    const expressed = GENES[gid].alleles[pid] ? [pid] : [info.a, info.b];
    const rest = certain.slice(); const slots = [];
    for (const a of expressed){ const i = rest.indexOf(a); if (i >= 0){ rest.splice(i, 1); slots.push({ allele:a, state:'shown' }); } }
    rest.sort((x, y) => GENES[gid].alleles[y].rank - GENES[gid].alleles[x].rank).forEach(a => slots.push({ allele:a, state:'known' }));
    while (slots.length < 2) slots.push({ allele: (hy && slots.length === 1) ? hy.a : null, state: (hy && slots.length === 1) ? 'hypo' : 'unknown', sure: hy ? !!hy.sure : undefined });
    const cands = useHypo && hy ? Genetics.candidates(gid, pid, [...facts, hy.a]) : factCands;
    genes[gid] = { pheno: pid, phenoName: info.name, slots: slots.slice(0, 2), precise: cands.length === 1,
      options: cands.map(c => ({ a:c.a, b:c.b, p:c.w })), contradiction: cands.length === 0 };
  }
  return { id: cat.id, name: cat.name, seed: cat.seed, char: cat.char, quirk: cat.quirk, owner: cat.owner,
    origin: cat.origin, home: cat.home, grownAt: cat.grownAt, pheno, genes, myth: cat.myth || null,
    // мифический кот: уровень «Мифический» и способность — от самого кота (не от генов, по наследству не передаются)
    rarity: cat.myth && MYTHS[cat.myth] ? { ...rarityOf(pheno), tier: 'mythic', name: Tr('Мифический'), why: [mythWhen(cat.myth, true)] } : rarityOf(pheno),
    actions: cat.myth && MYTHS[cat.myth] ? [...new Set([...Genetics.actionsOf(pheno), ...MYTHS[cat.myth].grants])] : Genetics.actionsOf(pheno) };
}

