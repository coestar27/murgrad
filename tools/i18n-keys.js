// Мурград, перевод: собирает все ключи перевода из кода беты (для js/lang/uk.js). Запуск: tools\probe.ps1 -JsFile tools\i18n-keys.js
// Ключ — первый аргумент Tr(...) (строка или шаблон без ${}), тройки форм nw/plural («а|б|в»), пары catG («он|она»), подписи ошибок сохранения.
// Возвращает JSON: [{ k, f, n }] — ключ, первый файл, сколько раз встречается.
(async () => {
  const files = [...document.scripts].map(s => s.getAttribute('src')).filter(s => s && /^js\//.test(s) && !/(^|\/)(tests|test-saves|debug|dev|i18n)\.js(\?|$)|\/lang\//.test(s));
  const keys = new Map(), add = (k, f) => { if (!/[Ѐ-ӿ]/.test(k)) return; const t = k.trim(); const x = keys.get(t); if (x) x.n++; else keys.set(t, { k: t, f, n: 1 }); };
  const unesc = s => s.replace(/\\(u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|[\s\S])/g, (m, e) => e[0] === 'u' && e.length > 1 ? String.fromCodePoint(parseInt(e[1] === '{' ? e.slice(2, -1) : e.slice(1), 16))
    : e[0] === 'x' && e.length === 3 ? String.fromCharCode(parseInt(e.slice(1), 16)) : e === 'n' ? '\n' : e === 't' ? '\t' : e === '\n' ? '' : e);
  for (const file of files){ const src = await (await fetch(file, { cache: 'no-store' })).text(), name = file.split('/').pop();
    const n = src.length, idc = /[\w$]/, KW = new Set(['return', 'typeof', 'case', 'in', 'of', 'new', 'delete', 'void', 'throw', 'else', 'do', 'instanceof', 'yield', 'await']);
    const st = []; let i = 0, prev = 'op', chain = '';
    const inTr = () => { const f = st[st.length - 1]; return f && f.ch === '(' && f.callee === 'Tr' && f.commas === 0; };
    const lit = (v, s) => { const f = st[st.length - 1];
      if (f && f.ch === '(' && /^(nw|plural|catG|Tr\.plural|Tr\.g)$/.test(f.callee)) { (f.lits = f.lits || []).push(v); return; }
      if (inTr()) add(v, name);
      else if (name === 'save.js' && /\/\*ru\*\/\s*$/.test(src.slice(Math.max(0, s - 16), s)) && /errs\.push\($/.test(src.slice(Math.max(0, s - 30), s).replace(/\/\*ru\*\/\s*$/, ''))) add(v, name); };
    const tpl = () => { const f = st[st.length - 1]; let cs = i;
      while (i < n){ const c = src[i];
        if (c === '\\'){ i += 2; continue; }
        if (c === '`'){ f.txt += src.slice(cs, i); i++; st.pop(); if (!f.expr) lit(unesc(f.txt), f.s); prev = 'str'; chain = ''; return; }
        if (c === '$' && src[i + 1] === '{'){ f.txt += src.slice(cs, i); f.expr = true; i += 2; st.push({ ch: '${' }); prev = 'op'; chain = ''; return; }
        i++; } };
    while (i < n){ const c = src[i];
      if (c === '/' && src[i + 1] === '/'){ const e = src.indexOf('\n', i); i = e < 0 ? n : e; continue; }
      if (c === '/' && src[i + 1] === '*'){ const e = src.indexOf('*/', i + 2); i = e < 0 ? n : e + 2; continue; }
      if (/\s/.test(c)){ i++; continue; }
      if (c === "'" || c === '"'){ const s = i; i++; while (i < n && src[i] !== c && src[i] !== '\n'){ if (src[i] === '\\') i++; i++; } i++; lit(unesc(src.slice(s + 1, i - 1)), s); prev = 'str'; chain = ''; continue; }
      if (c === '`'){ const s = i; i++; st.push({ ch: '`', s, txt: '', expr: false }); tpl(); continue; }
      if (c === '/'){ if (['id', 'num', ')', ']', '}', 'str'].includes(prev)){ i++; prev = 'op'; chain = ''; continue; }
        i++; let cls = false; while (i < n){ const d = src[i]; if (d === '\\'){ i += 2; continue; } if (d === '[') cls = true; else if (d === ']') cls = false; else if (d === '/' && !cls){ i++; break; } else if (d === '\n') break; i++; }
        while (i < n && idc.test(src[i])) i++; prev = 're'; chain = ''; continue; }
      if (idc.test(c)){ const s = i; while (i < n && idc.test(src[i])) i++; const w = src.slice(s, i); const t = KW.has(w) ? 'kw' : /^\d/.test(w) ? 'num' : 'id';
        chain = t === 'id' ? (prev === 'dot' ? chain + w : w) : ''; prev = t; continue; }
      i++;
      if (c === '.'){ if (prev === 'id'){ chain += '.'; prev = 'dot'; } else { prev = 'op'; chain = ''; } continue; }
      if (c === '('){ st.push({ ch: '(', callee: prev === 'id' ? chain : '', commas: 0 }); prev = 'op'; chain = ''; continue; }
      if (c === '[' || c === '{'){ st.push({ ch: c }); prev = 'op'; chain = ''; continue; }
      if (c === ')' || c === ']'){ const f = st[st.length - 1]; if (f && f.ch !== '`' && f.ch !== '${'){ st.pop();
          if (f.lits && f.lits.length){ const m = /catG|Tr\.g/.test(f.callee) ? 2 : 3; if (f.lits.length >= m) add(f.lits.slice(-m).join('|'), name); } }
        prev = c; chain = ''; continue; }
      if (c === '}'){ const f = st[st.length - 1]; if (f && f.ch === '${'){ st.pop(); tpl(); continue; } if (f && f.ch !== '`') st.pop(); prev = '}'; chain = ''; continue; }
      if (c === ','){ const f = st[st.length - 1]; if (f && f.commas !== undefined) f.commas++; }
      prev = 'op'; chain = ''; } }
  return JSON.stringify([...keys.values()]);
})()
