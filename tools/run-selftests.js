// Debug.runTests() и Debug.testsAsync() в бете: итог и только ошибки. Запуск: tools\probe.ps1 -JsFile tools\run-selftests.js [-KeepTitle]
Debug.loadTests().then(async () => { const t0 = performance.now(), r = Debug.runTests(), a = Debug.testsAsync ? await Debug.testsAsync() : [], all = r.concat(a);
  return JSON.stringify({ head: r[0] + ' · асинхронных: ' + a.length, sec: Math.round((performance.now() - t0) / 1000), fails: all.filter(l => l.startsWith('FAIL')), mine: all.filter(l => /Игра \d|Полировка/.test(l)) }); })
