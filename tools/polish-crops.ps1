# Полировка: куски карты города крупно. Пример: tools\polish-crops.ps1 -Tag before -Mode night -Hol
param([string]$Tag = 'before', [string]$Mode = 'day', [switch]$Hol)
$root = Split-Path $PSScriptRoot -Parent; $tmp = Join-Path $root '_tmp'; if (-not (Test-Path $tmp)) { New-Item -ItemType Directory $tmp | Out-Null }
$p = '{tag:"' + $Tag + '",mode:"' + $Mode + '",hol:' + $(if ($Hol) { 'true' } else { 'false' }) + '}'
$js = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'polish-town-crops.js'), [Text.Encoding]::UTF8).Replace('/*P*/{}', $p)
$f = Join-Path $tmp 'crops-run.js'; [IO.File]::WriteAllText($f, $js, (New-Object Text.UTF8Encoding $false))
& powershell -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'probe.ps1') -JsFile $f -Dpr 2 -W 1500 -H 1000
