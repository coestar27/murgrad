/* =====================================================================
   6. РАЗВЕДЕНИЕ И РОДОСЛОВНЫЕ — этап 2
   (скрещивание, помёт 1–2 (дополнение 1), мутации, праздник раскрытия рецессива, авто-отметка носителей,
    ветеринар, блокнот гипотез, честный предпросмотр пары, родословная)
   ===================================================================== */
const Breeding = {
  canBreed(cat){ return !!cat && (cat.home === 'house' || cat.home === 'guest' || cat.home === 'town') && Cats.isGrown(cat) && !Cats.busy(cat); }, // правки 1.1: занятый кот (экспедиция, гости) не скрещивается
  tutorialActive(){ return S.flags.tutorial < TUTORIAL.done; },
  /** Скрещивание: помёт по настоящим генотипам. Выход: котята, раскрытые тайны, первые проявления (для праздника). */
  breed(aId, bId){
    const A = Cats.get(aId), B = Cats.get(bId);
    const busy = A && A !== B && (Cats.busyError(A) || (B && Cats.busyError(B))); if (busy) return busy;
    if (!A || !B || A === B || !this.canBreed(A) || !this.canBreed(B)) return null;
    if (!Places.canBreed()) return { error: Places.noRoomText };
    const R = Math.random, tut = this.tutorialActive(), friends = Rel.kind(A, B) === 'friends', now = Date.now();
    const n = Genetics.litterSize(R, tut, friends ? CONFIG.litter.friendWeights : CONFIG.litter.weights);
    const kittens = [], reveals = [], firsts = [];
    for (let i = 0; i < n; i++){
      const { g } = Genetics.makeKittenGenotype(A.g, B.g, R);
      const mins = CONFIG.growMinutes.min + R() * (CONFIG.growMinutes.max - CONFIG.growMinutes.min);
      const k = Cats.add(Cats.make({ g, name: Cats.freeName(), parents: [A.id, B.id], gen: Math.max(A.gen, B.gen) + 1, origin: 'born',
        grownAt: tut || Dev.on() ? 0 : Math.round(now + mins * 60000) }));
      const fa = Social.lineFrom(A, B); if (fa) k.fa = fa;
      const mo = A.myth || B.myth || A.mythOf || B.mythOf; if (mo) k.mythOf = mo; // отметка в родословной «потомок Звёздного Странника» (облик не наследуется)
      kittens.push(k); const rv = this.markCarriers(k); reveals.push(...rv); firsts.push(...Codex.observe(k));
      Album.add('birth', k, Album.birthNote(k, A, B, rv));
    }
    Cats.grow(A, 'lt'); Cats.grow(B, 'lt'); if (!tut) Dynasty.add('birth', kittens.length); // дополнение 2: помёт — шаг взросления
    Orders.checkBreed(kittens);
    if (!Rel.kin(A, B)) Rel.add(A, B, CONFIG.rel.breed);
    Save.schedule();
    return { kittens, reveals, firsts, parents: [A, B], friends };
  },
  /** Единственный вывод, который игра делает сама: у котёнка проявился рецессив (он точно гомозиготен) →
      оба родителя отмечаются носителями. Возвращает новые раскрытые факты. */
  markCarriers(kitten){
    const out = []; if (!kitten.parents) return out;
    const ph = Cats.pheno(kitten);
    for (const gid of GENE_IDS){
      const f = Genetics.certainAlleles(Genetics.candidates(gid, ph[gid]));
      if (f.length !== 2 || f[0] !== f[1]) continue;
      const a = f[0];
      for (const pid of kitten.parents){ const P = pid && Cats.get(pid); if (!P) continue;
        if (!containsMultiset(P.g[gid], [a])) continue;          // редкий случай: аллель пришёл мутацией, родитель не носитель
        if (containsMultiset(Know.certain(P, gid), [a])) continue; // уже было известно
        Know.addFact(P, gid, a); out.push({ cat: P, gid, allele: a, kitten }); }
    }
    return out;
  },
};
/* Родословная: дерево до бабушек и дедушек. Показывает только то, что знает игрок. */
const Pedigree = {
  tree(cat, depth = 2){ if (!cat) return null;
    return { cat, parents: depth > 0 && cat.parents ? cat.parents.map(id => this.tree(id && Cats.get(id), depth - 1)) : [null, null] }; },
  /** Известно ли игроку, что кот несёт аллель (по фенотипу и фактам) — для подсветки пути гена. */
  knownCarrier(cat, gid, a){ return containsMultiset(Know.certain(cat, gid), [a]); },
  /** Не проявленные, но известные аллели — «носитель: …». */
  carried(cat){ const ph = Cats.pheno(cat), out = [];
    for (const gid of GENE_IDS){ const info = Genetics.phenoInfo(gid, ph[gid]), shown = GENES[gid].alleles[ph[gid]] ? [ph[gid]] : [info.a, info.b];
      for (const a of Know.certain(cat, gid)) if (!shown.includes(a) && a !== 'none') out.push({ gid, a }); }
    return out; },
};

