<#
  Мурград — все проверки одной командой (для беты).
    powershell -ExecutionPolicy Bypass -File tools\run-tests.ps1

  Что делает (ничего не скачивает и никуда не ходит, кроме локального сервера и шрифтов Google):
    1. Поднимает локальный сервер на этой папке и запускает установленный Chrome (или Edge) без окна,
       с отдельным временным профилем (ваши сохранения в обычном браузере не трогаются).
    2. Старое сохранение: создаёт игру в основной версии (index.html, префикс murgrad_), переносит её
       в бету (murgradbeta_) и проверяет, что коты, гены, монеты, опыт и предметы совпали.
    3. Debug.runTests() в бете — должно быть 0 ошибок.
    4. Скриншоты 390×844: дом, город, разведение, Котопедия — днём и ночью; с праздником — город и дом днём и ночью.
    5. Число SVG-элементов на экране и FPS города (и дома) при замедлении процессора в 4 раза — цель не ниже 30.
    6. Волна 0: симуляция опыта для трёх стилей игры; бета открывается двойным щелчком (file://) с модулями и CSP;
       ошибки загрузки модулей и нарушения CSP считаются ошибками; поиск по коду: нет eval, new Function,
       встроенных обработчиков и чужих адресов (кроме Google Fonts).
    7. Нажатия: скрипт сам нажимает мышью и пальцем на кота в комнате, на предмет (выбор, удержание и перетаскивание),
       на здание, кота, голубей и лодку в городе, на разведение, Котопедию и мини-игру — и проверяет, что открылось нужное.
  Бета состоит из модулей (beta/css, beta/js/...): сервер отдаёт их из этой папки как есть.
  Результаты — в папке tests-output (она не отправляется на GitHub, см. .gitignore).
  Управляет браузером по протоколу DevTools — так же, как это делает Playwright, но без установки Node.

  Параметры: -BetaFile <путь>  — проверить другой файл вместо beta\index.html (например, старую копию для сравнения);
             -SkipTests        — без Debug.runTests() (быстрее); -Quick — без скриншотов и FPS; -Port, -Out — порт сервера и папка результатов.
#>
param([string]$BetaFile = '', [int]$Port = 18800, [string]$Out = '', [switch]$SkipTests, [switch]$Quick, [switch]$FpsOnly, [string]$Shots = '', [switch]$Full2)
# -Quick: только сохранения, Debug.runTests и двойной щелчок. -Shots 'casino|fish': скриншоты только экранов, чьё имя подходит (главный home — всегда).
# Вывод по умолчанию короткий (итоги и ошибки); полный журнал — в tests-output\run-log.txt; -Full2 — печатать всё.
$ErrorActionPreference = 'Stop'
$Root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
if (-not $BetaFile) { $BetaFile = Join-Path $Root 'beta\index.html' }
$BetaFile = (Resolve-Path $BetaFile).Path
if (-not $Out) { $Out = Join-Path $Root 'tests-output' }
New-Item -ItemType Directory -Force $Out | Out-Null
$script:LogFile = Join-Path $Out 'run-log.txt'; Set-Content -Path $script:LogFile -Value "Прогон $(Get-Date -Format 'yyyy-MM-dd HH:mm')" -Encoding UTF8
$report = [ordered]@{ started = (Get-Date).ToString('s'); betaFile = $BetaFile }
$fail = New-Object System.Collections.Generic.List[string]
function Say($t) { if ($script:LogFile) { Add-Content -Path $script:LogFile -Value $t -Encoding UTF8 }
  if ($Full2 -or $t -notmatch '^\s{3}' -or $t -match 'FAIL|меньше 30|НЕ СРАБОТАЛО|Итого|ошибок: [1-9]|Ошибка|False') { Write-Host $t } }

# ---------- 1. локальный сервер (отдельный процесс) ----------
$server = Start-Job -ArgumentList $Root, $BetaFile, $Port -ScriptBlock {
  param($Root, $BetaFile, $Port)
  $l = New-Object System.Net.HttpListener; $l.Prefixes.Add("http://localhost:$Port/"); $l.Start()
  $types = @{ '.html' = 'text/html; charset=utf-8'; '.mp3' = 'audio/mpeg'; '.js' = 'text/javascript'; '.css' = 'text/css'; '.json' = 'application/json'; '.svg' = 'image/svg+xml' }
  while ($l.IsListening) {
    $c = $l.GetContext()
    try {
      $p = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath); if ($p -eq '/') { $p = '/index.html' }
      if ($p -eq '/beta/index.html') { $f = $BetaFile } else { $f = [IO.Path]::GetFullPath((Join-Path $Root ($p.TrimStart('/') -replace '/', '\'))) }
      if (($f -eq $BetaFile -or $f.StartsWith($Root + '\')) -and (Test-Path $f -PathType Leaf)) {
        $b = [IO.File]::ReadAllBytes($f); $e = [IO.Path]::GetExtension($f)
        $c.Response.ContentType = $(if ($types[$e]) { $types[$e] } else { 'application/octet-stream' })
        $c.Response.OutputStream.Write($b, 0, $b.Length)
      } else { $c.Response.StatusCode = 404 }
    } catch { $c.Response.StatusCode = 500 }
    $c.Response.Close()
  }
}

# ---------- 2. браузер ----------
$browser = $null
foreach ($k in 'chrome.exe', 'msedge.exe') {
  $v = (Get-ItemProperty "HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\$k" -ErrorAction SilentlyContinue).'(default)'
  if ($v -and (Test-Path $v)) { $browser = $v; break }
}
if (-not $browser) { throw 'Не найден Chrome или Edge.' }
$dbg = $Port + 1
$prof = Join-Path $env:TEMP ('murgrad-test-' + [guid]::NewGuid().ToString('N'))
# видеокарта включена, как в телефоне (без неё безэкранный Chrome рисует всё процессором и FPS занижается в 2–3 раза)
$proc = Start-Process $browser -PassThru -ArgumentList @('--headless=new', '--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu-rasterization', "--remote-debugging-port=$dbg", "--user-data-dir=`"$prof`"",
  '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--mute-audio', '--window-size=390,844', 'about:blank')

$ws = $null
try {
  $target = $null
  for ($i = 0; $i -lt 60 -and -not $target; $i++) {
    Start-Sleep -Milliseconds 300
    try { $target = (Invoke-RestMethod "http://127.0.0.1:$dbg/json/list" -TimeoutSec 3) | Where-Object { $_.type -eq 'page' } | Select-Object -First 1 } catch {}
  }
  if (-not $target) { throw 'Браузер не ответил.' }
  $ws = New-Object System.Net.WebSockets.ClientWebSocket
  $ws.Options.KeepAliveInterval = [TimeSpan]::FromSeconds(20)
  $ws.ConnectAsync([Uri]$target.webSocketDebuggerUrl, [Threading.CancellationToken]::None).Wait()
  $script:cid = 0
  $buf = New-Object byte[] 1048576
  function Receive-Cdp([datetime]$deadline) {
    $ms = New-Object IO.MemoryStream
    do {
      $left = [int][Math]::Max(1, ($deadline - (Get-Date)).TotalMilliseconds)
      $t = $ws.ReceiveAsync((New-Object 'ArraySegment[byte]' (, $buf)), [Threading.CancellationToken]::None)
      if (-not $t.Wait($left)) { throw 'Браузер не ответил вовремя.' }
      $ms.Write($buf, 0, $t.Result.Count)
    } while (-not $t.Result.EndOfMessage)
    [Text.Encoding]::UTF8.GetString($ms.ToArray())
  }
  function Cdp([string]$method, $params = @{}, [int]$timeoutSec = 60) {
    $script:cid++; $my = $script:cid
    $bytes = [Text.Encoding]::UTF8.GetBytes((@{ id = $my; method = $method; params = $params } | ConvertTo-Json -Depth 8 -Compress))
    $ws.SendAsync((New-Object 'ArraySegment[byte]' (, $bytes)), 'Text', $true, [Threading.CancellationToken]::None).Wait()
    $deadline = (Get-Date).AddSeconds($timeoutSec)
    while ($true) {
      $raw = Receive-Cdp $deadline
      if ($raw -notmatch ('"id":' + $my + '[,}]')) { continue }   # события и чужие ответы пропускаем
      $o = $raw | ConvertFrom-Json
      if ($o.error) { throw "$method : $($o.error.message)" }
      return $o.result
    }
  }
  # JS в странице; выражение должно вернуть JSON.stringify(...) или простое значение
  function Js([string]$expr, [int]$timeoutSec = 60) {
    $r = Cdp 'Runtime.evaluate' @{ expression = $expr; awaitPromise = $true; returnByValue = $true } $timeoutSec
    if ($r.exceptionDetails) { throw "Ошибка JS: $($r.exceptionDetails.exception.description)" }
    return $r.result.value
  }
  function Open([string]$path) {
    try { $pe = Js "JSON.stringify(window.__pageErrors || [])"; foreach ($e in ($pe | ConvertFrom-Json)) { $errors.Add($e) } } catch {}
    Cdp 'Page.navigate' @{ url = "http://localhost:$Port$path" } | Out-Null
    for ($i = 0; $i -lt 300; $i++) { # до 60 с: большой основной index.html при загруженном компьютере открывается дольше 20 с
      Start-Sleep -Milliseconds 200
      try { if ((Js "document.readyState === 'complete' && typeof UI !== 'undefined' && !!UI._ready && typeof S !== 'undefined' && !!S") -eq $true) { Start-Sleep -Milliseconds 600; if (-not $script:KeepTitle) { Js "typeof Title !== 'undefined' && Title.skip(); 1" | Out-Null; Start-Sleep -Milliseconds 400 }; return } } catch {}
    }
    throw "Страница $path не загрузилась."
  }
  function Shot([string]$name, [switch]$Full) {
    if ($Shots -and $name -notmatch $Shots -and $name -notmatch '^home') { return }
    $p = @{ format = 'png' }
    if ($Full) { $h = [int](Js 'Math.min(4000, document.documentElement.scrollHeight)'); $p.captureBeyondViewport = $true; $p.clip = @{ x = 0; y = 0; width = 390; height = $h; scale = 1 } }
    $r = Cdp 'Page.captureScreenshot' $p 60
    [IO.File]::WriteAllBytes((Join-Path $Out "$name.png"), [Convert]::FromBase64String($r.data))
  }
  Cdp 'Page.enable' | Out-Null
  # ошибки скриптов, не загрузившиеся файлы модулей (захват на фазе capture) и нарушения Content-Security-Policy
  Cdp 'Page.addScriptToEvaluateOnNewDocument' @{ source = "window.__pageErrors = []; addEventListener('error', e => window.__pageErrors.push(location.pathname + ': ' + (e.target && e.target !== window ? 'не загрузился ' + (e.target.src || e.target.href || e.target.tagName) : e.message)), true); addEventListener('unhandledrejection', e => window.__pageErrors.push(location.pathname + ': ' + String(e.reason))); document.addEventListener('securitypolicyviolation', e => window.__pageErrors.push(location.pathname + ': CSP запретил ' + e.violatedDirective + ' ' + e.blockedURI));" } | Out-Null
  Cdp 'Emulation.setDeviceMetricsOverride' @{ width = 390; height = 844; deviceScaleFactor = 1; mobile = $true } | Out-Null
  $errors = New-Object System.Collections.Generic.List[string]

  # ---------- 3. старое сохранение: основная версия → бета ----------
  Say '1) Старое сохранение: основная игра → бета'
  Open '/index.html'
  Js "localStorage.clear(); Save.broken = true; 1" | Out-Null   # Save.broken — страница больше ничего не запишет
  Open '/index.html'
  $oldRaw = Js @'
(() => { S.coins = 1234; S.dyn.xp = CONFIG.dynasty.levels[6] + 3; S.items = { treat: 2 }; S.playerName = 'Тест';
  S.flags.tutorial = TUTORIAL.done; Save.write(); Save.broken = true; return localStorage.getItem('murgrad_save'); })()
'@
  Js ("localStorage.setItem('murgradbeta_save', " + ($oldRaw | ConvertTo-Json -Compress) + "); 1") | Out-Null
  Open '/beta/index.html'
  $mig = (Js @"
JSON.stringify((() => { const o = $oldRaw, ids = Object.keys(o.cats);
  const same = ids.every(id => S.cats[id] && Object.keys(o.cats[id]).every(k => JSON.stringify(o.cats[id][k]) === JSON.stringify(S.cats[id][k])));
  // уровень по старой таблице (у основной игры она своя; с волны 0 бета переводит опыт на 50 уровней без потери уровня)
  const oldT = typeof DYN_LEVELS_V8 !== 'undefined' && o.saveVersion <= 8 ? DYN_LEVELS_V8 : CONFIG.dynasty.levels, lv = (x, T) => T.reduce((L, v, i) => x >= v ? i + 1 : L, 1);
  return { prefix: KEY_PREFIX, broken: !!Save.broken, cats: ids.length, catsSame: same, coins: [o.coins, S.coins], xp: [o.dyn.xp, S.dyn.xp], lvl: [lv(o.dyn.xp, oldT), Dynasty.level()],
    ver: [o.saveVersion, S.saveVersion], backup: !!localStorage.getItem(KEYS.backup1) || o.saveVersion === S.saveVersion,
    items: JSON.stringify(o.items) === JSON.stringify(S.items), name: S.playerName === o.playerName,
    mainUntouched: !!localStorage.getItem('murgrad_save') }; })())
"@) | ConvertFrom-Json
  $report.oldSave = $mig
  # монеты и опыт не должны уменьшиться (увеличиться могут: случайный стартовый кот иногда сразу выполняет «цель разведения»)
  # уровень династии не должен упасть; при смене версии формата должна появиться резервная копия
  $okMig = (-not $mig.broken) -and $mig.catsSame -and ($mig.coins[1] -ge $mig.coins[0]) -and ($mig.lvl[1] -ge $mig.lvl[0]) -and $mig.items -and $mig.name -and $mig.backup -and ($mig.prefix -eq 'murgradbeta_')
  if (-not $okMig) { $fail.Add('старое сохранение открылось с потерями') }
  Say ("   версия {0}→{1}, коты: {2} (совпали: {3}), монеты {4}→{5}, уровень {6}→{7} (опыт {8}→{9}), предметы: {10}, резервная копия: {11} — {12}" -f $mig.ver[0], $mig.ver[1], $mig.cats, $mig.catsSame, $mig.coins[0], $mig.coins[1], $mig.lvl[0], $mig.lvl[1], $mig.xp[0], $mig.xp[1], $mig.items, $mig.backup, $(if ($okMig) { 'OK' } else { 'ОШИБКА' }))

  # ---------- 3б. сохранение версии 9 (расстановка декора по клеткам) → версия 10 (свободная расстановка) ----------
  Say '1б) Старое сохранение версии 9 (декор по клеткам) → бета'
  $v9Raw = Js @'
(() => { const o = JSON.parse(localStorage.getItem(KEYS.save)); Save.broken = true; o.saveVersion = 9; o.coins = 777;
  o.decor = { owned: { box: 1, lamp: 1, bed: 2, mouse: 1 }, placed: [{ i: 'box', c: 7, r: 'living' }, { i: 'lamp', c: 2, r: 'living' }, { i: 'bed', c: 13, r: 'living' }, { i: 'bed', c: 4, r: 'bedroom' }, { i: 'mouse', c: 9, r: 'living' }] };
  if (o.dyn) delete o.dyn.rw; return JSON.stringify(o); })()
'@
  Js ("localStorage.removeItem(KEYS.backup1); localStorage.removeItem(KEYS.backup2); localStorage.setItem(KEYS.save, " + ($v9Raw | ConvertTo-Json -Compress) + "); 1") | Out-Null
  Open '/beta/index.html'
  $m9 = (Js @"
JSON.stringify((() => { const o = $v9Raw, ids = Object.keys(o.cats), same = ids.every(id => S.cats[id] && S.cats[id].name === o.cats[id].name && JSON.stringify(S.cats[id].g) === JSON.stringify(o.cats[id].g));
  const pos = o.decor.placed.map(p => { const q = Decor.cellPos(p.c, p.i); return S.decor.placed.some(e => e.i === p.i && e.r === p.r && e.x === q.x && e.y === q.y); });
  return { ver: [o.saveVersion, S.saveVersion], cats: ids.length, catsSame: same, coins: [o.coins, S.coins], xp: [o.dyn.xp, S.dyn.xp], placed: [o.decor.placed.length, S.decor.placed.length], samePlaces: pos.every(Boolean),
    owned: JSON.stringify(o.decor.owned) === JSON.stringify(S.decor.owned), backup: !!localStorage.getItem(KEYS.backup1), valid: validateSave(S).length === 0 }; })())
"@) | ConvertFrom-Json
  $report.oldSaveV9 = $m9
  $ok9 = $m9.catsSame -and ($m9.coins[1] -ge $m9.coins[0]) -and ($m9.xp[1] -ge $m9.xp[0]) -and ($m9.placed[1] -eq $m9.placed[0]) -and $m9.samePlaces -and $m9.owned -and $m9.backup -and $m9.valid -and ($m9.ver[1] -eq 10)
  if (-not $ok9) { $fail.Add('сохранение версии 9 открылось с потерями') }
  Say ("   версия {0}→{1}, коты: {2} (совпали: {3}), монеты {4}→{5}, декор: {6}→{7} (на тех же местах: {8}), кладовка: {9}, резервная копия: {10} — {11}" -f $m9.ver[0], $m9.ver[1], $m9.cats, $m9.catsSame, $m9.coins[0], $m9.coins[1], $m9.placed[0], $m9.placed[1], $m9.samePlaces, $m9.owned, $m9.backup, $(if ($ok9) { 'OK' } else { 'ОШИБКА' }))

  # ---------- 3в. сохранение версии 10 до волны 2 (без районов города) → бета с волной 2 ----------
  Say '1в) Сохранение версии 10 (до волны 2, без районов) → бета'
  $v10Raw = Js "(() => { const o = JSON.parse(localStorage.getItem(KEYS.save)); Save.broken = true; o.coins = 555; delete o.city; return JSON.stringify(o); })()"
  Js ("localStorage.setItem(KEYS.save, " + ($v10Raw | ConvertTo-Json -Compress) + "); 1") | Out-Null
  Open '/beta/index.html'
  $m10 = (Js @"
JSON.stringify((() => { const o = $v10Raw, ids = Object.keys(o.cats), same = ids.every(id => S.cats[id] && S.cats[id].name === o.cats[id].name && JSON.stringify(S.cats[id].g) === JSON.stringify(o.cats[id].g));
  UI.show('town'); const map = !!document.querySelector('.townmap .tsheet[data-s=ne]'); UI.show('home');
  return { ver: [o.saveVersion, S.saveVersion], cats: ids.length, catsSame: same, coins: [o.coins, S.coins], xp: [o.dyn.xp, S.dyn.xp], placed: [o.decor.placed.length, S.decor.placed.length],
    items: JSON.stringify(o.items) === JSON.stringify(S.items), orders: JSON.stringify(o.orders) === JSON.stringify(S.orders), map, valid: validateSave(S).length === 0 }; })())
"@) | ConvertFrom-Json
  $report.oldSaveV10 = $m10
  $ok10 = $m10.catsSame -and ($m10.coins[1] -ge $m10.coins[0]) -and ($m10.xp[1] -ge $m10.xp[0]) -and ($m10.placed[1] -eq $m10.placed[0]) -and $m10.items -and $m10.map -and $m10.valid -and ($m10.ver[1] -eq 10)
  if (-not $ok10) { $fail.Add('сохранение версии 10 (до волны 2) открылось с потерями') }
  Say ("   версия {0}→{1}, коты: {2} (совпали: {3}), монеты {4}→{5}, опыт {6}→{7}, декор {8}→{9}, предметы: {10}, заказы: {11}, город ×2: {12} — {13}" -f $m10.ver[0], $m10.ver[1], $m10.cats, $m10.catsSame, $m10.coins[0], $m10.coins[1], $m10.xp[0], $m10.xp[1], $m10.placed[0], $m10.placed[1], $m10.items, $m10.orders, $m10.map, $(if ($ok10) { 'OK' } else { 'ОШИБКА' }))

  # ---------- 1г. новый игрок (пункт 5): чистое хранилище → начальный экран → оба режима генетики ----------
  Say '1г) Новый игрок: начальный экран, оба режима'
  $played = Js "localStorage.getItem(KEYS.save)"   # обычная игра — вернётся после проверки новичка (FPS и нажатия меряются на ней)
  $report.newPlayer = @()
  foreach ($mode in 0, 1) {
    Js "localStorage.clear(); Save.broken = true; 1" | Out-Null
    $script:KeepTitle = $true; Open '/beta/index.html'; $script:KeepTitle = $false
    $before = (Js "JSON.stringify({ title: !!document.querySelector('.title-scr .tgo'), text: document.querySelector('.title-scr') ? document.querySelector('.title-scr').textContent : '', cats: Cats.list().length, beta: !!document.querySelector('.title-scr .betatag') })") | ConvertFrom-Json
    Js @"
(() => { const b = s => [...document.querySelectorAll('.title-scr button')].find(x => x.textContent.includes(s)); b('Новая игра').click();
  setTimeout(() => { document.querySelectorAll('.title-scr .tmode')[$mode].click(); setTimeout(() => { document.querySelector('.title-scr input').value = 'Тест$mode'; b('Начать').click(); }, 150); }, 150); return 1; })()
"@ | Out-Null
    $wait = $(if ($mode -eq 0 -and -not $Quick) { 60 } else { 5 }); Start-Sleep -Seconds $wait   # минута бездействия: опыт сам не начисляется
    $np = (Js @"
JSON.stringify((() => { const P = Cats.list(), tiers = P.map(c => rarityOf(Cats.pheno(c)).tier);
  return { mode: $mode, idle: $wait, cats: P.length, tiers, unc: tiers.filter(t => t === 'uncommon').length, mut: P.some(c => GENE_IDS.some(g => c.g[g].some(a => GENES[g].alleles[a].mutant))),
    sexes: P.map(c => Adv.on() ? Adv.sex(c) : '-'), adv: Adv.on(), lvl: Dynasty.level(), xp: S.dyn.xp, name: S.dynName || '', closed: !document.querySelector('.title-scr:not(.out)'), saved: !!localStorage.getItem(KEYS.save), errs: (window.__pageErrors || []).length }; })())
"@) | ConvertFrom-Json
    $okNp = $before.title -and $before.beta -and $before.cats -eq 0 -and $np.cats -eq 2 -and -not $np.mut -and $np.unc -le 1 -and -not ($np.tiers | ? { $_ -ne 'common' -and $_ -ne 'uncommon' }) -and $np.lvl -eq 1 -and $np.xp -eq 0 -and $np.closed -and $np.saved -and $np.errs -eq 0 -and $np.name -eq "Тест$mode" -and ($np.adv -eq ($mode -eq 1)) -and ($mode -eq 0 -or (($np.sexes | Sort-Object) -join '') -eq 'fm')
    $report.newPlayer += $np
    if (-not $okNp) { $fail.Add("новый игрок (режим $mode): " + ($np | ConvertTo-Json -Compress)) }
    Say ("   {0}: экран {1}, котов {2} ({3}), пол {4}, уровень {5}, опыт {6} после {7} с, ошибок {8} — {9}" -f $(if ($mode) { 'продвинутая' } else { 'обычная' }), $before.title, $np.cats, ($np.tiers -join '/'), ($np.sexes -join '/'), $np.lvl, $np.xp, $np.idle, $np.errs, $(if ($okNp) { 'OK' } else { 'ОШИБКА' }))
  }
  if (-not $Quick) { # скриншоты начального экрана: новый игрок (шаги) и «Продолжить»
    Js "localStorage.clear(); Save.broken = true; 1" | Out-Null; $script:KeepTitle = $true; Open '/beta/index.html'; Shot 'title-new'
    Js "[...document.querySelectorAll('.title-scr button')].find(x => x.textContent.includes('Новая игра')).click(); 1" | Out-Null; Start-Sleep -Milliseconds 400; Shot 'title-mode'
    Js "document.querySelectorAll('.title-scr .tmode')[0].click(); 1" | Out-Null; Start-Sleep -Milliseconds 400; Shot 'title-name'
    Js "[...document.querySelectorAll('.title-scr button')].find(x => x.textContent.includes('Начать')).click(); 1" | Out-Null; Start-Sleep -Milliseconds 800
    Open '/beta/index.html'; Shot 'title-continue'; $script:KeepTitle = $false
  }
  Js ("localStorage.clear(); Save.broken = true; localStorage.setItem(KEYS.save, " + ($played | ConvertTo-Json -Compress) + "); 1") | Out-Null; Open '/beta/index.html'

  # ---------- 4. Debug.runTests() ----------
  if (-not $SkipTests) {
    Say '2) Debug.runTests() — пара минут'
    $t = (Js "Debug.loadTests().then(async () => { const t0 = performance.now(), r = Debug.runTests(), a = Debug.testsAsync ? await Debug.testsAsync() : [], all = r.concat(a), af = a.filter(l => l.startsWith('FAIL')).length; return JSON.stringify({ head: r[0] + (a.length ? ' + асинхронных: ' + a.length + ', ошибок: ' + af : ''), fails: all.filter(l => l.startsWith('FAIL')), sec: Math.round((performance.now() - t0) / 1000) }); })" 900) | ConvertFrom-Json
    $report.tests = $t; Say "   $($t.head) (за $($t.sec) с)"
    foreach ($f in $t.fails) { Say "   $f"; $fail.Add($f) }
    Open '/beta/index.html'
  }
  # симуляция опыта династии для трёх стилей игры (таблица баланса, волна 0)
  $sim = Js "typeof Debug.balanceSim === 'function' ? JSON.stringify(Object.keys(Debug.STYLES).map(k => Debug.balanceSim(k))) : '[]'"
  $report.balanceSim = ($sim | ConvertFrom-Json)
  foreach ($r in $report.balanceSim) { Say ("   {0,-16} ур.10 — {1} ч, ур.25 — {2} ч, ур.40 — {3} ч, ур.50 — {4} ч{5}" -f $r.'стиль', $r.'ур.10, ч', $r.'ур.25, ч', $r.'ур.40, ч', $r.'ур.50, ч', $(if ($r.'ур.10, дней') { " (≈ $($r.'ур.10, дней') / $($r.'ур.25, дней') / $($r.'ур.50, дней') дней)" } else { '' })) }

  if (-not $Quick) { # -Quick: только сохранение, тесты и двойной щелчок — без скриншотов и FPS
  if (-not $FpsOnly) { # -FpsOnly: только замер FPS (для быстрой проверки графики)
  # ---------- 5. скриншоты и счёт элементов ----------
  $countJs = @'
JSON.stringify((() => { const scr = document.querySelector('.screen.on'); if (!scr) return {};
  const els = [...scr.querySelectorAll('svg *')], W = innerWidth, H = innerHeight; let vis = 0;
  for (const e of els){ const r = e.getBoundingClientRect(); if (!r.width && !r.height) continue; let b = { top: 0, left: 0, right: W, bottom: H };
    const clip = e.closest('.tscroll, .room'); if (clip){ const c = clip.getBoundingClientRect(); b = { top: Math.max(0, c.top), left: Math.max(0, c.left), right: Math.min(W, c.right), bottom: Math.min(H, c.bottom) }; }
    if (r.bottom > b.top && r.top < b.bottom && r.right > b.left && r.left < b.right) vis++; }
  return { all: els.length, visible: vis, uses: scr.querySelectorAll('svg use').length }; })())
'@
  Js "Dev.unlockAll && Dev.unlockAll(); S.flags.tutorial = TUTORIAL.done; 1" | Out-Null
  # праздничные окна (новый мифический кот и т. п.) закрываем, чтобы они не загораживали экраны
  $closeCel = "(() => { const o = document.querySelectorAll('.celebrate'); o.forEach(x => x.click()); return o.length; })()"
  for ($k = 0; $k -lt 8; $k++) { Start-Sleep -Milliseconds 700; if ([int](Js $closeCel) -eq 0 -and $k -gt 1) { break } }
  $report.screens = [ordered]@{}
  Say '3) Скриншоты 390×844 (дом, город, разведение, Котопедия — день и ночь; праздник — город и дом)'
  foreach ($hol in @($false, $true)) {
    $scrs = if ($hol) { @('home', 'town') } else { @('home', 'cats', 'town', 'breed', 'codex') }
    foreach ($ph in @('day', 'night')) {
      foreach ($s in $scrs) {
        $name = $(if ($hol) { "ny-" } else { '' }) + "$s-$ph"
        Js "Holiday.force = $(if ($hol) { 'true' } else { 'null' }); S.settings.dayMode = '$ph'; if (typeof DayClock !== 'undefined') DayClock.cur = null; UI.show('$s'); scrollTo(0, 0); 1" | Out-Null
        Start-Sleep -Milliseconds 1500
        if ($s -eq 'town') { Js "(() => { const m = document.querySelector('.townmap'); if (m) m.scrollIntoView({ block: 'center' }); return 1; })()" | Out-Null; Start-Sleep -Milliseconds 300 }
        if ($s -eq 'home') { Js "(() => { const m = document.querySelector('#scr-home .room, #scr-home .house'); if (m) m.scrollIntoView({ block: 'center' }); return 1; })()" | Out-Null; Start-Sleep -Milliseconds 300 }
        if ([int](Js $closeCel) -gt 0) { Start-Sleep -Milliseconds 700; Js $closeCel | Out-Null; Start-Sleep -Milliseconds 300 }
        $cnt = (Js $countJs) | ConvertFrom-Json
        $report.screens[$name] = $cnt
        Shot $name
        Say ("   {0,-14} элементов SVG: всего {1}, видно {2}, <use> {3}" -f $name, $cnt.all, $cnt.visible, $cnt.uses)
      }
    }
  }
  Js "Holiday.force = null; delete S.settings.dayMode; 1" | Out-Null

  # этап 2: казино (все 4 игры) и рыбы в Котопедии
  if (-not $Shots -or 'casino-fish' -match $Shots) {
  Say '3г) Казино и рыбы'
  Js "S.coins = Math.max(S.coins, 300); UI.show('home'); 1" | Out-Null
  foreach ($t in @('wheel', 'slot', 'jack', 'crash')) {
    Js "UI.closeSheets(); UI.casinoTab = '$t'; UI.openCasino(); 1" | Out-Null; Start-Sleep -Milliseconds 700
    if ($t -eq 'jack') { Js "(() => { const b = [...document.querySelectorAll('.sheet.casino button')].find(x => x.textContent === 'Раздать'); if (b) b.click(); return 1; })()" | Out-Null; Start-Sleep -Milliseconds 1300 }
    $cnt = (Js $countJs) | ConvertFrom-Json; $ov = Js "(() => { const s = document.querySelector('.sheet.casino'); return s ? s.scrollWidth - s.clientWidth : -1; })()"
    Shot "casino-$t"; Say ("   casino-{0,-15} элементов SVG: видно {1}, лишняя ширина {2}px" -f $t, $cnt.visible, $ov)
    if ([int]$ov -gt 1) { $fail.Add("казино шире экрана ($t)") }
  }
  Js "(() => { if (S.casino.jack) Casino.jackStand(); UI.closeSheets(); for (const id of FISH_IDS) S.fish.seen[id] = S.fish.seen[id] || Date.now(); UI.codexTab = 'fish'; UI.show('codex'); scrollTo(0, 0); return 1; })()" | Out-Null
  Start-Sleep -Milliseconds 900; Shot 'casino-fish-codex' -Full
  }
  # этап 3: выставки, экспедиции, башня
  if (-not $Shots -or 'w3-shows-trips-tower' -match $Shots) {
  Say '3д) Выставки, экспедиции, башня'
  foreach ($k in @('openShows', 'openTrips', 'openTower')) {
    Js "UI.closeSheets(); UI.show('town'); UI.$k(); 1" | Out-Null; Start-Sleep -Milliseconds 900
    $ov = Js "(() => { const s = document.querySelector('.sheet'); return s ? s.scrollWidth - s.clientWidth : -1; })()"
    Shot "w3-$k"; Say ("   w3-{0,-18} лишняя ширина {1}px" -f $k, $ov); if ([int]$ov -gt 1) { $fail.Add("окно $k шире экрана") }
  }
  Js "UI.closeSheets(); 1" | Out-Null
  }
  # этап 7: семь новых мини-игр дворика
  if (-not $Shots -or 'w7-play' -match $Shots) {
  Say '3и) Новые мини-игры дворика'
  foreach ($g in @('merge', 'roof', 'rhythm', 'race', 'laser', 'hide', 'mem')) {
    $call = if ($g -eq 'race') { "UI.raceRun(Cats.list()[0])" } else { "UI.playGame('$g')" }
    Js "UI.closeSheets(); UI.show('home'); document.querySelectorAll('.lvlup,.celebrate').forEach(e => e.remove()); $call; 1" | Out-Null; Start-Sleep -Milliseconds 700
    $ov = Js "(() => { const s = document.querySelector('.sheet'); return s ? s.scrollWidth - s.clientWidth : -1; })()"
    Shot "w7-$g"; Say ("   {0,-22} лишняя ширина {1}px" -f "w7-$g", $ov); if ([int]$ov -gt 1 -or [int]$ov -lt 0) { $fail.Add("игра ${g}: окно не открылось или шире экрана") }
  }
  Js "UI.closeSheets(); 1" | Out-Null
  }
  # этап 6: династия (достижения, новая династия, генетика), достижения, Часовщик
  if (-not $Shots -or 'w6-dyn-ach' -match $Shots) {
  Say '3з) Династия и достижения'
  foreach ($k in @('openDynasty()', 'openAch()')) {
    Js "UI.closeSheets(); UI.show('home'); UI.$k; setTimeout(() => { const s = document.querySelector('.sheet'); if (s) s.scrollTop = s.scrollHeight; }, 400); 1" | Out-Null; Start-Sleep -Milliseconds 900
    $ov = Js "(() => { const s = document.querySelector('.sheet'); return s ? s.scrollWidth - s.clientWidth : -1; })()"
    $nm = 'w6-' + ($k -replace '[^a-zA-Z0-9]', ''); Shot $nm; Say ("   {0,-22} лишняя ширина {1}px" -f $nm, $ov); if ([int]$ov -gt 1) { $fail.Add("окно $k шире экрана") }
  }
  Js "UI.closeSheets(); 1" | Out-Null
  }
  # этап 5: сад, кухня, украшения города, фото-ателье
  if (-not $Shots -or 'w5-garden-photo-decor' -match $Shots) {
  Say '3ж) Сад, украшения, фото'
  foreach ($k in @('openGarden()', "openGarden('kitchen')", 'openTownDecor()', 'openPhoto()')) {
    Js "UI.closeSheets(); UI.show('home'); S.coins = Math.max(S.coins, 300); if (!Garden.st().beds[0]) { Garden.plant(0, 'strawberry'); Garden.plant(1, 'mint'); Garden.st().beds[1].at -= 40 * 60e3; } UI.$k; 1" | Out-Null; Start-Sleep -Milliseconds 900
    $ov = Js "(() => { const s = document.querySelector('.sheet'); return s ? s.scrollWidth - s.clientWidth : -1; })()"
    $nm = 'w5-' + ($k -replace '[^a-zA-Z0-9]', ''); Shot $nm; Say ("   {0,-22} лишняя ширина {1}px" -f $nm, $ov); if ([int]$ov -gt 1) { $fail.Add("окно $k шире экрана") }
  }
  Js "UI.closeSheets(); 1" | Out-Null
  }
  # этап 4: «Игровой дворик»
  if (-not $Shots -or 'play-drop-g2048-sort' -match $Shots) {
  Say '3е) Игровой дворик'
  foreach ($k in @('openPlayground', 'playDrop', 'play2048', 'playSort(9)')) {
    $call = $(if ($k -match '\(') { $k } else { "$k()" })
    Js "UI.closeSheets(); UI.show('home'); UI.$call; 1" | Out-Null; Start-Sleep -Milliseconds 900
    $ov = Js "(() => { const s = document.querySelector('.sheet'); return s ? s.scrollWidth - s.clientWidth : -1; })()"
    $nm = 'play-' + ($k -replace '[^a-zA-Z0-9]', ''); Shot $nm; Say ("   {0,-22} лишняя ширина {1}px" -f $nm, $ov); if ([int]$ov -gt 1) { $fail.Add("окно $k шире экрана") }
  }
  Js "UI.closeSheets(); 1" | Out-Null
  }
  if (-not $Shots -or 'room-set-shop' -match $Shots) {
  # волна 1: все комнаты днём и ночью (с котами и набором), каждый набор целиком, магазин декора
  Say '3б) Комнаты днём и ночью, наборы декора, магазин'
  Js @'
(() => { const t = Cats.list()[0], ch = ['sleepy', 'calm', 'goof', 'proud', 'sly', 'dreamer', 'klutz'];
  for (let i = Cats.list().length; i < 11; i++){ const c = Cats.make({ g: JSON.parse(JSON.stringify(t.g)), name: 'Кот' + i, seed: 4000 + i * 97, char: ch[i % 7], quirk: 0 }); c.home = 'house'; Cats.add(c); }
  window.__room = (r, ids, cats) => { S.decor.placed = S.decor.placed.filter(p => p.r !== r); for (const id of ids){ S.decor.owned[id] = Math.max(S.decor.owned[id] || 0, S.decor.placed.filter(p => p.i === id).length + 1); Decor.put(id, r); }
    Cats.list().filter(c => c.home === 'house').forEach((c, i) => { if (i < cats) c.room = r; else if (c.room === r) c.room = r === 'living' ? 'bedroom' : 'living'; });
    S.rooms.open = ROOM_IDS.slice(); UI.room = r; UI.houseView = false; UI.deco.edit = false; UI.catPos = {}; };
  return 1; })()
'@ | Out-Null
  $roomSets = [ordered]@{ living = 'forest'; bedroom = 'pink'; kitchen = 'sea'; attic = 'attic'; playroom = 'play'; garden = 'green'; study = 'forest'; spa = 'sea'; workshop = 'play'; observatory = 'attic' }
  $extra = @{ living = "'sofa','lamp','bookshelf','wallshelf','ball'"; bedroom = "'wardrobe','drawer','painting'"; kitchen = "'bowls','fountain','stool'"; attic = "'wardrobe','globe','books'"; playroom = "'tower','mouse','flags'"; garden = "'sunspot','butterfly','hangpot'"; study = "'bookshelf','globe','lamp'"; spa = "'plant','rug'"; workshop = "'tower','box'"; observatory = "'globe','books'" }
  foreach ($r in $roomSets.Keys) {
    foreach ($ph in @('day', 'night')) {
      $name = "room-$r-$ph"
      Js "S.settings.dayMode = '$ph'; DayClock.cur = null; __room('$r', DECOR_SETS.$($roomSets[$r]).items.concat([$($extra[$r])]), 9); UI.show('home'); 1" | Out-Null
      Start-Sleep -Milliseconds 1300
      Js "(() => { document.querySelectorAll('.celebrate').forEach(x => x.click()); const m = document.querySelector('#scr-home .room'); if (m) m.scrollIntoView({ block: 'center' }); return 1; })()" | Out-Null; Start-Sleep -Milliseconds 400
      $cnt = (Js $countJs) | ConvertFrom-Json; $report.screens[$name] = $cnt; Shot $name
      Say ("   {0,-22} элементов SVG: всего {1}, видно {2}" -f $name, $cnt.all, $cnt.visible)
      if ([int]$cnt.visible -gt 1500) { $fail.Add("больше 1500 видимых элементов SVG: $name") }
    }
  }
  foreach ($k in $roomSets.Values) {
    $name = "set-$k"
    Js "S.settings.dayMode = 'day'; DayClock.cur = null; if (typeof __room === 'function') __room('living', DECOR_SETS.$k.items, 0); UI.show('home'); 1" | Out-Null
    Start-Sleep -Milliseconds 1200
    $st = (Js "(() => { const m = document.querySelector('#scr-home .room'); if (m) m.scrollIntoView({ block: 'center' }); const b = document.querySelector('.setbar'); return JSON.stringify({ bar: b ? b.textContent : '', fx: document.querySelectorAll('.room .sfx').length, placed: Decor.inRoom('living').length }); })()") | ConvertFrom-Json
    Start-Sleep -Milliseconds 400; Shot $name
    Say ("   {0,-22} предметов {1}, частиц эффекта {2}, «{3}»" -f $name, $st.placed, $st.fx, $st.bar)
    if ($st.bar -notmatch 'собран') { $fail.Add("набор $k не собрался в комнате") }
  }
  foreach ($tab in @('all', 'sets')) {
    Js "UI.shopTab = '$tab'; UI.show('home'); UI.openShop(); 1" | Out-Null; Start-Sleep -Milliseconds 900
    $ov = Js "(() => { const s = document.querySelector('.shop'); return s ? s.scrollWidth - s.clientWidth : -1; })()"
    Shot "shop-$tab"; Say ("   shop-{0,-17} лишняя ширина: {1}px" -f $tab, $ov)
    if ([int]$ov -gt 1) { $fail.Add("магазин декора шире экрана ($tab)") }
    Js "(() => { [...document.querySelectorAll('button')].filter(b => b.textContent === 'Закрыть').forEach(b => b.click()); return 1; })()" | Out-Null; Start-Sleep -Milliseconds 400
  }
  Js "delete S.settings.dayMode; 1" | Out-Null
  }
  if (-not $Shots -or 'intr' -match $Shots) {
  # пункт 10: интерьеры всех зданий (день; два — ночью)
  Say '3г) Интерьеры зданий'
  $blds = (Js "JSON.stringify(Object.keys(INTERIORS).filter(b => b !== 'houses' && b !== 'casino'))") | ConvertFrom-Json
  foreach ($b in $blds) { foreach ($ph in $(if ($b -eq 'cafe' -or $b -eq 'library') { @('day', 'night') } else { @('day') })) {
    Js "(() => { UI.closeSheets(); document.querySelectorAll('.celebrate').forEach(x => x.remove()); S.settings.dayMode = '$ph'; DayClock.cur = null; UI.openBuilding('$b'); const s = document.querySelector('.sheet .intrwrap'); if (s) s.scrollIntoView({ block: 'center' }); return 1; })()" | Out-Null; Start-Sleep -Milliseconds 600
    $cnt = (Js $countJs) | ConvertFrom-Json; $has = Js "!!document.querySelector('.sheet .intrwrap svg')"
    $name = "intr-$b$(if ($ph -eq 'night') { '-night' } else { '' })"; Shot $name; Say ("   {0,-22} элементов SVG видно {1}, интерьер: {2}" -f $name, $cnt.visible, $has)
    if ($has -ne $true) { $fail.Add("интерьер ${b} не открылся") }
  } }
  Js "UI.closeSheets(); delete S.settings.dayMode; 1" | Out-Null
  }
  if (-not $Shots -or 'district' -match $Shots) {
  # волна 2: каждый район города днём и ночью, с праздником и без
  Say '3в) Районы города: день и ночь, с праздником и без'
  $nav = (Js "JSON.stringify(TOWN_MAP.nav())") | ConvertFrom-Json
  foreach ($hol in @($false, $true)) { foreach ($ph in @('day', 'night')) {
    Js "Holiday.force = $(if ($hol) { 'true' } else { 'null' }); S.settings.dayMode = '$ph'; DayClock.cur = null; UI.show('town'); 1" | Out-Null; Start-Sleep -Milliseconds 1300
    Js "(() => { document.querySelectorAll('.celebrate').forEach(x => x.click()); const m = document.querySelector('.townmap'); scrollTo(0, m.getBoundingClientRect().top + scrollY - 70); return 1; })()" | Out-Null
    foreach ($d in $nav) {
      $name = "district-$($d.id)-$ph$(if ($hol) { '-ny' } else { '' })"
      Js "(() => { const s = document.querySelector('.townmap .tscroll'); s.scrollLeft = $($d.at[0]) - s.clientWidth / 2; s.scrollTop = $($d.at[1]) - s.clientHeight / 2; return 1; })()" | Out-Null; Start-Sleep -Milliseconds 500
      $cnt = (Js $countJs) | ConvertFrom-Json; $parts = [int](Js "document.querySelectorAll('.townmap .tfall i, .townmap .snow i').length")
      $report.screens[$name] = $cnt; Shot $name
      Say ("   {0,-26} элементов SVG: всего {1}, видно {2}, частиц {3}" -f $name, $cnt.all, $cnt.visible, $parts)
      if ([int]$cnt.visible -gt 1500) { $fail.Add("больше 1500 видимых элементов SVG: $name") }
      if ($parts -gt 40) { $fail.Add("больше 40 частиц: $name") }
    } } }
  Js "Holiday.force = null; delete S.settings.dayMode; 1" | Out-Null
  }
  } # конец пропуска скриншотов для -FpsOnly
  # ---------- 6. FPS при замедлении процессора в 4 раза ----------
  Say '4) FPS при замедлении процессора в 4 раза (цель — не ниже 30)'
  # три замера по 1,5 с, берём средний по величине (медиану) — случайные подтормаживания машины не портят итог
  $fpsJs = "(async () => { const one = () => new Promise(res => { let n = 0, t0 = 0; const f = t => { if (!t0) t0 = t; n++; if (t - t0 < 1500) requestAnimationFrame(f); else res(n * 1000 / (t - t0)); }; requestAnimationFrame(f); }); const a = []; for (let i = 0; i < 3; i++) a.push(await one()); a.sort((x, y) => x - y); return Math.round(a[1] * 10) / 10; })()"
  $gpu = Js "(() => { try { const g = document.createElement('canvas').getContext('webgl'); const e = g && g.getExtension('WEBGL_debug_renderer_info'); return g ? String(e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)) : 'нет WebGL'; } catch (x) { return 'нет WebGL'; } })()"
  $soft = $gpu -match 'SwiftShader|Software|Basic Render|нет WebGL'
  $report.gpu = $gpu; Say "   рисует: $gpu$(if ($soft) { ' — БЕЗ видеокарты, кадры занижены' })"
  # игра открывается заново: после десятков скриншотов страница накапливает лишнее, а игрок видит свежую страницу
  if (-not $FpsOnly) { Open '/beta/index.html'; Start-Sleep -Milliseconds 1500 }
  Cdp 'Emulation.setCPUThrottlingRate' @{ rate = 4 } | Out-Null
  $report.fps = [ordered]@{}
  $cases = @(
    @{ n = 'эталон: пустой экран'; js = "Holiday.force = null; UI.show('breed'); scrollTo(0, 0); 1"; ref = $true },
    @{ n = 'город, экономно'; js = "Holiday.force = null; S.settings.dayMode = 'day'; S.settings.gfx = 'eco'; if (typeof Gfx !== 'undefined') Gfx.apply(); DayClock.cur = null; UI.show('town'); document.querySelector('.townmap').scrollIntoView({ block: 'center' }); 1"; after = "delete S.settings.gfx; if (typeof Gfx !== 'undefined') Gfx.apply(); 1" },
    @{ n = 'город, день'; js = "Holiday.force = null; S.settings.dayMode = 'day'; DayClock.cur = null; UI.show('town'); document.querySelector('.townmap').scrollIntoView({ block: 'center' }); 1" },
    @{ n = 'город, ночь'; js = "Holiday.force = null; S.settings.dayMode = 'night'; DayClock.cur = null; UI.show('town'); document.querySelector('.townmap').scrollIntoView({ block: 'center' }); 1" },
    @{ n = 'город, ярмарка и пруд'; js = "Holiday.force = null; S.settings.dayMode = 'day'; DayClock.cur = null; UI.show('town'); document.querySelector('.townmap').scrollIntoView({ block: 'center' }); (s => { s.scrollLeft = 895 - s.clientWidth / 2; s.scrollTop = 230 - s.clientHeight / 2; })(document.querySelector('.townmap .tscroll')); 1" },
    @{ n = 'город, маяк ночью'; js = "Holiday.force = null; S.settings.dayMode = 'night'; DayClock.cur = null; UI.show('town'); document.querySelector('.townmap').scrollIntoView({ block: 'center' }); (s => { s.scrollLeft = 1290 - s.clientWidth / 2; s.scrollTop = 600 - s.clientHeight / 2; })(document.querySelector('.townmap .tscroll')); 1" },
    @{ n = 'город, смена фазы'; js = "delete S.settings.dayMode; DayClock.cur = 'x'; S.settings.dayMode = 'night'; DayClock.apply(false); 1"; noWait = $true },
    @{ n = 'город, праздник'; js = "Holiday.force = true; S.settings.dayMode = 'night'; DayClock.cur = null; UI.show('town'); document.querySelector('.townmap').scrollIntoView({ block: 'center' }); 1" },
    @{ n = 'дом, полная комната'; js = "Holiday.force = null; S.settings.dayMode = 'night'; DayClock.cur = null; if (typeof __room === 'function') __room('living', DECOR_SETS.sea.items.concat(['sofa','lamp','bookshelf','wardrobe','ball','bed','tower','plant','painting','wallshelf','hearth','rug']), 9); UI.show('home'); (document.querySelector('#scr-home .room') || document.body).scrollIntoView({ block: 'center' }); 1" },
    @{ n = 'дворик, бег по крышам'; js = "Holiday.force = null; UI.closeSheets(); UI.show('home'); UI.playGame('roof'); setTimeout(() => { const b = document.querySelector('.roofbox'); if (b) b.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }, 300); 1" },
    @{ n = 'дворик, котопад'; js = "Holiday.force = null; UI.closeSheets(); UI.show('home'); UI.playDrop(); setTimeout(() => { const D = UI._dropD; if (D) for (let i = 0; i < 28; i++){ D.cur = i % 5; Play.dropAdd(D, 20 + (i * 41) % 260); } }, 300); 1" },
    @{ n = 'дом в разрезе, ночь'; js = "UI.closeSheets(); Holiday.force = null; S.settings.dayMode = 'night'; DayClock.cur = null; S.rooms.open = ROOM_IDS.slice(); UI.houseView = true; UI.show('home'); (document.querySelector('#scr-home .house') || document.body).scrollIntoView({ block: 'center' }); 1" },
    @{ n = 'дом, праздник'; js = "UI.closeSheets(); Holiday.force = true; S.settings.dayMode = 'day'; DayClock.cur = null; UI.houseView = false; UI.show('home'); (document.querySelector('#scr-home .room') || document.body).scrollIntoView({ block: 'center' }); 1" }
  )
  foreach ($c in $cases) {
    Js $c.js | Out-Null; if (-not $c.noWait) { Start-Sleep -Milliseconds 1500 }
    $fps = [double](Js $fpsJs 60)
    if ($c.after) { Js $c.after | Out-Null }
    $report.fps[$c.n] = $fps
    if ($c.ref) { $refFps = $fps; Say ("   {0,-22} {1} FPS (столько даёт сам браузер без картинок — потолок для этой машины)" -f $c.n, $fps); continue }
    $diag = Js "(() => { const vis = [...document.querySelectorAll('svg *')].filter(n => { const b = n.getBoundingClientRect(); return b.width && b.bottom > 0 && b.top < innerHeight && b.right > 0 && b.left < innerWidth; }).length; return 'элементов ' + vis + ', анимаций ' + document.getAnimations().length + (typeof Town !== 'undefined' && Town.raining() ? ', дождь' : '') + (S.flags.tutorial < TUTORIAL.done ? ', обучение' : ''); })()"
    Say ("   {0,-22} {1} FPS {2}  ({3})" -f $c.n, $fps, $(if ($fps -ge 30) { 'OK' } else { '— меньше 30' }), $diag)
    if ($fps -lt 30) { $fail.Add("FPS ниже 30: $($c.n) = $fps") }
  }
  # --- пункт 17: 200 котов — переход на вкладку «Коты» при замедлении в 4 раза (цель < 0,2 с, считая раскладку страницы) ---
  $cl = (Js "(async () => { UI.closeSheets(); const keep = JSON.stringify(S.cats), ss = Save.schedule; Save.schedule = () => {}; const R = mulberry32(5);
    for (let i = Cats.list().length; i < 200; i++){ const c = Cats.make({ g: Genetics.wildGenotype(R), name: 'Кот' + i, seed: 1000 + i }); c.home = 'house'; c.born = Date.now() - 864e5; c.grownAt = Date.now() - 1000; S.cats[c.id] = c; }
    const t = []; for (let k = 0; k < 3; k++){ UI.show('breed'); await new Promise(r => setTimeout(r, 300)); const t0 = performance.now(); UI.show('cats'); document.body.offsetHeight; t.push(performance.now() - t0); await new Promise(r => setTimeout(r, 300)); }
    const cards = document.querySelectorAll('#scr-cats .grid .card').length; S.cats = JSON.parse(keep); Save.schedule = ss; UI.show('home');
    return JSON.stringify({ ms: Math.round(Math.min(...t.slice(1))), cards }); })()" 120) | ConvertFrom-Json
  $report.catsTab = $cl
  Say ("   200 котов → вкладка «Коты»: {0} мс, карточек сразу {1} — {2}" -f $cl.ms, $cl.cards, $(if ($cl.ms -lt 200) { 'OK' } else { 'медленнее 0,2 с' }))
  if ($cl.ms -ge 200) { $fail.Add("вкладка «Коты» с 200 котами открывается $($cl.ms) мс (цель < 200)") }
  Cdp 'Emulation.setCPUThrottlingRate' @{ rate = 1 } | Out-Null

  } # конец блока скриншотов и FPS
  # ---------- 6б. нажатия: настоящие события мыши и пальца (CDP), как у игрока ----------
  # Скрипт сам нажимает на кота, на предмет, на здание и т. д. и проверяет, что открылось нужное. Так поломки «нажатие ничего не делает» не проскочат.
  Say '8) Нажатия мышью и пальцем'
  Open '/beta/index.html'
  Cdp 'Emulation.setTouchEmulationEnabled' @{ enabled = $true; maxTouchPoints = 5 } | Out-Null
  function Mouse([string]$type, [double]$x, [double]$y) { Cdp 'Input.dispatchMouseEvent' @{ type = $type; x = $x; y = $y; button = 'left'; buttons = $(if ($type -eq 'mouseReleased') { 0 } else { 1 }); clickCount = 1 } | Out-Null }
  function Touch([string]$type, [double]$x, [double]$y) { $pts = @(); if ($type -ne 'touchEnd') { $pts = @(@{ x = $x; y = $y }) }; Cdp 'Input.dispatchTouchEvent' @{ type = $type; touchPoints = $pts } | Out-Null }
  function Pt([string]$expr) { $r = Js $expr; if ($r -eq 'null' -or -not $r) { return $null }; return ($r | ConvertFrom-Json) }
  function Click($p) { Mouse 'mouseMoved' $p.x $p.y; Mouse 'mousePressed' $p.x $p.y; Start-Sleep -Milliseconds 60; Mouse 'mouseReleased' $p.x $p.y; Start-Sleep -Milliseconds 350 }
  function Tap($p) { Touch 'touchStart' $p.x $p.y; Start-Sleep -Milliseconds 70; Touch 'touchEnd' $p.x $p.y; Start-Sleep -Milliseconds 450 }
  $taps = New-Object System.Collections.Generic.List[object]
  function Check([string]$name, $p, [string]$okExpr) {
    if (-not $p) { $taps.Add([ordered]@{ n = $name; ok = $false; why = 'не нашлось, куда нажать' }); $fail.Add("нажатие: $name — не нашлось, куда нажать"); Say ("   {0,-52} НЕТ ЦЕЛИ" -f $name); Say ('      сверху: ' + (Js "(() => { const e = document.elementFromPoint(innerWidth / 2, innerHeight / 2); const top = [...document.body.children].slice(-3).map(n => n.id || String(n.className && n.className.baseVal !== undefined ? n.className.baseVal : n.className)).join(' | '); return (e ? e.tagName + '.' + String(e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className) : '-') + ' ; конец body: ' + top + ' ; экран: ' + UI.current + ' ; спрайтов: ' + document.querySelectorAll('#scr-home .room .sprite').length; })()")); return }
    $ok = (Js $okExpr) -eq $true; $taps.Add([ordered]@{ n = $name; ok = $ok })
    if (-not $ok) { $fail.Add("нажатие не сработало: $name") }
    Say ("   {0,-52} {1}" -f $name, $(if ($ok) { 'OK' } else { 'НЕ СРАБОТАЛО' }))
  }
  Js @'
(() => { S.flags.tutorial = TUTORIAL.done; const q0 = Dynasty.quiet; Dynasty.quiet = true; try { Dev.unlockAll && Dev.unlockAll(); } finally { Dynasty.quiet = q0; } document.querySelectorAll('.celebrate').forEach(x => x.click());
  const t = Cats.list().find(c => !c.myth) || Cats.list()[0], ch = ['sleepy', 'calm', 'goof', 'proud', 'sly', 'dreamer'];
  for (let i = Cats.list().length; i < 8; i++){ const c = Cats.make({ g: JSON.parse(JSON.stringify(t.g)), name: 'Тап' + i, seed: 7000 + i * 31, char: ch[i % 6], quirk: 0 }); c.home = 'house'; Cats.add(c); }
  Cats.list().filter(c => c.home === 'house').forEach(c => c.room = 'living');
  S.decor.placed = S.decor.placed.filter(p => p.r !== 'living'); for (const id of ['bed', 'box', 'aquarium', 'plant']){ S.decor.owned[id] = Math.max(S.decor.owned[id] || 0, S.decor.placed.filter(p => p.i === id).length + 1); Decor.put(id, 'living', null, null); }
  // работник в городе — чтобы было на кого нажать на карте
  const job = Object.keys(BUILDING_SLOTS).find(b => Town.isOpen(b) && BUILDING_SLOTS[b] > 0), w = Cats.list().filter(c => c.home === 'house')[7]; if (job && w){ w.home = 'town'; w.job = job; delete w.room; }
  window.__hit = { pet: 0, poke: 0, bld: 0, mv: 0, toast: '' }; { const m0 = Decor.move; Decor.move = function (){ __hit.mv++; return m0.apply(this, arguments); }; const t0 = UI.toast; UI.toast = function (m){ __hit.toast = String(m); return t0.apply(this, arguments); }; }
  for (const [k, f] of [['pet', 'petSprite'], ['poke', 'townPoke'], ['bld', 'openBuilding']]){ const o = UI[f]; UI[f] = function (){ __hit[k]++; return o.apply(this, arguments); }; }
  // точка на экране, где под пальцем действительно этот элемент (а не что-то поверх него)
  window.__pt = (sel, skip = []) => { for (const n of document.querySelectorAll(sel)){ if (skip.includes(n) || n._busy || n.classList.contains('walk')) continue; /* идущий кот ещё в пути — в него не целимся */ n.scrollIntoView({ block: 'center', inline: 'center' }); const b = n.getBoundingClientRect(); if (!b.width) continue;
      for (const [fx, fy] of [[.5, .6], [.5, .4], [.45, .75], [.6, .5], [.5, .85]]){ const x = b.left + b.width * fx, y = b.top + b.height * fy, e = document.elementFromPoint(x, y);
        if (e && (e === n || n.contains(e))){ window.__last = n; return JSON.stringify({ x: Math.round(x), y: Math.round(y) }); } } } return 'null'; };
  UI.deco.edit = false; UI.room = 'living'; UI.houseView = true; UI.show('home'); return 1; })()
'@ | Out-Null
  Start-Sleep -Milliseconds 800
  $goHome = "UI.deco.edit = false; UI.deco.sel = null; UI.show('home'); document.querySelectorAll('.sheet-bg').forEach(x => x.remove()); 1"
  # --- пункт 11: дом в разрезе — нажатие на комнату открывает её ---
  Js "document.querySelectorAll('.celebrate').forEach(x => x.click()); 1" | Out-Null; Start-Sleep -Milliseconds 400; $p = Pt "__pt('#scr-home .house .hroom[data-r=living]')"; if ($p) { Click $p }
  Check 'Дом в разрезе: нажатие на комнату' $p "!!document.querySelector('#scr-home .room') && UI.room === 'living' && !UI.houseView"
  # --- пункт 15: вкладка «Коты» и сетка занятий в городе ---
  $p = Pt "__pt('#nav button[data-scr=cats]')"; if ($p) { Click $p }; Start-Sleep -Milliseconds 400
  Check 'Нижнее меню: вкладка «Коты»' $p "UI.current === 'cats' && !!document.querySelector('#scr-cats .coll .chip')"
  Js "UI.show('town'); 1" | Out-Null; Start-Sleep -Milliseconds 900; Js "document.querySelectorAll('.celebrate').forEach(x => x.click()); 1" | Out-Null; Start-Sleep -Milliseconds 300
  Js "window.__sh = 0; const _s = UI.sheet; UI.sheet = function(...a){ window.__sh++; return _s.apply(this, a); }; window.__unsh = () => UI.sheet = _s; 1" | Out-Null
  $p = Pt "__pt('#scr-town .tgrid .w3row:not(.locked)')"; if ($p) { Click $p }; Start-Sleep -Milliseconds 500
  Check 'Город: плитка занятия открывает окно' $p "window.__sh > 0 || !!document.querySelector('.sheet')"
  Js "__unsh(); UI.closeSheets(); UI.show('home'); 1" | Out-Null; Start-Sleep -Milliseconds 600
  # --- пункт 20: доска заданий ---
  $p = Pt "__pt('#scr-home .boardcard')"; if ($p) { Tap $p }; Start-Sleep -Milliseconds 500
  Check 'Дом: карточка «Доска заданий» открывает доску' $p "!!document.querySelector('.boardsheet .btabs .chip.on')"
  Js "UI.closeSheets(); UI.show('home'); 1" | Out-Null; Start-Sleep -Milliseconds 500; $p = Pt "__pt('#scr-home .house .hroom[data-r=living]')"; if ($p) { Click $p }; Start-Sleep -Milliseconds 300
  # --- комната: кот ---
  Start-Sleep -Milliseconds 2800 # коты доходят до своих мест (переход до 2,6 с)
  Js "document.querySelectorAll('.celebrate').forEach(x => x.click()); __hit.pet = 0; 1" | Out-Null; Start-Sleep -Milliseconds 500; $p = Pt "__pt('#scr-home .room .sprite')"; if ($p) { Click $p }
  Check 'Комната: нажатие мышью на кота' $p '__hit.pet === 1'
  if ($taps[$taps.Count - 1].ok -ne $true) { Say ('      (вызовов: ' + (Js '__hit.pet') + ')') }
  Js "__hit.pet = 0; 1" | Out-Null; $p = Pt "__pt('#scr-home .room .sprite', [__last])"; if ($p) { Tap $p }
  Check 'Комната: нажатие пальцем на кота' $p '__hit.pet === 1'
  # --- прокрутка страницы пальцем, начиная с комнаты ---
  Js "document.body.style.paddingBottom = '1200px'; /* «Дом» стал короче (пункты 15 и 20): даём странице, куда прокручиваться */ document.querySelector('#scr-home .room').scrollIntoView({ block: 'start' }); window.__sy = document.querySelector('#scr-home .room').getBoundingClientRect().top; 1" | Out-Null; Start-Sleep -Milliseconds 300; $p = Pt "(() => { const b = document.querySelector('#scr-home .room').getBoundingClientRect(); return JSON.stringify({ x: Math.round(b.left + b.width / 2), y: Math.round(b.top + b.height / 2) }); })()"
  if ($p) { Touch 'touchStart' $p.x $p.y; for ($s = 1; $s -le 12; $s++) { Touch 'touchMove' $p.x ($p.y - $s * 22); Start-Sleep -Milliseconds 16 }; Touch 'touchEnd' $p.x ($p.y - 264); Start-Sleep -Milliseconds 600 }
  Check 'Комната: прокрутка страницы пальцем' $p "document.querySelector('#scr-home .room').getBoundingClientRect().top < __sy - 40"
  Js "document.body.style.paddingBottom = ''; 1" | Out-Null
  # --- расстановка: выбор, удержание и перетаскивание, свайп без удержания ---
  Js "UI.deco.edit = true; UI.deco.sel = null; UI.show('home'); 1" | Out-Null; Start-Sleep -Milliseconds 500
  $p = Pt "__pt('#scr-home .room .dk[data-k]:not(.ed.on)')"; $k = Js "__last ? +__last.dataset.k : -1"
  if ($p) { Tap $p }
  Check 'Расстановка: короткое нажатие пальцем выбирает предмет' $p "UI.deco.sel === S.decor.placed[$k]"
  Js "UI.deco.sel = null; UI.show('home'); 1" | Out-Null; Start-Sleep -Milliseconds 400
  $p = Pt "__pt('#scr-home .room .dk[data-k]')"; $k = Js "__last ? +__last.dataset.k : -1"; Js "window.__pos = JSON.stringify([S.decor.placed[$k].x, S.decor.placed[$k].y]); __hit.mv = 0; __hit.toast = ''; 1" | Out-Null
  if ($p) { Touch 'touchStart' $p.x $p.y; Start-Sleep -Milliseconds 120; for ($s = 1; $s -le 6; $s++) { Touch 'touchMove' $p.x ($p.y - $s * 12); Start-Sleep -Milliseconds 25 }; Touch 'touchEnd' $p.x ($p.y - 72); Start-Sleep -Milliseconds 500 }
  Check 'Расстановка: быстрый свайп пальцем предмет не двигает' $p "JSON.stringify([S.decor.placed[$k].x, S.decor.placed[$k].y]) === __pos"
  Js "UI.deco.sel = null; UI.show('home'); 1" | Out-Null; Start-Sleep -Milliseconds 400
  $p = Pt "__pt('#scr-home .room .dk[data-k]')"; $k = Js "__last ? +__last.dataset.k : -1"; Js "window.__pos = JSON.stringify([S.decor.placed[$k].x, S.decor.placed[$k].y]); __hit.mv = 0; __hit.toast = ''; 1" | Out-Null
  if ($p) { Touch 'touchStart' $p.x $p.y; Start-Sleep -Milliseconds 450; for ($s = 1; $s -le 8; $s++) { Touch 'touchMove' ($p.x + $s * 6) ($p.y + $s * 2); Start-Sleep -Milliseconds 40 }; Touch 'touchEnd' ($p.x + 48) ($p.y + 16); Start-Sleep -Milliseconds 500 }
  Check 'Расстановка: удержание пальцем и перетаскивание' $p "__hit.mv > 0 || /не встанет|на стену/.test(__hit.toast)"
  Js "UI.deco.sel = null; UI.show('home'); 1" | Out-Null; Start-Sleep -Milliseconds 400
  $p = Pt "__pt('#scr-home .room .dk[data-k]')"; $k = Js "__last ? +__last.dataset.k : -1"
  if ($p) { Click $p }
  Check 'Расстановка: щелчок мышью выбирает предмет' $p "UI.deco.sel === S.decor.placed[$k]"
  Js "UI.deco.sel = null; UI.show('home'); 1" | Out-Null; Start-Sleep -Milliseconds 400
  $p = Pt "__pt('#scr-home .room .dk[data-k]')"; $k = Js "__last ? +__last.dataset.k : -1"; Js "window.__pos = JSON.stringify([S.decor.placed[$k].x, S.decor.placed[$k].y]); __hit.mv = 0; __hit.toast = ''; 1" | Out-Null
  if ($p) { Mouse 'mouseMoved' $p.x $p.y; Mouse 'mousePressed' $p.x $p.y; for ($s = 1; $s -le 8; $s++) { Mouse 'mouseMoved' ($p.x - $s * 6) ($p.y + $s * 2); Start-Sleep -Milliseconds 30 }; Mouse 'mouseReleased' ($p.x - 48) ($p.y + 16); Start-Sleep -Milliseconds 500 }
  Check 'Расстановка: перетаскивание мышью' $p "__hit.mv > 0 || /не встанет|на стену/.test(__hit.toast)"
  Js $goHome | Out-Null; Start-Sleep -Milliseconds 400
  # --- город ---
  Js "UI.show('town'); 1" | Out-Null; Start-Sleep -Milliseconds 1200
  # горожане замирают, чтобы не зайти под палец во время проверки (их собственное нажатие проверяется ниже)
  Js "document.querySelectorAll('.townmap .rwalk').forEach(r => { if (r._w) r._w.wait = 1e9; }); 1" | Out-Null
  Js "__hit.bld = 0; 1" | Out-Null; $p = Pt "__pt('.townmap .bld[data-b]:not([data-b=home])')"; if ($p) { Tap $p }
  Check 'Город: нажатие пальцем на здание открывает его' $p "__hit.bld === 1 && !!document.querySelector('.sheet-bg')"
  Start-Sleep -Milliseconds 500 # окно здания выезжает снизу — ждём, пока встанет на место
  Js "__hit.toast = ''; 1" | Out-Null; $p = Pt "__pt('.sheet .intrwrap .iobj')"; if ($p) { Tap $p }
  # класс go держится только пока идёт анимация, поэтому засчитываем и реплику предмета (тост)
  Check 'Город: предмет внутри здания отзывается' $p "!!document.querySelector('.intrwrap .iobj.go') || !!__hit.toast"
  Js "document.querySelectorAll('.sheet-bg').forEach(x => x.remove()); __hit.pet = 0; 1" | Out-Null
  $p = Pt "__pt('.townmap .sprite')"; if ($p) { Click $p }
  Check 'Город: нажатие мышью на кота' $p '__hit.pet === 1'
  Js "__hit.poke = 0; document.querySelectorAll('.townmap .tsprites > svg').forEach(x => x.style.visibility = 'hidden'); 1" | Out-Null; $p = Pt "__pt('.townmap .tobj[data-o=pigeon]')"; if ($p) { Tap $p }; Js "document.querySelectorAll('.townmap .tsprites > svg').forEach(x => x.style.visibility = ''); 1" | Out-Null # гуляющий кот мог закрыть голубя — прячем спрайты на время нажатия
  Check 'Город: голуби' $p '__hit.poke === 1'
  Js "__hit.poke = 0; 1" | Out-Null; $p = Pt "__pt('.townmap .tobj[data-o=boat]')"; if ($p) { Click $p }
  Check 'Город: лодка' $p '__hit.poke === 1'
  # --- волна 2: новые районы, жители, горожане и сценки ---
  # лист карты показывается после прокрутки (IntersectionObserver) — сначала подводим карту к цели и ждём, потом ищем точку
  function Near([string]$sel) { Js "(() => { const n = document.querySelector('$sel'); if (n) n.scrollIntoView({ block: 'center', inline: 'center' }); return 1; })()" | Out-Null; Start-Sleep -Milliseconds 500 }
  $clr = "document.querySelectorAll('.sheet-bg').forEach(x => x.remove()); document.querySelectorAll('.tbub').forEach(x => x.remove()); __hit.poke = 0; __hit.toast = ''; 1"
  Js $clr | Out-Null; Near '.townmap .tobj[data-o=fairshop]'; $p = Pt "__pt('.townmap .tobj[data-o=fairshop]')"; if ($p) { Tap $p }
  Check 'Город: ярмарка — палатка сменного товара' $p "!!document.querySelector('.sheet-bg') && /Ярмарка: сменный товар/.test(document.querySelector('.sheet').textContent) && document.querySelectorAll('.sheet .shop .it').length === 3"
  Js $clr | Out-Null; Near '.townmap .tobj[data-o=res]'; $p = Pt "__pt('.townmap .tobj[data-o=res]')"; if ($p) { Click $p }
  Check 'Город: житель района отвечает облачком' $p "document.querySelectorAll('.townmap .tbub').length === 1"
  Js $clr | Out-Null; Near '.townmap .tobj[data-o=tower]'; $p = Pt "__pt('.townmap .tobj[data-o=tower]')"; if ($p) { Tap $p }
  Check 'Город: старая башня — окно «Тайны старого Мурграда» (этап 3)' $p "!!document.querySelector('.sheet-bg') && /Старая башня|Музей/.test(document.querySelector('.sheet').textContent)"
  Js $clr | Out-Null; Near '.townmap .tobj[data-o=boatrent]'; $p = Pt "__pt('.townmap .tobj[data-o=boatrent]')"; if ($p) { Tap $p }
  Check 'Город: лодочный сарай — экспедиции (этап 3)' $p "!!document.querySelector('.sheet-bg') && /Экспедиции/.test(document.querySelector('.sheet').textContent)"
  Js $clr | Out-Null; Near '.townmap .tobj[data-o=capefish]'; $p = Pt "__pt('.townmap .tobj[data-o=capefish]')"; if ($p) { Tap $p }
  Check 'Город: рыбалка у маяка открывается' $p "!!document.querySelector('.sheet-bg') && /к маяку/.test(document.querySelector('.sheet').textContent)"
  Js $clr | Out-Null; Near '.townmap .tobj[data-o=pondfish]'; $p = Pt "__pt('.townmap .tobj[data-o=pondfish]')"; if ($p) { Click $p }
  Check 'Город: рыбалка на пруду открывается' $p "!!document.querySelector('.sheet-bg')"
  Js ($clr + "; document.querySelectorAll('.townmap .rwalk').forEach(r => { if (r._w) r._w.wait = 1e9; }); 1") | Out-Null; Start-Sleep -Milliseconds 200
  $p = Pt "(() => { for (const r of document.querySelectorAll('.townmap .rwalk')){ r.scrollIntoView({ block: 'center', inline: 'center' }); const b = r.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height * .6, e = document.elementFromPoint(x, y); if (e && r.contains(e)) return JSON.stringify({ x: Math.round(x), y: Math.round(y) }); } return 'null'; })()"; if ($p) { Tap $p }
  Check 'Город: горожанин здоровается по нажатию' $p "document.querySelectorAll('.townmap .tbub').length >= 1"
  Js ($clr + "; window.__n0 = (S.city && S.city.n) || 0; UI.townScene('apples'); 1") | Out-Null; Near '.townmap .scene'
  $p = Pt "__pt('.townmap .scene .scstar')"; if ($p) { Tap $p }
  Check 'Город: сценка — награда или улыбка' $p "/Хомяк Пончик/.test(__hit.toast) && (S.city.n === Math.min(__n0 + 1, BALANCE.income.life.perDay))"
  Js $clr | Out-Null
  # --- разведение, Котопедия, мини-игра ---
  Js "document.querySelectorAll('.sheet-bg').forEach(x => x.remove()); UI.show('breed'); 1" | Out-Null; Start-Sleep -Milliseconds 500
  $p = Pt "__pt('#scr-breed .pslot')"; if ($p) { Tap $p }
  Check 'Разведение: выбор кота открывает список' $p "!!document.querySelector('.sheet-bg')"
  Js "document.querySelectorAll('.sheet-bg').forEach(x => x.remove()); UI.show('codex'); window.__cx = document.querySelector('#scr-codex').innerHTML.length + '|' + document.querySelectorAll('.sheet-bg').length; 1" | Out-Null; Start-Sleep -Milliseconds 500
  $p = Pt "__pt('#scr-codex .btn.alt')"; if ($p) { Click $p }
  Check 'Котопедия: кнопка раздела' $p "(document.querySelector('#scr-codex').innerHTML.length + '|' + document.querySelectorAll('.sheet-bg').length) !== __cx"
  Js "document.querySelectorAll('.sheet-bg').forEach(x => x.remove()); UI.openMatchGame('level', 0); 1" | Out-Null; Start-Sleep -Milliseconds 700
  $p = Pt "__pt('.sheet .gem')"; if ($p) { Tap $p }
  Check 'Мини-игра «Сокровища»: нажатие на фишку' $p "!!document.querySelector('.gem.sel')"
  Js "document.querySelectorAll('.sheet-bg').forEach(x => x.remove()); 1" | Out-Null
  Cdp 'Emulation.setTouchEmulationEnabled' @{ enabled = $false } | Out-Null
  $report['taps'] = $taps.ToArray()

  # ---------- 7. ошибки страницы ----------
  $pe = Js "JSON.stringify(window.__pageErrors || [])"; foreach ($e in ($pe | ConvertFrom-Json)) { $errors.Add($e) }
  $report.pageErrors = @($errors)
  foreach ($e in $errors) { $fail.Add("ошибка в консоли: $e") }
  Say "5) Ошибки в консоли: $($errors.Count)"

  # ---------- 8. двойной щелчок: бета открывается как файл (file://) — модули и CSP не мешают ----------
  if ($BetaFile -eq (Join-Path $Root 'beta\index.html')) {
    Cdp 'Page.navigate' @{ url = ([Uri]$BetaFile).AbsoluteUri } | Out-Null; Start-Sleep -Seconds 4
    $fr = (Js "(async () => { const pre = [...document.scripts].some(s => /tests\.js/.test(s.src)) || typeof Debug.runTests === 'function'; const lazy = await Debug.loadTests().then(() => typeof Debug.runTests === 'function', () => false); return JSON.stringify({ ready: typeof UI !== 'undefined' && !!UI._ready, scripts: document.scripts.length, prefix: typeof KEY_PREFIX !== 'undefined' ? KEY_PREFIX : '', errors: window.__pageErrors || [], testsAtStart: pre, testsLazy: lazy }); })()") | ConvertFrom-Json
    $report.fileOpen = $fr
    $okFile = $fr.ready -and $fr.prefix -eq 'murgradbeta_' -and -not $fr.errors.Count -and -not $fr.testsAtStart -and $fr.testsLazy
    Say ("   tests.js при запуске: {0}; подгрузка по запросу: {1}" -f $(if ($fr.testsAtStart) { 'ЗАГРУЖЕН (не должен)' } else { 'не загружен — OK' }), $(if ($fr.testsLazy) { 'OK' } else { 'НЕ РАБОТАЕТ' }))
    Say ("6) Двойной щелчок по beta\index.html (file://): игра {0}, скриптов {1}, ошибок {2} — {3}" -f $(if ($fr.ready) { 'запустилась' } else { 'НЕ запустилась' }), $fr.scripts, $fr.errors.Count, $(if ($okFile) { 'OK' } else { 'ОШИБКА' }))
    foreach ($e in $fr.errors) { Say "   $e" }
    if (-not $okFile) { $fail.Add('бета не открывается двойным щелчком (file://)') }
  }

  # ---------- 9. безопасность: поиск по коду беты ----------
  $betaDir = Split-Path $BetaFile
  $code = @(Get-ChildItem $betaDir -Recurse -Include *.js, *.html, *.css -File | Where-Object { $_.FullName -notmatch '\\tests-output\\' })
  $sec = [ordered]@{ eval = 0; newFunction = 0; inlineHandlers = 0; inlineScripts = 0; urls = @() }
  foreach ($fl in $code) { $tx = [IO.File]::ReadAllText($fl.FullName, [Text.Encoding]::UTF8)
    $sec.eval += ([regex]::Matches($tx, '\beval\s*\(')).Count
    $sec.newFunction += ([regex]::Matches($tx, 'new\s+Function\s*\(')).Count
    if ($fl.Extension -eq '.html') { $sec.inlineHandlers += ([regex]::Matches($tx, '<[^>]+\son[a-z]+\s*=', 'IgnoreCase')).Count; $sec.inlineScripts += ([regex]::Matches($tx, '<script(?![^>]*\bsrc=)[^>]*>', 'IgnoreCase')).Count }
    foreach ($m in [regex]::Matches($tx, 'https?://[a-z0-9.-]+', 'IgnoreCase')) { if ($sec.urls -notcontains $m.Value) { $sec.urls += $m.Value } } }
  # разрешены только Google Fonts, адрес самого сайта и служебный адрес SVG
  $badUrls = @($sec.urls | Where-Object { $_ -notmatch '^https://(fonts\.googleapis\.com|fonts\.gstatic\.com|coestar27\.github\.io)$' -and $_ -notmatch '^http://www\.w3\.org$' })
  $report.security = $sec
  $okSec = -not ($sec.eval + $sec.newFunction + $sec.inlineHandlers + $sec.inlineScripts) -and -not $badUrls.Count
  Say ("7) Безопасность: eval {0}, new Function {1}, встроенных обработчиков {2}, встроенных скриптов {3}, чужих адресов {4} — {5}" -f $sec.eval, $sec.newFunction, $sec.inlineHandlers, $sec.inlineScripts, $badUrls.Count, $(if ($okSec) { 'OK' } else { 'ОШИБКА' }))
  foreach ($b in $badUrls) { Say "   чужой адрес: $b" }
  if (-not $okSec) { $fail.Add('проверка безопасности кода не пройдена') }
  $report.finished = (Get-Date).ToString('s')
  $report.result = $(if ($fail.Count) { 'ЕСТЬ ОШИБКИ' } else { 'ВСЁ В ПОРЯДКЕ' })
  $report.problems = @($fail)
  ($report | ConvertTo-Json -Depth 6) | Out-File -Encoding utf8 (Join-Path $Out 'report.json')
  Say ''
  Say "Итог: $($report.result). Скриншоты и report.json — в $Out"
  foreach ($f in $fail) { Say "  - $f" }
}
finally {
  if ($ws) { try { $ws.Dispose() } catch {} }
  if ($proc -and -not $proc.HasExited) { & taskkill.exe /PID $proc.Id /T /F 2>$null | Out-Null }
  Stop-Job $server -ErrorAction SilentlyContinue; Remove-Job $server -Force -ErrorAction SilentlyContinue
  Start-Sleep -Milliseconds 500; Remove-Item $prof -Recurse -Force -ErrorAction SilentlyContinue
}
if ($fail.Count) { exit 1 } else { exit 0 }
