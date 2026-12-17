/* =====================================================================
   10. ИНТЕРФЕЙС И НАВИГАЦИЯ
   Пользовательский текст — только через textContent. SVG котов — из таблиц и чисел.
   ===================================================================== */
const $ = s => document.querySelector(s);
function el(tag, props = {}, ...kids){
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props)){ if (k === 'text') e.textContent = v; else if (k === 'class') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v); }
  for (const k of kids) if (k) e.append(k);
  return e;
}
/** Название варианта для интерфейса: «нет» вместо «—» у не проявленной черты. */
function phenoLabel(gid, pid){ return pid === 'none' ? Tr('нет') : Genetics.phenoInfo(gid, pid).name; }
/** Пункт 17: кеш картинок котов (строки SVG), не больше 400 штук — старые вытесняются. */
const CatArtCache = { m: new Map(), max: 400, hit: 0, miss: 0,
  get(k, mk){ let v = this.m.get(k); if (v === undefined){ this.miss++; v = mk(); this.m.set(k, v); if (this.m.size > this.max) this.m.delete(this.m.keys().next().value); } else this.hit++; return v; } };
function svgBox(cls, svgString){ const d = el('div', { class: cls }); d.innerHTML = svgString; Anim.register(d); return d; }
const NAV_ICONS = {
  home:  'M5 14 L16 5 L27 14 V27 H5 Z M13 27 V19 H19 V27',
  breed: 'M16 26 C6 19 5 12 10 9 C13 7 16 9 16 11 C16 9 19 7 22 9 C27 12 26 19 16 26 Z',
  town:  'M4 27 H28 M7 27 V15 L12 11 L17 15 V27 M17 27 V9 H25 V27 M20 13 H22 M20 18 H22',
  codex: 'M6 6 H14 C15.5 6 16 7 16 8 V27 C16 25.5 15 25 14 25 H6 Z M26 6 H18 C16.5 6 16 7 16 8 V27 C16 25.5 17 25 18 25 H26 Z',
  cats: 'M7 27 V13 L9 5 L14 10 H18 L23 5 L25 13 V27 Z M12.5 17.5 V18.5 M19.5 17.5 V18.5 M14.5 22 Q16 23.5 17.5 22', // пункт 15: вкладка «Коты»
};
const OWL_SVG = '<svg viewBox="0 0 44 44"><ellipse cx="22" cy="25" rx="16" ry="16" fill="#8C82A3" stroke="#2B1F35" stroke-width="3"/><path d="M8 14 L14 18 M36 14 L30 18" stroke="#2B1F35" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="22" r="6" fill="#fff" stroke="#2B1F35" stroke-width="2.5"/><circle cx="28" cy="22" r="6" fill="#fff" stroke="#2B1F35" stroke-width="2.5"/><circle cx="16" cy="22" r="2.4" fill="#2B1F35"/><circle cx="28" cy="22" r="2.4" fill="#2B1F35"/><path d="M20 28 L22 32 L24 28 Z" fill="#F5C04A" stroke="#2B1F35" stroke-width="1.5"/><rect x="10" y="18" width="24" height="3" rx="1.5" fill="none"/></svg>';
/* Пункт 19: остальные экраны — в ui-home.js, ui-cats.js, ui-town.js, ui-games.js, ui-codex.js, ui-cat-card.js, ui-breed.js, ui-settings.js (Object.assign(UI, …)). */
const UI = {
  current: 'home',
  init(){
    const nav = $('#nav');
    [['home', Tr('Дом')], ['cats', Tr('Коты')], ['breed', Tr('Разведение')], ['town', Tr('Город')], ['codex', Tr('Котопедия')]].forEach(([id, label]) => {
      const b = el('button', { 'data-scr': id, onclick: () => this.show(id) });
      b.innerHTML = `<svg viewBox="0 0 32 32"><path d="${NAV_ICONS[id]}" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
      b.append(el('span', { text: label })); nav.append(b);
    });
    $('#gear').addEventListener('click', () => this.openSettings());
    // полировка F: пока открыто окно, анимации экрана под ним на паузе (под тусклой подложкой их не разглядеть) — телефону меньше работы
    new MutationObserver(() => { const on = !!document.querySelector('body > .sheet-bg'); if (on === document.body.classList.contains('sheeton')) return; document.body.classList.toggle('sheeton', on);
      if (this.current === 'town'){ if (on){ if (this._townHide) this._townHide(); } else if (this._townWake) this._townWake(); } }).observe(document.body, { childList: true });
    $('#dyn').addEventListener('click', () => this.openDynasty()); this._ready = true; DayClock.start(); Gfx.watch();
    // дополнение 2: кнопка звука в шапке — только быстрое вкл/выкл
    $('#snd').addEventListener('click', () => { S.settings.muted = !S.settings.muted; Sound.unlock(); Sound.apply(); Save.schedule(); this.sndIcon(); if (!S.settings.muted) Sound.play('chime'); });
    this.sndIcon();
    // Короткий «блип» на любую кнопку, если обработчик сам не сыграл звук.
    document.addEventListener('click', e => { if (e.target.closest && e.target.closest('button') && performance.now() - Sound.lastAt > 60) Sound.play('tap'); });
    // дополнение 3: кнопка суток в шапке (дом и город): нажатие — следующая фаза, долгое нажатие — снова «Авто»
    const db = $('#daybtn'); let dHold = 0, dLong = false;
    db.addEventListener('pointerdown', () => { dLong = false; clearTimeout(dHold); dHold = setTimeout(() => { dLong = true; DayClock.set('auto'); Sound.play('chime');
      this.toast(Tr(`Время суток снова меняется само: сейчас {a}. Игровой день — {b}.`, { a: TIME_NAMES[Town.phase()].toLowerCase(), b: nw(CONFIG.dayCycle.minutes, 'минута', 'минуты', 'минут') })); }, 600); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => db.addEventListener(ev, () => clearTimeout(dHold)));
    db.addEventListener('contextmenu', e => e.preventDefault());
    db.addEventListener('click', () => { if (dLong){ dLong = false; return; } DayClock.next(); Sound.play('blip');
      this.toast(Tr(`{a} — выбрано вручную. Подержи кнопку, чтобы сутки снова менялись сами.`, { a: TIME_NAMES[Town.phase()] })); });
    let taps = 0, tt = 0;
    $('#logo').addEventListener('click', () => { clearTimeout(tt); if (++taps >= 5){ taps = 0; this.show('debug'); } tt = setTimeout(() => taps = 0, 1500); });
  },
  show(id){
    if (id !== this.current) CatVoice.stopAll(); // при переходе между экранами все звуки котов останавливаются
    this.current = id; if (id !== 'town'){ Ambient.rain(false); if (this._townHide) this._townHide(); } DayClock.cur = Town.phase(); DayClock.icon();
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === 'scr-' + id));
    document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.scr === id));
    ({ home: () => this.renderHome(), cats: () => this.renderCats(), breed: () => this.renderBreed(), town: () => this.renderTown(),
       codex: () => this.renderCodex(), debug: () => Debug.render() })[id]();
    window.scrollTo(0, 0);
  },
  refresh(){ if (this.current !== 'debug') this.show(this.current); },
  /** Монеты: бегущий счётчик, «+N» над кошельком и лёгкий подскок. */
  updateCoins(){
    const node = $('#coins'), from = Number(node.textContent) || 0, to = S.coins;
    if (!this._coinsInit || from === to){ this._coinsInit = true; node.textContent = String(to); return; }
    const box = $('.coins'), [x, y] = Juice.center(box), d = to - from;
    FX.floatText(x, y + 26, (d > 0 ? '+' : '−') + Math.abs(d), d > 0 ? 'var(--yellow)' : 'var(--pink)');
    if (d > 0) Sound.play('coin');
    box.classList.remove('bump'); void box.offsetWidth; box.classList.add('bump');
    Juice.count(node, from, to, Math.min(900, 300 + Math.abs(d) * 15));
  },
  /** Иконка кнопки звука в шапке: динамик с волнами или перечёркнутый. */
  sndIcon(){ const b = $('#snd'); if (!b) return; const off = !!(S && S.settings && S.settings.muted);
    b.classList.toggle('off', off); b.setAttribute('aria-label', off ? Tr('Включить звук') : Tr('Выключить звук'));
    b.innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9 H8 L13 5 V19 L8 15 H4 Z" fill="#F5C04A" stroke="#2B1F35" stroke-width="2.4" stroke-linejoin="round"/>` +
      (off ? `<path d="M16 9 L22 15 M22 9 L16 15" stroke="#E86A86" stroke-width="2.6" stroke-linecap="round"/>` : `<path d="M16.5 9 Q19 12 16.5 15 M18.5 6.5 Q23 12 18.5 17.5" fill="none" stroke="#2B1F35" stroke-width="2.4" stroke-linecap="round"/>`) + `</svg>`; },
  /** Уровень династии в шапке (под логотипом): номер и полоска опыта до следующего уровня. */
  dynPill(){ const b = $('#dyn'); if (!b || !S || !S.dyn) return; const P = Dynasty.progress();
    b.setAttribute('aria-label', Tr(`Уровень династии {lvl}`, { lvl: P.lvl })); b.title = Tr('Уровень династии');
    b.replaceChildren(el('span', { text: `👑 ${P.lvl}` }), el('i', {}, el('b', { style: `width:${Math.round(P.p * 100)}%` }))); },
  /** Лист «Уровень династии»: опыт, источники, мифические награды. */
  openDynasty(){ const P = Dynasty.progress(), X = CONFIG.dynasty.xp, sh = this.sheet(el('div', { class: 'title', text: Tr(`Уровень династии: {lvl}`, { lvl: P.lvl }) }),
      el('div', { class: 'sub', text: P.need ? Tr(`Опыт: {cur} из {need} до уровня {a}`, { cur: P.cur, need: P.need, a: P.lvl + 1 }) : Tr('Максимальный уровень. Династия — легенда Мурграда!') }),
      el('div', { class: 'bar' }, el('i', { style: `width:${Math.round(P.p * 100)}%` })),
      el('h3', { text: Tr('За что дают опыт') }),
      ...Object.entries(X).map(([k, v]) => el('div', { class: 'lvlrow' }, el('span', { text: DYN_LABELS[k] + (k === 'star' ? Tr(' (за каждую новую)') : '') }), el('b', { text: '+' + v }))),
      el('h3', { text: Tr('Мифические коты') }),
      el('p', { class: 'muted', text: Tr('Особые коты-награды: по одному на игрока, за уровни династии (а один — зимний гость). Не выпадают в казино, не наследуются, не продаются. Живут на троне и мест в комнатах не занимают.') }),
      ...MYTH_IDS.map(id => { const M = MYTHS[id], got = S.dyn.got[id] && Cats.get(S.dyn.got[id]);
        return el('div', { class: 'lvlrow' }, el('span', { text: got ? M.name : Tr('Тайна (силуэт)') }), el('b', { text: got ? Tr('получен ✨') : mythWhen(id) })); }),
      ...(this.w6Dyn ? this.w6Dyn() : []),
      el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Понятно'), onclick: () => this.closeSheets() })));
    return sh; },
  /** Праздник нового уровня (очередь, чтобы окна не накладывались). */
  _cq: null,
  queueCel(fn){ this._cq = (this._cq || Promise.resolve()).then(fn).catch(() => {}); return this._cq; },
  levelUp(L){ this.dynPill(); if (Dynasty.quiet) return; const next = DYN_MYTH_IDS.find(id => MYTHS[id].level > L);
    this.queueCel(() => { Sound.play('fanfare'); return FX.celebrate(Tr(`Династия: уровень {L}!`, { L }), (Dynasty.lastReward[L] ? Tr(`Награда: {a}. `, { a: Dynasty.lastReward[L].text }) + (Dynasty.lastReward[L].card ? Dynasty.lastReward[L].card + ' ' : '') : '') + (next ? Tr(`Следующая мифическая награда — на уровне {a}.`, { a: MYTHS[next].level }) : BALANCE.levelRewards[L + 1] ? Tr('На следующем уровне тоже ждёт подарок.') : Tr('Все мифические коты уже в династии!')), 'big'); }); },
  /** Приход мифического кота: свой звук, сияющий праздник и место на троне. */
  mythArrive(c){ const M = MYTHS[c.myth]; if (!M) return;
    this.queueCel(() => { Sound.play('m_' + c.myth); setTimeout(() => Sound.catMeow(c), 900); FX.burst(innerWidth / 2, innerHeight / 3, 40);
      return FX.celebrate(Tr('Мифический кот!'), M.story ? `${M.story} ${M.ability}` : Tr(`{name} {a} в династию. {ability}`, { name: c.name, a: catG(c, 'пришёл', 'пришла'), ability: M.ability }), 'legendary', this.catArt(c, 'cel'), Tr(`{a}. Только у тебя — по наследству не передаётся.`, { a: M.level > 0 ? Tr(`Награда за уровень династии {level}`, { level: M.level }) : M.how ? M.how[0].toUpperCase() + M.how.slice(1) : Tr('Зимний гость: подарки под ёлкой') })); })
      .then(() => { if (this.current === 'home') this.renderHome(); }); },
  // ---------- Друзья и сохранение (этап 7) ----------
  /** Скопировать текст: буфер обмена, а если не вышло — выделить в поле, чтобы скопировать вручную. */
  copyText(text, ta){
    const fallback = () => { if (ta){ ta.focus(); ta.select(); try { if (document.execCommand('copy')) return this.toast(Tr('Скопировано!')); } catch {} }
      this.toast(Tr('Выдели текст в поле и скопируй вручную')); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(() => { Sound.play('chime'); this.toast(Tr('Скопировано!')); }, fallback);
    else fallback(); },
  shareText(text, title){ if (navigator.share) navigator.share({ title, text }).catch(() => {}); else this.toast(Tr('Скопируй код и отправь другу в мессенджер')); },
  /** Реакция кота на касание: прыгает и мяукает, мурлычет с сердечками или упрямо отворачивается. */
  petCat(cat, box){
    const svg = box.querySelector('svg'); if (!svg || box._busy) return; box._busy = true;
    const [x, y] = Juice.center(box), r = Math.random(), done = () => { box._busy = false; };
    Sound.lastAt = performance.now();
    if (r < .42){ Sound.catMeow(cat); Juice.hop(svg, 22).then(done); setTimeout(() => FX.dust(x, y + box.offsetHeight * .42, 5), 470); }
    else if (r < .85){ Sound.catPurr(cat, 1.8, .9); FX.hearts(x, y - box.offsetHeight * .2, 5); Juice.squash(svg, .12, 900).then(done); }
    else { svg.style.transformOrigin = '50% 100%'; Sound.play('soft');
      Juice.tween(900, (_, k) => { svg.style.transform = `scale(${k < .15 ? 1 - k / .15 * 2 : k > .85 ? -1 + (k - .85) / .15 * 2 : -1},1)`; }, Ease.linear)
        .then(() => { svg.style.transform = ''; done(); }); this.toast(Tr(`{name} делает вид, что не {a}.`, { name: cat.name, a: catG(cat, 'заметил', 'заметила') })); }
  },
  placeholder(id, title, text, stage){
    const s = $('#scr-' + id); s.replaceChildren(el('h2', { text: title }), el('div', { class: 'placeholder' }, el('div', { text }), el('div', { text: TEXTS.stageSoon(stage), style: 'margin-top:8px' })));
  },
  catArt(cat, cls = 'art'){ const v = playerView(cat), o = { char: v.char, rarity: v.rarity.tier, acc: cat.acc, groomed: Cats.groomed(cat), myth: cat.myth && MYTHS[cat.myth] ? cat.myth : undefined, hol: cat.hol && Holiday.on() ? cat.hol : undefined };
    // пункт 17: картинка кота всегда одинакова при тех же видимых данных — строим один раз и берём из кеша. id внутри SVG каждый раз новые (QQ → свой номер).
    const k = [cat.id, v.seed, JSON.stringify(v.pheno), o.char, o.rarity, o.acc || '', o.groomed ? 1 : 0, o.myth || '', o.hol || ''].join('|');
    return svgBox(cls + (o.rarity && o.rarity !== 'common' ? ' md-' + o.rarity : ''), CatArtCache.get(k, () => drawCat(v.pheno, v.seed, { ...o, uid: 'QQ' })).split('kQQ').join('k' + (++_catUid))); },
  /** Сова-подсказка обучения для экрана where. */
  coach(where){
    const t = S.flags.tutorial, sy = TUTORIAL.say; if (t >= TUTORIAL.done) return null;
    let text = null;
    if (where === 'home') text = t === 0 ? sy.home0 : t === 1 ? sy.again : sy.home2;
    if (where === 'breed') text = t === 2 ? sy.home2 : t === 1 ? sy.again : (this.pair[0] && this.pair[1] ? sy.breed1 : sy.breed0);
    if (!text) return null;
    const b = el('div', { class: 'coach' }); b.innerHTML = OWL_SVG; b.append(el('div', { text: Tutorial.fill(text) })); return b;
  },
  sheet(...kids){ Sound.play('whoosh'); const bg = el('div', { class: 'sheet-bg' }), sh = el('div', { class: 'sheet' }, ...kids);
    bg.addEventListener('click', e => { if (e.target === bg) bg.remove(); }); bg.append(sh); document.body.append(bg);
    return { bg, sh, close: () => bg.remove() }; },
  /** Полировка H: пустое состояние — спящий котик-клубочек (рисует игра, один и тот же SVG) и подсказка (только textContent). */
  emptyState(text, cls = ''){ const O = THEME.outline, C = '#F2C48D';
    const art = this._emptyArt || (this._emptyArt = `<svg viewBox="0 0 120 72" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><ellipse cx="62" cy="65" rx="46" ry="6" fill="${O}" opacity=".12"/>` +
      `<path d="M92 58 Q110 56 105 43 Q100 35 91 42" fill="none" stroke="${O}" stroke-width="8" stroke-linecap="round"/><path d="M92 58 Q110 56 105 43 Q100 35 91 42" fill="none" stroke="${C}" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M30 60 Q24 30 60 28 Q98 28 96 56 Q96 64 84 64 H40 Q30 64 30 60 Z" fill="${C}" stroke="${O}" stroke-width="3"/><path d="M62 30 q-2 8 2 14 M74 31 q-2 8 2 13" stroke="#D99A5B" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M44 38 Q58 31 74 33" stroke="#fff" stroke-width="3" opacity=".45" fill="none" stroke-linecap="round"/>` +
      `<path d="M23 45 L20 28 L33 37 Z M43 37 L51 25 L54 42 Z" fill="${C}" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><circle cx="38" cy="49" r="16" fill="${C}" stroke="${O}" stroke-width="3"/>` +
      `<path d="M30 49 q3 3 6 0 M40 49 q3 3 6 0" fill="none" stroke="${O}" stroke-width="2.2" stroke-linecap="round"/><path d="M37 54 h3 l-1.5 2 z" fill="#E86A86"/><ellipse cx="29" cy="55" rx="3" ry="1.8" fill="#F2A3B5" opacity=".7"/><ellipse cx="48" cy="55" rx="3" ry="1.8" fill="#F2A3B5" opacity=".7"/>` +
      `<text x="60" y="20" font-size="12" font-weight="900" fill="#5B4BC4">z</text><text x="70" y="12" font-size="9" font-weight="900" fill="#5B4BC4">z</text></svg>`);
    return el('div', { class: ('empty ' + cls).trim() }, svgBox('emptyart', art), el('p', { class: 'muted', text })); },  /** Полировка G: единый экран итогов мини-игр — медальон-значок, заголовок, главная строка, награды плашками, примечания,
      дневная строка «Сегодня по полной цене…» и кнопки [текст, действие, вторичная]. Тексты передаёт игра (как раньше), здесь только вид. */
  resultSheet({ icon = '🏅', title, main, best, gains = [], notes = [], cap, buttons = [] }){ let sh;
    const g = gains.filter(Boolean), kids = [el('div', { class: 'resmedal', 'aria-hidden': 'true', text: icon }), el('div', { class: 'title', text: title })];
    if (main) kids.push(el('p', { class: 'resmain', text: main }));
    if (best) kids.push(el('div', { class: 'resbest', text: best }));
    if (g.length) kids.push(el('div', { class: 'resgain' }, ...g.map(t => el('span', { text: t }))));
    for (const t of notes.filter(Boolean)) kids.push(el('p', { class: 'muted resnote', text: t }));
    if (cap) kids.push(el('div', { class: 'rescap', text: cap }));
    kids.push(el('div', { class: 'row' }, ...buttons.filter(Boolean).map(([text, fn, alt]) => el('button', { class: 'btn' + (alt ? ' alt' : ''), text, onclick: () => { sh.close(); fn(); } }))));
    sh = this.sheet(...kids); sh.sh.classList.add('ressheet'); return sh; },
  closeSheets(){ document.querySelectorAll('.sheet-bg').forEach(x => x.remove()); if (this._wac){ this._wac.abort(); this._wac = null; } },
  /** Правки 1.2: сигнал для обработчиков на window у игры в окне. Новая игра (или закрытие всех окон) снимает обработчики прошлой — они не копятся. */
  winSignal(){ if (this._wac) this._wac.abort(); this._wac = new AbortController(); return this._wac.signal; },
  /** Выбор кота из списка. */
  pickCat(title, list, cb, any = false){
    list = list.filter(c => !Cats.busy(c)); // правки 1.1: занятые коты (экспедиция, гости у жителя) не выбираются
    const grid = el('div', { class: 'grid' }); let sh;
    for (const c of list) grid.append(el('button', { class: 'card', onclick: () => { sh.close(); cb(c.id); } }, this.catArt(c), el('div', { class: 'nm', text: c.name }),
      el('div', { class: 'badge', text: (playerView(c).actions.map(a => ACTIONS[a].name).join(', ') || Tr('без особых черт')) + (c.home === 'town' ? Tr(' · из города') : '') })));
    sh = this.sheet(el('div', { class: 'title', text: title }), list.length ? grid : this.emptyState(any ? Tr('Котов пока нет.') : Tr('Нет взрослых котов. Котята подрастут через 15–30 минут.')),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Отмена'), onclick: () => sh.close() })));
  },

  /** Экран «Пока тебя не было»: кто подрос, что заработал город, новые бродяги, открытка. prev — когда игрок был в последний раз. */
  showAway(prev, now = Date.now()){
    const mins = Math.round((now - prev) / 60000);
    if (S.flags.tutorial < TUTORIAL.done || mins < CONFIG.town.awayMinutes) return false;
    const grown = Cats.list().filter(c => c.home !== 'guest' && c.grownAt > prev && c.grownAt <= now), growing = Cats.list().filter(c => !Cats.isGrown(c));
    const earned = Town.collect(now), newStrays = Strays.refresh(), rareGuest = newStrays && S.strays.list.some(c => Strays.isRare(c));
    const townCats = Cats.list().filter(c => c.home === 'town'), pc = townCats.length && mins >= CONFIG.town.postcardHours * 60 ? townCats[(Math.random() * townCats.length) | 0] : null;
    if (!grown.length && !growing.length && !earned && !newStrays && !pc) return false;
    const d = Math.floor(mins / 1440), h = Math.floor(mins % 1440 / 60), m = mins % 60;
    const away = d ? Tr(`{d} дн. {h} ч`, { d, h }) : h ? Tr(`{h} ч {m} мин`, { h, m }) : Tr(`{m} мин`, { m }), it = (art, text) => el('div', { class: 'it' }, art || '', el('div', { text }));
    const kids = [el('div', { class: 'title', text: Tr('Пока тебя не было') }), el('div', { class: 'sub', text: Tr(`Тебя не было {away}. Всё на месте, все соскучились.`, { away }) })];
    if (grown.length) kids.push(it(this.catArt(grown[0]), grown.length === 1 ? Tr(`{a} подрос: теперь можно скрещивать и отправлять на заказы.`, { a: grown[0].name }) : Tr(`Подросли: {a}. Теперь их можно скрещивать и отправлять на заказы.`, { a: grown.map(c => c.name).join(', ') })));
    if (growing.length) kids.push(it(null, Tr(`Ещё растут: {a}{b}.`, { a: growing.slice(0, 4).map(c => Tr(`{name} ({a} мин)`, { name: c.name, a: Cats.minutesToGrow(c) })).join(', '), b: growing.length > 4 ? '…' : '' })));
    if (earned) kids.push(it(null, Tr(`Коты-работники заработали в городе: +{a}.`, { a: nw(earned, 'монета', 'монеты', 'монет') })));
    if (newStrays) kids.push(it(null, Tr(`В город пришли новые бродячие коты{a}`, { a: rareGuest ? Tr(' — среди них редкий гость!') : '.' })));
    if (pc) kids.push(el('div', { class: 'post' }, el('b', { text: Tr('Открытка из Мурграда. ') }), el('span', { text: POSTCARDS[(Math.random() * POSTCARDS.length) | 0].replace('{name}', pc.name) })));
    const sh = this.sheet(...kids, el('div', { class: 'row' },
      newStrays ? el('button', { class: 'btn alt', text: Tr('В город'), onclick: () => { sh.close(); this.show('town'); } }) : null,
      el('button', { class: 'btn', text: Tr('Ура, я дома!'), onclick: () => sh.close() })));
    sh.sh.classList.add('away');
    return true;
  },
  /** Всплывающие сообщения: по одному, по очереди, над нижним меню (одинаковые подряд не повторяются). */
  _tq: [],
  toast(msg){ msg = String(msg == null ? '' : msg); if (!msg) return; const q = this._tq;
    if (q[q.length - 1] === msg || (this._tnow === msg && !q.length)) return; if (q.length >= 4) q.shift(); q.push(msg); if (!this._tbusy) this._tnext(); },
  _tnext(){ if (this._tq.length && (FX._celN > 0 || document.querySelector('.celebrate'))){ this._tbusy = true; clearTimeout(this._tt); this._tt = setTimeout(() => this._tnext(), 400); return; } // во время праздника сообщения ждут
    const t = $('#toast'), msg = this._tq.shift(); if (!t || msg == null){ this._tbusy = false; this._tnow = null; return; }
    this._tbusy = true; this._tnow = msg; t.textContent = msg; t.classList.toggle('top', !!document.querySelector('.sheet-bg')); /* правки 5: вместо CSS :has() (старые iPhone) */ t.classList.add('on'); const ms = Math.min(4200, 1600 + msg.length * 28);
    clearTimeout(this._tt); this._tt = setTimeout(() => { t.classList.remove('on'); this._tt = setTimeout(() => this._tnext(), 280); }, ms); },
  /** Экран восстановления: показывается вместо игры, если сохранение не читается. */
  recovery(reason, newer){
    Save.broken = true;
    const s = $('#scr-home'); document.querySelectorAll('.screen').forEach(x => x.classList.remove('on')); s.classList.add('on');
    const box = el('div', { class: 'placeholder', style: 'color:var(--ink);text-align:left' });
    box.append(el('h2', { text: Tr('Ой, сохранение потерялось в коробке') }), el('p', { text: reason }));
    if (!newer){
      Save.readBackups().forEach((b, i) => box.append(el('button', { class: 'btn', text: Tr(`Восстановить копию {a} ({b})`, { a: i + 1, b: new Date(b.at).toLocaleString(I18N.locale()) }), onclick: () => {
        const r = Save.parseRaw(b.raw); if (r.error) return UI.toast(Tr('Эта копия тоже не читается: ') + r.error);
        Save.writeState(r.state); if (r.repaired){ UI.toast(Save.repairText(r.repaired)); return setTimeout(() => location.reload(), 2500); } location.reload(); } })));
      const ta = el('textarea', { placeholder: Tr('Вставь сюда код сохранения (MURSAVE…)') });
      // правки 4.2: оба формата кода (MURSAVE1 и сжатый MURSAVE2) и файл .txt до 2 МБ
      const go = async txt => { try { await Save.importAny(txt); if (Save.repaired){ UI.toast(Save.repairText(Save.repaired)); return setTimeout(() => location.reload(), 2500); } location.reload(); }
        catch (e) { UI.toast(e instanceof CodeError ? e.message : Tr('Код не подошёл')); } };
      const file = el('input', { type: 'file', accept: '.txt,text/plain', style: 'display:none' });
      file.addEventListener('change', async () => { const f = file.files && file.files[0]; file.value = ''; if (!f) return;
        if (!/\.txt$/i.test(f.name) || f.size > 2 * 1024 * 1024) return UI.toast(Tr('Нужен файл .txt с кодом сохранения (до 2 МБ).'));
        let t = ''; try { t = await f.text(); } catch (e) { return UI.toast(Tr('Файл не читается.')); } go(t); });
      box.append(el('p', { text: Tr('Или вставь ранее сохранённый код:') }), ta, el('button', { class: 'btn', text: Tr('Загрузить код'), onclick: () => go(ta.value) }),
        el('button', { class: 'btn alt', text: Tr('Загрузить файл'), onclick: () => file.click() }), file);
      box.append(el('p', { text: Tr('Начать заново можно, но старое сохранение будет убрано в резервную копию:') }),
        el('button', { class: 'btn alt', text: Tr('Начать заново'), onclick: () => {
          if (!confirm(Tr('Точно начать заново? Старое сохранение останется в резервной копии.'))) return;
          let raw = null; try { raw = localStorage.getItem(KEYS.save); } catch {}
          Save.pushBackup(raw, Tr('перед новой игрой')); Save.writeState(newState()); location.reload(); } }));
    } else box.append(el('button', { class: 'btn', text: Tr('Обновить страницу'), onclick: () => location.reload() }));
    s.replaceChildren(box);
  },
};

/* =====================================================================
   11. АНИМАЦИИ И ВИЗУАЛЬНЫЕ ЭФФЕКТЫ — единый набор утилит «сока»
   Один цикл requestAnimationFrame (Anim.tick). Анимируем только transform/opacity, без SVG-фильтров.
   Ease — кривые; Juice — твин, сжатие/растяжение, прыжок, появление, бегущий счётчик;
   Anim — «жизнь в покое» (дыхание, моргание, хвост, уши); FX — пул частиц и праздники.
   Сила отклика = важность события: клик — короткий блип, рецессив и редкий кот — фанфары. Тряски экрана нет.
   ===================================================================== */
