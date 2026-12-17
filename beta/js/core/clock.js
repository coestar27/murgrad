/* Эмбиент: дождь включается погодой (этап 6). Идёт по шине музыки. */
/* Дополнение 3: часы игрового дня. Раз в 5 секунд сверяют фазу (Town.phase) и при смене плавно обновляют только то, что видно:
   город — сменой data-time (CSS-переменные света плавно перетекают, см. @property), комнату — перерисовкой фона один раз
   и растворением старой картинки поверх новой (opacity). Скрытая вкладка — проверка пропускается. В сохранение пишется
   только выбор игрока: S.settings.dayMode (необязательное поле; нет поля — «Авто»). */
/* Качество графики: «Красиво» или «Экономно». В сохранение пишется только явный выбор игрока: S.settings.gfx ('nice' | 'eco',
   необязательное поле). Без выбора — «Красиво», а при системной настройке «уменьшить движение» — «Экономно».
   Экономно: меньше частиц, без бесконечных анимаций декора (кроны, блики, огоньки, дым), снег одним слоем. Видно через body.eco. */
const Gfx = {
  MODES: ['nice', 'eco'],
  chosen(){ const g = S && S.settings && S.settings.gfx; return this.MODES.includes(g) ? g : null; },
  mode(){ return this.chosen() || (DayClock.reduced() ? 'eco' : 'nice'); },
  eco(){ return this.mode() === 'eco'; },
  maxParticles(){ return this.eco() ? 16 : 40; },
  set(m){ if (!S) return this.mode(); if (this.MODES.includes(m)) S.settings.gfx = m; else delete S.settings.gfx; Save.schedule(); this.apply(); return this.mode(); },
  apply(){ if (typeof document !== 'undefined' && document.body){ document.body.classList.toggle('eco', this.eco()); document.body.classList.toggle('bigtext', !!(S && S.settings && S.settings.bigText === true)); } }, // пункт 13: и «Крупный текст»
  /** Пауза всех CSS-анимаций, пока вкладка скрыта (JS-анимации на requestAnimationFrame браузер и так останавливает). */
  watch(){ const f = () => document.body.classList.toggle('hid', document.hidden); document.addEventListener('visibilitychange', f); f();
    if (typeof matchMedia === 'function'){ const q = matchMedia('(prefers-reduced-motion: reduce)'); (q.addEventListener ? q.addEventListener('change', () => this.apply()) : q.addListener && q.addListener(() => this.apply())); }
    this.apply(); },
};
const DayClock = {
  cur: null, timer: 0,
  mode(){ const m = S && S.settings && S.settings.dayMode; return isPhase(m) ? m : 'auto'; },
  /** 'auto' или фаза. Возвращает установленный режим. */
  set(m){ if (!S) return 'auto'; if (isPhase(m)) S.settings.dayMode = m; else delete S.settings.dayMode; Save.schedule(); this.apply(true); return this.mode(); },
  /** Кнопка в шапке: следующая фаза по кругу (ручной режим). */
  next(){ const p = Town.phase(); return this.set(PHASE_IDS[(PHASE_IDS.indexOf(p) + 1) % PHASE_IDS.length]); },
  start(){ this.cur = Town.phase(); clearInterval(this.timer); this.timer = setInterval(() => { if (!document.hidden) this.apply(false); }, 5000); this.icon(); },
  reduced(){ return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches; },
  /** Сверить фазу; при смене — обновить видимое. instant — по нажатию игрока (переход короче). */
  apply(instant){ const p = Town.phase(); this.icon(); if (p === this.cur) return false; this.cur = p;
    if (typeof UI === 'undefined' || !UI._ready) return true;
    const fade = this.reduced() ? 0 : instant ? 1.2 : CONFIG.dayCycle.fadeSec;
    document.querySelectorAll('.townmap').forEach(w => { w.style.setProperty('--fade', fade + 's'); w.dataset.time = p; this.fadeTown(w, p, fade); });
    document.querySelectorAll('.daychip').forEach(c => { c.textContent = c.textContent.replace(/^(Утро|День|Закат|Ночь)/, TIME_NAMES[p]); });
    if (UI.current === 'home' && !(UI.deco && UI.deco.edit)) this.fadeRoom(fade);
    return true; },
  /** Город: свет новой фазы — отдельный слой; старый и новый слои плавно меняют только opacity (город не перерисовывается). */
  fadeTown(w, p, fade){ // волна 2: у каждого листа карты свой слой света
    const T0 = performance.now(), dur = fade * 1000;
    for (const sh of w.querySelectorAll('.tsheet')){ const olds = [...sh.querySelectorAll('.tlight')];
      const tmp = document.createElement('div'); tmp.innerHTML = TOWN_MAP.lightFor(p, sh.dataset.s); const fresh = tmp.firstElementChild; if (!fresh) continue;
      fresh.style.transitionDuration = fade + 's'; sh.append(fresh);
      if (!fade){ olds.forEach(o => o.remove()); continue; }
      if (typeof fresh.animate === 'function'){ this.fadeSheet(sh, fresh, olds, T0, dur); continue; }
      fresh.style.opacity = '0'; void fresh.getBoundingClientRect();
      requestAnimationFrame(() => { fresh.style.opacity = '1'; olds.forEach(o => { o.style.transitionDuration = fade + 's'; o.style.opacity = '0'; }); });
      setTimeout(() => olds.forEach(o => o.remove()), fade * 1000 + 300); } },
  /** Игра 5: плавная смена света на одном листе — анимацией браузера (её ведёт видеокарта). Лист за краем экрана (.off) стоит на паузе:
      там анимация не может уйти в видеокарту и стоила главному потоку ~60% (×4). Лист показался — анимация догоняет общее время (sync), без шва между листами. */
  fadeSheet(sh, fresh, olds, T0, dur){ const ease = 'ease-in-out', A = [];
    for (const o of olds){ const v = +getComputedStyle(o).opacity; o.getAnimations().forEach(a => a.cancel()); o.style.transition = 'none'; o.style.opacity = '0';
      A.push(o.animate([{ opacity: v }, { opacity: 0 }], { duration: dur, easing: ease })); }
    fresh.style.transition = 'none'; fresh.style.opacity = '1'; A.push(fresh.animate([{ opacity: 0 }, { opacity: 1 }], { duration: dur, easing: ease }));
    const F = sh._fade = { A, T0, dur, sync: on => { for (const a of A){ if (on){ a.currentTime = Math.min(dur, performance.now() - F.T0); a.play(); } else a.pause(); } } };
    if (sh.classList.contains('off')) F.sync(false);
    setTimeout(() => { olds.forEach(o => o.remove()); A.forEach(a => a.cancel()); if (sh._fade === F) delete sh._fade; }, dur + 300); },
  /** Комната дома: новая картинка фазы строится один раз, старая растворяется поверх неё. */
  fadeRoom(fade){ const room = document.querySelector('#scr-home .room'); if (!room) return;
    const olds = [...room.querySelectorAll('svg.rm')], old = olds[0], fresh = UI.roomBlock().find(n => n.classList && n.classList.contains('room')); if (!fresh) return;
    room.replaceWith(fresh); if (!old || !fade) return;
    const ghost = el('div', { class: 'phasefade' }); ghost.style.animationDuration = fade + 's'; ghost.append(...olds); fresh.append(ghost);
    ghost.addEventListener('animationend', () => ghost.remove(), { once: true }); setTimeout(() => ghost.remove(), fade * 1000 + 500); },
  ICONS: {
    morning: '<path d="M3 17 H21" stroke="#2B1F35" stroke-width="2" stroke-linecap="round"/><path d="M6.5 17 A5.5 5.5 0 0 1 17.5 17 Z" fill="#FFB86B" stroke="#2B1F35" stroke-width="2" stroke-linejoin="round"/><path d="M12 6.5 V8.5 M5.8 9.6 L7.2 11 M18.2 9.6 L16.8 11" stroke="#2B1F35" stroke-width="2" stroke-linecap="round"/>',
    day: '<circle cx="12" cy="12" r="4.6" fill="#F5C04A" stroke="#2B1F35" stroke-width="2"/><path d="M12 2.8 V5 M12 19 V21.2 M2.8 12 H5 M19 12 H21.2 M5.5 5.5 L7 7 M17 17 L18.5 18.5 M18.5 5.5 L17 7 M7 17 L5.5 18.5" stroke="#2B1F35" stroke-width="2" stroke-linecap="round"/>',
    sunset: '<path d="M3 15 H21" stroke="#2B1F35" stroke-width="2" stroke-linecap="round"/><path d="M6.5 15 A5.5 5.5 0 0 1 17.5 15 Z" fill="#F08A4B" stroke="#2B1F35" stroke-width="2" stroke-linejoin="round"/><path d="M6 19 H18 M9 22 H15" stroke="#E86A86" stroke-width="2" stroke-linecap="round"/>',
    night: '<path d="M15.5 3.5 A8.5 8.5 0 1 0 20.5 15 A7 7 0 0 1 15.5 3.5 Z" fill="#C9B8F0" stroke="#2B1F35" stroke-width="2" stroke-linejoin="round"/><circle cx="18" cy="6" r="1.2" fill="#2B1F35"/><circle cx="20.5" cy="10" r=".9" fill="#2B1F35"/>' },
  /** Кнопка в шапке: значок текущей фазы; «А» — смена суток идёт сама. */
  icon(){ const b = document.getElementById('daybtn'); if (!b) return; const p = Town.phase(), auto = this.mode() === 'auto';
    b.innerHTML = `<svg viewBox="0 0 24 24">${this.ICONS[p]}</svg>` + (auto ? ('<i class="dauto">' + Tr('А') + '</i>') : '');
    b.setAttribute('aria-label', Tr(`Время суток: {a}{b}. Нажми — следующее, держи — снова смена суток`, { a: TIME_NAMES[p], b: auto ? Tr(' (смена суток)') : Tr(' (выбрано вручную)') }));
    b.classList.toggle('hidden', !(typeof UI !== 'undefined' && (UI.current === 'home' || UI.current === 'town'))); },
};
const Ambient = {
  purrAt: 0, rainNodes: null,
  tick(){
    if (!Music.want()) { if (this.rainNodes) this.rain(false); return; }
    const now = Date.now();
    // коты сами не мурчат: звуки котов — только в ответ на действие игрока
  },
  /** Шум дождя (вкл/выкл). */
  rain(on){
    if (!on){ if (this.rainNodes){ const [s, g] = this.rainNodes; g.gain.setTargetAtTime(0, Sound.ctx.currentTime, .4); setTimeout(() => s.stop(), 2000); this.rainNodes = null; } return; }
    if (this.rainNodes || !Music.want()) return;
    const c = Sound.ctx, s = c.createBufferSource(); s.buffer = Sound.noise(); s.loop = true;
    const hp = c.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
    const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200;
    const g = c.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(.1, c.currentTime, 1.5); // тихий, убаюкивающий дождик
    s.connect(hp).connect(lp).connect(g).connect(Sound.music); s.start();
    this.rainNodes = [s, g];
  },
};

