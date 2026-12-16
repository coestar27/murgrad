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
function phenoLabel(gid, pid){ return pid === 'none' ? 'нет' : Genetics.phenoInfo(gid, pid).name; }
function svgBox(cls, svgString){ const d = el('div', { class: cls }); d.innerHTML = svgString; Anim.register(d); return d; }
const NAV_ICONS = {
  home:  'M5 14 L16 5 L27 14 V27 H5 Z M13 27 V19 H19 V27',
  breed: 'M16 26 C6 19 5 12 10 9 C13 7 16 9 16 11 C16 9 19 7 22 9 C27 12 26 19 16 26 Z',
  town:  'M4 27 H28 M7 27 V15 L12 11 L17 15 V27 M17 27 V9 H25 V27 M20 13 H22 M20 18 H22',
  codex: 'M6 6 H14 C15.5 6 16 7 16 8 V27 C16 25.5 15 25 14 25 H6 Z M26 6 H18 C16.5 6 16 7 16 8 V27 C16 25.5 17 25 18 25 H26 Z',
};
const OWL_SVG = '<svg viewBox="0 0 44 44"><ellipse cx="22" cy="25" rx="16" ry="16" fill="#8C82A3" stroke="#2B1F35" stroke-width="3"/><path d="M8 14 L14 18 M36 14 L30 18" stroke="#2B1F35" stroke-width="3" stroke-linecap="round"/><circle cx="16" cy="22" r="6" fill="#fff" stroke="#2B1F35" stroke-width="2.5"/><circle cx="28" cy="22" r="6" fill="#fff" stroke="#2B1F35" stroke-width="2.5"/><circle cx="16" cy="22" r="2.4" fill="#2B1F35"/><circle cx="28" cy="22" r="2.4" fill="#2B1F35"/><path d="M20 28 L22 32 L24 28 Z" fill="#F5C04A" stroke="#2B1F35" stroke-width="1.5"/><rect x="10" y="18" width="24" height="3" rx="1.5" fill="none"/></svg>';
const UI = {
  current: 'home',
  init(){
    const nav = $('#nav');
    [['home', 'Дом'], ['breed', 'Разведение'], ['town', 'Город'], ['codex', 'Котопедия']].forEach(([id, label]) => {
      const b = el('button', { 'data-scr': id, onclick: () => this.show(id) });
      b.innerHTML = `<svg viewBox="0 0 32 32"><path d="${NAV_ICONS[id]}" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
      b.append(el('span', { text: label })); nav.append(b);
    });
    $('#gear').addEventListener('click', () => this.openSettings());
    $('#dyn').addEventListener('click', () => this.openDynasty()); this._ready = true; DayClock.start(); Gfx.watch();
    // дополнение 2: кнопка звука в шапке — только быстрое вкл/выкл
    $('#snd').addEventListener('click', () => { S.settings.muted = !S.settings.muted; Sound.unlock(); Sound.apply(); Save.schedule(); this.sndIcon(); if (!S.settings.muted) Sound.play('chime'); });
    this.sndIcon();
    // Короткий «блип» на любую кнопку, если обработчик сам не сыграл звук.
    document.addEventListener('click', e => { if (e.target.closest && e.target.closest('button') && performance.now() - Sound.lastAt > 60) Sound.play('tap'); });
    // дополнение 3: кнопка суток в шапке (дом и город): нажатие — следующая фаза, долгое нажатие — снова «Авто»
    const db = $('#daybtn'); let dHold = 0, dLong = false;
    db.addEventListener('pointerdown', () => { dLong = false; clearTimeout(dHold); dHold = setTimeout(() => { dLong = true; DayClock.set('auto'); Sound.play('chime');
      this.toast(`Время суток снова меняется само: сейчас ${TIME_NAMES[Town.phase()].toLowerCase()}. Игровой день — ${CONFIG.dayCycle.minutes} минуты.`); }, 600); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => db.addEventListener(ev, () => clearTimeout(dHold)));
    db.addEventListener('contextmenu', e => e.preventDefault());
    db.addEventListener('click', () => { if (dLong){ dLong = false; return; } DayClock.next(); Sound.play('blip');
      this.toast(`${TIME_NAMES[Town.phase()]} — выбрано вручную. Подержи кнопку, чтобы сутки снова менялись сами.`); });
    let taps = 0, tt = 0;
    $('#logo').addEventListener('click', () => { clearTimeout(tt); if (++taps >= 5){ taps = 0; this.show('debug'); } tt = setTimeout(() => taps = 0, 1500); });
  },
  show(id){
    if (id !== this.current) CatVoice.stopAll(); // при переходе между экранами все звуки котов останавливаются
    this.current = id; if (id !== 'town') Ambient.rain(false); DayClock.cur = Town.phase(); DayClock.icon();
    document.querySelectorAll('.screen').forEach(s => s.classList.toggle('on', s.id === 'scr-' + id));
    document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.scr === id));
    ({ home: () => this.renderHome(), breed: () => this.renderBreed(), town: () => this.renderTown(),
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
    b.classList.toggle('off', off); b.setAttribute('aria-label', off ? 'Включить звук' : 'Выключить звук');
    b.innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9 H8 L13 5 V19 L8 15 H4 Z" fill="#F5C04A" stroke="#2B1F35" stroke-width="2.4" stroke-linejoin="round"/>` +
      (off ? `<path d="M16 9 L22 15 M22 9 L16 15" stroke="#E86A86" stroke-width="2.6" stroke-linecap="round"/>` : `<path d="M16.5 9 Q19 12 16.5 15 M18.5 6.5 Q23 12 18.5 17.5" fill="none" stroke="#2B1F35" stroke-width="2.4" stroke-linecap="round"/>`) + `</svg>`; },
  /** Уровень династии в шапке (под логотипом): номер и полоска опыта до следующего уровня. */
  dynPill(){ const b = $('#dyn'); if (!b || !S || !S.dyn) return; const P = Dynasty.progress();
    b.setAttribute('aria-label', `Уровень династии ${P.lvl}`); b.title = 'Уровень династии';
    b.replaceChildren(el('span', { text: `👑 ${P.lvl}` }), el('i', {}, el('b', { style: `width:${Math.round(P.p * 100)}%` }))); },
  /** Лист «Уровень династии»: опыт, источники, мифические награды. */
  openDynasty(){ const P = Dynasty.progress(), X = CONFIG.dynasty.xp, sh = this.sheet(el('div', { class: 'title', text: `Уровень династии: ${P.lvl}` }),
      el('div', { class: 'sub', text: P.need ? `Опыт: ${P.cur} из ${P.need} до уровня ${P.lvl + 1}` : 'Максимальный уровень. Династия — легенда Мурграда!' }),
      el('div', { class: 'bar' }, el('i', { style: `width:${Math.round(P.p * 100)}%` })),
      el('h3', { text: 'За что дают опыт' }),
      ...Object.entries(X).map(([k, v]) => el('div', { class: 'lvlrow' }, el('span', { text: DYN_LABELS[k] + (k === 'star' ? ' (за каждую новую)' : '') }), el('b', { text: '+' + v }))),
      el('h3', { text: 'Мифические коты' }),
      el('p', { class: 'muted', text: 'Особые коты-награды: по одному на игрока, за уровни династии (а один — зимний гость). Не выпадают в казино, не наследуются, не продаются. Живут на троне и мест в комнатах не занимают.' }),
      ...MYTH_IDS.map(id => { const M = MYTHS[id], got = S.dyn.got[id] && Cats.get(S.dyn.got[id]);
        return el('div', { class: 'lvlrow' }, el('span', { text: got ? M.name : 'Тайна (силуэт)' }), el('b', { text: got ? 'получен ✨' : mythWhen(id) })); }),
      ...(this.w6Dyn ? this.w6Dyn() : []),
      el('div', { class: 'row' }, el('button', { class: 'btn', text: 'Понятно', onclick: () => this.closeSheets() })));
    return sh; },
  /** Праздник нового уровня (очередь, чтобы окна не накладывались). */
  _cq: null,
  queueCel(fn){ this._cq = (this._cq || Promise.resolve()).then(fn).catch(() => {}); return this._cq; },
  levelUp(L){ this.dynPill(); if (Dynasty.quiet) return; const next = DYN_MYTH_IDS.find(id => MYTHS[id].level > L);
    this.queueCel(() => { Sound.play('fanfare'); return FX.celebrate(`Династия: уровень ${L}!`, (Dynasty.lastReward[L] ? `Награда: ${Dynasty.lastReward[L].text}. ` + (Dynasty.lastReward[L].card ? Dynasty.lastReward[L].card + ' ' : '') : '') + (next ? `Следующая мифическая награда — на уровне ${MYTHS[next].level}.` : BALANCE.levelRewards[L + 1] ? 'На следующем уровне тоже ждёт подарок.' : 'Все мифические коты уже в династии!'), 'big'); }); },
  /** Приход мифического кота: свой звук, сияющий праздник и место на троне. */
  mythArrive(c){ const M = MYTHS[c.myth]; if (!M) return;
    this.queueCel(() => { Sound.play('m_' + c.myth); setTimeout(() => Sound.catMeow(c), 900); FX.burst(innerWidth / 2, innerHeight / 3, 40);
      return FX.celebrate('Мифический кот!', M.story ? `${M.story} ${M.ability}` : `${c.name} пришёл в династию. ${M.ability}`, 'legendary', this.catArt(c, 'cel'), `${M.level > 0 ? `Награда за уровень династии ${M.level}` : M.how ? M.how[0].toUpperCase() + M.how.slice(1) : 'Зимний гость: подарки под ёлкой'}. Только у тебя — по наследству не передаётся.`); })
      .then(() => { if (this.current === 'home') this.renderHome(); }); },
  /** Статья путеводителя. Закрытое или непосещённое здание — силуэт и тизер; полная статья — с кнопкой «к зданию на карте». */
  openGuide(id){ const [k, x] = id.split(':'), st = Guide.state(id), first = Guide.read(id), kids = [];
    const go = b => el('button', { class: 'btn', text: '🗺 Показать на карте', onclick: () => { this.closeSheets(); this.show('town'); setTimeout(() => { const n = document.querySelector(`#scr-town .bld[data-b="${b}"]`);
      if (n){ n.scrollIntoView && n.scrollIntoView({ block: 'center', inline: 'center' }); n.classList.add('gdhl'); setTimeout(() => n.classList.remove('gdhl'), 2600); } }, 120); } });
    if (k === 'b'){ const G = GUIDE_BUILDINGS[x], own = OWNERS[x], L = Town.lockOf(x);
      kids.push(el('div', { class: 'title', text: st === 'locked' ? '??? · закрыто' : `${G.icon} ${BUILDINGS[x]}` }));
      if (st !== 'full'){ kids.push(el('div', { class: 'gdsil', text: G.icon }), el('p', { class: 'caption', text: G.teaser }),
          el('p', { class: 'muted', text: st === 'locked' ? `Как открыть: ${[L.orders ? `выполнить заказов: ${L.orders}` : '', L.coins ? `заплатить ${L.coins} монет` : ''].filter(Boolean).join(' и ')}.` : 'Загляни в это здание в городе — и статья откроется целиком.' }));
        if (st === 'teaser') kids.push(go(x)); }
      else { kids.push(el('p', { class: 'caption', text: G.text }), own ? el('p', { class: 'sub', text: `Хозяин: ${own.name}` }) : null,
          el('h3', { text: 'Что тут делать' }), el('ul', { class: 'gdul' }, ...G.does.map(t => el('li', { text: t }))),
          el('h3', { text: 'Какие коты пригодятся' }), el('p', { text: G.traits }),
          el('p', { class: 'muted', text: `Рабочих мест для котов: ${BUILDING_SLOTS[x] || 0}.` + (BUILDING_LOCKS[x] ? ` Открывалось за ${[L.orders ? `${L.orders} заказов` : '', L.coins ? `${L.coins} монет` : ''].filter(Boolean).join(' и ')}.` : ' Открыто с самого начала.') }), go(x)); } }
    else { const G = GUIDE_SYSTEMS[x]; kids.push(el('div', { class: 'title', text: `${G.icon} ${G.title}` }));
      if (st !== 'full') kids.push(el('div', { class: 'gdsil', text: G.icon }), el('p', { class: 'muted', text: `Откроется, когда в городе заработает: ${BUILDINGS[G.need]}.` }));
      else { kids.push(el('p', { class: 'caption', text: G.text }));
        if (G.odds){ const W = CONFIG.casino.wheel, tot = W.reduce((n, w) => n + w.w, 0), O = Casino.slotOdds();
          kids.push(el('h3', { text: 'Колесо фортуны' }), el('ul', { class: 'gdul' }, ...W.map(w => el('li', { text: `${w.name} — ${(w.w / tot * 100).toFixed(1)}%` }))),
            el('h3', { text: 'Слот-автомат' }), el('p', { text: `Выигрыш хотя бы по одной линии: ${(O.any * 100).toFixed(1)}%. Три короны (джекпот): ${(O.crown * 100).toFixed(1)}%.` })); }
        if (G.myths){ const T = CONFIG.dynasty.levels, row = el('div', { class: 'throne' });
          MYTH_IDS.forEach(id => { const c = S.dyn.got[id] && Cats.get(S.dyn.got[id]); row.append(el('div', { class: 'tc' + (c ? '' : ' mythcx') }, svgBox('art' + (c ? '' : ' sil'), Debug.mythSvg(id, 'gd' + id)),
            el('div', { class: 'nm', text: c ? MYTHS[id].name : '???' }), el('div', { class: 'ab', text: mythWhen(id) }))); });
          kids.push(el('p', { class: 'muted', text: `Сейчас уровень ${Dynasty.level()}. До 25-го уровня нужно ${T[T.length - 1]} опыта.` }), row); }
        if (G.need) kids.push(go(G.need)); } }
    if (first) kids.push(el('div', { class: 'coach' }, el('div', { text: `Новая статья! +${CONFIG.dynasty.xp.guide} опыта династии.` })));
    kids.push(el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Закрыть', onclick: () => this.closeSheets() })));
    const sh = this.sheet(...kids.filter(Boolean)); if (first) Sound.play('chime');
    if (this.current === 'codex') this.renderCodex(); return sh; },
  /** Тронный зал: мифические коты не занимают мест в комнатах. */
  throneBlock(){ const ms = Cats.list().filter(c => c.myth && c.home === 'house'); if (!ms.length) return [];
    const row = el('div', { class: 'throne' });
    ms.forEach(c => { const M = MYTHS[c.myth]; row.append(el('div', { class: 'tc', onclick: () => this.openCat(c.id) }, this.catArt(c, 'art'), el('div', { class: 'nm', text: c.name }), el('div', { class: 'ab', text: M.ability }))); });
    return [el('h2', { text: 'Тронный зал' }), row]; },
  /** Плашка «Режим разработчика» вверху экрана: быстрые кнопки и «Выключить» (прогресс не откатывается). */
  devBar(){ const bar = $('#devbar'); if (!bar) return; const on = Dev.on(); bar.classList.toggle('hidden', !on); if (!on){ bar.replaceChildren(); return; }
    const sel = el('select', { style: 'font-size:12px;border-radius:8px' }); RARITY.tiers.forEach(t => sel.append(el('option', { value: t.id, text: t.name })));
    sel.value = 'legendary';
    bar.replaceChildren(el('span', { text: '🛠 Режим разработчика' }),
      el('button', { class: 'btn small', text: '+10 000', onclick: () => { Dev.coins(); this.refresh(); } }),
      el('button', { class: 'btn small', text: '+уровень', onclick: () => { Dev.level(); this.refresh(); } }), sel,
      el('button', { class: 'btn small', text: 'Выдать кота', onclick: () => { const r = Dev.giveCat(sel.value); if (!r) return;
        this.toast(r.where === 'home' ? `${r.cat.name} (${RARITY.tiers.find(t => t.id === sel.value).name.toLowerCase()}) уже дома 🛠` : `${r.cat.name} ждёт у порога: дома нет места 🛠`); this.refresh(); } }),
      el('button', { class: 'btn small', text: Holiday.force ? '🎄 Выключить праздник' : '🎄 Включить праздник сейчас', onclick: () => { const on = Dev.holiday();
        this.devBar(); this.refresh(); this.toast(on ? '🎄 Праздник включён до перезагрузки страницы (в сохранение не пишется)' : 'Праздник выключен: снова по календарю'); } }),
      Holiday.on() ? el('button', { class: 'btn small', text: `🎁 Ещё подарок (${Math.min(MYTHS.snow.gifts, Holiday.giftsThisSeason())}/${MYTHS.snow.gifts})`, onclick: () => { Dev.giftAgain(); this.devBar(); this.refresh(); this.toast('Под ёлкой снова лежит подарок 🛠'); } }) : el('span', { text: '' }),
      el('button', { class: 'btn small alt', text: 'Выключить', onclick: () => { Dev.disable(); this.devBar(); this.toast('Режим разработчика выключен. Всё открытое и полученное осталось.'); this.refresh(); } }),
      el('span', { id: 'devmeter', style: 'font:800 12px/1.2 ui-monospace,monospace;background:#2B1F35;color:#FFF8E6;padding:3px 7px;border-radius:8px', text: 'FPS …' }));
    this.devMeter(); },
  /** Счётчик для разработчика: кадры в секунду и число SVG-элементов в видимых картинках (раз в секунду, в скрытой вкладке спит). */
  devMeter(){ if (this._meter) return; let n = 0, t0 = performance.now();
    const svgCount = () => { let vis = 0, all = 0; const H = innerHeight;
      for (const s of document.querySelectorAll('.screen.on svg, .sheet svg, .celebrate svg')){ if (s.parentElement && s.parentElement.closest('svg')) continue; const k = s.getElementsByTagName('*').length; all += k;
        const r = s.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < H) vis += k; } return [vis, all]; };
    const f = t => { const m = document.getElementById('devmeter'); if (!m || !Dev.on()){ this._meter = 0; return; } n++;
      if (t - t0 >= 1000){ const [vis, all] = svgCount(); m.textContent = `FPS ${Math.round(n * 1000 / (t - t0))} · SVG на экране ${vis} (всего ${all})${Gfx.eco() ? ' · эконом' : ''}`; n = 0; t0 = t; }
      this._meter = requestAnimationFrame(f); };
    this._meter = requestAnimationFrame(f); },
  /** Настройки звука: выключатель, отдельные громкости музыки и звуков. */
  /** PNG-карточка записи альбома: картинка перерисовывается из фенотипа и seed, только видимое и заметка. */
  async albumCard(e){ const W = 720, H = 900, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d'), F = (w, px) => `${w} ${px}px Nunito, system-ui, sans-serif`, INK = '#2E2340', OUT = THEME.outline;
    try { await document.fonts.load(F(900, 20)); } catch {}
    const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
    x.fillStyle = '#EEE9F6'; x.fillRect(0, 0, W, H); rr(24, 24, W - 48, H - 48, 34); x.fillStyle = '#FFF8E6'; x.fill(); x.lineWidth = 6; x.strokeStyle = OUT; x.stroke();
    x.fillStyle = '#5B4BC4'; x.font = F(900, 28); x.textAlign = 'left'; x.fillText('Летопись династии', 60, 84);
    x.textAlign = 'right'; x.fillStyle = '#8C82A3'; x.font = F(800, 22); x.fillText(new Date(e.at).toLocaleDateString('ru-RU'), W - 60, 84);
    const svg = drawCat(e.ph, e.s, { char: e.c, rarity: e.t, uid: 'alb', myth: e.m }).replace('<svg ', '<svg width="420" height="404" ');
    await new Promise(res => { const im = new Image(); im.onload = () => { x.drawImage(im, (W - 420) / 2, 110, 420, 404); res(); }; im.onerror = res; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
    x.textAlign = 'center'; x.fillStyle = INK; x.font = F(900, 48); x.fillText(e.n, W / 2, 570);
    x.fillStyle = '#E86A86'; x.font = F(900, 24); x.fillText(ALBUM_LABELS[e.k] || '', W / 2, 610);
    x.fillStyle = INK; x.font = F(700, 26); const words = String(e.note || '').split(' '); let line = '', y = 664;
    for (const w of words){ const t = line ? line + ' ' + w : w; if (x.measureText(t).width > W - 140 && line){ x.fillText(line, W / 2, y); y += 34; line = w; } else line = t; }
    if (line) x.fillText(line, W / 2, y);
    x.fillStyle = '#8C82A3'; x.font = F(800, 19); x.fillText('Мурград · coestar27.github.io/murgrad', W / 2, H - 56);
    return cv; },
  /** Альбом «Летопись династии»: фильтры по коту и событию, страницы по 6 записей, PNG-карточка любой записи. Только видимое. */
  albumF: { k: 'all', id: 'all', page: 0 },
  openAlbum(){ let sh; const F = this.albumF, list = el('div', { class: 'album' }), nav = el('div', { class: 'row' }), filt = el('div'), pic = el('div', { style: 'text-align:center' });
    const draw = () => { const all = S.album.slice().reverse(), cats = [...new Map(all.map(e => [e.id, e.n])).entries()];
      const items = all.filter(e => (F.k === 'all' || e.k === F.k) && (F.id === 'all' || e.id === F.id)), per = 6, pages = Math.max(1, Math.ceil(items.length / per));
      F.page = Math.min(F.page, pages - 1);
      const kinds = el('div', { class: 'chips' }); [['all', 'Все'], ...ALBUM_KINDS.map(k => [k, ALBUM_LABELS[k]])].forEach(([k, t]) => kinds.append(el('button', { class: 'chip' + (F.k === k ? ' on' : ''), text: t, onclick: () => { F.k = k; F.page = 0; draw(); } })));
      const sel = el('select', { class: 'name' }); sel.append(el('option', { value: 'all', text: 'Все коты' })); cats.forEach(([id, n]) => { const o = el('option', { value: id, text: n }); if (F.id === id) o.selected = true; sel.append(o); });
      sel.addEventListener('change', () => { F.id = sel.value; F.page = 0; draw(); }); filt.replaceChildren(kinds, sel);
      list.replaceChildren(...(items.length ? items.slice(F.page * per, F.page * per + per).map(e => { const art = el('div', { class: 'aart' }); art.innerHTML = drawCat(e.ph, e.s, { char: e.c, rarity: e.t, myth: e.m });
        return el('div', { class: 'aent' }, art, el('div', {}, el('div', { class: 'nm', text: `${ALBUM_LABELS[e.k] || ''}: ${e.n}` }), el('div', { class: 'muted', text: new Date(e.at).toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) }),
          el('div', { text: e.note || '' }), el('button', { class: 'btn small alt', text: 'PNG-карточка', onclick: async ev => { ev.target.disabled = true; await this.makePng(() => this.albumCard(e), `murgrad-album-${e.n}`, pic); ev.target.disabled = false; pic.scrollIntoView({ behavior: 'smooth' }); } }))); })
        : [el('p', { class: 'muted', text: S.album.length ? 'Под этот фильтр записей нет.' : 'Летопись пока пуста. Каждое рождение и заселение кота попадёт сюда само.' })]));
      nav.replaceChildren(el('button', { class: 'btn small alt' + (F.page ? '' : ' off'), text: '‹ Назад', onclick: () => { if (F.page){ F.page--; Sound.play('whoosh'); draw(); } } }),
        el('span', { class: 'muted', text: `Страница ${F.page + 1} из ${pages}` }),
        el('button', { class: 'btn small alt' + (F.page < pages - 1 ? '' : ' off'), text: 'Вперёд ›', onclick: () => { if (F.page < pages - 1){ F.page++; Sound.play('whoosh'); draw(); } } })); };
    draw();
    sh = this.sheet(el('div', { class: 'title', text: 'Летопись династии' }), el('div', { class: 'sub', text: `Записей: ${S.album.length}. Только то, что видно: внешность, характер и заметки.` }),
      filt, list, nav, pic, el('div', { class: 'row' }, el('button', { class: 'btn', text: 'Закрыть', onclick: () => sh.close() })));
  },
  /** Общая PNG-выдача: нарисовать, показать, дать скачать или отправить. */
  async makePng(make, base, box){ box.replaceChildren(el('p', { class: 'muted', text: 'Рисую карточку…' }));
    let blob; try { const cv = await make(); blob = await new Promise(r => cv.toBlob(r, 'image/png')); } catch {}
    if (!blob) return box.replaceChildren(el('p', { class: 'muted', text: 'Не получилось нарисовать карточку в этом браузере.' }));
    const url = URL.createObjectURL(blob), fname = base.replace(/[^\p{L}\p{N}_-]+/gu, '_') + '.png', file = new File([blob], fname, { type: 'image/png' });
    const canFile = navigator.canShare && navigator.canShare({ files: [file] });
    box.replaceChildren(el('img', { src: url, alt: base, style: 'width:100%;max-width:340px;border-radius:14px;border:3px solid var(--outline)' }), el('div', { class: 'row' },
      canFile ? el('button', { class: 'btn', text: 'Отправить картинку', onclick: () => navigator.share({ files: [file] }).catch(() => {}) }) : null,
      el('a', { class: 'btn alt', href: url, download: fname, text: 'Скачать PNG' })));
    Sound.play('chime'); },
  /** «Начать сначала»: двойное подтверждение, резервная копия и предложение кода, затем снова обучение. Настройки звука и имя сохраняются. */
  openReset(){ let sh;
    sh = this.sheet(el('div', { class: 'title', text: 'Начать сначала?' }), el('div', { class: 'box' }, el('h3', { text: 'Все коты, дом и прогресс будут удалены.' }),
      el('p', { text: 'Перед сбросом игра сама сделает резервную копию на этом устройстве. Ещё надёжнее — сохранить резервный код: с ним игру можно вернуть где угодно.' })),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Сначала сохранить код', onclick: () => { sh.close(); this.openSave(); } })),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Отмена', onclick: () => sh.close() }),
        el('button', { class: 'btn', text: 'Да, удалить всё', onclick: () => { sh.close(); this.openReset2(); } })));
  },
  openReset2(){ let sh;
    sh = this.sheet(el('div', { class: 'title', text: 'Точно-точно?' }), el('p', { style: 'text-align:center', text: `Котов в питомнике и городе: ${Cats.list().length}. Монет: ${Math.floor(S.coins)}. После сброса начнётся обучение. Вернуть игру можно из резервной копии в «Резервный код и перенос».` }),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Нет, оставить', onclick: () => sh.close() }),
        el('button', { class: 'btn warn', text: 'Начать сначала', onclick: () => { Save.reset(); location.reload(); } })));
  },
  openSettings(){
    const st = S.settings, upd = () => { Sound.unlock(); Sound.apply(); Save.schedule(); };
    const on = el('input', { type: 'checkbox' }); on.checked = !st.muted;
    on.addEventListener('change', () => { st.muted = !on.checked; upd(); if (on.checked) Sound.play('chime'); });
    // дополнение 3: «Праздничное оформление» — снег, ёлка, гирлянды и колпачки с 20 декабря по 14 января
    const holOn = el('input', { type: 'checkbox' }); holOn.checked = st.holiday !== false;
    holOn.addEventListener('change', () => { if (holOn.checked) delete st.holiday; else st.holiday = false; Save.schedule(); this.refresh(); Sound.play('tap'); });
    // дополнение 3: время суток — смена (авто) или выбранная фаза
    const daySel = el('select', { 'aria-label': 'Время суток', style: 'font:inherit;font-size:15px;font-weight:800;padding:7px 10px;border:3px solid var(--outline);border-radius:12px;background:#fff;color:#2B1F35' }); [['auto', 'Смена (авто)'], ...PHASE_IDS.map(p => [p, TIME_NAMES[p]])].forEach(([v, t]) => daySel.append(el('option', { value: v, text: t })));
    daySel.value = DayClock.mode(); daySel.addEventListener('change', () => { DayClock.set(daySel.value); Sound.play('tap'); });
    // качество графики: «Красиво» / «Экономно» (для слабых телефонов и при «уменьшить движение»)
    const gfxSel = el('select', { 'aria-label': 'Качество графики', style: daySel.getAttribute('style') }); [['nice', 'Красиво'], ['eco', 'Экономно']].forEach(([v, t]) => gfxSel.append(el('option', { value: v, text: t })));
    gfxSel.value = Gfx.mode(); gfxSel.addEventListener('change', () => { Gfx.set(gfxSel.value); Sound.play('tap'); if (this.current === 'town') this.renderTown(); });
    const range = (key, test) => { const r = el('input', { type: 'range', min: '0', max: '1', step: '0.05' }); r.value = String(st[key]);
      r.addEventListener('input', () => { st[key] = Math.min(1, Math.max(0, Number(r.value) || 0)); upd(); });
      r.addEventListener('change', test); return r; };
    const nameIn = el('input', { class: 'name', maxlength: String(CONFIG.limits.owner), placeholder: 'например, Маша', value: S.playerName });
    nameIn.addEventListener('change', () => { S.playerName = sanitizeText(nameIn.value, CONFIG.limits.owner); nameIn.value = S.playerName; Save.schedule(); this.toast('Имя сохранено: ' + (S.playerName || 'друг')); });
    // дополнение 2: код разработчика (в файле хранится только его хеш)
    const devIn = el('input', { class: 'name', maxlength: '40', placeholder: 'Код разработчика', autocomplete: 'off' });
    const devBox = el('div', { class: 'box' });
    const devFill = () => devBox.replaceChildren(...(Dev.on()
      ? [el('h3', { text: '🛠 Режим разработчика включён' }), el('p', { class: 'muted', text: 'Плашка вверху экрана: +10 000 монет, выдать кота нужной редкости, выключить. Все здания и комнаты открыты, котята растут мгновенно. Коты, полученные сейчас, помечены 🛠.' }),
        el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Выключить режим', onclick: () => { Dev.disable(); this.devBar(); devFill(); this.refresh(); this.toast('Режим разработчика выключен. Прогресс остался.'); } }))]
      : [el('h3', { text: 'Код разработчика' }), el('div', { class: 'setrow' }, devIn, el('button', { class: 'btn small', text: 'Ввести', onclick: () => {
          const r = Dev.enable(devIn.value); devIn.value = ''; if (r.error){ Sound.play('soft'); return this.toast(r.error); }
          Sound.play('fanfare'); this.devBar(); devFill(); this.refresh(); this.toast('🛠 Режим разработчика включён'); } }))]));
    devFill();
    const sh = this.sheet(el('div', { class: 'title', text: 'Настройки' }),
      el('div', { class: 'setrow' }, el('span', { text: 'Твоё имя' }), nameIn),
      el('p', { class: 'muted', style: 'margin-top:-6px', text: 'Им подписаны коты, которыми ты делишься: у друзей они гуляют по городу с подписью твоего имени.' }),
      el('h3', { text: 'Звук' }),
      el('label', { class: 'setrow' }, el('span', { text: 'Звук' }), on, el('em', { class: 'muted', text: 'включён' })),
      el('div', { class: 'setrow' }, el('span', { text: 'Музыка' }), range('music', () => {})),
      el('div', { class: 'setrow' }, el('span', { text: 'Звуки' }), range('sfx', () => Sound.meow())),
      el('p', { class: 'muted', text: 'На iPhone звук не слышен, если включён беззвучный режим (переключатель сбоку). Кнопка с динамиком в шапке быстро включает и выключает звук.' }),
      el('h3', { text: 'Время суток' }),
      el('div', { class: 'setrow' }, el('span', { text: 'Время суток' }), daySel),
      el('div', { class: 'setrow' }, el('span', { text: 'Качество графики' }), gfxSel),
      ...(typeof Reveal !== 'undefined' ? [(() => { const fb = el('input', { type: 'checkbox' }); fb.checked = Reveal.fast(); fb.addEventListener('change', () => { if (fb.checked) st.fastBirth = true; else delete st.fastBirth; Save.schedule(); });
        return el('label', { class: 'setrow' }, el('span', { text: 'Быстрое рождение' }), fb, el('em', { class: 'muted', text: 'без знакомства по признакам' })); })()] : []), // Ядро 3
      el('p', { class: 'muted', text: '«Экономно» — для слабых телефонов: меньше искр и меньше движения (деревья не качаются, огоньки не мигают). Если в телефоне включено «уменьшить движение», игра сама выбирает «Экономно».' }),
      el('p', { class: 'muted', text: `В Мурграде свои сутки: игровой день длится ${CONFIG.dayCycle.minutes} минуты — утро, день, закат и ночь сменяют друг друга плавно. Можно выбрать любое время насовсем — кнопкой с солнцем или луной в шапке дома и города (держи её, чтобы вернуть смену). На монеты, рост котят и подарки время суток не влияет.` }),
      el('h3', { text: 'Праздники' }),
      el('label', { class: 'setrow' }, el('span', { text: 'Праздничное оформление' }), holOn, el('em', { class: 'muted', text: Holiday.inSeason() ? 'сейчас Новый год!' : 'с 20 декабря' })),
      el('p', { class: 'muted', text: 'С 20 декабря по 14 января в Мурграде снег, ёлка на площади и гирлянды. Новогодний декор, купленный в праздники, остаётся у тебя навсегда.' }),
      el('h3', { text: 'Сохранение' }),
      el('div', { class: 'row' }, el('button', { class: 'btn', text: 'Скопировать резервный код', onclick: () => { const c = Save.exportCode(); S.lastExport = Date.now(); Save.schedule(); this.copyText(c); } }),
        el('button', { class: 'btn alt', text: 'Импорт сохранения', onclick: () => { sh.close(); this.openSave(); } })),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Начать сначала', onclick: () => { sh.close(); this.openReset(); } })),
      devBox,
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Мяу!', onclick: () => Sound.meow() }),
        el('button', { class: 'btn', text: 'Готово', onclick: () => sh.close() })));
    on.addEventListener('change', () => this.sndIcon());
    return sh;
  },
  // ---------- Друзья и сохранение (этап 7) ----------
  /** Скопировать текст: буфер обмена, а если не вышло — выделить в поле, чтобы скопировать вручную. */
  copyText(text, ta){
    const fallback = () => { if (ta){ ta.focus(); ta.select(); try { if (document.execCommand('copy')) return this.toast('Скопировано!'); } catch {} }
      this.toast('Выдели текст в поле и скопируй вручную'); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(() => { Sound.play('chime'); this.toast('Скопировано!'); }, fallback);
    else fallback(); },
  shareText(text, title){ if (navigator.share) navigator.share({ title, text }).catch(() => {}); else this.toast('Скопируй код и отправь другу в мессенджер'); },
  /** Резервный код: экспорт, импорт с резервной копией текущего, восстановление из копий. */
  openSave(){
    const out = el('textarea', { readonly: 'readonly', placeholder: 'Здесь появится код' }), inp = el('textarea', { placeholder: 'Вставь сюда код сохранения (начинается с MURSAVE1.)' });
    const last = S.lastExport ? `Последний код: ${new Date(S.lastExport).toLocaleString('ru-RU')}.` : 'Код ещё ни разу не делали.';
    const make = () => { out.value = Save.exportCode(); S.lastExport = Date.now(); Save.schedule(); return out.value; };
    const backups = el('div');
    Save.readBackups().forEach((b, i) => backups.append(el('div', { class: 'lvrow' }, el('span', { text: `Копия ${i + 1}: ${new Date(b.at).toLocaleString('ru-RU')}${b.reason ? ' · ' + sanitizeText(b.reason, 40) : ''}` }),
      el('button', { class: 'btn small alt', text: 'Вернуть', onclick: () => {
        if (!confirm('Вернуть эту копию? Текущий прогресс сам сохранится в резервную копию.')) return;
        try { Save.restoreBackup(b); location.reload(); } catch (e) { this.toast(e instanceof CodeError ? e.message : 'Копия не читается'); } } }))));
    const sh = this.sheet(el('div', { class: 'title', text: 'Резервный код' }),
      el('p', { text: 'Код хранит весь прогресс: котов, монеты, Котопедию, декор. Сохрани его в заметках или отправь себе в мессенджер — с ним можно перенести игру на новый телефон или в другой браузер.' }),
      el('p', { class: 'muted', text: last + ' На iPhone браузер иногда стирает данные сайтов, поэтому код — главная защита.' }),
      el('div', { class: 'row' }, el('button', { class: 'btn', text: 'Сделать код', onclick: () => { make(); Sound.play('chime'); } }),
        el('button', { class: 'btn alt', text: 'Копировать', onclick: () => this.copyText(out.value || make(), out) }),
        el('button', { class: 'btn alt', text: 'Отправить', onclick: () => this.shareText(out.value || make(), 'Мурград: мой резервный код') })),
      out,
      el('h3', { text: 'Загрузить код' }),
      el('p', { class: 'muted', text: 'Код заменит текущую игру. Перед этим текущий прогресс сам сохранится в резервную копию на этом устройстве.' }),
      inp, el('div', { class: 'row' }, el('button', { class: 'btn', text: 'Загрузить', onclick: () => {
        if (!inp.value.trim()) return this.toast('Сначала вставь код');
        let r; try { const raw = String(inp.value).replace(/\s+/g, ''); if (raw.length > CONFIG.limits.saveCode) throw new CodeError('Код слишком длинный.');
          if (!raw.startsWith('MURSAVE1.')) throw new CodeError(raw.startsWith('MUR1.') ? 'Это код кота, а не сохранения. Его принимают в Коллекции: «Принять кота от друга».' : 'Это не код сохранения Мурграда.');
          r = Save.parseRaw(deobfuscate(raw.slice(9), SAVE_KEY)); if (r.error) throw new CodeError(r.error); }
        catch (e) { Sound.play('soft'); return this.toast(e instanceof CodeError ? e.message : 'Код не подошёл'); }
        const n = Object.keys(r.state.cats).length;
        if (!confirm(`В коде ${n} котов и ${Math.floor(r.state.coins)} монет. Загрузить его вместо текущей игры?`)) return;
        try { Save.importCode(inp.value); location.reload(); } catch (e) { this.toast(e instanceof CodeError ? e.message : 'Код не подошёл'); } } })),
      backups.children.length ? el('h3', { text: 'Резервные копии на этом устройстве' }) : null, backups.children.length ? backups : null,
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Закрыть', onclick: () => sh.close() })));
  },
  /** Поделиться котом: запутанный код (с seed внешности) и PNG-карточка. */
  openShare(cat){
    this.closeSheets();
    const code = CatCode.encode(cat), ta = el('textarea', { readonly: 'readonly' }); ta.value = code; ta.style.minHeight = '70px';
    const pic = el('div', { style: 'text-align:center' });
    const sh = this.sheet(el('div', { class: 'title', text: 'Поделиться: ' + cat.name }),
      el('p', { text: 'Отправь другу этот код. Он вставит его в Коллекции («Принять кота от друга»), и твой кот приедет к нему в гости — точно такой же, с твоей подписью. Скрытые гены друг будет разгадывать сам.' }),
      ta, el('div', { class: 'row' }, el('button', { class: 'btn', text: 'Копировать код', onclick: () => this.copyText(code, ta) }),
        el('button', { class: 'btn alt', text: 'Отправить', onclick: () => this.shareText(`Мой кот ${cat.name} из Мурграда! Вставь код в игре (Коллекция → «Принять кота от друга»):\n${code}`, 'Кот из Мурграда') })),
      el('h3', { text: 'Карточка-картинка' }),
      el('p', { class: 'muted', text: 'Карточка показывает только то, что ты знаешь о коте: внешность, редкость, родословную.' }),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Сделать карточку PNG', onclick: async e => { e.target.disabled = true; await this.makeCard(cat, pic); e.target.disabled = false; } })),
      pic, el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Закрыть', onclick: () => sh.close() })));
  },
  async makeCard(cat, box){
    box.replaceChildren(el('p', { class: 'muted', text: 'Рисую карточку…' }));
    let blob; try { const cv = await Social.card(cat); blob = await new Promise(r => cv.toBlob(r, 'image/png')); } catch {}
    if (!blob) return box.replaceChildren(el('p', { class: 'muted', text: 'Не получилось нарисовать карточку в этом браузере.' }));
    const url = URL.createObjectURL(blob), fname = `murgrad-${cat.name.replace(/[^\p{L}\p{N}_-]+/gu, '_')}.png`, file = new File([blob], fname, { type: 'image/png' });
    const img = el('img', { src: url, alt: cat.name, style: 'width:100%;max-width:340px;border-radius:14px;border:3px solid var(--outline)' });
    const canFile = navigator.canShare && navigator.canShare({ files: [file] });
    box.replaceChildren(img, el('div', { class: 'row' },
      canFile ? el('button', { class: 'btn', text: 'Отправить картинку', onclick: () => navigator.share({ files: [file], title: cat.name }).catch(() => {}) }) : null,
      el('a', { class: 'btn alt', href: url, download: fname, text: 'Скачать PNG' })),
      el('p', { class: 'muted', text: 'На телефоне можно также долго нажать на картинку и сохранить её.' }));
    Sound.play('chime'); },
  /** Принять кота от друга: проверка кода → предпросмотр → гость в питомнике. Текущее сохранение не меняется до нажатия «Принять». */
  openAccept(){
    const ta = el('textarea', { placeholder: 'Вставь сюда код кота (начинается с MUR1.)' }), res = el('div');
    const check = () => { res.replaceChildren(); let r;
      try { r = Social.preview(ta.value); } catch (e) { Sound.play('soft'); return res.append(el('p', { class: 'reveal', text: e instanceof CodeError ? e.message : 'Код не подошёл. Попроси друга скопировать его ещё раз.' })); }
      const p = r.p, tmp = Cats.make({ g: p.g, name: p.name, seed: p.seed, char: p.char, quirk: p.quirk, owner: p.owner }), v = playerView(tmp);
      if (p.fa) tmp.fa = p.fa;
      const art = this.catArt(tmp, 'big'); Juice.appear(art.firstElementChild, 0, 500);
      res.append(art, el('div', { class: 'title', text: p.name }), el('div', { class: 'sub', text: ['хозяин: ' + p.owner, Social.lineText(tmp)].filter(Boolean).join(' · ') }),
        el('div', { style: 'text-align:center' }, el('span', { class: 'rar ' + v.rarity.tier, text: v.rarity.name })),
        p.joke ? el('p', { class: 'muted', style: 'text-align:center', text: '«' + p.joke + '»' }) : null,
        r.dup ? el('p', { class: 'reveal', text: `${p.name} уже гостит у тебя!` })
          : el('div', { class: 'row' }, el('button', { class: 'btn', text: 'Принять в гости', onclick: () => {
            let cat; try { cat = Social.acceptCat(ta.value); } catch (e) { return this.toast(e instanceof CodeError ? e.message : 'Код не подошёл'); }
            sh.close(); Sound.catMeow(cat); FX.hearts(innerWidth / 2, innerHeight / 2, 8);
            this.toast(`${cat.name} приехал в гости! Его можно скрестить со своими котами — котята запомнят, от чьего он кота.`); this.refresh(); this.openCat(cat.id, { quiet: true }); } }))); };
    const sh = this.sheet(el('div', { class: 'title', text: 'Кот от друга' }),
      el('p', { text: 'Друг может поделиться котом в его карточке («Поделиться»). Вставь присланный код — кот приедет в гости точно таким же. Его скрытые гены тебе предстоит разгадать самому.' }),
      ta, el('div', { class: 'row' }, el('button', { class: 'btn', text: 'Проверить код', onclick: check }), el('button', { class: 'btn alt', text: 'Отмена', onclick: () => sh.close() })), res);
  },
  /** Реакция кота на касание: прыгает и мяукает, мурлычет с сердечками или упрямо отворачивается. */
  petCat(cat, box){
    const svg = box.querySelector('svg'); if (!svg || box._busy) return; box._busy = true;
    const [x, y] = Juice.center(box), r = Math.random(), done = () => { box._busy = false; };
    Sound.lastAt = performance.now();
    if (r < .42){ Sound.catMeow(cat); Juice.hop(svg, 22).then(done); setTimeout(() => FX.dust(x, y + box.offsetHeight * .42, 5), 470); }
    else if (r < .85){ Sound.catPurr(cat, 1.8, .9); FX.hearts(x, y - box.offsetHeight * .2, 5); Juice.squash(svg, .12, 900).then(done); }
    else { svg.style.transformOrigin = '50% 100%'; Sound.play('soft');
      Juice.tween(900, (_, k) => { svg.style.transform = `scale(${k < .15 ? 1 - k / .15 * 2 : k > .85 ? -1 + (k - .85) / .15 * 2 : -1},1)`; }, Ease.linear)
        .then(() => { svg.style.transform = ''; done(); }); this.toast(`${cat.name} делает вид, что не заметил.`); }
  },
  placeholder(id, title, text, stage){
    const s = $('#scr-' + id); s.replaceChildren(el('h2', { text: title }), el('div', { class: 'placeholder' }, el('div', { text }), el('div', { text: TEXTS.stageSoon(stage), style: 'margin-top:8px' })));
  },
  catArt(cat, cls = 'art'){ const v = playerView(cat); return svgBox(cls, drawCat(v.pheno, v.seed, { char: v.char, rarity: v.rarity.tier, acc: cat.acc, groomed: Cats.groomed(cat), myth: cat.myth && MYTHS[cat.myth] ? cat.myth : undefined, hol: cat.hol && Holiday.on() ? cat.hol : undefined })); },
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
  closeSheets(){ document.querySelectorAll('.sheet-bg').forEach(x => x.remove()); },
  /** Выбор кота из списка. */
  pickCat(title, list, cb, any = false){
    if (typeof W3 !== 'undefined') list = list.filter(c => !W3.onTrip(c.id)); // этап 3: коты в экспедиции заняты
    const grid = el('div', { class: 'grid' }); let sh;
    for (const c of list) grid.append(el('button', { class: 'card', onclick: () => { sh.close(); cb(c.id); } }, this.catArt(c), el('div', { class: 'nm', text: c.name }),
      el('div', { class: 'badge', text: (playerView(c).actions.map(a => ACTIONS[a].name).join(', ') || 'без особых черт') + (c.home === 'town' ? ' · из города' : '') })));
    sh = this.sheet(el('div', { class: 'title', text: title }), list.length ? grid : el('p', { class: 'muted', text: any ? 'Котов пока нет.' : 'Нет взрослых котов. Котята подрастут через 30–60 минут.' }),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Отмена', onclick: () => sh.close() })));
  },

  // ---------- Дом: комната-питомник, заказы, коллекция ----------
  deco: { edit:false, hand:null },
  coll: { q:'', place:'house', rar:'common', traits:[], gene:'', tag:'', sort:'new' },
  renderHome(){
    const s = $('#scr-home'), kids = [], c = this.coach('home'); if (c) kids.push(c);
    Orders.checkBreed(Orders.own(), 300); // у игрока уже есть подходящий кот — заказ закрывается сам
    const done = S.flags.tutorial >= TUTORIAL.done;
    const came = Social.arriveCustom();
    if (came.length) setTimeout(() => { Sound.catMeow(came[0]); this.toast(came.map(c => c.name + (c.owner ? ' (хозяин: ' + c.owner + ')' : '')).join(', ') + (came.length > 1 ? ' приехали' : ' приехал') + ' в питомник!'); }, 400);
    if (Social.needBackupReminder()){ const later = () => { S.lastBackupReminder = Date.now(); Save.schedule(); this.renderHome(); };
      kids.push(el('div', { class: 'order' }, el('div', { class: 'who', text: 'Сова Петровна · совет' }),
        el('div', { class: 'txt', text: S.lastExport ? 'Давненько ты не делал резервный код. Обнови его — так котики точно не потеряются, даже если сменишь телефон.' : 'Сделай резервный код сохранения и положи его в заметки. Если браузер вдруг всё забудет, коты вернутся по этому коду.' }),
        el('button', { class: 'btn small', text: 'Сделать код', onclick: () => { later(); this.openSave(); } }), el('button', { class: 'btn small alt', text: 'Позже', onclick: later }))); }
    if (done) kids.push(...this.roomBlock(), ...this.throneBlock());
    if (S.wait.length) kids.push(this.waitBlock());
    const act = Orders.visible();
    if (act.length){ kids.push(el('h2', { text: 'Заказы' })); act.forEach(o => kids.push(this.orderCard(o))); }
    if (done) kids.push(this.weeklyCard());
    kids.push(...this.collectionBlock());
    if (done && S.strays.list.length) kids.push(el('p', { class: 'muted' }, el('span', { text: `В городе бродячие коты: ${S.strays.list.length}. ` }),
      el('button', { class: 'btn small alt', text: 'Посмотреть', onclick: () => this.show('town') })));
    s.replaceChildren(...kids);
  },
  /** Уютные комнаты (дополнение 1): листаются стрелками или свайпом. Декор по клеткам пола, коты спят, играют и прячутся.
      Пенсионеры сидят в кресле у окна (или на чердаке) и мест не занимают. В режиме «Обустроить» предметы ставятся и переносятся. */
  room: 'living',
  roomBg(r, phase, items){ if (typeof RoomArt !== 'undefined') return RoomArt.bg(r, phase, items); // волна 1: новые комнаты (js/ui/rooms-art.js); ниже — прежний рисунок
    const R = ROOMS[r], O = THEME.outline, sky = { morning:'#FFE3B8', day:'#BFE3F5', sunset:'#F7A979', night:'#2F2A55' }[phase];
    const night = phase === 'night', st = (w = 3) => `stroke="${O}" stroke-width="${w}" stroke-linejoin="round"`;
    // окно (Art): небо с горизонтом, облачко днём, луна и звёзды ночью, тень от рамы и блики на стекле
    const horizon = { morning:'#FFF1D6', day:'#E6F5FC', sunset:'#FFD3A1', night:'#4A4580' }[phase];
    const win = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="${sky}"/><rect x="${x}" y="${y + h * .55}" width="${w}" height="${h * .45}" rx="8" fill="${horizon}"/>` +
      (night ? `<circle cx="${x + w - 18}" cy="${y + 16}" r="11" fill="url(#aGlowCool)"/><circle cx="${x + w - 18}" cy="${y + 16}" r="7" fill="#FFF1C9"/><circle cx="${x + w - 15}" cy="${y + 14}" r="5.6" fill="${sky}"/><circle cx="${x + 18}" cy="${y + 12}" r="1.6" fill="#fff"/><circle cx="${x + 30}" cy="${y + h * .62}" r="1.2" fill="#fff"/>`
        : `<circle cx="${x + w - 20}" cy="${y + 18}" r="14" fill="url(#aGlowWarm)" opacity=".7"/><circle cx="${x + w - 20}" cy="${y + 18}" r="8" fill="#FFF1C9" opacity=".95"/><path d="M${x + 8} ${y + h * .78} q4 -7 10 -3 q4 -6 10 0 q5 1 4 5 z" fill="#FFFFFF" opacity=".85"/>`) +
      `<rect x="${x}" y="${y}" width="${w}" height="7" fill="url(#aAO)"/><path d="M${x + 6} ${y + h * .45} L${x + w * .3} ${y + 5} M${x + 12} ${y + h * .5} L${x + w * .36} ${y + 9} M${x + w * .56} ${y + h - 6} L${x + w * .8} ${y + h * .55}" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="${night ? .18 : .4}"/>` +
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="none" ${st(4)}/><path d="M${x + w / 2} ${y} V${y + h} M${x} ${y + h / 2} H${x + w}" stroke="${O}" stroke-width="3"/>`;
    let wall = `<rect width="360" height="112" fill="${R.wall}"/><path d="M30 0 V104 M90 0 V104 M150 0 V104 M210 0 V104 M270 0 V104 M330 0 V104" stroke="${R.stripe}" stroke-width="12"/>`;
    if (r === 'living') wall += win(140, 16, 80, 62) + `<rect x="134" y="76" width="92" height="7" rx="3" fill="#C98A4B" ${st()}/>
<rect x="40" y="24" width="48" height="38" rx="4" fill="#FFF8E6" ${st()}/><path d="M50 43 q10 -10 22 0 q-12 10 -22 0 z M72 43 l8 -6 v12 z" fill="#F08A4B" ${st(2)}/>
<rect x="264" y="52" width="72" height="7" rx="3" fill="#C98A4B" ${st()}/><path d="M282 52 l3 -14 h12 l3 14 z" fill="#E86A86" ${st(2.5)}/><path d="M291 38 c-6 -8 -2 -14 0 -16 c2 2 6 8 0 16" fill="#3FA885" ${st(2)}/><rect x="310" y="36" width="8" height="16" rx="2" fill="#8FC9E8" ${st(2.5)}/><rect x="319" y="40" width="8" height="12" rx="2" fill="#F5C04A" ${st(2.5)}/>`;
    if (r === 'bedroom') wall += win(40, 18, 70, 58) + `<path d="M34 14 Q48 50 40 80 L30 80 Z M116 14 Q102 50 110 80 L120 80 Z" fill="#E86A86" ${st(2.5)}/>
<rect x="200" y="20" width="44" height="34" rx="4" fill="#2F2A55" ${st()}/><circle cx="228" cy="34" r="8" fill="#FFF1C9"/><circle cx="232" cy="31" r="7" fill="#2F2A55"/><circle cx="212" cy="28" r="1.5" fill="#fff"/><circle cx="216" cy="44" r="1.3" fill="#fff"/>
<path d="M270 10 q20 14 40 0 q20 14 40 0" fill="none" stroke="#F5C04A" stroke-width="3"/>${[280, 300, 320, 340].map(x => `<circle cx="${x}" cy="16" r="4" fill="#FFF1C9" ${st(1.5)}/>`).join('')}`;
    if (r === 'kitchen') wall += `<path d="M0 60 H360 M0 82 H360 ${Array.from({ length: 13 }, (_, i) => `M${i * 30} 60 V104`).join(' ')}" stroke="#E9D2A8" stroke-width="2"/>` + win(150, 10, 64, 46) +
      `<rect x="30" y="34" width="90" height="7" rx="3" fill="#C98A4B" ${st()}/><path d="M42 34 v-12 h18 v12 M72 34 q0 -16 12 -16 q12 0 12 16" fill="#3FA885" ${st(2.5)}/><circle cx="108" cy="26" r="8" fill="#F08A4B" ${st(2.5)}/>
<rect x="250" y="20" width="80" height="84" rx="6" fill="#FFFFFF" ${st()}/><path d="M250 50 H330" ${st(2.5)}/><rect x="316" y="30" width="5" height="12" rx="2" fill="#8C82A3"/><rect x="316" y="60" width="5" height="16" rx="2" fill="#8C82A3"/><path d="M262 34 h12" stroke="#E86A86" stroke-width="5" stroke-linecap="round"/>`;
    if (r === 'attic') wall = `<rect width="360" height="112" fill="${R.wall}"/><path d="M0 0 L120 0 L0 60 Z M360 0 L240 0 L360 60 Z" fill="#B98F62" ${st()}/><path d="M60 0 L0 30 M300 0 L360 30" stroke="#8A5A2E" stroke-width="3"/>` +
      `<circle cx="180" cy="46" r="30" fill="${sky}" ${st(4)}/><path d="M180 16 V76 M150 46 H210" stroke="${O}" stroke-width="3"/>` + (night ? `<circle cx="192" cy="36" r="6" fill="#FFF1C9"/>` : '') +
      `<path d="M240 96 q10 -30 30 -20 q-4 18 -30 20 z" fill="#E8E3F0" opacity=".7"/><path d="M90 30 q6 6 0 12 q-6 6 0 12" stroke="#fff" stroke-width="1.5" fill="none" opacity=".8"/>`;
    if (r === 'playroom') wall += `<path d="M0 12 Q90 40 180 12 Q270 40 360 12" fill="none" stroke="${O}" stroke-width="2"/>${[30, 70, 110, 150, 210, 250, 290, 330].map((x, i) => `<path d="M${x - 9} ${20 + Math.abs(Math.sin(i)) * 4} h18 l-9 16 z" fill="${['#E86A86', '#F5C04A', '#3FA885', '#5B4BC4'][i % 4]}" ${st(2)}/>`).join('')}` +
      win(140, 44, 80, 50) + `<circle cx="50" cy="74" r="14" fill="#F5C04A" ${st(2.5)}/><path d="M42 70 q8 8 16 0" stroke="${O}" stroke-width="2.5" fill="none"/><circle cx="45" cy="66" r="2" fill="${O}"/><circle cx="55" cy="66" r="2" fill="${O}"/>
<path d="M290 92 l12 -40 l12 40 z" fill="#5B4BC4" ${st(2.5)}/><circle cx="302" cy="50" r="4" fill="#F5C04A" ${st(2)}/>`;
    if (r === 'garden') wall = `<rect width="360" height="112" fill="${sky}"/><path d="${Array.from({ length: 7 }, (_, i) => `M${i * 60} 0 V104`).join(' ')} M0 52 H360" stroke="#FFFFFF" stroke-width="6" opacity=".9"/><path d="${Array.from({ length: 7 }, (_, i) => `M${i * 60} 0 V104`).join(' ')} M0 52 H360" stroke="${O}" stroke-width="2"/>` +
      [[30, 80], [110, 70], [260, 76], [330, 72]].map(([x, y]) => `<path d="M${x} 104 C${x - 18} ${y} ${x - 10} ${y - 30} ${x} ${y - 36} C${x + 10} ${y - 30} ${x + 18} ${y} ${x} 104" fill="#3FA885" ${st(2.5)}/><circle cx="${x + 4}" cy="${y - 14}" r="4" fill="#E86A86" ${st(1.5)}/>`).join('');
    // ---- Art: свет и глубина комнаты ----
    const P = Art.PHASE[phase] || Art.PHASE.day, PR = mulberry32(fnvStr(r) >>> 0);
    // доски пола: каждая чуть своего тона, швы со светлой кромкой
    let planks = '';
    for (let row = 0; row < 6; row++){ const y0 = 113 + row * 26; let x0 = -PR() * 60;
      while (x0 < 360){ const len = 70 + PR() * 90, t = PR(); if (t < .35) planks += `<rect x="${x0.toFixed(1)}" y="${y0}" width="${len.toFixed(1)}" height="26" fill="${Art.dark(R.floor, .07)}"/>`;
        else if (t > .8) planks += `<rect x="${x0.toFixed(1)}" y="${y0}" width="${len.toFixed(1)}" height="26" fill="${Art.light(R.floor, .14)}"/>`;
        planks += `<path d="M${(x0 + len).toFixed(1)} ${y0 + 1} V${y0 + 25}" stroke="${R.line}" stroke-width="2"/>`; x0 += len; } }
    const seams = `<path d="M0 139 H360 M0 165 H360 M0 191 H360 M0 217 H360 M0 243 H360" stroke="${R.line}" stroke-width="2.5"/><path d="M0 141 H360 M0 167 H360 M0 193 H360 M0 219 H360 M0 245 H360" stroke="#fff" stroke-width="1.2" opacity=".35"/>`;
    // свет из окна: луч на стене и пятно на полу (днём тёплое, ночью лунное)
    const WIN = ROOM_WIN[r];
    let sun = '';
    if (WIN){ const [wx, wy, ww, wh] = WIN, b = wy + wh, sh = 46, fy = 200, k = night ? .55 : 1;
      sun = `<path d="M${wx} ${b} H${wx + ww} L${wx + ww + sh + 40} ${fy} H${wx + sh} Z" fill="url(#aBeam)" opacity="${(P.sunO * .55 * k).toFixed(2)}"/>` +
        `<path d="M${wx + sh * .6} ${fy - 50} H${wx + ww + sh} L${wx + ww + sh + 36} ${fy + 12} H${wx + sh + 14} Z" fill="${P.sun}" opacity="${(P.sunO * .5).toFixed(2)}"/>` +
        (night ? '' : `<path d="M${wx + sh + 30} ${fy - 26} v28 M${wx + ww / 2 + sh + 10} ${fy - 34} v34" stroke="${R.line}" stroke-width="5" opacity=".25"/>`); }
    return wall + `<rect width="360" height="104" fill="url(#aWall)"/>` +
      `<rect y="104" width="360" height="9" fill="#C98A4B" ${st()}/><path d="M2 106.5 H358" stroke="#fff" stroke-width="1.6" opacity=".4"/>` +
      `<rect y="113" width="360" height="157" fill="${R.floor}"/>${planks}${seams}<rect y="113" width="360" height="157" fill="url(#aFloor)"/><rect y="113" width="360" height="14" fill="url(#aAO)"/>${sun}`;
  },
  roomBlock(){
    const D = this.deco, C = CONFIG.room, open = Places.openRooms(); if (!ROOMS[this.room]) this.room = 'living';
    const r = this.room, isOpen = open.includes(r), phase = Town.phase();
    const cats = Cats.atHome().filter(c => !c.myth && (c.home === 'guest' ? r === 'living' : Places.roomOf(c) === r));
    const lay = D.edit || !isOpen ? [] : Decor.layout(cats, Math.floor(Date.now() / (C.shuffleMinutes * 60000)), r);
    const XY = c => [(c % C.cols) * 60, 112 + Math.floor(c / C.cols) * 52];
    // волна 1: фон комнаты — отдельный статичный слой (рисуется один раз), котам и декору — свой слой поверх: движение котов не перерисовывает узоры стен и пола
    let svg = `<svg class="rm rmbg" viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">` + this.roomBg(r, phase, isOpen ? Decor.inRoom(r) : []) + `</svg><svg class="rm rmfg" viewBox="0 0 360 270" xmlns="http://www.w3.org/2000/svg">`;
    // дополнение 3: «Гирлянда на окно» — если стоит в этой комнате, висит над окном (вечером и ночью светится)
    const wallBulbs = [];
    if (isOpen && ROOM_WIN[r] && S.decor.placed.some(p => (p.r || 'living') === r && p.i === 'nygarland')){ const [wx, wy, ww] = r === 'garden' ? [90, 6, 180] : ROOM_WIN[r], x1 = wx - 8, x2 = wx + ww + 8, y0 = Math.max(4, wy - 4);
      const segs = Math.max(2, Math.round(ww / 45)); let gs = '';
      for (let k = 0; k < segs; k++){ const a = x1 + (x2 - x1) * k / segs, b = x1 + (x2 - x1) * (k + 1) / segs, m = (a + b) / 2;
        gs += `<path d="M${a.toFixed(1)} ${y0} Q${m.toFixed(1)} ${y0 + 16} ${b.toFixed(1)} ${y0}" fill="none" stroke="${THEME.outline}" stroke-width="1.5"/>`;
        for (let j = 1; j < 5; j++){ const t = j / 5, x = (1 - t) * (1 - t) * a + 2 * (1 - t) * t * m + t * t * b, y = 2 * (1 - t) * t * (y0 + 16) + (1 - 2 * (1 - t) * t) * y0 + 2.5, c = ['#E86A86', '#F5C04A', '#3FA885', '#8FC9E8'][(j + k) % 4];
          gs += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="2.4" ry="3" fill="${c}" stroke="${THEME.outline}" stroke-width="1"/>`; wallBulbs.push([x, y]); } }
      svg += gs; }
    // пенсионеры: кресло у окна в Гостиной (или на Чердаке, если он открыт)
    const retHere = (open.includes('attic') ? 'attic' : 'living') === r ? Cats.list().filter(c => c.home === 'retired') : [];
    if (retHere.length && isOpen){ svg += `<g transform="translate(${r === 'attic' ? 22 : 236} 34)"><rect x="0" y="34" width="92" height="40" rx="12" fill="#5B4BC4" stroke="${THEME.outline}" stroke-width="3"/><rect x="8" y="6" width="76" height="44" rx="14" fill="#7B6BE0" stroke="${THEME.outline}" stroke-width="3"/><rect x="-4" y="30" width="18" height="40" rx="8" fill="#5B4BC4" stroke="${THEME.outline}" stroke-width="3"/><rect x="78" y="30" width="18" height="40" rx="8" fill="#5B4BC4" stroke="${THEME.outline}" stroke-width="3"/></g>`;
      retHere.slice(0, 3).forEach((c, i) => { svg += catSprite(c, (r === 'attic' ? 52 : 266) + i * 22, 72, 40, 'sleep', i % 2 === 1); }); }
    // волна 1: свободная расстановка. Порядок: стена → ковры → всё на полу по глубине (что ниже — то ближе; кот на предмете — между его задней и передней частью)
    const items = isOpen ? Decor.inRoom(r) : [], kk = p => S.decor.placed.indexOf(p);
    const toys = new Set(lay.filter(x => x.pose === 'bat' && x.e && Decor.fit(x.e.i).w <= 32).map(x => x.e)); // волна 1: игрушка шевелится, когда с ней играют
    const grp = (p, part, extra = '') => DECOR_ART[p.i][part] ? `<g class="dk${D.edit ? ' ed' : ''}${D.sel === p ? ' on' : ''}${toys.has(p) && !D.edit ? ' toy' : ''}" data-k="${kk(p)}"${!D.edit && part === 'front' ? ' pointer-events="none"' : ''}${extra}><g transform="${Decor.tf(p)}">${DECOR_ART[p.i][part]}</g></g>` : '';
    const mark = p => { if (!D.edit || D.sel !== p) return ''; const b = Decor.box(p.i, p.x, p.y);
      return `<rect class="dmark" x="${b.x0 - 3}" y="${(Decor.kind(p.i) === 'wall' ? b.y0 : p.y - 60) - 3}" width="${b.x1 - b.x0 + 6}" height="${(Decor.kind(p.i) === 'wall' ? b.y1 - b.y0 : 66) + 6}" rx="8"/>`; };
    const shadow = p => { const sh = DECOR_SHADOW[p.i] ?? 26; if (!sh || Decor.kind(p.i) !== 'floor') return ''; const [cx, rx] = Array.isArray(sh) ? sh : [30, sh], dx = cx - Decor.cx(p.i);
      return Art.contact(p.x + (p.f ? -dx : dx), p.y, rx, rx * .32); };
    for (const p of items) if (Decor.kind(p.i) === 'wall') svg += mark(p) + grp(p, 'back') + grp(p, 'front');
    for (const p of items) if (Decor.kind(p.i) === 'rug') svg += mark(p) + grp(p, 'back') + grp(p, 'front');
    const draw = [];
    for (const p of items) if (Decor.kind(p.i) === 'floor'){ draw.push([p.y, mark(p) + shadow(p) + grp(p, 'back')]); draw.push([p.y + .02, grp(p, 'front')]); }
    for (const x of lay){ const w = 58 * x.sc * (Cats.isGrown(x.cat) ? 1 : .78);
      draw.push([x.z ?? (x.e ? x.e.y + .01 : x.y), catSprite(x.cat, x.x, x.y, w, CAT_POSE_CLS[x.pose] ?? (x.use === 'sleep' ? 'sleep' : x.use === 'play' ? 'play' : ''), x.flip ?? !!(x.cat.seed & 1))]); }
    draw.sort((a, b) => a[0] - b[0]); svg += draw.map(d => d[1]).join('');
    // волна 1: эффекты собранных наборов (лёгкие, только CSS transform/opacity)
    const sets = isOpen ? Decor.setsIn(r) : []; for (const x of sets) if (x.full) svg += Decor.setFx(x.set.fx);
    // Art: время суток в комнате, тёплые лампы и мягкая виньетка по краям
    if (isOpen){ svg += Art.tint(360, 270, phase);
      if (phase === 'night' || phase === 'sunset') for (const p of items) if (p.i === 'lamp'){
        svg += Art.glow(p.x, p.y - 42, phase === 'night' ? 80 : 50, 'Warm', phase === 'night' ? .75 : .4) + Art.glow(p.x, p.y + 4, 46, 'Warm', .35); }
      // дополнение 3: свечи, ёлочка и гирлянда тоже светятся вечером; волна 1: и всё, у чего есть glow
      if (phase === 'night' || phase === 'sunset'){ const k = phase === 'night' ? 1 : .55;
        for (const p of items) if (p.i === 'candles' || p.i === 'nytree'){
          svg += p.i === 'candles' ? Art.glow(p.x, p.y - 26, 44, 'Warm', .8 * k) : Art.glow(p.x, p.y - 34, 40, 'Warm', .55 * k) + Art.glow(p.x, p.y - 62, 14, 'Warm', .9 * k); }
        for (const p of items){ const G = DECOR[p.i].glow; if (G) svg += Art.glow(p.x + (p.f ? -G[0] : G[0]), p.y + G[1], G[2], 'Warm', G[3] * k); }
        svg += wallBulbs.map(([x, y], i) => Art.glow(x, y, 10, 'Warm', (i % 3 ? .7 : 1) * k, 'rtw rtw' + (i % 3))).join(''); }
      svg += `<rect width="360" height="270" fill="url(#aVignette)" opacity=".55" pointer-events="none"/>`; }
    if (!isOpen) svg += `<rect width="360" height="270" fill="#2B1F35" opacity=".45"/><text x="180" y="150" text-anchor="middle" font-size="40">🔒</text>`;
    svg += '</svg>';
    const room = el('div', { class: 'room' + (D.edit && isOpen ? ' edit' : '') }); room.innerHTML = svg;
    if (D.edit && isOpen) this.decoDrag(room, r);
    // нажатие на кота (вне режима расстановки): реакция, мяуканье, мурчание. Обработчик вешается всегда, режим проверяется в момент нажатия
    room.addEventListener('click', e => { if (D.edit) return;
      const sp = e.target.closest('.sprite'); if (sp){ const cat = Cats.get(sp.dataset.id); if (cat) this.petSprite(sp, cat); } });
    if (isOpen) this.catWalk(room, r); // волна 1: плавный переход котов на новые места
    // свайп между комнатами
    let sx = null; room.addEventListener('pointerdown', e => { sx = e.clientX; });
    room.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50 && !D.edit) this.flipRoom(dx < 0 ? 1 : -1); });
    const idx = ROOM_IDS.indexOf(r), nav = el('div', { class: 'roomnav' },
      el('button', { class: 'btn small alt', text: '‹', onclick: () => this.flipRoom(-1) }),
      el('div', { class: 'rn' }, el('b', { text: ROOMS[r].name }), el('span', { class: 'muted', text: isOpen ? ` · жильцов ${Places.roomUsed(r)}, мест ${Places.roomBeds(r)}` : ' · закрыта' })),
      el('button', { class: 'btn small alt', text: '›', onclick: () => this.flipRoom(1) }));
    const dots = el('div', { class: 'rdots' }); ROOM_IDS.forEach((id, i) => dots.append(el('i', { class: (i === idx ? 'on' : '') + (open.includes(id) ? '' : ' lock') })));
    const out = [el('h2', { text: 'Питомник' }), nav, room, dots];
    if (sets.length){ const bar = el('div', { class: 'setbar' }); // волна 1: прогресс наборов в этой комнате
      for (const x of sets) bar.append(el('span', { class: 'chip' + (x.full ? ' full' : ''), title: x.set.desc, text: x.full ? `✓ «${x.set.name}» собран · +${Math.round(BALANCE.spend.decorSets.bonus * 100)}% монет за заказы` : `«${x.set.name}» ${x.have}/${x.total}` }));
      out.push(bar); }
    if (!isOpen){ const R = ROOMS[r], need = Math.max(0, R.orders - Rooms.doneOrders());
      out.push(el('div', { class: 'box' }, el('h3', { text: `${R.name}: ещё закрыта` }), el('p', { text: R.desc }),
        el('p', { class: 'muted', text: `Спальных мест: ${R.beds}. Цена: ${R.price} монет${R.orders ? `, нужно выполнить заказов: ${R.orders}${need ? ` (осталось ${need})` : ' ✓'}` : ''}.` }),
        el('button', { class: 'btn' + (need || S.coins < R.price ? ' off' : ''), text: `Открыть за ${R.price}`, onclick: () => { const x = Rooms.open(r);
          if (x.error){ Sound.play('soft'); return this.toast(x.error); } Sound.play('fanfare'); FX.burst(innerWidth / 2, innerHeight / 3, 20); this.toast(`Комната «${R.name}» открыта! +${R.beds} спальных мест.`); this.renderHome(); } })));
      return out; }
    const owned = Object.keys(DECOR).filter(id => S.decor.owned[id]);
    if (D.edit){
      if (D.sel && !S.decor.placed.includes(D.sel)) D.sel = null;
      const tray = el('div', { class: 'tray' });
      for (const id of owned){ const n = Decor.stock(id); if (n > 0) tray.append(el('button', { class: 'chip', text: `${DECOR[id].name} ×${n}`,
        onclick: () => { const e = Decor.put(id, r); if (!e){ Sound.play('soft'); return this.toast('Свободного места не нашлось — убери что-нибудь в кладовку.'); }
          D.sel = e; Sound.play('pop'); this.renderHome(); } })); }
      if (D.sel){ const p = D.sel, kind = Decor.kind(p.i);
        out.push(el('div', { class: 'dsel' }, el('b', { text: DECOR[p.i].name }), el('span', { class: 'muted', text: kind === 'wall' ? ' · на стене' : kind === 'rug' ? ' · коврик' : ' · на полу' }),
          el('button', { class: 'btn small alt', text: '↔ Отразить', onclick: () => { Decor.flip(p); Sound.play('tap'); this.renderHome(); } }),
          el('button', { class: 'btn small alt', text: 'Убрать в кладовку', onclick: () => { Decor.stash(p); D.sel = null; Sound.play('blip'); this.renderHome(); } }))); }
      out.push(el('p', { class: 'muted', text: D.sel ? 'Подержи предмет и перетащи на новое место. Настенные вещи — только на стене, остальное — на полу.' : 'Нажми на предмет, чтобы выбрать его; подержи и перетащи, чтобы переставить. Вещи из кладовки появляются в свободном месте.' }));
      if (tray.childElementCount) out.push(el('div', { class: 'muted', text: 'Кладовка:' }), tray);
    } else {
      const hidden = Math.max(0, cats.length - lay.length);
      out.push(el('p', { class: 'muted', text: !cats.length ? 'В этой комнате пока никто не живёт.'
        : `Нажми на кота, чтобы погладить. Всего спальных мест: ${Places.used()} из ${Places.total()} занято.${hidden ? ` Ещё ${hidden} котов прячутся под мебелью.` : ''}${owned.length ? '' : ' Купи лежанку — это ещё одно спальное место.'}` }));
      const tips = Cats.list().filter(c => c.home === 'retired');
      if (tips.length){ const h = Math.floor(Date.now() / 36e5), who = tips[h % tips.length];
        const b = el('div', { class: 'coach' }); b.append(this.catArt(who, 'pa'), el('div', { text: `${who.name} (на пенсии) советует: «${RETIRED_TIPS[(h + who.seed) % RETIRED_TIPS.length]}»` })); out.push(b); }
      else if (S.flags.tutorial >= TUTORIAL.done){ const h = Math.floor(Date.now() / 36e5); if (h % 3 === 0){ const b = el('div', { class: 'coach' }); b.innerHTML = OWL_SVG; b.append(el('div', { text: OWL_TIPS[h % OWL_TIPS.length] })); out.push(b); } }
    }
    out.push(el('div', { class: 'row', style: 'margin-top:0' },
      el('button', { class: 'btn small' + (D.edit ? '' : ' alt'), text: D.edit ? 'Готово' : 'Обустроить', onclick: () => { D.edit = !D.edit; D.hand = null; D.sel = null; this.renderHome(); } }),
      el('button', { class: 'btn small alt', text: 'Магазин декора', onclick: () => this.openShop() })));
    return out;
  },
  flipRoom(d){ const i = ROOM_IDS.indexOf(this.room); this.room = ROOM_IDS[(i + d + ROOM_IDS.length) % ROOM_IDS.length]; this.deco.hand = null; Sound.play('whoosh'); this.renderHome(); },
  /** «У порога»: подарки за заказы и призы казино, которым пока не хватило места. */
  waitBlock(){
    const grid = el('div', { class: 'grid' }), WHY = { gift:'подарок за заказ', casino:'ждёт в гардеробе казино', stray:'бродяга' };
    for (const c of S.wait){ const v = playerView(c);
      grid.append(el('div', { class: 'card' }, this.catArt(c), el('div', { class: 'nm', text: c.name }), el('div', { class: 'rar ' + v.rarity.tier, text: v.rarity.name }),
        el('div', { class: 'badge', text: WHY[c.wait] || 'ждёт' }),
        el('button', { class: 'btn small', text: 'Впустить', onclick: () => { const r = Wait.letIn(c.id); if (r && r.error){ Sound.play('soft'); return this.toast(r.error); }
          if (r){ Sound.catMeow(r); this.toast(`${r.name} теперь живёт в питомнике!`); this.renderHome(); } } }))); }
    return el('div', { class: 'box waitbox' }, el('h3', { text: `Ждут у порога: ${S.wait.length}` }),
      el('p', { class: 'muted', text: `Им пока негде спать. Свободных мест: ${Places.free()} из ${Places.total()}. Они подождут сколько угодно.` }), grid); },
  /** Волна 1: «Обустроить» — выбор касанием, перенос после короткого удержания (мышью — сразу при движении), привязка к сетке.
      Во время переноса двигается только CSS transform группы; комната перерисовывается один раз — когда предмет отпустили. */
  decoDrag(room, r){ const D = this.deco, svg = room.querySelector('svg.rmfg') || room.querySelector('svg'); let st = null;
    const pt = e => { const m = svg.getScreenCTM(); if (!m) return null; const p = svg.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; return p.matrixTransform(m.inverse()); };
    const groups = k => [...svg.querySelectorAll(`.dk[data-k="${k}"]`)];
    const begin = () => { st.drag = true; room.classList.add('dragging'); groups(st.k).forEach(g => g.classList.add('mv')); try { svg.setPointerCapture(st.id); } catch {} Sound.play('tap'); };
    svg.addEventListener('pointerdown', e => { const g = e.target.closest('.dk');
      if (!g){ st = { none: true, x0: e.clientX, y0: e.clientY }; return; }
      const p = S.decor.placed[+g.dataset.k], q = p && pt(e); if (!q) return;
      st = { k: +g.dataset.k, p, q0: q, x0: e.clientX, y0: e.clientY, drag: false, moved: false, id: e.pointerId, mouse: e.pointerType === 'mouse' };
      if (!st.mouse){ const s = st; s.t = setTimeout(() => { if (st === s && !s.drag && !s.moved) begin(); }, 260); } });
    svg.addEventListener('pointermove', e => { if (!st || st.none) return;
      if (!st.drag){ if (Math.hypot(e.clientX - st.x0, e.clientY - st.y0) > 6){ if (st.mouse) begin(); else { st.moved = true; clearTimeout(st.t); } } if (!st.drag) return; }
      const q = pt(e); if (!q) return; const nx = Decor.snap(st.p.x + q.x - st.q0.x), ny = Decor.snap(st.p.y + q.y - st.q0.y), ok = Decor.canAt(st.p.i, nx, ny, r, st.p);
      st.nx = nx; st.ny = ny; st.ok = ok;
      for (const g of groups(st.k)){ g.style.transform = `translate(${nx - st.p.x}px, ${ny - st.p.y}px)`; g.classList.toggle('bad', !ok); } });
    const end = (e, cancel) => { if (!st) return; const s = st; st = null; clearTimeout(s.t); room.classList.remove('dragging');
      if (s.none){ if (!cancel && D.sel && Math.hypot(e.clientX - s.x0, e.clientY - s.y0) < 6){ D.sel = null; this.renderHome(); } return; }
      if (s.drag){ if (!cancel && s.nx != null && (s.nx !== s.p.x || s.ny !== s.p.y)){
          if (s.ok && Decor.move(s.p, s.nx, s.ny)) Sound.play('pop');
          else { Sound.play('soft'); this.toast(Decor.kind(s.p.i) === 'wall' ? 'Эту вещь можно повесить только на стену, на свободное место.' : 'Сюда не встанет: место занято или это стена.'); } }
        D.sel = s.p; this.renderHome(); return; }
      if (!cancel && !s.moved){ D.sel = s.p; Sound.play('blip'); this.renderHome(); } };
    svg.addEventListener('pointerup', e => end(e, false)); svg.addEventListener('pointercancel', e => end(e, true));
    svg.addEventListener('touchmove', e => { if (st && st.drag) e.preventDefault(); }, { passive: false }); // пока тащим — страница не прокручивается
    svg.addEventListener('contextmenu', e => e.preventDefault()); },
  roomCell(c){
    const D = this.deco, r = this.room, p = Decor.at(c, r);
    if (D.hand){ if (p){ Sound.play('soft'); return this.toast(`Тут уже стоит ${DECOR[p.i].name.toLowerCase()}.`); }
      if (Decor.place(D.hand, c, r)){ Sound.play('pop'); if (!Decor.stock(D.hand)) D.hand = null; } }
    else if (p){ Decor.take(c, r); D.hand = p.i; Sound.play('blip'); }
    this.renderHome();
  },
  /** Волна 1: коты не телепортируются — если кот сменил место, он плавно идёт со старого на новое (только CSS transform, один раз на смену места). */
  catPos: {},
  catWalk(room, r){ const old = this.catPos, now = {}, moves = [], calm = matchMedia('(prefers-reduced-motion: reduce)').matches, slot = () => Math.floor(Date.now() / (CONFIG.room.shuffleMinutes * 60000));
    this.roomSlot = slot();
    // раз в несколько минут коты сами меняют места: перерисовываем только комнату (не весь экран), когда вкладка видна и не идёт расстановка
    if (!this.roomTimer) this.roomTimer = setInterval(() => { if (this.current !== 'home' || this.deco.edit || document.hidden || slot() === this.roomSlot) return;
      const prev = document.querySelector('#scr-home .room'), fresh = prev && this.roomBlock().find(n => n && n.classList && n.classList.contains('room')); if (fresh) prev.replaceWith(fresh); }, 10000);
    for (const sp of room.querySelectorAll('.sprite[data-id]')){ const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(sp.getAttribute('transform') || ''); if (!m) continue;
      const id = sp.dataset.id, x = +m[1], y = +m[2], o = old[id]; now[id] = { r, x, y };
      if (!calm && o && o.r === r && Math.hypot(o.x - x, o.y - y) > 4){ sp.style.transform = `translate(${o.x}px, ${o.y}px)`; moves.push([sp, x, y, Math.hypot(o.x - x, o.y - y)]); } }
    for (const id in old) if (old[id].r !== r && !now[id]) now[id] = old[id]; // коты из других комнат — помним, где были
    this.catPos = now; if (!moves.length) return;
    requestAnimationFrame(() => requestAnimationFrame(() => { for (const [sp, x, y, d] of moves){ const s = Math.min(2.6, .9 + d / 140);
      sp.classList.add('walk'); sp.style.transition = `transform ${s.toFixed(2)}s ease-in-out`; sp.style.transform = `translate(${x}px, ${y}px)`;
      setTimeout(() => sp.classList.remove('walk'), s * 1000); } })); },
  shopTab: 'all',
  openShop(){
    const grid = el('div', { class: 'shop' }), USE = { sleep:'спальное место +1', play:'тут играют', hide:'тут прячутся', beauty:'для уюта' }; let sh;
    const tabs = el('div', { class: 'chips' }), T = this.shopTab;
    [['all', 'Всё'], ['sets', 'Наборы'], ['sleep', 'Спальные'], ['play', 'Игровые'], ['hide', 'Прятки'], ['beauty', 'Красота'], ['wall', 'На стену']].forEach(([id, t]) =>
      tabs.append(el('button', { class: 'chip' + (T === id ? ' on' : ''), text: t, onclick: () => { this.shopTab = id; sh.close(); this.openShop(); } })));
    // дополнение 3: новогодний декор продаётся только в праздники и стоит первым
    let order = Object.entries(DECOR).filter(([, d]) => !d.ny || Holiday.shop()).sort((a, b) => (b[1].ny ? 1 : 0) - (a[1].ny ? 1 : 0));
    // волна 1: вкладка «Наборы» — предметы по наборам, над каждым набором — прогресс
    const setOf = id => Object.keys(DECOR_SETS).find(k => DECOR_SETS[k].items.includes(id)), full = Decor.fullSets();
    if (T === 'sets') order = Object.keys(DECOR_SETS).flatMap(k => DECOR_SETS[k].items.map(i => [i, DECOR[i]]));
    for (const [id, d] of order){ if (T === 'wall' ? Decor.kind(id) !== 'wall' : T !== 'all' && T !== 'sets' && d.use !== T) continue;
      const sk = setOf(id); if (T === 'sets' && DECOR_SETS[sk].items[0] === id){ const s = DECOR_SETS[sk];
        grid.append(el('div', { class: 'it', style: 'grid-column:1/-1;border-color:' + s.color }, el('div', { class: 'nm', text: `Набор «${s.name}»` }),
          el('div', { class: 'd', text: `Куплено ${Decor.setOwned(sk)} из ${s.items.length}. ` + (full[sk] ? `Собран в комнате «${ROOMS[full[sk]].name}» ✓` : 'Поставь все предметы в одну комнату: ' + s.desc.toLowerCase().replace(/\.$/, '') + ', а монет за заказы станет на 1% больше.') }))); }
      const art = el('div'); art.innerHTML = `<svg viewBox="-4 -20 68 72" xmlns="http://www.w3.org/2000/svg">${DECOR_ART[id].back}${DECOR_ART[id].front}</svg>`;
      grid.append(el('div', { class: 'it' }, art, el('div', { class: 'nm', text: d.name }), el('div', { class: 'd', text: d.desc }),
        sk ? el('div', { class: 'set', style: 'color:' + DECOR_SETS[sk].color, text: `Набор «${DECOR_SETS[sk].name}» · ${Decor.setOwned(sk)}/${DECOR_SETS[sk].items.length}` }) : '',
        el('div', { class: 'muted', style: 'font-size:12px', text: `${d.ny ? '🎄 новогоднее · ' : ''}${USE[d.use]}${Decor.kind(id) === 'wall' ? ' · на стену' : ''}${d.room ? ' · для комнаты «' + ROOMS[d.room].name + '»' : ''} · есть: ${S.decor.owned[id] || 0}` }),
        el('button', { class: 'btn small', style: 'margin-top:4px', text: `Купить · ${d.price}`, onclick: () => {
          const r = Decor.buy(id); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
          Sound.play('chime'); sh.close(); if (!Rooms.isOpen(this.room)) this.room = 'living';
          const e = Decor.put(id, this.room); this.deco.edit = true; this.deco.hand = null; this.deco.sel = e; this.show('home');
          this.toast(e ? `«${d.name}» уже в комнате. Подержи и перетащи, куда нравится.` : `«${d.name}» в кладовке: в комнате пока нет места.`); } }))); }
    sh = this.sheet(el('div', { class: 'title', text: 'Магазин декора' }), el('div', { class: 'sub', text: 'Спальные вещи дают котятам место. Коты спят, играют и прячутся в том, что ты поставишь.' }), tabs, grid,
      el('div', { class: 'row' }, el('button', { class: 'btn', text: 'Закрыть', onclick: () => sh.close() })));
  },
  /** Реакция кота-спрайта (комната, город) на касание. */
  petSprite(node, cat){
    if (node._busy) return; node._busy = true;
    const hop = node.querySelector('.hop'), r = node.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * .3, done = () => { node._busy = false; };
    Sound.lastAt = performance.now();
    if (node.classList.contains('sleep')){ Sound.catPurr(cat, 2.4, .6); FX.hearts(x, y, 3); this.toast(`${cat.name} спит и мурчит во сне.`); return setTimeout(done, 1200); }
    // видимые причуды (дополнение 1): реакция зависит от причуды кота
    const Q = cat.quirk, F = QUIRK_FX;
    if (Math.random() < .55 && [F.dog, F.chin, F.socks, F.fish, F.thinks, F.water, F.laces].includes(Q)){
      if (Q === F.dog){ Sound.play('bark'); node.classList.add('q-wag'); this.toast(`${cat.name} виляет хвостом и тявкает: «Тяв!» Кажется, считает себя собакой.`); }
      else if (Q === F.chin){ Sound.catPurr(cat, 2.6, 1); FX.hearts(x, y, 8); this.toast(`${cat.name} подставляет подбородок и мурчит громче мотора.`); }
      else if (Q === F.socks){ Sound.play('pop'); this.toast(`${cat.name} гордо показывает носок. Чей он — тайна.`); }
      else if (Q === F.fish){ Sound.catMeow(cat); this.toast(`${cat.name} обнюхивает твои пальцы: вдруг там рыбка?`); }
      else if (Q === F.thinks){ Sound.play('soft'); this.toast(`${cat.name} громко думает: «Хм-м… а что, если еда сама придёт?»`); }
      else if (Q === F.water){ Sound.play('splash'); this.toast(`${cat.name} проверяет, не мокрые ли у тебя руки. Нет? Тогда можно гладить.`); }
      else { Sound.play('tap'); Juice.hop(hop, 18); this.toast(`${cat.name} охотится на твой шнурок!`); }
      return setTimeout(() => { node.classList.remove('q-wag'); done(); }, 1200); }
    const q = Math.random();
    if (q < .5){ Sound.catMeow(cat); Juice.hop(hop, 12).then(done); }
    else if (q < .86){ Sound.catPurr(cat, 1.6, .8); FX.hearts(x, y, 5); setTimeout(done, 1000); }
    else { Sound.play('soft'); this.toast(`${cat.name} делает вид, что не заметил.`); setTimeout(done, 800); }
  },
  /** Коллекция: поиск, фильтры по месту, редкости, чертам, внешности (только видимые признаки) и тегам, сортировка. */
  collectionBlock(){
    const F = this.coll, TIERS = [...RARITY.tiers.map(t => t.id), 'mythic'], all = Cats.list();
    const inPlace = c => F.place === 'all' || (F.place === 'town' ? c.home === 'town' : c.home === 'house' || c.home === 'guest');
    const tierOf = c => TIERS.indexOf(Dynasty.tierOf(c) || rarityOf(Cats.pheno(c)).tier), minT = Math.max(0, TIERS.indexOf(F.rar));
    const nHouse = all.filter(c => c.home === 'house').length, out = [el('h2', { text: 'Коллекция' }),
      el('div', { class: 'row', style: 'justify-content:flex-start;margin:-4px 0 6px' },
        el('button', { class: 'btn small', text: 'Летопись династии', onclick: () => this.openAlbum() }),
        el('button', { class: 'btn small alt', text: 'Поделиться котом', onclick: () => this.pickCat('Каким котом поделиться?', all.filter(c => c.home !== 'retired'), id => this.openShare(Cats.get(id)), true) }),
        el('button', { class: 'btn small', text: 'Принять кота от друга', onclick: () => this.openAccept() }))];
    if (nHouse > Places.total() && S.flags.tutorial >= TUTORIAL.done) out.push(el('div', { class: 'limit', text: `Дома тесновато: ${nHouse} котов, а спальных мест ${Places.total()}. Все остаются — просто котятам пока негде спать. Купи лежанку, открой комнату или пересели кого-нибудь в Мурград (кнопка в карточке кота).` }));
    const re = () => this.renderHome(), chip = (on, text, fn, cls = '') => el('button', { class: 'chip' + (on ? ' on' : '') + cls, text, onclick: () => { fn(); Sound.play('tap'); re(); } });
    const r1 = el('div', { class: 'coll' });
    [['house', 'Дома'], ['town', 'В городе'], ['all', 'Все']].forEach(([id, t]) => r1.append(chip(F.place === id, `${t} · ${all.filter(c => id === 'all' || (id === 'town' ? c.home === 'town' : c.home === 'house' || c.home === 'guest')).length}`, () => F.place = id)));
    const base = all.filter(inPlace), r2 = el('div', { class: 'coll' });
    // дополнение 2: кнопки фильтров окрашены в цвета своих уровней (как бейджи редкости), контраст текста ≥ 4.5:1
    RARITY_FILTERS.forEach(([id, t], i) =>
      r2.append(chip(minT === i, i ? `${t} · ${base.filter(c => tierOf(c) >= i).length}` : t, () => F.rar = id, i ? ' t-' + id : '')));
    const r3 = el('div', { class: 'coll' });
    TRAIT_GENES.forEach(gid => r3.append(chip(F.traits.includes(gid), GENES[gid].name, () => F.traits = F.traits.includes(gid) ? F.traits.filter(x => x !== gid) : [...F.traits, gid])));
    Object.entries(CAT_TAGS).forEach(([id, t]) => r3.append(chip(F.tag === id, t, () => F.tag = F.tag === id ? '' : id)));
    const grid = el('div', { class: 'grid' }), empty = el('p', { class: 'muted', style: 'text-align:center', text: 'Таких котов пока нет. Всё впереди!' });
    const draw = () => {
      const q = F.q.trim().toLowerCase(), [gg, gp] = F.gene ? F.gene.split(':') : [];
      let list = base.filter(c => { const ph = Cats.pheno(c);
        return (!q || c.name.toLowerCase().includes(q)) && tierOf(c) >= minT && F.traits.every(g => ph[g] !== 'none')
          && (!gg || ph[gg] === gp) && (!F.tag || c.tags.includes(F.tag)); });
      const by = { new: (a, b) => b.born - a.born, name: (a, b) => a.name.localeCompare(b.name, 'ru'), rar: (a, b) => tierOf(b) - tierOf(a) || b.born - a.born, gen: (a, b) => b.gen - a.gen || b.born - a.born }[F.sort];
      list = list.sort(by);
      grid.replaceChildren(...list.map(cat => { const v = playerView(cat), card = el('button', { class: 'card', onclick: () => this.openCat(cat.id) },
          this.catArt(cat), el('div', { class: 'nm', text: v.name + (typeof Adv !== 'undefined' ? Adv.sign(cat) : '') + (cat.dev ? ' 🛠' : '') }), el('div', { class: 'rar ' + v.rarity.tier, text: v.rarity.name }));
        if (!Cats.isGrown(cat)) card.append(el('span', { class: 'badge grow', text: `растёт · ${Cats.minutesToGrow(cat)} мин` }));
        else if (cat.tags.includes('fav')) card.append(el('span', { class: 'tg', text: '♥' }));
        if (cat.home === 'town') card.append(el('span', { class: 'badge town', text: cat.job ? BUILDINGS[cat.job] : 'в городе' }));
        return card; }));
      empty.classList.toggle('hidden', list.length > 0); };
    const search = el('input', { type: 'search', placeholder: 'Поиск по имени', value: F.q });
    search.addEventListener('input', () => { F.q = sanitizeText(search.value, CONFIG.limits.name); draw(); });
    const sel = (opts, val, fn) => { const s = el('select'); for (const [v, t] of opts){ const o = el('option', { value: v, text: t }); if (v === val) o.selected = true; s.append(o); }
      s.addEventListener('change', () => { fn(s.value); draw(); }); return s; };
    const looks = Object.keys(S.codex.genes).map(k => k.split(':')).filter(([g, p]) => GENES[g] && GENES[g].kind === 'look' && Genetics.phenoIds(g).includes(p))
      .sort((a, b) => GENE_IDS.indexOf(a[0]) - GENE_IDS.indexOf(b[0])).map(([g, p]) => [g + ':' + p, `${GENES[g].name}: ${phenoLabel(g, p).toLowerCase()}`]);
    if (F.gene && !looks.some(x => x[0] === F.gene)) F.gene = '';
    const r4 = el('div', { class: 'coll' }, search, sel([['', 'Любая внешность'], ...looks], F.gene, v => F.gene = v),
      sel([['new', 'Сначала новые'], ['name', 'По имени'], ['rar', 'По редкости'], ['gen', 'По поколению']], F.sort, v => F.sort = v));
    draw();
    out.push(r1, r4, r2, r3, grid, empty);
    return out;
  },
  orderCard(raw){
    const o = Orders.card(raw), gen = o.id.startsWith('gen_');
    const box = el('div', { class: 'order' + (S.flags.tutorial === 2 && o.type === 'puzzle' ? ' glow' : '') },
      el('div', { class: 'who', text: `${o.from} · ${o.building}${gen ? ' · новый заказ' : ''}${o.gift === 'cat' ? ' · 🎁 подарок: котик' : o.gift === 'stray' ? ' · 🎁 приведёт бродягу' : ''}` }), el('div', { class: 'txt', text: Tutorial.fill(o.text) }));
    if (o.type === 'puzzle'){
      const L = LEVELS[o.level], best = S.puzzles[o.level] ? S.puzzles[o.level].stars : 0;
      if (gen){ const fit = Cats.adults().filter(c => Orders.matches(c, o.need));
        box.append(fit.length ? el('button', { class: 'btn small', text: 'Выбрать кота', onclick: () => this.pickCat('Кто пойдёт?', fit, id => this.startPuzzle(o.level, [id], { orderId: o.id })) })
          : el('span', { class: 'badge', text: 'Подходящего взрослого кота пока нет — выведи его!' }), el('span', { class: 'muted', text: `  +${o.reward}` })); }
      else box.append(el('button', { class: 'btn small', text: L.pair ? 'Выбрать двух котов' : 'Выбрать кота', onclick: () => this.choosePuzzleCats(o.level, { orderId: o.id }) }),
        el('span', { class: 'muted', text: (L.pair ? '  вдвоём' : '') + (best ? '  лучший результат: ' + '★'.repeat(best) : '') }));
    } else box.append(el('span', { class: 'badge', text: (o.id.startsWith('cus_') ? 'Особый заказ · ' : 'Цель разведения · ') + 'без срока · +' + (o.reward != null ? o.reward : CONFIG.rewards.breedOrder) }));
    return box;
  },
  /** Странный заказ недели: одно правило переворачивает знакомую механику. Пул идёт по кругу. */
  weeklyCard(){
    const id = Weekly.current(), L = LEVELS[id], done = Weekly.done(), best = S.puzzles[id] ? S.puzzles[id].stars : 0;
    return el('div', { class: 'order weird' }, el('div', { class: 'who', text: `Странный заказ недели · ${BUILDINGS[L.building]}` }),
      el('div', { class: 'txt', text: `«${L.name}». ${L.intro}` }),
      el('button', { class: 'btn small', text: 'Выбрать кота', onclick: () => this.choosePuzzleCats(id, { weekly: true }) }),
      el('span', { class: 'muted', text: done ? `  награда этой недели получена${best ? ' · ' + '★'.repeat(best) : ''}` : `  +${CONFIG.rewardsMore.weird} · сменится через ${Weekly.daysLeft()} дн.` }));
  },
  /** Выбор одного кота или пары (для парных уровней) и запуск головоломки. */
  choosePuzzleCats(levelId, ctx = {}, extra = []){
    const L = LEVELS[levelId], list = [...new Set([...Cats.adults(), ...extra])];
    if (!L.pair) return this.pickCat('Кто пойдёт?', list, id => this.startPuzzle(levelId, [id], ctx));
    if (list.length < 2) return this.toast('Нужны двое взрослых котов.');
    this.pickCat('Первый кот (старт снизу)', list, a => setTimeout(() => this.pickCat('Второй кот (старт у второго входа)', list.filter(c => c.id !== a), b => { const A = Cats.get(a), B = Cats.get(b);
      if (Rel.kind(A, B) === 'rivals'){ Sound.play('soft'); return this.toast(`${A.name} и ${B.name} в ссоре и не хотят работать вместе. Помири их в карточке кота.`); }
      this.startPuzzle(levelId, [a, b], ctx); }), 60));
  },
  renderTown(){
    const s = $('#scr-town'), kids = [el('h2', { text: 'Город' })], done = S.flags.tutorial >= TUTORIAL.done;
    if (Strays.refresh()) this.toast('В город пришли новые бродячие коты!');
    const got = Town.collect(); if (got) setTimeout(() => this.toast(`Коты-работники заработали +${got}`), 350);
    // в праздник вместо дождя идёт снег — и подпись, и звук дождя это учитывают
    const phase = Town.phase(), ny = Holiday.look(), rain = Town.raining() && !ny, nW = Town.workers().length;
    kids.push(el('span', { class: 'chip daychip', text: `${TIME_NAMES[phase]}${ny ? ' · снежок' : rain ? ' · дождик' : ''} · работников: ${nW}${nW ? ` · +${Town.rate()} в час` : ''}` }),
      this.townMap(phase, rain && done),
      (() => { const signs = Social.custom().signs; if (!signs.length) return null;
        const h = Math.floor(Date.now() / 36e5), r = mulberry32(h ^ 0x5161)(); // табличка висит не всегда и меняется раз в час
        return r < CONFIG.social.signChance ? el('div', { class: 'tsign', text: 'Табличка: ' + signs[h % signs.length] }) : null; })(),
      el('p', { class: 'muted', text: `Карту можно двигать пальцем. Нажми на кота, здание, голубей, фонтан или лодку. Закрытые здания открываются за монеты и заказы. Коты-работники копят монеты, даже пока тебя нет (до ${CONFIG.town.maxHours} часов).` }));
    if (done){
      const sg = el('div', { class: 'grid' });
      for (const c of S.strays.list){ const v = playerView(c), card = el('div', { class: 'card' }, this.catArt(c), el('div', { class: 'nm', text: c.name }),
          Strays.isRare(c) ? el('div', { class: 'rar rare', text: 'Редкий гость' }) : null,
          el('div', { class: 'badge', text: v.actions.map(a => ACTIONS[a].name).join(', ') || 'без особых черт' }),
          el('button', { class: 'btn small', text: 'Приютить', onclick: () => { const k = Strays.adopt(c.id); if (!k) return;
            if (k.error){ Sound.play('soft'); return this.toast('Дома нет свободного спального места. Купи лежанку, открой комнату или пересели кого-нибудь в Мурград.'); }
            Sound.catMeow(k); const [x, y] = Juice.center(card); FX.hearts(x, y, 6);
            this.toast(`${k.name} теперь живёт в питомнике!`);
            this.renderTown(); } }));
        card.firstChild.addEventListener('click', () => this.petCat(c, card.firstChild)); sg.append(card); }
      kids.push(el('h2', { id: 'strays', text: 'Бродячие коты' }), el('p', { class: 'muted', text: `Свежая кровь для питомника: у бродяг бывают гены, которых нет у твоих котов. Новая компания придёт через ${Strays.hoursLeft()} ч. С каждой ${CONFIG.strays.rareEvery}-й компанией приходит редкий гость с мутацией.` }),
        el('p', { class: 'muted', text: `Свободных спальных мест дома: ${Places.free()} из ${Places.total()}.` }),
        S.strays.list.length ? sg : el('p', { class: 'muted', text: 'Все бродяги нашли дом. Скоро придут новые.' }));
    }
    if (this.w3Town) kids.push(...this.w3Town()); // этап 3: выставки, экспедиции, тайна старого Мурграда
    const lv = Object.keys(S.puzzles).filter(id => LEVELS[id] && !LEVELS[id].rule);
    if (lv.length){ kids.push(el('h2', { text: 'Здания' }));
      for (const [b, name] of Object.entries(BUILDINGS)){ const mine = lv.filter(id => LEVELS[id].building === b); if (!mine.length) continue;
        const box = el('div', { class: 'box' }, el('h3', { text: name }), el('div', { class: 'muted', text: 'Головоломки можно перепройти ради звёзд.' }));
        for (const id of mine) box.append(el('div', { class: 'lvrow' }, el('span', { text: `${LEVELS[id].name} ${'★'.repeat(S.puzzles[id].stars)}${'☆'.repeat(3 - S.puzzles[id].stars)}` }),
          el('button', { class: 'btn small alt', text: 'Сыграть', onclick: () => this.choosePuzzleCats(id, {}) })));
        kids.push(box); } }
    const live = Cats.list().filter(c => c.home === 'town');
    if (live.length){ const grid = el('div', { class: 'grid' }); live.forEach(c => grid.append(el('button', { class: 'card', onclick: () => this.openCat(c.id) }, this.catArt(c), el('div', { class: 'nm', text: c.name }), el('div', { class: 'badge', text: c.job ? 'работает: ' + BUILDINGS[c.job] : 'гуляет по городу' }))));
      kids.push(el('h2', { text: 'Живут в городе' }), el('p', { class: 'muted', text: 'Их можно звать на свидания в «Разведение» и на заказы, а в карточке кота — позвать домой.' }), grid); }
    s.replaceChildren(...kids.filter(Boolean));
    Ambient.rain(rain && done);
  },
  /** Живая карта (дополнение 1): большая, двигается пальцем (или мышью). Работники у зданий, бродяги в парке, гуляющие коты,
      «!» над зданиями с заказами, время суток и дождь. Голуби, фонтан, фонари, флюгеры, лодки и маяк откликаются на касание. */
  townMap(phase, rain){
    const wrap = el('div', { class: 'townmap' + (Holiday.look() ? ' ny' : '') + (Holiday.look() && !Holiday.on() ? ' wint' : '') + ' s-' + Season.id() }); wrap.dataset.time = phase;
    // слои: основа строится и разбирается один раз (кэш), живой слой и верх — свежие, свет — по фазе
    const L = TOWN_MAP.layers(b => Town.isOpen(b)), stack = el('div', { class: 'tstack' }), tmp = document.createElement('div');
    // волна 2: карта ×2 из листов (запад — старый город, восток — новые районы). Лист = основа + живой слой + свет фазы.
    // Основа каждого листа строится и разбирается один раз (кэш). Лист вне экрана скрыт и не анимируется (IntersectionObserver ниже).
    const sheet = (id, [x, y, w, h], src, live, light) => { if (!src.baseEl){ tmp.innerHTML = src.base; src.baseEl = tmp.firstElementChild; }
      const base = src.baseEl.isConnected ? src.baseEl.cloneNode(true) : src.baseEl; base.querySelectorAll('.go').forEach(n => { n.classList.remove('go'); n._busy = false; });
      const d = el('div', { class: 'tsheet' }); d.dataset.s = id; d.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
      tmp.innerHTML = live + light; d.append(base, ...tmp.children); return d; };
    stack.append(sheet('w', [0, 0, TOWN_MAP.WW, TOWN_MAP.H], L, L.live, TOWN_MAP.light(phase, L.light)));
    if (L.east) for (const h of L.east.sheets) stack.append(sheet(h.id, h.box, h, h.live, TOWN_MAP.light(phase, h.light, h.box)));
    tmp.innerHTML = `<svg class="ttop" viewBox="0 0 ${TOWN_MAP.W} ${TOWN_MAP.H}" width="${TOWN_MAP.W}" height="${TOWN_MAP.H}" xmlns="http://www.w3.org/2000/svg">${L.locks || ''}${L.east ? L.east.top : ''}<g class="cats"></g><g class="bangs"></g></svg>`;
    stack.append(tmp.firstElementChild);
    const scroll = el('div', { class: 'tscroll' }); scroll.append(stack);
    // быстрый переход к районам: список-кнопки над картой (карта плавно едет к району)
    const nav = el('div', { class: 'tnav' }), go = ([x, y]) => scroll.scrollTo({ left: x - scroll.clientWidth / 2, top: y - scroll.clientHeight / 2, behavior: DayClock.reduced() ? 'auto' : 'smooth' });
    for (const d of TOWN_MAP.nav()){ const b = el('button', { class: 'chip', text: d.name, onclick: () => go(d.at) }); b.dataset.d = d.id; nav.append(b); }
    wrap.append(nav, scroll, el('div', { class: 'tvig' }));
    // невидимые листы не рисуются и не анимируются
    if (typeof IntersectionObserver === 'function'){ const io = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('off', !e.isIntersecting)), { root: scroll, rootMargin: '120px' });
      stack.querySelectorAll('.tsheet').forEach(d => io.observe(d));
      if (this._tio) this._tio.disconnect(); this._tio = io; } // старая карта больше не наблюдается — наблюдатели не копятся
    if (rain && !Holiday.look()) wrap.append(el('div', { class: 'rain' }, el('i')));
    if (Holiday.look()) wrap.append(el('div', { class: 'snow' }, el('i'), el('i'), el('i'))); // дополнение 3: лёгкий снегопад вместо дождя
    // волна 2: атмосфера — тени облаков с параллаксом и листопад/пыльца (частицы — только CSS transform/opacity)
    this.townAir(wrap, scroll, rain);
    // коты и «!» — каждый в своей маленькой картинке поверх карты: идущий кот двигается через CSS transform
    // (видеокарта сдвигает готовую картинку, большая карта не перерисовывается)
    const svg = stack.querySelector('.ttop'), night = phase === 'night', byB = {}; let html = '';
    const box = (inner, x, y, cls = '', vb = [-40, -64, 80, 84]) => `<svg class="tspr${cls}" viewBox="${vb.join(' ')}" width="${vb[2]}" height="${vb[3]}" xmlns="http://www.w3.org/2000/svg" style="transform:translate(${(x + vb[0]).toFixed(1)}px,${(y + vb[1]).toFixed(1)}px)">${inner}</svg>`;
    for (const c of Town.workers()) (byB[c.job] = byB[c.job] || []).push(c);
    for (const [b, list] of Object.entries(byB)){ const sp = TOWN_MAP.spots(b); if (!sp.length) continue;
      list.slice(0, sp.length).forEach((c, i) => { html += box(Art.contact(2, 1, 15, 4.4) + catSprite(c, 0, 0, 34, night ? 'sleep' : 'work', i % 2 === 1), sp[i][0], sp[i][1]); }); }
    if (S.flags.tutorial >= TUTORIAL.done) S.strays.list.slice(0, TOWN_MAP.strays.length).forEach((c, i) => { const [x, y] = TOWN_MAP.strays[i]; html += box(Art.contact(2, 1, 15, 4.4) + catSprite(c, 0, 0, 32, night ? 'sleep' : '', i % 2 === 1), x, y); });
    const strollers = Cats.list().filter(c => c.home === 'town' && !c.job), homeAdults = Cats.atHome().filter(c => c.home !== 'guest' && Cats.isGrown(c)).sort(() => Math.random() - .5);
    // гости друзей иногда гуляют по городу с подписью хозяина
    const guests = Cats.list().filter(c => c.home === 'guest' && Cats.isGrown(c) && Math.random() < CONFIG.social.guestWalkChance).sort(() => Math.random() - .5).slice(0, CONFIG.social.guestWalkers);
    [...guests, ...strollers, ...homeAdults].slice(0, Math.max(guests.length, night ? 3 : 9)).forEach(c => { html += box(Art.contact(2, 1, 15, 4.4) + catSprite(c, 0, 0, 34, 'walker'), 0, 0, ' walk'); });
    // волна 2: горожане, у каждого свой маршрут (днём все, ночью двое)
    html += TOWN_EAST.WALK.slice(0, night ? 2 : TOWN_EAST.WALK.length).map((f, i) => box(`<g class="rwalk" data-f="${i}"><g class="flip">${TOWN_EAST.figure(f.kind, 0, 0)}</g></g>`, 0, 0, ' walk')).join('');
    const open = new Set(Orders.visible().map(o => { const b = Orders.card(o).building; return Object.keys(BUILDINGS).find(k => BUILDINGS[k] === b); }));
    // волна 2: «!» и над районами востока, где жители ждут заказ
    const dOpen = new Set(Orders.visible().map(o => Orders.card(o).building).map(n => Object.keys(DISTRICTS).find(k => DISTRICTS[k].name === n)).filter(Boolean));
    const bangAt = b => TOWN_MAP.bang(b) || (TOWN_EAST.bang[b] || null);
    html += [...open, ...dOpen].filter(b => b && bangAt(b)).map(b => { const [x, y] = bangAt(b);
      return box(`<g class="bang" pointer-events="none"><circle cx="0" cy="8" r="10" fill="#F5C04A" stroke="#2B1F35" stroke-width="3"/><path d="M0 3 v6" stroke="#2B1F35" stroke-width="3.5" stroke-linecap="round"/><circle cx="0" cy="13.5" r="2" fill="#2B1F35"/></g>`, x, y, '', [-16, -6, 32, 34]); }).join('');
    const spr = el('div', { class: 'tsprites' }); spr.innerHTML = html; stack.append(spr);
    for (const g of guests){ const node = spr.querySelector(`.walker[data-id="${g.id}"]`); if (!node) continue;
      const t = document.createElementNS('http://www.w3.org/2000/svg', 'text'); t.setAttribute('class', 'owner'); t.setAttribute('y', '12'); t.setAttribute('text-anchor', 'middle');
      t.textContent = g.owner || 'друг'; node.append(t); }
    const keys = Object.keys(TOWN_MAP.nodes), pos = (w, x, y) => { w.box.style.transform = `translate(${(x - 40).toFixed(1)}px,${(y - 64).toFixed(1)}px)`; };
    const W = [...spr.querySelectorAll('.walker, .rwalk')].map(node => { const folk = node.classList.contains('rwalk') ? TOWN_EAST.WALK[+node.dataset.f] : null;
      const at = folk ? folk.route[0] : keys[(Math.random() * keys.length) | 0], [x, y] = TOWN_MAP.nodes[at];
      const w = { node, box: node.ownerSVGElement, flip: node.querySelector('.flip'), dir: 1, at, to: null, x, y, wait: Math.random() * 2500, speed: folk ? 11 + Math.random() * 6 : 16 + Math.random() * 10, folk, route: folk && folk.route, ri: 0, rd: 1 };
      node._w = w; pos(w, x, y); return w; });
    let last = performance.now(), talkT = 4000, sceneT = 45000 + Math.random() * 30000;
    if (W.length) Anim.add(t => { if (!spr.isConnected) return false; const dt = Math.min(100, t - last); last = t;
      if (!wrap.getClientRects().length) return;
      // волна 2: горожане здороваются и болтают, раз в несколько минут — сценка там, куда смотрит игрок
      if ((talkT -= dt) <= 0){ talkT = 7000 + Math.random() * 6000; this.townChatter(W, scroll, stack); }
      if ((sceneT -= dt) <= 0) sceneT = this.townScene(null, wrap) ? 150000 + Math.random() * 90000 : 20000;
      for (const w of W){ if (w.node._busy) continue;
        if (w.wait > 0){ w.wait -= dt; continue; }
        if (!w.to && w.route){ const R = w.route; if (R[0] === R[R.length - 1]) w.ri = (w.ri + 1) % (R.length - 1); else { if (w.ri + w.rd < 0 || w.ri + w.rd >= R.length) w.rd = -w.rd; w.ri += w.rd; } w.to = R[w.ri]; }
        if (!w.to){ const nb = TOWN_MAP.edges[w.at]; w.to = nb[(Math.random() * nb.length) | 0]; }
        const [tx, ty] = TOWN_MAP.nodes[w.to], dx = tx - w.x, dy = ty - w.y, d = Math.hypot(dx, dy), step = w.speed * dt / 1000;
        if (Math.abs(dx) > .5 && (dx < 0 ? -1 : 1) !== w.dir){ w.dir = dx < 0 ? -1 : 1; w.flip.setAttribute('transform', `scale(${w.dir} 1)`); } // только при развороте
        if (d <= step){ w.x = tx; w.y = ty; w.at = w.to; w.to = null; if (Math.random() < .45) w.wait = 1500 + Math.random() * 4000; }
        else { w.x += dx / d * step; w.y += dy / d * step; }
        pos(w, w.x, w.y); } });
    // панорама: палец двигает карту сам (прокрутка), мышью — перетаскиванием
    let drag = null, moved = false;
    scroll.addEventListener('pointerdown', e => { moved = false; if (e.pointerType !== 'mouse') return; drag = { x: e.clientX, y: e.clientY, l: scroll.scrollLeft, t: scroll.scrollTop }; });
    addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 6) moved = true;
      scroll.scrollLeft = drag.l - dx; scroll.scrollTop = drag.t - dy; });
    addEventListener('pointerup', () => { drag = null; });
    requestAnimationFrame(() => { const pos = this.townPos; if (pos){ scroll.scrollLeft = pos[0]; scroll.scrollTop = pos[1]; } else { scroll.scrollLeft = 360 - scroll.clientWidth / 2; scroll.scrollTop = 300 - scroll.clientHeight / 2; } });
    scroll.addEventListener('scroll', () => { this.townPos = [scroll.scrollLeft, scroll.scrollTop]; }, { passive: true });
    wrap.addEventListener('click', e => { if (moved){ moved = false; return; }
      const rw = e.target.closest('.rwalk'); if (rw && rw._w){ const w = rw._w; w.wait = 2800; Sound.play('blip'); this.townBubble(stack, City.say({ b: w.folk.d }), [w.x, w.y - 34]); return; }
      const sc = e.target.closest('.scene'); if (sc) return this.sceneTap(sc);
      const sp = e.target.closest('.sprite'); if (sp){ const cat = Cats.get(sp.dataset.id) || S.strays.list.find(c => c.id === sp.dataset.id); if (cat) this.petSprite(sp, cat); return; }
      const ob = e.target.closest('.tobj'); if (ob) return this.townPoke(ob);
      const b = e.target.closest('.bld'); if (b) this.openBuilding(b.dataset.b); });
    return wrap;
  },
  /** Отклик мелочей на карте: голуби взлетают, фонтан брызжет, фонарь мигает, флюгер крутится, лодка гудит, маяк светит. */
  townPoke(ob){ const o = ob.dataset.o; if (ob._busy) return; ob._busy = true; const done = ms => setTimeout(() => { ob.classList.remove('go'); ob._busy = false; }, ms);
    ob.classList.add('go');
    if (o === 'pigeon'){ Sound.play('whoosh'); this.toast(['Голуби взлетели и обиженно воркуют с крыши.', 'Голубь сделал круг и вернулся: тут крошки.', 'Курлык! Голуби считают эту площадь своей.'][(Math.random() * 3) | 0]); return done(2600); }
    if (o === 'xtree'){ const g = Holiday.claimGift(); Sound.play(g ? 'fanfare' : 'chime');
      this.toast(g ? g.text : ['Ёлка звенит игрушками. Подарок будет завтра!', 'Котик на верхушке? Нет, это звезда. Пока.', 'Огоньки мигают в такт мурчанию.'][(Math.random() * 3) | 0]);
      if (g){ (ob.closest('.townmap') || ob).querySelectorAll('.ngift').forEach(n => n.remove()); if (Dev.on()) this.devBar(); } return done(1200); }
    if (o === 'fountain'){ Sound.play('splash'); this.toast('Плюх! Фонтан брызнул. Коты на всякий случай отошли подальше.'); return done(1400); }
    if (o === 'lamp'){ Sound.play('tick'); ob.classList.toggle('lit'); return done(600); }
    if (o === 'vane'){ Sound.play('whoosh'); this.toast('Флюгер закрутился. Ветер, кажется, дует отовсюду сразу.'); return done(1600); }
    if (o === 'boat'){ Sound.play('horn'); this.toast('Ту-ту! Лодка покачивается на волнах. Капитан Чайкин машет крылом.'); return done(1800); }
    if (o === 'lighthouse'){ Sound.play('chime'); this.toast('Маяк мигнул. Ночью он светит всем котам, которые возвращаются домой.'); return done(1600); }
    // волна 2: новые районы
    if (o === 'res'){ const R = RESIDENTS[+ob.dataset.r]; if (R){ Sound.play('blip'); this.townBubble(ob, City.say(R)); } return done(700); }
    if (o === 'fairshop'){ Sound.play('chime'); done(600); return this.openFair(); }
    if (o === 'carousel'){ Sound.play('chime'); this.toast(['Карусель закрутилась! Лошадки скачут, коты держатся за гривы.', 'Белкина: «Круг — за улыбку!» Улыбка принята.', 'Музыка играет, флажки трепещут. Голова кружится — значит, весело.'][(Math.random() * 3) | 0]); return done(600); }
    if (o === 'tower'){ Sound.play('tick'); done(600); if (this.openTower) return this.openTower(); this.toast(TOWER.text); return; }
    if (o === 'stones'){ Sound.play('soft'); this.toast('Старые камни покрыты мхом. Если прислушаться, кажется, что они мурчат.'); return done(600); }
    if (o === 'scope'){ Sound.play('blip'); this.toast(['В подзорную трубу виден весь Мурград: крыши, флюгеры и фонтан на площади.', 'Отсюда видно маяк и лодки. А ещё кота, который спит на крыше пекарни.'][(Math.random() * 2) | 0]); return done(600); }
    if (o === 'pondfish'){ done(400); return this.openFishing('park'); }
    if (o === 'capefish'){ done(400); return this.openFishing('cape'); }
    if (o === 'laundry'){ Sound.play('whoosh'); this.toast('Бельё полощется на ветру. Тётушка Гусева пересчитывает носки — опять одного не хватает.'); return done(1200); }
    if (o === 'vane2'){ Sound.play('whoosh'); this.toast('Флюгер повернулся. Изобретатель Бобров говорит, что он показывает на пирожки.'); return done(800); }
    if (o === 'gull'){ Sound.play('whoosh'); this.toast(['Чайка возмущённо крикнула и отвернулась.', 'Чайка разглядывает твой бутерброд. Бутерброда нет — она не верит.'][(Math.random() * 2) | 0]); return done(700); }
    if (o === 'boatrent'){ Sound.play('horn'); done(600); if (this.openTrips) return this.openTrips(); this.toast('Лодочный сарай. Лодки чистые, вёсла сухие — коты предпочитают смотреть на воду с берега.'); return; } // этап 3: отсюда уходят экспедиции
    done(800); },
  /** Атмосфера карты (волна 2). Тени облаков плывут и сдвигаются медленнее карты (параллакс), листья осенью, пыльца и лепестки весной и летом.
      Частиц не больше 14 (в «Экономно» 6, при «уменьшить движение» — нет). Слой сверху карты, нажатия пропускает. */
  townAir(wrap, scroll, rain){ const eco = document.body.classList.contains('eco'), still = DayClock.reduced(), m = new Date().getMonth();
    const sky = el('div', { class: 'tsky' }), inner = el('div', { class: 'tsky-in' });
    inner.innerHTML = [[60, 80, 1, 0], [520, 300, .8, -14], [980, 120, 1.2, -30], [1300, 520, .9, -44], [300, 640, .7, -58]].map(([x, y, k, d]) =>
      `<svg class="cl" style="left:${x}px;top:${y}px;animation-delay:${d}s" width="${Math.round(220 * k)}" height="${Math.round(110 * k)}" viewBox="0 0 220 110" xmlns="http://www.w3.org/2000/svg"><g fill="#2B1F35"><ellipse cx="70" cy="62" rx="62" ry="34"/><ellipse cx="128" cy="48" rx="56" ry="38"/><ellipse cx="170" cy="70" rx="44" ry="26"/></g></svg>`).join('');
    sky.append(inner); wrap.append(sky);
    if (!still){ let q = 0; scroll.addEventListener('scroll', () => { if (q) return; q = requestAnimationFrame(() => { q = 0; inner.style.transform = `translate3d(${(-scroll.scrollLeft * .35).toFixed(0)}px,${(-scroll.scrollTop * .35).toFixed(0)}px,0)`; }); }, { passive: true }); }
    const kind = Holiday.look() || m === 11 || m <= 1 ? '' : m >= 8 && m <= 10 ? 'leaf' : rain ? '' : 'pollen', n = still || !kind ? 0 : eco ? 6 : 14;
    if (n){ const fall = el('div', { class: 'tfall ' + kind }); for (let i = 0; i < n; i++){ const p = el('i'); p.style.cssText = `left:${(i * 97 % 100).toFixed(0)}%;animation-delay:-${(i * 1.7 % 12).toFixed(1)}s;animation-duration:${(10 + i * 1.3 % 5).toFixed(1)}s`; p.className = 'p' + (i % 3); fall.append(p); } wrap.append(fall); } },
  /** Облачко с фразой над жителем или котом на карте (текст — через textContent). */
  townBubble(node, text, at = null, ms = 2600){ const stack = node.classList.contains('tstack') ? node : node.closest('.tstack'); if (!stack) return;
    let x, y; if (at) [x, y] = at; else { const bb = node.getBBox ? node.getBBox() : null; if (!bb) return; x = bb.x + bb.width / 2; y = bb.y - 4; }
    const old = [...stack.querySelectorAll('.tbub')]; old.forEach(b => { if (!at && b._at === node) b.remove(); }); if (old.length >= 3) old[0].remove(); // не больше трёх облачков
    const b = el('div', { class: 'tbub', text }); b._at = at ? null : node; b.style.left = x.toFixed(0) + 'px'; b.style.top = y.toFixed(0) + 'px'; stack.append(b);
    // облачко не выходит за край видимой части карты
    const sc = stack.parentElement, half = b.offsetWidth / 2 + 6; if (sc && half > 6){ const lo = sc.scrollLeft + half, hi = sc.scrollLeft + sc.clientWidth - half; if (hi > lo) b.style.left = Math.min(hi, Math.max(lo, x)).toFixed(0) + 'px'; }
    setTimeout(() => b.remove(), ms); return b; },
  /** Горожане в поле зрения здороваются: двое рядом — короткий разговор, рядом кот — «кис-кис», иначе фраза своего района. */
  townChatter(W, scroll, stack){ const L = scroll.scrollLeft, T = scroll.scrollTop, seen = w => w.x > L + 30 && w.x < L + scroll.clientWidth - 30 && w.y > T + 50 && w.y < T + scroll.clientHeight - 10;
    const folk = W.filter(w => w.folk && seen(w) && w.wait <= 0); if (!folk.length) return null;
    for (const a of folk) for (const b of W) if (b !== a && seen(b) && Math.hypot(a.x - b.x, a.y - b.y) < 70){
      if (b.folk){ const [p, q] = CITY_TALK.chat[(Math.random() * CITY_TALK.chat.length) | 0]; a.wait = b.wait = 5600; this.townBubble(stack, p, [a.x, a.y - 34]); setTimeout(() => this.townBubble(stack, q, [b.x, b.y - 34]), 2000); return 'chat'; }
      a.wait = 2800; this.townBubble(stack, CITY_TALK.cat[(Math.random() * CITY_TALK.cat.length) | 0], [a.x, a.y - 34]); return 'cat'; }
    const a = folk[(Math.random() * folk.length) | 0]; a.wait = 2800; this.townBubble(stack, City.say({ b: a.folk.d }), [a.x, a.y - 34]); return 'hi'; },
  /** Сценка (волна 2): появляется там, куда смотрит игрок, живёт 30 секунд. id — для тестов (без него выбирается видимая). */
  townScene(id, wrap = document.querySelector('.townmap')){ const spr = wrap && wrap.querySelector('.tsprites'), scroll = wrap && wrap.querySelector('.tscroll'); if (!spr || spr.querySelector('.scene')) return null;
    if (!id){ const L = scroll.scrollLeft, T = scroll.scrollTop, vis = Object.keys(TOWN_EAST.SCENES).filter(k => { const [x, y] = TOWN_EAST.SCENES[k].at;
        return x > L + 50 && x < L + scroll.clientWidth - 50 && y > T + 70 && y < T + scroll.clientHeight - 20; }); if (!vis.length) return null; id = vis[(Math.random() * vis.length) | 0]; }
    const S0 = TOWN_EAST.SCENES[id]; if (!S0) return null; const [x, y] = S0.at, tmp = document.createElement('div');
    tmp.innerHTML = `<svg class="tspr scene" data-s="${id}" viewBox="-60 -64 120 84" width="120" height="84" xmlns="http://www.w3.org/2000/svg" style="transform:translate(${x - 60}px,${y - 64}px)">${TOWN_EAST.sceneArt(id)}` +
      `<g class="scstar"><circle cx="44" cy="-52" r="8" fill="#F5C04A" stroke="${THEME.outline}" stroke-width="2"/><path d="M44 -57 l1.5 3.5 l3.5 .5 l-2.5 2.5 l.6 3.5 l-3.1 -1.7 l-3.1 1.7 l.6 -3.5 l-2.5 -2.5 l3.5 -.5 z" fill="#FFFFFF"/></g></svg>`;
    const node = tmp.firstElementChild; spr.append(node); node._t = setTimeout(() => node.remove(), 30000); return node; },
  /** Нажатие на сценку: маленькая награда (не больше 5 в сутки) или просто улыбка. */
  sceneTap(node){ if (node._busy) return null; node._busy = true; clearTimeout(node._t); const S0 = TOWN_EAST.SCENES[node.dataset.s] || { text: '' }, r = City.sceneReward();
    const tail = r.coins ? ` +${r.coins} ${r.coins === 1 ? 'монета' : 'монеты'}.` : r.treat ? ' Тебе досталось угощение!' : ' 😊';
    Sound.play(r.smile ? 'soft' : 'coin'); this.toast(S0.text + tail); node.classList.add('bye'); setTimeout(() => node.remove(), 500); return r; },
  /** Ярмарка: сменный товар на сегодня (угощение и два предмета декора со скидкой). Меняется раз в сутки. */
  openFair(){ let sh; const box = el('div', { class: 'shop' });
    const draw = () => { box.replaceChildren(); for (const it of City.fairStock()){ const name = it.kind === 'treat' ? ITEMS.treat.name : DECOR[it.id].name;
        const art = el('div'); if (it.kind === 'decor') art.innerHTML = `<svg viewBox="-4 -20 68 72" xmlns="http://www.w3.org/2000/svg">${DECOR_ART[it.id].back}${DECOR_ART[it.id].front}</svg>`; else { art.textContent = ITEMS.treat.icon; art.style.cssText = 'font-size:44px;text-align:center'; }
        box.append(el('div', { class: 'it' }, art, el('div', { class: 'nm', text: name }),
          el('div', { class: 'd', text: it.kind === 'treat' ? ITEMS.treat.desc : `Обычная цена ${DECOR[it.id].price} — на ярмарке дешевле.` }),
          el('button', { class: 'btn small' + (it.sold ? ' alt' : ''), text: it.sold ? 'Куплено сегодня' : `Купить · ${it.price}`, disabled: it.sold, onclick: () => { const r = City.buyFair(it.k);
            if (r.error){ Sound.play('soft'); return this.toast(r.error); } Sound.play('coin'); this.toast(`Куплено: ${name}.${it.kind === 'decor' ? ' Лежит в кладовке.' : ''}`); draw(); } }))); } };
    draw(); sh = this.sheet(el('div', { class: 'title', text: 'Ярмарка: сменный товар' }), el('div', { class: 'sub', text: 'Торговец Хомяков привозит новое каждый день. Каждую вещь можно купить один раз за день — без спешки, завтра будет другое.' }), box,
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Закрыть', onclick: () => sh.close() }))); return sh; },
  /** Казино «Мурлюкс»: колесо фортуны и котячий слот 3×3. Только игровые монеты. Шансы честно показаны. */
  casinoTab: 'wheel', wheelRot: 0,
  openCasino(){ const C = CONFIG.casino; let sh;
    const body = el('div'), res = el('div', { class: 'casres' }), coins = el('div', { class: 'muted', style: 'text-align:center' });
    const upd = () => { coins.textContent = `Монет: ${S.coins} · бесплатных прокрутов колеса: ${Casino.freeLeft() + Casino.againLeft()} · угощений: ${Items.count('treat')}`; };
    const tabs = el('div', { class: 'tabs' }); const show = t => { this.casinoTab = t; [...tabs.children].forEach(b => b.classList.toggle('alt', b.dataset.t !== t)); res.replaceChildren(); t === 'jack' && this.casinoJack ? this.casinoJack(body, res, upd) : t === 'crash' && this.casinoCrash ? this.casinoCrash(body, res, upd) : t === 'slot' ? slot() : wheel(); };
    [['wheel', 'Колесо'], ['slot', 'Слот'], ['jack', 'Мурджек'], ['crash', 'Кот на шкафу']].filter(([t]) => t === 'wheel' || t === 'slot' || (t === 'jack' ? this.casinoJack : this.casinoCrash)).forEach(([t, n]) => { const b = el('button', { class: 'btn small', text: n, onclick: () => show(t) }); b.dataset.t = t; tabs.append(b); });
    /** Понятный текст приза — никогда не пустой и не «null». */
    const showPrize = (pr, title) => { res.replaceChildren(); const lines = [];
      if (!pr || !(pr.coins || pr.decor || pr.cat || pr.treat || pr.again || pr.guest)){ res.append(el('p', { text: 'В этот раз мимо. Коты сочувственно моргают.' })); return; }
      if (title) res.append(el('h3', { text: title }));
      if (pr.coins) lines.push(`+${pr.coins} монет${pr.decorFull ? ' (весь декор уже есть — монетами взамен)' : ''}`);
      if (pr.decors && pr.decors.length > 1) lines.push('Декор: ' + pr.decors.map(d => `«${DECOR[d].name}»`).join(', ') + ' — уже в кладовке');
      else if (pr.decor) lines.push(`Декор: «${DECOR[pr.decor].name}» — уже в кладовке`);
      if (pr.treat) lines.push(`${ITEMS.treat.icon} Угощение ×${pr.treat}: угости любого кота в его карточке — он засияет «Ухоженным»`);
      if (pr.again) lines.push('Бесплатный прокрут ещё раз! Жми «Ещё раз!»');
      if (pr.guest) lines.push(`Редкий гость ${pr.guest.name} пришёл в город погостить. Загляни к бродягам в «Городе» — его можно приютить, если дома есть место.`);
      lines.forEach(t => res.append(el('p', { style: 'font-weight:800', text: t })));
      if (pr.cat){ const v = playerView(pr.cat); res.append(el('h3', { text: `${pr.cat.name} — ${v.rarity.name.toLowerCase()} кот!` }), this.catArt(pr.cat),
        el('p', { class: 'muted', text: pr.where === 'wait' ? 'Дома нет свободного места — кот ждёт в гардеробе казино (у порога), пока место не появится.' : `${pr.cat.name} уже дома. Его скрытые гены — тайна, как у любого бродяги.` }));
        if (v.rarity.tier === 'legendary' || v.rarity.tier === 'rare') Sound.play(v.rarity.tier); }
      FX.burst(innerWidth / 2, innerHeight / 2.4, pr.cat ? 28 : 14); Sound.play('fanfare'); if (pr.cat) setTimeout(() => Sound.catMeow(pr.cat), 700); };
    const wheel = () => { const W = C.wheel, tot = W.reduce((n, x) => n + x.w, 0), vtot = W.reduce((n, x) => n + (x.vw || x.w), 0); let a = 0, svgs = '', top = '';
      const pt = (deg, r) => [150 + r * Math.sin(deg * Math.PI / 180), 150 - r * Math.cos(deg * Math.PI / 180)];
      // ширина сектора на экране — vw (легенда заметная), а шанс — честный w
      for (const x of W){ const a1 = a + (x.vw || x.w) / vtot * 360, [x0, y0] = pt(a, 130), [x1, y1] = pt(a1, 130), mid = (a + a1) / 2, [tx, ty] = pt(mid, 84), leg = x.kind === 'cat';
        svgs += `<path d="M150 150 L${x0.toFixed(1)} ${y0.toFixed(1)} A130 130 0 ${a1 - a > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${leg ? 'url(#legsec)' : x.c}" stroke="#2B1F35" stroke-width="${leg ? 3.5 : 2.5}"/>`;
        svgs += `<text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" font-size="${leg ? 12 : 10.5}" font-weight="900" fill="#2B1F35" text-anchor="middle" dominant-baseline="middle" transform="rotate(${(mid - 90).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)})">${x.name}</text>`;
        if (leg){ const [cx, cy] = pt(mid, 113); top += `<g transform="translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${mid.toFixed(1)})"><path d="M-10 5 L-11 -6 L-5 -1 L0 -9 L5 -1 L11 -6 L10 5 Z" fill="#FFE27A" stroke="#2B1F35" stroke-width="2" stroke-linejoin="round"/></g>`;
          for (const [d, r] of [[-.32, 60], [.3, 52], [-.12, 40], [.2, 100]]){ const [sx, sy] = pt(mid + (a1 - a) * d, r); top += `<path class="twinkle" d="M${sx.toFixed(1)} ${(sy - 5).toFixed(1)} Q${sx.toFixed(1)} ${sy.toFixed(1)} ${(sx + 5).toFixed(1)} ${sy.toFixed(1)} Q${sx.toFixed(1)} ${sy.toFixed(1)} ${sx.toFixed(1)} ${(sy + 5).toFixed(1)} Q${sx.toFixed(1)} ${sy.toFixed(1)} ${(sx - 5).toFixed(1)} ${sy.toFixed(1)} Q${sx.toFixed(1)} ${sy.toFixed(1)} ${sx.toFixed(1)} ${(sy - 5).toFixed(1)} Z" fill="#fff"/>`; } }
        x._a = [a, a1]; a = a1; }
      const box = el('div', { class: 'wheelbox' }); box.innerHTML = `<svg viewBox="0 0 300 310" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="legsec" cx="50%" cy="50%" r="60%"><stop offset="0" stop-color="#FFF4C7"/><stop offset=".6" stop-color="#F5C04A"/><stop offset="1" stop-color="#F08A4B"/></radialGradient></defs><ellipse cx="150" cy="300" rx="100" ry="8" fill="#2B1F35" opacity=".2"/><circle cx="150" cy="150" r="146" fill="#B8862E" stroke="#2B1F35" stroke-width="4"/><circle cx="150" cy="150" r="141" fill="#2E2340"/><path d="M22 130 A130 130 0 0 1 230 40" fill="none" stroke="#FFE7A0" stroke-width="3" opacity=".7"/>` +
        Array.from({ length: 24 }, (_, i) => { const [bx, by] = pt(i * 15, 137); return `<circle class="bulb" cx="${bx.toFixed(1)}" cy="${by.toFixed(1)}" r="3.5" fill="#F5C04A" style="animation-delay:${(i % 4) * .2}s"/>`; }).join('') +
        `<g class="wheel" style="transform:rotate(${this.wheelRot}deg)">${svgs}${top}</g><circle cx="150" cy="150" r="129" fill="none" stroke="#2B1F35" stroke-width="10" opacity=".12"/><path d="M40 108 A118 118 0 0 1 222 46" fill="none" stroke="#FFFFFF" stroke-width="14" stroke-linecap="round" opacity=".16"/><path d="M262 196 A118 118 0 0 1 120 266" fill="none" stroke="#2B1F35" stroke-width="12" stroke-linecap="round" opacity=".14"/>` +
        `<circle cx="150" cy="150" r="22" fill="#F5C04A" stroke="#2B1F35" stroke-width="3"/><circle cx="150" cy="150" r="15" fill="#FFE27A"/><path d="M140 143 a7 7 0 0 1 12 -5" stroke="#fff" stroke-width="2.4" fill="none" opacity=".8" stroke-linecap="round"/><path d="M150 160 m-5 0 a5 4 0 1 0 10 0 a5 4 0 1 0 -10 0 M143 152 h.01 M147 148 h.01 M153 148 h.01 M157 152 h.01" fill="#E86A86" stroke="#E86A86" stroke-width="3.4" stroke-linecap="round"/>` +
        `<path d="M138 2 h24 l-12 26 z" fill="#E86A86" stroke="#2B1F35" stroke-width="3" stroke-linejoin="round"/><path d="M143 6 h7 l-4 9 z" fill="#fff" opacity=".55"/></svg>`;
      const go = free => { const r = Casino.spinWheel(free); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
        Sound.play('coin'); btns.querySelectorAll('button').forEach(b => b.disabled = true); res.replaceChildren(el('p', { class: 'muted', text: 'Крутится…' }));
        const [a0, a1] = r.sec._a, land = a0 + (a1 - a0) * (.2 + Math.random() * .6), base = Math.ceil(this.wheelRot / 360) * 360;
        this.wheelRot = base + 360 * 5 + (360 - land); const g = box.querySelector('.wheel'); g.style.transition = 'transform 4.2s cubic-bezier(.12,.75,.2,1)'; g.style.transform = `rotate(${this.wheelRot}deg)`;
        let k = 0; const tick = setInterval(() => { Sound.play('tick'); if (++k > 22) clearInterval(tick); }, 150);
        setTimeout(() => { clearInterval(tick); showPrize(r.prize, `${r.sec.name}!`); upd(); this.refresh(); btns.querySelectorAll('button').forEach(b => b.disabled = false); fill(); }, 4300); };
      const btns = el('div', { class: 'row' }); const fill = () => { const list = [];
        if (Casino.againLeft()) list.push(el('button', { class: 'btn', text: `Ещё раз! (${Casino.againLeft()})`, onclick: () => go('again') }));
        if (Casino.freeLeft()) list.push(el('button', { class: 'btn', text: 'Бесплатный прокрут', onclick: () => go(true) }));
        list.push(el('button', { class: 'btn' + (list.length ? ' alt' : ''), text: `Крутить · ${C.wheelPrice}`, onclick: () => go(false) }));
        btns.replaceChildren(...list); }; // только настоящие кнопки — никаких пустых значений (раньше здесь появлялось «null»)
      fill();
      const odds = el('details', { class: 'odds' }, el('summary', { text: 'Шансы колеса (честные)' }),
        ...W.map(x => el('div', { text: `${x.name}: ${(x.w / tot * 100).toFixed(x.w / tot < .1 ? 1 : 0)}%${x.kind === 'cat' ? ' — сектор нарисован шире, но шанс ровно такой' : ''}` })),
        el('div', { class: 'muted', text: 'Декор: если всё уже куплено — монеты взамен. «Ещё раз!» — бесплатный прокрут. Редкий гость приходит в город погостить, а не насовсем.' }));
      body.replaceChildren(box, btns, odds); };
    const sym = k => { const d = el('div', { title: k }); if (typeof CasinoArt !== 'undefined') d.innerHTML = CasinoArt.slot(k); else d.textContent = SLOT_ICONS[k]; return d; }; // этап 2: символы слота нарисованы кодом
    const slot = () => { const icons = Object.keys(C.reel), CELL = 54, box = el('div', { class: 'slotbox s3' }), cols = [0, 1, 2].map(c => el('div', { class: 'reel' }, el('div', { class: 'strip' }, ...[0, 1, 2].map(r => sym(icons[(c + r * 2) % icons.length])))));
      const lines = el('div', { class: 'slotlines' }); box.append(...cols, lines);
      const drawLines = (wins) => { lines.innerHTML = `<svg viewBox="0 0 3 3" preserveAspectRatio="none">` + wins.map(w => { const p = w.l.map(j => [(j % 3) + .5, Math.floor(j / 3) + .5]);
        return `<path d="M${p[0][0]} ${p[0][1]} L${p[2][0]} ${p[2][1]}" stroke="${w.k === 'crown' ? '#F5C04A' : '#E86A86'}" stroke-width=".12" stroke-linecap="round" opacity=".85"/>`; }).join('') + `</svg>`; };
      const go = () => { const r = Casino.spinSlot(); if (r.error){ Sound.play('soft'); return this.toast(r.error); } spinTxt();
        Sound.play('coin'); spin.disabled = true; res.replaceChildren(); drawLines([]);
        cols.forEach((rl, i) => { const st = rl.firstChild, n = 14 + i * 6, list = Array.from({ length: n }, () => icons[(Math.random() * icons.length) | 0]); list.push(r.grid[i], r.grid[3 + i], r.grid[6 + i]);
          st.replaceChildren(...list.map(k => sym(k))); st.style.transition = 'none'; st.style.transform = 'translateY(0)';
          requestAnimationFrame(() => requestAnimationFrame(() => { st.style.transition = `transform ${1.1 + i * .5}s cubic-bezier(.2,.7,.25,1)`; st.style.transform = `translateY(-${n * CELL}px)`; }));
          setTimeout(() => Sound.play('pop'), 1150 + i * 500); });
        setTimeout(() => { spin.disabled = false; upd(); this.refresh(); const wins = Casino.slotLines(r.grid); drawLines(wins);
          spinTxt(); if (r.prize && r.prize.free){ Sound.play('chime'); this.toast(`Три лапки! +${r.prize.free} бесплатных прокрута`); }
          if (r.prize){ const jack = wins.some(w => w.k === 'crown'); showPrize(r.prize, jack ? 'Три короны! Джекпот!' : wins.length > 1 ? `Выигрышных линий: ${wins.length}!` : 'Линия!'); if (jack) FX.burst(innerWidth / 2, innerHeight / 3, 40); }
          else res.replaceChildren(el('p', { text: 'Ничего. Барабаны мурлыкнули и затихли.' })); }, 2250); };
      const spin = el('button', { class: 'btn', text: '', onclick: go }), O = Casino.slotOdds();
      const spinTxt = () => { const f = Casino.slotFreeLeft(); spin.textContent = f ? `Крутить бесплатно (${f})` : `Крутить · ${C.slotPrice}`; }; spinTxt();
      const odds = el('details', { class: 'odds' }, el('summary', { text: 'Выигрыши и шансы' }),
        el('div', { text: `Линии: 3 горизонтали и 2 диагонали. Платит каждая выигрышная линия.` }),
        el('div', { text: `Выигрыш хотя бы на одной линии: ${(O.any * 100).toFixed(0)}% прокрутов` }),
        el('div', { text: `👑👑👑 на любой линии — легендарный кот: ${(O.crown * 100).toFixed(1)}%` }),
        el('div', { text: `🐾🐾🐾 — ${C.line.paw.free} бесплатных прокрута · 🧶🧶🧶 — ${C.line.yarn.coins} монет · 🐟🐟🐟 — ${C.line.fish.coins} монет · 🥣🥣🥣 — декор` }),
        el('div', { text: `В среднем слот возвращает монетами ${(O.coinReturn * 100).toFixed(0)}% ставок (с бесплатными прокрутами) — в плюс он не играет.` }));
      body.replaceChildren(box, el('div', { class: 'row' }, spin), odds); };
    upd();
    sh = this.sheet(el('div', { class: 'title', text: 'Казино «Мурлюкс»' }), el('div', { class: 'casnote', text: 'Игровые монеты, без настоящих денег.' }), coins, tabs, body, res,
      el('p', { class: 'muted', text: 'Коты из казино честные: гены как у бродяг, скрытые аллели надо разгадывать. Если дома нет места — приз ждёт в гардеробе.' }),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Выйти', onclick: () => sh.close() })));
    sh.sh.classList.add('casino'); show(this.casinoTab);
  },
  /** Дополнение 2 (Б1): рыбалка на причале в порту или у пруда в парке. Без энергии и таймеров; сорвалась — просто пробуй снова. */
  openFishing(place = 'port', catId){ const cat = catId && Cats.get(catId);
    if (!cat){ const list = Cats.list().filter(c => (c.home === 'house' || c.home === 'town') && Cats.isGrown(c));
      if (!list.length) return this.toast('Рыбачить можно взрослым котом.');
      return this.pickCat(place === 'cape' ? 'Кто пойдёт рыбачить к маяку?' : place === 'park' ? 'Кто пойдёт рыбачить на пруд?' : 'Кто пойдёт рыбачить?', list.sort((a, b) => Fishing.bonus(b).why.length - Fishing.bonus(a).why.length), id => this.openFishing(place, id)); }
    this.closeSheets(); let sh, st = null, hold = false, last = 0, timer = 0, alive = true; const B = Fishing.bonus(cat);
    const pond = place === 'park', scene = el('div', { class: 'fishscene' + (pond ? ' pond' : '') }), art = this.catArt(cat), msg = el('div', { class: 'fishmsg', text: '' });
    scene.innerHTML = `<svg viewBox="0 0 360 200" preserveAspectRatio="xMidYMid slice"><rect width="360" height="200" fill="${pond ? '#BFE3A8' : '#CFE7F5'}"/>` +
      (pond ? `<ellipse cx="200" cy="150" rx="190" ry="70" fill="#8FC9E8" stroke="#2B1F35" stroke-width="4"/><path d="M40 120 q10 -30 20 0 M320 110 q8 -26 16 0" stroke="#5E9A45" stroke-width="5" fill="none" stroke-linecap="round"/>` +
          // волна 2: кувшинки на пруду
          `<g stroke="#2B1F35" stroke-width="2.5"><path d="M300 168 a12 7 0 1 1 1 -1 l-11 -2 z" fill="#5DAE74"/><path d="M70 172 a10 6 0 1 1 1 -1 l-9 -2 z" fill="#5DAE74"/></g><circle cx="304" cy="163" r="4" fill="#F2A3B5" stroke="#2B1F35" stroke-width="2"/>`
        : place === 'cape' ? `<rect y="110" width="360" height="90" fill="#7DB9E0"/><path d="M300 110 V40 l6 -12 h12 l6 12 V110 z" fill="#FFFFFF" stroke="#2B1F35" stroke-width="4"/><path d="M300 66 H324 M300 90 H324" stroke="#E86A86" stroke-width="9"/><rect x="304" y="18" width="16" height="12" fill="#F5C04A" stroke="#2B1F35" stroke-width="3"/>` +
          `<rect x="0" y="96" width="170" height="16" fill="#B07A48" stroke="#2B1F35" stroke-width="4"/><path d="M20 112 V176 M80 112 V176 M140 112 V176" stroke="#7A5232" stroke-width="8"/>`
        : `<rect y="110" width="360" height="90" fill="#8FC9E8"/><rect x="0" y="96" width="150" height="16" fill="#C98F5A" stroke="#2B1F35" stroke-width="4"/><path d="M20 112 V170 M70 112 V170 M120 112 V170" stroke="#8C5E3A" stroke-width="8"/>`) +
      `<path class="wave" d="M160 140 q15 -8 30 0 t30 0 t30 0 t30 0" fill="none" stroke="#fff" stroke-width="3" opacity=".7"/><path d="M118 70 Q220 10 262 128" fill="none" stroke="#2B1F35" stroke-width="2"/><path d="M118 70 L60 104" stroke="#8C5E3A" stroke-width="5" stroke-linecap="round"/>` +
      `<g class="bob"><circle cx="262" cy="132" r="7" fill="#E86A86" stroke="#2B1F35" stroke-width="3"/><path d="M255 132 h14" stroke="#fff" stroke-width="3"/></g></svg>`;
    art.classList.add('fishcat'); scene.append(art, msg); const spotHint = (FISH_SPOTS[place] || {}).hint || '';
    const bar = el('div', { class: 'fishbar hidden' }), zone = el('div', { class: 'fzone' }), fishI = el('div', { class: 'ficon', text: '🐟' }), meter = el('div', { class: 'fmeter' }, el('i'));
    bar.append(el('div', { class: 'ftrack' }, zone, fishI), meter);
    const res = el('div', { class: 'casres' }), bag = el('div', { class: 'muted', style: 'text-align:center' });
    const updBag = () => { bag.textContent = `В ведёрке: ${Fishing.count()} рыб · коллекция ${Fishing.collected()} из ${FISH_IDS.length}. Продать можно в рыбной лавке или на рынке.`; };
    const btn = el('button', { class: 'btn', text: 'Закинуть удочку', onclick: () => cast() });
    const cast = () => { res.replaceChildren(); btn.disabled = true; msg.textContent = 'Ждём поклёвку…'; scene.classList.add('waiting'); Sound.play('whoosh');
      clearTimeout(timer); timer = setTimeout(bite, Fishing.biteDelay(Math.random, cat) * 1000); };
    const bite = () => { if (!alive) return; const id = Fishing.pick(Math.random, B.leg, place); st = Fishing.start(id, cat); scene.classList.remove('waiting'); scene.classList.add('biting');
      msg.textContent = 'Клюёт! Держи палец на шкале, чтобы зона кота была на рыбе.'; Sound.play('pop'); bar.classList.remove('hidden'); last = performance.now();
      Anim.add(t => { if (!alive || !st) return false; const dt = (t - last) / 1000; last = t; const r = Fishing.step(st, dt, hold);
        zone.style.height = (st.zh * 100) + '%'; zone.style.bottom = (st.z * 100) + '%'; fishI.style.bottom = `calc(${st.f * 100}% - 14px)`; zone.classList.toggle('on', st.in);
        meter.firstChild.style.height = (st.p * 100) + '%'; if (r){ end(r); return false; } }); };
    const end = r => { const id = st.id, F = FISH[id]; st = null; hold = false; bar.classList.add('hidden'); scene.classList.remove('biting'); btn.disabled = false; btn.textContent = 'Закинуть ещё';
      if (r === 'caught'){ const c = Fishing.catch(id, cat); msg.textContent = `${cat.name} поймал рыбу!`;
        const pic = el('div', { class: 'fishpic' }); pic.innerHTML = drawFish(id);
        res.replaceChildren(pic, el('h3', { text: `${F.name}${c.first ? ' — новая!' : ''}` }), el('div', {}, el('span', { class: 'rar ' + F.tier, text: RARITY.tiers.find(t => t.id === F.tier).name })),
          el('p', { class: 'muted', text: `${F.desc} Цена в лавке: ${F.price} мон.` }));
        Sound.play(F.tier === 'legendary' ? 'legendary' : F.tier === 'rare' ? 'rare' : 'chime'); FX.burst(innerWidth / 2, innerHeight / 2.5, F.tier === 'legendary' ? 36 : 12); if (c.first) Sound.play('fanfare'); }
      else { msg.textContent = 'Сорвалась! Ничего страшного — пробуй снова.'; res.replaceChildren(el('p', { text: 'Рыба махнула хвостом и уплыла рассказывать друзьям. Удочка цела, кот спокоен.' })); Sound.play('soft'); }
      updBag(); };
    const down = e => { if (!st) return; hold = true; e.preventDefault(); }, up = () => { hold = false; };
    bar.addEventListener('pointerdown', down); scene.addEventListener('pointerdown', down); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    const key = e => { if (e.code === 'Space'){ if (e.type === 'keydown') down(e); else up(); } }; addEventListener('keydown', key); addEventListener('keyup', key);
    updBag();
    sh = this.sheet(el('div', { class: 'title', text: pond ? 'Рыбалка у пруда' : place === 'cape' ? 'Рыбалка у маяка' : 'Рыбалка на причале' }),
      el('div', { class: 'sub', text: `${cat.name} с удочкой. ${B.why.length ? 'Помогает: ' + B.why.join(', ') + '.' : 'Особых рыбацких талантов нет — но терпения хоть отбавляй.'}${spotHint ? ' ' + spotHint : ''}` }),
      scene, bar, el('div', { class: 'row' }, btn), res, bag,
      el('details', { class: 'odds' }, el('summary', { text: 'Как ловить и кто клюёт' }),
        el('div', { text: 'После поклёвки нажми и держи — зона кота поднимается, отпусти — опускается. Держи рыбу в зоне, пока не заполнится шкала улова.' }),
        el('div', { text: '«Водоплавающий» — зона шире, «Тихий» — клюёт быстрее, «Ловкий» — рыба медленнее. Некоторые породы тоже помогают.' }),
        el('div', { class: 'muted', text: 'Шансы прямо сейчас, здесь (часть рыб клюёт только ночью или в свой сезон):' }),
        ...FISH_IDS.filter(id => Fishing.can(id, place)).map(id => el('div', { text: `${S.fish.seen[id] ? FISH[id].name : '???'}: ${(Fishing.chance(id, place, B.leg) * 100).toFixed(1)}%` }))),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Другой кот', onclick: () => { stop(); this.openFishing(place); } }), el('button', { class: 'btn alt', text: 'Уйти', onclick: () => { stop(); sh.close(); } })));
    const stop = () => { alive = false; clearTimeout(timer); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); removeEventListener('keydown', key); removeEventListener('keyup', key); };
    sh.bg.addEventListener('click', e => { if (e.target === sh.bg) stop(); });
    return sh; },
  /** Дополнение 2 (Б2): «Кошачьи сокровища» — выбор режима. */
  openMatch(){ let sh; const M = S.match, list = el('div');
    MATCH.levels.forEach((L, i) => { const open = Match3.levelOpen(i), done = M.lv[String(i)], g = L.goal;
      const goal = g.score ? `набрать ${g.score} очков` : 'собрать: ' + Object.entries(g.collect).map(([c, n]) => `${MATCH.gems[c].name.toLowerCase()} ×${n}`).join(', ');
      list.append(el('div', { class: 'lvrow' }, el('span', { style: 'flex:1', text: `${i + 1}. ${L.name}${done ? ' ✓' : ''} — ${goal} за ${L.moves} ходов · ${done ? Math.ceil(L.coins / 3) : L.coins} мон.` }),
        el('button', { class: 'btn small' + (open ? '' : ' off'), text: open ? 'Играть' : '🔒', onclick: () => { if (!open) return this.toast('Сначала пройди предыдущий уровень.'); sh.close(); this.openMatchGame('level', i); } }))); });
    sh = this.sheet(el('div', { class: 'title', text: 'Кошачьи сокровища' }),
      el('div', { class: 'sub', text: `Три в ряд в кафе «Сливки». Меняй соседние фишки местами. Лучший счёт: ${M.best || 0}.` }),
      el('div', { class: 'row' }, el('button', { class: 'btn', text: 'Расслабленный режим (без ходов)', onclick: () => { sh.close(); this.openMatchGame('relax', 0); } })),
      el('h3', { text: 'Уровни с целью' }), list,
      el('details', { class: 'odds' }, el('summary', { text: 'Особые фишки' }), el('div', { text: '4 в ряд — «молния»: сносит свой ряд.' }), el('div', { text: '5 в ряд — «клубок-бомба»: поменяй её с любой фишкой — исчезнут все фишки этого цвета.' }),
        el('div', { text: 'Буквой Г или Т — «взрыв» 3×3.' }), el('div', { text: 'Цепочки (каскады) дают всё больше очков. Если ходов нет — поле перемешается само.' })),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Закрыть', onclick: () => sh.close() }))); },
  /** Игра «три в ряд»: свайп или два касания. */
  openMatchGame(mode, level = 0){ this.closeSheets(); let sh, busy = false, sel = -1, hintT = 0, alive = true;
    const st = Match3.create(Math.random, mode, level), L = mode === 'level' ? MATCH.levels[level] : null;
    const board = el('div', { class: 'm3' }), hud = el('div', { class: 'm3hud' }), floatBox = el('div', { class: 'm3float' }), els = new Map();
    board.append(floatBox);
    const curious = Cats.list().some(c => (c.home === 'house' || c.home === 'town') && playerView(c).actions.includes('search'));
    const pos = (e, i) => { e.style.transform = `translate(${(i % 8) * 100}%, ${((i / 8) | 0) * 100}%)`; };
    const render = (cells, fallFrom) => { const seen = new Set();
      cells.forEach((g, i) => { if (!g) return; seen.add(g.id); let e = els.get(g.id);
        if (!e){ e = el('div', { class: 'gem' }); e.dataset.id = g.id; board.append(e); els.set(g.id, e);
          if (fallFrom){ e.style.transition = 'none'; e.style.transform = `translate(${(i % 8) * 100}%, ${(((i / 8) | 0) - 8) * 100}%)`; void e.offsetWidth; e.style.transition = ''; } }
        const key = g.c + ':' + (g.s || '') + (g.dir || ''); if (e.dataset.k !== key){ e.dataset.k = key; e.innerHTML = drawGem(g.c, g.s, g.dir); e.classList.toggle('sp', !!g.s); }
        e.dataset.i = i; pos(e, i); });
      for (const [id, e] of els) if (!seen.has(id)){ e.remove(); els.delete(id); } };
    const goalText = () => { if (!L) return `Очки: ${st.score} · лучший: ${Math.max(S.match.best || 0, st.score)}`;
      const left = Match3.goalLeft(st); return `Ходы: ${st.moves} · очки: ${st.score} · ` + (L.goal.score ? `цель: ${L.goal.score}` : 'осталось: ' + Object.entries(left).map(([c, n]) => `${MATCH.gems[c].name.toLowerCase()} ${n}`).join(', ')); };
    const upd = () => { hud.textContent = goalText(); };
    const wait = ms => new Promise(r => setTimeout(r, ms));
    const floatT = (t, big) => { const f = el('div', { class: 'm3f' + (big ? ' big' : ''), text: t }); floatBox.append(f); setTimeout(() => f.remove(), 900); };
    const hint = () => { clearTimeout(hintT); board.querySelectorAll('.gem.hint').forEach(e => e.classList.remove('hint'));
      hintT = setTimeout(() => { if (!alive || busy) return; const m = Match3.findMove(st); if (m) m.forEach(i => { const g = st.g[i], e = g && els.get(g.id); if (e) e.classList.add('hint'); }); },
        (curious ? MATCH.hintCurious : MATCH.hintSec) * 1000); };
    const move = async (a, b) => { if (busy || st.over) return; busy = true; sel = -1; board.querySelectorAll('.gem.sel').forEach(e => e.classList.remove('sel'));
      const ph = Match3.play(st, a, b);
      if (!ph){ const e1 = els.get(st.g[a].id), e2 = st.g[b] && els.get(st.g[b].id); [e1, e2].forEach(e => e && (e.classList.remove('no'), void e.offsetWidth, e.classList.add('no'))); Sound.play('soft'); busy = false; return; }
      for (const p of ph){ if (!alive) return;
        if (p.type === 'swap'){ render(p.board); Sound.play('whoosh'); await wait(190); }
        else if (p.type === 'clear'){ p.cleared.forEach(id => { const e = els.get(id); if (e) e.classList.add('pop'); });
          Sound.play(p.combo > 2 ? 'chime' : 'pop'); floatT(`+${p.gain}${p.combo > 1 ? ` · каскад ×${p.combo}` : ''}`, p.combo > 2);
          if (p.made && p.made.length) floatT(p.made.map(k => ({ line: 'Молния!', blast: 'Взрыв!', bomb: 'Клубок-бомба!' })[k]).join(' '), true);
          await wait(230); render(p.board, true); await wait(260); }
        else if (p.type === 'shuffle'){ floatT('Ходов нет — перемешиваем!', true); Sound.play('whoosh'); render(p.board); await wait(420); } }
      upd(); busy = false; hint();
      if (st.over) end(); };
    const end = () => { const r = Match3.finish(st); alive = false; clearTimeout(hintT);
      const win = st.over === 'win' || mode === 'relax', txt = mode === 'relax' ? `Счёт: ${st.score}.` : st.over === 'win' ? `Уровень пройден! Счёт: ${st.score}.` : `Ходы закончились. Почти получилось! Попробуй ещё раз — без всяких штрафов.`;
      if (win){ FX.burst(innerWidth / 2, innerHeight / 3, 24); Sound.play('fanfare'); }
      sh.close(); let s2; s2 = this.sheet(el('div', { class: 'title', text: win ? 'Отлично!' : 'Почти!' }), el('p', { style: 'text-align:center', text: txt }),
        r.coins ? el('h3', { style: 'text-align:center', text: `+${r.coins} монет` }) : null, r.decor ? el('p', { style: 'text-align:center', text: `Подарок: «${DECOR[r.decor].name}» — уже в кладовке.` }) : null,
        r.best ? el('p', { style: 'text-align:center;font-weight:900;color:var(--violet)', text: 'Новый рекорд!' }) : null,
        el('div', { class: 'row' }, el('button', { class: 'btn', text: 'Ещё раз', onclick: () => { s2.close(); this.openMatchGame(mode, st.over === 'win' && level + 1 < MATCH.levels.length && mode === 'level' ? level + 1 : level); } }),
          el('button', { class: 'btn alt', text: 'К уровням', onclick: () => { s2.close(); this.openMatch(); } }))); };
    // управление: свайп или два касания
    let start = null;
    board.addEventListener('pointerdown', e => { const g = e.target.closest('.gem'); if (!g || busy) return; start = { i: +g.dataset.i, x: e.clientX, y: e.clientY }; board.setPointerCapture && board.setPointerCapture(e.pointerId); e.preventDefault(); });
    board.addEventListener('pointermove', e => { if (!start) return; const dx = e.clientX - start.x, dy = e.clientY - start.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
      const i = start.i, x = i % 8, y = (i / 8) | 0; let j = -1; if (Math.abs(dx) > Math.abs(dy)) j = dx > 0 && x < 7 ? i + 1 : dx < 0 && x > 0 ? i - 1 : -1; else j = dy > 0 && y < 7 ? i + 8 : dy < 0 && y > 0 ? i - 8 : -1;
      start = null; if (j >= 0) move(i, j); });
    board.addEventListener('pointerup', () => { if (!start) return; const i = start.i; start = null;
      if (sel >= 0 && Match3.adj(sel, i)) return move(sel, i);
      board.querySelectorAll('.gem.sel').forEach(e => e.classList.remove('sel')); if (sel === i){ sel = -1; return; } sel = i; const g = st.g[i], e = g && els.get(g.id); if (e) e.classList.add('sel'); Sound.play('tap'); });
    render(st.g); upd(); hint();
    sh = this.sheet(el('div', { class: 'title', text: L ? `Сокровища: ${L.name}` : 'Сокровища: расслабленный режим' }), hud, board,
      el('p', { class: 'muted', style: 'text-align:center', text: 'Проведи пальцем по фишке или нажми две соседние фишки.' }),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: mode === 'relax' ? 'Закончить и забрать монеты' : 'Сдаться (без штрафа)', onclick: () => { if (busy) return; if (mode === 'level') st.over = 'out'; end(); } })));
    sh.bg.addEventListener('click', e => { if (e.target === sh.bg){ alive = false; clearTimeout(hintT); } });
    this._m3 = st; return sh; },
  /** Рыбная лавка / рынок: продать рыбу или угостить котов. */
  openFishShop(){ let sh; const box = el('div');
    const draw = () => { const ids = FISH_IDS.filter(id => S.fish.bag[id]);
      box.replaceChildren(...(ids.length ? ids.map(id => { const pic = el('div', { class: 'fishpic sm' }); pic.innerHTML = drawFish(id);
        return el('div', { class: 'lvrow' }, pic, el('span', { style: 'flex:1', text: `${FISH[id].name} ×${S.fish.bag[id]} · ${FISH[id].price} мон.` }),
          el('button', { class: 'btn small', text: 'Продать', onclick: () => { Fishing.sell(id, 1); draw(); } }),
          el('button', { class: 'btn small alt', text: 'Угостить', onclick: () => { const list = Cats.list().filter(c => c.home === 'house' || c.home === 'town' || c.home === 'retired');
            this.pickCat('Кого угостить рыбкой?', list, cid => { const c = Cats.get(cid); Fishing.feed(c, id); Sound.catPurr(c, 1.4, .7); this.toast(`${c.name} доволен и сияет! «Ухоженный» на ${CONFIG.treat.hours} часов.`); }); } })); })
        : [el('p', { class: 'muted', text: 'Ведёрко пустое. Рыбачить можно на причале в порту или у пруда в парке.' })])); };
    draw();
    sh = this.sheet(el('div', { class: 'title', text: 'Продать рыбу' }), el('div', { class: 'sub', text: 'Рыбалка — приятный приработок. Рыбой можно и угостить кота: он засияет «Ухоженным».' }), box,
      el('div', { class: 'row' }, el('button', { class: 'btn', text: 'Продать всё', onclick: () => { const r = Fishing.sellAll(); if (r.coins) this.toast(`+${r.coins} монет`); draw(); } }),
        el('button', { class: 'btn alt', text: 'Закрыть', onclick: () => sh.close() }))); },
  /** Здание: интерьер с предметами, хозяином и работниками; рабочие места, заказы, головоломки; закрытое — как открыть. */
  openBuilding(b){
    if (b === 'home') return this.show('home');
    if (Town.isOpen(b)) Guide.visit(b); // путеводитель: первое посещение открывает статью о здании
    if (b === 'casino' && Town.isOpen(b) && this.openCasino) return this.openCasino();
    const name = b === 'houses' ? 'Дома жителей' : BUILDINGS[b], info = BUILDING_INFO[b] || {}, own = OWNERS[b], I = INTERIORS[b]; let sh;
    if (BUILDING_SLOTS[b] && !Town.isOpen(b)){ const L = Town.lockOf(b);
      sh = this.sheet(el('div', { class: 'title', text: name + ' · закрыто' }),
        el('div', { class: 'sub', text: own ? `${own.name} ждёт, когда здание откроется. Тут появятся ${BUILDING_SLOTS[b]} рабочих места для котов.` : '' }),
        el('div', { class: 'box' }, el('p', { text: `Чтобы открыть: ${[L.orders ? `выполнить заказов: ${L.orders}${L.left ? ` (осталось ${L.left})` : ' ✓'}` : '', L.coins ? `${L.coins} монет` : ''].filter(Boolean).join(' и ')}.` }),
          L.coins ? el('button', { class: 'btn' + (L.left || S.coins < L.coins ? ' off' : ''), text: `Открыть за ${L.coins}`, onclick: () => { const r = Town.unlock(b);
            if (r.error){ Sound.play('soft'); return this.toast(r.error); } Sound.play('fanfare'); FX.burst(innerWidth / 2, innerHeight / 3, 22); sh.close();
            this.toast(`${name} открыт! +${BUILDING_SLOTS[b]} рабочих места в городе.`); this.renderTown(); } }) : el('p', { class: 'muted', text: 'Откроется само, когда наберётся нужное число заказов.' })),
        el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Закрыть', onclick: () => sh.close() })));
      return; }
    const workers = Town.workers().filter(c => c.job === b), slots = BUILDING_SLOTS[b] || 0;
    const scene = el('div', { class: 'intrwrap' }); scene.innerHTML = I ? interiorSvg(b, workers) : '';
    scene.addEventListener('click', e => { const sp = e.target.closest('.sprite'); if (sp){ const cat = Cats.get(sp.dataset.id); if (cat) this.petSprite(sp, cat); return; }
      const ob = e.target.closest('.iobj'); if (!ob || ob._busy) return; ob._busy = true; ob.classList.add('go'); setTimeout(() => { ob.classList.remove('go'); ob._busy = false; }, 1300);
      if (ob.dataset.k === 'owner'){ Sound.play('blip'); return this.toast(`${own.name}: «${own.hi[(Math.random() * own.hi.length) | 0]}»`); }
      const o = I.objs.find(x => x.k === ob.dataset.k); if (!o) return;
      if (o.sfx === 'purr') Sound.purr(1.2, .7); else Sound.play(o.sfx);
      if (b === 'post' && o.k === 'bag' && Math.random() < .5) return this.toast('Из сумки выпала открытка: «' + POSTCARDS[(Math.random() * POSTCARDS.length) | 0].replace('{name}', 'Твой кот') + '»');
      this.toast(o.say[(Math.random() * o.say.length) | 0]); });
    const orders = Orders.visible().map(o => Orders.card(o)).filter(o => o.building === name);
    const lv = Object.keys(S.puzzles).filter(id => LEVELS[id] && !LEVELS[id].rule && LEVELS[id].building === b);
    sh = this.sheet(el('div', { class: 'title', text: name }),
      own ? el('div', { class: 'sub', text: `${own.story} Нажимай на предметы — тут много интересного.` }) : null, scene,
      slots ? el('div', { class: 'muted', style: 'margin:6px 0', text: `Рабочих мест: ${workers.length} из ${slots}${workers.length ? ` · +${workers.length * CONFIG.town.coinsPerHour} монет в час` : ''}. ` +
        (workers.length < slots ? 'Переселить кота на работу можно в его карточке или выполнив заказ-головоломку.' : 'Все места заняты.') }) : null,
      I && I.note ? el('div', { class: 'coach' }, el('div', { text: I.note })) : null,
      b === 'port' || b === 'park' ? el('button', { class: 'btn', text: b === 'port' ? '🎣 Рыбалка на причале' : '🎣 Рыбалка у пруда', onclick: () => { sh.close(); this.openFishing(b); } }) : null,
      b === 'cafe' ? el('button', { class: 'btn', text: '💎 Кошачьи сокровища (три в ряд)', onclick: () => { sh.close(); this.openMatch(); } }) : null,
      b === 'fish' || b === 'market' ? el('button', { class: 'btn alt', text: `🐟 Продать рыбу (${Fishing.count()})`, onclick: () => { sh.close(); this.openFishShop(); } }) : null,
      b === 'salon' ? el('button', { class: 'btn', text: 'Устроить уход коту', onclick: () => this.pickCat('Кому устроить уход?', Cats.list().filter(c => (c.home === 'house' || c.home === 'town') && Cats.isGrown(c)), id => { sh.close(); this.openGroom(Cats.get(id)); }) }) : null,
      orders.length ? el('div', { class: 'box' }, el('h3', { text: 'Открытые заказы' }), ...orders.map(o => el('div', { class: 'muted', style: 'margin:4px 0', text: `${o.from}: ${Tutorial.fill(o.text)}` })),
        el('button', { class: 'btn small', text: 'К заказам', onclick: () => { sh.close(); this.show('home'); } })) : null,
      lv.length ? el('div', { class: 'box' }, el('h3', { text: 'Головоломки' }), ...lv.map(id => el('div', { class: 'lvrow' }, el('span', { text: `${LEVELS[id].name} ${'★'.repeat(S.puzzles[id].stars)}${'☆'.repeat(3 - S.puzzles[id].stars)}` }),
        el('button', { class: 'btn small alt', text: 'Сыграть', onclick: () => { sh.close(); this.choosePuzzleCats(id, {}); } })))) : null,
      el('div', { class: 'row' }, el('button', { class: 'btn', text: 'Закрыть', onclick: () => sh.close() })));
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
    const away = d ? `${d} дн. ${h} ч` : h ? `${h} ч ${m} мин` : `${m} мин`, it = (art, text) => el('div', { class: 'it' }, art || '', el('div', { text }));
    const kids = [el('div', { class: 'title', text: 'Пока тебя не было' }), el('div', { class: 'sub', text: `Тебя не было ${away}. Всё на месте, все соскучились.` })];
    if (grown.length) kids.push(it(this.catArt(grown[0]), grown.length === 1 ? `${grown[0].name} подрос: теперь можно скрещивать и отправлять на заказы.` : `Подросли: ${grown.map(c => c.name).join(', ')}. Теперь их можно скрещивать и отправлять на заказы.`));
    if (growing.length) kids.push(it(null, `Ещё растут: ${growing.slice(0, 4).map(c => `${c.name} (${Cats.minutesToGrow(c)} мин)`).join(', ')}${growing.length > 4 ? '…' : ''}.`));
    if (earned) kids.push(it(null, `Коты-работники заработали в городе: +${earned} монет.`));
    if (newStrays) kids.push(it(null, `В город пришли новые бродячие коты${rareGuest ? ' — среди них редкий гость!' : '.'}`));
    if (pc) kids.push(el('div', { class: 'post' }, el('b', { text: 'Открытка из Мурграда. ' }), el('span', { text: POSTCARDS[(Math.random() * POSTCARDS.length) | 0].replace('{name}', pc.name) })));
    const sh = this.sheet(...kids, el('div', { class: 'row' },
      newStrays ? el('button', { class: 'btn alt', text: 'В город', onclick: () => { sh.close(); this.show('town'); } }) : null,
      el('button', { class: 'btn', text: 'Ура, я дома!', onclick: () => sh.close() })));
    sh.sh.classList.add('away');
    return true;
  },
  /** Уход (дополнение 1): губка, расчёска, когти, украшение. По желанию, без наказаний. Нужно 2 процедуры — кот блестит 6 часов, +20% монет за заказ. */
  openGroom(cat){
    const done = new Set(), prog = { wash:0, comb:0 }, paws = new Set(); let tool = 'wash', acc = cat.acc || null, sh;
    const v = playerView(cat), box = el('div', { class: 'groom' }), art = el('div'); box.append(art);
    const draw = () => { art.innerHTML = drawCat(v.pheno, v.seed, { char: v.char, rarity: v.rarity.tier, acc: acc && acc !== 'none' ? acc : undefined, groomed: done.size >= GROOM.need }); };
    draw();
    const bar = el('div', { class: 'gbar' }, el('i', { style: 'width:0' })), how = el('div', { class: 'muted', style: 'text-align:center' }), chips = el('div', { class: 'chips' }), extra = el('div');
    const pawsAt = [[22, 80], [40, 86], [60, 86], [78, 80]];
    const setTool = t => { tool = t; how.textContent = GROOM.tools[t].how + (done.has(t) ? ' ✓' : ''); extra.innerHTML = ''; box.querySelectorAll('.paw').forEach(n => n.remove());
      chips.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c.dataset.t === t));
      bar.firstChild.style.width = (t === 'claws' ? paws.size / GROOM.tools.claws.taps : t === 'style' ? (done.has('style') ? 1 : 0) : Math.min(1, prog[t] / GROOM.tools[t].dist)) * 100 + '%';
      if (t === 'claws') pawsAt.forEach(([px, py], i) => { const pw = el('div', { class: 'paw' + (paws.has(i) ? ' done' : ''), style: `left:${px}%;top:${py}%;transform:translate(-50%,-50%)` });
        pw.addEventListener('click', () => { if (paws.has(i)) return; paws.add(i); pw.classList.add('done'); Sound.play('tick');
          if (paws.size >= GROOM.tools.claws.taps){ mark('claws'); } else if (Math.random() < .3){ art.classList.add('grumpy'); setTimeout(() => art.classList.remove('grumpy'), 500); this.toast(`${cat.name}: «Мр-р… ну ладно, только аккуратно».`); } setTool('claws'); }); box.append(pw); });
      if (t === 'style'){ const ch = el('div', { class: 'chips' }); for (const [id, a] of Object.entries(GROOM.acc))
          ch.append(el('button', { class: 'chip' + (acc === id ? ' on' : ''), text: a.name, onclick: () => { acc = id; mark('style'); draw(); setTool('style'); } })); extra.append(ch); } };
    const mark = t => { if (done.has(t)) return; done.add(t); Sound.play('chime'); draw(); fin.classList.toggle('off', done.size < GROOM.need);
      chips.querySelectorAll('.chip').forEach(c => { if (done.has(c.dataset.t)) c.textContent = GROOM.tools[c.dataset.t].icon + ' ' + GROOM.tools[c.dataset.t].name + ' ✓'; }); };
    for (const [id, t] of Object.entries(GROOM.tools)){ const b = el('button', { class: 'chip', text: t.icon + ' ' + t.name, onclick: () => setTool(id) }); b.dataset.t = id; chips.append(b); }
    let last = null;
    box.addEventListener('pointerdown', e => { last = [e.clientX, e.clientY]; });
    box.addEventListener('pointerup', () => { last = null; });
    box.addEventListener('pointermove', e => { if (!last || (tool !== 'wash' && tool !== 'comb') || done.has(tool)) return;
      const d = Math.hypot(e.clientX - last[0], e.clientY - last[1]); last = [e.clientX, e.clientY]; prog[tool] += d;
      const R = box.getBoundingClientRect(), fx = el('div', { class: tool === 'wash' ? 'bub' : 'tuft' });
      if (Math.random() < .25){ const sz = 6 + Math.random() * 12; fx.style.cssText = `left:${e.clientX - R.left}px;top:${e.clientY - R.top}px;width:${sz}px;height:${sz}px` +
          (tool === 'comb' ? `;background:${(COATS[v.pheno.color] ? hsl(COATS[v.pheno.color].h, COATS[v.pheno.color].s, COATS[v.pheno.color].l) : '#ccc')};--dx:${(Math.random() * 40 - 20) | 0}px` : ''); box.append(fx); setTimeout(() => fx.remove(), 1400); }
      if (tool === 'wash' && cat.quirk === QUIRK_FX.water && Math.random() < .02){ art.classList.add('grumpy'); setTimeout(() => art.classList.remove('grumpy'), 500); this.toast(`${cat.name} боится воды и терпит изо всех сил.`); }
      Sound.catPurr(cat, 1.2, .5); // мурчит, пока моют или расчёсывают; затихает, когда рука остановилась
      bar.firstChild.style.width = Math.min(1, prog[tool] / GROOM.tools[tool].dist) * 100 + '%';
      if (prog[tool] >= GROOM.tools[tool].dist) mark(tool); });
    const fin = el('button', { class: 'btn off', text: 'Готово', onclick: () => { const r = Groom.finish(cat, [...done], done.has('style') ? acc : null);
      if (r.error){ Sound.play('soft'); return this.toast(r.error); } sh.close(); Sound.catPurr(cat, 2, .9); FX.burst(innerWidth / 2, innerHeight / 3, 16);
      this.toast(`${cat.name} сияет! ${GROOM.hours} часов — +${Math.round(GROOM.bonus * 100)}% монет за заказы с ним.`); this.openCat(cat.id, { quiet: true }); this.refresh(); } });
    sh = this.sheet(el('div', { class: 'title', text: `Уход: ${cat.name}` }), el('div', { class: 'sub', text: `Сделай хотя бы ${GROOM.need} процедуры. Это по желанию: неухоженные коты ничего не теряют.` }),
      chips, box, bar, how, extra, el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Позже', onclick: () => sh.close() }), fin));
    setTool('wash');
  },
  /** Блок в карточке кота: где живёт, теги, друзья и соперники. */
  catLifeBox(cat){
    const box = el('div', { class: 'box' }), re = () => { this.openCat(cat.id, { quiet: true }); this.refresh(); };
    if (cat.home === 'guest'){ box.append(el('div', { class: 'muted', text: `Гость от ${cat.owner || 'друга'}. Живёт в питомнике и иногда гуляет по Мурграду с подписью хозяина. С ним можно разводить котят — они запомнят, от чьего кота родились.` })); return box; }
    if (cat.home === 'retired'){ box.append(el('div', { class: 'lvrow' }, el('span', { text: `На пенсии: дремлет в кресле у окна, не занимает спального места, иногда даёт советы и поднимает настроение дома (+${Math.round(CONFIG.retiredMood.each * 100)}% монет за заказы, всего не больше ${Math.round(CONFIG.retiredMood.max * 100)}%).` }),
        el('button', { class: 'btn small alt', text: 'Вернуть с пенсии', onclick: () => { const r = Cats.unretire(cat); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
          Sound.catMeow(cat); this.toast(`${cat.name} снова в строю!`); re(); } }))); return box; }
    const where = cat.home === 'house' ? `Живёт в питомнике, комната «${ROOMS[Places.roomOf(cat)].name}».` : cat.job ? `Работает: ${BUILDINGS[cat.job]} · +${CONFIG.town.coinsPerHour} монеты в час.` : 'Живёт в Мурграде: гуляет и иногда присылает открытки.';
    box.append(el('div', { class: 'lvrow' }, el('span', { text: where }),
      cat.home === 'house' ? el('button', { class: 'btn small alt', text: `Переселить в Мурград (мест: ${Places.townFree()})`, onclick: () => { const r = Town.moveToTown(cat);
          if (r.error){ Sound.play('soft'); return this.toast(r.error); } Sound.play('whoosh'); this.toast(`${cat.name} переехал в Мурград и работает: ${BUILDINGS[r.job]}. Позвать обратно можно в любой момент.`); re(); } })
        : el('button', { class: 'btn small alt', text: 'Позвать домой', onclick: () => { const r = Town.callHome(cat); if (r.error){ Sound.play('soft'); return this.toast(r.error); } Sound.catMeow(cat); this.toast(`${cat.name} вернулся в питомник!`); re(); } })));
    if (cat.home === 'house' && Places.openRooms().length > 1){ const rr = el('div', { class: 'chips', style: 'margin-top:8px' });
      for (const r of Places.openRooms()){ const on = Places.roomOf(cat) === r;
        rr.append(el('button', { class: 'chip' + (on ? ' on' : ''), text: ROOMS[r].name, onclick: () => { const x = Cats.moveRoom(cat, r); if (x.error){ Sound.play('soft'); return this.toast(x.error); }
          Sound.play('pop'); if (!on) this.toast(`${cat.name} переехал: ${ROOMS[r].name}.`); re(); } })); }
      box.append(el('div', { class: 'muted', style: 'margin-top:6px', text: 'Комната:' }), rr); }
    if (Cats.isGrown(cat)) box.append(el('div', { class: 'row', style: 'justify-content:flex-start;margin:8px 0 0' },
      el('button', { class: 'btn small', text: Cats.groomed(cat) ? 'Уход ✨' : 'Уход', onclick: () => this.openGroom(cat) }),
      Items.count('treat') ? el('button', { class: 'btn small', text: `${ITEMS.treat.icon} Угостить (${Items.count('treat')})`, onclick: () => { const r = Items.feed(cat); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
        Sound.catPurr(cat, 1.4, .7); this.toast(`${cat.name} хрустит угощением и сияет! ${CONFIG.treat.hours} часов — «Ухоженный».`); re(); } }) : null,
      el('button', { class: 'btn small alt', text: 'Отправить на пенсию', onclick: () => { const r = Cats.retire(cat); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
        Sound.catPurr(cat, 1.4, .6); this.toast(`${cat.name} ушёл на заслуженный отдых в кресло у окна. Спальное место освободилось.`); re(); } })));
    const tags = el('div', { class: 'chips', style: 'margin-top:8px' });
    Object.entries(CAT_TAGS).forEach(([id, t]) => { const on = cat.tags.includes(id);
      tags.append(el('button', { class: 'chip', style: on ? 'background:var(--violet);color:#fff' : '', text: t, onclick: () => {
        cat.tags = on ? cat.tags.filter(x => x !== id) : [...cat.tags, id].slice(0, 20); Save.schedule(); Sound.play('tap'); re(); } })); });
    box.append(tags);
    // дополнение 3: праздничный наряд — только украшение, по желанию; виден в праздники
    if (Holiday.on() && !cat.myth){ const hr = el('div', { class: 'chips', style: 'margin-top:8px' });
      [[null, 'Без наряда'], ...Object.entries(Holiday.HATS)].forEach(([id, t]) => { const on = (cat.hol || null) === id;
        hr.append(el('button', { class: 'chip' + (on ? ' on' : ''), text: (id === 'hat' ? '🎅 ' : id === 'scarf' ? '🧣 ' : '') + t, onclick: () => {
          if (id) cat.hol = id; else delete cat.hol; Save.schedule(); Sound.play('pop'); re(); } })); });
      box.append(el('div', { class: 'muted', style: 'margin-top:6px', text: 'Праздничный наряд:' }), hr); }
    const R = Rel.of(cat);
    if (R.friends.length) box.append(el('div', { class: 'rel', text: `♥ Дружит: ${R.friends.slice(0, 6).map(c => c.name).join(', ')}${R.friends.length > 6 ? '…' : ''}. С друзьями чаще рождается большой помёт.` }));
    for (const r of R.rivals.slice(0, 3)) box.append(el('div', { class: 'lvrow rel' }, el('span', { text: `В ссоре с ${r.name}: вместе на заказ не пойдут.` }),
      el('button', { class: 'btn small', text: `Помирить · ${CONFIG.rel.peacePrice}`, onclick: () => { const x = Rel.makePeace(cat, r); if (x.error){ Sound.play('soft'); return this.toast(x.error); }
        Sound.catPurr(cat, 1.4, .8); this.toast(`${cat.name} и ${r.name} поделили рыбку и помирились.`); re(); } })));
    if (!R.friends.length && !R.rivals.length) box.append(el('div', { class: 'rel muted', text: 'Пока ни с кем особенно не дружит. Совместные свидания и заказы сближают.' }));
    return box;
  },
  // ---------- Котопедия ----------
  codexTab: 'breeds',
  renderCodex(){
    const s = $('#scr-codex'), tabs = el('div', { class: 'tabs' });
    CODEX_TABS.forEach(([id, t]) => tabs.append(el('button', { class: 'btn small' + (this.codexTab === id ? '' : ' alt'), text: t, onclick: () => { this.codexTab = id; this.renderCodex(); } })));
    const kids = [el('h2', { text: 'Котопедия' }), el('div', { class: 'coach' }, el('div', { text: 'Факт: ' + CODEX_FACTS[Math.floor(Date.now() / 36e5) % CODEX_FACTS.length] })), tabs];
    if (this.codexTab === 'guide'){ const P = Guide.percent(), grid = el('div', { class: 'gdl' });
      kids.push(el('p', { class: 'muted', text: `Путеводитель по Мурграду: прочитано ${P}%. Статья о здании открывается после первого посещения, первое прочтение — +${CONFIG.dynasty.xp.guide} опыта династии.` }),
        el('div', { class: 'bar' }, el('i', { style: `width:${P}%` })));
      for (const [hdr, pre] of [['Здания и места', 'b:'], ['Как всё устроено', 's:']]){ kids.push(el('h3', { text: hdr }));
        const g = el('div', { class: 'gdl' }); GUIDE_IDS.filter(id => id.startsWith(pre)).forEach(id => { const st = Guide.state(id), rd = S.guide.read[id];
          g.append(el('button', { class: 'gde ' + st + (rd ? ' rd' : ''), onclick: () => this.openGuide(id) }, el('span', { class: 'ic', text: st === 'locked' && pre === 'b:' ? '🔒' : Guide.icon(id) }),
            el('span', { class: 'gt', text: st === 'locked' && pre === 'b:' ? '???' : Guide.title(id) }), el('span', { class: 'gs', text: rd ? '✓' : st === 'full' ? 'новое' : st === 'teaser' ? 'загляни' : 'закрыто' }))); });
        kids.push(g); } }
    else if (this.codexTab === 'myth'){ const grid = el('div', { class: 'cdx mythcx' }), n = MYTH_IDS.filter(id => S.dyn.got[id]).length;
      kids.push(el('p', { class: 'muted', text: `Мифические коты: ${n} из ${MYTH_IDS.length}. Приходят за уровень династии (сейчас ${Dynasty.level()}), а один — зимой, за подарки под ёлкой. Пока кот не получен — виден лишь силуэт.` }));
      MYTH_IDS.forEach(id => { const M = MYTHS[id], c = S.dyn.got[id] && Cats.get(S.dyn.got[id]), art = svgBox('art' + (c ? '' : ' sil'), Debug.mythSvg(id, 'cm' + id));
        grid.append(el('div', { class: 'cdxe' + (c ? ' on' : ''), onclick: c ? () => this.openCat(c.id) : null }, art,
          el('div', { class: 'k' }, el('span', { class: 'rar mythic', text: 'Мифический' })), el('div', { class: 'nm', text: c ? M.name : '???' }),
          el('div', { class: 'hint', text: c ? M.ability : M.level > 0 ? `Откроется на уровне династии ${M.level}.` : M.how ? (typeof W3 !== 'undefined' ? W3.mythHint(id) : M.how) : `Приходит зимой (20.12–14.01): забери ${M.gifts} подарков под ёлкой за сезон.${Holiday.shop() ? ` Сейчас: ${Math.min(M.gifts, Holiday.giftsThisSeason())} из ${M.gifts}.` : ''}` }))); });
      kids.push(grid); }
    else if (this.codexTab === 'fish'){ const n = Fishing.collected(), P = Math.round(n / FISH_IDS.length * 100), grid = el('div', { class: 'cdx' });
      kids.push(el('p', { class: 'muted', text: `Рыбы: собрано ${P}% (${n} из ${FISH_IDS.length}). Рыбачить можно в порту, на пруду и у маяка; некоторые рыбы клюют только ночью или в свой сезон.` }), el('div', { class: 'bar' }, el('i', { style: `width:${P}%` })));
      FISH_IDS.forEach(id => { const F = FISH[id], got = S.fish.seen[id], pic = el('div', { class: 'fishpic' }); pic.innerHTML = drawFish(id, { sil: !got });
        grid.append(el('div', { class: 'cdxe' + (got ? ' on' : '') }, pic, el('div', { class: 'k' }, el('span', { class: 'rar ' + F.tier, text: RARITY.tiers.find(t => t.id === F.tier).name })),
          el('div', { class: 'nm', text: got ? F.name : '???' }), el('div', { class: 'hint', text: got ? `${F.desc} Цена: ${F.price} мон. Где: ${Fishing.where(id)}.` : `Пока не поймана. Где искать: ${Fishing.where(id)}.` }),
          got ? el('div', { class: 'muted', style: 'font-size:11px', text: `Впервые: ${new Date(got).toLocaleDateString('ru-RU')}` }) : null)); });
      kids.push(grid); }
    else if (this.codexTab === 'genes'){ const B = Codex.geneBook(), all = B.flatMap(x => x.rows), got = all.filter(r => r.found).length, P = Math.round(got / all.length * 100);
      kids.push(el('p', { class: 'muted', text: `Книга собрана на ${P}% (${got} из ${all.length}). Вариант открывается, когда ты впервые видишь его у своего кота или гостя.` }),
        el('div', { class: 'bar' }, el('i', { style: `width:${P}%` })));
      B.forEach((G, gi) => { const box = el('div', { class: 'box gb' }, el('h3', { text: `${G.name} · ${G.rows.filter(r => r.found).length}/${G.rows.length}` }));
        G.rows.forEach((r, ri) => { const pic = !r.found ? el('div', { class: 'q', text: '?' })
            : G.look ? svgBox('art', drawCat(r.pheno, 777 + gi * 31 + ri, { char: 'calm', uid: `gb${gi}_${ri}`, rarity: 'common' }))
            : el('div', { class: 'q', style: 'font-size:13px;color:var(--violet);border-style:solid', text: r.actions || '—' });
          box.append(el('div', { class: 'row2' }, pic, el('div', {},
            el('div', {}, el('b', { text: r.found ? r.name : '???' }), ' ', el('span', { class: 'rar ' + r.rarity, text: r.found ? RARITY.tiers.find(t => t.id === r.rarity).name : '?' })),
            el('div', { class: 'dom', text: r.found ? r.dom : (r.mutant ? 'мутация' : 'вариант гена') }),
            el('div', { class: 'd', text: r.found ? r.desc : (r.hint || 'Пока загадка. Скрещивай и знакомься с бродягами.') }),
            r.found ? el('div', { class: 'muted', style: 'font-size:11px', text: `Впервые: ${r.found.by}` }) : null))); });
        kids.push(box); }); }
    else { const E = Codex.entries(), found = E.filter(e => e.found).length, grid = el('div', { class: 'cdx' });
      kids.push(el('p', { class: 'muted', text: `Открыто ${found} из ${E.length}. За каждую новую породу или мутацию — +${CONFIG.rewardsMore.discovery} монет.` }));
      E.forEach((e, i) => { const art = svgBox('art' + (e.found ? '' : ' sil'), drawCat(e.pheno, 4242 + i * 7, { char: 'calm', uid: 'cx' + i }));
        grid.append(el('div', { class: 'cdxe' + (e.found ? ' on' : '') }, art, el('div', { class: 'k', text: e.kind }), el('div', { class: 'nm', text: e.found ? e.name : '???' }),
          el('div', { class: 'hint', text: e.found ? e.desc : e.hint }),
          e.found ? el('div', { class: 'muted', style: 'font-size:11px', text: `Впервые: ${e.found.by}` }) : null)); });
      kids.push(grid); }
    s.replaceChildren(...kids);
  },

  // ---------- Кот: карточка, ячейки аллелей, блокнот, ветеринар ----------
  openCat(id, opts = {}){
    const cat = Cats.get(id); if (!cat) return; this.closeSheets();
    const v = playerView(cat), ch = CHARACTERS.find(c => c.id === v.char), breed = Genetics.breedOf(v.pheno);
    const table = el('table', { class: 'genes' });
    for (const gid of GENE_IDS){
      const gv = v.genes[gid], G = GENES[gid], cell = el('td');
      gv.slots.forEach(sl => {
        const editable = sl.state === 'unknown' || sl.state === 'hypo';
        const sp = el('span', { class: 'slot ' + sl.state + (sl.sure ? ' sure' : '') + (editable ? ' click' : ''),
          text: sl.allele ? (sl.state === 'hypo' ? (sl.sure ? '' : '~') + G.alleles[sl.allele].name : G.alleles[sl.allele].name) : '?',
          title: sl.state === 'unknown' ? 'Пока загадка — нажми, чтобы записать догадку' : sl.state === 'hypo' ? 'Твоя догадка' : '' });
        if (editable) sp.addEventListener('click', () => this.notebookPicker(cat, gid));
        cell.append(sp); });
      const vet = Know.fullyKnown(cat, gid) ? el('td') : el('td', {}, el('button', { class: 'btn small alt', text: 'Вет', title: `Ветеринар: ${CONFIG.vetPrice} монет`, onclick: () => {
        const r = Know.vet(cat, gid); if (r.error){ Sound.play('soft'); return this.toast(r.error); } Sound.play('chime'); if (!r.hypo) this.toast('Ветеринар посмотрел: всё записано');
        const [x, y] = Juice.center(cell); this.openCat(id, { quiet: true }); this.refresh(); FX.sparkle(x, y, 8, 30); } }));
      table.append(el('tr', {}, el('td', { class: 'gn' }, el('div', { text: G.name }), el('div', { style: 'color:var(--ink)', text: phenoLabel(gid, gv.pheno) })), cell, vet));
    }
    const chips = el('div', { class: 'chips' });
    v.actions.forEach(a => chips.append(el('span', { class: 'chip', text: ACTIONS[a] ? ACTIONS[a].name : a })));
    if (!v.actions.length) chips.append(el('span', { class: 'chip', text: 'Пока ничего не умеет — зато очень старается' }));
    const carried = Pedigree.carried(cat);
    const nameBox = el('div', { class: 'title', text: v.name + (typeof Adv !== 'undefined' ? Adv.sign(cat) : '') + (cat.dev ? ' 🛠' : '') }), art = this.catArt(cat, 'big');
    art.addEventListener('click', () => this.petCat(cat, art));
    const sh = this.sheet(art, nameBox,
      el('div', { class: 'sub', text: `${ch ? ch.name : ''} · ${QUIRKS[v.quirk] || ''}${v.owner ? ' · хозяин: ' + v.owner : ''}` }),
      el('div', { class: 'caption', text: funnyCaption(v) }),
      cat.fa ? el('div', { class: 'sub', style: 'color:var(--pink);font-weight:800;margin-top:-6px', text: Social.lineText(cat) }) : null,
      cat.joke ? el('div', { class: 'sub', style: 'font-style:italic;margin-top:-4px', text: '«' + cat.joke + '»' }) : null,
      cat.dev ? el('div', { class: 'sub', style: 'margin-top:-4px', text: '🛠 Тестовый кот: получен в режиме разработчика' }) : null,
      cat.myth && MYTHS[cat.myth] ? el('div', { class: 'sub', style: 'color:#7A3FD0;font-weight:800;margin-top:-4px', text: '✨ ' + MYTHS[cat.myth].ability }) : null,
      cat.myth && MYTHS[cat.myth] ? el('div', { class: 'sub', style: 'margin-top:-4px', text: MYTHS[cat.myth].desc + (MYTHS[cat.myth].story ? ' ' + MYTHS[cat.myth].story : '') }) : null,
      cat.mythOf && MYTHS[cat.mythOf] ? el('div', { class: 'sub', style: 'color:#7A3FD0;margin-top:-4px', text: `Потомок: ${MYTHS[cat.mythOf].name}` }) : null,
      el('div', { class: 'agebox' }, el('span', {}, 'Возраст: ', el('b', { text: Cats.ageText(cat) })), el('span', { class: 'muted', text: Cats.lifeText(cat) })),
      el('div', { style: 'text-align:center;margin-bottom:8px' }, el('span', { class: 'rar ' + v.rarity.tier, text: v.rarity.name }),
        breed ? el('span', { class: 'badge', style: 'margin-left:6px', text: breed.name }) : null,
        !Cats.isGrown(cat) ? el('span', { class: 'badge', style: 'margin-left:6px', text: `подрастёт через ${Cats.minutesToGrow(cat)} мин` }) : null),
      v.rarity.why.length ? el('div', { class: 'muted', style: 'text-align:center;font-size:12px;margin:-4px 0 8px', text: 'Редкость: ' + v.rarity.why.join(', ') }) : null,
      chips,
      carried.length ? el('div', { class: 'reveal', text: 'Известно, что носит скрытно: ' + carried.map(x => GENES[x.gid].alleles[x.a].name).join(', ') }) : null,
      table,
      el('p', { class: 'muted', text: `Яркая ячейка — проявленный аллель, бледная — известный скрытый, «?» — загадка (нажми, чтобы записать догадку), пунктир — твоя догадка. «Вет» раскрывает ген за ${CONFIG.vetPrice} монет.` }),
      this.catLifeBox(cat),
      el('div', { class: 'row' },
        el('button', { class: 'btn alt', text: 'Родословная', onclick: () => this.openPedigree(cat) }),
        el('button', { class: 'btn alt', text: 'Поделиться', onclick: () => this.openShare(cat) }),
        el('button', { class: 'btn alt', text: 'Имя', onclick: () => {
          const inp = el('input', { class: 'name', maxlength: String(CONFIG.limits.name), value: cat.name });
          nameBox.replaceChildren(inp, el('button', { class: 'btn small', text: 'OK', onclick: () => { const n = sanitizeText(inp.value, CONFIG.limits.name); if (n){ cat.name = n; Save.schedule(); } this.openCat(id, { quiet: true }); this.refresh(); } })); inp.focus(); } }),
        el('button', { class: 'btn', text: 'Закрыть', onclick: () => sh.close() })),
      el('p', { class: 'muted', style: 'text-align:center', text: 'Погладь кота — нажми на него.' }));
    if (!opts.quiet){ Juice.appear(art.firstElementChild, 60, 600); }
    return sh;
  },
  notebookPicker(cat, gid){
    const G = GENES[gid], cur = Cats.hypo(cat, gid), note = el('textarea', { placeholder: 'Заметка (по желанию): почему так думаешь?', maxlength: String(CONFIG.limits.note) });
    note.value = cur && cur.note || ''; note.style.minHeight = '54px';
    const list = el('div');
    for (const a of Notebook.choices(cat, gid)){
      const pick = sure => { Notebook.set(cat, gid, a, sure, note.value); Sound.play('blip'); this.openCat(cat.id, { quiet: true }); if (this.current === 'breed') this.renderBreed(); };
      list.append(el('div', { style: 'display:flex;align-items:center;gap:6px;margin:6px 0' },
        el('span', { style: 'flex:1', text: G.alleles[a].name + (cur && cur.a === a ? ' (сейчас)' : '') }),
        el('button', { class: 'btn small alt', text: 'возможно', onclick: () => pick(false) }), el('button', { class: 'btn small', text: 'уверен', onclick: () => pick(true) })));
    }
    this.closeSheets();
    const sh = this.sheet(el('div', { class: 'title', text: `${G.name}: догадка` }), el('div', { class: 'sub', text: `Что, по-твоему, прячет ${cat.name} во второй ячейке?` }),
      list, note, el('div', { class: 'row' },
        cur ? el('button', { class: 'btn alt', text: 'Стереть догадку', onclick: () => { Notebook.clear(cat, gid); this.openCat(cat.id, { quiet: true }); } }) : null,
        el('button', { class: 'btn alt', text: 'Назад', onclick: () => this.openCat(cat.id, { quiet: true }) })));
    return sh;
  },
  openNotebook(){
    const rows = el('div');
    for (const [cid, n] of Object.entries(S.notebook)){ const cat = Cats.get(cid); if (!cat) continue;
      for (const [gid, h] of Object.entries(n)) rows.append(el('div', { class: 'order', onclick: () => this.openCat(cid) },
        el('div', { text: `${cat.name} · ${GENES[gid].name}: ${h.sure ? 'уверен' : 'думаю'}, что есть «${GENES[gid].alleles[h.a].name}»` }),
        h.note ? el('div', { class: 'muted', text: h.note }) : null)); }
    if (!rows.children.length) rows.append(el('p', { class: 'muted', text: 'Пока пусто. Нажми «?» в ячейке гена у любого кота, чтобы записать догадку.' }));
    const sh = this.sheet(el('div', { class: 'title', text: 'Блокнот' }), el('div', { class: 'sub', text: `Подтверждённых догадок (Знаток): ${S.flags.expert || 0}` }), rows,
      el('div', { class: 'row' }, el('button', { class: 'btn', text: 'Закрыть', onclick: () => sh.close() })));
    return sh;
  },
  /** Родословная; hl = {gid, a} подсвечивает котов, про которых известно, что они несут аллель (путь гена). */
  openPedigree(cat, hl){
    this.closeSheets();
    const named = p => el('div', { class: 'pnode none', text: p && p.n ? p.n + (p.o ? ' · ' + p.o : '') : (cat.home === 'guest' ? 'неизвестно' : 'из Мурграда') });
    if (!cat.parents && cat.ped){ const sh = this.sheet(el('div', { class: 'title', text: 'Родословная' }),
        el('p', { class: 'muted', style: 'text-align:center', text: `Родители ${cat.name} живут у хозяина. Известны только имена.` }),
        el('div', { class: 'tree' }, el('div', { class: 'lvl' }, ...cat.ped.map(named)), el('div', { class: 'lvl' }, el('div', { class: 'pnode', onclick: () => this.openCat(cat.id) }, this.catArt(cat, 'pa'), el('div', { class: 'n', text: cat.name })))),
        el('div', { class: 'row' }, el('button', { class: 'btn', text: 'Закрыть', onclick: () => sh.close() }))); return; }
    const node = t => { if (!t || !t.cat) return el('div', { class: 'pnode none', text: 'из Мурграда' });
      const c = t.cat, on = hl && Pedigree.knownCarrier(c, hl.gid, hl.a), car = Pedigree.carried(c);
      return el('div', { class: 'pnode' + (on ? ' hl' : ''), onclick: () => this.openCat(c.id) }, this.catArt(c, 'pa'), el('div', { class: 'n', text: c.name }),
        car.length ? el('div', { class: 'muted', style: 'font-size:10px', text: 'носит: ' + car.map(x => GENES[x.gid].alleles[x.a].name).join(', ') }) : null); };
    const T = Pedigree.tree(cat), gp = [...(T.parents[0] ? T.parents[0].parents : [null, null]), ...(T.parents[1] ? T.parents[1].parents : [null, null])];
    const sh = this.sheet(el('div', { class: 'title', text: 'Родословная' }),
      hl ? el('div', { class: 'reveal', text: `Путь гена «${GENES[hl.gid].alleles[hl.a].name}»: подсвечены коты, про которых это уже известно. Кто ещё носитель — разгадай сам!` }) : null,
      el('div', { class: 'tree' }, gp.some(Boolean) ? el('div', { class: 'lvl' }, ...gp.map(node)) : null,
        el('div', { class: 'lvl' }, ...T.parents.map(node)), el('div', { class: 'lvl' }, node(T))),
      el('div', { class: 'row' }, el('button', { class: 'btn', text: 'Закрыть', onclick: () => sh.close() })));
  },

  // ---------- Разведение ----------
  pair: [null, null],
  renderBreed(){
    const s = $('#scr-breed'), kids = [el('h2', { text: 'Разведение' })], c = this.coach('breed'); if (c) kids.push(c);
    this.pair = this.pair.map(id => { const x = id && Cats.get(id); return x && Breeding.canBreed(x) ? id : null; });
    const slot = i => { const id = this.pair[i], cat = id && Cats.get(id);
      const b = el('button', { class: 'pslot' + (cat ? ' full' : ''), onclick: () => this.pickCat('Выбери родителя', Cats.adults().filter(x => x.id !== this.pair[1 - i]), cid => { this.pair[i] = cid; this.renderBreed(); }) });
      if (cat){ b.append(this.catArt(cat, 'pa'), el('div', { class: 'nm', text: cat.name })); }
      else b.append(el('div', { style: 'font-size:34px', text: '+' }), el('div', { text: 'выбрать кота' }));
      return b; };
    // монеты и день, свободные места (дополнение 1)
    const tut = Breeding.tutorialActive(), free = Places.free();
    kids.push(el('div', { class: 'daybar' }, el('span', { class: 'chip', text: `День ${gameDay()}` }), el('span', { class: 'chip', text: `Монеты: ${S.coins}` }),
      el('span', { class: 'chip' + (!tut && free < CONFIG.places.breedNeed ? ' warn' : ''), text: tut ? 'Обучение: места не нужны' : `Свободных мест: ${free} из ${Places.total()}` })));
    kids.push(el('div', { class: 'pair' }, slot(0), el('div', { class: 'heart', text: '♥' }), slot(1)));
    const [A, B] = this.pair.map(id => id && Cats.get(id));
    if (A || B) kids.push(this.allelePanel(A, B));
    if (A && B){ const rk = Rel.kind(A, B);
      if (rk) kids.push(el('p', { class: 'muted', style: 'text-align:center;margin:6px 0 0', text: rk === 'friends' ? `♥ ${A.name} и ${B.name} дружат — у друзей чаще рождается двойня.` : `${A.name} и ${B.name} немного дуются друг на друга. Котятам это не мешает.` }));
      kids.push(this.previewBox(A, B));
      const can = Places.canBreed();
      if (!can) kids.push(el('div', { class: 'limit', text: Places.noRoomText }));
      kids.push(el('div', { class: 'row' }, el('button', { class: 'btn big' + (can ? '' : ' off'), text: 'Скрестить', onclick: () => this.doBreed() })));
      if (!can) kids.push(el('div', { class: 'row', style: 'margin-top:0' }, el('button', { class: 'btn small alt', text: 'Магазин декора', onclick: () => this.openShop() }),
        el('button', { class: 'btn small alt', text: 'В питомник', onclick: () => this.show('home') })));
    } else kids.push(el('p', { class: 'muted', style: 'text-align:center', text: 'Выбери двух взрослых котов — покажу честный прогноз котят.' }));
    kids.push(el('div', { class: 'row' }, el('button', { class: 'btn alt', text: 'Блокнот', onclick: () => this.openNotebook() })));
    s.replaceChildren(...kids);
  },
  /** Ячейки аллелей обоих родителей прямо на экране разведения: ярко — проявленный, бледно — известный скрытый,
      «?» — загадка (нажми, чтобы записать догадку), пунктир — догадка. Только сведения игрока (playerView). */
  allelePanel(A, B){
    const vs = [A, B].map(c => c ? playerView(c) : null), t = el('table', { class: 'genes pairgenes' });
    t.append(el('tr', {}, el('th', { text: '' }), ...vs.map(v => el('th', { text: v ? v.name : '—' }))));
    for (const gid of GENE_IDS){ const G = GENES[gid], row = el('tr', {}, el('td', { class: 'gn', text: G.name }));
      vs.forEach((v, i) => { const td = el('td'); if (v){ const cat = i ? B : A;
          v.genes[gid].slots.forEach(sl => { const editable = sl.state === 'unknown' || sl.state === 'hypo';
            const sp = el('span', { class: 'slot ' + sl.state + (sl.sure ? ' sure' : '') + (editable ? ' click' : ''),
              text: sl.allele ? (sl.state === 'hypo' && !sl.sure ? '~' : '') + G.alleles[sl.allele].name : '?' });
            if (editable) sp.addEventListener('click', () => this.notebookPicker(cat, gid)); td.append(sp); }); }
        row.append(td); });
      t.append(row); }
    return el('details', { class: 'box allele', open: '' }, el('summary', { text: 'Ячейки генов родителей' }), t,
      el('p', { class: 'muted', style: 'font-size:12px;margin:6px 0 0', text: 'Ярко — проявленный ген, бледно — известный скрытый, «?» — загадка (нажми, чтобы записать догадку), пунктир — твоя догадка.' })); },
  previewBox(A, B){
    const useHypo = !!S.settings.useHypo, va = playerView(A, { useHypo }), vb = playerView(B, { useHypo }), pv = Genetics.previewPair(va, vb);
    const anyHypo = [A, B].some(c => S.notebook[c.id] && Object.keys(S.notebook[c.id]).length);
    const box = el('div', { class: 'box' }, el('h3', { text: 'Прогноз котят' }));
    const tg = el('input', { type: 'checkbox' }); tg.checked = useHypo;
    tg.addEventListener('change', () => { S.settings.useHypo = tg.checked; Save.schedule(); this.renderBreed(); });
    box.append(el('label', { class: 'toggle' }, tg, el('span', { text: 'Учитывать мои гипотезы' })));
    if (useHypo && anyHypo) box.append(el('div', { class: 'reveal', text: 'Если твои догадки верны — прогноз такой:' }));
    box.append(el('div', { class: 'muted', text: pv.precise ? 'Точный прогноз: все гены родителей известны.' : 'Примерно: часть генов — загадка. «≈» — оценка, в скобках — возможный разброс.' }));
    // превью возможных котят: самый вероятный + два из распределения (детерминированно)
    const top = {}, R = mulberry32(0xBEEF), prev = el('div', { class: 'prev', style: 'margin-top:6px' });
    for (const gid of GENE_IDS){ const L = pv.genes[gid].list; top[gid] = L.length ? L[0].pheno : va.pheno[gid]; }
    const phs = [top]; for (let t = 0; t < 30 && phs.length < 3; t++){ const ph = {};
      for (const gid of GENE_IDS){ const L = pv.genes[gid].list; if (!L.length){ ph[gid] = top[gid]; continue; } let r = R(), k = L[L.length - 1].pheno; for (const x of L){ r -= x.p; if (r < 0){ k = x.pheno; break; } } ph[gid] = k; }
      if (!phs.some(p => JSON.stringify(p) === JSON.stringify(ph))) phs.push(ph); }
    phs.forEach((ph, i) => { const d = el('div'); d.innerHTML = drawCat(ph, 9000 + i, { char: 'calm' }); d.append(el('div', { text: i ? 'возможный' : 'самый вероятный' })); prev.append(d); });
    box.append(prev);
    const t = el('table', { class: 'odds' }), pct = x => Math.round(x * 100);
    for (const gid of GENE_IDS){ const g = pv.genes[gid], td = el('td');
      if (g.contradiction) td.append(el('span', { class: 'odd', text: 'догадки противоречат фактам' }));
      else if (g.list.length === 1) td.append(el('span', { class: 'odd sure', text: 'точно: ' + phenoLabel(gid, g.list[0].pheno) }));
      else for (const x of g.list){ if (x.p < 0.005 && !g.exact) continue;
        const range = !g.exact && x.hi - x.lo > 0.02 ? ` (${pct(x.lo)}–${pct(x.hi)}%)` : '';
        td.append(el('span', { class: 'odd' + (useHypo && anyHypo ? ' hy' : ''), text: `${phenoLabel(gid, x.pheno)} ${g.exact ? '' : '≈'}${pct(x.p) || '<1'}%${range}` })); }
      t.append(el('tr', {}, el('td', { text: GENES[gid].name }), td)); }
    box.append(t);
    box.append(el('p', { class: 'muted', text: `Шанс редкого котёнка: ${pv.precise ? '' : '≈'}${pct(pv.rare) || '<1'}%. Мутация: около ${pct(pv.mutation)}% на котёнка. В помёте ${CONFIG.litter.min}–${CONFIG.litter.max} котёнка.` }));
    return box;
  },
  async doBreed(){
    const r = Breeding.breed(this.pair[0], this.pair[1]); if (!r) return this.toast('Эти коты пока не могут');
    if (r.error){ Sound.play('soft'); return this.toast(r.error); }
    Sound.play('pop');
    if (S.flags.tutorial < 2) S.flags.tutorial = Orders.done('library1') ? TUTORIAL.done : Orders.done('breed_quiet') ? 2 : 1;
    Save.schedule();
    if (this.birthReveal && S.flags.tutorial >= TUTORIAL.done) await this.birthReveal(r); // Ядро 3: знакомство с котятами
    const { kittens, firsts } = r, reveals = r.reveals.filter(x => x.allele !== 'none');
    const muts = firsts.filter(f => f.gid && Genetics.isVisibleMutation(f.gid, f.pid)), breeds = firsts.filter(f => f.breed);
    if (reveals.length){ const g = reveals[0];
      await FX.celebrate('Семейная тайна!', `${g.kitten.name} — ${Genetics.phenoInfo(g.gid, g.allele).name.toLowerCase()}! Значит, ${r.parents.map(p => p.name).join(' и ')} — тайные носители.`, 'big', this.catArt(g.kitten, 'cel')); }
    for (const m of muts) await FX.celebrate('Мутация!', `${m.cat.name}: ${Genetics.phenoInfo(m.gid, m.pid).name}. ${Genetics.phenoInfo(m.gid, m.pid).desc}`, 'big', this.catArt(m.cat, 'cel'));
    for (const b of breeds) await FX.celebrate('Новая порода!', `${b.cat.name} — ${b.breed.name}. ${b.breed.desc}`, 'big', this.catArt(b.cat, 'cel'));
    // Рождение редкого или легендарного котёнка: особое окно с лучами и свой звук (не больше двух окон на помёт)
    const rares = r.kittens.map(k => [k, playerView(k).rarity]).filter(([, rr]) => rr.tier === 'rare' || rr.tier === 'legendary')
      .sort((a, b) => b[1].score - a[1].score).slice(0, 2);
    for (const [k, rr] of rares) await FX.celebrate(rr.tier === 'legendary' ? 'Легендарный котёнок!' : 'Редкий котёнок!',
      rr.tier === 'legendary' ? `${k.name} родился с золотой короной из шерсти. Такое бывает очень нечасто — покажи друзьям!` : `${k.name} — редкий котёнок со звёздным мехом.`,
      rr.tier, this.catArt(k, 'cel'), 'Почему: ' + rr.why.join(', '));
    r.celebratedRare = rares.length > 0;
    this.birthSheet(r); this.renderBreed();
  },
  birthSheet(r){
    const grid = el('div', { class: 'grid' });
    const rareCards = [];
    r.kittens.forEach((k, i) => { const art = this.catArt(k), tier = playerView(k).rarity.tier;
      const c = el('button', { class: 'card pop', style: `animation-delay:${i * .18}s`, onclick: () => this.openCat(k.id) }, art, el('div', { class: 'nm', text: k.name }), el('div', { class: 'rar ' + tier, text: playerView(k).rarity.name }));
      Juice.appear(art.firstElementChild, 120 + i * 180, 650); // котёнок «выпрыгивает» с растяжением
      setTimeout(() => { Sound.play('pop'); if (i === 0) Sound.catMeow(k, .7); }, 150 + i * 180); // одно мяуканье на весь помёт
      if (tier === 'rare' || tier === 'legendary') rareCards.push([c, i]);
      grid.append(c); });
    // Искры над редкими котятами в общем списке (особое окно уже показано выше)
    rareCards.forEach(([c, i], n) => setTimeout(() => { if (!c.isConnected) return; const [x, y] = Juice.center(c); if (!r.celebratedRare) Sound.play('rare'); FX.sparkle(x, y, 12, 60); FX.burst(x, y, 10); }, 300 + r.kittens.length * 180 + n * 700));
    const rev = []; const seen = new Set();
    for (const x of r.reveals.filter(x => x.allele !== 'none')){ const key = x.gid + x.allele; if (seen.has(key)) continue; seen.add(key);
      const who = r.reveals.filter(y => y.gid === x.gid && y.allele === x.allele).map(y => y.cat.name).join(' и ');
      rev.push(el('div', { class: 'reveal' }, el('div', { text: `Тайна раскрыта: ${who} — носитель «${GENES[x.gid].alleles[x.allele].name}».` }),
        el('button', { class: 'btn small', style: 'margin-top:6px', text: 'Путь гена в родословной', onclick: () => this.openPedigree(x.kitten, { gid: x.gid, a: x.allele }) }))); }
    const tut = Breeding.tutorialActive();
    const sh = this.sheet(el('div', { class: 'title', text: r.kittens.length === 1 ? 'Родился котёнок!' : `Родились котята: ${r.kittens.length}!` }),
      el('div', { class: 'sub', text: tut ? 'В обучении котята вырастают сразу.' : 'Их уже можно рассматривать, называть и записывать догадки. Подрастут через 30–60 минут.' }),
      ...rev, grid, el('div', { class: 'row' }, el('button', { class: 'btn', text: 'Ура!', onclick: () => sh.close() })));
  },

  // ---------- Головоломка ----------
  /** catIds — один кот или пара; ctx — { orderId, weekly } для награды. */
  startPuzzle(levelId, catIds, ctx = {}){
    if (!Array.isArray(catIds)) catIds = [catIds];
    const L = LEVELS[levelId], cats = catIds.map(id => Cats.get(id)).filter(Boolean); if (!L || !cats.length || (L.pair && cats.length < 2)) return;
    this.closeSheets(); const old = $('.pz'); if (old) old.remove();
    const acts = cats.map(c => playerView(c).actions);
    const P = { L, levelId, cats, acts, ctx, st: Puzzle.init(L, acts), hint: 0, hintMove: null };
    const wrap = el('div', { class: 'pz' }), inner = el('div', { class: 'in' }); wrap.append(inner); document.body.append(wrap);
    this.pz = P; P.wrap = wrap; P.inner = inner; this.renderPuzzle();
  },
  /** SVG клетки поля: вид зависит от здания. Только числа и цвета из кода. */
  tileSvg(b, c, X, Y, T){
    const o = [], R = (x, y, w, h, f, extra = '') => o.push(`<rect x="${X + x}" y="${Y + y}" width="${w}" height="${h}" fill="${f}" ${extra}/>`);
    const floor = { library:'#F3E6CC', port:'#E8C99A', bakery:'#F7EEDC', market:'#EFE3C8' }[b] || '#F3E6CC';
    if (c === '~'){ R(0, 0, T, T, '#8FC9E8'); o.push(`<path d="M${X + 6} ${Y + 16} q5 -4 10 0 t10 0 M${X + 12} ${Y + 28} q5 -4 10 0 t10 0" stroke="#fff" stroke-width="2" fill="none" opacity=".7"/>`); return o.join(''); }
    R(0, 0, T, T, floor, 'stroke="#E2D2B4" stroke-width="1"');
    if (b === 'port' && c !== '#') o.push(`<path d="M${X} ${Y + 13} H${X + T} M${X} ${Y + 27} H${X + T}" stroke="#D2AF7C" stroke-width="1.5"/>`);
    if (b === 'market' && c !== '#') o.push(`<path d="M${X} ${Y} L${X + T} ${Y + T} M${X + T} ${Y} L${X} ${Y + T}" stroke="#E4D3B0" stroke-width="1"/>`);
    if (b === 'market' && c === 'm'){ R(2, 10, T - 4, T - 12, '#C98F5E', 'rx="3" stroke="#2B1F35" stroke-width="2.5"'); 
      o.push(`<path d="M${X + 1} ${Y + 12} L${X + 4} ${Y + 1} H${X + T - 4} L${X + T - 1} ${Y + 12} Z" fill="#E86A86" stroke="#2B1F35" stroke-width="2.5"/><path d="M${X + 14} ${Y + 1} L${X + 13} ${Y + 12} M${X + 26} ${Y + 1} L${X + 27} ${Y + 12}" stroke="#fff" stroke-width="4"/>`); return o.join(''); }
    if (b === 'market' && c === '#'){ R(1, 1, T - 2, T - 2, '#B98F62', 'rx="3"'); o.push(`<path d="M${X + 4} ${Y + 14} H${X + T - 4} M${X + 4} ${Y + 27} H${X + T - 4}" stroke="#8A5A2E" stroke-width="2"/><circle cx="${X + 12}" cy="${Y + 8}" r="4" fill="#E86A86"/><circle cx="${X + 26}" cy="${Y + 21}" r="4" fill="#3FA885"/>`); return o.join(''); }
    if (b === 'market' && c === 'h'){ R(1, 1, T - 2, T - 2, '#B98F62', 'rx="3"'); o.push(`<path d="M${X + 8} ${Y + 34} q4 -3 8 0 t8 0 t8 0" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>`); return o.join(''); }
    if (b === 'bakery' && c !== '#') o.push(`<rect x="${X + 2}" y="${Y + 2}" width="${T - 4}" height="${T - 4}" rx="4" fill="none" stroke="#EADBC0" stroke-width="1.5"/>`);
    if (c === '#' || c === 'h'){
      if (b === 'library'){ R(3, 3, T - 6, T - 6, '#8A5A3C', 'rx="3"'); ['#5B4BC4', '#E86A86', '#3FA885', '#F5C04A'].forEach((f, i) => R(6 + i * 7, 8 + (i % 2) * 3, 5, 22 - (i % 2) * 3, f, 'rx="1"')); }
      else if (b === 'port'){ if (c === 'h'){ R(4, 6, T - 8, T - 12, '#B07B55', 'rx="3" stroke="#2B1F35" stroke-width="2"'); }
        else o.push(`<ellipse cx="${X + 20}" cy="${Y + 28}" rx="10" ry="5" fill="#6E6480"/><rect x="${X + 12}" y="${Y + 10}" width="16" height="18" rx="5" fill="#8C82A3" stroke="#2B1F35" stroke-width="2.5"/><rect x="${X + 10}" y="${Y + 8}" width="20" height="6" rx="3" fill="#6E6480" stroke="#2B1F35" stroke-width="2"/>`); }
      else { R(1, 1, T - 2, T - 2, '#C98F5E', 'rx="3"'); R(1, 1, T - 2, 9, '#E0AF7E', 'rx="3"'); if (c === '#') o.push(`<circle cx="${X + 12}" cy="${Y + 24}" r="4" fill="#F3E6CC" opacity=".8"/><circle cx="${X + 26}" cy="${Y + 26}" r="3" fill="#F3E6CC" opacity=".8"/>`); }
      if (c === 'h') o.push(`<path d="M${X + 8} ${Y + 34} q4 -3 8 0 t8 0 t8 0" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>`);
    }
    if (c === 'x') o.push(`<rect x="${X + 5}" y="${Y + 5}" width="${T - 10}" height="${T - 10}" rx="3" fill="#C98F5E" stroke="#2B1F35" stroke-width="2.5"/><path d="M${X + 8} ${Y + 8} L${X + 32} ${Y + 32} M${X + 32} ${Y + 8} L${X + 8} ${Y + 32}" stroke="#8A5A3C" stroke-width="2.5"/>`);
    if (c === '=') o.push(`<rect x="${X + 3}" y="${Y + 3}" width="${T - 6}" height="${T - 6}" rx="8" fill="#F5C04A" opacity=".55"/><path d="M${X + 20} ${Y + 9} q7 9 0 14 q-7 -5 0 -14z" fill="#F08A4B" opacity=".75"/><path d="M${X + 8} ${Y + 31} q4 -4 8 0 t8 0 t8 0" stroke="#F08A4B" stroke-width="2" fill="none" opacity=".6"/>`);
    if (c === 'c') o.push(`<rect x="${X + 15}" y="${Y + 16}" width="10" height="18" rx="2" fill="#fff" stroke="#2B1F35" stroke-width="2.5"/><path d="M${X + 20} ${Y + 4} q7 8 0 12 q-7 -4 0 -12z" fill="#F5C04A" stroke="#F08A4B" stroke-width="2"/>`);
    if (c === 'D'){ R(3, 2, T - 6, T - 2, '#8A5A3C', 'rx="4" stroke="#2B1F35" stroke-width="2.5"'); o.push(`<path d="M${X + 9} ${Y + 8} V${Y + 36} M${X + 20} ${Y + 6} V${Y + 38} M${X + 31} ${Y + 8} V${Y + 36}" stroke="#6E4428" stroke-width="2"/><circle cx="${X + 28}" cy="${Y + 22}" r="3" fill="#F5C04A" stroke="#2B1F35" stroke-width="1.5"/><rect x="${X + 16}" y="${Y + 17}" width="8" height="9" rx="2" fill="#F5C04A" stroke="#2B1F35" stroke-width="1.5"/>`); }
    if (c === 'B') o.push(`<rect x="${X + 8}" y="${Y + 10}" width="24" height="20" rx="3" fill="#5B4BC4" stroke="#2B1F35" stroke-width="2.5"/><path d="M${X + 20} ${Y + 10} V${Y + 30}" stroke="#F5C04A" stroke-width="2"/><circle cx="${X + 33}" cy="${Y + 8}" r="3" fill="#F5C04A"/>`);
    return o.join('');
  },
  /** Товар рынка: яблоко, сыр, рыбка или кабачок — по клетке. */
  goodSvg(x, y, T, sc = 1, k){ const X = x * T + 20, Y = y * T + 22, i = k != null ? k : (x * 7 + y * 3) % 4, O = '#2B1F35';
    const art = [`<circle r="9" fill="#E86A86" stroke="${O}" stroke-width="2.5"/><path d="M0 -9 q2 -5 6 -6" stroke="${O}" stroke-width="2" fill="none"/><ellipse cx="-3" cy="-3" rx="2.5" ry="1.6" fill="#fff" opacity=".7"/>`,
      `<path d="M-11 6 L11 6 L11 -2 L-11 -8 Z" fill="#F5C04A" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="-3" cy="1" r="2" fill="#E0A82A"/><circle cx="5" cy="2" r="1.6" fill="#E0A82A"/>`,
      `<path d="M-11 0 q8 -9 16 0 q-8 9 -16 0 z M5 0 l7 -6 v12 z" fill="#8FC9E8" stroke="${O}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="-5" cy="-1" r="1.4" fill="${O}"/>`,
      `<ellipse rx="12" ry="6" fill="#3FA885" stroke="${O}" stroke-width="2.5" transform="rotate(-20)"/><path d="M8 -6 l4 -4" stroke="${O}" stroke-width="2.5"/>`][i];
    return `<g transform="translate(${X} ${Y}) scale(${sc})" pointer-events="none">${art}</g>`; },
  ratSvg(x, y, T){ const X = x * T, Y = y * T;
    return `<g class="rat"><path d="M${X + 9} ${Y + 27} q-8 2 -6 -6" stroke="#E86A86" stroke-width="2.5" fill="none" stroke-linecap="round"/><ellipse cx="${X + 20}" cy="${Y + 25}" rx="11" ry="8" fill="#A79FB5" stroke="#2B1F35" stroke-width="2.5"/>` +
      `<circle cx="${X + 27}" cy="${Y + 16}" r="4.5" fill="#F2A3B5" stroke="#2B1F35" stroke-width="2"/><circle cx="${X + 28}" cy="${Y + 24}" r="1.8" fill="#2B1F35"/><circle cx="${X + 32}" cy="${Y + 27}" r="1.6" fill="#E86A86"/></g>`; },
  doughSvg(d, T){ const X = d[0] * T, Y = d[1] * T, up = d[2];
    return `<ellipse cx="${X + 20}" cy="${Y + 30}" rx="15" ry="5" fill="#B07B55" stroke="#2B1F35" stroke-width="2.5"/><path d="M${X + 5} ${Y + 29} q15 10 30 0 v-4 h-30 z" fill="#FFFFFF" stroke="#2B1F35" stroke-width="2.5"/><path d="M${X + 8} ${Y + 31} h24" stroke="#8FC9E8" stroke-width="2.5"/>` +
      (up ? `<path d="M${X + 7} ${Y + 25} q-2 -16 13 -17 q15 1 13 17 z" fill="#F0C27A" stroke="#2B1F35" stroke-width="2.5"/><path d="M${X + 14} ${Y + 6} q3 -4 0 -7 M${X + 24} ${Y + 6} q3 -4 0 -7" stroke="#fff" stroke-width="2" fill="none" opacity=".8"/>`
          : `<path d="M${X + 7} ${Y + 25} q13 -13 26 0 z" fill="#F7E6C4" stroke="#2B1F35" stroke-width="2.5"/>`); },
  renderPuzzle(){
    const P = this.pz, st = P.st, L = P.L, T = 40, opts = Puzzle.options(st), inner = P.inner, b = L.building, info = BUILDING_INFO[b];
    const tgt = opts.filter(o => o.x != null);
    const svg = [`<svg viewBox="0 0 ${st.P.w * T} ${st.P.h * T}" xmlns="http://www.w3.org/2000/svg">`];
    for (let y = 0; y < st.P.h; y++) for (let x = 0; x < st.P.w; x++){
      const c = Puzzle.tile(st, x, y);
      svg.push(this.tileSvg(b, c === 'G' ? '.' : c, x * T, y * T, T));
      if (Puzzle.nearGuard(st, x, y) && Puzzle.walk(c)) svg.push(`<rect x="${x * T + 1}" y="${y * T + 1}" width="${T - 2}" height="${T - 2}" fill="#E86A86" opacity=".22"/>`);
    }
    if (!st.away){ const [gx, gy] = st.guard, X = gx * T, Y = gy * T;
      svg.push(`<ellipse cx="${X + 20}" cy="${Y + 23}" rx="15" ry="14" fill="#8C82A3" stroke="#2B1F35" stroke-width="2.5"/><path d="M${X + 11} ${Y + 20} q3 2 6 0 M${X + 23} ${Y + 20} q3 2 6 0" stroke="#2B1F35" stroke-width="2" fill="none"/><path d="M${X + 18} ${Y + 25} l2 3 l2 -3z" fill="#F5C04A"/><text x="${X + 30}" y="${Y + 9}" font-size="11" font-weight="900" fill="#5B4BC4">z</text>`); }
    st.dough.forEach(d => svg.push(this.doughSvg(d, T)));
    st.rats.forEach(r => svg.push(this.ratSvg(r[0], r[1], T)));
    st.goods.forEach(g => svg.push(this.goodSvg(g[0], g[1], T)));
    st.keys.forEach(([kx, ky]) => svg.push(`<g transform="translate(${kx * T + 20} ${ky * T + 20})" pointer-events="none"><circle cx="-6" cy="0" r="6" fill="none" stroke="#2B1F35" stroke-width="5"/><circle cx="-6" cy="0" r="6" fill="none" stroke="#F5C04A" stroke-width="3"/><path d="M0 0 h12 M8 0 v6 M12 0 v5" stroke="#2B1F35" stroke-width="5" stroke-linecap="round"/><path d="M0 0 h12 M8 0 v6 M12 0 v5" stroke="#F5C04A" stroke-width="2.5" stroke-linecap="round"/></g>`));
    if (L.patrol && !st.away) L.patrol.forEach(([px, py], i) => { if (L.patrol.findIndex(q => q[0] === px && q[1] === py) === i) svg.push(`<g opacity=".35" pointer-events="none"><circle cx="${px * T + 15}" cy="${py * T + 26}" r="3" fill="#6E6480"/><circle cx="${px * T + 25}" cy="${py * T + 20}" r="3" fill="#6E6480"/></g>`); });
    st.stalls.forEach((m, i) => { if (m[2]) svg.push(this.goodSvg(m[0], m[1], T, .8, i % 4).replace('translate(' + (m[0] * T + 20) + ' ' + (m[1] * T + 22), 'translate(' + (m[0] * T + 20) + ' ' + (m[1] * T + 26))); });
    for (const o of tgt){ const hm = P.hintMove && P.hintMove.x === o.x && P.hintMove.y === o.y;
      svg.push(`<rect x="${o.x * T + 4}" y="${o.y * T + 4}" width="${T - 8}" height="${T - 8}" rx="8" fill="none" stroke="${hm ? '#E86A86' : '#3FA885'}" stroke-width="${hm ? 4 : 3}" stroke-dasharray="${hm ? '' : '5 4'}"/>`); }
    st.cats.forEach((c, i) => { const v = playerView(P.cats[i]), on = i === st.a;
      const catSvg = drawCat(v.pheno, v.seed, { char: v.char, rarity: v.rarity.tier, uid: 'pz' + i }).replace('<svg ', `<svg x="${c.x * T - 4}" y="${c.y * T - 8}" width="${T + 8}" height="${T + 8}" `);
      svg.push(`<g class="pzcat${on ? ' on' : ''}" data-i="${i}" opacity="${on || st.cats.length === 1 ? 1 : .7}">`, st.cats.length > 1 && on ? `<ellipse cx="${c.x * T + 20}" cy="${c.y * T + 36}" rx="15" ry="4" fill="#3FA885" opacity=".6"/>` : '', catSvg, '</g>'); });
    st.cats.forEach(c => { for (let k = 0; k < (c.carry || 0); k++) svg.push(this.goodSvg(c.x, c.y, T, .55, k + 1).replace(/translate\([^)]*\)/, `translate(${c.x * T + 30 - k * 9} ${c.y * T + 4})`)); });
    svg.push('</svg>');
    const board = el('div', { class: 'board' }); board.innerHTML = svg.join('');
    board.firstChild.addEventListener('click', e => {
      const r = board.firstChild.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / r.width * st.P.w), y = Math.floor((e.clientY - r.top) / r.height * st.P.h);
      const order = ['drop', 'unlock', 'move', 'push', 'shove', 'jump', 'smother', 'fluff', 'search'], o = tgt.filter(o => o.x === x && o.y === y).sort((a, b) => order.indexOf(a.t) - order.indexOf(b.t))[0];
      if (o) return this.puzzleDo(o);
      const other = st.cats.findIndex((c, i) => i !== st.a && c.x === x && c.y === y); if (other >= 0) this.puzzleDo({ t: 'switch' }); });
    const chips = el('div', { class: 'chips' });
    P.acts.forEach((acts, i) => { const d = acts.map(a => info.traits[a]).filter(Boolean);
      const who = P.cats.length > 1 ? P.cats[i].name + ': ' : '';
      if (d.length && who) chips.append(el('span', { class: 'chip', text: who + acts.filter(a => info.traits[a]).map(a => info.traits[a].split(':')[0]).filter((x, j, A) => A.indexOf(x) === j).join(', ') }));
      else if (d.length) d.forEach(t => chips.append(el('span', { class: 'chip', text: t })));
      else chips.append(el('span', { class: 'chip', text: who + 'особых черт для этого места нет — пойдёт длинным путём' })); });
    const btns = el('div', { class: 'row' }), lbl = { meow: 'Мяукнуть', knock: 'Столкнуть книгу', scare: 'МЯУ на крыс', warm: 'Согреть тесто', switch: '' };
    opts.filter(o => o.x == null).forEach(o => btns.append(el('button', { class: 'btn small' + (P.hintMove && P.hintMove.t === o.t ? '' : ' alt'),
      text: o.t === 'switch' ? `Ходит ${P.cats[st.a].name} ⇄ ${P.cats[1 - st.a].name}` : lbl[o.t], onclick: () => this.puzzleDo(o) })));
    btns.append(el('button', { class: 'btn small alt', text: P.hint < 3 ? `Подсказка ${P.hint + 1}/3` : 'Подсказки', onclick: () => this.puzzleHint() }),
      el('button', { class: 'btn small alt', text: 'Заново', onclick: () => { P.st = Puzzle.init(L, P.acts); P.hintMove = null; this.renderPuzzle(); } }),
      el('button', { class: 'btn small alt', text: 'Выйти', onclick: () => { P.wrap.remove(); this.pz = null; this.refresh(); } }));
    const hintText = P.hint >= 1 ? el('div', { class: 'coach' }, el('div', { text: P.hint >= 2 ? L.hints[1] : L.hints[0] })) : null;
    const keyTxt = st.P.keys.length ? ` Ключей в лапах: ${st.held}.` : '';
    const status0 = st.stalls.length ? `Прилавков заполнено: ${st.stalls.filter(m => m[2]).length} из ${st.stalls.length}. В лапах: ${Puzzle.cur(st).carry || 0} из ${Puzzle.carryCap(Puzzle.cur(st))}.` : st.rats.length ? `Крыс осталось: ${st.rats.length}.` : st.dough.length ? `Тесто подошло: ${st.dough.filter(d => d[2]).length} из ${st.dough.length}.` : st.away && st.P.guard ? 'Сторож ушёл пить чай.' : '';
    inner.replaceChildren(...[
      el('div', { class: 'hdr' + (P.cats.length > 1 ? ' two' : '') }, ...P.cats.map(c => this.catArt(c, 'pa')), el('div', {}, el('div', { class: 'nm', text: `${BUILDINGS[b]}: ${L.hard ? 'Сложно · ' : ''}${L.name}` }), el('div', { class: 'muted', text: L.intro }))),
      el('div', { class: 'muted', style: 'margin:6px 0', text: `${info.goal} Ходов: ${st.moves}. ★★★ — до ${L.par[3]} ходов, ★★ — до ${L.par[2]}, ★ — любой путь. Нажимай на клетки в зелёной рамке.` +
        (P.cats.length > 1 ? ' Переключайся между котами кнопкой или касанием кота — это бесплатно.' : '') }),
      chips, board, (status0 || keyTxt) ? el('div', { class: 'muted', text: (status0 || '') + keyTxt }) : null, btns, hintText].filter(Boolean));
  },
  puzzleDo(o){
    const P = this.pz, C = Puzzle.cur(P.st), fx = C.x, fy = C.y, ai = P.st.a, ev = Puzzle.apply(P.st, o); P.hintMove = null;
    const say = { key: 'Ключ! Теперь можно открыть дверь.', unlock: 'Щёлк! Дверь открыта.', pick: 'Взял товар!', drop: 'Товар на прилавке. Покупатели уже выстраиваются.', meow: 'МЯУ! Сторож проснулся и ушёл пить чай.', knock: 'Бум! Книга упала, сторож пошёл разбираться — и заодно пить чай.', smother: 'Пф-ф. Свеча погасла от смущения.',
      search: 'Тут потайной ход!', catch: 'Поймал!', fluff: 'Кот сел на тесто. Тесто подошло от уюта.', warm: 'Тёплый кот обнял миски — тесто пыхтит и поднимается.',
      scare: 'МЯУ! Крысы бросились наутёк — прямо до первого препятствия.', pull: 'Тесто прилипло и едет следом.', shove: 'Ух! Сильный кот сдвинул ящик.' };
    if (ev === 'meow' || ev === 'scare') Sound.catMeow(P.cats[ai], 1.2);
    else Sound.play(ev === 'woke' ? 'woke' : ev === 'catch' || ev === 'pick' ? 'pop' : ev === 'drop' ? 'coin' : ev === 'key' ? 'star' : ev === 'unlock' ? 'chime' : o.t === 'jump' ? 'pop' : ev === 'knock' ? 'soft' : ev === 'switch' ? 'blip' : ev === 'fluff' || ev === 'warm' ? 'chime' : 'step');
    if (ev === 'woke') this.toast(P.st.rule === 'hush' ? 'Сторож проснулся от подозрительной тишины и отнёс кота ко входу. Топай погромче!' : 'Сторож проснулся, вздохнул и отнёс кота ко входу. И снова уснул.');
    else if (say[ev]) this.toast(say[ev]);
    const moved = ev !== 'woke' && (fx !== C.x || fy !== C.y), hopH = o.t === 'jump' ? 30 : 10;
    // Кот прыгает в новую клетку по дуге; после «сторож отнёс ко входу» — мягко появляется.
    const animCat = () => { const g = P.inner.querySelector(`.pzcat[data-i="${ai}"]`); if (!g || ev === 'switch') return;
      if (ev === 'woke'){ g.setAttribute('opacity', '0'); return Juice.tween(500, e => g.setAttribute('opacity', e.toFixed(2))); }
      if (!moved) return Juice.tween(380, (_, k) => g.setAttribute('transform', `translate(0 ${(-8 * Math.sin(Math.PI * k)).toFixed(1)})`), Ease.linear);
      const dx = (fx - C.x) * 40, dy = (fy - C.y) * 40; g.setAttribute('transform', `translate(${dx} ${dy})`);
      Juice.tween(o.t === 'jump' ? 420 : 240, (e, k) => g.setAttribute('transform', `translate(${(dx * (1 - e)).toFixed(1)} ${(dy * (1 - e) - hopH * Math.sin(Math.PI * k)).toFixed(1)})`), Ease.inOut); };
    if (ev === 'catch'){ const b = P.inner.querySelector('.board svg'); if (b){ const r = b.getBoundingClientRect(); FX.sparkle(r.left + (C.x + .5) / P.st.P.w * r.width, r.top + (C.y + .5) / P.st.P.h * r.height, 8, 24); } }
    if (ev !== 'win'){ this.renderPuzzle(); animCat(); return; }
    const stars = Puzzle.stars(P.L, P.st.moves), info = BUILDING_INFO[P.L.building];
    this.renderPuzzle(); animCat(); Sound.play('fanfare'); FX.burst(innerWidth / 2, innerHeight / 3, 26);
    const res = Orders.finishPuzzle({ levelId: P.levelId, catIds: P.cats.map(c => c.id), ...P.ctx }, stars);
    if (res.coins){ const b = P.inner.querySelector('.board'); if (b){ const [x, y] = Juice.center(b); FX.coinsTo(x, y, Math.min(10, 3 + Math.round(res.coins / 10))); } }
    const st = el('div', { class: 'stars' }); for (let i = 1; i <= 3; i++) st.append(el('span', { class: i <= stars ? '' : 'off', text: '★' }));
    // Звёзды выскакивают по одной, каждая со звоном и искрами
    [...st.children].forEach((sp, i) => { sp.style.transform = 'scale(0)';
      setTimeout(() => { Juice.appear(sp, 0, 500); if (i < stars){ Sound.play('star'); const [x, y] = Juice.center(sp); FX.sparkle(x, y, 6, 24); } }, 700 + i * 320); });
    if (res.gift && res.gift.cat) setTimeout(() => Sound.catMeow(res.gift.cat), 1800); // подарок-кот: одно мяуканье
    const names = res.moved.map(c => c.name).join(' и ');
    const msg = [`Ходов: ${P.st.moves}.`, res.coins ? `+${res.coins} монет.` : '', res.kind === 'weekly' ? 'Странный заказ недели выполнен!' : '',
      names ? `${names} теперь ${res.moved.length > 1 ? 'работают' : 'работает'} ${info.job} и ${res.moved.length > 1 ? 'живут' : 'живёт'} в городе.` : '',
      res.kind === 'order' && !res.moved.length && Places.freeAt(P.L.building) < 1 ? 'В здании нет свободных рабочих мест, поэтому кот вернулся домой.' : '',
      Orders.giftText(res.gift),
      stars < 3 ? 'Есть путь короче — может, другой кот или подсказка помогут?' : 'Изящно!'].filter(Boolean).join(' ');
    const tutDone = S.flags.tutorial === TUTORIAL.done && !S.flags.tutShown;
    P.inner.append(el('div', { class: 'box', style: 'text-align:center' }, el('h3', { text: info.win }), st, el('p', { text: msg }),
      tutDone ? el('div', { class: 'reveal', text: TUTORIAL.say.done }) : null,
      el('div', { class: 'row' }, el('button', { class: 'btn', text: 'Готово', onclick: () => { P.wrap.remove(); this.pz = null; this.show('home'); } }))));
    if (tutDone){ S.flags.tutShown = 1; Save.schedule(); }
    P.inner.lastChild.scrollIntoView({ behavior: 'smooth' });
  },
  puzzleHint(){ const P = this.pz; P.hint = Math.min(3, P.hint + 1);
    if (P.hint === 3){ const sol = Puzzle.solve(P.L, P.acts, P.st); P.hintMove = sol ? sol.path[0] : null;
      this.toast(!sol ? 'Отсюда не выйдет — нажми «Заново».' : P.hintMove.x != null ? 'Первый ход подсвечен розовым' : 'Подсказка: нажми кнопку, выделенную ярко'); }
    this.renderPuzzle(); },
  /** Всплывающие сообщения: по одному, по очереди, над нижним меню (одинаковые подряд не повторяются). */
  _tq: [],
  toast(msg){ msg = String(msg == null ? '' : msg); if (!msg) return; const q = this._tq;
    if (q[q.length - 1] === msg || (this._tnow === msg && !q.length)) return; if (q.length >= 4) q.shift(); q.push(msg); if (!this._tbusy) this._tnext(); },
  _tnext(){ if (this._tq.length && (FX._celN > 0 || document.querySelector('.celebrate'))){ this._tbusy = true; clearTimeout(this._tt); this._tt = setTimeout(() => this._tnext(), 400); return; } // во время праздника сообщения ждут
    const t = $('#toast'), msg = this._tq.shift(); if (!t || msg == null){ this._tbusy = false; this._tnow = null; return; }
    this._tbusy = true; this._tnow = msg; t.textContent = msg; t.classList.add('on'); const ms = Math.min(4200, 1600 + msg.length * 28);
    clearTimeout(this._tt); this._tt = setTimeout(() => { t.classList.remove('on'); this._tt = setTimeout(() => this._tnext(), 280); }, ms); },
  /** Экран восстановления: показывается вместо игры, если сохранение не читается. */
  recovery(reason, newer){
    Save.broken = true;
    const s = $('#scr-home'); document.querySelectorAll('.screen').forEach(x => x.classList.remove('on')); s.classList.add('on');
    const box = el('div', { class: 'placeholder', style: 'color:var(--ink);text-align:left' });
    box.append(el('h2', { text: 'Ой, сохранение потерялось в коробке' }), el('p', { text: reason }));
    if (!newer){
      Save.readBackups().forEach((b, i) => box.append(el('button', { class: 'btn', text: `Восстановить копию ${i + 1} (${new Date(b.at).toLocaleString('ru-RU')})`, onclick: () => {
        const r = Save.parseRaw(b.raw); if (r.error) return UI.toast('Эта копия тоже не читается: ' + r.error);
        Save.writeState(r.state); location.reload(); } })));
      const ta = el('textarea', { placeholder: 'Вставь сюда код сохранения (MURSAVE1…)' });
      box.append(el('p', { text: 'Или вставь ранее сохранённый код:' }), ta, el('button', { class: 'btn', text: 'Загрузить код', onclick: () => {
        try { Save.importCode(ta.value); location.reload(); } catch (e) { UI.toast(e instanceof CodeError ? e.message : 'Код не подошёл'); } } }));
      box.append(el('p', { text: 'Начать заново можно, но старое сохранение будет убрано в резервную копию:' }),
        el('button', { class: 'btn alt', text: 'Начать заново', onclick: () => {
          if (!confirm('Точно начать заново? Старое сохранение останется в резервной копии.')) return;
          let raw = null; try { raw = localStorage.getItem(KEYS.save); } catch {}
          Save.pushBackup(raw, 'перед новой игрой'); Save.writeState(newState()); location.reload(); } }));
    } else box.append(el('button', { class: 'btn', text: 'Обновить страницу', onclick: () => location.reload() }));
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
