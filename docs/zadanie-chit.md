# Задание: быстрый патч 10.2 — чит-код в основную игру

Правила — по CLAUDE.md: никаких commit и push, ничего не удалять.

Перед правками сделай одну ZIP-копию `backup/before-10.2.zip`. В неё: корневые `index.html`, `css/`, `js/` и папка `beta/`.

Патч маленький, большой прогон не нужен. Правки уже проверены на копии — и как бета, и как основная версия:
- самопроверки ru и uk — 0 ошибок;
- чит даёт ровно +1000;
- выбор языка ведёт на «Нова гра».

## Что меняется
1. **Чит-код.** ⚙ → поле «Код разработчика» → «Ввести».
   - Если введён чит-код: +1000 монет, звук `coin`, тост «🪙 +1000 монет! Тсс, это секрет.», поле очищается. Вводить можно снова и снова.
   - Режим разработчика не включается, ничего не открывается, пометок 🛠 нет. Меняется только `S.coins`.
   - Самого кода нет нигде: в файле только SHA-256, как у кода разработчика. Ты его не знаешь — и не подбирай.
2. **Выбор языка при первом запуске** — одна строка. Подробности — в `docs/zadanie-fix-yazyk.md`. Его проверки делать не нужно, хватит быстрой проверки ниже.
3. **Попутно.** Неверный код в этом поле на украинском показывал русское «Код не подошёл.». Теперь текст идёт через `Tr`. Ещё телефон больше не будет исправлять набранный код.

## Правки в `beta/`

**`js/core/config.js`** — сразу после строки `dev: { hash:'aa05…', coins:10000 },`:
```js
  cheat: { hash:'a9b6cc5d533fabf2b69ac4dea04593568d13830411ac977ecdc8e67632135ce1', coins:1000 }, // чит-код в поле «Код разработчика»: только +1000 монет (в файле — только хеш)
```

**`js/core/dev.js`** — строку `check(code){ const n = String(code || '')…CONFIG.dev.hash; },` заменить на:
```js
  /** Код из поля: без пробелов, заглавными, Ё = Е, не длиннее 40 знаков. */
  norm(code){ return String(code || '').replace(/\s+/g, '').toUpperCase().replace(/Ё/g, 'Е').slice(0, 40); },
  check(code){ const n = this.norm(code); return !!n && this.sha256(n) === CONFIG.dev.hash; },
  /** Чит-код в том же поле: только +1000 монет. Режим разработчика не включается, ничего не открывается, пометок 🛠 и следов в сохранении нет.
      В файле только хеш (CONFIG.cheat.hash). Не подошёл → null, подошёл → сколько монет добавлено (не выше предела сохранения 1e9). */
  cheat(code){ const n = this.norm(code); if (!n || this.sha256(n) !== CONFIG.cheat.hash) return null;
    const add = Math.max(0, Math.min(CONFIG.cheat.coins, 1e9 - S.coins)); if (add) Economy.addCoins(add); return add; },
```

**`js/ui/ui-settings.js`** — поле:
```js
    const devIn = el('input', { class: 'name', maxlength: '40', placeholder: Tr('Код разработчика'), autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false' });
```
В обработчике «Ввести» строку `const r = Dev.enable(devIn.value); devIn.value = ''; if (r.error){ Sound.play('soft'); return this.toast(r.error); }` заменить на:
```js
          const code = devIn.value; devIn.value = '';
          const got = Dev.cheat(code); if (got != null){ Sound.play('coin'); this.refresh(); return this.toast(Tr('🪙 +{a}! Тсс, это секрет.', { a: nw(got, 'монета', 'монеты', 'монет') })); }
          const r = Dev.enable(code); if (r.error){ Sound.play('soft'); return this.toast(Tr('Код не подошёл')); }
```
Следующая строка (`Sound.play('fanfare'); …`) остаётся как есть.

**`js/lang/uk.js`** — пара (если `uk.js` собирается через `tools/i18n-build-uk.ps1`, то и в источник):
```js
"🪙 +{a}! Тсс, это секрет.":"🪙 +{a}! Тсс, це секрет.",
```

**`js/ui/title.js`**, `stepLang()` — в `pick` хвост `else I18N.set(l); };` заменить на:
```js
else { I18N.set(l, false); Save.broken = true; try { if (!Cats.list().length) localStorage.removeItem(KEYS.save); } catch {} location.reload(); } };
```

**`js/core/tests.js`** — сразу после блока А7, перед строкой `const kid = brd.kittens[0]; ok(Cats.age(kid) >= 1 …` (А8):
```js
      { const realCh = CONFIG.cheat.hash; ok(/^[0-9a-f]{64}$/.test(realCh) && realCh !== CONFIG.dev.hash && Object.keys(CONFIG.cheat).join() === 'hash,coins' && CONFIG.cheat.coins === 1000, 'Чит-код: в файле только SHA-256 (сам код не хранится), +1000 монет');
        CONFIG.cheat.hash = Dev.sha256('ПРОВЕРКАМУР'); const strip = () => { const o = JSON.parse(JSON.stringify(S)); delete o.coins; return JSON.stringify(o); };
        const c0 = S.coins, s0 = strip(), dev0 = S.flags.dev, rooms0 = Places.openRooms().join(), town0 = JSON.stringify(S.town.open);
        ok(Dev.cheat('неверно') === null && Dev.cheat('') === null && S.coins === c0, 'Чит-код: неверный код ничего не даёт');
        ok(Dev.cheat(' проверка мур ') === 1000 && S.coins === c0 + 1000 && strip() === s0, 'Чит-код: +1000 монет, остальное сохранение не меняется');
        ok(S.flags.dev === dev0 && !Dev.on() && Places.openRooms().join() === rooms0 && JSON.stringify(S.town.open) === town0, 'Чит-код: режим разработчика не включается, ничего не открывается');
        ok(Dev.cheat('Проверка Мур') === 1000 && S.coins === c0 + 2000, 'Чит-код: можно вводить снова, регистр и пробелы не важны');
        ok(!Dev.check(' проверка мур ') && Dev.cheat(' проверка ёж ') === null, 'Чит-код и код разработчика не путаются');
        S.coins = 1e9 - 300; ok(Dev.cheat('проверкамур') === 300 && S.coins === 1e9, 'Чит-код: монет не больше предела сохранения');
        CONFIG.cheat.hash = realCh; S.coins = c0; Save.schedule(); }
```
«ПРОВЕРКАМУР» — тестовое слово, не настоящий код.

## В основную версию
Как в CLAUDE.md, раздел «Как выпускать»:
- скопируй `index.html`, `css/` и `js/` из `beta/` в корень;
- в корневом `version.js` поставь `BETA = false`;
- поставь `ASSET_V = '10.2'` и все метки `?v=10.2` — и в бете, и в корне.

## Быстрые проверки (в корне)
1. **Самопроверки.** `Debug.runTests()` на чистом сохранении, ru и uk — 0 ошибок.
2. **Чит.** Подмени хеш только в консоли браузера, не в файлах: `CONFIG.cheat.hash = Dev.sha256('ПРОВЕРКАМУР')`. Потом ⚙ → поле → « проверка мур » → «Ввести».
   - Монет должно стать на 1000 больше, режим разработчика выключен.
   - Если ввести «неверный» — тост «Код не подошёл».
3. **Язык.** Чистый браузер с языком ru-RU → «Українська». Должна открыться заставка «Нова гра», а не игра с открытыми Настройками.
4. **Корень и бета.** Совпадают, кроме строки `BETA`.

## Отчёт
Коротко в `docs/otchet-chit.md`:
- что поменял;
- итоги проверок;
- что нажать в GitHub Desktop.

Сам код не писать.
