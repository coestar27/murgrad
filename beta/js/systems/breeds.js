/* Свои породы. Пункт 19: вынесено из systems/yadro.js без изменений поведения. */
/* ===== Ядро 8: свои породы =====
   Только по облику (фенотипу): никаких скрытых генов. S.mybreeds = [{ id, n, t: {ген: признак}, at, by }] — необязательное поле. */
DYN_LABELS.mybreed = Tr('своя порода');
const MyBreeds = {
  B(){ return BALANCE.core.breed; },
  list(){ return S && Array.isArray(S.mybreeds) ? S.mybreeds : []; },
  genes(){ return GENE_IDS.filter(g => GENES[g].kind === 'look' || GENES[g].kind === 'trait'); },
  /** Признаки, общие для кота, родителя и деда/бабушки (лучшая линия). */
  lineTraits(cat){ if (!cat || cat.myth || !Array.isArray(cat.parents)) return {}; const ph = Cats.pheno(cat); let best = {};
    for (const pid of cat.parents){ const P = pid && Cats.get(pid); if (!P || P.myth || !Array.isArray(P.parents)) continue; const pp = Cats.pheno(P);
      for (const gid of P.parents){ const G = gid && Cats.get(gid); if (!G || G.myth) continue; const gp = Cats.pheno(G), t = {};
        for (const g of this.genes()){ if (GENES[g].kind === 'trait' && ph[g] === 'none') continue; if (ph[g] === pp[g] && ph[g] === gp[g]) t[g] = ph[g]; }
        if (Object.keys(t).length > Object.keys(best).length) best = t; } }
    return best; },
  same(a, b){ const ka = Object.keys(a), kb = Object.keys(b); return ka.length === kb.length && ka.every(k => a[k] === b[k]); },
  taken(t){ return this.list().some(b => this.same(b.t, t)) || BREEDS.some(b => this.same(b.need, t)); },
  canRegister(cat){ if (!cat || cat.home === 'guest') return false; const t = this.lineTraits(cat); return Object.keys(t).length >= this.B().min && this.list().length < this.B().limit; },
  register(cat, name, traits){ if (!cat || cat.home === 'guest') return { error: Tr('Порода регистрируется по своему коту.') };
    const n = sanitizeText(name, this.B().nameMax); if (!n || n.length < 2) return { error: Tr('Придумай название (от 2 букв).') };
    if (this.list().some(b => b.n.toLowerCase() === n.toLowerCase()) || BREEDS.some(b => b.name.toLowerCase() === n.toLowerCase())) return { error: Tr('Такое название уже есть.') };
    if (this.list().length >= this.B().limit) return { error: Tr(`Не больше {limit} своих пород.`, { limit: this.B().limit }) };
    const line = this.lineTraits(cat), t = {}; for (const g of (Array.isArray(traits) ? traits : Object.keys(line))) if (Object.prototype.hasOwnProperty.call(line, g)) t[g] = line[g];
    const k = Object.keys(t).length; if (k < this.B().min) return { error: Tr(`Нужно не меньше {a}, которые держатся три поколения.`, { a: nw(this.B().min, 'признака', 'признаков', 'признаков') }) }; if (k > this.B().max) return { error: Tr(`Не больше {a}.`, { a: nw(this.B().max, 'признака', 'признаков', 'признаков') }) };
    if (this.taken(t)) return { error: Tr('Порода с таким набором признаков уже есть.') };
    if (!Array.isArray(S.mybreeds)) S.mybreeds = []; const b = { id: 'mb' + Date.now().toString(36) + S.mybreeds.length, n, t, at: Date.now(), by: cat.id };
    S.mybreeds.push(b); Dynasty.add('discovery', this.B().xp); Album.add('level', cat, Tr(`Зарегистрирована порода «{n}»: {name} — её основатель.`, { n, name: cat.name })); Save.schedule(); return { ok: true, breed: b }; },
  matches(cat, t){ const ph = Cats.pheno(cat); return Object.entries(t).every(([g, p]) => ph[g] === p); },
  /** Своя порода кота (самая подробная из подходящих); у гостя — порода друга из кода. */
  ofCat(cat){ if (!cat || cat.myth) return null; let best = null; for (const b of this.list()) if (this.matches(cat, b.t) && (!best || Object.keys(b.t).length > Object.keys(best.t).length)) best = b;
    if (best) return best; return cat.brd && isObj(cat.brd) && isObj(cat.brd.t) && this.matches(cat, cat.brd.t) ? { n: cat.brd.n, t: cat.brd.t, friend: true } : null; },
  traitsText(t){ return Object.entries(t).map(([g, p]) => Genetics.phenoInfo(g, p).name.toLowerCase()).join(', '); },
  validT(t){ if (!isObj(t)) return false; const k = Object.keys(t); return k.length >= 1 && k.length <= 5 && k.every(g => Object.prototype.hasOwnProperty.call(GENES, g) && typeof t[g] === 'string' && Genetics.phenoIds(g).includes(t[g])); },
  valid(a){ if (a == null) return true; if (!Array.isArray(a) || a.length > 20) return false;
    return a.every(b => isObj(b) && typeof b.id === 'string' && b.id.length <= 32 && typeof b.n === 'string' && b.n.length >= 1 && b.n.length <= 24 && this.validT(b.t) && isNum(b.at, 0, 1e15) && (b.by == null || (typeof b.by === 'string' && b.by.length <= 32))); },
  /** Порода из кода друга: только название и видимые признаки; принимается, только если кот правда так выглядит. */
  fromCode(x, cat){ if (!isObj(x)) return null; const n = sanitizeText(x.n, 24); if (!n || !this.validT(x.t)) return null; const t = {};
    for (const [g, p] of Object.entries(x.t)) if (g !== '__proto__' && g !== 'constructor' && g !== 'prototype') t[g] = p; return cat && !this.matches(cat, t) ? null : { n, t }; },
};
/* Выставки: категория «Лучший представитель породы» (своя порода или порода из Котопедии). */
SHOW_CATS.breed = { name: Tr('Лучший представитель породы'), text: Tr('Только для котов породы — своей или из Котопедии. Чем больше признаков породы, тем выше оценка.') };
(function(){ const sc = W3.score.bind(W3), en = W3.enter.bind(W3);
  const info = c => { const own = MyBreeds.ofCat(c); if (own && !own.friend) return { n: Object.keys(own.t).length, own: true }; const b = Genetics.breedOf(Cats.pheno(c)); return b ? { n: Object.keys(b.need).length, own: false } : null; };
  W3.score = function(c, cat, day = Casino.today(), th = this.theme()){ if (cat !== 'breed') return sc(c, cat, day, th); const i = info(c); if (!i) return 0;
    const B = this.B().shows, K = MyBreeds.B().show, acts = Math.min(6, (playerView(c).actions || []).length), care = Cats.groomed(c) ? 1 : 0;
    return Math.round(K.base + i.n * K.perTrait + (i.own ? K.own : 0) + acts + care * B.care * .6 + this.luck(c, day, cat) * B.luck); };
  W3.enter = function(catId, cat){ if (cat === 'breed'){ const c = Cats.get(catId); if (c && !c.myth && !info(c)) return { error: Tr('В этой категории — только коты породы (своей или из Котопедии).') }; } return en(catId, cat); };
  const ac = Social.acceptCat.bind(Social);
  Social.acceptCat = function(code){ const r = ac(code); if (r && r.id && !r.error){ try { const p = CatCode.decode(code), b = p.breed && MyBreeds.fromCode(p.breed, r); if (b){ r.brd = b; Save.schedule(); } } catch (e) {} } return r; };
})();
