/* «У порога»: коты, которым пока нет места (подарки за заказы, призы казино). Ждут сколько угодно, ничего не теряется. */
/* Казино «Мурлюкс» (дополнение 1). Игровые монеты, без настоящих денег. Все шансы — в CONFIG.casino. */
const SLOT_ICONS = { fish:'🐟', yarn:'🧶', paw:'🐾', bowl:'🥣', crown:'👑' };
const Casino = {
  today(d = new Date()){ return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); },
  freeLeft(){ return S.casino && S.casino.free === this.today() ? 0 : CONFIG.casino.freePerDay; },
  /** Можно ли играть: монеты и место в гардеробе (чтобы приз-кот не потерялся). */
  check(price, free){ if (S.wait.length >= CONFIG.waitMax) return { error:Tr('Гардероб казино полон: сначала впусти котов, которые ждут у порога.') };
    if (!free && S.coins < price) return { error:Tr(`Нужно {a}.`, { a: nw(price, 'монета', 'монеты', 'монет') }) }; return null; },
  /** Честный кот выпавшей редкости: генотип как у бродяг (частоты популяции, минимум одна черта), перегенерация до совпадения редкости. */
  makeCat(tier, rng = Math.random){ const R = mulberry32((rng() * 4294967296) >>> 0); let g = null;
    for (let t = 0; t < CONFIG.casino.maxTries; t++){ g = Genetics.wildGenotype(R); if (rarityOf(Genetics.phenotypeOf(g)).tier === tier) break; }
    return Cats.make({ g, origin: 'casino' }); },
  decorPrize(rng = Math.random){ const list = Object.keys(DECOR).filter(id => !DECOR[id].ny && DECOR[id].price <= CONFIG.casino.decorMaxPrice && (S.decor.owned[id] || 0) < CONFIG.room.maxEach);
    return list.length ? list[(rng() * list.length) | 0] : null; },
  /** Выдать приз: монеты, декор (если покупать уже нечего — монеты взамен), угощение, прокрут ещё раз, редкий гость или кота.
      Всегда возвращает понятный приз (дополнение 2: исправлена надпись «null»). */
  /** Правки 2.1: сколько мс ждать до следующего легендарного кота из казино (0 — можно выиграть). */
  legWait(now = Date.now()){ const t = S && isObj(S.casino) ? S.casino.legAt : null; return isInt(t, 0, now + 864e5) ? Math.max(0, t + CONFIG.casino.legDays * 864e5 - now) : 0; },
  legDaysLeft(now = Date.now()){ return Math.ceil(this.legWait(now) / 864e5); },
  /** Честная строка для игрока. */
  legText(now = Date.now()){ const d = this.legDaysLeft(now); return d ? Tr(`Легендарный кот: уже был на этой неделе — снова через {d} {a}.`, { d, a: plural(d, 'день', 'дня', 'дней') }) : Tr('Легендарный кот: можно выиграть.'); },
  give(p, rng, src = 'slot'){ if (p.coins){ Economy.addCoins(p.coins); return { coins: p.coins }; }
    if (p.decor){ const id = this.decorPrize(rng); if (!id){ const n = CONFIG.casino.decorFallback; Economy.addCoins(n); return { coins: n, decorFull: true }; }
      S.decor.owned[id] = (S.decor.owned[id] || 0) + 1; return { decor: id }; }
    if (p.treat){ Items.add('treat', p.treat); return { treat: p.treat }; }
    if (p.again){ S.casino.again = (S.casino.again || 0) + 1; return { again: true }; }
    if (p.guest){ return { guest: Strays.rareGuest() }; }
    if (p.cat === 'legendary'){ if (this.legWait()){ // правки 2.1: предел — приз-замена не дороже ~40 (слот) / ~60 (колесо)
        if (src === 'wheel'){ const n = CONFIG.casino.legWheelCoins; Economy.addCoins(n); return { coins: n, legSub: true }; }
        return { ...this.give({ decor: true }, rng), legSub: true }; }
      S.casino.legAt = Date.now(); }
    if (p.cat){ const cat = this.makeCat(p.cat, rng); const where = Wait.add(cat, 'casino'); Album.add('casino', cat, Tr(`{name} выигран в казино «Мурлюкс».`, { name: cat.name })); return { cat, where }; }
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
  /** «Новые игры»: точный средний возврат колеса за оплаченный прокрут — монеты, средняя цена декора, угощения (с учётом «Ещё раз!»); легенда и гость — сверх этого. */
  wheelReturn(){ const C = CONFIG.casino, tot = C.wheel.reduce((n, x) => n + x.w, 0), l = Object.keys(DECOR).filter(id => !DECOR[id].ny && DECOR[id].price <= C.decorMaxPrice), dA = l.length ? l.reduce((n, id) => n + DECOR[id].price, 0) / l.length : C.decorFallback;
    let v = 0, ag = 0; for (const x of C.wheel){ const p = x.w / tot; if (x.kind === 'coins') v += p * x.n; else if (x.kind === 'decor') v += p * dA; else if (x.kind === 'treat') v += p * C.treatValue * (x.n || 1); else if (x.kind === 'again') ag += p; }
    return v / (1 - ag) / C.wheelPrice; },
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
    const sec = this.wheelPick(rng), prize = this.give(this.secPrize(sec), rng, 'wheel');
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
      if (p.cat){ const c = this.give({ cat: p.cat }, rng, 'slot'); if (c.legSub){ prize.legSub = true; if (c.decor){ (prize.decors = prize.decors || []).push(c.decor); prize.decor = prize.decors[0]; } else prize.coins += c.coins || 0; }
        else { prize.cat = c.cat; prize.where = c.where; } } }
    Save.schedule(); return { grid, reels: [grid[3], grid[4], grid[5]], prize, free }; },
};

/* Этап 2 (ночь 16.12): «Мурджек» — блекджек с котами. Масти: рыжие, полосатые, чёрные, трёхцветные. Карты 2–10 — столько котиков,
   «котёнок», «кошка», «кот» — по 10 муров, «Мурлыка» — 1 или 11. Цель — 21 мур. Ставка списывается при раздаче; незаконченная партия
   хранится в S.casino.jack и при следующем запуске доигрывается честно (игрок «хватит»), монеты не пропадают. */
const JACK_SUITS = [{ id:'ginger', name:Tr('рыжие'), c:'#F08A4B' }, { id:'tabby', name:Tr('полосатые'), c:'#9C8A6E' }, { id:'black', name:Tr('чёрные'), c:'#3A3048' }, { id:'calico', name:Tr('трёхцветные'), c:'#E86A86' }];
const JACK_RANKS = ['2', '3', '4', '5', '6', '7', '8', '9', '10', 'kit', 'queen', 'king', 'ace'];
const JACK_NAMES = { kit:Tr('Котёнок'), queen:Tr('Кошка'), king:Tr('Кот'), ace:Tr('Мурлыка') };
const Jack = {
  /** Карта — строка «ранг:масть» (коротко и безопасно для сохранения). */
  val(card){ const r = card.split(':')[0]; return r === 'ace' ? 11 : JACK_NAMES[r] ? 10 : +r; },
  total(hand){ let t = 0, a = 0; for (const c of hand){ t += this.val(c); if (c.startsWith('ace')) a++; } while (t > 21 && a){ t -= 10; a--; } return t; },
  soft(hand){ let t = 0, a = 0; for (const c of hand){ t += this.val(c); if (c.startsWith('ace')) a++; } while (t > 21 && a){ t -= 10; a--; } return a > 0 && t <= 21; },
  isJack(hand){ return hand.length === 2 && this.total(hand) === 21; },
  shoe(rng = Math.random){ const d = []; for (let k = 0; k < CONFIG.casino.jack.decks; k++) for (const s of JACK_SUITS) for (const r of JACK_RANKS) d.push(r + ':' + s.id);
    for (let i = d.length - 1; i > 0; i--){ const j = (rng() * (i + 1)) | 0; [d[i], d[j]] = [d[j], d[i]]; } return d; },
  valid(card){ return typeof card === 'string' && card.length < 16 && JACK_RANKS.includes(card.split(':')[0]) && JACK_SUITS.some(s => s.id === card.split(':')[1]); },
};
Object.assign(Casino, {
  /** Новая партия: ставка списывается, дилер иногда «сжигает» лапой верхнюю карту (это только анимация: из перемешанной колоды шансы не меняются). */
  jackStart(bet, rng = Math.random){ const J = CONFIG.casino.jack; if (S.casino.jack) return { error:Tr('Партия уже идёт.') };
    if (!J.bets.includes(bet)) return { error:Tr('Такой ставки нет.') }; const e = this.check(bet, false); if (e) return e;
    Economy.addCoins(-bet); S.casino.spins = (S.casino.spins || 0) + 1; const shoe = Jack.shoe(rng), burn = rng() < J.burnChance ? shoe.pop() : null;
    const r = { bet, p: [shoe.pop()], d: [shoe.pop()], dbl: 0 }; r.p.push(shoe.pop()); r.d.push(shoe.pop()); this._shoe = shoe; S.casino.jack = r;
    let end = null; if (Jack.isJack(r.p) || Jack.isJack(r.d)) end = this.jackSettle(rng);
    Save.schedule(); return { round: r, burn, end }; },
  _draw(rng){ if (!this._shoe || this._shoe.length < 20) this._shoe = Jack.shoe(rng); return this._shoe.pop(); },
  jackHit(rng = Math.random){ const r = S.casino.jack; if (!r) return { error:Tr('Партии нет.') }; r.p.push(this._draw(rng));
    const t = Jack.total(r.p); const end = t >= 21 ? this.jackSettle(rng) : null; Save.schedule(); return { round: r, end }; },
  jackDouble(rng = Math.random){ const r = S.casino.jack; if (!r || r.p.length !== 2 || r.dbl) return { error:Tr('Удвоить можно только на двух картах.') };
    if (S.coins < r.bet) return { error:Tr(`Нужно ещё {a}.`, { a: nw(r.bet, 'монета', 'монеты', 'монет') }) }; Economy.addCoins(-r.bet); r.dbl = 1; r.p.push(this._draw(rng)); return { round: r, end: this.jackSettle(rng) }; },
  jackStand(rng = Math.random){ if (!S.casino.jack) return { error:Tr('Партии нет.') }; return { round: S.casino.jack, end: this.jackSettle(rng) }; },
  /** Дилер добирает до 17 (на мягких 17 стоит), выплата: победа ×2, мурджек ×2,5, ничья — ставка назад. */
  jackSettle(rng = Math.random){ const r = S.casino.jack, J = CONFIG.casino.jack; if (!r) return null; const stake = r.bet * (r.dbl ? 2 : 1), pj = Jack.isJack(r.p), dj = Jack.isJack(r.d);
    let pt = Jack.total(r.p), res;
    if (pj || dj) res = pj && dj ? 'push' : pj ? 'jack' : 'lose';
    else if (pt > 21) res = 'bust';
    else { while (Jack.total(r.d) < J.stand) r.d.push(this._draw(rng)); const dt = Jack.total(r.d); res = dt > 21 || pt > dt ? 'win' : pt === dt ? 'push' : 'lose'; }
    const pay = res === 'jack' ? Math.round(r.bet * (1 + J.bjPay)) : res === 'win' ? stake * 2 : res === 'push' ? stake : 0;
    if (pay) Economy.addCoins(pay); delete S.casino.jack; Save.schedule(); return { res, pay, stake, p: r.p.slice(), d: r.d.slice(), pt: Jack.total(r.p), dt: Jack.total(r.d) }; },

  /* «Кот на шкафу»: точка падения выбирается в начале раунда (P(дойти до ×m) = rtp / m), множитель растёт со временем m(t) = e^(speed·t).
     Незаконченный раунд (закрыли страницу) при следующем запуске возвращает ставку: кот аккуратно слезает, ничего не теряется. */
  crashPoint(rng = Math.random){ const C = CONFIG.casino.crash, u = rng(); return Math.min(C.max, Math.max(1, Math.floor(100 * C.rtp / (1 - u)) / 100)); },
  crashMul(t){ return Math.min(CONFIG.casino.crash.max, Math.floor(Math.exp(CONFIG.casino.crash.speed * Math.max(0, t)) * 100) / 100); },
  crashStart(bet, rng = Math.random){ const C = CONFIG.casino.crash; if (S.casino.crash) return { error:Tr('Кот уже лезет.') };
    if (!C.bets.includes(bet)) return { error:Tr('Такой ставки нет.') }; const e = this.check(bet, false); if (e) return e;
    Economy.addCoins(-bet); S.casino.spins = (S.casino.spins || 0) + 1; S.casino.crash = { bet, at: this.crashPoint(rng) }; Save.schedule(); return { bet }; },
  /** Забрать на множителе m: если кот ещё не свалился (m < точки падения) — выплата floor(bet·m). */
  crashCash(m){ const r = S.casino.crash; if (!r) return { error:Tr('Раунда нет.') }; m = Math.max(1, Math.min(CONFIG.casino.crash.max, +m || 1));
    const ok = m < r.at || (m >= CONFIG.casino.crash.max && r.at >= CONFIG.casino.crash.max); const pay = ok ? Math.floor(r.bet * m) : 0;
    if (pay) Economy.addCoins(pay); this.crashLog(r.at); delete S.casino.crash; Save.schedule(); return { ok, pay, at: r.at, m }; },
  /** Кот свалился (множитель дошёл до точки падения, игрок не успел). */
  crashFall(){ const r = S.casino.crash; if (!r) return null; this.crashLog(r.at); delete S.casino.crash; Save.schedule(); return { at: r.at }; },
  crashLog(at){ const h = S.casino.crashHist = Array.isArray(S.casino.crashHist) ? S.casino.crashHist : []; h.unshift(at); h.length = Math.min(h.length, CONFIG.casino.crash.hist); },
  /* «Мокрые лапки» (задание «Новые игры»): кот прыгает по камушкам через ручей. Исход каждого прыжка решается в момент прыжка: шанс «плюха» p.
     Множитель после k удачных прыжков m_k = rtp / (1 − p)^k, поэтому средний возврат — ровно rtp при любой тактике. Призы — только монеты.
     Партия хранится в S.casino.brook = { bet, d (сложность), k (удачных прыжков) }; оборванная партия при следующем запуске выплачивается сама. */
  brookMode(d){ return CONFIG.casino.brook.modes[d]; },
  brookMul(d, k){ return CONFIG.casino.brook.rtp / Math.pow(1 - this.brookMode(d).p, k); },
  /** Выплата ставка × множитель. Дробь решает генератор: 10,3 → 11 с шансом 30%, иначе 10 — в среднем ровно ставка × множитель. */
  brookPay(bet, m, rng = Math.random){ const x = bet * m, f = Math.floor(x + 1e-9); return f + (rng() < x - f ? 1 : 0); },
  brookStart(bet, d, rng = Math.random){ const B = CONFIG.casino.brook; if (S.casino.brook) return { error:Tr('Кот уже на камушках.') };
    if (!B.bets.includes(bet)) return { error:Tr('Такой ставки нет.') }; if (!isInt(d, 0, B.modes.length - 1)) return { error:Tr('Такой сложности нет.') };
    const e = this.check(bet, false); if (e) return e; Economy.addCoins(-bet); S.casino.spins = (S.casino.spins || 0) + 1; S.casino.brook = { bet, d, k: 0 }; Save.schedule(); return { bet, d }; },
  /** Прыжок на следующий камушек: «плюх» — ставка проиграна; последний камушек — выигрыш забирается сам. */
  brookJump(rng = Math.random){ const r = S.casino.brook; if (!r) return { error:Tr('Партии нет.') }; const M = this.brookMode(r.d);
    if (rng() < M.p){ delete S.casino.brook; Save.schedule(); return { splash: true, k: r.k, bet: r.bet }; }
    r.k++; if (r.k >= M.n) return { k: r.k, end: this.brookCash(rng), shore: true }; Save.schedule(); return { k: r.k, m: this.brookMul(r.d, r.k) }; },
  brookCash(rng = Math.random){ const r = S.casino.brook; if (!r) return { error:Tr('Партии нет.') }; if (!r.k) return { error:Tr('Сначала хотя бы один прыжок.') };
    const m = this.brookMul(r.d, r.k), pay = this.brookPay(r.bet, m, rng); Economy.addCoins(pay); delete S.casino.brook; Save.schedule(); return { pay, m, k: r.k, bet: r.bet, d: r.d }; },
  /** Партии, оборванные закрытием страницы: блекджек доигрывается («хватит»), со шкафа кот слезает и возвращает ставку,
      с камушков ручья выигрыш выплачивается как после «Забрать» (ни одного прыжка — ставка назад). */
  settlePending(rng = Math.random){ if (!S || !isObj(S.casino)) return; const out = {};
    if (S.casino.brook){ const r = S.casino.brook, B = CONFIG.casino.brook;
      if (isObj(r) && isInt(r.bet, 1, 1000) && isInt(r.d, 0, B.modes.length - 1) && isInt(r.k, 1, B.modes[r.d].n)) out.brook = this.brookCash(rng);
      else { if (isObj(r) && isInt(r.bet, 1, 1000)) Economy.addCoins(r.bet); out.brook = { refund: isObj(r) ? r.bet : 0 }; delete S.casino.brook; } }
    if (S.casino.jack){ const r = S.casino.jack; if (Array.isArray(r.p) && Array.isArray(r.d) && r.p.every(Jack.valid) && r.d.every(Jack.valid) && isInt(r.bet, 1, 1000)) out.jack = this.jackSettle(rng);
      else { if (isInt(r.bet, 1, 1000)) Economy.addCoins(r.bet); delete S.casino.jack; } }
    if (S.casino.crash){ const r = S.casino.crash; if (isInt(r.bet, 1, 1000)) Economy.addCoins(r.bet); out.crash = { refund: r.bet }; delete S.casino.crash; }
    return out; },
});