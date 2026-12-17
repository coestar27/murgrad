// Полировка D: проверка интерфейса на узком экране. Запуск: tools\probe.ps1 -JsFile tools\ui-audit.js -W 360 -H 780
// Ищет: кнопки и чипы ниже 44 px по зоне нажатия, обрезанный текст (scrollWidth > clientWidth), вылезающее за правый край экрана.
(async () => { const R = mulberry32(5); S.flags.tutorial = TUTORIAL.done; document.querySelectorAll('.celebrate').forEach(x => x.click()); Dev.unlockAll(); S.coins = 5000;
  for (let i = Cats.list().length; i < 24; i++){ const c = Cats.make({ g: Genetics.wildGenotype(R), name: 'Кот' + i, seed: 1000 + i }); c.home = 'house'; c.born = Date.now() - 864e5; c.grownAt = Date.now() - 1000; S.cats[c.id] = c; }
  Save.write(); return 'ok'; })()
//---RELOAD---
(async () => { const wait = ms => new Promise(r => setTimeout(r, ms)); Save.schedule = () => {}; UI.toast = () => {}; Dynasty.quiet = true;
  for (let k = 0; k < 4; k++){ document.querySelectorAll('.celebrate').forEach(x => x.click()); await wait(150); }
  const W = innerWidth, out = [];
  const hit = e => { const r = e.getBoundingClientRect(), b = getComputedStyle(e, '::before'), sc = e.closest('.tnav'), lim = sc ? sc.getBoundingClientRect().height : 1e9; return Math.min(lim, Math.max(r.height, b.content !== 'none' && b.position === 'absolute' ? parseFloat(b.height) || 0 : 0)); };
  const audit = async (name, open) => { document.querySelectorAll('.sheet, .sheet-bg').forEach(x => x.remove()); await open(); await wait(700);
    const root = document.querySelector('.sheet:last-of-type') || document.querySelector('.screen.on') || document.body, small = new Map(), clip = [], wide = [];
    const scope = [...(document.querySelector('.sheet') ? document.querySelectorAll('.sheet') : [document.querySelector('.screen.on')]), document.querySelector('#nav'), document.querySelector('header')].filter(Boolean);
    for (const sc of scope) for (const e of sc.querySelectorAll('button, .chip, a, input, select, label.chk')){ const r = e.getBoundingClientRect(); if (!r.width || !r.height || getComputedStyle(e).visibility === 'hidden') continue;
      if (e.matches('input[type=checkbox], input[type=range]')) continue;
      const h = hit(e); if (h < 44){ const k = (e.className || e.tagName).toString().split(' ').slice(0, 2).join('.') + ' ' + Math.round(h); small.set(k, (small.get(k) || 0) + 1); }
      if (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflow !== 'visible') clip.push((e.textContent || '').trim().slice(0, 24) + ` (${e.scrollWidth}>${e.clientWidth})`);
      if (r.right > W + 1 && !e.closest('.hscroll, .tscroll, .bscroll, [class*=scroll], .chips.row1')) wide.push((e.textContent || e.className).toString().trim().slice(0, 24) + ` → ${Math.round(r.right)}`); }
    for (const sc of scope) for (const e of sc.querySelectorAll('.title, h2, .nm, .tq, .tsub, .chip, .btn, .rar, .badge')){ if (e.scrollWidth > e.clientWidth + 2 && ['hidden', 'clip'].includes(getComputedStyle(e).overflowX)) clip.push('[' + e.className + '] ' + (e.textContent || '').trim().slice(0, 24)); }
    out.push(`${name}: мелкие ${JSON.stringify([...small].slice(0, 14))} · обрезано ${JSON.stringify(clip.slice(0, 8))} · за краем ${JSON.stringify(wide.slice(0, 6))}`); };
  await audit('дом', () => { UI.houseView = true; UI.show('home'); });
  await audit('коты', () => UI.show('cats'));
  await audit('карточка', () => { UI.show('cats'); UI.openCat(Cats.list()[2].id); });
  await audit('разведение', () => UI.show('breed'));
  await audit('город', () => UI.show('town'));
  await audit('котопедия', () => UI.show('codex'));
  await audit('настройки', () => { UI.show('home'); UI.openSettings && UI.openSettings(); });
  await audit('доска', () => { UI.show('town'); UI.openBoard && UI.openBoard(); });
  return out.join('\n'); })()
