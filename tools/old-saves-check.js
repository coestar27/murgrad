// Мурград, игра 6: старое сохранение (образец _tmp/samples/__F__.txt, сделан tools/old-saves-make.js в старой сборке) → бета.
// Подстановки: __F__ — образец, __K__ — префикс, под которым его откроют (murgrad_ — основная игра, murgradbeta_ — старая бета),
// __P1__ — страница первого шага (НЕ читает префикс __K__), __P2__ — страница, которая откроет сохранение прямо из хранилища.
//PAGE:__P1__
// Шаг 1: кладём сохранение старой сборки в хранилище — так его оставит старая игра у друга. Чужой префикс помечаем и не трогаем.
(async () => {
  const txt = await (await fetch('/_tmp/samples/__F__.txt')).text(), j = JSON.parse(txt.match(/^\[1\] (\{.*\})$/m)[1]);
  const other = '__K__' === 'murgrad_' ? 'murgradbeta_' : 'murgrad_';
  ['__K__backup_1', '__K__backup_2'].forEach(k => localStorage.removeItem(k));
  if (typeof Save !== 'undefined' && KEYS.save.startsWith(other)){ S.playerName = 'Метка'; Save.write(); Save.broken = true; } // дальше эта вкладка ничего не пишет
  localStorage.setItem('__other_before', String(localStorage.getItem(other + 'save')));
  localStorage.setItem('__K__save', j.raw); return 'версия ' + j.v + ': кладу сохранение (' + j.cats + ' котов) в __K__save; сделано: ' + j.did.join(', ');
})()
//---RELOAD---
//PAGE:__P2__
// Шаг 2: бета открывает его прямо из хранилища.
(async () => {
  const txt = await (await fetch('/_tmp/samples/__F__.txt')).text(), j = JSON.parse(txt.match(/^\[1\] (\{.*\})$/m)[1]);
  const s0 = document.createElement('script'); s0.src = '/tools/old-saves-compare.js'; document.head.append(s0); await new Promise(r => s0.onload = r);
  const other = '__K__' === 'murgrad_' ? 'murgradbeta_' : 'murgrad_', orig = JSON.parse(j.raw), b1 = JSON.parse(localStorage.getItem('__K__backup_1') || 'null');
  // миграция сама по себе (тот же разбор, что при запуске) — должна совпасть; после запуска игра живёт дальше (доход, Котопедия, бродяги) — это отдельно
  const mig = Save.parseRaw(j.raw), diff = mig.state ? __cmpSave(orig, mig.state) : ['не разобралось: ' + mig.error];
  const got = JSON.parse(localStorage.getItem('__K__save'));
  // жизнь после запуска только добавляет: старые заказы, записи альбома, открытия Котопедии и коты — на месте, монет не меньше
  const keep = (a, b) => Object.entries(a || {}).filter(([k, v]) => JSON.stringify(v) !== JSON.stringify((b || {})[k])).map(([k]) => k);
  const lost = [...keep(orig.orders, got.orders).map(k => 'заказ ' + k), ...keep(orig.codex && orig.codex.genes, got.codex.genes).map(k => 'котопедия ' + k),
    ...Object.keys(orig.cats).filter(id => !got.cats[id]).map(id => 'кот ' + id), ...(orig.album || []).filter(e => !got.album.some(x => JSON.stringify(x) === JSON.stringify(e))).map(() => 'запись альбома'),
    ...(got.coins < orig.coins ? ['монеты'] : []), ...(orig.proj ? keep(orig.proj, got.proj).map(k => 'проект ' + k) : [])];
  const res = { prefix: KEY_PREFIX, ver: got.saveVersion + '/' + got.genomeVersion, cats: Object.keys(orig.cats).length + '→' + Object.keys(got.cats).length, repaired: Save.repaired, migRepaired: mig.repaired,
    backup: b1 && b1.reason, backupSame: !!b1 && b1.raw === j.raw, otherUntouched: String(localStorage.getItem(other + 'save')) === localStorage.getItem('__other_before'), valid: validateSave(got), diff,
    lost: lost.length ? lost : 'нет' };
  return 'хранилище: ' + JSON.stringify(res);
})()
//---RELOAD---
//PAGE:/beta/index.html
// Шаг 3: бета (murgradbeta_) — «Загрузить код» (и «Загрузить файл»: файл .txt с тем же кодом идёт тем же путём), коды котов.
(async () => {
  const txt = await (await fetch('/_tmp/samples/__F__.txt')).text(), j = JSON.parse(txt.match(/^\[1\] (\{.*\})$/m)[1]);
  const s0 = document.createElement('script'); s0.src = '/tools/old-saves-compare.js'; document.head.append(s0); await new Promise(r => s0.onload = r);
  const orig = JSON.parse(j.raw); let st, err = null; try { st = await Save.importAny(j.code); } catch (e) { err = e.message; }
  const diff = st ? __cmpSave(orig, JSON.parse(localStorage.getItem('murgradbeta_save'))) : ['не загрузилось: ' + err];
  const b1 = JSON.parse(localStorage.getItem('murgradbeta_backup_1') || 'null');
  const cats = j.catCodes.map(c => { try { const p = CatCode.decode(c); return p.name + ':' + Object.keys(p.g).length + ' генов'; } catch (e) { return 'ОТКАЗ ' + e.message; } });
  const oc = Object.values(orig.cats), first = oc.find(c => c.seed === 7002) || oc[0];
  const catOk = (() => { try { const p = CatCode.decode(j.catCodes[0]); return Object.entries(first.g).every(([g, a]) => JSON.stringify(p.g[g]) === JSON.stringify(a)) && p.name === first.name; } catch { return false; } })();
  return 'код: ' + JSON.stringify({ repaired: Save.repaired, backup: b1 && b1.reason, diff, cats, catOk, codeLen: j.code.length });
})()
