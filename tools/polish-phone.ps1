# Полировка: снимки экранов 390×844. Пример: tools\polish-phone.ps1 -Part A -Tag after -List town-day,town-night-hol
param([string]$Part = 'A', [string]$Tag = 'before', [string[]]$List = @('town-day', 'town-night-hol'), [int]$W = 0, [int]$H = 780)
$root = Split-Path $PSScriptRoot -Parent; $tmp = Join-Path $root '_tmp'; if (-not (Test-Path $tmp)) { New-Item -ItemType Directory $tmp | Out-Null }
$List = @($List | ForEach-Object { $_ -split ',' } | Where-Object { $_ })
$p = '{part:"' + $Part + '",tag:"' + $Tag + '",list:[' + (($List | ForEach-Object { '"' + $_ + '"' }) -join ',') + ']}'
$js = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'polish-phone-shots.js'), [Text.Encoding]::UTF8).Replace('/*P*/{}', $p)
$f = Join-Path $tmp 'phone-run.js'; [IO.File]::WriteAllText($f, $js, (New-Object Text.UTF8Encoding $false))
& powershell -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'probe.ps1') -JsFile $f -Dpr 2 $(if ($W -gt 0) { @('-W', $W, '-H', $H) })
