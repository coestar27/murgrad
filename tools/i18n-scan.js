// Мурград, этап 7 перевода: обход экранов на украинском. Ищет в видимом тексте (и в подписях SVG, aria-label, title, placeholder)
// буквы ы, э, ё, ъ и фразы, которых нет в словаре (I18N.miss). Имена котов игрока не проверяются. Запуск: tools\probe.ps1 -JsFile tools\i18n-scan.js
// Строка //LANG:ru в начале шага 1 (замена в копии файла) — тот же обход на русском, для сравнения.
(async () => { localStorage.setItem(KEY_PREFIX + 'lang', 'uk'); const R = mulberry32(5); S.flags.tutorial = TUTORIAL.done; document.querySelectorAll('.celebrate').forEach(x => x.click()); Dev.unlockAll(); S.coins = 5000;
  for (let i = Cats.list().length; i < 24; i++){ const c = Cats.make({ g: Genetics.wildGenotype(R), name: 'Кіт' + i, seed: 1000 + i }); c.home = 'house'; c.born = Date.now() - 864e5; c.grownAt = Date.now() - 1000; S.cats[c.id] = c; }
  Cats.list().filter(c => c.home === 'house' && Cats.isGrown(c)).slice(0, 8).forEach(c => Town.moveToTown(c)); Save.write(); return 'ok'; })()
//---RELOAD---
(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); Save.schedule = () => {}; UI.toast = () => {}; Dynasty.quiet = true; I18N.miss = new Set();
  for (let k = 0; k < 4; k++){ document.querySelectorAll('.celebrate').forEach(x => x.click()); await wait(150); }
  const names = Cats.list().map(c => c.name).concat(S.strays && S.strays.list ? S.strays.list.map(c => c.name) : []).filter(Boolean).sort((a, b) => b.length - a.length);
  const strip = s => { for (const n of names) s = s.split(n).join(''); return s.replace('Мова / Язык', '').replace('Язык / Мова', '').replace('Мова · Язык', ''); };
  const bad = new Map(), seen = new Set(), RU = /[ыэёъЫЭЁЪ]/;
  const scan = name => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
    const hit = t => { const s = strip(t); if (RU.test(s)){ const k = s.trim().slice(0, 70); if (!seen.has(k)){ seen.add(k); bad.set(k, name); } } };
    while ((n = w.nextNode())){ const p = n.parentElement; if (!p || p.closest('script, style, #devbar, input, textarea')) continue; hit(n.textContent); }
    for (const e of document.querySelectorAll('[aria-label],[title],[placeholder]')) for (const a of ['aria-label', 'title', 'placeholder']){ const v = e.getAttribute(a); if (v) hit(v); } };
  const cat = Cats.adults()[0], steps = [
    ['дом', () => { UI.houseView = true; UI.show('home'); }], ['комната', () => { UI.houseView = false; UI.room = 'living'; UI.show('home'); UI.renderHome(); }], ['коты', () => UI.show('cats')], ['карточка', () => UI.openCat(cat.id)],
    ['разведение', () => UI.show('breed')], ['город', () => UI.show('town')], ['котопедия', () => UI.show('codex')], ['доска', () => UI.openBoard('orders')],
    ...['tasks', 'night', 'incident', 'projects', 'trace', 'friend', 'season', 'guest'].map(t => ['доска-' + t, () => UI.openBoard(t)]),
    ['казино', () => UI.openCasino()], ...['slot', 'jack', 'brook'].map(t => ['казино-' + t, () => { UI.openCasino(); const b = [...document.querySelectorAll('.sheet .chips button, .sheet .tabs button, .sheet button')].find(x => x.dataset && x.dataset.t === t); if (b) b.click(); }]),
    ['дворик', () => UI.openPlayground()], ['рыбалка', () => UI.openFishing('port')], ['сокровища', () => UI.openMatch()], ['команда', () => UI.openTeamList()],
    ['салон', () => UI.openGroom(cat)], ['фото', () => UI.openPhoto()], ['сад', () => UI.openGarden()], ['кухня', () => UI.openGarden('kitchen')], ['экспедиции', () => UI.openTrips()], ['выставки', () => UI.openShows()],
    ['династия', () => UI.openDynasty()], ['достижения', () => UI.openAch()], ['альбом', () => UI.openAlbum()], ['настройки', () => UI.openSettings()],
    ...Object.keys(PLAY_GAMES).map(g => ['игра-' + g, () => UI.playGame(g)])];
  for (const [name, fn] of steps){ document.querySelectorAll('.sheet-bg, .pz').forEach(x => x.remove()); try { fn(); } catch (e) { bad.set('ошибка ' + e.message, name); } await wait(380); scan(name); }
  document.querySelectorAll('.sheet-bg, .pz').forEach(x => x.remove()); if (UI._fly && UI._fly.ac) UI._fly.ac.abort();
  const miss = [...I18N.miss].slice(0, 30);
  return JSON.stringify({ lang: I18N.lang, screens: steps.length, found: bad.size, list: [...bad].slice(0, 40).map(([t, s]) => s + ': ' + t), miss: I18N.miss.size, missList: miss, errors: (window.__pageErrors || []).slice(0, 5) }); })()
