/* Генетическая лаборатория. Пункт 19: вынесено из systems/yadro.js без изменений поведения. */
/* ===== Ядро 10: траты на генетику — «Генетическая лаборатория» =====
   S.lab = { b: [книги], u: [улучшения], map: 1 } — необязательное поле. Всё показывает только знания игрока (playerView / Know). */
const LAB_BOOKS = {
  abc: { name: Tr('Азбука наследования'), icon: '📗', text: Tr('Каждый родитель отдаёт котёнку один из двух своих аллелей — пятьдесят на пятьдесят. Скрытый (рецессивный) признак виден, только когда оба аллеля одинаковые. Два носителя дают такого котёнка примерно в каждом четвёртом случае; носитель и кот с видимым признаком — в каждом втором.') },
  carriers: { name: Tr('Как искать носителей'), icon: '📘', text: Tr('Если у двух котов без признака родился котёнок с признаком — оба родителя носители. Чтобы проверить кота, скрести его с котом, у которого признак виден: если среди котят есть с признаком — он носитель. После прочтения в карточке кота видны шансы носительства по твоим сведениям.') },
  mutations: { name: Tr('Тайны мутаций'), icon: '📙', text: Tr('Мутация — это новый аллель. Она случается редко и меняет один аллель одного гена. Мутантный аллель наследуется как обычный: если он рецессивный, сначала появятся скрытые носители. Береги котят от мутантных родителей — даже если признак не виден.') },
  lines: { name: Tr('Чистые линии'), icon: '📕', text: Tr('Чтобы закрепить признак, скрещивай котов, у которых он виден, и оставляй котят с ним. Через три поколения такие коты — основа своей породы. Проверенные у ветеринара гены делают прогноз точным, и помёты перестают удивлять.') },
};
DYN_LABELS.book = Tr('прочитанная книга');
const Lab = {
  B(){ return BALANCE.core.lab; },
  st(){ if (!isObj(S.lab)) S.lab = { b: [], u: [] }; if (!Array.isArray(S.lab.b)) S.lab.b = []; if (!Array.isArray(S.lab.u)) S.lab.u = []; return S.lab; },
  has(kind, id){ const l = S && isObj(S.lab) ? S.lab : null; if (!l) return false; if (kind === 'map') return l.map === 1; return Array.isArray(l[kind]) && l[kind].includes(id); },
  pay(n){ if (S.coins < n) return { error: Tr(`Нужно {a}.`, { a: nw(n, 'монета', 'монеты', 'монет') }) }; Economy.addCoins(-n); return null; },
  vetPrice(){ return Math.max(1, Math.round(CONFIG.vetPrice * (this.has('u', 'cabinet') ? 1 - this.B().cabinetCut : 1))); },
  /** Полный осмотр: все ещё не известные гены кота за раз, со скидкой. */
  unknown(cat){ return GENE_IDS.filter(g => !Know.fullyKnown(cat, g)); },
  examPrice(cat){ return Math.ceil(this.unknown(cat).length * this.vetPrice() * this.B().exam); },
  exam(cat){ if (!cat || cat.myth) return { error: Tr('Этого кота осмотреть нельзя.') }; const U = this.unknown(cat); if (!U.length) return { error: Tr('Тут и так всё известно.') };
    const e = this.pay(this.examPrice(cat)); if (e) return e; for (const g of U){ cat.know[g] = { a: cat.g[g].slice() }; Notebook.verify(cat, g); } Save.schedule(); return { ok: true, n: U.length }; },
  buyMap(){ if (this.has('map')) return { error: Tr('Карта уже есть.') }; const e = this.pay(this.B().map); if (e) return e; this.st().map = 1; Save.schedule(); return { ok: true }; },
  /** Карта рода по гену: кот, родители, бабушки и дедушки — только то, что знает игрок (ячейки playerView). */
  map(cat, gid){ if (!cat || !isObj(cat) || !cat.g || !GENES[gid]) return []; const row = (c, who) => { if (!c) return { who, name: '—', slots: null }; const v = playerView(c).genes[gid]; return { who, name: c.name, slots: v.slots.map(s => s.state === 'unknown' || s.state === 'hypo' ? null : s.allele) }; };
    const P = (cat.parents || []).map(id => id && Cats.get(id)), G = P.flatMap(p => p && p.parents ? p.parents.map(id => id && Cats.get(id)) : [null, null]);
    return [row(cat, Tr('кот')), row(P[0], Tr('родитель')), row(P[1], Tr('родитель')), ...G.slice(0, 4).map(g => row(g, Tr('дед/бабушка')))]; },
  growing(){ return Cats.list().filter(c => !c.myth && c.home !== 'guest' && !Cats.isGrown(c)); },
  cornerPrice(){ return this.growing().length * this.B().corner; },
  corner(){ const K = this.growing(); if (!K.length) return { error: Tr('Сейчас никто не растёт.') }; const e = this.pay(this.cornerPrice()); if (e) return e; const now = Date.now();
    for (const k of K) k.grownAt = Math.round(now + Math.max(0, k.grownAt - now) / 2); Save.schedule(); return { ok: true, n: K.length }; },
  buyBook(id){ if (!LAB_BOOKS[id]) return { error: Tr('Нет такой книги.') }; if (this.has('b', id)) return { error: Tr('Эта книга уже на полке.') }; const e = this.pay(this.B().books[id]); if (e) return e; this.st().b.push(id); Save.schedule(); return { ok: true }; },
  buyUpgrade(id){ if (!this.B().upgrades[id]) return { error: Tr('Нет такого улучшения.') }; if (this.has('u', id)) return { error: Tr('Уже есть.') }; const e = this.pay(this.B().upgrades[id]); if (e) return e; this.st().u.push(id); Save.schedule(); return { ok: true }; },
  /** «Как искать носителей»: шанс по сведениям игрока, что кот скрыто несёт аллель (5–95%). */
  carrierChances(cat){ const v = playerView(cat), out = []; for (const g of GENE_IDS){ const x = v.genes[g]; if (x.precise || x.contradiction) continue;
      const shown = new Set(x.slots.filter(s => s.state === 'shown' || s.state === 'known').map(s => s.allele)), P = {};
      for (const o of x.options) for (const a of new Set([o.a, o.b])) if (!shown.has(a)) P[a] = (P[a] || 0) + o.p;
      for (const [a, p] of Object.entries(P)) if (p >= .05 && p <= .95) out.push({ gid: g, a, p }); }
    return out.sort((a, b) => b.p - a.p).slice(0, 6); },
  valid(l){ if (l == null) return true; if (!isObj(l) || Object.keys(l).some(k => !['b', 'u', 'map'].includes(k))) return false; if (l.map != null && l.map !== 1) return false;
    const ok = (a, src) => a == null || (Array.isArray(a) && a.length <= 10 && a.every(x => typeof x === 'string' && Object.prototype.hasOwnProperty.call(src, x)));
    return ok(l.b, LAB_BOOKS) && ok(l.u, BALANCE.core.lab.upgrades); },
};
(function(){ const kv = Know.vet.bind(Know), br = Breeding.breed.bind(Breeding);
  // кабинет ветеринара: проверка дешевле (цена на время вызова)
  Know.vet = function(cat, gid){ if (!Lab.has('u', 'cabinet')) return kv(cat, gid); const p = CONFIG.vetPrice; CONFIG.vetPrice = Lab.vetPrice(); try { return kv(cat, gid); } finally { CONFIG.vetPrice = p; } };
  // тёплая детская: котята растут быстрее
  Breeding.breed = function(){ const r = br.apply(this, arguments); if (r && r.kittens && Lab.has('u', 'nursery')){ const now = Date.now(), k = 1 - Lab.B().nurseryCut;
      for (const c of r.kittens) if (c.grownAt > now) c.grownAt = Math.round(now + (c.grownAt - now) * k); } return r; };
})();

/* ===== Ядро 11: повторяемые траты на генетику (монеты не копятся без дела) ===== */
Object.assign(Lab, {
  /** Объявление в газете: признаки, которые можно заказать — уже встреченные, не мутации и не легендарные. */
  advertChoices(){ const out = []; for (const g of GENE_IDS){ if (GENES[g].kind !== 'look' && GENES[g].kind !== 'trait') continue;
      for (const p of Genetics.phenoIds(g)){ if (GENES[g].kind === 'trait' && p === 'none') continue; const i = Genetics.phenoInfo(g, p); if (!i || i.mutant || !this.B().advert[i.rarity]) continue;
        if (S.codex && S.codex.genes[g + ':' + p]) out.push({ gid: g, pid: p, name: i.name, rarity: i.rarity, price: this.B().advert[i.rarity] }); } }
    return out; },
  advert(gid, pid){ const c = this.advertChoices().find(x => x.gid === gid && x.pid === pid); if (!c) return { error: Tr('Такое объявление дать нельзя.') };
    if (S.flags.tutorial < TUTORIAL.done) return { error: Tr('Сначала закончи знакомство с городом.') };
    const combo = (GENES[gid].combos || []).find(x => x.id === pid), R = mulberry32(randSeed());
    let pair = combo ? [combo.a, combo.b] : null; if (!pair){ const C = Genetics.candidates(gid, pid, []); let r = R(), k = C[C.length - 1]; for (const x of C){ r -= x.w; if (r < 0){ k = x; break; } } pair = k ? [k.a, k.b] : [pid, pid]; }
    const e = this.pay(c.price); if (e) return e; const cat = Cats.wild('stray', R, g => { g[gid] = pair.slice(); }); cat.home = 'town';
    S.strays.list.push(cat); if (S.strays.list.length > 6) S.strays.list.shift(); Save.schedule(); return { ok: true, cat, price: c.price }; },
  callStrays(){ if (S.flags.tutorial < TUTORIAL.done) return { error: Tr('Сначала закончи знакомство с городом.') }; const e = this.pay(this.B().strays); if (e) return e; Strays.refresh(true); Save.schedule(); return { ok: true }; },
});
