/* «У порога»: коты, которым пока нет места (подарки за заказы, призы казино). Ждут сколько угодно, ничего не теряется. */
/* Казино «Мурлюкс» (дополнение 1). Игровые монеты, без настоящих денег. Все шансы — в CONFIG.casino. */
const SLOT_ICONS = { fish:'🐟', yarn:'🧶', paw:'🐾', bowl:'🥣', crown:'👑' };
const Casino = {
  today(d = new Date()){ return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); },
  freeLeft(){ return S.casino && S.casino.free === this.today() ? 0 : CONFIG.casino.freePerDay; },
  /** Можно ли играть: монеты и место в гардеробе (чтобы приз-кот не потерялся). */
  check(price, free){ if (S.wait.length >= CONFIG.waitMax) return { error:'Гардероб казино полон: сначала впусти котов, которые ждут у порога.' };
    if (!free && S.coins < price) return { error:`Нужно ${price} монет.` }; return null; },
  /** Честный кот выпавшей редкости: генотип как у бродяг (частоты популяции, минимум одна черта), перегенерация до совпадения редкости. */
  makeCat(tier, rng = Math.random){ const R = mulberry32((rng() * 4294967296) >>> 0); let g = null;
    for (let t = 0; t < CONFIG.casino.maxTries; t++){ g = Genetics.wildGenotype(R); if (rarityOf(Genetics.phenotypeOf(g)).tier === tier) break; }
    return Cats.make({ g, origin: 'casino' }); },
  decorPrize(rng = Math.random){ const list = Object.keys(DECOR).filter(id => !DECOR[id].ny && DECOR[id].price <= CONFIG.casino.decorMaxPrice && (S.decor.owned[id] || 0) < CONFIG.room.maxEach);
    return list.length ? list[(rng() * list.length) | 0] : null; },
  /** Выдать приз: монеты, декор (если покупать уже нечего — монеты взамен), угощение, прокрут ещё раз, редкий гость или кота.
      Всегда возвращает понятный приз (дополнение 2: исправлена надпись «null»). */
  give(p, rng){ if (p.coins){ Economy.addCoins(p.coins); return { coins: p.coins }; }
    if (p.decor){ const id = this.decorPrize(rng); if (!id){ const n = CONFIG.casino.decorFallback; Economy.addCoins(n); return { coins: n, decorFull: true }; }
      S.decor.owned[id] = (S.decor.owned[id] || 0) + 1; return { decor: id }; }
    if (p.treat){ Items.add('treat', p.treat); return { treat: p.treat }; }
    if (p.again){ S.casino.again = (S.casino.again || 0) + 1; return { again: true }; }
    if (p.guest){ return { guest: Strays.rareGuest() }; }
    if (p.cat){ const cat = this.makeCat(p.cat, rng); const where = Wait.add(cat, 'casino'); Album.add('casino', cat, `${cat.name} выигран в казино «Мурлюкс».`); return { cat, where }; }
    return {}; },
  pay(price, free){ if (free === 'again') S.casino.again = Math.max(0, (S.casino.again || 0) - 1); else if (free) S.casino.free = this.today(); else Economy.addCoins(-price);
    S.casino.spins = (S.casino.spins || 0) + 1; },
  /** Точные шансы слота 3×3 (полный перебор 5⁹ полей, считается один раз): хоть одна линия и джекпот. */
  slotOdds(){ if (this._odds) return this._odds; const R = CONFIG.casino.reel, ks = Object.keys(R), tot = ks.reduce((n, k) => n + R[k], 0), p = ks.map(k => R[k] / tot), L = CONFIG.casino.lines;
    const g = new Array(9).fill(0); let any = 0, crown = 0; const ci = ks.indexOf('crown');
    const rec = (i, pr) => { if (i === 9){ let w = false, c = false; for (const l of L) if (g[l[0]] === g[l[1]] && g[l[1]] === g[l[2]]){ w = true; if (g[l[0]] === ci) c = true; }
        if (w) any += pr; if (c) crown += pr; return; } for (let k = 0; k < ks.length; k++){ g[i] = k; rec(i + 1, pr * p[k]); } };
    rec(0, 1); const C = CONFIG.casino, pk = k => R[k] / tot, nL = L.length;
    const coins = nL * ks.reduce((n, k) => n + pk(k) ** 3 * (C.line[k].coins || 0), 0), freeN = nL * ks.reduce((n, k) => n + pk(k) ** 3 * (C.line[k].free || 0), 0);
    // возврат монетами на 1 оплаченный прокрут с учётом бесплатных: coins / (1 − freeN)
    return (this._odds = { any, crown, coinReturn: coins / (1 - freeN) / C.slotPrice, freeChance: nL * pk('paw') ** 3 }); },
  /** Сколько бесплатных прокрутов «Ещё раз!» накоплено. */
  againLeft(){ return (S.casino && S.casino.again) || 0; },
  /** Приз сектора колеса в виде, понятном give(). */
  secPrize(sec){ return sec.kind === 'coins' ? { coins: sec.n } : sec.kind === 'decor' ? { decor: true } : sec.kind === 'treat' ? { treat: sec.n || 1 }
    : sec.kind === 'again' ? { again: true } : sec.kind === 'guest' ? { guest: true } : { cat: sec.tier }; },
  /** Колесо фортуны: сектор по весам. */
  wheelPick(rng = Math.random){ const W = CONFIG.casino.wheel, tot = W.reduce((n, x) => n + x.w, 0); let r = rng() * tot;
    for (const x of W){ r -= x.w; if (r < 0) return x; } return W[W.length - 1]; },
  /** free: true — бесплатный прокрут дня, 'again' — накопленный «Ещё раз!», false — за монеты. */
  spinWheel(free = false, rng = Math.random){ const C = CONFIG.casino; if (free === 'again' && !this.againLeft()) free = false; if (free === true && !this.freeLeft()) free = false;
    const e = this.check(C.wheelPrice, free); if (e) return e; this.pay(C.wheelPrice, free);
    const sec = this.wheelPick(rng), prize = this.give(this.secPrize(sec), rng);
    Save.schedule(); return { sec, prize, free }; },
  reelPick(rng = Math.random){ return pickWeighted(CONFIG.casino.reel, rng); },
  /** Слот 3×3 (дополнение 2): grid — 9 символов по строкам (барабан = столбец). Платит каждая выигрышная линия;
      джекпот (три короны на линии) — один легендарный кот за прокрут. */
  slotLines(grid){ return CONFIG.casino.lines.map((l, i) => ({ i, l, k: grid[l[0]] })).filter(x => x.l.every(j => grid[j] === x.k)); },
  slotPrize(grid){ const C = CONFIG.casino, wins = this.slotLines(grid); if (!wins.length) return null;
    const p = { coins: 0, decor: 0, cat: null, lines: wins };
    p.free = 0; for (const w of wins){ const L = C.line[w.k]; if (L.cat) p.cat = L.cat; else if (L.decor) p.decor++; else if (L.free) p.free += L.free; else p.coins += L.coins || 0; }
    return p; },
  /** Бесплатные прокруты слота (бонус «три лапки»). */
  slotFreeLeft(){ return (S.casino && S.casino.slotFree) || 0; },
  spinSlot(rng = Math.random){ const C = CONFIG.casino, free = this.slotFreeLeft() > 0;
    if (free) S.casino.slotFree--; else { const e = this.check(C.slotPrice, false); if (e) return e; this.pay(C.slotPrice, false); }
    const grid = Array.from({ length: 9 }, () => this.reelPick(rng)), p = this.slotPrize(grid); let prize = null;
    if (p){ prize = { lines: p.lines, coins: 0 };
      if (p.coins){ Economy.addCoins(p.coins); prize.coins += p.coins; }
      if (p.free){ S.casino.slotFree = Math.min(999, this.slotFreeLeft() + p.free); prize.free = p.free; }
      for (let i = 0; i < p.decor; i++){ const d = this.give({ decor: true }, rng); if (d.decor) (prize.decors = prize.decors || []).push(d.decor); else prize.coins += d.coins; }
      if (prize.decors) prize.decor = prize.decors[0];
      if (p.cat){ const c = this.give({ cat: p.cat }, rng); prize.cat = c.cat; prize.where = c.where; } }
    Save.schedule(); return { grid, reels: [grid[3], grid[4], grid[5]], prize, free }; },
};
