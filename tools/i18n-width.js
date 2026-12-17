// Мурград, этап 7 перевода: узкий экран на двух языках. Обходит те же 45 экранов, что i18n-scan.js, и ищет текст,
// который обрезан (не влез по ширине или высоте в блок с overflow: hidden/clip) или вылез за правый край экрана.
// Запуск: tools\probe.ps1 -JsFile tools\i18n-width.js -W 360 -H 780. Язык — первая строка шага 1 ('uk' или 'ru').
(async () => { localStorage.setItem(KEY_PREFIX + 'lang', 'uk'); const R = mulberry32(5); S.flags.tutorial = TUTORIAL.done; document.querySelectorAll('.celebrate').forEach(x => x.click()); Dev.unlockAll(); S.coins = 5000;
  for (let i = Cats.list().length; i < 24; i++){ const c = Cats.make({ g: Genetics.wildGenotype(R), name: 'Кот' + i, seed: 1000 + i }); c.home = 'house'; c.born = Date.now() - 864e5; c.grownAt = Date.now() - 1000; S.cats[c.id] = c; }
  Cats.list().filter(c => c.home === 'house' && Cats.isGrown(c)).slice(0, 8).forEach(c => Town.moveToTown(c)); Save.write(); return 'ok'; })()
//---RELOAD---
(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); Save.schedule = () => {}; UI.toast = () => {}; Dynasty.quiet = true;
  for (let k = 0; k < 4; k++){ document.querySelectorAll('.celebrate').forEach(x => x.click()); await wait(150); }
  const W = innerWidth, found = new Map(), SCROLL = '.hscroll, .tscroll, .bscroll, [class*=scroll], .chips.row1, .tmap, .map';
  const own = e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
  const tag = e => (e.className && e.className.baseVal === undefined ? String(e.className).split(' ').slice(0, 2).join('.') : e.tagName.toLowerCase()) + ' «' + (e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 30) + '»';
  const audit = name => { const sheets = [...document.querySelectorAll('.sheet')], scope = [...(sheets.length ? [sheets.pop()] : [document.querySelector('.screen.on')]), document.querySelector('#nav'), document.querySelector('header')].filter(Boolean);
    for (const sc of scope) for (const e of sc.querySelectorAll('*')){ if (e.closest('svg') || !e.getClientRects().length) continue; const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
      const clipX = ['hidden', 'clip'].includes(cs.overflowX), clipY = ['hidden', 'clip'].includes(cs.overflowY), txt = (e.textContent || '').trim();
      if (!txt || e.closest(SCROLL)) continue;
      let why = '';
      if (clipX && e.scrollWidth > e.clientWidth + 2 && (own(e) || cs.textOverflow === 'ellipsis' || e.children.length < 4)) why = `ширина ${e.scrollWidth}>${e.clientWidth}`;
      else if (clipY && e.scrollHeight > e.clientHeight + 3 && own(e)) why = `высота ${e.scrollHeight}>${e.clientHeight}`;
      else if (own(e)){ const r = e.getBoundingClientRect(); if (r.right > W + 1 || r.left < -1) why = `за краем ${Math.round(r.left)}…${Math.round(r.right)}`; }
      if (why){ const k = tag(e) + ' · ' + why; if (!found.has(k)) found.set(k, name); } } };
  const cat = Cats.adults()[0], steps = [
    ['дом', () => { UI.houseView = true; UI.show('home'); }], ['комната', () => { UI.houseView = false; UI.room = 'living'; UI.show('home'); UI.renderHome(); }], ['коты', () => UI.show('cats')], ['карточка', () => UI.openCat(cat.id)],
    ['разведение', () => UI.show('breed')], ['город', () => UI.show('town')], ['котопедия', () => UI.show('codex')], ['доска', () => UI.openBoard('orders')],
    ...['tasks', 'night', 'incident', 'projects', 'trace', 'friend', 'season', 'guest'].map(t => ['доска-' + t, () => UI.openBoard(t)]),
    ['казино', () => UI.openCasino()], ...['slot', 'jack', 'brook'].map(t => ['казино-' + t, () => { UI.openCasino(); const b = [...document.querySelectorAll('.sheet button')].find(x => x.dataset && x.dataset.t === t); if (b) b.click(); }]),
    ['дворик', () => UI.openPlayground()], ['рыбалка', () => UI.openFishing('port')], ['сокровища', () => UI.openMatch()], ['команда', () => UI.openTeamList()],
    ['салон', () => UI.openGroom(cat)], ['фото', () => UI.openPhoto()], ['сад', () => UI.openGarden()], ['кухня', () => UI.openGarden('kitchen')], ['экспедиции', () => UI.openTrips()], ['выставки', () => UI.openShows()],
    ['династия', () => UI.openDynasty()], ['достижения', () => UI.openAch()], ['альбом', () => UI.openAlbum()], ['настройки', () => UI.openSettings()],
    ...Object.keys(PLAY_GAMES).map(g => ['игра-' + g, () => UI.playGame(g)])];
  for (const [name, fn] of steps){ document.querySelectorAll('.sheet-bg, .pz').forEach(x => x.remove()); try { fn(); } catch (e) { found.set('ошибка ' + e.message, name); } await wait(450); audit(name); }
  document.querySelectorAll('.sheet-bg, .pz').forEach(x => x.remove()); if (UI._fly && UI._fly.ac) UI._fly.ac.abort();
  return JSON.stringify({ lang: I18N.lang, W, screens: steps.length, found: found.size, list: [...found].map(([k, s]) => s + ': ' + k), errors: (window.__pageErrors || []).slice(0, 5) }); })()
