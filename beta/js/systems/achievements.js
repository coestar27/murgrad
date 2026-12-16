/* Достижения и титулы. Пункт 19: вынесено из systems/wave6.js без изменений поведения. */
/* ---------- Достижения: 7 категорий × 3 ступени. Считаются по уже накопленному (ничего не теряется, ничего не сгорает). ---------- */
const ACH_CATS = {
  breed:{ name:'Разведение', icon:'💞', val: () => Object.values(S.cats).filter(c => c.origin === 'born').length, steps:[5, 25, 100], unit:'котят', titles:['Сваха', 'Заводчик', 'Мастер родословных'] },
  collect:{ name:'Коллекция', icon:'📖', val: () => Object.keys(S.codex && S.codex.genes || {}).length, steps:[15, 35, 55], unit:'признаков в Котопедии', titles:['Собиратель', 'Знаток', 'Хранитель Котопедии'] },
  show:{ name:'Выставки', icon:'🏆', val: () => (S.w3 && S.w3.shows && S.w3.shows.wins) || 0, steps:[1, 5, 15], unit:'побед', titles:['Дебютант', 'Призёр', 'Звезда выставок'] },
  trip:{ name:'Экспедиции', icon:'🧭', val: () => (S.w3 && S.w3.trips && S.w3.trips.done) || 0, steps:[3, 15, 40], unit:'экспедиций', titles:['Путник', 'Следопыт', 'Великий путешественник'] },
  town:{ name:'Город', icon:'🏘️', val: () => (S.town && Array.isArray(S.town.open) ? S.town.open.length : 0) + (S.tdeco && S.tdeco.at ? Object.keys(S.tdeco.at).length : 0), steps:[4, 10, 18], unit:'зданий и украшений', titles:['Новосёл', 'Градостроитель', 'Мэр Мурграда'] },
  game:{ name:'Мини-игры', icon:'🎲', val: () => { const p = S.play || {}, n = isObj(p.n) ? Object.values(p.n).reduce((a, b) => a + (+b || 0), 0) : (+p.n || 0); return n + (+p.sortLv || 0) + ((S.match && S.match.games) || 0); }, steps:[10, 50, 150], unit:'партий', titles:['Игрун', 'Чемпион дворика', 'Великий игрок'] },
  dyn:{ name:'Династия', icon:'👑', val: () => Dynasty.level() + 50 * ((S.dyn && S.dyn.pr) || 0), steps:[10, 30, 50], unit:'уровень', titles:['Наследник', 'Глава рода', 'Легенда Мурграда'] },
};
const ACH_COINS = [15, 40, 100];
const Ach = {
  st(){ if (!isObj(S.ach)) S.ach = { got: {} }; if (!isObj(S.ach.got)) S.ach.got = {}; return S.ach; },
  list(){ const out = []; for (const [k, C] of Object.entries(ACH_CATS)){ let v = 0; try { v = C.val() || 0; } catch (e) { v = 0; }
      C.steps.forEach((need, i) => out.push({ id: k + i, cat: k, step: i, need, val: v, done: v >= need, title: C.titles[i], coins: ACH_COINS[i] })); } return out; },
  /** Выдать монеты за новые выполненные достижения (по одному разу). Возвращает список новых. */
  claim(){ const st = this.st(), fresh = this.list().filter(a => a.done && !st.got[a.id]); for (const a of fresh){ st.got[a.id] = Date.now(); Economy.addCoins(a.coins); } if (fresh.length) Save.schedule(); return fresh; },
  titles(){ const st = this.st(), t = this.list().filter(a => st.got[a.id]).map(a => a.title), pr = (S.dyn && S.dyn.pr) || 0; return [...t, ...PRESTIGE_TITLES.slice(0, Math.min(pr, 3))]; },
  setTitle(t){ const st = this.st(); if (t && !this.titles().includes(t)) return false; if (t) st.title = t; else delete st.title; Save.schedule(); return true; },
  title(){ const st = S && isObj(S.ach) ? S.ach : null; return st && typeof st.title === 'string' && this.titles().includes(st.title) ? st.title : ''; },
  valid(a){ if (a == null) return true; const ids = new Set(Object.keys(ACH_CATS).flatMap(k => [0, 1, 2].map(i => k + i)));
    return isObj(a) && Object.keys(a).every(k => k === 'got' || k === 'title') && isObj(a.got) && Object.entries(a.got).every(([k, v]) => ids.has(k) && isNum(v, 0, 1e14))
      && (a.title == null || (typeof a.title === 'string' && a.title.length <= 40 && [...Object.values(ACH_CATS).flatMap(C => C.titles), ...PRESTIGE_TITLES].includes(a.title))); },
};
