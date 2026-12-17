/* Этап 5 (перевод): два языка — русский и украинский. Подход «русский текст — ключ»:
   Tr('Котята подрастут через {n} минут', { n }) — фраза; перевод может менять порядок слов, подстановки {имя} остаются.
   Склонение по числу — plural/nw (1 / 2–4 / 5+ одинаково для обоих языков), по полу кота — catG: словарь переводит тройку «форма|форма|форма» или пару «он|она».
   Словарь — js/lang/uk.js (I18N.add({...})), грузится только при выборе украинского и до остальных скриптов (тот же сайт — CSP script-src 'self' не мешает).
   Нет фразы в словаре — показывается русская. Язык устройства — ключ KEY_PREFIX + 'lang' (нужен до загрузки сохранения), в сохранении — копия S.settings.lang.
   Смена языка: запомнить, сохранить игру и перезапустить её — все рисунки и кеши строятся заново, старых надписей не остаётся. */
const LANGS = { uk: 'Українська', ru: 'Русский' }; // названия языков — каждое на своём языке, не переводятся
const I18N = {
  lang: 'ru', dict: null, names: null, gen: null, miss: null, last: null,
  skey: KEY_PREFIX + 'lang', // ключ языка на устройстве
  stored(){ try { const v = localStorage.getItem(this.skey); return v === 'uk' || v === 'ru' ? v : null; } catch { return null; } },
  /** Язык браузера: uk → украинский, иначе русский. */
  guess(){ try { const l = String((navigator.languages && navigator.languages[0]) || navigator.language || ''); return /^uk\b/i.test(l) ? 'uk' : 'ru'; } catch { return 'ru'; } },
  chosen(){ return !!this.stored(); },
  locale(){ return this.lang === 'uk' ? 'uk-UA' : 'ru-RU'; },
  add(d){ if (!d || typeof d !== 'object') return; if (!this.dict) this.dict = Object.create(null); this._forms = this._rev = null; for (const k of Object.keys(d)) if (typeof d[k] === 'string') this.dict[k] = d[k]; },
  /** Запомнить язык (на устройстве и в сохранении). reload — перезапустить игру в новом языке. */
  set(l, reload = true){ if (l !== 'uk' && l !== 'ru') return false; try { localStorage.setItem(this.skey, l); } catch {}
    if (typeof S !== 'undefined' && S && S.settings) S.settings.lang = l;
    if (reload && l !== this.lang){ try { if (typeof Save !== 'undefined' && S) Save.write(); } catch {} try { sessionStorage.setItem(KEY_PREFIX + 'relang', '1'); } catch {} location.reload(); }
    return true; },
  /** Параметр записи альбома, сделанной на другом языке: слово из словаря или одна из форм «а|б|в» — на текущем языке. */
  param(v){ const D = this.dict; if (!D || typeof v !== 'string') return v; if (typeof D[v] === 'string') return D[v];
    if (!this._forms || this._formsOf !== D){ this._forms = Object.create(null); this._formsOf = D; for (const k in D) if (k.includes('|')){ const a = k.split('|'), b = D[k].split('|'); if (a.length === b.length) a.forEach((w, i) => { if (!(w in this._forms)) this._forms[w] = b[i]; }); } }
    return this._forms[v] || v; },
  /** Обратно: русский ключ для показанного текста (для того, что хранится в сохранении, — например, выбранного титула). */
  key(v){ const D = this.dict; if (!D || typeof v !== 'string') return v; if (!this._rev || this._revOf !== D){ this._rev = Object.create(null); this._revOf = D; for (const k in D) if (!(D[k] in this._rev)) this._rev[D[k]] = k; } return this._rev[v] || v; },
  /** Перевод без подстановки (для пар и троек форм). */
  word(s){ const D = this.dict; if (!D) return s; const v = D[s]; return typeof v === 'string' ? v : s; },
  /** Ширина таблички под подпись: на русском — как задумано (w), на другом языке — не уже текста плюс поля. Меряет один раз и помнит.
      Пока кириллица шрифта Nunito не загрузилась, меряет с запасом; когда загрузится — один раз перестраивает город (fitGen входит в ключ его слоёв). */
  fitGen: 0,
  fitW(t, fs, w, pad = 12){ if (this.lang === 'ru' || typeof t !== 'string') return w; const k = fs + '|' + t;
    if (!this._fit) this._fit = new Map(); let m = this._fit.get(k);
    if (m == null){ let sure = true; const f = `900 ${fs}px Nunito, system-ui, sans-serif`;
      try { const c = this._fitC || (this._fitC = document.createElement('canvas').getContext('2d')); c.font = f;
        sure = this._fitDone || !document.fonts || document.fonts.check(f, t); m = c.measureText(t).width * (sure ? 1 : 1.25); } catch { m = t.length * fs * .62; }
      if (sure) this._fit.set(k, m);
      else if (!this._fitWait) this._fitWait = document.fonts.load(f, t).catch(() => {}).then(() => { this._fitDone = true; this._fit.clear(); this.fitGen++;
        try { if (typeof UI !== 'undefined' && UI.current === 'town') UI.renderTown(); } catch {} }); }
    return Math.max(w, Math.ceil(m + pad)); },
  /** Подпись в тесном месте (надпись на мешке, ярлык): атрибуты для <text>. На русском — как задумано; на другом языке, если не влезает
      в maxW, сжимаем по ширине (textLength) и чуть уменьшаем шрифт, если сжимать приходится сильно. */
  fitText(t, fs, maxW){ if (this.lang === 'ru' || typeof t !== 'string') return `font-size="${fs}"`; const m = this.fitW(t, fs, 0, 0); if (m <= maxW) return `font-size="${fs}"`;
    return `font-size="${m > maxW * 1.35 ? +(fs * .9).toFixed(1) : fs}" textLength="${maxW}" lengthAdjust="spacingAndGlyphs"`; },
};
// язык: выбранный на устройстве; у тех, кто уже играл до перевода, — русский (как было); у новых — по языку браузера
I18N.lang = I18N.stored() || (function(){ try { return localStorage.getItem(KEY_PREFIX + 'save') != null ? 'ru' : null; } catch { return null; } })() || I18N.guess();
try { document.documentElement.lang = I18N.lang; } catch {}
if (I18N.lang === 'uk') document.write('<script src="js/lang/uk.js?v=' + ASSET_V + '"><\/script>'); // словарь — только украинским игрокам
// подписи в самой странице (index.html): aria-label и title — после её разбора
if (I18N.lang !== 'ru') document.addEventListener('DOMContentLoaded', () => { for (const e of document.querySelectorAll('[aria-label],[title]')) for (const a of ['aria-label', 'title']){ const v = e.getAttribute(a); if (v && /[Ѐ-ӿ]/.test(v)) e.setAttribute(a, Tr(v)); } });

/** Фраза для игрока. p — подстановки {имя}. Ключ — русский текст; пробелы по краям сохраняются. */
function Tr(s, p){ let r = s; const D = I18N.dict;
  if (D && typeof s === 'string'){ let v = D[s];
    if (v === undefined){ const m = /^(\s*)([\s\S]*?)(\s*)$/.exec(s); if (m[1] || m[3]){ const w = D[m[2]]; if (typeof w === 'string') v = m[1] + w + m[3]; } }
    if (typeof v === 'string') r = v; else if (I18N.miss && /[Ѐ-ӿ]/.test(s)) I18N.miss.add(s); }
  if (p) r = String(r).replace(/\{(\w+)\}/g, (m, k) => Object.prototype.hasOwnProperty.call(p, k) ? String(p[k]) : m);
  I18N.last = p ? { s, p, r } : null; // для записей альбома: новые хранятся как ключ с параметрами
  return r; }
Tr.plural = (n, one, few, many) => plural(n, one, few, many);
Tr.g = (cat, m, f) => catG(cat, m, f);
/** Ключ с параметрами, если строка r только что получена из Tr с подстановкой (иначе null). */
Tr.k = r => I18N.last && I18N.last.r === r ? { k: I18N.last.s, p: I18N.last.p } : null;
