/* Постепенное открытие города. Пункт 19: вынесено из systems/yadro.js без изменений поведения. */
/* ===== Ядро 9: постепенное открытие города =====
   S.cg = { s: [объявленные], n: [новые, ещё не посещённые] } есть только у новых игроков (создаётся в newState).
   Нет поля (старое сохранение) или «Новая династия» → всё открыто: у играющих ничего не закрывается. */
const CityGate = {
  NAMES: { garden: Tr('🌻 Сад и кухня'), photo: Tr('📸 Фото-ателье'), shows: Tr('🏆 Выставка котов'), decor: Tr('🏮 Украсить город'), playground: Tr('🎲 Игровой дворик'), trips: Tr('🧭 Экспедиции'), casino: Tr('🎰 Казино «Мурлюкс»') },
  ICONS: { '🌻': 'garden', '📸': 'photo', '🏆': 'shows', '🏮': 'decor', '🎲': 'playground', '🧭': 'trips' },
  on(){ return !!(S && isObj(S.cg)); },
  level(id){ return BALANCE.core.city[id] || 1; },
  open(id){ return !this.on() || !BALANCE.core.city[id] || Dynasty.level() >= this.level(id); },
  locked(){ return Object.keys(BALANCE.core.city).filter(id => !this.open(id)); },
  /** Что открылось к уровню L и ещё не объявлено. */
  fresh(){ if (!this.on()) return []; const s = S.cg.s; return Object.keys(BALANCE.core.city).filter(id => this.open(id) && !s.includes(id)); },
  announce(){ const f = this.fresh(); if (!f.length) return []; S.cg.s.push(...f); S.cg.n = [...new Set([...(S.cg.n || []), ...f])]; Save.schedule(); return f; },
  seen(id){ if (this.on() && Array.isArray(S.cg.n)){ S.cg.n = S.cg.n.filter(x => x !== id); Save.schedule(); } },
  valid(c){ if (c == null) return true; if (!isObj(c) || Object.keys(c).some(k => !['s', 'n'].includes(k))) return false; const ok = a => a == null || (Array.isArray(a) && a.length <= 20 && a.every(x => typeof x === 'string' && Object.prototype.hasOwnProperty.call(BALANCE.core.city, x)));
    return ok(c.s) && ok(c.n); },
};
(function(){ const ns = newState, ps = Prestige.start.bind(Prestige);
  newState = function(){ const s = ns.apply(this, arguments); s.cg = { s: [], n: [] }; return s; };
  Prestige.start = function(){ const r = ps.apply(this, arguments); if (r && !r.error && S) delete S.cg; return r; };
})();
Unlocks.add(L => CityGate.on() ? Object.keys(BALANCE.core.city).filter(id => CityGate.level(id) === L && Dynasty.level() < L).map(id => ({ icon: CityGate.NAMES[id].split(' ')[0], text: CityGate.NAMES[id].replace(/^\S+\s/, '').toLowerCase() })) : []);
Feed.add(() => { if (!CityGate.on() || !(S.cg.n || []).length) return null; const n = S.cg.n; return { key: 'city', icon: '🗺', title: n.length > 1 ? Tr(`Новые места в городе: {n}`, { n: n.length }) : Tr('Новое место в городе!'),
  text: n.map(id => CityGate.NAMES[id].replace(/^\S+\s/, '')).join(', '), tab: 'town', go: () => { UI.show('town'); setTimeout(() => { const a = document.querySelector('#scr-town .w3list'); if (a) a.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 200); } }; });
