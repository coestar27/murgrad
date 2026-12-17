/* Продвинутая генетика (пол, сцепленный с полом окрас). Пункт 19: вынесено из systems/wave6.js без изменений поведения. */
/* Этап 6 (ночь 16.12): волна 6 «Глубина и долгая игра».
   - Adv: режим «Продвинутая генетика» (по желанию): пол котов, рыжий окрас сцеплен с полом, трёхцветные — почти только кошки.
   - Ach: достижения по 7 категориям и титулы рядом с именем.
   - Prestige: «Новая династия» после 50-го уровня — коты, монеты и всё нажитое остаются.
   Необязательные поля: cat.sex ('m'/'f'), S.settings.advGen (true), S.ach = { got:{id:время}, title }, S.dyn.pr (число новых династий). */
const Adv = {
  OG: ['orange', 'cream'], // «рыжая» группа окраса — сцеплена с полом (в обычном режиме ведёт себя как раньше)
  on(){ return !!(typeof S !== 'undefined' && S && S.settings && S.settings.advGen === true); },
  set(v){ if (v) S.settings.advGen = true; else delete S.settings.advGen; Save.schedule(); },
  /** Пол кота: записанный (котята, родившиеся в продвинутом режиме) или постоянный по id. Черепаховые без записи — кошки. */
  sex(cat){ if (!cat) return 'f'; if (cat.sex === 'm' || cat.sex === 'f') return cat.sex;
    const c = cat.g && cat.g.color, tort = c && c[0] !== c[1] && (this.OG.includes(c[0]) !== this.OG.includes(c[1]));
    if (tort) return 'f'; return W3.hash(String(cat.id)) % 2 ? 'm' : 'f'; },
  sign(cat){ return this.on() && cat && !cat.myth ? (this.sex(cat) === 'm' ? ' ♂' : ' ♀') : ''; },
  word(cat){ return this.sex(cat) === 'm' ? Tr('кот') : Tr('кошка'); },
  pairError(A, B){ if (!this.on() || !A || !B) return null; if (A.myth || B.myth) return null; return this.sex(A) === this.sex(B) ? Tr('В продвинутой генетике нужны кот и кошка.') : null; },
  /** Котик-сын получает ген окраса только от мамы (одна X): если в паре аллелей есть «рыжий» и не рыжий — остаётся мамин.
      Редкое исключение (1 из 300) — рыжий кот-черепаховый, как в жизни. */
  fixSon(g, mi, R){ const c = g.color; if (c[0] === c[1]) return; if (this.OG.includes(c[0]) === this.OG.includes(c[1])) return; if (R() < 1 / 300) return; g.color = [c[mi], c[mi]]; },
  /** Распределение фенотипа окраса котят: половина дочерей (как обычно), половина сыновей (мамин аллель). ma — аллели мамы. */
  exactColor(ma, pa){ const d = {};
    for (const a of ma) for (const b of pa){ const dau = Genetics.phenoOf('color', a, b); d[dau] = (d[dau] || 0) + .125;
      const son = a !== b && (this.OG.includes(a) !== this.OG.includes(b)) ? Genetics.phenoOf('color', a, a) : dau; d[son] = (d[son] || 0) + .125; }
    return d; },
  _pair: null,
};
// Котята: пол и сцепленный с полом окрас — только в продвинутом режиме и только внутри Breeding.breed
(function(){ const mk = Genetics.makeKittenGenotype.bind(Genetics), ex = Genetics.exactGene.bind(Genetics), br = Breeding.breed.bind(Breeding);
  Genetics.makeKittenGenotype = function(ga, gb, rng, chance){ const P = Adv._pair; if (!P) return mk(ga, gb, rng, chance);
    const g = this.inheritGenotype(ga, gb, rng), sex = rng() < .5 ? 'm' : 'f'; if (sex === 'm') Adv.fixSon(g, P.mi, rng); P.sexes.push(sex);
    return { g, mutation: this.applyMutation(g, rng, chance) }; };
  Genetics.exactGene = function(gid, pa, pb){ const P = Adv._prev; if (gid === 'color' && P) return P.motherA ? Adv.exactColor(pa, pb) : Adv.exactColor(pb, pa); return ex(gid, pa, pb); };
  Breeding.breed = function(aId, bId){ const A = Cats.get(aId), B = Cats.get(bId), err = Adv.pairError(A, B); if (err) return { error: err };
    if (!Adv.on() || !A || !B || A.myth || B.myth) return br(aId, bId);
    Adv._pair = { mi: Adv.sex(A) === 'f' ? 0 : 1, sexes: [] }; let r;
    try { r = br(aId, bId); if (r && r.kittens) r.kittens.forEach((k, i) => { k.sex = Adv._pair.sexes[i] || 'f'; }); } finally { Adv._pair = null; }
    if (r && r.kittens) Save.schedule(); return r; };
  const pp = Genetics.previewPair.bind(Genetics);
  Genetics.previewPair = function(va, vb){ const A = va && Cats.get(va.id), B = vb && Cats.get(vb.id);
    if (!Adv.on() || !A || !B || A.myth || B.myth || Adv.sex(A) === Adv.sex(B)) return pp(va, vb);
    Adv._prev = { motherA: Adv.sex(A) === 'f' }; try { const r = pp(va, vb); r.sexLinked = true; return r; } finally { Adv._prev = null; } };
})();
