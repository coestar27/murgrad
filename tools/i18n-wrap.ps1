# Мурград, этап 5 (перевод): оборачивает русские строки кода в Tr(...). Запуск: powershell -File tools\i18n-wrap.ps1 [-DryRun] [-Files a.js,b.js]
# Правила:
#  - 'текст' → Tr('текст'); `текст ${x}` → Tr(`текст {x}`, { x }) — перевод может менять порядок слов;
#  - в SVG/HTML-шаблонах оборачивается только видимый текст между тегами (и подписи title/aria-label);
#  - не трогаются: ключи объектов, аргументы Tr/nw/plural/catG (их переводят сами функции), участки /*i18n-off*/ … /*i18n-on*/;
#  - строки в сравнениях (===, !==), в разборе текста (includes, split, replace…), в case и errs.push — не переводятся,
#    помечаются /*ru*/ и выводятся в журнал: их надо проверить руками (нет ли там переведённых данных).
# Повторный запуск безопасен: уже обёрнутое и помеченное не трогается.
param([switch]$DryRun, [string[]]$Files)
# разборщик строк берём из i18n-lex.ps1 и собираем вместе с обёрткой в одну сборку (типы из разных Add-Type друг друга не видят)
$lexSrc = [regex]::Match([IO.File]::ReadAllText("$PSScriptRoot\i18n-lex.ps1", [Text.Encoding]::UTF8), "(?s)@'\r?\n(.*?)\r?\n'@").Groups[1].Value
if (-not ('JsWrap' -as [type])) {
$wrapSrc = @'
using System; using System.Text; using System.Collections.Generic; using System.Text.RegularExpressions;
public static class JsWrap {
  public static List<string> Log = new List<string>();
  public static string FileName = "";
  public static int Wrapped = 0, Marked = 0;
  static readonly Regex Cyr = new Regex("[Ѐ-ӿ]");
  static readonly Regex Markup = new Regex(@"<(?:[a-zA-Z][a-zA-Z0-9]*[\s>/]|/[a-zA-Z])");
  static readonly HashSet<string> Own = new HashSet<string>(new string[]{ "Tr", "nw", "plural", "catG", "Tr.plural", "Tr.g", "Tr.k" });
  static readonly HashSet<string> TextOps = new HashSet<string>(new string[]{ "includes", "startsWith", "endsWith", "indexOf", "lastIndexOf", "split", "replace", "replaceAll", "match", "matchAll", "search", "test", "has", "get", "delete", "getItem", "setItem", "removeItem", "RegExp", "localeCompare", "querySelector", "querySelectorAll", "closest", "getAttribute" });
  static bool IdC(char c){ return char.IsLetterOrDigit(c) || c == '_' || c == '$'; }
  static int PrevNonWs(string s, int i){ i--; while (i >= 0 && char.IsWhiteSpace(s[i])) i--; return i; }
  static int NextNonWs(string s, int i){ while (i < s.Length && char.IsWhiteSpace(s[i])) i++; return i; }
  static bool HasCyrStatic(JsLit L){ if (L.Q != '`') return Cyr.IsMatch(L.Raw); foreach (var p in L.Parts) if (!p.Expr && Cyr.IsMatch(p.Text)) return true; return false; }
  static bool InOff(string s, int pos){ int a = s.LastIndexOf("/*i18n-off*/", pos, StringComparison.Ordinal); if (a < 0) return false; int b = s.LastIndexOf("/*i18n-on*/", pos, StringComparison.Ordinal); return b < a; }

  /** Самая внутренняя незакрытая «(» перед pos (скобки в строках, комментариях и регулярках не считаются) и имя вызываемой функции. */
  static string Callee(string s, int pos, List<int[]> skip){
    var st = new Stack<int>(); int k = 0;
    for (int i = 0; i < pos; i++){
      while (k < skip.Count && skip[k][1] <= i) k++;
      if (k < skip.Count && skip[k][0] <= i && i < skip[k][1]){ i = skip[k][1] - 1; continue; }
      char c = s[i]; if (c == '(') st.Push(i); else if (c == ')' && st.Count > 0) st.Pop(); }
    if (st.Count == 0) return "";
    int j = PrevNonWs(s, st.Peek()), e = j + 1; while (j >= 0 && (IdC(s[j]) || s[j] == '.')) j--;
    return s.Substring(j + 1, e - j - 1); }

  static string Mark(string why, string lit){ Marked++; Log.Add(FileName + "\t" + why + "\t" + (lit.Length > 90 ? lit.Substring(0, 90) + "…" : lit)); return "/*ru*/" + lit; }

  public static string Transform(string code){
    var lits = JsLex.Scan(code); var skip = new List<int[]>(JsLex.Skips); foreach (var L in lits) if (L.Depth == 0) skip.Add(new int[]{ L.S, L.E });
    skip.Sort((a, b) => a[0].CompareTo(b[0]));
    var sb = new StringBuilder(); int pos = 0;
    foreach (var L in lits){ if (L.Depth != 0) continue; sb.Append(code, pos, L.S - pos); sb.Append(Handle(code, L, skip)); pos = L.E; }
    sb.Append(code, pos, code.Length - pos); return sb.ToString(); }

  static string Handle(string s, JsLit L, List<int[]> skip){
    string lit = s.Substring(L.S, L.E - L.S);
    if (!HasCyrStatic(L)) return L.Q == '`' && L.Parts.Exists(p => p.Expr) ? Rebuild(L) : lit;
    int pv = PrevNonWs(s, L.S), nx = NextNonWs(s, L.E); char pc = pv >= 0 ? s[pv] : '\0', nc = nx < s.Length ? s[nx] : '\0';
    string before = s.Substring(Math.Max(0, L.S - 12), L.S - Math.Max(0, L.S - 12));
    if (Regex.IsMatch(before, @"/\*ru\*/\s*$") || InOff(s, L.S)) return L.Q == '`' ? Rebuild(L) : lit;
    if (nc == ':' && (pc == '{' || pc == ',')) return lit; // ключ объекта
    if (L.Q == '`' && pv >= 0 && L.S - pv == 1 && (IdC(pc) || pc == ')')) return lit; // тегированный шаблон
    if (pc == '[' && pv > 0){ int q = PrevNonWs(s, pv); if (q >= 0 && (IdC(s[q]) || s[q] == ')' || s[q] == ']')) return Mark("ключ []", lit); }
    string cal = Callee(s, L.S, skip), last = cal.Contains(".") ? cal.Substring(cal.LastIndexOf('.') + 1) : cal;
    if (Own.Contains(cal) || Own.Contains(last)) return L.Q == '`' ? Rebuild(L) : lit;
    if (TextOps.Contains(last)) return Mark("разбор текста ." + last, lit);
    if (cal == "errs.push" && FileName == "save.js") return Mark("ошибка проверки сохранения", lit);
    string b3 = s.Substring(Math.Max(0, pv - 2), Math.Min(3, pv + 1)), a3 = s.Substring(nx, Math.Min(3, s.Length - nx));
    if (Regex.IsMatch(b3, "[!=]==?$") || Regex.IsMatch(a3, "^[!=]=")) return Mark("сравнение", lit);
    if (Regex.IsMatch(s.Substring(Math.Max(0, L.S - 8), L.S - Math.Max(0, L.S - 8)), @"\bcase\s+$")) return Mark("case", lit);
    if (Regex.IsMatch(s.Substring(nx, Math.Min(4, s.Length - nx)), @"^in\b")) return Mark("in", lit);
    Wrapped++;
    if (Markup.IsMatch(L.Q == '`' ? string.Concat(L.Parts.FindAll(p => !p.Expr).ConvertAll(p => p.Text)) : L.Raw)) return Mark2(L);
    if (L.Q != '`' || !L.Parts.Exists(p => p.Expr)) return "Tr(" + lit + ")";
    var key = new StringBuilder(); var names = new List<string>(); var exprs = new List<string>(); var seen = new Dictionary<string, string>();
    foreach (var p in L.Parts){ if (!p.Expr){ key.Append(p.Text); continue; } key.Append("{" + Param(p.Text, names, exprs, seen) + "}"); }
    return "Tr(`" + key + "`, " + Obj(names, exprs) + ")"; }

  /** Шаблон без русского текста: переписать выражения внутри (там могут быть русские строки). */
  static string Rebuild(JsLit L){ var sb = new StringBuilder("`"); foreach (var p in L.Parts) sb.Append(p.Expr ? "${" + Transform(p.Text) + "}" : p.Text); return sb.Append("`").ToString(); }

  static string Param(string expr, List<string> names, List<string> exprs, Dictionary<string, string> seen){
    string e = expr.Trim(); string nm; if (seen.TryGetValue(e, out nm)) return nm;
    var m = Regex.Match(e, @"^(?:[A-Za-z_$][\w$]*(?:\(\))?\.)*([A-Za-z_$][\w$]*)$"); string b = m.Success ? m.Groups[1].Value : "";
    if (b == "" || b == "this" || b == "length" && e != "length") b = b == "length" ? "n" : "";
    if (b == ""){ for (char c = 'a'; c <= 'z'; c++){ if (!names.Contains(c.ToString())){ b = c.ToString(); break; } } }
    string n0 = b; int i = 2; while (names.Contains(b)) b = n0 + (i++);
    names.Add(b); exprs.Add(Transform(e)); seen[e] = b; return b; }
  static string Obj(List<string> names, List<string> exprs){ var parts = new List<string>(); for (int i = 0; i < names.Count; i++) parts.Add(exprs[i] == names[i] ? names[i] : names[i] + ": " + exprs[i]); return "{ " + string.Join(", ", parts) + " }"; }

  /** SVG/HTML: перевод только видимого текста между тегами и подписей title / aria-label. */
  class Piece { public bool Code; public string T; public Piece(bool c, string t){ Code = c; T = t; } }
  static string Mark2(JsLit L){
    var segs = new List<Piece>(); if (L.Q != '`') segs.Add(new Piece(false, L.Raw)); else foreach (var p in L.Parts) segs.Add(new Piece(p.Expr, p.Text));
    var outp = new List<Piece>(); var run = new List<Piece>(); bool inTag = false; char aq = '\0'; var tag = new StringBuilder();
    Action flush = () => {
      var stat = new StringBuilder(); foreach (var r in run) if (!r.Code) stat.Append(r.T);
      if (!Cyr.IsMatch(stat.ToString())){ foreach (var r in run) outp.Add(r.Code ? new Piece(true, Transform(r.T)) : r); run.Clear(); return; }
      // ведущие и хвостовые пробелы — вне перевода
      string lead = "", trail = ""; if (!run[0].Code){ var t = run[0].T; int k = 0; while (k < t.Length && char.IsWhiteSpace(t[k])) k++; lead = t.Substring(0, k); run[0] = new Piece(false, t.Substring(k)); }
      var lastP = run[run.Count - 1]; if (!lastP.Code){ var t = lastP.T; int k = t.Length; while (k > 0 && char.IsWhiteSpace(t[k - 1])) k--; trail = t.Substring(k); run[run.Count - 1] = new Piece(false, t.Substring(0, k)); }
      var key = new StringBuilder(); var names = new List<string>(); var exprs = new List<string>(); var seen = new Dictionary<string, string>();
      foreach (var r in run){ if (r.Code) key.Append("{" + Param(r.T, names, exprs, seen) + "}"); else key.Append(r.T); }
      string q = L.Q == '`' ? "`" : L.Q.ToString();
      if (lead != "") outp.Add(new Piece(false, lead)); outp.Add(new Piece(true, "Tr(" + q + key + q + (names.Count > 0 ? ", " + Obj(names, exprs) : "") + ")")); if (trail != "") outp.Add(new Piece(false, trail));
      run.Clear(); };
    Action flushTag = () => { string t = tag.ToString(); tag.Clear(); if (t == "") return;
      var m = Regex.Match(t, "^(.*?\\b(?:title|aria-label|alt|placeholder)=\")([^\"$`]*[Ѐ-ӿ][^\"$`]*)(\".*)$", RegexOptions.Singleline);
      if (m.Success && L.Q != '"'){ string q = L.Q == '`' ? "`" : "'"; outp.Add(new Piece(false, m.Groups[1].Value)); outp.Add(new Piece(true, "Tr(" + q + m.Groups[2].Value + q + ")")); outp.Add(new Piece(false, m.Groups[3].Value)); }
      else outp.Add(new Piece(false, t)); };
    foreach (var sg in segs){
      if (sg.Code){ if (inTag){ flushTag(); outp.Add(new Piece(true, Transform(sg.T))); } else run.Add(sg); continue; }
      var buf = new StringBuilder(); string t2 = sg.T;
      for (int i = 0; i < t2.Length; i++){ char c = t2[i];
        if (!inTag){ if (c == '<' && i + 1 < t2.Length && (char.IsLetter(t2[i + 1]) || t2[i + 1] == '/' || t2[i + 1] == '!')){ if (buf.Length > 0){ run.Add(new Piece(false, buf.ToString())); buf.Clear(); } if (run.Count > 0) flush(); inTag = true; tag.Append(c); } else buf.Append(c); }
        else { tag.Append(c); if (aq != '\0'){ if (c == aq) aq = '\0'; } else if (c == '"' || c == '\'') aq = c; else if (c == '>'){ inTag = false; flushTag(); } } }
      if (!inTag && buf.Length > 0) run.Add(new Piece(false, buf.ToString())); }
    if (inTag) flushTag(); if (run.Count > 0) flush();
    if (L.Q == '`'){ var sb = new StringBuilder("`"); foreach (var p in outp) sb.Append(p.Code ? "${" + p.T + "}" : p.T); return sb.Append("`").ToString(); }
    // строка в кавычках: склеить кусками ('…' + Tr('…') + '…')
    var pieces = new List<string>(); var acc = new StringBuilder(); bool any = false;
    foreach (var p in outp){ if (p.Code){ if (acc.Length > 0){ pieces.Add(L.Q + acc.ToString() + L.Q); acc.Clear(); } pieces.Add(p.T); any = true; } else acc.Append(p.T); }
    if (acc.Length > 0) pieces.Add(L.Q + acc.ToString() + L.Q);
    return any ? "(" + string.Join(" + ", pieces) + ")" : L.Q + L.Raw + L.Q; }
}
'@
$strip = { param($x) [regex]::Replace($x, 'using System[\w.]*;', '') }
Add-Type -TypeDefinition ('using System; using System.Text; using System.Collections.Generic; using System.Text.RegularExpressions;' + "`n" + (& $strip $lexSrc) + "`n" + (& $strip $wrapSrc))
}
$root = (Resolve-Path "$PSScriptRoot\..").Path
$skipFiles = 'tests.js', 'test-saves.js', 'debug.js', 'dev.js', 'uk.js', 'i18n.js'
$list = Get-ChildItem (Join-Path $root 'beta\js') -Recurse -Filter *.js | Where-Object { $_.Name -notin $skipFiles -and (-not $Files -or $_.Name -in $Files) }
[JsWrap]::Log.Clear(); [JsWrap]::Wrapped = 0; [JsWrap]::Marked = 0; $changed = 0; $bytes0 = 0; $bytes1 = 0
foreach ($f in $list) { $src = [IO.File]::ReadAllText($f.FullName, [Text.Encoding]::UTF8); [JsWrap]::FileName = $f.Name
  $out = [JsWrap]::Transform($src); $bytes0 += [Text.Encoding]::UTF8.GetByteCount($src); $bytes1 += [Text.Encoding]::UTF8.GetByteCount($out)
  if ($out -ne $src) { $changed++; if (-not $DryRun) { [IO.File]::WriteAllText($f.FullName, $out, (New-Object Text.UTF8Encoding $false)) } } }
"файлов изменено: $changed · обёрнуто: $([JsWrap]::Wrapped) · помечено /*ru*/: $([JsWrap]::Marked) · размер: $([Math]::Round($bytes0/1KB)) → $([Math]::Round($bytes1/1KB)) КБ"
[IO.File]::WriteAllLines((Join-Path $root '_tmp\i18n-marked.tsv'), [JsWrap]::Log, (New-Object Text.UTF8Encoding $false))
