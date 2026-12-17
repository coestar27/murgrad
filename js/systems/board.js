/* Пункт 20: «Доска заданий» — одно место для всех поручений города.
   Разделы: Заказы, Ночные дела, Происшествия, Комнаты для гостей, Следы, Дружба, Сезон. Каждый раздел регистрирует своя механика
   (Board.add), доска сама собирает список, считает новое и рисует точки. Новые миссии появляются только здесь.
   Уютно: ничего не сгорает, у заданий нет сроков, отказ ничего не стоит.
   Необязательное поле сохранения S.board = { seen: { раздел: [ключи] } } — какие задания игрок уже видел (для точек «новое»). */
const BOARD_SECTIONS = [
  ['orders', Tr('Заказы'), '📜'], ['night', Tr('Ночные дела'), '🌙'], ['incident', Tr('Происшествия'), '❗'], ['guest', Tr('Комнаты для гостей'), '🛋'],
  ['trace', Tr('Следы'), '🐾'], ['friend', Tr('Дружба'), '💛'], ['season', Tr('Сезон'), '🍂'],
];
const Board = {
  src: {},
  /** Механика добавляет раздел: { items(now) → [{ key, … }], render(item, ctx) → узел, intro?, empty? }. */
  add(id, def){ if (!BOARD_SECTIONS.some(s => s[0] === id)) throw new Error(Tr('нет раздела ') + id); this.src[id] = def; return def; },
  sections(){ return BOARD_SECTIONS.filter(([id]) => this.src[id]).map(([id, name, icon]) => ({ id, name, icon, ...this.src[id] })); },
  st(){ if (!S) return null; if (!isObj(S.board)) S.board = { seen: {} }; if (!isObj(S.board.seen)) S.board.seen = {}; return S.board; },
  items(id, now = Date.now()){ const d = this.src[id]; if (!d || !S) return []; try { return (d.items(now) || []).filter(x => x && typeof x.key === 'string'); } catch (e) { return []; } },
  fresh(id, now = Date.now()){ const seen = (S && isObj(S.board) && isObj(S.board.seen) && S.board.seen[id]) || []; return this.items(id, now).filter(x => !seen.includes(x.key)); },
  /** Сколько нового по разделам (для точек на вкладках доски и на «Доме»). */
  counts(now = Date.now()){ const t = {}; for (const s of this.sections()){ const n = this.fresh(s.id, now).length; if (n) t[s.id] = n; } return t; },
  total(now = Date.now()){ return this.sections().reduce((a, s) => a + this.items(s.id, now).length, 0); },
  ack(id, keys){ const b = this.st(); if (!b || !this.src[id]) return; const k = (keys || this.items(id).map(x => x.key)).filter(x => typeof x === 'string' && x.length <= 60);
    b.seen[id] = [...new Set([...k, ...(b.seen[id] || [])])].slice(0, 60); Save.schedule(); },
  /** Правки 5: самое первое открытие доски — всё текущее считается увиденным (точки потом — только у нового). Поле S.board появляется здесь. */
  firstOpen(){ if (!S || isObj(S.board)) return false; this.st(); for (const s of this.sections()) this.ack(s.id); return true; },
  /** Кнопка внутри карточки (выбрать кота, начать) сначала закрывает доску, потом открывает своё окно. */
  closeOnAct(node, ctx){ if (node && ctx) node.addEventListener('click', e => { if (e.target.closest && e.target.closest('button')) ctx.close(); }, true); return node; },
  valid(b){ if (b == null) return true; if (!isObj(b) || Object.keys(b).some(k => k !== 'seen') || !isObj(b.seen)) return false;
    return Object.entries(b.seen).every(([k, v]) => BOARD_SECTIONS.some(s => s[0] === k) && Array.isArray(v) && v.length <= 60 && v.every(x => typeof x === 'string' && x.length <= 60)); },
};
// раздел «Заказы»: прежние заказы жителей переехали сюда
Board.add('orders', { intro: Tr('Жители просят о помощи: головоломки в зданиях и коты с нужными видимыми признаками. Сроков нет.'),
  empty: Tr('Все заказы выполнены. Новые появятся сами — загляни позже.'),
  items(){ return Orders.visible().map(o => ({ key: o.id, o })); },
  render(it, ctx){ return Board.closeOnAct(UI.orderCard(it.o), ctx); },
  footer(ctx){ return UI.weeklyCard ? Board.closeOnAct(UI.weeklyCard(), ctx) : null; } });
