/* Сад и кухня. Пункт 19: вынесено из systems/wave5.js без изменений поведения. */
/* ---------- Сад: 6 грядок, посадить → (полить по желанию) → собрать ---------- */
// min — минут до урожая (реальное время), seed — цена семян, yield — сколько собираешь; полив ускоряет рост на треть (по желанию).
const PLANTS = {
  catgrass:{ name:Tr('Кошачья трава'), min:7, seed:2, yield:2, c:'#7FCB8F', icon:'🌱', desc:Tr('Коты её обожают. Растёт быстро.') },
  mint:{ name:Tr('Мята'), min:10, seed:3, yield:2, c:'#5FBF9A', icon:'🌿', desc:Tr('Освежает и пахнет летом.') },
  chamomile:{ name:Tr('Ромашка'), min:15, seed:3, yield:2, c:'#FFFFFF', icon:'🌼', desc:Tr('Для чая и спокойного сна.') },
  strawberry:{ name:Tr('Клубника'), min:20, seed:5, yield:3, c:'#E2453C', icon:'🍓', desc:Tr('Сладкая — для пирогов.') },
  sunflower:{ name:Tr('Подсолнух'), min:40, seed:6, yield:2, c:'#F5C04A', icon:'🌻', desc:Tr('Высокий и солнечный. Семечки — в печенье.') },
  pumpkin:{ name:Tr('Тыква'), min:60, seed:8, yield:1, c:'#F08A4B', icon:'🎃', desc:Tr('Большая и круглая. Осенью особенно хороша.') },
};
/* Кухня: рецепты из урожая (и рыбы). Бонусы небольшие и честные: угощение («Ухоженный»), монеты, редко — оба. */
const RECIPES = {
  salad:{ name:Tr('Салат из кошачьей травы'), need:{ catgrass:2 }, give:{ treat:1 }, desc:Tr('Одно угощение: кот станет «Ухоженным».') },
  tea:{ name:Tr('Ромашковый чай'), need:{ chamomile:2, mint:1 }, give:{ treat:1, coins:6 }, desc:Tr('Угощение и немного монет от соседей, которым понравился запах.') },
  cookies:{ name:Tr('Мятное печенье'), need:{ mint:2, sunflower:1 }, give:{ treat:2 }, desc:Tr('Два угощения — хватит на двух котов.') },
  pie:{ name:Tr('Клубничный пирог с рыбкой'), need:{ strawberry:2, fish:1 }, give:{ coins:30 }, desc:Tr('Мишка Крендель покупает такие пироги.') },
  pumpkinpie:{ name:Tr('Тыквенный пирог'), need:{ pumpkin:1, strawberry:1 }, give:{ coins:34, treat:1 }, desc:Tr('Осенний пирог: монеты и угощение.') },
};

const Garden = {
  N: 6,
  st(){ if (!S) return null; if (!isObj(S.garden)) S.garden = { beds: [], got: 0, bag: {} }; const g = S.garden; if (!isObj(g.bag)) g.bag = {}; while (g.beds.length < this.N) g.beds.push(null); return g; },
  /** Сколько минут нужно этому растению (весной — быстрее на 20%, полив — ещё на треть). */
  need(b){ const P = PLANTS[b.p]; let m = P.min * 60e3; if (Season.id() === 'spring') m *= .8; if (b.w) m *= .67; if (Cats.list().some(c => c.myth === 'clock' && MYTHS.clock)) m *= 1 - MYTHS.clock.garden; /* этап 6: Часовщик */ return m; },
  ready(b, now = Date.now()){ return !!b && now - b.at >= this.need(b); },
  progress(b, now = Date.now()){ return b ? Math.min(1, (now - b.at) / this.need(b)) : 0; },
  plant(i, p){ const g = this.st(), P = PLANTS[p]; if (!P || !isInt(i, 0, this.N - 1)) return { error:Tr('Нет такой грядки.') }; if (g.beds[i]) return { error:Tr('Грядка занята.') };
    if (S.coins < P.seed) return { error:Tr(`Семена стоят {a}.`, { a: nw(P.seed, 'монету', 'монеты', 'монет') }) }; Economy.addCoins(-P.seed); g.beds[i] = { p, at: Date.now(), w: 0 }; Save.schedule(); return { ok: true }; },
  water(i){ const b = this.st().beds[i]; if (!b) return { error:Tr('Здесь ничего не растёт.') }; if (b.w) return { error:Tr('Уже полито — растёт быстрее.') }; if (this.ready(b)) return { error:Tr('Уже созрело!') }; b.w = 1; Save.schedule(); return { ok: true }; },
  /** Сбор: урожай в кладовку (S.items, ключи g_*). Осенью — на один больше. */
  harvest(i){ const g = this.st(), b = g.beds[i]; if (!b) return { error:Tr('Пусто.') }; if (!this.ready(b)) return { error:Tr('Ещё не созрело.') };
    const P = PLANTS[b.p], n = P.yield + (Season.id() === 'autumn' ? 1 : 0); this.bagAdd(b.p, n); g.beds[i] = null; g.got++; Save.schedule(); return { p: b.p, n }; },
  /** Урожай лежит в своём мешке сада (S.garden.bag), а не в общей кладовке. */
  bagAdd(id, n){ const b = this.st().bag; b[id] = Math.max(0, Math.min(9999, (b[id] || 0) + n)); if (!b[id]) delete b[id]; },
  have(id){ return id === 'fish' ? Object.values(S.fish && S.fish.bag || {}).reduce((n, v) => n + v, 0) : (this.st().bag[id] || 0); },
  canCook(r){ const R = RECIPES[r]; return !!R && Object.entries(R.need).every(([k, n]) => this.have(k) >= n); },
  /** Готовить: тратит урожай (рыба — самая дешёвая из ведёрка), даёт угощения и/или монеты. */
  cook(r){ const R = RECIPES[r]; if (!R) return { error:Tr('Нет такого рецепта.') }; if (!this.canCook(r)) return { error:Tr('Не хватает продуктов.') };
    for (const [k, n] of Object.entries(R.need)){ if (k === 'fish'){ for (let j = 0; j < n; j++){ const id = Object.keys(S.fish.bag).filter(f => S.fish.bag[f] > 0).sort((a, b) => FISH[a].price - FISH[b].price)[0]; S.fish.bag[id]--; if (!S.fish.bag[id]) delete S.fish.bag[id]; } }
      else this.bagAdd(k, -n); }
    if (R.give.treat) Items.add('treat', R.give.treat); if (R.give.coins) Economy.addCoins(R.give.coins); Save.schedule(); return { ok: true, give: R.give }; },
  valid(g){ if (g == null) return true; return isObj(g) && Object.keys(g).every(k => ['beds', 'got', 'bag'].includes(k)) && (g.bag == null || (isObj(g.bag) && Object.entries(g.bag).every(([k, v]) => Object.prototype.hasOwnProperty.call(PLANTS, k) && isInt(v, 0, 9999)))) && Array.isArray(g.beds) && g.beds.length <= 6 && isInt(g.got || 0, 0, 1e7) && Object.keys(g.bag || {}).length <= 12
    && g.beds.every(b => b === null || (isObj(b) && Object.prototype.hasOwnProperty.call(PLANTS, b.p) && isNum(b.at, 0, 1e14) && isInt(b.w, 0, 1) && Object.keys(b).length === 3)); },
};
