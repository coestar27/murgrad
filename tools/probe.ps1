<#
  Мурград — быстрый замер в бете: открывает beta/index.html в безэкранном Chrome (как run-tests.ps1)
  и выполняет JS из файла. Шаги в файле разделяются строкой  //---RELOAD---  (перед следующим шагом
  страница открывается заново, сохранение в localStorage остаётся).
    powershell -ExecutionPolicy Bypass -File tools\probe.ps1 -JsFile путь.js [-Throttle 4] [-Page /beta/index.html]
  Каждый шаг должен вернуть простое значение или JSON-строку; оно печатается.
#>
param([Parameter(Mandatory)] [string]$JsFile, [int]$Throttle = 1, [int]$Port = 18820, [string]$Page = '/beta/index.html', [int]$TimeoutSec = 600, [switch]$KeepTitle)
$ErrorActionPreference = 'Stop'
$Root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$steps = ([IO.File]::ReadAllText((Resolve-Path $JsFile).Path, [Text.Encoding]::UTF8)) -split '(?m)^//---RELOAD---\s*$'
$server = Start-Job -ArgumentList $Root, $Port -ScriptBlock {
  param($Root, $Port)
  $l = New-Object System.Net.HttpListener; $l.Prefixes.Add("http://localhost:$Port/"); $l.Start()
  $types = @{ '.html' = 'text/html; charset=utf-8'; '.mp3' = 'audio/mpeg'; '.js' = 'text/javascript'; '.css' = 'text/css'; '.json' = 'application/json'; '.svg' = 'image/svg+xml' }
  while ($l.IsListening) {
    $c = $l.GetContext()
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
  '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--mute-audio', '--window-size=390,844', 'about:blank')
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
  Cdp 'Emulation.setDeviceMetricsOverride' @{ width = 390; height = 844; deviceScaleFactor = 1; mobile = $true } | Out-Null
  $n = 0
  foreach ($s in $steps) {
    $n++
    Cdp 'Page.navigate' @{ url = "http://localhost:$Port$Page" } | Out-Null
    $ok = $false
    for ($i = 0; $i -lt 300; $i++) { Start-Sleep -Milliseconds 200; try { if ((Js "document.readyState === 'complete' && typeof UI !== 'undefined' && !!UI._ready && typeof S !== 'undefined' && !!S") -eq $true) { $ok = $true; break } } catch {} }
    if (-not $ok) { throw 'Страница не загрузилась.' }
    Start-Sleep -Milliseconds 500
    if (-not $KeepTitle) { Js "typeof Title !== 'undefined' && Title.skip(); 1" | Out-Null; Start-Sleep -Milliseconds 300 }
    Cdp 'Emulation.setCPUThrottlingRate' @{ rate = $Throttle } | Out-Null
    $v = Js $s $TimeoutSec
    Cdp 'Emulation.setCPUThrottlingRate' @{ rate = 1 } | Out-Null
    if ("$v" -match '^SHOT:([\w\-]+)') { # шаг вернул «SHOT:имя» — снимок экрана в tests-output/имя.png
      $dir = Join-Path $Root 'tests-output'; if (-not (Test-Path $dir)) { New-Item -ItemType Directory $dir | Out-Null }
      Start-Sleep -Milliseconds 400; $shot = Cdp 'Page.captureScreenshot' @{ format = 'png' }
      [IO.File]::WriteAllBytes((Join-Path $dir ($Matches[1] + '.png')), [Convert]::FromBase64String($shot.data)); }
    Write-Host "[$n] $v"
    $pe = Js "JSON.stringify(window.__pageErrors || [])"; if ($pe -ne '[]') { Write-Host "[$n] ОШИБКИ СТРАНИЦЫ: $pe" }
  }
}
finally {
  if ($ws) { try { $ws.Dispose() } catch {} }
  if ($proc -and -not $proc.HasExited) { & taskkill.exe /PID $proc.Id /T /F 2>$null | Out-Null }
  Stop-Job $server -ErrorAction SilentlyContinue; Remove-Job $server -Force -ErrorAction SilentlyContinue
  Start-Sleep -Milliseconds 300; Remove-Item $prof -Recurse -Force -ErrorAction SilentlyContinue
}
