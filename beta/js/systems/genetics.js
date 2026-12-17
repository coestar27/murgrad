/* =====================================================================
   2. ГЕНЕТИЧЕСКИЙ ДВИЖОК
   Вход: генотип {geneId:[a,b]}. Выход: фенотип {geneId:phenoId}.
   Прогноз для игрока строится только из фенотипа и фактов — без генотипа.
   ===================================================================== */
function mulberry32(a){ a >>>= 0; return function(){ a = (a + 0x6D2B79F5) >>> 0; let t = a;
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function pickWeighted(obj, rng){ let tot = 0; for (const k in obj) tot += obj[k]; let r = rng() * tot;
  for (const k in obj){ r -= obj[k]; if (r < 0) return k; } return Object.keys(obj).pop(); }

const Genetics = {
  alleleIds(gid){ return Object.keys(GENES[gid].alleles); },
  isAllele(gid, a){ return !!(GENES[gid] && Object.prototype.hasOwnProperty.call(GENES[gid].alleles, a)); },
  /** Нормированная базовая частота аллеля (мутантам — крошечная, чтобы прогноз не делил на ноль). */
  freq(gid, a){
    const al = GENES[gid].alleles; let tot = 0;
    for (const k in al) tot += al[k].mutant ? CONFIG.mutantFreq : al[k].freq;
    return (al[a].mutant ? CONFIG.mutantFreq : al[a].freq) / tot;
  },
  /** Фенотип одного гена по паре аллелей. */
  phenoOf(gid, a, b){
    const G = GENES[gid];
    if (G.combos) for (const c of G.combos) if ((c.a===a && c.b===b) || (c.a===b && c.b===a)) return c.id;
    const ra = G.alleles[a].rank, rb = G.alleles[b].rank;
    if (ra === rb) return a < b ? a : b; // равные ранги: место для кодоминирования (сейчас таких нет)
    return ra > rb ? a : b;
  },
  phenotypeOf(g){ const p = {}; for (const gid of GENE_IDS) p[gid] = this.phenoOf(gid, g[gid][0], g[gid][1]); return p; },
  /** Описание варианта фенотипа: аллель или особое сочетание. */
  phenoInfo(gid, pid){ const G = GENES[gid]; if (G.alleles[pid]) return G.alleles[pid];
    return (G.combos || []).find(c => c.id === pid) || null; },
  /** Все возможные варианты фенотипа гена. */
  phenoIds(gid){ return [...this.alleleIds(gid), ...(GENES[gid].combos || []).map(c => c.id)]; },
  isVisibleMutation(gid, pid){ const i = this.phenoInfo(gid, pid); return !!(i && i.mutant); },
  actionsOf(pheno){ const s = new Set();
    for (const gid of GENE_IDS){ const i = this.phenoInfo(gid, pheno[gid]); if (i && i.grants) i.grants.forEach(x => s.add(x)); }
    const b = this.breedOf(pheno); if (b) b.grants.forEach(x => s.add(x));
    return [...s]; },
  breedOf(pheno){ return BREEDS.find(b => Object.entries(b.need).every(([g, v]) => pheno[g] === v)) || null; },
  /** Случайный «дикий» генотип по частотам популяции (стартовые и бродячие коты). */
  randomGenotype(rng){ const g = {};
    for (const gid of GENE_IDS){ const w = {}; for (const a of this.alleleIds(gid)) if (!GENES[gid].alleles[a].mutant) w[a] = GENES[gid].alleles[a].freq;
      g[gid] = [pickWeighted(w, rng), pickWeighted(w, rng)]; }
    return g; },
  /** Число проявленных черт-действий по генотипу (для правила «минимум одна черта» у новых котов). */
  traitCount(g){ return TRAIT_GENES.filter(gid => this.phenoOf(gid, g[gid][0], g[gid][1]) !== 'none').length; },
  /** «Дикий» кот для старта, бродяг, подарков и казино: частоты популяции, но не меньше CONFIG.wildMinTraits черт.
      fix(g) — что задать поверх (например, нужный для заказа признак); генотип перебирается заново, пока правило не выполнится. */
  wildGenotype(rng, fix){ let g = null;
    for (let t = 0; t < 60; t++){ g = this.randomGenotype(rng); if (fix) fix(g); if (this.traitCount(g) >= CONFIG.wildMinTraits) return g; }
    return g; },
  /** Совместимые генотипы для известного фенотипа и известных аллелей (мультимножество known).
      Вес — условная частота генотипа среди котов с таким фенотипом (Харди–Вайнберг, нормировано).
      Пустой список = факты/гипотезы противоречат фенотипу.
      Скрытые мутантные аллели в логике игрока не предполагаются (иначе «проявился рецессив → гомозигота» никогда
      не было бы верным): мутант учитывается, только если он проявлен или уже раскрыт фактом. Редкий скрытый мутант —
      это будущая «семейная тайна», а не ошибка. Факты при этом всегда правдивы. */
  candidates(gid, pid, known = []){
    const ids = this.alleleIds(gid), out = []; let tot = 0;
    for (let i = 0; i < ids.length; i++) for (let j = i; j < ids.length; j++){
      const a = ids[i], b = ids[j];
      if (this.phenoOf(gid, a, b) !== pid) continue;
      if (!containsMultiset([a, b], known)) continue;
      const hiddenMut = x => GENES[gid].alleles[x].mutant && x !== pid && !known.includes(x);
      if (hiddenMut(a) || hiddenMut(b)) continue;
      const w = this.freq(gid, a) * this.freq(gid, b) * (a === b ? 1 : 2);
      out.push({ a, b, w }); tot += w;
    }
    out.forEach(c => c.w /= tot);
    return out;
  },
  /** Аллели, которые точно есть у кота (пересечение всех совместимых вариантов). */
  certainAlleles(cands){
    if (!cands.length) return [];
    let acc = countMap([cands[0].a, cands[0].b]);
    for (const c of cands.slice(1)){ const m = countMap([c.a, c.b]); for (const k in acc) acc[k] = Math.min(acc[k], m[k] || 0); }
    const res = []; for (const k in acc) for (let i = 0; i < acc[k]; i++) res.push(k); return res;
  },
  /** Наследование: каждый родитель независимо по каждому гену отдаёт один из двух аллелей (50/50). */
  inheritGenotype(ga, gb, rng){ const g = {};
    for (const gid of GENE_IDS) g[gid] = [ga[gid][rng() < .5 ? 0 : 1], gb[gid][rng() < .5 ? 0 : 1]];
    return g; },
  /** Мутация: с шансом CONFIG.mutationChance меняется ОДИН аллель ОДНОГО гена (любой из двух) на мутантный из MUTATIONS. */
  applyMutation(g, rng, chance = CONFIG.mutationChance){
    if (rng() >= chance) return null;
    const gid = pickWeighted(Object.fromEntries(Object.entries(MUTATIONS).map(([k, v]) => [k, v.weight])), rng);
    const slot = rng() < .5 ? 0 : 1, to = pickWeighted(MUTATIONS[gid].to, rng), from = g[gid][slot];
    g[gid] = slot ? [g[gid][0], to] : [to, g[gid][1]];
    return { gid, slot, from, to };
  },
  litterSize(rng, tutorial = false, weights = CONFIG.litter.weights){ return tutorial ? CONFIG.litter.tutorial : +pickWeighted(weights, rng); },
  /** Котёнок по настоящим генотипам родителей (только для симуляции, не для интерфейса). */
  makeKittenGenotype(ga, gb, rng, chance){ const g = this.inheritGenotype(ga, gb, rng); return { g, mutation: this.applyMutation(g, rng, chance) }; },
  /** Точный перебор для известных генотипов: 4 равновероятные комбинации → распределение фенотипа (без мутаций). */
  exactGene(gid, pa, pb){ const d = {};
    for (const a of pa) for (const b of pb){ const ph = this.phenoOf(gid, a, b); d[ph] = (d[ph] || 0) + .25; }
    return d; },
  /** Прогноз гена по ВАРИАНТАМ генотипов родителей (из playerView: options с весами) — без доступа к настоящему генотипу.
      Возвращает [{pheno, p, lo, hi}]: p — оценка по условным частотам, lo..hi — разброс по правдоподобным вариантам. */
  previewGene(gid, optsA, optsB){
    const est = {}, cases = [];
    for (const A of optsA) for (const B of optsB){
      const d = this.exactGene(gid, [A.a, A.b], [B.a, B.b]), w = A.p * B.p;
      for (const k in d) est[k] = (est[k] || 0) + w * d[k];
      if (A.p >= CONFIG.previewMinWeight && B.p >= CONFIG.previewMinWeight) cases.push(d);
    }
    if (!cases.length) cases.push(est);
    return Object.keys(est).filter(k => est[k] > 1e-6).map(k => ({ pheno: k, p: est[k],
      lo: Math.min(...cases.map(d => d[k] || 0)), hi: Math.max(...cases.map(d => d[k] || 0)) }))
      .sort((x, y) => y.p - x.p);
  },
  /** Прогноз пары: вход — два playerView (сведения игрока), выход — по каждому гену варианты с вероятностями,
      точность и шанс редкого котёнка (детерминированная выборка: одинаковые сведения → одинаковый прогноз). */
  previewPair(va, vb){
    const genes = {}; let precise = true;
    for (const gid of GENE_IDS){
      const A = va.genes[gid], B = vb.genes[gid];
      const list = (A.contradiction || B.contradiction) ? null : this.previewGene(gid, A.options, B.options);
      const exact = A.precise && B.precise;
      if (!exact) precise = false;
      genes[gid] = { list: list || [], exact, contradiction: !list };
    }
    // шанс редкого (и выше) котёнка: выборка из распределений генов, генератор с фиксированным зерном
    const R = mulberry32(0x5EED), N = CONFIG.previewSamples; let rare = 0, legend = 0;
    for (let i = 0; i < N; i++){ const ph = {};
      for (const gid of GENE_IDS){ const L = genes[gid].list; if (!L.length){ ph[gid] = va.pheno[gid]; continue; }
        let r = R(), k = L[L.length - 1].pheno; for (const x of L){ r -= x.p; if (r < 0){ k = x.pheno; break; } } ph[gid] = k; }
      const t = rarityOf(ph).tier; if (t === 'rare' || t === 'legendary') rare++; if (t === 'legendary') legend++; }
    return { genes, precise, rare: rare / N, legendary: legend / N, mutation: CONFIG.mutationChance };
  },
};
function countMap(arr){ const m = {}; arr.forEach(x => m[x] = (m[x] || 0) + 1); return m; }
function containsMultiset(pair, need){ const m = countMap(pair); for (const x of need){ if (!m[x]) return false; m[x]--; } return true; }

/* Редкость — только по фенотипу (скрытые аллели не участвуют). */
function rarityOf(pheno){
  let score = 0; const why = [];
  for (const gid of GENE_IDS){ const i = Genetics.phenoInfo(gid, pheno[gid]); if (!i) continue;
    const pts = (RARITY.points[i.rarity] || 0) + (i.mutant ? RARITY.visibleMutation : 0);
    if (pts){ score += pts; why.push((i.mutant ? Tr('мутация «') + i.name + '»' : i.name) + ' +' + pts); } }
  for (const c of RARITY.combos) if (Object.entries(c.need).every(([g, v]) => pheno[g] === v)){ score += c.pts; why.push(Tr('сочетание «') + c.name + '» +' + c.pts); }
  const breed = Genetics.breedOf(pheno); if (breed){ const bp = breed.pts || RARITY.breed; score += bp; why.push((breed.legendary ? Tr('легендарная порода «') : Tr('порода «')) + breed.name + '» +' + bp); }
  let tier = RARITY.tiers[0]; for (const t of RARITY.tiers) if (score >= t.min) tier = t;
  return { tier: tier.id, name: tier.name, score, breed: breed ? breed.id : null, why };
}

