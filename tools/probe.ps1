<#
  Мурград — быстрый замер в бете: открывает beta/index.html в безэкранном Chrome (как run-tests.ps1)
  и выполняет JS из файла. Шаги в файле разделяются строкой  //---RELOAD---  (перед следующим шагом
  страница открывается заново, сохранение в localStorage остаётся).
    powershell -ExecutionPolicy Bypass -File tools\probe.ps1 -JsFile путь.js [-Throttle 4] [-Page /beta/index.html]
  Каждый шаг должен вернуть простое значение или JSON-строку; оно печатается.
#>
param([Parameter(Mandatory)] [string]$JsFile, [int]$Throttle = 1, [int]$Port = 18820, [string]$Page = '/beta/index.html', [int]$TimeoutSec = 600, [switch]$KeepTitle, [double]$Dpr = 1, [int]$W = 390, [int]$H = 844)
# Дополнительно: строка  //---NEXT---  делит шаг на части без перезагрузки страницы. Если часть вернула «CPU:имя:мс»,
# скрипт мерит загрузку главного потока в покое (доля TaskDuration за мс, с текущим замедлением) и печатает её.
$ErrorActionPreference = 'Stop'
$Root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$steps = ([IO.File]::ReadAllText((Resolve-Path $JsFile).Path, [Text.Encoding]::UTF8)) -split '(?m)^//---RELOAD---\s*$'
$server = Start-Job -ArgumentList $Root, $Port -ScriptBlock {
  param($Root, $Port)
  $l = New-Object System.Net.HttpListener; $l.Prefixes.Add("http://localhost:$Port/"); $l.Start()
  $types = @{ '.html' = 'text/html; charset=utf-8'; '.mp3' = 'audio/mpeg'; '.js' = 'text/javascript'; '.css' = 'text/css'; '.json' = 'application/json'; '.svg' = 'image/svg+xml' }
  while ($l.IsListening) {
    $c = $l.GetContext()
    if ($c.Request.Url.AbsolutePath -eq '/__stop') { $c.Response.Close(); $l.Stop(); break } # выход без зависания на GetContext
    try {
      $p = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath); if ($p -eq '/') { $p = '/index.html' }
      $f = [IO.Path]::GetFullPath((Join-Path $Root ($p.TrimStart('/') -replace '/', '\')))
      if ($f.StartsWith($Root + '\') -and (Test-Path $f -PathType Leaf)) {
        $b = [IO.File]::ReadAllBytes($f); $e = [IO.Path]::GetExtension($f)
        $c.Response.ContentType = $(if ($types[$e]) { $types[$e] } else { 'application/octet-stream' })
        $c.Response.OutputStream.Write($b, 0, $b.Length)
      } else { $c.Response.StatusCode = 404 }
    } catch { $c.Response.StatusCode = 500 }
    $c.Response.Close()
  }
}
$browser = $null
foreach ($k in 'chrome.exe', 'msedge.exe') {
  $v = (Get-ItemProperty "HKLM:\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\$k" -ErrorAction SilentlyContinue).'(default)'
  if ($v -and (Test-Path $v)) { $browser = $v; break }
}
$dbg = $Port + 1
$prof = Join-Path $env:TEMP ('murgrad-probe-' + [guid]::NewGuid().ToString('N'))
$proc = Start-Process $browser -PassThru -ArgumentList @('--headless=new', '--enable-gpu', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu-rasterization', "--remote-debugging-port=$dbg", "--user-data-dir=`"$prof`"",
  '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--mute-audio', "--window-size=$W,$H", 'about:blank')
$ws = $null
try {
  $target = $null
  for ($i = 0; $i -lt 60 -and -not $target; $i++) { Start-Sleep -Milliseconds 300; try { $target = (Invoke-RestMethod "http://127.0.0.1:$dbg/json/list" -TimeoutSec 3) | Where-Object { $_.type -eq 'page' } | Select-Object -First 1 } catch {} }
  if (-not $target) { throw 'Браузер не ответил.' }
  $ws = New-Object System.Net.WebSockets.ClientWebSocket
  $ws.ConnectAsync([Uri]$target.webSocketDebuggerUrl, [Threading.CancellationToken]::None).Wait()
  $script:cid = 0; $buf = New-Object byte[] 1048576
  function Receive-Cdp([datetime]$deadline) {
    $ms = New-Object IO.MemoryStream
    do { $left = [int][Math]::Max(1, ($deadline - (Get-Date)).TotalMilliseconds)
      $t = $ws.ReceiveAsync((New-Object 'ArraySegment[byte]' (, $buf)), [Threading.CancellationToken]::None)
      if (-not $t.Wait($left)) { throw 'Браузер не ответил вовремя.' }
      $ms.Write($buf, 0, $t.Result.Count) } while (-not $t.Result.EndOfMessage)
    [Text.Encoding]::UTF8.GetString($ms.ToArray())
  }
  function Cdp([string]$method, $params = @{}, [int]$timeoutSec = 60) {
    $script:cid++; $my = $script:cid
    $bytes = [Text.Encoding]::UTF8.GetBytes((@{ id = $my; method = $method; params = $params } | ConvertTo-Json -Depth 8 -Compress))
    $ws.SendAsync((New-Object 'ArraySegment[byte]' (, $bytes)), 'Text', $true, [Threading.CancellationToken]::None).Wait()
    $deadline = (Get-Date).AddSeconds($timeoutSec)
    while ($true) { $raw = Receive-Cdp $deadline; if ($raw -notmatch ('"id":' + $my + '[,}]')) { continue }; $o = $raw | ConvertFrom-Json; if ($o.error) { throw "$method : $($o.error.message)" }; return $o.result }
  }
  function Js([string]$expr, [int]$timeoutSec = 60) {
    $r = Cdp 'Runtime.evaluate' @{ expression = $expr; awaitPromise = $true; returnByValue = $true } $timeoutSec
    if ($r.exceptionDetails) { throw "Ошибка JS: $($r.exceptionDetails.exception.description)" }
    return $r.result.value
  }
  Cdp 'Page.enable' | Out-Null
  Cdp 'Page.addScriptToEvaluateOnNewDocument' @{ source = "window.__pageErrors = []; addEventListener('error', e => window.__pageErrors.push(e.target && e.target !== window ? 'не загрузился ' + (e.target.src || e.target.href) : e.message + ' @' + e.filename + ':' + e.lineno), true); addEventListener('unhandledrejection', e => window.__pageErrors.push(String(e.reason && e.reason.stack || e.reason)));" } | Out-Null
  Cdp 'Emulation.setDeviceMetricsOverride' @{ width = $W; height = $H; deviceScaleFactor = $Dpr; mobile = ($W -lt 800) } | Out-Null
  Cdp 'Performance.enable' | Out-Null
  function TaskSec { ((Cdp 'Performance.getMetrics').metrics | Where-Object { $_.name -eq 'TaskDuration' }).value }
  $n = 0
  foreach ($s in $steps) {
    $n++
    # строка «//PAGE:/путь» в шаге — открыть другую страницу того же адреса (общее хранилище), например копию основной игры в _tmp/
    $pg = $Page; if ($s -match '(?m)^//PAGE:(\S+)') { $pg = $Matches[1] }
    Cdp 'Page.navigate' @{ url = "http://localhost:$Port$pg" } | Out-Null
    $ok = $false
    # старые сборки основной игры не знают UI._ready — для них ждём только готовое состояние S
    $ready = $(if ($pg -match '/_tmp/main-') { "document.readyState === 'complete' && typeof S !== 'undefined' && !!S && typeof Save !== 'undefined'" } else { "document.readyState === 'complete' && typeof UI !== 'undefined' && !!UI._ready && typeof S !== 'undefined' && !!S" })
    for ($i = 0; $i -lt 300; $i++) { Start-Sleep -Milliseconds 200; try { if ((Js $ready) -eq $true) { $ok = $true; break } } catch {} }
    if (-not $ok) { $pe = ''; try { $pe = Js "JSON.stringify((window.__pageErrors || []).slice(0, 12))" } catch {}; throw "Страница не загрузилась. Ошибки страницы: $pe" }
    if ($pg -match '/_tmp/main-') { Start-Sleep -Milliseconds 1200 }
    Start-Sleep -Milliseconds 500
    if (-not $KeepTitle) { Js "typeof Title !== 'undefined' && Title.skip(); 1" | Out-Null; Start-Sleep -Milliseconds 300 }
    $parts = $s -split '(?m)^//---NEXT---\s*$'; $m = 0
    foreach ($part in $parts) {
      $m++
      Cdp 'Emulation.setCPUThrottlingRate' @{ rate = $Throttle } | Out-Null
      $v = Js $part $TimeoutSec
      if ("$v" -match '^CPU:([^:]+):(\d+)(.*)$') { # часть вернула «CPU:имя:мс[:прочее]» — загрузка главного потока в покое
        $nm = $Matches[1]; $ms = [int]$Matches[2]; $rest = $Matches[3]
        $pids = @(Get-CimInstance Win32_Process -Filter "Name='chrome.exe' OR Name='msedge.exe'" | Where-Object { $_.CommandLine -like "*$prof*" } | ForEach-Object { $_.ProcessId })
        $cpu = { ($pids | ForEach-Object { try { (Get-Process -Id $_ -ErrorAction Stop).TotalProcessorTime.TotalSeconds } catch { 0 } } | Measure-Object -Sum).Sum }
        $met = { $h = @{}; (Cdp 'Performance.getMetrics').metrics | ForEach-Object { $h[$_.name] = $_.value }; $h }
        $m0 = & $met; $a = $m0.TaskDuration; $c0 = & $cpu; $w0 = Get-Date; Start-Sleep -Milliseconds $ms; $m1 = & $met; $b = $m1.TaskDuration; $c1 = & $cpu; $w = ((Get-Date) - $w0).TotalSeconds
        $pc = { param($k) [Math]::Round(100 * ($m1[$k] - $m0[$k]) / $w, 1) }; $ct = { param($k) [int](($m1[$k] - $m0[$k]) / $w) }
        $v = "${nm}: ЦП в покое $([Math]::Round(100 * ($b - $a) / $w, 1))% (все процессы браузера $([Math]::Round(100 * ($c1 - $c0) / $w, 1))% ядра; скрипт $(& $pc 'ScriptDuration')%, стили $(& $pc 'RecalcStyleDuration')% ($(& $ct 'RecalcStyleCount')/с), раскладка $(& $pc 'LayoutDuration')% ($(& $ct 'LayoutCount')/с))$rest" }
      Cdp 'Emulation.setCPUThrottlingRate' @{ rate = 1 } | Out-Null
      foreach ($line in ("$v" -split "`n")) { # несколько снимков — по строке «SHOT:…» на каждый
      if ($line -match '^SHOT:([\w\-]+)(@([\d.]+),([\d.]+),([\d.]+),([\d.]+),([\d.]+))?') { # «SHOT:имя» — снимок в tests-output/имя.png; «SHOT:имя@x,y,w,h,масштаб» — участок крупно
        $dir = Join-Path $Root 'tests-output'; if (-not (Test-Path $dir)) { New-Item -ItemType Directory $dir | Out-Null }
        $sp = @{ format = 'png' }; if ($Matches[2]) { $sp.clip = @{ x = [double]$Matches[3]; y = [double]$Matches[4]; width = [double]$Matches[5]; height = [double]$Matches[6]; scale = [double]$Matches[7] }; $sp.captureBeyondViewport = $true }
        Start-Sleep -Milliseconds 400; $shot = Cdp 'Page.captureScreenshot' $sp
        [IO.File]::WriteAllBytes((Join-Path $dir ($Matches[1] + '.png')), [Convert]::FromBase64String($shot.data)); } }
      $tag = $(if ($parts.Count -gt 1) { "$n.$m" } else { "$n" })
      Write-Host "[$tag] $v"
    }
    $pe = Js "JSON.stringify(window.__pageErrors || [])"; if ($pe -ne '[]') { Write-Host "[$n] ОШИБКИ СТРАНИЦЫ: $pe" }
  }
}
finally {
  if ($ws) { try { $ws.Dispose() } catch {} }
  if ($proc -and -not $proc.HasExited) { & taskkill.exe /PID $proc.Id /T /F 2>$null | Out-Null }
  try { Invoke-WebRequest "http://localhost:$Port/__stop" -UseBasicParsing -TimeoutSec 3 | Out-Null } catch {}
  # сервер-задание живёт в отдельном процессе powershell: если он не вышел сам, закрываем его, чтобы не держал порт
  Wait-Job $server -Timeout 3 | Out-Null
  Get-CimInstance Win32_Process -Filter "ParentProcessId=$PID AND Name='powershell.exe'" -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
  Remove-Job $server -Force -ErrorAction SilentlyContinue
  Start-Sleep -Milliseconds 300; Remove-Item $prof -Recurse -Force -ErrorAction SilentlyContinue
}
