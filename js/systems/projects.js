/* Правки 6: «долгие траты» — уютные покупки надолго. Только облик и радость, никакой силы (ни бонусов к монетам, ни опыта).
   1) Городские проекты: 5 строек, открываются по одной на уровнях династии (BALANCE.spend.long.projLv). Игрок вносит монеты (+50, +200, «Сколько есть»),
      жители добавляют к каждому взносу немного от себя. Прогресс не сгорает. На карте 3 стадии: забор с табличкой → леса → готово (js/ui/projects-ui.js).
   2) Отделка комнат: у каждой комнаты 3 уровня (BALANCE.spend.long.finish) — меняются стены, пол, окно и свет (js/ui/rooms-art.js).
   3) Украшения салона: покупаются один раз (цена в GROOM.acc), надеть можно на любого кота. Не закрывают уши, глаза, хвост и узор.
   Необязательные поля сохранения (строго проверяются в validateSave):
   S.proj = { id: вложено монет вместе с жителями }, S.finish = { комната: 1…3 }, S.accOwn = [id купленных украшений]. */
const PROJECTS = [
  { id:'bridge', name:Tr('Мост через ручей'), icon:'🌉', who:Tr('Бобр Грызь'), at:[1041, 536], w:62, h:58,
    desc:Tr('Ручей от пруда к морю. Бобр давно мечтает о горбатом мостике с фонариками — чтобы все ходили в гости посуху.'),
    thanks:Tr('Мои брёвна наконец пригодились! Теперь по мостику гуляют все — даже утки иногда.') },
  { id:'fishpond', name:Tr('Фонтан с рыбками'), icon:'⛲', who:Tr('Утка Кряк-Кряк'), at:[1321, 162], w:78, h:56,
    desc:Tr('Каменная чаша на холме, в ней плавают золотые рыбки, а посередине журчит струйка.'),
    thanks:Tr('Кря! Рыбки довольны, я довольна, коты смотрят на рыбок и тоже довольны. Только смотрят!') },
  { id:'rink', name:Tr('Каток и цветочная площадка'), icon:'⛸', who:Tr('Пингвин Окунёк'), at:[1203, 34], w:80, h:56,
    desc:Tr('Зимой — каток с огоньками, в остальные сезоны — круглая площадка с клумбами и скамейкой.'),
    thanks:Tr('Скользко — значит, весело! А летом тут пахнет цветами. Спасибо от всех пингвинов Мурграда (это я).') },
  { id:'greenhouse', name:Tr('Оранжерея'), icon:'🪴', who:Tr('Ёжиха Иголочка'), at:[1167, 82], w:60, h:50,
    desc:Tr('Стеклянный домик для редких растений. Внутри всегда тепло, даже когда на холме снег.'),
    thanks:Tr('Мои кактусы передают привет. Они колючие, но очень благодарные.') },
  // игра 2.4: бывшая «Карусель» (карусель уже есть на ярмарке). Внутренний id и поле сохранения прежние — carousel
  { id:'carousel', name:Tr('Беседка с фонариками'), icon:'🏮', who:Tr('Енот Шнырь'), at:[1352, 30], w:60, h:50,
    desc:Tr('Деревянная беседка на холме, под крышей — гирлянда бумажных фонариков. Вечером тут тепло и светло, а коты слушают сверчков.'),
    thanks:Tr('Ура, беседка! Вечером зажжём фонарики и будем пить чай. Коты уже заняли лучшие места.') },
];
const Projects = {
  B(){ return BALANCE.spend.long; },
  get(id){ return PROJECTS.find(p => p.id === id) || null; },
  price(id){ return this.B().projects[id] || 0; },
  lv(id){ return this.B().projLv[id] || 99; },
  got(id){ return S && isObj(S.proj) && isInt(S.proj[id], 0, 1e6) ? S.proj[id] : 0; },
  done(id){ return this.got(id) >= this.price(id); },
  /** Открыт: уровень династии достигнут (после «Новой династии» начатое и открытое раньше остаётся открытым). */
  open(id){ return !!S && !!this.get(id) && (Dynasty.level() >= this.lv(id) || this.got(id) > 0 || (typeof Prestige !== 'undefined' && Prestige.count() > 0)); },
  /** 0 — ещё нет; 1 — забор с табличкой; 2 — леса (собрана половина); 3 — готово. */
  stage(id){ if (!this.open(id)) return 0; const g = this.got(id), p = this.price(id); return g >= p ? 3 : g * 2 >= p ? 2 : 1; },
  list(){ return PROJECTS.filter(p => this.open(p.id)); },
  next(){ return PROJECTS.find(p => !this.open(p.id)) || null; },
  /** Подпись для кэша карты: стадии всех проектов (и сезон для катка). */
  sig(){ return PROJECTS.map(p => this.stage(p.id)).join(''); },
  /** Сколько монет игроку ещё вносить (с учётом доли жителей). */
  left(id){ const rest = this.price(id) - this.got(id); return rest <= 0 ? 0 : Math.ceil(rest / (1 + this.B().residents)); },
  /** Взнос: n монет или 'all' («Сколько есть»). Жители добавляют свою долю. Возвращает { ok, n, add, done } или { error }. */
  give(id, n){ const p = this.get(id); if (!p) return { error:Tr('Такого проекта нет.') }; if (!this.open(id)) return { error:Tr(`Проект откроется на {a}-м уровне династии.`, { a: this.lv(id) }) };
    if (this.done(id)) return { error:Tr('Этот проект уже готов.') };
    const want = n === 'all' ? S.coins : (isInt(n, 1, 1e6) ? n : 0), pay = Math.min(want, S.coins, this.left(id));
    if (pay <= 0) return { error: S.coins <= 0 ? Tr('Монет пока нет — проект подождёт.') : Tr('Нужно хотя бы немного монет.') };
    const st0 = this.stage(id), add = Math.min(this.price(id) - this.got(id), pay + Math.floor(pay * this.B().residents));
    Economy.addCoins(-pay); if (!isObj(S.proj)) S.proj = {}; S.proj[id] = this.got(id) + add;
    const done = this.done(id);
    if (done){ const cat = Cats.list().find(c => c.home === 'house' && !c.myth) || Cats.list()[0]; if (cat) Album.add('project', cat, Tr(`{name} готов! {who}: «{thanks}»`, { name: p.name, who: p.who, thanks: p.thanks })); }
    Save.schedule(); return { ok:true, n: pay, add: add - pay, done, stage: this.stage(id), grew: this.stage(id) > st0 }; },
  valid(v){ if (v == null) return true; if (!isObj(v)) return false;
    return Object.entries(v).every(([k, n]) => Object.prototype.hasOwnProperty.call(BALANCE.spend.long.projects, k) && isInt(n, 0, BALANCE.spend.long.projects[k])); },
};
/* Отделка комнат: 3 уровня. 1 — «Уют» (шторы и коврик), 2 — «Тепло» (рамки, полка, гирлянда), 3 — «Красота» (люстра, лепнина, растения). */
const FINISH_NAMES = [Tr('Как есть'), Tr('Уют'), Tr('Тепло'), Tr('Красота')];
const FINISH_DESC = ['', Tr('Шторы с подхватами, мягкий коврик и тёплый свет.'), Tr('Рамки с картинками, полочка и гирлянда-огоньки на карнизе.'), Tr('Люстра, лепнина под потолком, растения в кадках и блестящий пол.')];
const Finish = {
  lv(r){ return S && isObj(S.finish) && isInt(S.finish[r], 1, 3) ? S.finish[r] : 0; },
  price(r){ const L = this.lv(r); return L >= 3 ? 0 : BALANCE.spend.long.finish[L]; },
  can(r){ return !!S && !!ROOMS[r] && Places.openRooms().includes(r); },
  buy(r){ if (!this.can(r)) return { error:Tr('Сначала открой эту комнату.') }; const L = this.lv(r); if (L >= 3) return { error:Tr('Комната уже отделана полностью.') };
    const p = this.price(r); if (S.coins < p) return { error:Tr(`Нужно {a}.`, { a: nw(p, 'монета', 'монеты', 'монет') }) };
    Economy.addCoins(-p); if (!isObj(S.finish)) S.finish = {}; S.finish[r] = L + 1; Save.schedule(); return { ok:true, lv: L + 1 }; },
  total(){ return ROOM_IDS.reduce((n, r) => n + this.lv(r), 0); },
  valid(v){ if (v == null) return true; if (!isObj(v)) return false; return Object.entries(v).every(([k, n]) => Object.prototype.hasOwnProperty.call(ROOMS, k) && isInt(n, 1, 3)); },
};
/* Украшения салона: бесплатные — прежние (без цены), новые покупаются один раз. */
const AccShop = {
  price(id){ const a = GROOM.acc[id]; return a && a.price ? a.price : 0; },
  owned(id){ if (!GROOM.acc[id]) return false; return !this.price(id) || (!!S && Array.isArray(S.accOwn) && S.accOwn.includes(id)); },
  buy(id){ const a = GROOM.acc[id]; if (!a || !a.price) return { error:Tr('Это украшение не продаётся.') }; if (this.owned(id)) return { error:Tr('Уже куплено.') };
    if (S.coins < a.price) return { error:Tr(`Нужно {a}.`, { a: nw(a.price, 'монета', 'монеты', 'монет') }) }; Economy.addCoins(-a.price); if (!Array.isArray(S.accOwn)) S.accOwn = []; S.accOwn.push(id); Save.schedule(); return { ok:true }; },
  shop(){ return Object.keys(GROOM.acc).filter(id => this.price(id)); },
  valid(v){ if (v == null) return true; return Array.isArray(v) && v.length <= 40 && new Set(v).size === v.length && v.every(x => typeof x === 'string' && Object.prototype.hasOwnProperty.call(GROOM.acc, x) && !!GROOM.acc[x].price); },
};
/** Сумма всех долгих трат (для Debug.coinSim): сколько монет вносит сам игрок. */
function longSpendTotal(){ const L = BALANCE.spend.long, pr = Object.values(L.projects).reduce((a, b) => a + Math.ceil(b / (1 + L.residents)), 0);
  return { projects: pr, finish: ROOM_IDS.length * L.finish.reduce((a, b) => a + b, 0), acc: AccShop.shop().reduce((n, id) => n + AccShop.price(id), 0) }; }
// раздел «Проекты» на доске заданий: открытые стройки и следующая
BOARD_SECTIONS.push(['projects', Tr('Проекты'), '🏗']);
Board.add('projects', { intro: Tr('Город строит красивое вместе с тобой: вноси монеты, когда хочется, — жители тоже добавляют от себя. Ничего не сгорает и не торопит.'),
  empty: Tr('Все проекты готовы — город сияет!'),
  items(){ const out = Projects.list().filter(p => !Projects.done(p.id)).map(p => ({ key: 'pj:' + p.id + ':' + Projects.stage(p.id), p }));
    const nx = Projects.next(); if (nx) out.push({ key: 'pjn:' + nx.id, next: nx }); return out; },
  render(it, ctx){ return UI.projectCard(it, ctx); } });
