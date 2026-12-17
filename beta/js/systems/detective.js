/* Детектив генов. Пункт 19: вынесено из systems/yadro.js без изменений поведения. */
/* ===== Ядро 7: детектив генов =====
   Догадка в блокноте может стать «делом» (не больше BALANCE.core.detective.slots одновременно). Награда — только когда догадку подтвердили
   котята (полная) или ветеринар (малая). В момент записи догадки игра ничего не сообщает по настоящему генотипу (перебором не вычислить):
   «дело» и его цена (шанс по сведениям игрока) считаются только из playerView. Опровергнутая пара «кот+ген» второй раз делом не станет. */
DYN_LABELS.detective = Tr('раскрытое дело детектива'); DYN_LABELS.detectiveVet = Tr('дело, подтверждённое ветеринаром');
const Detective = {
  _src: null,
  st(){ if (!isObj(S.det)) S.det = { no: [], n: 0 }; if (!Array.isArray(S.det.no)) S.det.no = []; return S.det; },
  key(cat, gid){ return String(cat.id).slice(0, 60) + ':' + gid; },
  open(){ let n = 0; for (const e of Object.values(S.notebook || {})) for (const h of Object.values(e)) if (h && h.c === 1) n++; return n; },
  free(){ return Math.max(0, BALANCE.core.detective.slots - this.open()); },
  /** Шанс по сведениям игрока, что у кота есть аллель a (сумма вариантов генотипа, где он встречается). */
  prior(cat, gid, a){ const o = playerView(cat).genes[gid].options; let p = 0; for (const x of o) if (x.a === a || x.b === a) p += x.p; return Math.max(0, Math.min(1, p)); },
  canCase(cat, gid){ return this.free() > 0 && !this.st().no.includes(this.key(cat, gid)) && Notebook.choices(cat, gid).length >= 2; },
  reward(h, src){ const D = BALANCE.core.detective, kitten = src === 'kitten', share = kitten && h.p > D.easy ? D.easyShare : 1;
    return Math.round((kitten ? BALANCE.xp.per.detective : BALANCE.xp.per.detectiveVet) * share); },
  valid(d){ if (d == null) return true; if (!isObj(d) || Object.keys(d).some(k => !['no', 'n'].includes(k))) return false;
    if (d.n != null && !isInt(d.n, 0, 1e6)) return false; return d.no == null || (Array.isArray(d.no) && d.no.length <= 300 && d.no.every(x => typeof x === 'string' && x.length <= 80)); },
};
(function(){ const set = Notebook.set.bind(Notebook), ver = Notebook.verify.bind(Notebook), af = Know.addFact.bind(Know);
  Notebook.set = function(cat, gid, a, sure, note){ const old = Cats.hypo(cat, gid), wasCase = !!(old && old.c === 1), isCase = wasCase || Detective.canCase(cat, gid), p = isCase ? Detective.prior(cat, gid, a) : null;
    set(cat, gid, a, sure, note); const h = Cats.hypo(cat, gid); if (h && isCase){ h.c = 1; h.p = Math.round(p * 1000) / 1000; Save.schedule(); } };
  Notebook.verify = function(cat, gid){ const h = Cats.hypo(cat, gid), hc = h && h.c === 1 ? { ...h } : null, r = ver(cat, gid);
    if (hc && r === 'confirmed'){ const xp = Detective.reward(hc, Detective._src), D = Detective.st(); D.n++;
      Dynasty.add(Detective._src === 'kitten' ? 'detective' : 'detectiveVet', xp / ((Detective._src === 'kitten' ? BALANCE.xp.per.detective : BALANCE.xp.per.detectiveVet) || 1));
      if (typeof UI !== 'undefined' && UI.toast) UI.toast(Tr(`🔍 Дело раскрыто: {name}! +{xp} опыта династии`, { name: cat.name, xp })); }
    if (hc && r === 'refuted'){ const D = Detective.st(), k = Detective.key(cat, gid); if (!D.no.includes(k)){ D.no.push(k); if (D.no.length > 300) D.no.shift(); } }
    return r; };
  Know.addFact = function(cat, gid, a){ const prev = Detective._src; Detective._src = 'kitten'; try { return af(cat, gid, a); } finally { Detective._src = prev; } };
})();
