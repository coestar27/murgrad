/* Выбор награды на 5-х уровнях и звания. Пункт 19: вынесено из systems/yadro.js без изменений поведения. */
/* ===== Ядро 5: выбор награды на каждом 5-м уровне, звания династии =====
   S.dyn.pk — уровни (кратные 5), за которые награда уже выбрана в этой династии (необязательное поле).
   Задним числом: у тех, кто уже прошёл 5-е, 10-е… уровни, выбор просто ждёт в ленте — один раз за каждый уровень, ничего не сгорает. */
ITEMS.vet = { name: Tr('Талон к ветеринару'), icon: '🩺', desc: Tr('Один бесплатный осмотр: ветеринар узнаёт оба аллеля одного гена.') };
const LevelChoice = {
  B(){ return BALANCE.core; },
  st(){ if (!S || !S.dyn) return []; if (!Array.isArray(S.dyn.pk)) S.dyn.pk = []; return S.dyn.pk; },
  /** Уровни, за которые выбор ещё не сделан (по возрастанию). */
  pending(){ const L = Dynasty.level(), e = this.B().choiceEvery, pk = this.st(), out = []; for (let x = e; x <= L; x += e) if (!pk.includes(x)) out.push(x); return out; },
  options(L){ const C = this.B().choice, coins = { id: 'coins', icon: '🪙', name: `${nw(C.coinsPerLevel * L, 'монета', 'монеты', 'монет')}`, coins: C.coinsPerLevel * L };
    const treat = { id: 'treat', icon: '🍗', name: Tr(`Угощение ×{a}`, { a: C.treatBase + Math.floor(L / C.treatPer) }), treat: C.treatBase + Math.floor(L / C.treatPer) };
    const dId = C.decorPool[(L / this.B().choiceEvery - 1) % C.decorPool.length], dec = DECOR[dId] ? { id: 'decor', icon: '🛋', name: `«${DECOR[dId].name}»`, decor: dId } : coins;
    const vn = C.vet + Math.floor(L / C.vetPer), vet = { id: 'vet', icon: '🩺', name: Tr(`Талон к ветеринару ×{vn}`, { vn }), vet: vn, hint: Tr('бесплатно узнать оба аллеля гена') };
    return (L / this.B().choiceEvery) % 2 ? [dec, treat, vet] : [coins, dec, vet]; },
  pick(L, id){ if (!this.pending().includes(L)) return { error: Tr('Эта награда уже выбрана.') }; const o = this.options(L).find(x => x.id === id); if (!o) return { error: Tr('Нет такой награды.') };
    let text = o.name;
    if (o.coins) Economy.addCoins(o.coins);
    if (o.treat) Items.add('treat', o.treat);
    if (o.vet) Items.add('vet', o.vet);
    if (o.decor){ if ((S.decor.owned[o.decor] || 0) < CONFIG.room.maxEach) S.decor.owned[o.decor] = (S.decor.owned[o.decor] || 0) + 1; else { Economy.addCoins(BALANCE.levelRewardDecorCoins); text = Tr(`+{a} (такой предмет уже есть)`, { a: nw(BALANCE.levelRewardDecorCoins, 'монета', 'монеты', 'монет') }); } }
    this.st().push(L); this.st().sort((a, b) => a - b); Save.schedule(); return { ok: true, text }; },
  valid(pk){ return pk == null || (Array.isArray(pk) && pk.length <= 10 && pk.every(x => isInt(x, 5, 50) && x % 5 === 0)); },
};
const Rank = {
  of(L = Dynasty.level()){ let r = BALANCE.core.ranks[0][1]; for (const [lv, n] of BALANCE.core.ranks) if (L >= lv) r = n; return r; },
  next(L = Dynasty.level()){ return BALANCE.core.ranks.find(([lv]) => lv > L) || null; },
};
Unlocks.add(L => L % BALANCE.core.choiceEvery === 0 ? [{ icon: '🎁', text: Tr('выбор награды из трёх') }] : []);
Unlocks.add(L => BALANCE.core.ranks.filter(([lv]) => lv === L && lv > 1).map(([, n]) => ({ icon: '🎖', text: Tr(`звание «{n}»`, { n }) })));
Feed.add(() => { const p = LevelChoice.pending(); return p.length ? { key: 'choice', icon: '🎁', title: p.length === 1 ? Tr(`Награда за {a}-й уровень`, { a: p[0] }) : Tr(`Награды за уровни: {n}`, { n: p.length }), text: Tr('Выбери одну из трёх.'), tab: 'home', go: () => UI.levelChoice(p[0]) } : null; });
// новая династия — выбор наград снова доступен
(function(){ if (typeof Prestige === 'undefined') return; const ps = Prestige.start.bind(Prestige); Prestige.start = function(...a){ const r = ps(...a); if (r && !r.error && S.dyn) S.dyn.pk = []; return r; }; })();
// талон к ветеринару: сначала тратится талон, монеты — только если талонов нет
(function(){ const kv = Know.vet.bind(Know); Know.vet = function(cat, gid){ if (Items.count('vet') > 0 && cat && cat.g && cat.g[gid]){ if (this.fullyKnown(cat, gid)) return { error: Tr('Тут и так всё известно.') };
    Items.add('vet', -1); cat.know[gid] = { a: cat.g[gid].slice() }; const r = Notebook.verify(cat, gid); Save.schedule(); return { ok: true, hypo: r, voucher: true }; } return kv(cat, gid); }; })();
