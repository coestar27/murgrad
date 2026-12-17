# Мурград: разбор JS на строки (для проверки текстов и перевода). Подключение: . tools\i18n-lex.ps1 ; потом [JsLex]::Scan($text)
# Понимает комментарии, строки '…' и "…", шаблоны `…${…}…` (с вложенностью) и регулярные выражения /…/.
# Каждая строка: S, E — начало и конец в тексте (с кавычками), Line — номер строки, Q — кавычка, Raw — содержимое без кавычек,
# Parts — для шаблонов: куски текста и выражения ${…} (Expr = true), Depth — 0 для строк верхнего уровня, 1+ для строк внутри ${…}.
if (-not ('JsLex' -as [type])) {
Add-Type -TypeDefinition @'
using System; using System.Collections.Generic;
public class JsPart { public bool Expr; public int S; public int E; public string Text; }
public class JsLit { public int S; public int E; public int Line; public char Q; public string Raw; public int Depth; public List<JsPart> Parts = new List<JsPart>(); }
public static class JsLex {
  public static List<int[]> Skips = new List<int[]>(); // комментарии и регулярные выражения (начало, конец) — для этапа 5
  static bool IdChar(char c){ return char.IsLetterOrDigit(c) || c == '_' || c == '$'; }
  static readonly HashSet<string> KW = new HashSet<string>(new string[]{ "return", "typeof", "case", "in", "of", "new", "delete", "void", "throw", "else", "do", "instanceof", "yield", "await" });
  public static List<JsLit> Scan(string s){ var res = new List<JsLit>(); int i = 0; Skips = new List<int[]>(); Code(s, ref i, res, false, 0);
    var ls = new List<int>(); ls.Add(0); for (int k = 0; k < s.Length; k++) if (s[k] == '\n') ls.Add(k + 1);
    foreach (var L in res){ int lo = 0, hi = ls.Count - 1; while (lo < hi){ int m = (lo + hi + 1) / 2; if (ls[m] <= L.S) lo = m; else hi = m - 1; } L.Line = lo + 1; }
    res.Sort((a, b) => a.S.CompareTo(b.S)); return res; }
  static void Code(string s, ref int i, List<JsLit> res, bool stopAtBrace, int lvl){
    int depth = 0; string prev = "";
    while (i < s.Length){ char c = s[i];
      if (c == '/' && i + 1 < s.Length && s[i + 1] == '/'){ int st0 = i; while (i < s.Length && s[i] != '\n') i++; Skips.Add(new int[]{ st0, i }); continue; }
      if (c == '/' && i + 1 < s.Length && s[i + 1] == '*'){ int st0 = i, e = s.IndexOf("*/", i + 2); i = e < 0 ? s.Length : e + 2; Skips.Add(new int[]{ st0, i }); continue; }
      if (char.IsWhiteSpace(c)){ i++; continue; }
      if (c == '\'' || c == '"'){ res.Add(Str(s, ref i, c, lvl)); prev = "str"; continue; }
      if (c == '`'){ res.Add(Tpl(s, ref i, res, lvl)); prev = "str"; continue; }
      if (c == '/'){ bool div = prev == "id" || prev == "num" || prev == ")" || prev == "]" || prev == "}" || prev == "str";
        if (!div){ int st0 = i; Re(s, ref i); Skips.Add(new int[]{ st0, i }); prev = "re"; continue; } i++; prev = "op"; continue; }
      if (IdChar(c)){ int st = i; while (i < s.Length && IdChar(s[i])) i++; string w = s.Substring(st, i - st); prev = KW.Contains(w) ? "kw" : char.IsDigit(w[0]) ? "num" : "id"; continue; }
      if (c == '{'){ depth++; i++; prev = "op"; continue; }
      if (c == '}'){ if (stopAtBrace && depth == 0) return; depth--; i++; prev = "}"; continue; }
      if (c == ')'){ i++; prev = ")"; continue; }
      if (c == ']'){ i++; prev = "]"; continue; }
      i++; prev = "op"; } }
  static JsLit Str(string s, ref int i, char q, int lvl){ var L = new JsLit(); L.S = i; L.Q = q; L.Depth = lvl; i++;
    while (i < s.Length){ char c = s[i]; if (c == '\\'){ i += 2; continue; } if (c == q){ i++; break; } if (c == '\n') break; i++; }
    L.E = i; L.Raw = s.Substring(L.S + 1, Math.Max(0, L.E - L.S - 2)); return L; }
  static JsLit Tpl(string s, ref int i, List<JsLit> res, int lvl){ var L = new JsLit(); L.S = i; L.Q = '`'; L.Depth = lvl; i++; int cs = i;
    while (i < s.Length){ char c = s[i];
      if (c == '\\'){ i += 2; continue; }
      if (c == '`'){ Add(L, s, cs, i, false); i++; break; }
      if (c == '$' && i + 1 < s.Length && s[i + 1] == '{'){ Add(L, s, cs, i, false); i += 2; int es = i; Code(s, ref i, res, true, lvl + 1); Add(L, s, es, i, true); i++; cs = i; continue; }
      i++; }
    L.E = i; L.Raw = s.Substring(L.S + 1, Math.Max(0, L.E - L.S - 2)); return L; }
  static void Add(JsLit L, string s, int a, int b, bool expr){ if (b < a) b = a; var p = new JsPart(); p.S = a; p.E = b; p.Expr = expr; p.Text = s.Substring(a, b - a); L.Parts.Add(p); }
  static void Re(string s, ref int i){ i++; bool cls = false;
    while (i < s.Length){ char c = s[i]; if (c == '\\'){ i += 2; continue; } if (c == '[') cls = true; else if (c == ']') cls = false; else if (c == '/' && !cls){ i++; break; } else if (c == '\n') break; i++; }
    while (i < s.Length && IdChar(s[i])) i++; }
}
'@
}
function Get-JsFiles([string]$Root, [switch]$All) {
  # файлы для текстов игрока: без самопроверок, образцов сохранений и кода разработчика
  Get-ChildItem (Join-Path $Root 'beta\js') -Recurse -Filter *.js | Where-Object { $All -or ($_.Name -notin 'tests.js', 'test-saves.js', 'debug.js', 'uk.js') }
}
