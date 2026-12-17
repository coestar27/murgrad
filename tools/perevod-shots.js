// Мурград, этап 8 перевода: снимки 390×844 tests-output/perevod-<язык>-*.png. Язык — строка LANG ниже ('ru' или 'uk').
// Запуск: tools\probe.ps1 -JsFile tools\perevod-shots.js -KeepTitle   (для украинского — копия с LANG = 'uk')
(async () => { const LANG = 'ru'; localStorage.setItem(KEY_PREFIX + 'lang', LANG); localStorage.setItem('__pvLang', LANG); return 'язык ' + LANG; })()
//---RELOAD---
// начальный экран (новая игра) и шаг выбора языка
(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); await wait(600); if (typeof Title !== 'undefined' && !Title.el) Title.open(true); await wait(700);
  return 'SHOT:perevod-' + I18N.lang + '-start'; })()
//---NEXT---
(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); Title.stepLang(); await wait(700); return 'SHOT:perevod-' + I18N.lang + '-start-lang'; })()
//---NEXT---
(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), R = mulberry32(5); if (Title.el) Title.close(); await wait(200);
  S.flags.tutorial = TUTORIAL.done; Dynasty.quiet = true; Dev.unlockAll(); S.coins = 5000; S.settings.lang = I18N.lang;
  for (let i = Cats.list().length; i < 24; i++){ const c = Cats.make({ g: Genetics.wildGenotype(R), seed: 1000 + i }); c.home = 'house'; c.born = Date.now() - 864e5; c.grownAt = Date.now() - 1000; S.cats[c.id] = c; }
  Cats.list().filter(c => c.home === 'house' && Cats.isGrown(c)).slice(0, 8).forEach(c => Town.moveToTown(c));
  for (const id of ['lamp', 'rug', 'sofa'].filter(id => DECOR[id])){ S.decor.owned[id] = (S.decor.owned[id] || 0) + 1; Decor.put(id, 'living'); }
  Save.write(); return 'котов ' + Cats.list().length; })()
//---RELOAD---
(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); Save.schedule = () => {}; UI.toast = () => {}; Dynasty.quiet = true;
  for (let k = 0; k < 4; k++){ document.querySelectorAll('.celebrate').forEach(x => x.click()); await wait(200); }
  const L = I18N.lang, clean = () => document.querySelectorAll('.sheet, .sheet-bg, .celebrate, .toast').forEach(x => x.remove());
  const day = () => { Holiday.force = false; S.settings.dayMode = 'day'; DayClock.cur = null; };
  const east = (x, y) => async () => { day(); S.gen.list = [{ id: 'gen_9901', type: 'breed', need: { quiet: 'quiet' }, who: 17, reward: 12 }, { id: 'gen_9902', type: 'breed', need: { loud: 'loud' }, who: 24, reward: 12 }];
    UI.show('breed'); UI.show('town'); await wait(300); const sc = document.querySelector('#scr-town .tscroll'); sc.scrollLeft = x; sc.scrollTop = y; await wait(500); };
  const S1 = {
    home: async () => { day(); UI.houseView = true; UI.show('home'); },
    cats: async () => { day(); UI.show('cats'); },
    card: async () => { day(); UI.show('cats'); UI.openCat(Cats.adults()[1].id); },
    'town-east-1': east(700, 60), 'town-east-2': east(1040, 120),
    casino: async () => { day(); UI.show('town'); UI.openCasino(); },
    game: async () => { day(); UI.show('town'); UI.playGame('fly'); },
    settings: async () => { day(); UI.show('home'); UI.openSettings(); await wait(300); const s = [...document.querySelectorAll('.sheet select')].find(x => x.querySelector('option[value="uk"]')); if (s) s.scrollIntoView({ block: 'center' }); },
    spa: async () => { day(); UI.houseView = false; UI.room = 'spa'; UI.show('home'); UI.renderHome(); } };
  window.__todo = Object.keys(S1); window.__shot = async k => { clean(); if (Title.el) Title.close(); scrollTo(0, 0); await S1[k](); await wait(900); return 'SHOT:perevod-' + L + '-' + k; };
  return 'снимков: ' + __todo.length; })()
//---NEXT---
(async () => { const k = __todo.shift(); return k ? __shot(k) : 'нет'; })()
//---NEXT---
(async () => { const k = __todo.shift(); return k ? __shot(k) : 'нет'; })()
//---NEXT---
(async () => { const k = __todo.shift(); return k ? __shot(k) : 'нет'; })()
//---NEXT---
(async () => { const k = __todo.shift(); return k ? __shot(k) : 'нет'; })()
//---NEXT---
(async () => { const k = __todo.shift(); return k ? __shot(k) : 'нет'; })()
//---NEXT---
(async () => { const k = __todo.shift(); return k ? __shot(k) : 'нет'; })()
//---NEXT---
(async () => { const k = __todo.shift(); return k ? __shot(k) : 'нет'; })()
//---NEXT---
(async () => { const k = __todo.shift(); return k ? __shot(k) : 'нет'; })()
//---NEXT---
(async () => { const k = __todo.shift(); if (UI._fly && UI._fly.ac) UI._fly.ac.abort(); return k ? __shot(k) : 'ошибок страницы ' + (window.__pageErrors || []).length; })()
//---NEXT---
(async () => 'ошибок страницы ' + (window.__pageErrors || []).length + ' · консоль: ' + JSON.stringify((window.__consoleErr || []).slice(0, 3)))()
