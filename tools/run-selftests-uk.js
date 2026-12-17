// Те же самопроверки на украинском: tools\probe.ps1 -JsFile tools\run-selftests-uk.js
localStorage.setItem(KEY_PREFIX + 'lang', 'uk'); 1
//---RELOAD---
Debug.loadTests().then(async () => { const t0 = performance.now(), r = Debug.runTests(), a = Debug.testsAsync ? await Debug.testsAsync() : [], all = r.concat(a);
  return JSON.stringify({ head: I18N.lang + ' · ' + r[0] + ' · асинхронных: ' + a.length, sec: Math.round((performance.now() - t0) / 1000), fails: all.filter(l => l.startsWith('FAIL')), mine: all.filter(l => /Игра \d|Полировка/.test(l)) }); })
