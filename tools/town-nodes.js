// Полировка: число SVG-элементов в основе каждого листа города (без праздника и в праздник) и в слое ночного света.
(async () => { Dev.unlockAll(); const n = s => { const d = document.createElement('div'); d.innerHTML = s; return d.querySelectorAll('*').length; }, out = [], hf = Holiday.force;
  for (const hol of [false, true]){ Holiday.force = hol; TOWN_MAP._cache = null; const L = TOWN_MAP.layers(() => true);
    out.push((hol ? 'праздник' : 'обычно') + ': w ' + n(L.base) + ' (живой ' + n(L.live) + ', ночь ' + n(TOWN_MAP.light('night', L.light)) + ')' +
      L.east.sheets.map(h => ' · ' + h.id + ' ' + n(h.base) + ' (живой ' + n(h.live) + ', ночь ' + n(TOWN_MAP.light('night', h.light, h.box)) + ')').join('')); }
  Holiday.force = hf; TOWN_MAP._cache = null; return out.join(' | '); })()
