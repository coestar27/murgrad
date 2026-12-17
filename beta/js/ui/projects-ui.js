/* Правки 6: «долгие траты» — рисунки городских проектов на карте, окно проекта, карточка на доске, окно отделки комнаты.
   Графика — только SVG из кода игры (набор Art), без фильтров. Стройка в 3 стадии: забор с табличкой → леса → готово.
   Первые две стадии общие для всех проектов (рисуются по размеру участка). Всё стоит на земле, с контактной тенью. */
const ProjArt = {
  st(w = 2.6){ return `stroke="${THEME.outline}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`; },
  box(p){ const [cx, cy] = p.at; return [cx - p.w / 2, cy - p.h / 2, p.w, p.h]; },
  /** Участок стройки: утоптанная земля, кучка досок и кирпичей. */
  lot(p){ const [x, y, w, h] = this.box(p), st = this.st.bind(this), b = y + h, cx = x + w / 2;
    return `<ellipse cx="${cx}" cy="${b - h * .38}" rx="${w * .46}" ry="${h * .34}" fill="#C9A27A" opacity=".85"/><ellipse cx="${cx}" cy="${b - h * .38}" rx="${w * .46}" ry="${h * .34}" fill="url(#aGrain)" opacity=".6"/>` +
      Art.contact(x + w * .28, b - h * .3, 12, 3) + `<rect x="${x + w * .16}" y="${b - h * .42}" width="24" height="5" rx="1.5" fill="#D9A877" ${st(1.8)}/><rect x="${x + w * .19}" y="${b - h * .47}" width="22" height="5" rx="1.5" fill="#C98A4B" ${st(1.8)}/>` +
      [[0, 0], [7, 0], [3.5, -5]].map(([dx, dy]) => `<rect x="${x + w * .64 + dx}" y="${b - h * .36 + dy}" width="7" height="5" rx="1" fill="#C9693F" ${st(1.4)}/>`).join(''); },
  /** Стадия 1: низкий забор по краю участка и табличка «Скоро тут…». */
  fence(p){ const [x, y, w, h] = this.box(p), st = this.st.bind(this), b = y + h, top = y + h * .35, f = v => (+v).toFixed(1); let s = this.lot(p);
    const post = (px, py) => `<rect x="${f(px - 2)}" y="${f(py - 15)}" width="4" height="16" rx="1" fill="#C98A4B" ${st(1.6)}/>`;
    s += `<path d="M${x + 3} ${top} H${x + w - 3}" stroke="#C98A4B" stroke-width="3" stroke-linecap="round"/>` + [0, .25, .5, .75, 1].map(t => post(x + 3 + (w - 6) * t, top)).join(''); // дальняя сторона
    s += `<path d="M${x + 3} ${top} V${b - 2} M${x + w - 3} ${top} V${b - 2}" stroke="#B07A48" stroke-width="2.6"/>`;
    s += Art.contact(x + w / 2, b + 1, w * .52, 4, .8) + `<path d="M${x + 1} ${b - 10} H${x + w - 1} M${x + 1} ${b - 5} H${x + w - 1}" stroke="${THEME.outline}" stroke-width="4.6" stroke-linecap="round"/><path d="M${x + 1} ${b - 10} H${x + w - 1} M${x + 1} ${b - 5} H${x + w - 1}" stroke="#E0B07A" stroke-width="2.6" stroke-linecap="round"/>` +
      Array.from({ length: Math.round(w / 13) + 1 }, (_, i) => post(x + 2 + (w - 4) * i / Math.round(w / 13), b)).join('');
    const sx = x + w / 2, sy = b - 22; // табличка на двух столбиках
    s += `<path d="M${sx - 14} ${sy + 8} V${b - 1} M${sx + 14} ${sy + 8} V${b - 1}" ${st(2.4)}/><rect x="${sx - 22}" y="${sy - 8}" width="44" height="17" rx="4" fill="#FFF8E6" ${st(2.2)}/>` +
      `<path d="M${sx - 18} ${sy - 6} H${sx + 18}" stroke="#fff" stroke-width="1.4" opacity=".8"/><text x="${sx}" y="${sy + 4}" text-anchor="middle" font-size="9" font-weight="900" fill="${THEME.outline}">${Tr(`Скоро тут`)}</text>`;
    // игра 2.4: у будущей беседки на заборе уже висят бумажные фонарики (видны и на лесах)
    if (p.id === 'carousel') s += [[8, '#E2453C'], [15, '#F5C04A'], [w - 15, '#E86A86'], [w - 8, '#F08A4B']].map(([dx, c]) =>
      `<path d="M${x + dx} ${b - 10} v2" stroke="${THEME.outline}" stroke-width="1"/><ellipse cx="${x + dx}" cy="${b - 5.6}" rx="2.6" ry="3" fill="${c}" ${st(1.1)}/>`).join('');
    return s; },
  /** Стадия 2: леса — деревянная решётка с настилами, тент цвета проекта, ведро на верёвке. */
  scaffold(p){ const [x, y, w, h] = this.box(p), st = this.st.bind(this), b = y + h, sw = w * .7, sx = x + (w - sw) / 2, top = y - 4, f = v => (+v).toFixed(1), c = this.col(p); let s = this.lot(p);
    s += `<g class="cast"><rect x="${f(sx + 4)}" y="${f(top + 6)}" width="${f(sw)}" height="${f(b - top - 10)}" rx="3" fill="#2B1F35"/></g>` + Art.contact(sx + sw / 2 + 3, b - 3, sw * .62, 5, .85);
    s += `<path d="M${f(sx + 6)} ${f(top + 14)} H${f(sx + sw - 6)} V${b - 8} H${f(sx + 6)} Z" fill="${c}" opacity=".9"/><path d="M${f(sx + 6)} ${f(top + 14)} H${f(sx + sw - 6)} V${b - 8} H${f(sx + 6)} Z" fill="url(#aSide)"/>` +
      `<path d="M${f(sx + 6)} ${f(top + 14)} q${f(sw * .2)} 8 ${f(sw * .44)} 0 q${f(sw * .2)} 8 ${f(sw - 12 - sw * .44)} 0" fill="none" stroke="#fff" stroke-width="1.6" opacity=".5"/>`;
    const xs = [0, .33, .66, 1].map(t => sx + sw * t), ys = [top + 2, top + (b - top) * .38, top + (b - top) * .7];
    s += xs.map(px => `<path d="M${f(px)} ${f(top)} V${b - 3}" stroke="${THEME.outline}" stroke-width="4.4"/><path d="M${f(px)} ${f(top)} V${b - 3}" stroke="#D9A877" stroke-width="2.4"/>`).join('');
    s += ys.map(py => `<rect x="${f(sx - 3)}" y="${f(py)}" width="${f(sw + 6)}" height="4.5" rx="1.5" fill="#C98A4B" ${st(1.8)}/>`).join('');
    s += `<path d="M${f(xs[0])} ${f(ys[1])} L${f(xs[1])} ${f(ys[2])} M${f(xs[2])} ${f(ys[1])} L${f(xs[3])} ${f(ys[2])} M${f(xs[1])} ${f(ys[0])} L${f(xs[2])} ${f(ys[1])}" stroke="#B07A48" stroke-width="2"/>`;
    s += `<path d="M${f(xs[3] - 4)} ${f(ys[0])} v14" stroke="${THEME.outline}" stroke-width="1"/><path d="M${f(xs[3] - 9)} ${f(ys[0] + 14)} h10 l-1.5 8 h-7 z" fill="#8C82A3" ${st(1.4)}/>`;
    // игра 2.4: беседка — над лесами уже собраны рёбра шатровой крыши
    if (p.id === 'carousel') s += `<path d="M${f(sx + 2)} ${f(top + 16)} L${f(sx + sw / 2)} ${f(top + 4)} L${f(sx + sw - 2)} ${f(top + 16)} M${f(sx + sw / 2)} ${f(top + 4)} V${f(top + 17)}" fill="none" stroke="${THEME.outline}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>` +
      `<path d="M${f(sx + 2)} ${f(top + 16)} L${f(sx + sw / 2)} ${f(top + 4)} L${f(sx + sw - 2)} ${f(top + 16)} M${f(sx + sw / 2)} ${f(top + 4)} V${f(top + 17)}" fill="none" stroke="#3FA885" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${f(sx + sw / 2)}" cy="${f(top + 2)}" r="2.2" fill="#F5C04A" ${st(1.2)}/>`;
    return s + this.fence(p).replace(this.lot(p), '').replace(/<text[^>]*>[^<]*<\/text>/, `<text x="${x + w / 2}" y="${b - 18}" text-anchor="middle" font-size="9" font-weight="900" fill="${THEME.outline}">${Tr('Строим!')}</text>`); },
  col(p){ return { bridge:'#8FC9E8', fishpond:'#3FA885', rink:'#8C7FE0', greenhouse:'#7FCB8F', carousel:'#F08A4B' }[p.id] || '#F5C04A'; },
  /** Стадия 3: готовый объект. L — свет листа карты (окна, фонари, огоньки), ny — зимнее оформление. */
  done(p, L, ny){ const [x, y, w, h] = this.box(p), st = this.st.bind(this), O = THEME.outline, b = y + h, cx = x + w / 2, f = v => (+v).toFixed(1); const lights = L || { winR: [], glows: [], lamps: [], nyGlow: [] };
    if (p.id === 'bridge'){ // ручей от родника к заводи с камышом (весь внутри участка, на дорогу не заходит), горбатый мостик с перилами и двумя фонариками
      const px = x + w - 20, py = b - 9, sp = `M${x + 8} ${y + 10} C${x + 30} ${y + 20} ${x + 18} ${y + 34} ${cx - 4} ${y + 38} S${px - 8} ${py - 10} ${px} ${py}`;
      let s = `<ellipse cx="${px}" cy="${py}" rx="14" ry="8" fill="#8FC9E8" ${st(2.6)}/><path d="${sp}" fill="none" stroke="${O}" stroke-width="17" stroke-linecap="round"/><path d="${sp}" fill="none" stroke="#8FC9E8" stroke-width="13" stroke-linecap="round"/>` +
        `<ellipse cx="${px}" cy="${py}" rx="11.5" ry="5.6" fill="#8FC9E8"/><path d="M${px - 6} ${py} q5 -2.5 10 0" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7"/>` +
        `<path d="${sp}" fill="none" stroke="#B6E0F2" stroke-width="5" stroke-linecap="round" stroke-dasharray="6 9" opacity=".9"/>` +
        [[x + 6, y + 8], [x + 13, y + 4], [x + 3, y + 15]].map(([sx, sy], i) => `<ellipse cx="${sx}" cy="${sy}" rx="${5 - i}" ry="${3.5 - i * .5}" fill="#C9C2D6" ${st(1.6)}/>`).join('') +
        `<path d="M${px + 9} ${py - 3} q-2 -10 1 -14 M${px + 12} ${py - 2} q1 -9 4 -12 M${px + 6} ${py - 4} q-3 -7 -1 -11" stroke="#3FA885" stroke-width="2.4" fill="none" stroke-linecap="round"/><ellipse cx="${px + 10}" cy="${py - 16}" rx="1.6" ry="3.4" fill="#8A5A2E"/>`;
      const bx = cx - 6, by = y + 38, half = 24; // мостик поперёк ручья
      s += Art.contact(bx, by + 10, half + 6, 4, .8) + `<path d="M${bx - half} ${by + 8} Q${bx} ${by - 12} ${bx + half} ${by + 8} L${bx + half} ${by + 13} Q${bx} ${by - 6} ${bx - half} ${by + 13} Z" fill="#C98A4B" ${st()}/>` +
        `<path d="M${bx - half} ${by + 8} Q${bx} ${by - 12} ${bx + half} ${by + 8} L${bx + half} ${by + 13} Q${bx} ${by - 6} ${bx - half} ${by + 13} Z" fill="url(#aBoards)" opacity=".5"/>` + Art.top(`M${bx - half} ${by + 8} Q${bx} ${by - 12} ${bx + half} ${by + 8} L${bx + half} ${by + 10} Q${bx} ${by - 9} ${bx - half} ${by + 10} Z`, .7) +
        `<path d="M${bx - half + 2} ${by - 1} Q${bx} ${by - 22} ${bx + half - 2} ${by - 1}" fill="none" ${st(2.4)}/>` + [-.8, -.4, 0, .4, .8].map(t => { const px = bx + half * t, py = by + 2 - 10 * (1 - t * t); return `<path d="M${f(px)} ${f(py + 6)} V${f(py - 6)}" ${st(2)}/>`; }).join('');
      for (const sx of [bx - half - 3, bx + half + 3]){ s += `<path d="M${sx} ${by + 12} V${by - 6}" ${st(2.4)}/><rect x="${sx - 3.5}" y="${by - 13}" width="7" height="8" rx="2" fill="#FFE08A" ${st(1.6)}/>`; lights.glows.push([sx, by - 9, 20, .9]); }
      return s; }
    if (p.id === 'fishpond'){ // каменная чаша, вода с рыбками, струйка
      const ry = h * .27, rx = w * .44, wy = b - ry - 6;
      let s = Art.contact(cx + 3, b - 3, rx + 6, 6, .85) + `<ellipse cx="${cx}" cy="${wy + 4}" rx="${rx}" ry="${ry}" fill="#C9C2D6" ${st(3)}/>` + Art.side(cx - rx, wy + 4 - ry, rx * 2, ry * 2, ry, .6) +
        `<ellipse cx="${cx}" cy="${wy}" rx="${rx}" ry="${ry}" fill="#D9D3E4" ${st(3)}/><ellipse cx="${cx}" cy="${wy + 1}" rx="${rx - 6}" ry="${ry - 4}" fill="#8FC9E8" ${st(2)}/><ellipse cx="${cx}" cy="${wy + 3}" rx="${rx - 10}" ry="${ry - 7}" fill="#6FB4DC" opacity=".55"/>` +
        [[-18, 0, 1], [14, 3, -1], [2, 6, 1]].map(([dx, dy, d]) => `<path d="M${cx + dx} ${wy + dy} q${5 * d} -3.5 ${10 * d} 0 q${-5 * d} 3.5 ${-10 * d} 0 z M${cx + dx + 10 * d} ${wy + dy} l${3.5 * d} -3 v6 z" fill="#F08A4B" stroke="${O}" stroke-width="1.1"/>`).join('') +
        `<path d="M${cx - rx + 10} ${wy - 2} q8 -3 16 -1" stroke="#fff" stroke-width="1.8" fill="none" opacity=".7"/>` +
        `<rect x="${cx - 4}" y="${wy - 22}" width="8" height="22" rx="2" fill="#D9D3E4" ${st(2.2)}/><ellipse cx="${cx}" cy="${wy - 22}" rx="9" ry="3.4" fill="#D9D3E4" ${st(2)}/>` +
        `<g class="spray"><path d="M${cx} ${wy - 24} q-8 -12 -15 6 M${cx} ${wy - 24} q8 -12 15 6 M${cx} ${wy - 24} V${wy - 34}" stroke="#8FC9E8" stroke-width="3" fill="none" stroke-linecap="round"/></g>`;
      if (ny) s += `<path d="M${cx - rx + 2} ${wy - 2} q${rx} ${-ry * .9} ${rx * 2 - 4} 0" stroke="#FFFFFF" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      lights.glows.push([cx, wy, 26, .45]); return s; }
    if (p.id === 'rink'){ const winter = ny || (typeof Season !== 'undefined' && Season.id() === 'winter'), rx = w * .46, ry = h * .3, ry0 = b - ry - 4;
      if (winter){ // каток: лёд, снежный бортик, столбики с огоньками
        let s = Art.contact(cx, b - 2, rx + 4, 5, .7) + `<ellipse cx="${cx}" cy="${ry0}" rx="${rx}" ry="${ry}" fill="#FFFFFF" ${st(3)}/><ellipse cx="${cx}" cy="${ry0 + 1}" rx="${rx - 5}" ry="${ry - 4}" fill="#CFEAF7" ${st(1.6)}/>` +
          `<path d="M${cx - 22} ${ry0 - 2} q10 -4 20 2 M${cx + 2} ${ry0 + 4} q10 -3 18 1 M${cx - 10} ${ry0 + 7} q6 -2 12 0" stroke="#fff" stroke-width="1.6" fill="none"/><path d="M${cx - rx + 10} ${ry0 - 5} l8 -2" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>`;
        const posts = [[cx - rx + 3, ry0 - 4], [cx - rx * .35, ry0 - ry + 1], [cx + rx * .35, ry0 - ry + 1], [cx + rx - 3, ry0 - 4]];
        s += `<path d="M${posts.map(([px, py]) => `${f(px)} ${f(py - 14)}`).join(' L')}" fill="none" stroke="${O}" stroke-width="1.2"/>` + posts.map(([px, py]) => `<path d="M${f(px)} ${f(py)} V${f(py - 15)}" ${st(2.2)}/>`).join('') +
          posts.slice(0, -1).map(([px, py], i) => { const [qx, qy] = posts[i + 1]; return [.33, .66].map((t, j) => { const lx = px + (qx - px) * t, ly = py - 14 + (qy - py) * t + 2; lights.nyGlow.push([lx, ly, 7, i + j]); return `<circle cx="${f(lx)}" cy="${f(ly)}" r="2.2" fill="${['#E86A86', '#F5C04A', '#8FC9E8'][(i + j) % 3]}" stroke="${O}" stroke-width=".9"/>`; }).join(''); }).join('');
        return s; }
      // в другие сезоны — круглая площадка с клумбами и скамейкой
      let s = Art.contact(cx, b - 2, rx + 4, 5, .6) + `<ellipse cx="${cx}" cy="${ry0}" rx="${rx}" ry="${ry}" fill="#EFE3C8" ${st(2.6)}/><ellipse cx="${cx}" cy="${ry0}" rx="${rx}" ry="${ry}" fill="url(#aCobble)" opacity=".55"/>`;
      s += Art.bed(cx - rx + 6, ry0 - 7, 18, 12, 3) + Art.bed(cx + rx - 24, ry0 - 7, 18, 12, 4) + `<circle cx="${cx}" cy="${ry0}" r="7" fill="#3FA885" ${st(2)}/><circle cx="${cx - 2}" cy="${ry0 - 2}" r="2" fill="#E86A86"/><circle cx="${cx + 2.5}" cy="${ry0 + 1}" r="1.8" fill="#F5C04A"/>`;
      s += Art.contact(cx + 2, ry0 + ry - 2, 14, 3) + `<rect x="${cx - 12}" y="${ry0 + ry - 9}" width="24" height="4.5" rx="2" fill="#C98A4B" ${st(1.8)}/><rect x="${cx - 12}" y="${ry0 + ry - 15}" width="24" height="3.6" rx="1.5" fill="#B07A48" ${st(1.6)}/><path d="M${cx - 9} ${ry0 + ry - 4.5} v4 M${cx + 9} ${ry0 + ry - 4.5} v4" ${st(2)}/>`;
      return s; }
    if (p.id === 'greenhouse'){ // стеклянный домик: каменный цоколь, стеклянные стены и арочная крыша, растения внутри
      const gw = w - 6, gx = x + 3, wh = 22, wy = b - 6 - wh, rt = wy - 14;
      let s = `<g class="cast"><rect x="${gx + 4}" y="${rt + 4}" width="${gw}" height="${b - rt - 6}" rx="4" fill="#2B1F35"/></g>` + Art.contact(cx + 3, b - 2, gw * .6, 5, .9);
      s += `<rect x="${gx}" y="${b - 9}" width="${gw}" height="8" fill="#B9AC98" ${st(2.2)}/><path d="M${gx + 10} ${b - 9} v8 M${gx + 24} ${b - 9} v8 M${gx + 38} ${b - 9} v8" stroke="#8E826F" stroke-width="1"/>`;
      s += `<rect x="${gx + 1}" y="${wy}" width="${gw - 2}" height="${wh}" fill="#CFEAF7" opacity=".9" ${st(2.4)}/><path d="M${gx + 1} ${wy} Q${cx} ${rt - 12} ${gx + gw - 1} ${wy} Z" fill="#DDF1FA" opacity=".9" ${st(2.4)}/>`;
      const plants = [[gx + 9, b - 10, 7, '#3FA885'], [gx + 24, b - 11, 9, '#5DBB8A'], [gx + 40, b - 10, 7, '#2E8A6C']], buds = [[gx + 22, b - 22, 2, '#E86A86'], [gx + 41, b - 19, 1.8, '#F5C04A']];
      s += plants.map(([px, py, r, c]) => `<circle cx="${px}" cy="${py - r}" r="${r}" fill="${c}" opacity=".85"/>`).join('') + buds.map(([px, py, r, c]) => `<circle cx="${px}" cy="${py}" r="${r}" fill="${c}"/>`).join('');
      s += `<path d="M${gx + gw / 3} ${wy} V${b - 9} M${gx + gw * 2 / 3} ${wy} V${b - 9} M${gx + 1} ${wy + wh / 2} H${gx + gw - 1} M${cx} ${wy} V${rt - 7} M${gx + gw / 4} ${wy - 6} L${gx + gw / 3} ${wy} M${gx + gw * 3 / 4} ${wy - 6} L${gx + gw * 2 / 3} ${wy}" stroke="#FFFFFF" stroke-width="2.4"/>` +
        `<path d="M${gx + gw / 3} ${wy} V${b - 9} M${gx + gw * 2 / 3} ${wy} V${b - 9} M${cx} ${wy} V${rt - 7}" stroke="${O}" stroke-width=".8" opacity=".5"/>` +
        `<path d="M${gx + 6} ${wy + 4} l6 10 M${gx + gw - 14} ${wy + 3} l5 9" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".75"/><circle cx="${cx}" cy="${rt - 9}" r="2.4" fill="#F5C04A" ${st(1.2)}/>`;
      if (ny) s += `<path d="M${gx + 6} ${wy - 6} Q${cx} ${rt - 16} ${gx + gw - 6} ${wy - 6} Q${cx} ${rt - 8} ${gx + 6} ${wy - 6} Z" fill="#FFFFFF" ${st(1.4)}/>`;
      // игра 1.7: ночью — мягкий тёплый свет поверх стекла (полупрозрачный), растения подсвечены изнутри и остаются видны
      lights.winR.push(['g', gx + 2, wy + 1, gw - 4, wh - 2, { dome: `M${gx + 2} ${wy} Q${cx} ${rt - 10} ${gx + gw - 2} ${wy} Z`, frame: `M${gx + gw / 3} ${wy} V${b - 9} M${gx + gw * 2 / 3} ${wy} V${b - 9} M${gx + 1} ${wy + wh / 2} H${gx + gw - 1} M${cx} ${wy} V${rt - 7}`, plants: plants.map(([px, py, r, c]) => [px, py - r, r, c]).concat(buds) }]); return s; }
    if (p.id === 'carousel'){ // игра 2.4: беседка с фонариками — каменный помост, резные столбики, перила, скамейка с котом, шатровая крыша, гирлянда бумажных фонариков
      const rx = w * .45, py = b - 9, eave = y + 22, top = y + 3, wood = '#FFF8E6', roofC = '#3FA885';
      let s = `<g class="cast"><ellipse cx="${cx + 5}" cy="${b - 4}" rx="${rx}" ry="7" fill="#2B1F35"/></g>` + Art.contact(cx + 2, b - 3, rx + 4, 5, .9);
      s += `<ellipse cx="${cx}" cy="${py + 3}" rx="${rx}" ry="6.5" fill="#B9AC98" ${st(2.4)}/><ellipse cx="${cx}" cy="${py}" rx="${rx}" ry="6.5" fill="#E8DDCB" ${st(2.4)}/><ellipse cx="${cx}" cy="${py}" rx="${rx}" ry="6.5" fill="url(#aCobble)" opacity=".5"/>`;
      // дальние столбики и скамейка с котом внутри
      s += [-.36, .36].map(t => `<rect x="${f(cx + rx * t - 1.8)}" y="${eave}" width="3.6" height="${f(py - 3 - eave)}" fill="${Art.dark(wood, .12)}" ${st(1.6)}/>`).join('') +
        `<rect x="${cx - 12}" y="${py - 10}" width="24" height="3.6" rx="1.4" fill="#C98A4B" ${st(1.5)}/><path d="M${cx - 9} ${py - 6.4} v4 M${cx + 9} ${py - 6.4} v4" ${st(1.6)}/>` +
        `<ellipse cx="${cx + 2}" cy="${py - 13}" rx="4.6" ry="3.4" fill="#F08A4B" ${st(1.2)}/><circle cx="${cx - 2.6}" cy="${py - 15.5}" r="2.8" fill="#F08A4B" ${st(1.2)}/><path d="M${cx - 5} ${py - 17.6} l.6 -3 l1.8 1.6 l1.5 -1.9 l.6 3 z" fill="#F08A4B" ${st(1)}/><path d="M${cx + 6.4} ${py - 12} q3 0 2.4 -3.4" stroke="${O}" stroke-width="1.2" fill="none"/>`;
      // ближние столбики и перила с балясинами
      const posts = [-.92, .92].map(t => cx + rx * t);
      s += posts.map(px => `<rect x="${f(px - 2.4)}" y="${eave - 1}" width="4.8" height="${f(py + 3 - eave)}" rx="1" fill="${wood}" ${st(1.8)}/><rect x="${f(px - 3.6)}" y="${f(py - 1)}" width="7.2" height="3" rx="1" fill="#D9CBB4" ${st(1.4)}/>`).join('') +
        `<path d="M${f(posts[0] + 2.4)} ${py - 9} H${f(posts[1] - 2.4)}" stroke="${O}" stroke-width="4.4" stroke-linecap="round"/><path d="M${f(posts[0] + 2.4)} ${py - 9} H${f(posts[1] - 2.4)}" stroke="${wood}" stroke-width="2.4" stroke-linecap="round"/>` +
        `<path d="${Array.from({ length: 9 }, (_, i) => `M${f(posts[0] + 6 + (posts[1] - posts[0] - 12) * i / 8)} ${py - 7.5} V${py + 1}`).join(' ')}" stroke="${O}" stroke-width="1.4"/>`;
      // шатровая крыша с загнутыми краями, рёбра, блик, шарик-навершие
      const roof = `M${f(cx - rx - 5)} ${eave + 2} Q${f(cx - rx * .55)} ${eave - 2} ${f(cx - rx * .3)} ${y + 10} L${cx} ${top} L${f(cx + rx * .3)} ${y + 10} Q${f(cx + rx * .55)} ${eave - 2} ${f(cx + rx + 5)} ${eave + 2} Q${cx} ${eave + 6} ${f(cx - rx - 5)} ${eave + 2} Z`;
      s += `<path d="${roof}" fill="${roofC}" ${st(2.4)}/><path d="${roof}" fill="url(#aShingle)" opacity=".6" pointer-events="none"/><path d="M${cx} ${top} L${f(cx - rx * .5)} ${eave + 3} M${cx} ${top} L${f(cx + rx * .5)} ${eave + 3} M${cx} ${top} V${eave + 5}" stroke="${Art.dark(roofC, .3)}" stroke-width="1.6"/>` +
        Art.top(`M${cx} ${top} L${f(cx - rx * .3)} ${y + 10} Q${f(cx - rx * .55)} ${eave - 2} ${f(cx - rx - 5)} ${eave + 2} L${cx} ${eave + 4} Z`, .45) + `<path d="${roof}" fill="none" ${st(2.4)}/>` +
        `<path d="M${cx} ${top} V${top - 4}" ${st(1.6)}/><circle cx="${cx}" cy="${top - 5.5}" r="2.6" fill="#F5C04A" ${st(1.3)}/>`;
      if (ny) s += `<path d="M${f(cx - rx * .3)} ${y + 10} L${cx} ${top} L${f(cx + rx * .3)} ${y + 10} Q${cx} ${y + 13} ${f(cx - rx * .3)} ${y + 10} Z" fill="#FFFFFF" ${st(1.2)}/>`;
      // гирлянда бумажных фонариков под краем крыши; ночью они светятся (свет — в слое фазы)
      const gy = eave + 5, mid = gy + 6; s += `<path d="M${f(cx - rx - 3)} ${gy} Q${cx} ${mid + 4} ${f(cx + rx + 3)} ${gy}" fill="none" stroke="${O}" stroke-width="1.1"/>`;
      s += [-.78, -.4, 0, .4, .78].map((t, i) => { const lx = cx + (rx + 3) * t, ly = gy + (mid + 4 - gy) * (1 - t * t) * .9 + 3.4, c = ['#E2453C', '#F5C04A', '#E86A86', '#F08A4B', '#E2453C'][i];
        lights.glows.push([lx, ly, 11, .95]);
        return `<path d="M${f(lx)} ${f(ly - 4.6)} v-1.4" stroke="${O}" stroke-width="1"/><ellipse cx="${f(lx)}" cy="${f(ly)}" rx="3.2" ry="3.8" fill="${c}" ${st(1.1)}/><path d="M${f(lx - 3.2)} ${f(ly)} h6.4 M${f(lx)} ${f(ly - 3.8)} v7.6" stroke="${Art.dark(c, .25)}" stroke-width=".7"/>` +
          `<rect x="${f(lx - 1.6)}" y="${f(ly - 4.8)}" width="3.2" height="1.4" rx=".5" fill="#2B1F35"/><rect x="${f(lx - 1.6)}" y="${f(ly + 3.4)}" width="3.2" height="1.4" rx=".5" fill="#2B1F35"/>`; }).join('');
      return s; }
    return ''; },
  /** Один проект по его стадии. */
  one(p, L, ny){ const s = Projects.stage(p.id); if (!s) return '';
    return `<g class="proj" data-p="${p.id}">${s === 1 ? this.fence(p) : s === 2 ? this.scaffold(p) : this.done(p, L, ny)}<rect x="${this.box(p)[0]}" y="${this.box(p)[1] - 10}" width="${p.w}" height="${p.h + 10}" fill="#000" opacity="0"/></g>`; },
  /** Для листа карты востока: все проекты, чей участок попадает в лист. Свет окон и фонарей — в L листа. */
  sheet(box, ny, L){ if (typeof Projects === 'undefined' || !S) return ''; const [X, Y, W, H] = box;
    return PROJECTS.filter(p => p.at[0] >= X && p.at[0] < X + W && p.at[1] >= Y && p.at[1] < Y + H).map(p => this.one(p, L, ny)).join(''); },
  /** Картинка готового проекта для окна (своё окошко координат). */
  preview(p, stage = 3){ const [x, y, w, h] = this.box(p), L = { winR: [], glows: [], lamps: [], nyGlow: [] };
    const inner = stage === 1 ? this.fence(p) : stage === 2 ? this.scaffold(p) : this.done(p, L, Holiday.look());
    return `<svg viewBox="${x - 10} ${y - 18} ${w + 20} ${h + 24}" xmlns="http://www.w3.org/2000/svg"><rect x="${x - 10}" y="${y - 18}" width="${w + 20}" height="${h + 24}" rx="10" style="fill:var(--t-grass, #BFE3A8)"/>${inner}</svg>`; },
};
Object.assign(UI, {
  /** Окно проекта: картинка, описание, прогресс, взносы +50 / +200 / «Сколько есть». */
  openProject(id){ const p = Projects.get(id); if (!p) return; let sh; this.closeSheets && this.closeSheets();
    const B = Projects.B(), pic = el('div', { class: 'projpic' }), bar = el('div', { class: 'gbar' }, el('i')), info = el('div', { class: 'muted' }), btns = el('div', { class: 'row projbtns' });
    const draw = () => { const g = Projects.got(id), pr = Projects.price(id), stg = Projects.stage(id); pic.innerHTML = ProjArt.preview(p, Math.max(1, stg));
      bar.firstChild.style.width = Math.min(100, g / pr * 100) + '%';
      info.textContent = !Projects.open(id) ? Tr(`Откроется на {a}-м уровне династии.`, { a: Projects.lv(id) }) : stg === 3 ? Tr(`Готово! {who}: «{thanks}»`, { who: p.who, thanks: p.thanks })
        : Tr(`Собрано {g} из {a}. Тебе осталось внести {b} — жители добавляют от себя по {c}% к каждому взносу.`, { g, a: nw(pr, 'монеты', 'монет', 'монет'), b: Projects.left(id), c: Math.round(B.residents * 100) });
      btns.replaceChildren(); if (stg && stg < 3){ const give = n => () => { const r = Projects.give(id, n); if (r.error){ Sound.play('soft'); return this.toast(r.error); }
          this.updateCoins && this.updateCoins(); Sound.play(r.done ? 'fanfare' : 'coin');
          if (r.done){ FX.burst(innerWidth / 2, innerHeight / 3, 26); this.toast(Tr(`{name} готов! {who} говорит спасибо. Открытка — в альбоме.`, { name: p.name, who: p.who })); }
          else this.toast(Tr(`+{n} 🪙 в проект{a}.{b}`, { n: r.n, a: r.add ? Tr(`, жители добавили {add}`, { add: r.add }) : '', b: r.grew ? Tr(' На стройке поставили леса!') : '' }));
          draw(); this.current === 'town' && this.renderTown && this.renderTown(); }; // карта сама увидит новую стадию (Projects.sig в подписи кэша)
        for (const n of B.steps) btns.append(el('button', { class: 'btn small', text: `+${n} 🪙`, onclick: give(n) }));
        btns.append(el('button', { class: 'btn small alt', text: Tr('Сколько есть'), onclick: give('all') })); } };
    draw();
    sh = this.sheet(el('div', { class: 'title', text: `${p.icon} ${p.name}` }), el('div', { class: 'sub', text: p.desc }), pic, bar, info, btns,
      el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Закрыть'), onclick: () => sh.close() })));
    return sh; },
  /** Карточка на доске: открытый проект или следующий (когда откроется). */
  projectCard(it, ctx){ if (it.next){ const p = it.next; return el('div', { class: 'order projcard' }, el('div', { class: 'who', text: `${p.icon} ${p.name}` }), el('div', { class: 'muted', text: Tr(`Откроется на {a}-м уровне династии. {desc}`, { a: Projects.lv(p.id), desc: p.desc }) })); }
    const p = it.p, g = Projects.got(p.id), pr = Projects.price(p.id), bar = el('div', { class: 'gbar' }, el('i', { style: `width:${Math.min(100, g / pr * 100)}%` }));
    return el('div', { class: 'order projcard' }, el('div', { class: 'who', text: `${p.icon} ${p.name} · ${p.who}` }), el('div', { class: 'txt', text: p.desc }), bar,
      el('div', { class: 'row', style: 'justify-content:flex-start' }, el('button', { class: 'btn small', text: Tr('Открыть стройку'), onclick: () => { ctx && ctx.close(); this.openProject(p.id); } }),
        el('span', { class: 'muted', text: `  ${g} / ${pr} 🪙` }))); },
  /** Окно отделки комнаты: три уровня, что меняется и сколько стоит. Фон комнаты перерисуется один раз. */
  openFinish(r){ const R = ROOMS[r]; if (!R) return; let sh; const L = Finish.lv(r);
    const rows = [1, 2, 3].map(k => el('div', { class: 'lvrow' + (k <= L ? ' done' : k === L + 1 ? '' : ' locked') },
      el('span', { text: `${'★'.repeat(k)}${'☆'.repeat(3 - k)} ${FINISH_NAMES[k]} — ${FINISH_DESC[k]}` }),
      k <= L ? el('span', { class: 'muted', text: '✓' }) : k === L + 1 ? el('button', { class: 'btn small', text: `${BALANCE.spend.long.finish[k - 1]} 🪙`, onclick: () => { const res = Finish.buy(r);
        if (res.error){ Sound.play('soft'); return this.toast(res.error); } Sound.play('fanfare'); this.updateCoins && this.updateCoins(); this.toast(Tr(`{name}: «{a}»! Комната стала уютнее.`, { name: R.name, a: FINISH_NAMES[res.lv] }));
        sh.close(); this.current === 'home' && this.renderHome && this.renderHome(); } }) : el('span', { class: 'muted', text: '🔒' })));
    sh = this.sheet(el('div', { class: 'title', text: Tr(`🎨 Отделка: {name}`, { name: R.name }) }), el('div', { class: 'sub', text: Tr('Только красота: меняются стены, пол, окно и свет. Места для котов и декора остаются свободными.') }),
      el('div', { class: 'box' }, ...rows), el('div', { class: 'row' }, el('button', { class: 'btn alt', text: Tr('Закрыть'), onclick: () => sh.close() })));
    return sh; },
});
