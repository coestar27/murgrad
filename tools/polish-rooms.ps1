# Полировка, часть B: все 10 комнат одним листом. Пример: tools\polish-rooms.ps1 -Tag before -Mode night
param([string]$Tag = 'before', [string]$Mode = 'day', [int]$Trim = -1)
$root = Split-Path $PSScriptRoot -Parent; $tmp = Join-Path $root '_tmp'; if (-not (Test-Path $tmp)) { New-Item -ItemType Directory $tmp | Out-Null }
$p = '{tag:"' + $Tag + '",mode:"' + $Mode + '"' + $(if ($Trim -ge 0) { ',trim:' + $Trim } else { '' }) + '}'
$js = [IO.File]::ReadAllText((Join-Path $PSScriptRoot 'polish-rooms.js'), [Text.Encoding]::UTF8).Replace('/*P*/{}', $p)
$f = Join-Path $tmp 'rooms-run.js'; [IO.File]::WriteAllText($f, $js, (New-Object Text.UTF8Encoding $false))
& powershell -ExecutionPolicy Bypass -File (Join-Path $PSScriptRoot 'probe.ps1') -JsFile $f -Dpr 1
# склейка: 2 столбца по 5 комнат
Add-Type -AssemblyName System.Drawing
$ids = 'living', 'bedroom', 'kitchen', 'attic', 'playroom', 'garden', 'study', 'spa', 'workshop', 'observatory'
$sfx = $(if ($Trim -gt 0) { "$Mode-t$Trim" } else { $Mode })
$imgs = $ids | ForEach-Object { $pp = Join-Path $root "tests-output\polish-B-$Tag-room-$sfx-$_.png"; if (Test-Path $pp) { [Drawing.Image]::FromFile($pp) } }
if ($imgs.Count) { $w = [int]($imgs | Measure-Object Width -Maximum).Maximum; $h = [int]($imgs | Measure-Object Height -Maximum).Maximum
  $bmp = New-Object Drawing.Bitmap ([int](2 * $w)), ([int](5 * $h)); $g = [Drawing.Graphics]::FromImage($bmp); $g.Clear([Drawing.Color]::White)
  for ($i = 0; $i -lt $imgs.Count; $i++) { $g.DrawImage($imgs[$i], ($i % 2) * $w, [Math]::Floor($i / 2) * $h, $imgs[$i].Width, $imgs[$i].Height) }
  $out = Join-Path $root "tests-output\polish-B-$Tag-rooms-$sfx.png"; $bmp.Save($out, [Drawing.Imaging.ImageFormat]::Png); $g.Dispose(); $bmp.Dispose(); $imgs | ForEach-Object { $_.Dispose() }
  $ids | ForEach-Object { Remove-Item (Join-Path $root "tests-output\polish-B-$Tag-room-$sfx-$_.png") -ErrorAction SilentlyContinue }
  "лист: $out" }
