/* «Мечта заводчика». Пункт 19: вынесено из systems/yadro.js без изменений поведения. */
/* ===== Ядро 6: «Мечта заводчика» =====
   Игрок выбирает 1–5 признаков (только уже встреченные в Котопедии). Всё считается ТОЛЬКО через playerView (облик + факты + по желанию догадки):
   одинаковые сведения → одинаковый ответ при любом скрытом генотипе. Состояние — необязательное поле S.dream = { t: {ген: признак}, at, n }. */
DYN_LABELS.dream = Tr('исполненная мечта заводчика');
const Dream = {
  st(){ if (!S) return null; if (!isObj(S.dream)) S.dream = { n: 0 }; return S.dream; },
  target(){ const d = S && isObj(S.dream) ? S.dream : null; return d && isObj(d.t) && Object.keys(d.t).length ? d.t : null; },
  /** Какие признаки можно загадать: виденные в Котопедии (у черт — только сама черта, не «без черты»). */
  choices(gid){ const G = GENES[gid]; if (!G || (G.kind !== 'look' && G.kind !== 'trait')) return [];
    return Genetics.phenoIds(gid).filter(p => !(G.kind === 'trait' && p === 'none') && S.codex && S.codex.genes[gid + ':' + p]); },
  set(t){ if (!isObj(t)) return { error: Tr('Пустая мечта.') }; const clean = {};
    for (const [g, p] of Object.entries(t)){ if (!Object.prototype.hasOwnProperty.call(GENES, g) || !this.choices(g).includes(p)) continue; clean[g] = p; }
    const n = Object.keys(clean).length; if (!n) return { error: Tr('Выбери хотя бы один признак.') }; if (n > BALANCE.core.dream.max) return { error: Tr(`Не больше {a}.`, { a: nw(BALANCE.core.dream.max, 'признака', 'признаков', 'признаков') }) };
    const d = this.st(); d.t = clean; d.at = Date.now(); Save.schedule(); return { ok: true }; },
  clear(){ const d = this.st(); delete d.t; delete d.at; Save.schedule(); },
  /** Совпадение кота с мечтой — только по облику. */
  match(cat, t = this.target()){ if (!cat || !t) return 0; const ph = Cats.pheno(cat); return Object.entries(t).filter(([g, p]) => ph[g] === p).length; },
  mine(){ return Cats.list().filter(c => (c.home === 'house' || c.home === 'town') && !c.myth); },
  /** Лучший свой кот (по числу совпавших признаков); fulfilled — кот, у которого есть всё. */
  progress(t = this.target()){ if (!t) return null; const need = Object.keys(t).length; let best = null, bn = -1;
    for (const c of this.mine()){ const m = this.match(c, t); if (m > bn){ bn = m; best = c; } } return { need, have: Math.max(0, bn), best, done: bn === need ? best : null }; },
  /** Шанс, что котёнок пары получит признак p гена g — по вариантам генотипов из playerView. */
  geneChance(va, vb, g, p, A, B){ const a = va.genes[g], b = vb.genes[g]; if (a.contradiction || b.contradiction) return { p: 0, lo: 0, hi: 0, sure: false };
    let prev = null; if (g === 'color' && typeof Adv !== 'undefined' && Adv.on() && A && B && !A.myth && !B.myth){ prev = Adv._prev; Adv._prev = { motherA: Adv.sex(A) === 'f' }; }
    try { const L = Genetics.previewGene(g, a.options, b.options), x = L.find(e => e.pheno === p); return { p: x ? x.p : 0, lo: x ? x.lo : 0, hi: x ? x.hi : 0, sure: a.precise && b.precise }; }
    finally { if (prev !== null || (g === 'color' && typeof Adv !== 'undefined' && Adv.on())) Adv._prev = prev; } },
  pairChance(A, B, t = this.target(), cache = {}){ const v = c => cache[c.id] || (cache[c.id] = playerView(c, { useHypo: !!(S.settings && S.settings.useHypo) }));
    const va = v(A), vb = v(B); let p = 1, lo = 1, hi = 1; const genes = {};
    for (const [g, ph] of Object.entries(t)){ const r = this.geneChance(va, vb, g, ph, A, B); genes[g] = r; p *= r.p; lo *= r.lo; hi *= r.hi; }
    return { p, lo, hi, genes }; },
  /** Пары для мечты: все взрослые свои коты (и гости), кто может скрещиваться; лучшие — по шансу. */
  pairs(t = this.target(), top = 3){ if (!t) return []; const cats = Cats.list().filter(c => Breeding.canBreed(c) && !Cats.busy(c)), cache = {}, out = [];
    for (let i = 0; i < cats.length; i++) for (let j = i + 1; j < cats.length; j++){ const A = cats[i], B = cats[j];
      if (typeof Adv !== 'undefined' && Adv.pairError(A, B)) continue; const r = this.pairChance(A, B, t, cache); if (r.hi > 0) out.push({ A, B, ...r }); }
    return out.sort((x, y) => y.p - x.p || y.hi - x.hi || (x.A.name + x.B.name).localeCompare(y.A.name + y.B.name)).slice(0, top); },
  /** Что узнать, чтобы прогноз стал точнее: неточные гены мечты у котов лучшей пары. Подсказка — как узнать (без раскрытия ответа). */
  advice(pair, t = this.target()){ if (!pair) return []; const out = [];
    for (const c of [pair.A, pair.B]){ const v = playerView(c), may = [], vague = [];
      for (const g of Object.keys(t)){ const x = v.genes[g]; if (x.precise || x.contradiction) continue;
        if (GENES[g].alleles[t[g]] && x.options.some(o => o.a === t[g] || o.b === t[g]) && v.pheno[g] !== t[g]) may.push('«' + Genetics.phenoInfo(g, t[g]).name + '»'); else vague.push('«' + GENES[g].name + '»'); }
      if (may.length) out.push({ cat: c, text: Tr(`{name} может носить скрыто: {a}.`, { name: c.name, a: may.join(', ') }) });
      if (vague.length) out.push({ cat: c, text: Tr(`{name}: {a} — известно не до конца.`, { name: c.name, a: vague.join(', ') }) }); }
    if (out.length) out.push({ cat: null, text: Tr('Как узнать: скрести кота с тем, у кого признак виден, и посмотри на котят — или сходи к ветеринару (талон или монеты).') });
    return out; },  /** План на несколько поколений — только по видимому и известному. */
  plan(t = this.target()){ if (!t) return []; const cats = this.mine(), steps = [];
    const shows = g => cats.filter(c => Cats.pheno(c)[g] === t[g]), carries = g => cats.filter(c => GENES[g].alleles[t[g]] && Know.certain(c, g).includes(t[g]) && Cats.pheno(c)[g] !== t[g]);
    const missing = Object.keys(t).filter(g => !shows(g).length && !carries(g).length);
    if (missing.length) steps.push(Tr(`Найти кота с признаками: {a}. Загляни к бродячим котам в городе, в заказы и к друзьям — или скрещивай котов, которые могут быть носителями.`, { a: missing.map(g => Genetics.phenoInfo(g, t[g]).name.toLowerCase()).join(', ') }));
    const recessive = Object.keys(t).filter(g => carries(g).length && !shows(g).length);
    if (recessive.length) steps.push(Tr(`Признаки {a} пока только у носителей: скрести двух носителей (или носителя с котом, у которого признак виден) — признак проявится у части котят.`, { a: recessive.map(g => '«' + Genetics.phenoInfo(g, t[g]).name + '»').join(', ') }));
    if (Object.keys(t).length > 1) steps.push(Tr('Собирай признаки по частям: оставляй котят, у которых видно больше признаков мечты, и скрещивай их между собой.'));
    steps.push(Tr('Когда в одном коте соберутся все признаки — мечта исполнится.')); return steps; },
  /** Сколько помётов в среднем до первого нужного котёнка (помёт ≈ 1,55 котёнка). */
  litters(p){ if (!(p > 0)) return Infinity; const k = 1 + CONFIG.litter.weights[2]; return Math.max(1, Math.round(1 / (1 - Math.pow(1 - p, k)))); },
  /** Награда за исполненную мечту: опыт и монеты; мечта очищается, можно ставить новую. */
  claim(){ const pr = this.progress(); if (!pr || !pr.done) return { error: Tr('Мечта ещё не исполнилась.') }; const d = this.st(), n = Object.keys(d.t).length, coins = BALANCE.core.dream.coins + BALANCE.core.dream.perTrait * n;
    Economy.addCoins(coins); Dynasty.add('dream'); d.n = (d.n || 0) + 1; const cat = pr.done; Album.add('dream', cat, Tr(`Мечта заводчика исполнилась: {name}!`, { name: cat.name })); this.clear(); return { ok: true, coins, cat }; },
  valid(d){ if (d == null) return true; if (!isObj(d) || Object.keys(d).some(k => !['t', 'at', 'n'].includes(k))) return false;
    if (d.n != null && !isInt(d.n, 0, 99999)) return false; if (d.at != null && !isNum(d.at, 0, 1e15)) return false;
    if (d.t != null){ if (!isObj(d.t) || Object.keys(d.t).length > BALANCE.core.dream.max) return false;
      for (const [g, p] of Object.entries(d.t)) if (!Object.prototype.hasOwnProperty.call(GENES, g) || typeof p !== 'string' || !Genetics.phenoIds(g).includes(p)) return false; }
    return true; },
};
Feed.add(() => { const pr = Dream.progress(); return pr && pr.done ? { key: 'dream', icon: '🌟', title: Tr('Мечта исполнилась!'), text: Tr(`{name} — тот самый кот. Забери награду.`, { name: pr.done.name }), tab: 'breed', go: () => UI.show('breed') } : null; });
