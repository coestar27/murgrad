/* Настройки, сохранение, коды котов и инструменты разработчика. Пункт 19: вынесено из ui.js без изменений поведения. Тексты игрока — только через textContent. */
Object.assign(UI, {
  /** Плашка «Режим разработчика» вверху экрана: быстрые кнопки и «Выключить» (прогресс не откатывается). */
  devBar(){ const bar = $('#devbar'); if (!bar) return; const on = Dev.on(); bar.classList.toggle('hidden', !on); if (!on){ bar.replaceChildren(); return; }
    const sel = el('select', { style: 'font-size:12px;border-radius:8px' }); RARITY.tiers.forEach(t => sel.append(el('option', { value: t.id, text: t.name })));
    sel.value = 'legendary';
    bar.replaceChildren(el('span', { text: Tr('🛠 Режим разработчика') }),
      el('button', { class: 'btn small', text: '+10 000', onclick: () => { Dev.coins(); this.refresh(); } }),
      el('button', { class: 'btn small', text: Tr('+уровень'), onclick: () => { Dev.level(); this.refresh(); } }), sel,
      el('button', { class: 'btn small', text: Tr('Выдать кота'), onclick: () => { const r = Dev.giveCat(sel.value); if (!r) return;
        this.toast(r.where === 'home' ? Tr(`{name} ({a}) уже дома 🛠`, { name: r.cat.name, a: RARITY.tiers.find(t => t.id === sel.value).name.toLowerCase() }) : Tr(`{name} ждёт у порога: дома нет места 🛠`, { name: r.cat.name })); this.refresh(); } }),
      el('button', { class: 'btn small', text: Holiday.force ? Tr('🎄 Выключить праздник') : Tr('🎄 Включить праздник сейчас'), onclick: () => { const on = Dev.holiday();
        this.devBar(); this.refresh(); this.toast(on ? Tr('🎄 Праздник включён до перезагрузки страницы (в сохранение не пишется)') : Tr('Праздник выключен: снова по календарю')); } }),
      Holiday.on() ? el('button', { class: 'btn small', text: Tr(`🎁 Ещё подарок ({a}/{gifts})`, { a: Math.min(MYTHS.snow.gifts, Holiday.giftsThisSeason()), gifts: MYTHS.snow.gifts }), onclick: () => { Dev.giftAgain(); this.devBar(); this.refresh(); this.toast(Tr('Под ёлкой снова лежит подарок 🛠')); } }) : el('span', { text: '' }),
      el('button', { class: 'btn small alt', text: Tr('Выключить'), onclick: () => { Dev.disable(); this.devBar(); this.toast(Tr('Режим разработчика выключен. Всё открытое и полученное осталось.')); this.refresh(); } }),
      el('span', { id: 'devmeter', style: 'font:800 12px/1.2 ui-monospace,monospace;background:#2B1F35;color:#FFF8E6;padding:3px 7px;border-radius:8px', text: 'FPS …' }));
    this.devMeter(); },
  /** Счётчик для разработчика: кадры в секунду и число SVG-элементов в видимых картинках (раз в секунду, в скрытой вкладке спит). */
  devMeter(){ if (this._meter) return; let n = 0, t0 = performance.now();
    const svgCount = () => { let vis = 0, all = 0; const H = innerHeight;
      for (const s of document.querySelectorAll('.screen.on svg, .sheet svg, .celebrate svg')){ if (s.parentElement && s.parentElement.closest('svg')) continue; const k = s.getElementsByTagName('*').length; all += k;
        const r = s.getBoundingClientRect(); if (r.width && r.bottom > 0 && r.top < H) vis += k; } return [vis, all]; };
    const f = t => { const m = document.getElementById('devmeter'); if (!m || !Dev.on()){ this._meter = 0; return; } n++;
      if (t - t0 >= 1000){ const [vis, all] = svgCount(); const anims = document.getAnimations().filter(a => a.playState === 'running').length, live = Anim.live();
        m.textContent = Tr(`FPS {a} · SVG на экране {vis} (всего {all}) · анимаций {anims} · котов в Anim {live}{b}`, { a: Math.round(n * 1000 / (t - t0)), vis, all, anims, live, b: Gfx.eco() ? Tr(' · эконом') : '' }); n = 0; t0 = t; }
      this._meter = requestAnimationFrame(f); };
    this._meter = requestAnimationFrame(f); },
  /** Настройки звука: выключатель, отдельные громкости музыки и звуков. */
  /** PNG-карточка записи альбома: картинка перерисовывается из фенотипа и seed, только видимое и заметка. */
  async albumCard(e){ const W = 720, H = 900, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const x = cv.getContext('2d'), F = (w, px) => `${w} ${px}px Nunito, system-ui, sans-serif`, INK = '#2E2340', OUT = THEME.outline;
    try { await document.fonts.load(F(900, 20)); } catch {}
    const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
    x.fillStyle = '#EEE9F6'; x.fillRect(0, 0, W, H); rr(24, 24, W - 48, H - 48, 34); x.fillStyle = '#FFF8E6'; x.fill(); x.lineWidth = 6; x.strokeStyle = OUT; x.stroke();
    x.fillStyle = '#5B4BC4'; x.font = F(900, 28); x.textAlign = 'left'; x.fillText(Tr('Летопись династии'), 60, 84);
    x.textAlign = 'right'; x.fillStyle = '#8C82A3'; x.font = F(800, 22); x.fillText(new Date(e.at).toLocaleDateString(I18N.locale()), W - 60, 84);
    const svg = drawCat(e.ph, e.s, { char: e.c, rarity: e.t, uid: 'alb', myth: e.m }).replace('<svg ', '<svg width="420" height="404" ');
    await new Promise(res => { const im = new Image(); im.onload = () => { x.drawImage(im, (W - 420) / 2, 110, 420, 404); res(); }; im.onerror = res; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
    x.textAlign = 'center'; x.fillStyle = INK; x.font = F(900, 48); x.fillText(e.n, W / 2, 570);
    x.fillStyle = '#E86A86'; x.font = F(900, 24); x.fillText(ALBUM_LABELS[e.k] || '', W / 2, 610);
    x.fillStyle = INK; x.font = F(700, 26); const words = String(Album.text(e)).split(' '); let line = '', y = 664;
    for (const w of words){ const t = line ? line + ' ' + w : w; if (x.measureText(t).width > W - 140 && line){ x.fillText(line, W / 2, y); y += 34; line = w; } else line = t; }
    if (line) x.fillText(line, W / 2, y);
    x.fillStyle = '#8C82A3'; x.font = F(800, 19); x.fillText(Tr('Мурград · coestar27.github.io/murgrad'), W / 2, H - 56);
    return cv; },
  /** «Начать сначала»: двойное подтверждение, резервная копия и предложение кода, затем снова обучение. Настройки звука и имя сохраняются. */
  openReset(){ let sh;
    sh = this.sheet(el('div', { class: 'title', text: Tr('Начать сначала?') }), el('div', { class: 'box' }, el('h3', { text: Tr('Все коты, дом и прогресс будут удалены.') }),
      el('p', { text: Tr('Перед сбросом игра сама сделает резервную копию на этом устройстве. Ещё надёжнее — сохранить резервный код: с ним игру можно вернуть где угодно.') })),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Сначала сохранить код'), onclick: () => { sh.close(); this.openSave(); } })),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Отмена'), onclick: () => sh.close() }),
        el('button', { class: 'btn', text: Tr('Да, удалить всё'), onclick: () => { sh.close(); this.openReset2(); } })));
  },
  openReset2(){ let sh;
    sh = this.sheet(el('div', { class: 'title', text: Tr('Точно-точно?') }), el('p', { style: 'text-align:center', text: Tr(`Котов в кошатнике и городе: {n}. Монет: {a}. После сброса начнётся обучение. Вернуть игру можно из резервной копии в «Резервный код и перенос».`, { n: Cats.list().length, a: Math.floor(S.coins) }) }),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Нет, оставить'), onclick: () => sh.close() }),
        el('button', { class: 'btn warn', text: Tr('Начать сначала'), onclick: () => { Save.reset(); location.reload(); } })));
  },
  openSettings(){
    const st = S.settings, upd = () => { Sound.unlock(); Sound.apply(); Save.schedule(); };
    const on = el('input', { type: 'checkbox' }); on.checked = !st.muted;
    on.addEventListener('change', () => { st.muted = !on.checked; upd(); if (on.checked) Sound.play('chime'); });
    // дополнение 3: «Праздничное оформление» — снег, ёлка, гирлянды и колпачки с 20 декабря по 14 января
    const holOn = el('input', { type: 'checkbox' }); holOn.checked = st.holiday !== false;
    holOn.addEventListener('change', () => { if (holOn.checked) delete st.holiday; else st.holiday = false; Save.schedule(); this.refresh(); Sound.play('tap'); });
    // дополнение 3: время суток — смена (авто) или выбранная фаза
    const daySel = el('select', { 'aria-label': Tr('Время суток'), style: 'font:inherit;font-size:15px;font-weight:800;padding:7px 10px;border:3px solid var(--outline);border-radius:12px;background:#fff;color:#2B1F35' }); [['auto', Tr('Смена (авто)')], ...PHASE_IDS.map(p => [p, TIME_NAMES[p]])].forEach(([v, t]) => daySel.append(el('option', { value: v, text: t })));
    daySel.value = DayClock.mode(); daySel.addEventListener('change', () => { DayClock.set(daySel.value); Sound.play('tap'); });
    // качество графики: «Красиво» / «Экономно» (для слабых телефонов и при «уменьшить движение»)
    const gfxSel = el('select', { 'aria-label': Tr('Качество графики'), style: daySel.getAttribute('style') }); [['nice', Tr('Красиво')], ['eco', Tr('Экономно')]].forEach(([v, t]) => gfxSel.append(el('option', { value: v, text: t })));
    // перевод: «Язык / Мова» — подпись на обоих языках, чтобы найти её в любом; смена языка сохраняет игру и перезапускает её
    /*i18n-off*/ const langSel = el('select', { 'aria-label': I18N.lang === 'uk' ? 'Мова / Язык' : 'Язык / Мова', style: daySel.getAttribute('style') }); /*i18n-on*/ Object.entries(LANGS).forEach(([v, t]) => langSel.append(el('option', { value: v, text: t })));
    langSel.value = I18N.lang; langSel.addEventListener('change', () => { Sound.play('tap'); I18N.set(langSel.value); });
    gfxSel.value = Gfx.mode(); gfxSel.addEventListener('change', () => { Gfx.set(gfxSel.value); Sound.play('tap'); if (this.current === 'town') this.renderTown(); });
    const range = (key, test) => { const r = el('input', { type: 'range', min: '0', max: '1', step: '0.05' }); r.value = String(st[key]);
      r.addEventListener('input', () => { st[key] = Math.min(1, Math.max(0, Number(r.value) || 0)); upd(); });
      r.addEventListener('change', test); return r; };
    const nameIn = el('input', { class: 'name', maxlength: String(CONFIG.limits.owner), placeholder: Tr('например, Котолюб'), value: S.playerName });
    nameIn.addEventListener('change', () => { S.playerName = sanitizeText(nameIn.value, CONFIG.limits.owner); nameIn.value = S.playerName; Save.schedule(); this.toast(Tr('Имя сохранено: ') + (S.playerName || Tr('друг'))); });
    // дополнение 2: код разработчика (в файле хранится только его хеш)
    const devIn = el('input', { class: 'name', maxlength: '40', placeholder: Tr('Код разработчика'), autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' });
    const devBox = el('div', { class: 'box' });
    const devFill = () => devBox.replaceChildren(...(Dev.on()
      ? [el('h3', { text: Tr('🛠 Режим разработчика включён') }), el('p', { class: 'muted', text: Tr('Плашка вверху экрана: +10 000 монет, выдать кота нужной редкости, выключить. Все здания и комнаты открыты, котята растут мгновенно. Коты, полученные сейчас, помечены 🛠.') }),
        el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Выключить режим'), onclick: () => { Dev.disable(); this.devBar(); devFill(); this.refresh(); this.toast(Tr('Режим разработчика выключен. Прогресс остался.')); } }))]
      : [el('h3', { text: Tr('Код разработчика') }), el('div', { class: 'setrow' }, devIn, el('button', { class: 'btn small', text: Tr('Ввести'), onclick: () => {
          const code = devIn.value; devIn.value = '';
          const got = Dev.cheat(code); if (got != null){ Sound.play('coin'); this.refresh(); return this.toast(Tr('🪙 +{a}! Тсс, это секрет.', { a: nw(got, 'монета', 'монеты', 'монет') })); }
          const r = Dev.enable(code); if (r.error){ Sound.play('soft'); return this.toast(Tr('Код не подошёл')); }
          Sound.play('fanfare'); this.devBar(); devFill(); this.refresh(); this.toast(Tr('🛠 Режим разработчика включён')); } }))]));
    devFill();
    const sh = this.sheet(el('div', { class: 'title', text: Tr('Настройки') }),
      el('div', { class: 'setrow' }, el('span', { text: Tr('Твоё имя') }), nameIn),
      el('p', { class: 'muted', style: 'margin-top:-6px', text: Tr('Им подписаны коты, которыми ты делишься: у друзей они гуляют по городу с подписью твоего имени.') }),
      el('h3', { text: Tr('Звук') }),
      el('label', { class: 'setrow' }, el('span', { text: Tr('Звук') }), on, el('em', { class: 'muted', text: Tr('включён') })),
      el('div', { class: 'setrow' }, el('span', { text: Tr('Музыка') }), range('music', () => {})),
      el('div', { class: 'setrow' }, el('span', { text: Tr('Звуки') }), range('sfx', () => Sound.meow())),
      el('p', { class: 'muted', text: Tr('На iPhone звук не слышен, если включён беззвучный режим (переключатель сбоку). Кнопка с динамиком в шапке быстро включает и выключает звук.') }),
      el('h3', { text: Tr('Время суток') }),
      el('div', { class: 'setrow' }, el('span', { text: Tr('Время суток') }), daySel),
      el('div', { class: 'setrow' }, el('span', { text: Tr('Качество графики') }), gfxSel),
      /*i18n-off*/ el('div', { class: 'setrow' }, el('span', { text: I18N.lang === 'uk' ? 'Мова / Язык' : 'Язык / Мова' }), langSel), /*i18n-on*/
      ...(typeof BigText !== 'undefined' ? [BigText.row()] : []), // пункт 13: «Крупный текст»
      ...(typeof Reveal !== 'undefined' ? [(() => { const fb = el('input', { type: 'checkbox' }); fb.checked = Reveal.fast(); fb.addEventListener('change', () => { if (fb.checked) st.fastBirth = true; else delete st.fastBirth; Save.schedule(); });
        return el('label', { class: 'setrow' }, el('span', { text: Tr('Быстрое рождение') }), fb, el('em', { class: 'muted', text: Tr('без знакомства по признакам') })); })()] : []), // Ядро 3
      el('p', { class: 'muted', text: Tr('«Экономно» — для слабых телефонов: меньше искр и меньше движения (деревья не качаются, огоньки не мигают). Если в телефоне включено «уменьшить движение», игра сама выбирает «Экономно».') }),
      el('p', { class: 'muted', text: Tr(`В Мурграде свои сутки: игровой день длится {a} — утро, день, закат и ночь сменяют друг друга плавно. Можно выбрать любое время насовсем — кнопкой с солнцем или луной в шапке дома и города (держи её, чтобы вернуть смену). На монеты, рост котят и подарки время суток не влияет.`, { a: nw(CONFIG.dayCycle.minutes, 'минута', 'минуты', 'минут') }) }),
      el('h3', { text: Tr('Праздники') }),
      el('label', { class: 'setrow' }, el('span', { text: Tr('Праздничное оформление') }), holOn, el('em', { class: 'muted', text: Holiday.inSeason() ? Tr('сейчас Новый год!') : Tr('с 20 декабря') })),
      el('p', { class: 'muted', text: Tr('С 20 декабря по 14 января в Мурграде снег, ёлка на площади и гирлянды. Новогодний декор, купленный в праздники, остаётся у тебя навсегда.') }),
      el('h3', { text: Tr('Сохранение') }),
      el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Скопировать резервный код'), onclick: async () => { const c = await Save.exportCode2(); S.lastExport = Date.now(); Save.schedule(); this.copyText(c); } }),
        el('button', { class: 'btn alt', text: Tr('Импорт сохранения'), onclick: () => { sh.close(); this.openSave(); } })),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Начать сначала'), onclick: () => { sh.close(); this.openReset(); } })),
      devBox,
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Мяу!'), onclick: () => Sound.meow() }),
        el('button', { class: 'btn', text: Tr('Готово'), onclick: () => sh.close() })));
    on.addEventListener('change', () => this.sndIcon());
    return sh;
  },
  /** Резервный код: экспорт, импорт с резервной копией текущего, восстановление из копий. */
  openSave(){
    const out = el('textarea', { readonly: 'readonly', placeholder: Tr('Здесь появится код') }), inp = el('textarea', { placeholder: Tr('Вставь сюда код сохранения (начинается с MURSAVE)') });
    const last = S.lastExport ? Tr(`Последний код: {a}.`, { a: new Date(S.lastExport).toLocaleString(I18N.locale()) }) : Tr('Код ещё ни разу не делали.');
    // правки 4.2: код — короткий MURSAVE2 (если браузер умеет сжимать), иначе прежний MURSAVE1
    const make = async () => { out.value = await Save.exportCode2(); S.lastExport = Date.now(); Save.schedule(); return out.value; };
    const file = el('input', { type: 'file', accept: '.txt,text/plain', style: 'display:none' });
    file.addEventListener('change', async () => { const f = file.files && file.files[0]; file.value = ''; if (!f) return;
      if (!/\.txt$/i.test(f.name)) { Sound.play('soft'); return this.toast(Tr('Нужен файл .txt с кодом сохранения.')); }
      if (f.size > 2 * 1024 * 1024) { Sound.play('soft'); return this.toast(Tr('Файл больше 2 МБ — это не код сохранения Мурграда.')); }
      let txt = ''; try { txt = await f.text(); } catch (e) { return this.toast(Tr('Файл не читается.')); }
      this.importSaveFlow(txt); });
    const backups = el('div');
    Save.readBackups().forEach((b, i) => backups.append(el('div', { class: 'lvrow' }, el('span', { text: Tr(`Копия {a}: {b}{c}`, { a: i + 1, b: new Date(b.at).toLocaleString(I18N.locale()), c: b.reason ? ' · ' + sanitizeText(Tr(b.reason), 40) : '' }) }),
      el('button', { class: 'btn small alt', text: Tr('Вернуть'), onclick: () => {
        if (!confirm(Tr('Вернуть эту копию? Текущий прогресс сам сохранится в резервную копию.'))) return;
        try { Save.restoreBackup(b); location.reload(); } catch (e) { this.toast(e instanceof CodeError ? e.message : Tr('Копия не читается')); } } }))));
    const sh = this.sheet(el('div', { class: 'title', text: Tr('Резервный код') }),
      el('p', { text: Tr('Код хранит весь прогресс: котов, монеты, Котопедию, декор. Сохрани его в заметках или отправь себе в мессенджер — с ним можно перенести игру на новый телефон или в другой браузер.') }),
      el('p', { class: 'muted', text: last + Tr(' На iPhone браузер иногда стирает данные сайтов, поэтому код — главная защита.') }),
      el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Сделать код'), onclick: async () => { await make(); Sound.play('chime'); } }),
        el('button', { class: 'btn alt', text: Tr('Копировать'), onclick: async () => this.copyText(out.value || await make(), out) }),
        el('button', { class: 'btn alt', text: Tr('Отправить'), onclick: async () => this.shareText(out.value || await make(), Tr('Мурград: мой резервный код')) })),
      out,
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Скачать файлом'), onclick: async () => { this.downloadText(out.value || await make(), `murgrad-save-${new Date().toISOString().slice(0, 10)}.txt`); Sound.play('chime'); } }),
        el('button', { class: 'btn alt', text: Tr('Загрузить файл'), onclick: () => file.click() }), file),
      el('h3', { text: Tr('Загрузить код') }),
      el('p', { class: 'muted', text: Tr('Код заменит текущую игру. Перед этим текущий прогресс сам сохранится в резервную копию на этом устройстве.') }),
      inp, el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Загрузить'), onclick: () => {
        if (!inp.value.trim()) return this.toast(Tr('Сначала вставь код'));
        this.importSaveFlow(inp.value); } })),
      backups.children.length ? el('h3', { text: Tr('Резервные копии на этом устройстве') }) : null, backups.children.length ? backups : null,
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Закрыть'), onclick: () => sh.close() })));
  },
  /** Правки 4.2: загрузка кода (из поля или файла, MURSAVE1 и MURSAVE2): проверка, вопрос «заменить?», резервная копия, запись. */
  async importSaveFlow(text){
    let raw, r; try { raw = await Save.decodeCode(text); r = Save.parseRaw(raw); if (r.error) throw new CodeError(r.error); }
    catch (e) { Sound.play('soft'); return this.toast(e instanceof CodeError ? e.message : Tr('Код не подошёл')); }
    const n = Object.keys(r.state.cats).length;
    if (!confirm(Tr(`В коде {n} {a} и {b}. Загрузить его вместо текущей игры?`, { n, a: plural(n, 'кот', 'кота', 'котов'), b: nw(Math.floor(r.state.coins), 'монета', 'монеты', 'монет') }))) return;
    try { Save.importRaw(raw); } catch (e) { return this.toast(e instanceof CodeError ? e.message : Tr('Код не подошёл')); }
    if (Save.repaired){ this.toast(Save.repairText(Save.repaired)); return setTimeout(() => location.reload(), 2500); }
    location.reload(); },
  /** Правки 4.2: скачать текст файлом (.txt) — без сети, через ссылку на Blob. */
  downloadText(text, name){ const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' })), a = el('a', { href: url, download: name });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); },
  /** Поделиться котом: запутанный код (с seed внешности) и PNG-карточка. */
  openShare(cat){
    this.closeSheets();
    const code = CatCode.encode(cat), ta = el('textarea', { readonly: 'readonly' }); ta.value = code; ta.style.minHeight = '70px';
    const pic = el('div', { style: 'text-align:center' });
    const sh = this.sheet(el('div', { class: 'title', text: Tr('Поделиться: ') + cat.name }),
      el('p', { text: Tr('Отправь другу этот код. Он вставит его в Коллекции («Принять кота от друга»), и твой кот приедет к нему в гости — точно такой же, с твоей подписью. Скрытые гены друг будет разгадывать сам.') }),
      ta, el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Копировать код'), onclick: () => this.copyText(code, ta) }),
        el('button', { class: 'btn alt', text: Tr('Отправить'), onclick: () => this.shareText(Tr(`Мой кот {name} из Мурграда! Вставь код в игре (Коллекция → «Принять кота от друга»):\n{code}`, { name: cat.name, code }), Tr('Кот из Мурграда')) })),
      el('h3', { text: Tr('Карточка-картинка') }),
      el('p', { class: 'muted', text: Tr('Карточка показывает только то, что ты знаешь о коте: внешность, редкость, родословную.') }),
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Сделать карточку PNG'), onclick: async e => { e.target.disabled = true; await this.makeCard(cat, pic); e.target.disabled = false; } })),
      pic, el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Закрыть'), onclick: () => sh.close() })));
  },
  async makeCard(cat, box){
    box.replaceChildren(el('p', { class: 'muted', text: Tr('Рисую карточку…') }));
    let blob; try { const cv = await Social.card(cat); blob = await new Promise(r => cv.toBlob(r, 'image/png')); } catch {}
    if (!blob) return box.replaceChildren(el('p', { class: 'muted', text: Tr('Не получилось нарисовать карточку в этом браузере.') }));
    const url = URL.createObjectURL(blob), fname = `murgrad-${cat.name.replace(/[^\p{L}\p{N}_-]+/gu, '_')}.png`, file = new File([blob], fname, { type: 'image/png' });
    const img = el('img', { src: url, alt: cat.name, style: 'width:100%;max-width:340px;border-radius:14px;border:3px solid var(--outline)' });
    const canFile = navigator.canShare && navigator.canShare({ files: [file] });
    box.replaceChildren(img, el('div', { class: 'row' },
      canFile ? el('button', { class: 'btn', text: Tr('Отправить картинку'), onclick: () => navigator.share({ files: [file], title: cat.name }).catch(() => {}) }) : null,
      el('a', { class: 'btn alt', href: url, download: fname, text: Tr('Скачать PNG') })),
      el('p', { class: 'muted', text: Tr('На телефоне можно также долго нажать на картинку и сохранить её.') }));
    Sound.play('chime'); },
  /** Принять кота от друга: проверка кода → предпросмотр → гость в питомнике. Текущее сохранение не меняется до нажатия «Принять». */
  openAccept(){
    const ta = el('textarea', { placeholder: Tr('Вставь сюда код кота (начинается с MUR1.)') }), res = el('div');
    const check = () => { res.replaceChildren(); let r;
      try { r = Social.preview(ta.value); } catch (e) { Sound.play('soft'); return res.append(el('p', { class: 'reveal', text: e instanceof CodeError ? e.message : Tr('Код не подошёл. Попроси друга скопировать его ещё раз.') })); }
      const p = r.p, tmp = Cats.make({ g: p.g, name: p.name, seed: p.seed, char: p.char, quirk: p.quirk, owner: p.owner }), v = playerView(tmp);
      if (p.fa) tmp.fa = p.fa;
      const art = this.catArt(tmp, 'big'); Juice.appear(art.firstElementChild, 0, 500);
      res.append(art, el('div', { class: 'title', text: p.name }), el('div', { class: 'sub', text: [Tr('хозяин: ') + p.owner, Social.lineText(tmp)].filter(Boolean).join(' · ') }),
        el('div', { style: 'text-align:center' }, el('span', { class: 'rar ' + v.rarity.tier, text: v.rarity.name })),
        p.joke ? el('p', { class: 'muted', style: 'text-align:center', text: '«' + p.joke + '»' }) : null,
        r.dup ? el('p', { class: 'reveal', text: Tr(`{name} уже гостит у тебя!`, { name: p.name }) })
          : el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Принять в гости'), onclick: () => {
            let cat; try { cat = Social.acceptCat(ta.value); } catch (e) { return this.toast(e instanceof CodeError ? e.message : Tr('Код не подошёл')); }
            sh.close(); Sound.catMeow(cat); FX.hearts(innerWidth / 2, innerHeight / 2, 8);
            this.toast(Tr(`{name} {a} в гости! {b} можно скрестить со своими котами — котята запомнят, от чьего он кота.`, { name: cat.name, a: catG(cat, 'приехал', 'приехала'), b: catG(cat, 'Его', 'Её') })); this.refresh(); this.openCat(cat.id, { quiet: true }); } }))); };
    const sh = this.sheet(el('div', { class: 'title', text: Tr('Кот от друга') }),
      el('p', { text: Tr('Друг может поделиться котом в его карточке («Поделиться»). Вставь присланный код — кот приедет в гости точно таким же. Его скрытые гены тебе предстоит разгадать самому.') }),
      ta, el('div', { class: 'row' }, el('button', { class: 'btn', text: Tr('Проверить код'), onclick: check }), el('button', { class: 'btn alt', text: Tr('Отмена'), onclick: () => sh.close() })), res);
  },
});
