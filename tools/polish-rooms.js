// Полировка, часть B: снимки всех 10 комнат (только комната, 390 по ширине, плотность 2). Параметр вместо /*P*/{}: { tag, mode: 'day'|'night', trim: 0..3 }.
// Запуск: tools\polish-rooms.ps1 -Tag before -Mode day; потом снимки склеиваются в один лист tests-output/polish-B-<tag>-rooms-<mode>.png
(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)), R = mulberry32(5);
  S.flags.tutorial = TUTORIAL.done; Dynasty.quiet = true; Dev.unlockAll(); S.coins = 99999; await wait(300);
  for (let i = Cats.list().length; i < 34; i++){ const c = Cats.make({ g: Genetics.wildGenotype(R), name: 'Кот' + i, seed: 1000 + i }); c.born = Date.now() - 864e5; c.grownAt = Date.now() - 1000; S.cats[c.id] = c; }
  const P = /*P*/{}; let k = 0; for (const c of Cats.list()){ c.home = 'house'; c.room = ROOM_IDS[k++ % ROOM_IDS.length]; }
  if (P.trim) S.finish = Object.fromEntries(ROOM_IDS.map(r => [r, P.trim])); else delete S.finish;
  localStorage.setItem('__polishRooms', JSON.stringify(P)); Save.write(); return 'ok: ' + JSON.stringify(S.rooms).slice(0, 120); })()
//---RELOAD---
(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); Save.schedule = () => {}; UI.toast = () => {}; Dynasty.quiet = true;
  for (let k = 0; k < 4; k++){ document.querySelectorAll('.celebrate').forEach(x => x.click()); await wait(200); }
  const P = JSON.parse(localStorage.getItem('__polishRooms') || '{}'); window.__P = P; window.__q = ROOM_IDS.slice();
  Holiday.force = false; S.settings.dayMode = P.mode || 'day'; DayClock.cur = null; return 'комнат ' + __q.length; })()
//---NEXT---
(async () => { const r = __q.shift(); if (!r) return 'нет'; document.querySelectorAll('.sheet, .celebrate, .toast').forEach(x => x.remove()); UI.houseView = false; UI.room = r; UI.show('home'); UI.renderHome(); await new Promise(z => setTimeout(z, 700));
  const el = document.querySelector('#scr-home .room'); if (!el) return 'нет комнаты ' + r; const b = el.getBoundingClientRect(); return `SHOT:polish-B-${__P.tag || 'before'}-room-${__P.mode || 'day'}${__P.trim ? '-t' + __P.trim : ''}-${r}@${Math.round(b.left + scrollX)},${Math.round(b.top + scrollY)},${Math.round(b.width)},${Math.round(b.height)},1`; })()
//---NEXT---
(async () => { const r = __q.shift(); if (!r) return 'нет'; document.querySelectorAll('.sheet, .celebrate, .toast').forEach(x => x.remove()); UI.houseView = false; UI.room = r; UI.show('home'); UI.renderHome(); await new Promise(z => setTimeout(z, 700));
  const el = document.querySelector('#scr-home .room'); if (!el) return 'нет комнаты ' + r; const b = el.getBoundingClientRect(); return `SHOT:polish-B-${__P.tag || 'before'}-room-${__P.mode || 'day'}${__P.trim ? '-t' + __P.trim : ''}-${r}@${Math.round(b.left + scrollX)},${Math.round(b.top + scrollY)},${Math.round(b.width)},${Math.round(b.height)},1`; })()
//---NEXT---
(async () => { const r = __q.shift(); if (!r) return 'нет'; document.querySelectorAll('.sheet, .celebrate, .toast').forEach(x => x.remove()); UI.houseView = false; UI.room = r; UI.show('home'); UI.renderHome(); await new Promise(z => setTimeout(z, 700));
  const el = document.querySelector('#scr-home .room'); if (!el) return 'нет комнаты ' + r; const b = el.getBoundingClientRect(); return `SHOT:polish-B-${__P.tag || 'before'}-room-${__P.mode || 'day'}${__P.trim ? '-t' + __P.trim : ''}-${r}@${Math.round(b.left + scrollX)},${Math.round(b.top + scrollY)},${Math.round(b.width)},${Math.round(b.height)},1`; })()
//---NEXT---
(async () => { const r = __q.shift(); if (!r) return 'нет'; document.querySelectorAll('.sheet, .celebrate, .toast').forEach(x => x.remove()); UI.houseView = false; UI.room = r; UI.show('home'); UI.renderHome(); await new Promise(z => setTimeout(z, 700));
  const el = document.querySelector('#scr-home .room'); if (!el) return 'нет комнаты ' + r; const b = el.getBoundingClientRect(); return `SHOT:polish-B-${__P.tag || 'before'}-room-${__P.mode || 'day'}${__P.trim ? '-t' + __P.trim : ''}-${r}@${Math.round(b.left + scrollX)},${Math.round(b.top + scrollY)},${Math.round(b.width)},${Math.round(b.height)},1`; })()
//---NEXT---
(async () => { const r = __q.shift(); if (!r) return 'нет'; document.querySelectorAll('.sheet, .celebrate, .toast').forEach(x => x.remove()); UI.houseView = false; UI.room = r; UI.show('home'); UI.renderHome(); await new Promise(z => setTimeout(z, 700));
  const el = document.querySelector('#scr-home .room'); if (!el) return 'нет комнаты ' + r; const b = el.getBoundingClientRect(); return `SHOT:polish-B-${__P.tag || 'before'}-room-${__P.mode || 'day'}${__P.trim ? '-t' + __P.trim : ''}-${r}@${Math.round(b.left + scrollX)},${Math.round(b.top + scrollY)},${Math.round(b.width)},${Math.round(b.height)},1`; })()
//---NEXT---
(async () => { const r = __q.shift(); if (!r) return 'нет'; document.querySelectorAll('.sheet, .celebrate, .toast').forEach(x => x.remove()); UI.houseView = false; UI.room = r; UI.show('home'); UI.renderHome(); await new Promise(z => setTimeout(z, 700));
  const el = document.querySelector('#scr-home .room'); if (!el) return 'нет комнаты ' + r; const b = el.getBoundingClientRect(); return `SHOT:polish-B-${__P.tag || 'before'}-room-${__P.mode || 'day'}${__P.trim ? '-t' + __P.trim : ''}-${r}@${Math.round(b.left + scrollX)},${Math.round(b.top + scrollY)},${Math.round(b.width)},${Math.round(b.height)},1`; })()
//---NEXT---
(async () => { const r = __q.shift(); if (!r) return 'нет'; document.querySelectorAll('.sheet, .celebrate, .toast').forEach(x => x.remove()); UI.houseView = false; UI.room = r; UI.show('home'); UI.renderHome(); await new Promise(z => setTimeout(z, 700));
  const el = document.querySelector('#scr-home .room'); if (!el) return 'нет комнаты ' + r; const b = el.getBoundingClientRect(); return `SHOT:polish-B-${__P.tag || 'before'}-room-${__P.mode || 'day'}${__P.trim ? '-t' + __P.trim : ''}-${r}@${Math.round(b.left + scrollX)},${Math.round(b.top + scrollY)},${Math.round(b.width)},${Math.round(b.height)},1`; })()
//---NEXT---
(async () => { const r = __q.shift(); if (!r) return 'нет'; document.querySelectorAll('.sheet, .celebrate, .toast').forEach(x => x.remove()); UI.houseView = false; UI.room = r; UI.show('home'); UI.renderHome(); await new Promise(z => setTimeout(z, 700));
  const el = document.querySelector('#scr-home .room'); if (!el) return 'нет комнаты ' + r; const b = el.getBoundingClientRect(); return `SHOT:polish-B-${__P.tag || 'before'}-room-${__P.mode || 'day'}${__P.trim ? '-t' + __P.trim : ''}-${r}@${Math.round(b.left + scrollX)},${Math.round(b.top + scrollY)},${Math.round(b.width)},${Math.round(b.height)},1`; })()
//---NEXT---
(async () => { const r = __q.shift(); if (!r) return 'нет'; document.querySelectorAll('.sheet, .celebrate, .toast').forEach(x => x.remove()); UI.houseView = false; UI.room = r; UI.show('home'); UI.renderHome(); await new Promise(z => setTimeout(z, 700));
  const el = document.querySelector('#scr-home .room'); if (!el) return 'нет комнаты ' + r; const b = el.getBoundingClientRect(); return `SHOT:polish-B-${__P.tag || 'before'}-room-${__P.mode || 'day'}${__P.trim ? '-t' + __P.trim : ''}-${r}@${Math.round(b.left + scrollX)},${Math.round(b.top + scrollY)},${Math.round(b.width)},${Math.round(b.height)},1`; })()
//---NEXT---
(async () => { const r = __q.shift(); if (!r) return 'нет'; document.querySelectorAll('.sheet, .celebrate, .toast').forEach(x => x.remove()); UI.houseView = false; UI.room = r; UI.show('home'); UI.renderHome(); await new Promise(z => setTimeout(z, 700));
  const el = document.querySelector('#scr-home .room'); if (!el) return 'нет комнаты ' + r; const b = el.getBoundingClientRect(); return `SHOT:polish-B-${__P.tag || 'before'}-room-${__P.mode || 'day'}${__P.trim ? '-t' + __P.trim : ''}-${r}@${Math.round(b.left + scrollX)},${Math.round(b.top + scrollY)},${Math.round(b.width)},${Math.round(b.height)},1`; })()
