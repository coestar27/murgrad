/* Этап 5 (ночь 16.12): волна 5 «Жизнь мира» — сезоны по настоящему календарю, простой сад, кухня, украшения города, фото-режим.
   Необязательные поля сохранения: S.garden, S.tdeco (создаются сами, строго проверяются). Таймеры сада — реальное время, без увядания и штрафов. */
const Season = {
  force: null,
  /** Сезон по настоящему календарю: winter (дек–фев), spring, summer, autumn. */
  id(d = new Date()){ if (this.force) return this.force; const m = d.getMonth(); return m === 11 || m < 2 ? 'winter' : m < 5 ? 'spring' : m < 8 ? 'summer' : 'autumn'; },
  name(id = this.id()){ return { winter:'Зима', spring:'Весна', summer:'Лето', autumn:'Осень' }[id]; },
  text(id = this.id()){ return { winter:'Снег на крышах, огоньки в окнах. Новогоднее убранство — часть всей зимы.', spring:'Цветёт сирень и вишня, в саду всё растёт быстрее.',
    summer:'Яркое солнце и Летний фестиваль: на ярмарке всё дешевле.', autumn:'Листопад и урожай: в саду собирают больше.' }[id]; },
  /** Летний фестиваль — скидка на ярмарке. */
  festival(){ return this.id() === 'summer'; },
};
/** Зимний вид города и сада (снег, огоньки) — вся зима, а не только праздничные дни. Подарки и праздничные заказы — по-прежнему 20.12–14.01. */
Holiday.look = function(){ if (typeof S === 'undefined' || !S) return false; if (S.settings && S.settings.holiday === false) return false; return this.force != null ? !!this.force : Season.id() === 'winter' || this.inSeason(); };

/* ---------- Сад: 6 грядок, посадить → (полить по желанию) → собрать ---------- */
// min — минут до урожая (реальное время), seed — цена семян, yield — сколько собираешь; полив ускоряет рост на треть (по желанию).
const PLANTS = {
  catgrass:{ name:'Кошачья трава', min:20, seed:2, yield:2, c:'#7FCB8F', icon:'🌱', desc:'Коты её обожают. Растёт быстро.' },
  mint:{ name:'Мята', min:30, seed:3, yield:2, c:'#5FBF9A', icon:'🌿', desc:'Освежает и пахнет летом.' },
  chamomile:{ name:'Ромашка', min:45, seed:3, yield:2, c:'#FFFFFF', icon:'🌼', desc:'Для чая и спокойного сна.' },
  strawberry:{ name:'Клубника', min:60, seed:5, yield:3, c:'#E2453C', icon:'🍓', desc:'Сладкая — для пирогов.' },
  sunflower:{ name:'Подсолнух', min:120, seed:6, yield:2, c:'#F5C04A', icon:'🌻', desc:'Высокий и солнечный. Семечки — в печенье.' },
  pumpkin:{ name:'Тыква', min:180, seed:8, yield:1, c:'#F08A4B', icon:'🎃', desc:'Большая и круглая. Осенью особенно хороша.' },
};
/* Кухня: рецепты из урожая (и рыбы). Бонусы небольшие и честные: угощение («Ухоженный»), монеты, редко — оба. */
const RECIPES = {
  salad:{ name:'Салат из кошачьей травы', need:{ catgrass:2 }, give:{ treat:1 }, desc:'Одно угощение: кот станет «Ухоженным».' },
  tea:{ name:'Ромашковый чай', need:{ chamomile:2, mint:1 }, give:{ treat:1, coins:6 }, desc:'Угощение и немного монет от соседей, которым понравился запах.' },
  cookies:{ name:'Мятное печенье', need:{ mint:2, sunflower:1 }, give:{ treat:2 }, desc:'Два угощения — хватит на двух котов.' },
  pie:{ name:'Клубничный пирог с рыбкой', need:{ strawberry:2, fish:1 }, give:{ coins:30 }, desc:'Пекарь Пышкин покупает такие пироги.' },
  pumpkinpie:{ name:'Тыквенный пирог', need:{ pumpkin:1, strawberry:1 }, give:{ coins:34, treat:1 }, desc:'Осенний пирог: монеты и угощение.' },
};
/* Украшения города: ставятся на свободные места карты. Чисто для красоты (без бонусов) — приятная трата монет. */
const TDECOR = {
  flowerbed:{ name:'Клумба', price:40, desc:'Яркие цветы у дорожки.' },
  bench:{ name:'Скамейка', price:50, desc:'Чтобы коты отдыхали после прогулки.' },
  lantern:{ name:'Фонарь', price:60, desc:'Тёплый свет вечером.' },
  garland:{ name:'Гирлянда с флажками', price:45, desc:'Праздник каждый день.' },
  birdhouse:{ name:'Скворечник', price:35, desc:'Птички довольны, коты заинтересованы.' },
  fountain2:{ name:'Поилка-фонтанчик', price:80, desc:'Для котов и птиц.' },
};
// места на западной половине карты (точка опоры на земле), свободные от зданий и дорог — проверены на снимках
const TDECOR_SPOTS = [[272, 300], [418, 300], [272, 362], [418, 362], [495, 405], [60, 655], [180, 654], [300, 655], [420, 655], [540, 655]]; // парк у фонтана, рынок, набережная

const Garden = {
  N: 6,
  st(){ if (!S) return null; if (!isObj(S.garden)) S.garden = { beds: [], got: 0, bag: {} }; const g = S.garden; if (!isObj(g.bag)) g.bag = {}; while (g.beds.length < this.N) g.beds.push(null); return g; },
  /** Сколько минут нужно этому растению (весной — быстрее на 20%, полив — ещё на треть). */
  need(b){ const P = PLANTS[b.p]; let m = P.min * 60e3; if (Season.id() === 'spring') m *= .8; if (b.w) m *= .67; if (Cats.list().some(c => c.myth === 'clock' && MYTHS.clock)) m *= 1 - MYTHS.clock.garden; /* этап 6: Часовщик */ return m; },
  ready(b, now = Date.now()){ return !!b && now - b.at >= this.need(b); },
  progress(b, now = Date.now()){ return b ? Math.min(1, (now - b.at) / this.need(b)) : 0; },
  plant(i, p){ const g = this.st(), P = PLANTS[p]; if (!P || !isInt(i, 0, this.N - 1)) return { error:'Нет такой грядки.' }; if (g.beds[i]) return { error:'Грядка занята.' };
    if (S.coins < P.seed) return { error:`Семена стоят ${P.seed} монет.` }; Economy.addCoins(-P.seed); g.beds[i] = { p, at: Date.now(), w: 0 }; Save.schedule(); return { ok: true }; },
  water(i){ const b = this.st().beds[i]; if (!b) return { error:'Здесь ничего не растёт.' }; if (b.w) return { error:'Уже полито — растёт быстрее.' }; if (this.ready(b)) return { error:'Уже созрело!' }; b.w = 1; Save.schedule(); return { ok: true }; },
  /** Сбор: урожай в кладовку (S.items, ключи g_*). Осенью — на один больше. */
  harvest(i){ const g = this.st(), b = g.beds[i]; if (!b) return { error:'Пусто.' }; if (!this.ready(b)) return { error:'Ещё не созрело.' };
    const P = PLANTS[b.p], n = P.yield + (Season.id() === 'autumn' ? 1 : 0); this.bagAdd(b.p, n); g.beds[i] = null; g.got++; Save.schedule(); return { p: b.p, n }; },
  /** Урожай лежит в своём мешке сада (S.garden.bag), а не в общей кладовке. */
  bagAdd(id, n){ const b = this.st().bag; b[id] = Math.max(0, Math.min(9999, (b[id] || 0) + n)); if (!b[id]) delete b[id]; },
  have(id){ return id === 'fish' ? Object.values(S.fish && S.fish.bag || {}).reduce((n, v) => n + v, 0) : (this.st().bag[id] || 0); },
  canCook(r){ const R = RECIPES[r]; return !!R && Object.entries(R.need).every(([k, n]) => this.have(k) >= n); },
  /** Готовить: тратит урожай (рыба — самая дешёвая из ведёрка), даёт угощения и/или монеты. */
  cook(r){ const R = RECIPES[r]; if (!R) return { error:'Нет такого рецепта.' }; if (!this.canCook(r)) return { error:'Не хватает продуктов.' };
    for (const [k, n] of Object.entries(R.need)){ if (k === 'fish'){ for (let j = 0; j < n; j++){ const id = Object.keys(S.fish.bag).filter(f => S.fish.bag[f] > 0).sort((a, b) => FISH[a].price - FISH[b].price)[0]; S.fish.bag[id]--; if (!S.fish.bag[id]) delete S.fish.bag[id]; } }
      else this.bagAdd(k, -n); }
    if (R.give.treat) Items.add('treat', R.give.treat); if (R.give.coins) Economy.addCoins(R.give.coins); Save.schedule(); return { ok: true, give: R.give }; },
  valid(g){ if (g == null) return true; return isObj(g) && Object.keys(g).every(k => ['beds', 'got', 'bag'].includes(k)) && (g.bag == null || (isObj(g.bag) && Object.entries(g.bag).every(([k, v]) => Object.prototype.hasOwnProperty.call(PLANTS, k) && isInt(v, 0, 9999)))) && Array.isArray(g.beds) && g.beds.length <= 6 && isInt(g.got || 0, 0, 1e7) && Object.keys(g.bag || {}).length <= 12
    && g.beds.every(b => b === null || (isObj(b) && Object.prototype.hasOwnProperty.call(PLANTS, b.p) && isNum(b.at, 0, 1e14) && isInt(b.w, 0, 1) && Object.keys(b).length === 3)); },
};
const TownDecor = {
  st(){ if (!S) return null; if (!isObj(S.tdeco)) S.tdeco = { at: {} }; return S.tdeco; },
  /** Поставить украшение на свободное место (за монеты). Можно убрать — монеты не возвращаются, но и ничего не теряется сверх этого. */
  buy(id, spot){ const T = TDECOR[id], st = this.st(); if (!T || !Object.prototype.hasOwnProperty.call(TDECOR, id)) return { error:'Нет такого украшения.' };
    if (!isInt(spot, 0, TDECOR_SPOTS.length - 1)) return { error:'Нет такого места.' }; if (st.at[spot]) return { error:'Место занято.' };
    if (S.coins < T.price) return { error:`Нужно ${T.price} монет.` }; Economy.addCoins(-T.price); st.at[spot] = id; Save.schedule(); return { ok: true }; },
  remove(spot){ const st = this.st(); if (!st.at[spot]) return { error:'Здесь пусто.' }; delete st.at[spot]; Save.schedule(); return { ok: true }; },
  valid(t){ if (t == null) return true; return isObj(t) && Object.keys(t).every(k => k === 'at') && isObj(t.at) && Object.entries(t.at).every(([k, v]) => /^\d{1,2}$/.test(k) && +k < TDECOR_SPOTS.length && typeof v === 'string' && Object.prototype.hasOwnProperty.call(TDECOR, v)); },
};
