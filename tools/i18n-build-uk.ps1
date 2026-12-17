# Мурград, этап 6 перевода: собирает beta/js/lang/uk.js из переводов _tmp/uk/out-*.tsv (ключи — _tmp/uk/in-*.tsv) и проверяет их.
# Проверки: у каждой фразы есть перевод; подстановки {имя} те же; число форм «а|б|в» то же; нет ы, э, ё, ъ; нет латиницы внутри слов;
# пробелы по краям; нет посторонних «\». Предупреждения: перевод заметно длиннее (тесно на экране 360px).
# Запуск: powershell -File tools\i18n-build-uk.ps1 [-Check] (с -Check только отчёт, без записи uk.js)
param([switch]$Check)
$root = (Resolve-Path "$PSScriptRoot\..").Path; $dir = Join-Path $root '_tmp\uk'
$src = @{}; $file = @{}; $order = New-Object System.Collections.Generic.List[int]
foreach ($f in Get-ChildItem $dir -Filter 'in-*.tsv' | Sort-Object { [int]($_.BaseName -replace '\D', '') }) {
  foreach ($l in [IO.File]::ReadAllLines($f.FullName, [Text.Encoding]::UTF8)) { if (-not $l) { continue }; $p = $l -split "`t", 3; $id = [int]$p[0]; $src[$id] = $p[2]; $file[$id] = $p[1]; $order.Add($id) } }
$tr = @{}; $dup = @()
foreach ($f in Get-ChildItem $dir -Filter 'out-*.tsv') {
  foreach ($l in [IO.File]::ReadAllLines($f.FullName, [Text.Encoding]::UTF8)) { if (-not $l.Trim()) { continue }; $p = $l -split "`t", 2; if ($p.Count -lt 2 -or $p[0] -notmatch '^\d+$') { $dup += "строка без номера в $($f.Name): $($l.Substring(0, [Math]::Min(60, $l.Length)))"; continue }
    $id = [int]$p[0]; if ($tr.ContainsKey($id)) { $dup += "повтор id $id в $($f.Name)" }; $tr[$id] = $p[1] } }
$err = New-Object System.Collections.Generic.List[string]; $warn = New-Object System.Collections.Generic.List[string]; $dup | ForEach-Object { $err.Add($_) }
$ph = { param($s) (([regex]::Matches($s, '\{\w+\}') | ForEach-Object { $_.Value }) | Sort-Object) -join ',' }
$out = New-Object System.Collections.Generic.List[string]
foreach ($id in $order) { $k = $src[$id]
  if (-not $tr.ContainsKey($id)) { $err.Add("нет перевода: $id «$k»"); continue }
  $v = $tr[$id] -replace '(?<=\p{L})''(?=\p{L})', [string][char]0x2019   # апостроф внутри слова — типографский
  $v = $v.Trim()
  if (-not $v) { $err.Add("пустой перевод: $id «$k»"); continue }
  if ((& $ph $k) -ne (& $ph $v)) { $err.Add("подстановки: $id «$k» → «$v»") }
  if ($k.Contains('|') -and ($k.Split('|').Count -ne $v.Split('|').Count)) { $err.Add("число форм: $id «$k» → «$v»") }
  if ($v -cmatch '[ыэёъЫЭЁЪ]') { $err.Add("русские буквы: $id «$v»") }
  if ($v -match '[a-zA-Z][Ѐ-ӿ]|[Ѐ-ӿ][a-zA-Z]') { $err.Add("латиница в слове: $id «$v»") }
  if ($v -match '\\(?![nt\\])') { $err.Add("лишний \: $id «$v»") }
  if ($v.Length -gt 12 -and $v.Length -gt $k.Length * 1.45) { $warn.Add("длиннее на $([Math]::Round(($v.Length / $k.Length - 1) * 100))%: $id [$($file[$id])] «$k» → «$v»") }
  $out.Add('"' + $k.Replace('"', '\"') + '":"' + $v.Replace('"', '\"') + '"') }
"фраз: $($order.Count) · переводов: $($tr.Count) · ошибок: $($err.Count) · предупреждений: $($warn.Count)"
$err | Select-Object -First 40
[IO.File]::WriteAllLines((Join-Path $dir 'warn.txt'), [string[]]$warn, (New-Object Text.UTF8Encoding $false))
if ($Check -or $err.Count) { if ($err.Count) { 'uk.js не записан: сначала исправить ошибки.' }; return }
$names = 'Тінь','Пиріжок','Барсик','Муся','Сухарик','Пампушка','Котлетка','Шпротик','Зефір','Іриска','Фунтик','Боцман','Ґудзик','Кекс','Тефтелька','Маркіз','Ватрушка','Димок','Промінчик','Шкарпетка','Бублик','Сирник','Ляпка','Мармелад','Мурчик','Кнопка','Пломбір','Вуглик','Кориця','Пончик','Гарбузик','Сметанка','Пряник','Квасолька','Намистинка','Тимко','Персик','Гумка','Барон','Сніжок','Вафелька','Крихітка','Фінік','Ромашка'
$gen = 'Тіні','Пиріжка','Барсика','Мусі','Сухарика','Пампушки','Котлетки','Шпротика','Зефіра','Іриски','Фунтика','Боцмана','Ґудзика','Кекса','Тефтельки','Маркіза','Ватрушки','Димка','Промінчика','Шкарпетки','Бублика','Сирника','Ляпки','Мармелада','Мурчика','Кнопки','Пломбіра','Вуглика','Кориці','Пончика','Гарбузика','Сметанки','Пряника','Квасольки','Намистинки','Тимка','Персика','Гумки','Барона','Сніжка','Вафельки','Крихітки','Фініка','Ромашки'
$js = New-Object Text.StringBuilder
[void]$js.AppendLine('/* Мурград: український словник (етап 6 перекладу). Ключ — російська фраза з коду (Tr), значення — українська.')
[void]$js.AppendLine('   Підключається лише тоді, коли гравець вибрав українську (js/core/i18n.js), до решти скриптів. Зібрано tools/i18n-build-uk.ps1.')
[void]$js.AppendLine('   Терміни — docs/glossary-uk.md. Фраз немає в словнику — гра покаже російський текст. */')
[void]$js.AppendLine('I18N.add({'); [void]$js.AppendLine(($out -join ",`n")); [void]$js.AppendLine('});')
[void]$js.AppendLine('/* Імена нових котів (імена котів гравця не перекладаються) і родовий відмінок «у кого?» для фраз про народження. */')
[void]$js.AppendLine('I18N.names = [' + (($names | ForEach-Object { "'$_'" }) -join ', ') + '];')
$gm = for ($i = 0; $i -lt $names.Count; $i++) { "'$($names[$i])':'$($gen[$i])'" }
[void]$js.AppendLine('I18N.gen = { ' + ($gm -join ', ') + ' };')
[void]$js.AppendLine('/** Родовий відмінок інших імен: прості правила; не впевнені — null (тоді фраза без відмінювання). */')
[void]$js.AppendLine('I18N.genRule = n => { if (!/^[А-ЯҐЄІЇ][а-яґєії\u2019]{1,14}$/.test(n)) return null; const l = n.slice(-1), p = n.slice(-2, -1);')
[void]$js.AppendLine("  if (l === 'а') return n.slice(0, -1) + ('жчшщ'.includes(p) ? 'і' : 'и'); if (l === 'я') return n.slice(0, -1) + 'і'; if (l === 'й') return n.slice(0, -1) + 'я'; if (l === 'о') return n.slice(0, -1) + 'а';")
[void]$js.AppendLine("  if (/ок`$/.test(n) && n.length >= 5) return n.slice(0, -2) + 'ка'; if ('бвгґдзклмнпрстфхжчшщ'.includes(l)) return n + 'а'; return null; };")
[IO.File]::WriteAllText((Join-Path $root 'beta\js\lang\uk.js'), $js.ToString(), (New-Object Text.UTF8Encoding $false))
"uk.js: $([Math]::Round((Get-Item (Join-Path $root 'beta\js\lang\uk.js')).Length / 1KB)) КБ"
