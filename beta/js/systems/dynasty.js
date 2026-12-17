/* Дополнение 2 (Б3): уровень династии и мифические коты (по одному на игрока, только за уровни, не наследуются). */
const DYN_LABELS = { order:Tr('заказ'), star:Tr('звёзды'), birth:Tr('котёнок'), discovery:Tr('открытие в Котопедии'), gene:Tr('страница книги генов'), fish:Tr('новая рыба'), match:Tr('рекорд «Сокровищ»'), matchLevel:Tr('уровень «Сокровищ»'), guide:Tr('статья путеводителя'), show:Tr('выставка'), trip:Tr('экспедиция'), story:Tr('глава «Тайны старого Мурграда»'), game:Tr('рекорд в «Игровом дворике»') };
const Dynasty = {
  xp(){ return (S && S.dyn && S.dyn.xp) || 0; },
  level(xp = this.xp()){ const T = CONFIG.dynasty.levels; let L = 1; for (let i = 0; i < T.length; i++) if (xp >= T[i]) L = i + 1; return L; },
  maxLevel(){ return CONFIG.dynasty.levels.length; },
  /** Прогресс внутри уровня: { lvl, cur, need, p }. */
  progress(){ const T = CONFIG.dynasty.levels, x = this.xp(), L = this.level(x); if (L >= T.length) return { lvl: L, cur: 0, need: 0, p: 1 };
    return { lvl: L, cur: x - T[L - 1], need: T[L] - T[L - 1], p: (x - T[L - 1]) / (T[L] - T[L - 1]) }; },
  /** Начислить опыт. kind — ключ CONFIG.dynasty.xp, n — множитель (например, число звёзд). */
  add(kind, n = 1){ if (!S || !S.dyn) return 0; let v = (CONFIG.dynasty.xp[kind] || 0) * (typeof n === 'number' && isFinite(n) ? Math.max(0, Math.min(n, 99)) : 1);
    if (kind === 'match') v = CONFIG.dynasty.xp.match; if (!v) return 0;
    const before = this.level(); S.dyn.xp = Math.min(1e7, Math.round(S.dyn.xp + v)); const after = this.level(); Save.schedule();
    if (after > before){ for (let L = before + 1; L <= after; L++) S.album && UI && UI._ready && Album.add('level', Cats.list().find(c => c.home !== 'guest') || null, Tr(`Династия достигла уровня {L}!`, { L }));
      if (typeof UI !== 'undefined' && UI._ready && !this.quiet) setTimeout(() => UI.levelUp(after), 400); }
    this.check(); if (typeof UI !== 'undefined' && UI.dynPill) UI.dynPill(); return v; },
  /** Выдать заслуженных мифических котов (каждого — один раз). Возвращает новых. */
  check(){ if (!S || !S.dyn) return []; const L = this.level(), out = [];
    for (const id of DYN_MYTH_IDS) if (MYTHS[id].level <= L && !S.dyn.got[id]){ const c = this.makeMyth(id); S.dyn.got[id] = c.id; Cats.add(c);
      Album.add('myth', c, Tr(`{name} {a} в династию: награда за уровень {b}!`, { name: c.name, a: catG(c, 'пришёл', 'пришла'), b: MYTHS[id].level })); out.push(c); }
    this.winterCheck(); this.rewards(L);
    if (out.length){ Save.schedule(); if (typeof UI !== 'undefined' && UI._ready && !this.quiet) setTimeout(() => out.forEach((c, i) => setTimeout(() => UI.mythArrive(c), i * 2600)), 900); }
    return out; },
  /** Волна 1: награды за уровни 26–50 из BALANCE.levelRewards. Каждая выдаётся один раз: S.dyn.rw — последний награждённый уровень.
      Возвращает список выданного; текст для праздника — в this.lastReward[L]. */
  lastReward: {},
  rewards(L = this.level()){ if (!S || !S.dyn) return []; const RW = BALANCE.levelRewards, out = []; let rw = isInt(S.dyn.rw, 0, 99) ? S.dyn.rw : 0;
    for (const k of Object.keys(RW).map(Number).sort((a, b) => a - b)){ if (k <= rw || k > L) continue; const r = RW[k], got = [];
      if (r.coins){ Economy.addCoins(r.coins); got.push(`+${nw(r.coins, 'монета', 'монеты', 'монет')}`); }
      if (r.treat){ Items.add('treat', r.treat); got.push(Tr(`угощение ×{treat}`, { treat: r.treat })); }
      if (r.decor && DECOR[r.decor]){ if ((S.decor.owned[r.decor] || 0) < CONFIG.room.maxEach){ S.decor.owned[r.decor] = (S.decor.owned[r.decor] || 0) + 1; got.push(Tr(`«{a}» в кладовку`, { a: DECOR[r.decor].name })); }
        else { Economy.addCoins(BALANCE.levelRewardDecorCoins); got.push(`+${nw(BALANCE.levelRewardDecorCoins, 'монета', 'монеты', 'монет')}`); } }
      if (r.card){ got.push(Tr('открытка')); if (typeof Album !== 'undefined' && S.album) Album.add('level', Cats.list().find(c => c.home !== 'guest') || null, Tr('Открытка: ') + r.card); }
      this.lastReward[k] = { text: got.join(', '), card: r.card || '' }; out.push({ level: k, ...r }); rw = k; }
    if (out.length){ S.dyn.rw = rw; Save.schedule(); }
    return out; },
  /** Мифический кот: видимые гены — из MYTHS.look, остальное — как у бродяг. Облик и способность — от cat.myth, а не от генов. */
  makeMyth(id){ const M = MYTHS[id], R = mulberry32((M.seed ^ (S.created >>> 0)) >>> 0);
    const g = Debug.geno(M.look, R); // как в одобренной галерее: видимые гены — из облика, остальные — спокойные
    const c = Cats.make({ g, name: M.name, seed: M.seed, char: M.char, origin: 'myth' }); c.myth = id; c.home = 'house'; c.grownAt = 0; return c; },
  /** Опыт за прошлые достижения (миграция 7 → 8): заказы, звёзды, котята, Котопедия и книга генов. */
  retro(s){ const X = CONFIG.dynasty.xp, cats = isObj(s.cats) ? Object.values(s.cats) : [];
    const orders = isObj(s.orders) ? Object.keys(s.orders).length : 0, stars = isObj(s.puzzles) ? Object.values(s.puzzles).reduce((n, p) => n + (isObj(p) && isInt(p.stars, 0, 3) ? p.stars : 0), 0) : 0;
    const kittens = cats.filter(c => isObj(c) && Array.isArray(c.parents)).length, cx = isObj(s.codex) ? s.codex : {};
    const genes = isObj(cx.genes) ? Object.keys(cx.genes) : [], breeds = isObj(cx.breeds) ? Object.keys(cx.breeds).length : 0;
    const muts = genes.filter(k => { const [g, a] = k.split(':'); return GENES[g] && GENES[g].alleles[a] && GENES[g].alleles[a].mutant; }).length;
    return Math.min(1e7, orders * X.order + stars * X.star + kittens * X.birth + (breeds + muts) * X.discovery + genes.length * X.gene); },
  /** Этап 3: мифический кот за особое дело (сюжет, горы, выставки) — один раз на игрока, как Снежный Вихрь. */
  special(id, note){ if (!S || !S.dyn || !MYTHS[id] || S.dyn.got[id]) return null; const c = this.makeMyth(id); S.dyn.got[id] = c.id; Cats.add(c);
    Album.add('myth', c, note || Tr(`{name} {a} в Мурград!`, { name: c.name, a: catG(c, 'пришёл', 'пришла') })); Save.schedule(); if (typeof UI !== 'undefined' && UI._ready && !this.quiet) setTimeout(() => UI.mythArrive(c), 1400); return c; },
  /** Мифический кот — по самому коту (не по генам). */
  tierOf(cat){ return cat && cat.myth && MYTHS[cat.myth] ? 'mythic' : null; },
  care(){ if (!S) return 0; const w = Holiday.shop(); /* праздничный сезон (или проверка разработчика) */ return Cats.list().filter(c => c.myth && MYTHS[c.myth] && c.home !== 'guest')
    .reduce((n, c) => n + (MYTHS[c.myth].care || 0) + (w && MYTHS[c.myth].winterCare ? MYTHS[c.myth].winterCare : 0), 0); },
  /** Зимний мифический кот: приходит, когда за праздничный сезон забрано MYTHS.snow.gifts подарков. Только в сезон, один раз. */
  winterCheck(){ if (!S || !S.dyn || S.dyn.got.snow || !Holiday.shop()) return null;
    const h = isObj(S.hol) ? S.hol : {}; if (h.season !== Holiday.season() || !(h.n >= MYTHS.snow.gifts)) return null;
    const c = this.makeMyth('snow'); S.dyn.got.snow = c.id; Cats.add(c); Album.add('myth', c, Tr(`{name} {a} в Мурград с первой метелью!`, { name: c.name, a: catG(c, 'пришёл', 'пришла') })); Save.schedule();
    if (typeof UI !== 'undefined' && UI._ready && !this.quiet) setTimeout(() => UI.mythArrive(c), 1400);
    return c; },
};
const MYTHIC_TIER = { id:'mythic', name:Tr('Мифический') };
/** Путеводитель: состояние статей (S.guide = { seen: здание → когда впервые зашёл, read: статья → когда впервые прочитана }). */
const Guide = {
  ids(){ return GUIDE_IDS; },
  visit(b){ if (!S || !S.guide || !GUIDE_BUILDINGS[b] || S.guide.seen[b]) return; S.guide.seen[b] = Date.now(); Save.schedule(); },
  /** 'full' — можно читать; 'teaser' — открыто, но ещё не посещено; 'locked' — здание закрыто. */
  state(id){ const [k, x] = id.split(':');
    if (k === 'b'){ if (!Town.isOpen(x)) return 'locked'; return S.guide.seen[x] || Dev.on() ? 'full' : 'teaser'; }
    const G = GUIDE_SYSTEMS[x]; if (!G) return 'locked'; return !G.need || Town.isOpen(G.need) ? 'full' : 'locked'; },
  /** Отметить статью прочитанной: первое прочтение — опыт династии. */
  read(id){ if (this.state(id) !== 'full' || S.guide.read[id]) return false; S.guide.read[id] = Date.now(); Dynasty.add('guide'); Save.schedule(); return true; },
  percent(){ return Math.round(Object.keys(S.guide.read).filter(id => GUIDE_IDS.includes(id)).length / GUIDE_IDS.length * 100); },
  title(id){ const [k, x] = id.split(':'); return k === 'b' ? BUILDINGS[x] : GUIDE_SYSTEMS[x].title; },
  icon(id){ const [k, x] = id.split(':'); return (k === 'b' ? GUIDE_BUILDINGS[x] : GUIDE_SYSTEMS[x]).icon; },
  /** Посещённые раньше здания (миграция 7 → 8): открытые здания считаются посещёнными. */
  retroSeen(s){ const seen = {}, now = Date.now(), done = isObj(s.orders) ? Object.keys(s.orders).length : 0, open = isObj(s.town) && Array.isArray(s.town.open) ? s.town.open : [];
    for (const b of Object.keys(GUIDE_BUILDINGS)){ const L = BUILDING_LOCKS[b]; if (!L || open.includes(b) || (!L.coins && done >= (L.orders || 0))) seen[b] = now; }
    return seen; },
};
