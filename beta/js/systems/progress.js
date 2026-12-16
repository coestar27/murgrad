/* Что откроется на уровнях и лента «Что сейчас готово». Пункт 19: вынесено из systems/yadro.js без изменений поведения. */
/* Волна «Ядро» (по разбору docs/analiz-i-idei.md). Логика отдельно от экранов. Главный принцип: подсказки, прогнозы и награды
   опираются только на знания игрока (видимые признаки, отметки носителей, ветеринар, потомство) — скрытые гены не утекают. */

/* ===== Ядро 1: что откроется на уровнях династии =====
   Реестр: каждый источник — функция L → [{ icon, text }] (что появляется ровно на уровне L). Следующие этапы дописывают сюда свои строки.
   Мифические коты — только силуэтом («мифический кот»), без имени и облика. */
const Unlocks = {
  list: [],
  add(fn){ this.list.push(fn); return fn; },
  at(L){ const out = []; for (const f of this.list){ try { const r = f(L); if (Array.isArray(r)) out.push(...r); } catch (e) {} } return out; },
  /** Ближайшие уровни (выше from), на которых что-то откроется: [{ lv, items }]. */
  next(from = Dynasty.level(), n = 1){ const out = [], max = Dynasty.maxLevel();
    for (let L = from + 1; L <= max && out.length < n; L++){ const a = this.at(L); if (a.length) out.push({ lv: L, items: a }); } return out; },
  /** Короткая строка для шапки: «8: 🎁 25 монет» или пусто, если всё уже открыто. */
  short(from = Dynasty.level()){ const n = this.next(from, 1)[0]; if (!n) return ''; const it = n.items[0];
    return `${n.lv} ур.: ${it.icon} ${it.text}` + (n.items.length > 1 ? ` и ещё ${n.items.length - 1}` : ''); },
  rewardText(r){ const t = []; if (r.coins) t.push(`${r.coins} монет`); if (r.treat) t.push(`угощение ×${r.treat}`);
    if (r.decor && typeof DECOR !== 'undefined' && DECOR[r.decor]) t.push(`«${DECOR[r.decor].name}»`); if (r.card) t.push('открытка'); return t.join(', '); },
};
Unlocks.add(L => DYN_MYTH_IDS.filter(id => MYTHS[id].level === L).map(() => ({ icon: '✨', text: 'мифический кот', myth: 1 })));
Unlocks.add(L => BALANCE.levelRewards[L] ? [{ icon: '🎁', text: Unlocks.rewardText(BALANCE.levelRewards[L]) }] : []);
Unlocks.add(L => { const i = typeof STORY_LV !== 'undefined' ? STORY_LV.indexOf(L) : -1; return i > 0 ? [{ icon: '📜', text: `глава ${i + 1} сюжета` }] : []; });

/* ===== Ядро 2: лента «Что сейчас готово» =====
   Только то, что игрок и так может увидеть в игре (подросшие котята, вернувшиеся экспедиции, грядки, награды, заказы, гости).
   Без таймеров «успей», без штрафов: карточка просто ждёт. Состояние — необязательное поле S.feed = { g, s, o } (что уже показано). */
const Feed = {
  src: [],
  add(fn){ this.src.push(fn); return fn; },
  st(){ if (!S) return null; if (!isObj(S.feed)) S.feed = { g: Date.now(), s: S.strays && S.strays.at || 0, o: [] }; const f = S.feed;
    if (!isNum(f.g, 0, 1e15)) f.g = Date.now(); if (!isNum(f.s, 0, 1e15)) f.s = 0; if (!Array.isArray(f.o)) f.o = []; return f; },
  /** Карточки: [{ key, icon, title, text, tab, go }]. tab — вкладка, на которой стоит точка. */
  items(now = Date.now()){ if (!S || !S.flags || S.flags.tutorial < TUTORIAL.done) return []; this.st(); const out = [];
    for (const f of this.src){ try { const r = f(now); if (r) out.push(...(Array.isArray(r) ? r : [r])); } catch (e) {} } return out; },
  tabs(now = Date.now()){ const t = {}; for (const it of this.items(now)) t[it.tab] = (t[it.tab] || 0) + 1; return t; },
  ack(k, v){ const f = this.st(); if (k === 'g') f.g = v || Date.now(); else if (k === 's') f.s = v || Date.now();
    else if (k === 'o'){ f.o = [...new Set([...(v || []), ...f.o])].slice(0, 24); } Save.schedule(); },
  valid(f){ if (f == null) return true; return isObj(f) && Object.keys(f).every(k => ['g', 's', 'o'].includes(k)) && (f.g == null || isNum(f.g, 0, 1e15)) && (f.s == null || isNum(f.s, 0, 1e15))
    && (f.o == null || (Array.isArray(f.o) && f.o.length <= 24 && f.o.every(x => typeof x === 'string' && x.length <= 60))); },
};
const feedNames = list => list.slice(0, 2).map(c => c.name).join(', ') + (list.length > 2 ? ` и ещё ${list.length - 2}` : '');
// подросшие котята (рождённые дома), с прошлого показа
Feed.add(now => { const f = Feed.st(), g = Cats.list().filter(c => c.home !== 'guest' && !c.myth && c.grownAt > f.g && c.grownAt <= now);
  return g.length ? { key: 'grown', icon: '🐱', title: g.length === 1 ? `${g[0].name} подрос` : 'Котята подросли', text: (g.length > 1 ? feedNames(g) + '. ' : '') + 'Можно скрещивать и брать на заказы.', tab: 'breed',
    go: () => { Feed.ack('g', now); UI.openCat ? UI.openCat(g[0].id) : UI.show('breed'); } } : null; });
// вернувшиеся экспедиции
Feed.add(now => { const w = S.w3 && isObj(S.w3.trips) ? S.w3.trips.active : []; const d = (w || []).filter(t => t.end <= now);
  return d.length ? { key: 'trip', icon: '🧭', title: d.length === 1 ? 'Экспедиция вернулась' : `Вернулись экспедиции: ${d.length}`, text: 'Команда ждёт тебя с находками.', tab: 'town', go: () => UI.openTrips() } : null; });
// созревшие грядки
Feed.add(now => { if (typeof Garden === 'undefined' || !isObj(S.garden)) return null; const n = Garden.st().beds.filter(b => b && Garden.ready(b, now)).length;
  return n ? { key: 'garden', icon: '🌱', title: n === 1 ? 'Грядка созрела' : `Созрели грядки: ${n}`, text: 'Урожай можно собрать.', tab: 'town', go: () => UI.openGarden() } : null; });
// выполненные достижения, за которые ещё не забраны монеты
Feed.add(() => { if (typeof Ach === 'undefined') return null; const st = Ach.st(), n = Ach.list().filter(a => a.done && !st.got[a.id]).length;
  return n ? { key: 'ach', icon: '🏆', title: n === 1 ? 'Достижение выполнено' : `Достижений выполнено: ${n}`, text: 'Награда ждёт — загляни в список.', tab: 'home', go: () => UI.openAch() } : null; });
// новые заказы (которые ещё не показывались в ленте)
Feed.add(() => { const f = Feed.st(), fresh = Orders.visible().filter(o => !f.o.includes(o.id));
  return fresh.length ? { key: 'order', icon: '📜', title: fresh.length === 1 ? 'Новый заказ' : `Новые заказы: ${fresh.length}`, text: (fresh[0].from || 'Жители Мурграда') + (fresh.length > 1 ? ' и другие' : '') + ' ждут помощи.', tab: 'home',
    go: () => { Feed.ack('o', fresh.map(o => o.id)); if (UI.openBoard && S.flags.tutorial >= TUTORIAL.done) return UI.openBoard('orders'); UI.show('home'); setTimeout(() => { const h = [...document.querySelectorAll('#scr-home h2')].find(x => x.textContent === 'Заказы'); if (h) h.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 60); } } : null; });
// кот ждёт у порога (подарок за заказ, приз)
Feed.add(() => S.wait && S.wait.length ? { key: 'wait', icon: '🎁', title: S.wait.length === 1 ? `${S.wait[0].name} ждёт у порога` : `У порога ждут котов: ${S.wait.length}`, text: 'Подарок — нужно свободное место.', tab: 'home',
  go: () => { UI.show('home'); setTimeout(() => { const b = document.querySelector('#scr-home .waitbox'); if (b) b.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 60); } } : null);
// подарок под ёлкой
Feed.add(() => typeof Holiday !== 'undefined' && Holiday.giftReady() ? { key: 'gift', icon: '🎄', title: 'Подарок под ёлкой', text: 'В парке у фонтана что-то лежит.', tab: 'town', go: () => UI.show('town') } : null);
// касса города
Feed.add(now => { const r = Town.rate(); if (!r) return null; const n = Math.floor(Math.min(now - S.town.at, CONFIG.town.maxHours * 3600e3) / 3600e3 * r);
  return n >= 5 ? { key: 'cash', icon: '🪙', title: `Касса города: ${n} монет`, text: 'Коты-работники постарались.', tab: 'town', go: () => UI.show('town') } : null; });
// новые бродячие коты
Feed.add(() => { const f = Feed.st(); return S.strays && S.strays.list.length && S.strays.at > f.s ? { key: 'strays', icon: '🐾', title: 'В городе новые бродячие коты', text: 'Может, среди них тот, кто нужен?', tab: 'town', go: () => { Feed.ack('s', S.strays.at); UI.show('town'); } } : null; });
