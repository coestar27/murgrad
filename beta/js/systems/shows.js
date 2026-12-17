/* Выставки котов (и общее состояние W3). Пункт 19: вынесено из systems/wave3.js без изменений поведения. */
/* Этап 3 (ночь 16.12): волна 3 — выставки, экспедиции, сюжет «Тайна старого Мурграда», старая башня с музеем.
   Всё состояние — в необязательном поле S.w3 (старые сохранения открываются без миграции: поле создаётся при первом обращении).
   Таймеры экспедиций — реальное время. Коты в экспедициях никогда не страдают и не теряются: худший исход — меньше добычи и смешная история. */

/* ---------- Выставки ---------- */
// Темы недели: key — видимый признак, ids — подходящие фенотипы (проверяются по генам при загрузке). Тема меняется в понедельник.
const SHOW_THEMES = [
  { id:'sun', name:Tr('Рыжее солнце'), key:'color', ids:['orange', 'cream', 'golden', 'cinnamon', 'red'], text:Tr('Рыжие, кремовые и золотистые коты — все оттенки солнышка.') },
  { id:'fluff', name:Tr('Пушистый парад'), key:'fur', ids:['long', 'star', 'rex'], text:Tr('Длинная, кудрявая и самая необычная шерсть.') },
  { id:'night', name:Tr('Ночные тени'), key:'color', ids:['black', 'smoke', 'chocolate', 'lilac'], text:Tr('Тёмные и дымчатые коты, таинственные, как ночь.') },
  { id:'stripes', name:Tr('Полосатый вечер'), key:'pattern', ids:['tabby', 'ticked', 'marble', 'mackerel', 'swirl', 'spotted'], text:Tr('Полоски, мрамор и пятнышки.') },
  { id:'snow', name:Tr('Снежная королева'), key:'color', ids:['white', 'silver', 'smoke'], text:Tr('Белые и серебристые, как иней на окне.') },
  { id:'eyes', name:Tr('Зоркие глаза'), key:'eyes', ids:['blue', 'odd', 'third', 'green'], text:Tr('Голубые, разноцветные и очень внимательные глаза.') },
  { id:'small', name:Tr('Маленькие чудеса'), key:'size', ids:['small'], text:Tr('Маленькие коты с большим характером.') },
  { id:'ears', name:Tr('Ушки на макушке'), key:'ears', ids:['tufted', 'fold', 'pointy'], text:Tr('Кисточки, складочки и острые ушки.') },
];
const SHOW_CATS = { theme:{ name:Tr('Тема недели'), text:Tr('Главное — подходит ли кот к теме. Даже самый обычный кот может победить!') },
  charm:{ name:Tr('Обаяние'), text:Tr('Характер, умения и ухоженность.') }, look:{ name:Tr('Редкий облик'), text:Tr('Необычная внешность. Тема тоже немного помогает.') } };
const SHOW_RIVALS = [Tr('Барсик из Подмурья'), Tr('Мурка гусыни Гагуши'), Tr('Пушок с Флюгерной'), Tr('Тиша от Совы Ухоух'), Tr('Кекс мишки Кренделя'), Tr('Боцман альбатроса-капитана'),
  Tr('Зефирка мышки Безе'), Tr('Граф Усик-младший'), Tr('Сметанка с рынка'), Tr('Луковка кролика Кабачка'), Tr('Рыжик пингвина Окунька'), Tr('Ириска из кафе')];

/** Только свои ключи таблицы (никаких __proto__, constructor и т. п. из чужих данных). */
const w3own = (o, k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(o, k);
const W3 = {
  /** Состояние волны 3 (создаётся при первом обращении — старые сохранения не ломаются). */
  st(){ if (!S) return null; if (!isObj(S.w3)) S.w3 = {}; const w = S.w3;
    if (!isObj(w.shows)) w.shows = { day:'', hist:[], wins:0, n:0, friends:[] };
    if (!isObj(w.trips)) w.trips = { active:[], done:0, by:{}, sparks:0, art:{} };
    if (!isObj(w.story)) w.story = { ch:0, items:{}, done:0 };
    return w; },
  B(){ return BALANCE.w3; },

  /* ======== Выставки ======== */
  theme(t = Date.now()){ const T = SHOW_THEMES.filter(x => this.themeIds(x).length); return T[Weekly.week(t) % T.length]; },
  themeIds(th){ return th.ids.filter(id => Genetics.phenoIds(th.key).includes(id)); },
  /** Вне конкурса: мифические коты и гости. Котята тоже не выставляются. */
  canEnter(c){ return !!c && !c.myth && (c.home === 'house' || c.home === 'town') && Cats.isGrown(c) && !Cats.busy(c); },
  fits(c, th = this.theme()){ const v = playerView(c); return this.themeIds(th).includes(v.pheno[th.key]); },
  /** Детерминированный «день» кота на выставке: одинаково при перезаходе (честно и без перебора). */
  luck(c, day, cat){ let h = 2166136261; for (const ch of `${c.id}|${day}|${cat}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return mulberry32(h >>> 0)(); },
  /** Очки кота в категории. Редкость не решает всё: подходящий к теме обычный кот может победить. */
  score(c, cat, day = Casino.today(), th = this.theme()){ const v = playerView(c), B = this.B().shows, tier = v.rarity.tier, fit = this.fits(c, th) ? 1 : 0;
    const acts = Math.min(6, (v.actions || []).length), care = Cats.groomed(c) ? 1 : 0, luck = this.luck(c, day, cat), rar = B.rarity[tier] || 0;
    if (cat === 'theme') return Math.round(fit * B.fit + acts * 2 + care * B.care + rar * .35 + luck * B.luck);
    if (cat === 'charm') return Math.round(18 + acts * 5 + care * B.care * 1.6 + (B.charm[th.id] === c.char ? 12 : 0) + fit * 6 + luck * B.luck * 1.2);
    return Math.round(rar + fit * 12 + acts + care * B.care * .6 + luck * B.luck); },
  /** Соперники дня (одни и те же весь день) + коды друзей этой недели. */
  rivals(cat, day = Casino.today()){ const R = mulberry32(this.hash(day + cat)), B = this.B().shows, out = [], names = SHOW_RIVALS.slice();
    for (let i = 0; i < B.rivals; i++){ const k = (R() * names.length) | 0, n = names.splice(k, 1)[0]; out.push({ name: n, score: Math.round(B.rivalBase + R() * B.rivalSpread + (i === 0 ? B.rivalTop * R() : 0)) }); }
    const w = Weekly.week(); for (const f of this.st().shows.friends) if (f.w === w && isInt(f.sc[cat], 0, 200)) out.push({ name: f.name + Tr(' (друг)'), score: f.sc[cat], friend: true });
    return out; },
  hash(s){ let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; },
  entered(cat, day = Casino.today()){ return this.st().shows.hist.find(h => h.d === day && h.cat === cat) || null; },
  /** Выставить кота в категории (раз в день на категорию, по желанию). Награда по месту. */
  enter(catId, cat){ const c = Cats.get(catId), w = this.st(), day = Casino.today(), B = this.B().shows;
    if (!w3own(SHOW_CATS, cat)) return { error:Tr('Нет такой категории.') }; if (!c) return { error:Tr('Кот не найден.') };
    if (c.myth) return { error:Tr(`{name} — мифический кот: на выставках он вне конкурса (почётный гость).`, { name: c.name }) };
    if (Cats.busy(c)) return Cats.busyError(c); if (!this.canEnter(c)) return { error:Tr('Этот кот сейчас не может участвовать.') }; if (this.entered(cat, day)) return { error:Tr('В этой категории ты уже участвовал сегодня. Завтра — новая выставка!') };
    const th = this.theme(), my = this.score(c, cat, day, th), table = [...this.rivals(cat, day), { name: c.name, score: my, me: true }].sort((a, b) => b.score - a.score || (a.me ? -1 : 1));
    const place = table.findIndex(x => x.me) + 1, coins = B.prize[place - 1] != null ? B.prize[place - 1] : B.prize[B.prize.length - 1];
    Economy.addCoins(coins); Dynasty.add('show', place === 1 ? 2 : 1);
    w.shows.hist.unshift({ d: day, cat, id: c.id, n: c.name, p: place, s: my, th: th.id }); w.shows.hist.length = Math.min(w.shows.hist.length, B.hist); w.shows.n++;
    let myth = null; if (place === 1){ w.shows.wins++; Album.add('show', c, Tr(`{name} {a} на выставке «{name2}» ({b})!`, { name: c.name, a: catG(c, 'победил', 'победила'), name2: th.name, b: SHOW_CATS[cat].name }));
      if (w.shows.wins >= B.forestWins) myth = Dynasty.special('forest', Tr('Хранитель Леса пришёл посмотреть на победителей выставок — и остался!')); }
    Save.schedule(); return { place, coins, table, score: my, theme: th, myth }; },
  /** Код выставки для друга: только имя, неделя и очки (никаких генов). */
  showCode(){ const w = this.st(), week = Weekly.week(), sc = {}; for (const h of w.shows.hist) if (h.d && this.weekOfDay(h.d) === week) sc[h.cat] = Math.max(sc[h.cat] || 0, h.s);
    if (!Object.keys(sc).length) return null; const name = sanitizeText(S.playerName || (Cats.list().find(c => c.home === 'house') || {}).name || Tr('Друг'), 24);
    return 'MGS1-' + this.b64(JSON.stringify({ w: week, n: name, sc })); },
  weekOfDay(d){ const m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(d); return m ? Weekly.week(new Date(+m[1], +m[2] - 1, +m[3], 12).getTime()) : -1; },
  /** Принять код выставки друга — строгая проверка (недоверенные данные). */
  addFriend(code){ code = String(code || '').trim(); if (code.length > 400 || !/^MGS1-[A-Za-z0-9+/=_-]+$/.test(code)) return { error:Tr('Это не код выставки.') };
    let o; try { o = JSON.parse(this.unb64(code.slice(5))); } catch (e) { return { error:Tr('Код повреждён.') }; }
    if (!isObj(o) || Object.keys(o).some(k => !['w', 'n', 'sc'].includes(k)) || !isInt(o.w, 0, 1e7) || typeof o.n !== 'string' || !isObj(o.sc)) return { error:Tr('Код повреждён.') };
    const sc = {}; for (const [k, v] of Object.entries(o.sc)){ if (!w3own(SHOW_CATS, k) || !isNum(v, 0, 1e6)) return { error:Tr('Код повреждён.') }; sc[k] = Math.max(0, Math.min(200, Math.round(v))); }
    if (o.w !== Weekly.week()) return { error:Tr('Этот код с прошлой недели — выставки уже сменились.') };
    const name = sanitizeText(o.n, 24) || Tr('Друг'), F = this.st().shows.friends.filter(f => f.w === o.w && f.name !== name); F.unshift({ w: o.w, name, sc }); this.st().shows.friends = F.slice(0, 8); Save.schedule();
    return { name, sc }; },
  b64(s){ return btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_'); },
  unb64(s){ const b = atob(s.replace(/-/g, '+').replace(/_/g, '/')); return new TextDecoder().decode(Uint8Array.from(b, ch => ch.charCodeAt(0))); },

  /** Проверка поля S.w3 в сохранении (строго: числа в пределах, только известные ключи). */
  valid(w){ if (w == null) return true; if (!isObj(w)) return false;
    const sh = w.shows, tr = w.trips, st = w.story;
    if (sh != null && !(isObj(sh) && typeof sh.day === 'string' && sh.day.length <= 12 && Array.isArray(sh.hist) && sh.hist.length <= 60 && isInt(sh.wins, 0, 1e6) && isInt(sh.n, 0, 1e7) && Array.isArray(sh.friends) && sh.friends.length <= 8
      && sh.hist.every(h => isObj(h) && typeof h.d === 'string' && h.d.length <= 12 && w3own(SHOW_CATS, h.cat) && typeof h.id === 'string' && h.id.length <= 32 && typeof h.n === 'string' && h.n.length <= CONFIG.limits.name && isInt(h.p, 1, 99) && isInt(h.s, 0, 1000) && typeof h.th === 'string' && h.th.length <= 16)
      && sh.friends.every(f => isObj(f) && isInt(f.w, 0, 1e7) && typeof f.name === 'string' && f.name.length <= 24 && isObj(f.sc) && Object.entries(f.sc).every(([k, v]) => w3own(SHOW_CATS, k) && isInt(v, 0, 200))))) return false;
    if (tr != null && !(isObj(tr) && Array.isArray(tr.active) && tr.active.length <= 3 && isInt(tr.done, 0, 1e7) && isObj(tr.by) && isInt(tr.sparks, 0, 99) && isObj(tr.art)
      && Object.entries(tr.by).every(([k, v]) => w3own(TRIP_LOCS, k) && isInt(v, 0, 1e7)) && Object.entries(tr.art).every(([k, v]) => Object.values(TRIP_LOCS).some(L => w3own(L.art, k)) && isNum(v, 0, 1e14))
      && tr.active.every(t => isObj(t) && typeof t.id === 'string' && t.id.length <= 32 && w3own(TRIP_LOCS, t.loc) && Array.isArray(t.cats) && t.cats.length >= 1 && t.cats.length <= 3 && t.cats.every(id => typeof id === 'string' && id.length <= 32)
        && isNum(t.start, 0, 1e14) && isNum(t.end, 0, 1e14) && isInt(t.ev, 0, 9) && isInt(t.pick, -1, 1)))) return false;
    if (st != null && !(isObj(st) && isInt(st.ch, 0, STORY.length) && isObj(st.items) && Object.entries(st.items).every(([k, v]) => STORY.some(s => s.id === k) && isNum(v, 0, 1e14)) && isNum(st.done, 0, 1e14))) return false;
    return Object.keys(w).every(k => ['shows', 'trips', 'story'].includes(k)); },
};
