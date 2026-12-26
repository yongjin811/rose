// 小舖美術：全部用 SVG 畫，衣服和娃娃用同一套座標（200×250），所以一定合身。
(function () {
  const S = window.S;
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const dk = (h, t = 0.32) => mix(h, '#5a3a3c', t), lt = (h, t = 0.5) => mix(h, '#ffffff', t);
  S.dk = dk; S.lt = lt;
  const P = (d, f, s, w = 2, x = '') => `<path d="${d}" fill="${f || 'none'}"${s ? ` stroke="${s}" stroke-width="${+(w * 0.8).toFixed(2)}"` : ''} stroke-linejoin="round" stroke-linecap="round" ${x}/>`;
  const E = (cx, cy, rx, ry, f, s, w = 2, x = '') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${+(w * 0.8).toFixed(2)}"` : ''} ${x}/>`;
  const R = (x, y, w, h, r, f, s, sw = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${+(sw * 0.8).toFixed(2)}"` : ''}/>`;
  const G = (t, s) => `<g transform="${t}">${s}</g>`;
  const mir = (s) => s + G('matrix(-1 0 0 1 200 0)', s);
  const heart = (x, y, r, f, s, w) => P(`M${x} ${y + r * 0.9}C${x - r * 1.7} ${y - r * 0.2} ${x - r * 0.8} ${y - r * 1.2} ${x} ${y - r * 0.35}C${x + r * 0.8} ${y - r * 1.2} ${x + r * 1.7} ${y - r * 0.2} ${x} ${y + r * 0.9}Z`, f, s, w);
  const flower = (x, y, r, f, c = '#ffe39a', n = 5) => { let o = ''; for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 - 1.57; o += E((x + Math.cos(a) * r * 0.62).toFixed(1), (y + Math.sin(a) * r * 0.62).toFixed(1), r * 0.5, r * 0.5, f); } return o + E(x, y, r * 0.32, r * 0.32, c); };
  const star = (x, y, r, f, s, w) => { let d = ''; for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 - 1.57, q = i % 2 ? r * 0.5 : r; d += (i ? 'L' : 'M') + (x + Math.cos(a) * q).toFixed(1) + ' ' + (y + Math.sin(a) * q).toFixed(1); } return P(d + 'Z', f, s, w); };
  const bow = (x, y, r, f, s) => P(`M${x} ${y}Q${x - r * 1.5} ${y - r * 1.1} ${x - r * 1.5} ${y}Q${x - r * 1.5} ${y + r * 1.1} ${x} ${y}Q${x + r * 1.5} ${y - r * 1.1} ${x + r * 1.5} ${y}Q${x + r * 1.5} ${y + r * 1.1} ${x} ${y}Z`, f, s, r * 0.16) + E(x, y, r * 0.34, r * 0.4, f, s, r * 0.16);
  S.ic = { heart, flower, star, bow };

  // ── 布料花色 ──
  const made = {};
  S.fabTile = function (f, c) {
      const hex = S.color(c).hex, light = c === 'cream' || c === 'white' || c === 'lemon', a = light ? mix(hex, '#b9697a', 0.5) : lt(hex, 0.62), b = light ? mix(hex, '#b9697a', 0.2) : lt(hex, 0.32);
      const t = {
        dot: [14, E(4, 4, 2.3, 2.3, a) + E(11, 11, 2.3, 2.3, a)], stripe: [10, R(0, 0, 4, 10, 0, a)],
        gingham: [14, R(0, 0, 7, 14, 0, b) + R(0, 0, 14, 7, 0, b) + R(0, 0, 7, 7, 0, a)],
        flower: [24, flower(6, 7, 5, a) + flower(18, 18, 4, a) + E(18, 5, 1.2, 1.2, a) + E(6, 19, 1.2, 1.2, a)],
        heart: [18, heart(5, 5, 3, a) + heart(14, 14, 3, a)],
        berry: [24, P('M3 5Q7 2 11 5Q11 11 7 13Q3 11 3 5Z', light ? '#b9697a' : a) + P('M4 4L7 6L10 4', 0, '#7fbf8f', 1.6) + P('M15 17Q19 14 23 17Q23 22 19 24Q15 22 15 17Z', light ? '#b9697a' : a)],
        bow: [24, bow(7, 7, 4, a) + bow(19, 19, 4, a)],
        cloud: [28, E(8, 9, 5, 3.4, a) + E(12, 8, 4, 4, a) + E(16, 10, 4, 2.8, a) + E(22, 22, 4, 2.6, a) + E(25, 21, 3, 3, a)],
        sakura: [26, flower(7, 8, 6, a, '#fff') + flower(20, 20, 5, a, '#fff')],
        lace: [16, E(8, 8, 5, 5, 'none', a, 1.6) + E(8, 8, 1.6, 1.6, a) + E(0, 0, 2.4, 2.4, a) + E(16, 0, 2.4, 2.4, a) + E(0, 16, 2.4, 2.4, a) + E(16, 16, 2.4, 2.4, a)],
        star: [22, star(6, 6, 4, a) + star(17, 16, 3, a)],
      }[f];
      return [t[0], R(0, 0, t[0], t[0], 0, hex) + t[1]];
  };
  S.fab = function (f, c) {
    const id = `f-${f}-${c}`;
    if (f === 'plain') return S.color(c).hex;
    if (!made[id]) {
      const t = S.fabTile(f, c);
      document.getElementById('fabs').insertAdjacentHTML('beforeend', `<pattern id="${id}" width="${t[0]}" height="${t[0]}" patternUnits="userSpaceOnUse">${t[1]}</pattern>`);
      made[id] = 1;
    }
    return `url(#${id})`;
  };

  // ── 衣服：每件回傳 {b 身後, f 身前}。q＝{f 布料填色, k 邊線, l 淺色, c 原色}
  const TORSO = 'M70 137Q100 128 130 137Q144 164 144 197Q100 208 56 197Q56 164 70 137Z';
  const sleeve = (q, x, y, w = 27) => mir(P(`M71 149L${x} ${y}`, 0, q.k, w + 4) + P(`M71 149L${x} ${y}`, 0, q.f, w));
  const skirt = (q, d, folds) => P(d, q.f, q.k, 2.4) + (folds || []).map((f) => P(f, 0, q.k, 1.6, 'opacity=".45"')).join('');
  const hem = (y, x0, x1, n, col, k) => { let o = ''; for (let i = 0; i < n; i++) o += E(x0 + (x1 - x0) * (i + 0.5) / n, y + Math.sin(((i + 0.5) / n) * 3.14) * 9, (x1 - x0) / n / 1.8, 5.5, col, k, 1.4); return o; };
  const PLEAT = 'M62 184Q100 194 138 184L151 218Q100 232 49 218Z', PF = ['M76 190L70 222', 'M88 192L85 225', 'M100 193V226', 'M112 192L115 225', 'M124 190L130 222'];
  const collar = (c, k) => P('M100 146Q84 150 74 140Q84 132 100 136Q116 132 126 140Q116 150 100 146Z', c, k, 1.8);
  const C = {
    beret: (q) => P('M44 52Q44 14 104 12Q160 12 158 44Q140 58 100 54Q66 52 44 60Z', q.f, q.k, 2.6) + P('M104 12Q104 4 110 4', 0, q.k, 4),
    bowband: (q) => P('M42 66Q100 6 158 66', 0, q.k, 8) + P('M42 66Q100 6 158 66', 0, q.f, 5) + bow(100, 30, 19, q.f, q.k),
    straw: (q) => E(100, 50, 76, 15, '#f4dca6', '#c99c5d') + P('M58 48Q58 6 100 6Q142 6 142 48Q100 60 58 48Z', '#f4dca6', '#c99c5d') + P('M58 40Q100 53 142 40V48Q100 61 58 48Z', q.f, q.k, 1.8) + bow(140, 46, 8, q.f, q.k),
    wreath: (q) => P('M42 62Q100 14 158 62', 0, '#8fbf95', 6) + [[46, 58], [64, 44], [83, 35], [104, 33], [124, 38], [142, 48], [156, 60]].map((p, i) => flower(p[0], p[1], i % 2 ? 9 : 12, i % 2 ? '#fff6f0' : q.c, '#ffd66e')).join(''),
    beanie: (q) => P('M44 62Q42 10 100 10Q158 10 156 62Z', q.f, q.k, 2.6) + R(40, 52, 120, 17, 8, q.l, q.k) + E(100, 8, 13, 13, q.l, q.k),
    crown: (q) => P('M72 42L68 14L86 27L100 8L114 27L132 14L128 42Q100 50 72 42Z', '#ffe08a', '#cf9b3c', 2.6) + E(100, 34, 5, 5, q.c, q.k, 1.5) + E(82, 35, 3.4, 3.4, q.c) + E(118, 35, 3.4, 3.4, q.c),
    round: (q) => mir(E(78, 97, 17, 17, '#ffffff44', q.k, 3.4)) + P('M95 95Q100 91 105 95', 0, q.k, 3.4),
    heartg: (q) => mir(heart(78, 98, 17, q.c, q.k, 3)) + P('M95 92Q100 89 105 92', 0, q.k, 3.4),
    scarf: (q) => P('M112 146L124 188L106 192L98 148Z', q.f, q.k, 2.2) + P('M62 138Q100 126 138 138Q142 152 130 154Q100 164 70 154Q58 152 62 138Z', q.f, q.k, 2.4),
    pearl: () => [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => { const t = i / 8; return E(72 + 56 * t, 142 + Math.sin(t * 3.14) * 16, 4.6, 4.6, '#fffaf4', '#d9bfae', 1.4); }).join(''),
    tie: (q) => bow(100, 150, 13, q.f, q.k),
    tee: (q) => sleeve(q, 60, 168) + P(TORSO, q.f, q.k, 2.4) + P('M84 137Q100 150 116 137', 0, q.l, 4),
    blouse: (q) => mir(E(62, 158, 18, 17, q.f, q.k, 2.4) + P('M50 169Q58 175 68 172', 0, q.l, 5)) + P(TORSO, q.f, q.k, 2.4) + collar(q.l, q.k) + E(100, 160, 2.6, 2.6, q.k) + E(100, 174, 2.6, 2.6, q.k),
    knit: (q) => sleeve(q, 49, 184, 28) + mir(P('M53 178L46 190', 0, q.l, 27, 'stroke-linecap="butt"')) + P(TORSO, q.f, q.k, 2.4) + P('M56 190Q100 202 144 190V199Q100 210 56 199Z', q.l, q.k, 1.8) + P('M80 138Q100 150 120 138', 0, q.l, 7),
    hoodie: (q) => sleeve(q, 49, 184, 28) + P(TORSO, q.f, q.k, 2.4) + P('M66 140Q100 166 134 140Q136 152 100 162Q64 152 66 140Z', q.l, q.k, 1.8) + P('M90 156V174M110 156V174', 0, '#fff', 3) + P('M78 190L84 176H116L122 190Q100 196 78 190Z', q.l, q.k, 1.8),
    vest: (q) => P('M76 137L100 158L124 137Q142 166 143 198Q100 208 57 198Q58 166 76 137Z', q.f, q.k, 2.4) + P('M76 137L100 158L124 137', 0, q.l, 4) + E(100, 172, 2.8, 2.8, q.k) + E(100, 186, 2.8, 2.8, q.k),
    frill: (q) => sleeve(q, 58, 170) + P(TORSO, q.f, q.k, 2.4) + hem(146, 64, 136, 7, q.l, q.k) + hem(164, 72, 128, 5, q.l, q.k),
    pleat: (q) => skirt(q, PLEAT, PF) + P('M62 184Q100 194 138 184V190Q100 201 61 190Z', q.l, q.k, 1.4),
    tutu: (q) => hem(214, 38, 162, 9, q.l, q.k) + skirt(q, 'M62 183Q100 193 138 183Q164 200 164 216Q100 236 36 216Q36 200 62 183Z', ['M74 190L56 220', 'M92 192L86 227', 'M108 192L114 227', 'M126 190L144 220']),
    shorts: (q) => P('M59 184Q100 194 141 184L146 214Q124 222 103 215L100 204L97 215Q76 222 54 214Z', q.f, q.k, 2.4) + P('M59 184Q100 194 141 184V191Q100 201 58 191Z', q.l, q.k, 1.4),
    pants: (q) => P('M59 184Q100 194 141 184L146 229Q124 237 104 230L100 206L96 230Q76 237 54 229Z', q.f, q.k, 2.4) + mir(P('M54 224Q74 231 96 225V231Q76 238 54 230Z', q.l, q.k, 1.4)) + P('M59 184Q100 194 141 184V191Q100 201 58 191Z', q.l, q.k, 1.4),
    cake: (q) => P('M50 208Q100 218 150 208L156 222Q100 237 44 222Z', q.l, q.k, 2) + P('M56 195Q100 206 144 195L151 211Q100 224 49 211Z', q.f, q.k, 2) + P('M62 183Q100 193 138 183L145 198Q100 210 55 198Z', q.l, q.k, 2),
    aline: (q) => sleeve(q, 60, 168) + P('M70 137Q100 128 130 137Q140 170 156 220Q100 236 44 220Q60 170 70 137Z', q.f, q.k, 2.4) + collar('#fffaf6', q.k) + bow(100, 153, 7, q.l, q.k),
    pinafore: (q) => sleeve({ f: '#fffaf6', k: '#d9bfc6' }, 60, 168) + P(TORSO, '#fffaf6', '#d9bfc6', 2) + mir(P('M80 137L84 172', 0, q.k, 11) + P('M80 137L84 172', 0, q.f, 8)) + R(76, 160, 48, 24, 5, q.f, q.k) + skirt(q, 'M60 178Q100 188 140 178L155 220Q100 236 45 220Z', PF) + E(84, 164, 3, 3, '#ffe08a') + E(116, 164, 3, 3, '#ffe08a'),
    princess: (q) => mir(E(60, 156, 20, 18, q.l, q.k, 2.4)) + P('M64 170Q100 180 136 170Q172 200 172 222Q100 246 28 222Q28 200 64 170Z', q.f, q.k, 2.4) + hem(216, 32, 168, 10, q.l, q.k) + P('M71 137Q100 150 129 137L137 172Q100 184 63 172Z', q.f, q.k, 2.4) + bow(100, 176, 12, q.l, q.k) + heart(100, 156, 4, q.l),
    apron: (q) => mir(E(62, 158, 18, 17, q.f, q.k, 2.4)) + P('M70 137Q100 128 130 137Q140 170 156 220Q100 236 44 220Q60 170 70 137Z', q.f, q.k, 2.4) + P('M80 142H120L122 176Q142 180 142 214Q100 226 58 214Q58 180 78 176Z', '#fffaf6', '#d9bfc6', 2) + hem(210, 60, 140, 7, '#fffaf6', '#d9bfc6') + heart(100, 192, 6, q.c),
    romper: (q) => sleeve(q, 60, 168) + P('M70 137Q100 128 130 137Q146 170 147 216Q124 224 103 217L100 206L97 217Q76 224 53 216Q54 170 70 137Z', q.f, q.k, 2.4) + P('M58 180Q100 190 142 180', 0, q.l, 6) + collar(q.l, q.k),
    cardigan: (q) => sleeve(q, 49, 184, 29) + mir(P('M70 136Q82 132 88 136Q82 166 86 204Q68 204 54 198Q54 164 70 136Z', q.f, q.k, 2.4) + P('M88 137Q82 166 86 203', 0, q.l, 5)) + E(88, 180, 3, 3, '#fff', q.k, 1.2) + E(88, 192, 3, 3, '#fff', q.k, 1.2),
    cape: (q) => mir(P('M96 138Q76 130 64 140Q40 168 40 200Q66 212 88 204Q90 168 96 138Z', q.f, q.k, 2.4) + P('M40 196Q66 208 88 200', 0, q.l, 5)) + bow(100, 146, 10, q.l, q.k),
    coat: (q) => sleeve(q, 49, 184, 30) + mir(P('M70 136Q84 130 97 140V216Q70 220 48 212Q50 164 70 136Z', q.f, q.k, 2.4)) + P('M66 138Q84 128 98 148Q82 160 66 138ZM134 138Q116 128 102 148Q118 160 134 138Z', q.l, q.k, 2) + [166, 182, 198].map((y) => P(`M88 ${y}H112`, 0, '#f3dcb8', 5)).join(''),
    mary: (q) => mir(E(78, 235, 21, 12, q.f, q.k, 2.4) + P('M62 228Q78 220 94 228', 0, q.k, 4) + E(82, 228, 2.4, 2.4, '#ffe08a')),
    boots: (q) => mir(P('M62 212H94V232Q98 247 78 247Q56 247 60 232Z', q.f, q.k, 2.4) + R(60, 209, 36, 8, 4, q.l, q.k, 1.6)),
    socks: (q) => mir(P('M62 214H94V230Q98 245 78 245Q58 245 61 230Z', q.f, q.k, 2) + hem(209, 61, 95, 4, '#fff', q.k)),
    tote: (q) => P('M36 200Q36 178 46 178Q56 178 56 200', 0, q.k, 4) + P('M28 198H64L68 228Q46 234 24 228Z', q.f, q.k, 2.4) + bow(46, 206, 6, q.l, q.k),
    basket: (q) => P('M30 204Q30 176 46 176Q62 176 62 204', 0, '#b88552', 5) + flower(38, 199, 8, '#ffc6d9') + flower(54, 199, 8, '#fff6e8') + P('M24 202H68L62 228Q46 234 30 228Z', '#e6bd84', '#b88552', 2.4) + P('M26 210H66M28 219H64', 0, q.c, 4),
    hbag: (q) => P('M30 206Q34 172 46 172Q58 172 62 206', 0, q.k, 3) + heart(46, 210, 19, q.f, q.k, 2.4),
  };
  const paint = (w) => { const h = S.color(w[2]).hex; return { f: S.fab(w[1], w[2]), k: dk(h, 0.42), l: lt(h, 0.55), c: h }; };
  const wearSvg = (w) => (w && C[w[0]] ? C[w[0]](paint(w)) : '');

  // ── 娃娃 ──
  const SP = {
    lamb: { fur: '#fff3e4', k: '#d9b3a4', in: '#ffd0d6', paw: '#f7bcc6' }, squirrel: { fur: '#f7b98f', k: '#b97350', in: '#ffdcc4', paw: '#f7b98f' }, panda: { fur: '#c97c6b', k: '#8a4a45', in: '#fff1e6', paw: '#8a5550' },
    cat: { fur: '#fff', k: '#cbb3bd', in: '#ffc9d4', paw: '#fff' }, bear: { fur: '#d8ab84', k: '#96684a', in: '#f6d9bd', paw: '#d8ab84' }, bunny: { fur: '#f7eee9', k: '#c9aaa4', in: '#ffc9d4', paw: '#f7eee9' }, pup: { fur: '#e9d3bd', k: '#a67f63', in: '#b88a6a', paw: '#e9d3bd' }, mouse: { fur: '#d7d0dc', k: '#94879f', in: '#ffc9d4', paw: '#d7d0dc' },
    fawn: { fur: '#d9a676', k: '#9a6a48', in: '#f7dcc8', paw: '#f3e3d0', as: 'pup' }, koala: { fur: '#c2c4cc', k: '#84879a', in: '#f3e6ea', paw: '#c2c4cc', as: 'bear' }, duck: { fur: '#f7e3a1', k: '#c9a655', in: '#f9c98a', paw: '#f3b469', as: 'cat' }, piglet: { fur: '#f6cfd3', k: '#c98f9b', in: '#f2aebb', paw: '#f6cfd3', as: 'bear' }, kitten: { fur: '#f6efe6', k: '#b8a595', in: '#f3c9cf', paw: '#ffffff', as: 'cat' }, puppy: { fur: '#d9bfa0', k: '#a88868', in: '#e8cdb6', paw: '#d9bfa0', as: 'pup' }, hamster: { fur: '#fbf1e2', k: '#c9a98a', in: '#f8cfd2', paw: '#fbf1e2', as: 'bear' },
    an: { fur: '#c3c4cd', k: '#7d7f8d', in: '#f0cdd2', paw: '#f3eee9', as: 'cat' }, man: { fur: '#f6efe6', k: '#b8a493', in: '#eec9c8', paw: '#f6efe6', as: 'bunny' },
  };
  S.SPECIES = ['cat', 'bear', 'bunny', 'pup'];
  function earsBack(sp, c) {
    if (sp === 'lamb') return mir(P('M50 84Q20 76 14 96Q22 116 50 106Z', c.fur, c.k, 2.4) + P('M44 90Q26 86 22 96Q28 106 44 101Z', c.in));
    if (sp === 'squirrel') return P('M132 214Q180 224 188 176Q193 146 178 122Q198 112 196 78Q190 40 160 48Q142 56 150 76Q166 74 166 90Q164 104 156 120Q150 160 130 194Z', '#e8965f', c.k, 2.4) + P('M150 206Q176 198 174 166Q172 142 164 126Q184 108 182 82Q178 62 162 62', 0, '#ffdcc4', 8) + mir(P('M50 62Q42 30 58 26Q80 30 86 48Z', c.fur, c.k, 2.4) + P('M58 54Q54 38 62 36Q72 40 76 48Z', c.in) + P('M53 28L46 17M57 26L56 12M61 27L65 16', 0, c.k, 2.6));
    if (sp === 'panda') return P('M138 210Q196 218 192 168Q190 144 172 146Q160 150 168 168Q168 190 134 192Z', c.fur, c.k, 2.4) + P('M172 206L160 190M187 192L168 180M191 170L169 168', 0, '#f3c1a4', 7) + mir(P('M48 74Q32 30 52 26Q82 28 88 50Z', c.fur, c.k, 2.4) + P('M54 64Q46 38 56 36Q72 38 78 50Z', c.in));
    if (sp === 'cat') return P('M142 212Q186 206 178 170', 0, c.k, 15) + P('M142 212Q186 206 178 170', 0, c.fur, 11) + mir(P('M46 74L46 26L86 46Z', c.fur, c.k, 2.6) + P('M54 60L54 38L74 48Z', c.in));
    if (sp === 'bear') return mir(E(56, 46, 19, 19, c.fur, c.k, 2.4) + E(57, 48, 10, 10, c.in));
    if (sp === 'bunny') return mir(P('M66 56Q48 -6 70 0Q92 6 90 48Z', c.fur, c.k, 2.4) + P('M72 46Q62 10 72 12Q82 18 82 44Z', c.in));
    if (sp === 'pup') return '';
    return mir(E(50, 46, 25, 25, c.fur, c.k, 2.4) + E(52, 48, 15, 15, c.in));
  }
  function face(sp, c, mood) {
    const ink = '#5a3038';
    let o = '';
    if (sp === 'panda') o += mir(E(62, 108, 22, 17, '#fff1e6') + E(74, 72, 9, 6, '#fff1e6'));
    if (sp === 'squirrel') o += mir(E(76, 112, 26, 17, '#ffe9d8'));
    if (sp === 'bear' || sp === 'pup') o += E(100, 112, 24, 17, lt(c.fur, 0.6));
    if (sp === 'pup') o += E(124, 92, 21, 22, c.in, 0, 0, 'opacity=".55"');
    if (sp === 'panda') o += E(100, 113, 20, 13, '#fff1e6');
    const eye = mood === 'happy' ? P('M69 98Q78 88 87 98', 0, ink, 4) : mood === 'sleep' ? P('M69 96Q78 104 87 96', 0, ink, 3.6) : `<g class="eye">${E(78, 97, 8, 10, ink) + E(81, 93, 3.2, 3.8, '#fff') + E(75.5, 101, 1.7, 1.7, '#fff')}</g>`;
    o += eye + G('translate(44 0)', eye);
    o += mir(E(58, 112, 10, 6.5, '#f0a3a8', 0, 0, 'opacity=".6"'));
    o += P('M95 105Q100 102 105 105Q104 110 100 111Q96 110 95 105Z', sp === 'lamb' || sp === 'cat' || sp === 'bunny' ? '#ef8aa0' : ink);
    o += mood === 'happy' ? P('M91 114Q100 128 109 114Q100 117 91 114Z', '#e8748f', ink, 2) : P('M100 111V114M92 114Q96 120 100 115Q104 120 108 114', 0, ink, 2.6);
    return o;
  }
  // 完整娃娃；o：{mood, only 只畫頭}
  S.doll = function (sp, wear, o = {}) {
    if (S.dollReady && S.dollReady(sp)) return (o.big ? S.dollLayers(sp, wear) : S.dollFlat(sp, wear)) + (o.mood && S.moodSvg ? S.moodSvg(sp, o.mood) : '');
    const c = SP[sp]; sp = c.as || sp; const w = wear || {}, head = P('M100 36Q158 36 162 90Q162 141 100 141Q38 141 38 90Q42 36 100 36Z', c.fur, c.k, 2.6);
    let hd = head + face(sp, c, o.mood);
    if (sp === 'lamb') hd += [[56, 58, 15], [74, 45, 17], [100, 40, 19], [126, 45, 17], [144, 58, 15]].map((q) => E(q[0], q[1], q[2], q[2] * 0.92, '#fffaf2', '#e6c9bb', 2)).join('') + E(100, 52, 40, 13, '#fffaf2') + P('M72 58Q80 66 88 59Q100 68 112 59Q120 66 128 58', 0, '#e6c9bb', 2) + G('translate(150 74)', E(-5, 0, 7, 7, '#fff', '#e3cfd6', 1.4) + E(5, 0, 7, 7, '#fff', '#e3cfd6', 1.4) + E(0, -6, 7, 7, '#fff', '#e3cfd6', 1.4) + P('M-6 6Q0 12 6 6', 0, '#8fbf95', 3));
    if (sp === 'squirrel') hd += P('M92 38Q94 26 104 24Q100 32 108 38', c.fur, c.k, 2.2);
    if (sp === 'panda' && !w.hat) hd += P('M100 38Q92 20 108 12Q120 24 104 38Z', '#9fce9f', '#5f9a6b', 2) + P('M103 36L107 20', 0, '#5f9a6b', 1.6);
    if (sp === 'pup') hd += mir(P('M48 60Q22 66 26 108Q42 118 54 92Z', c.in, c.k, 2.4));
    const hat = wearSvg(w.hat), gl = wearSvg(w.face);
    if (o.only) return earsBack(sp, c) + hd + gl + hat;
    const leg = mir(P('M78 206V228', 0, c.k, 32) + P('M78 206V228', 0, c.fur, 28) + E(78, 234, 19, 11, c.paw, c.k, 2));
    const arm = mir(P('M70 150L47 187', 0, c.k, 26) + P('M70 150L47 187', 0, c.fur, 22) + P('M50 183L46 189', 0, c.paw, 21));
    const body = P('M70 136Q100 126 130 136Q148 172 143 206Q138 222 100 222Q62 222 57 206Q52 172 70 136Z', c.fur, c.k, 2.4) + E(100, 184, 27, 28, lt(c.in, 0.45));
    return earsBack(sp, c) + leg + arm + body + wearSvg(w.shoe) + (w.dress ? wearSvg(w.dress) : wearSvg(w.bottom) + wearSvg(w.top)) + wearSvg(w.outer) + wearSvg(w.neck) + hd + gl + hat + wearSvg(w.bag);
  };
  S.dollSvg = (sp, wear, o = {}) => `<svg class="dl ${o.cls || ''}" viewBox="${o.only ? '8 -4 184 152' : '0 -8 200 262'}" aria-hidden="true">${S.doll(sp, wear, o.only ? o : Object.assign({ big: 1 }, o))}</svg>`;

  // 衣服小圖：依部位裁切，置中到 w×h 的框（原點＝框中心）
  const BOX = { hat: [22, 0, 156, 74], face: [54, 74, 92, 46], neck: [56, 128, 88, 66], top: [26, 126, 148, 86], bottom: [32, 178, 136, 60], dress: [24, 126, 152, 118], outer: [26, 126, 148, 96], shoe: [52, 200, 96, 50], bag: [18, 168, 56, 68] };
  const ph = (n) => S.has && S.has(n), dye = (w) => S.ph.dyed(w[0], w[2], w[1]);
  S.cloth = function (w, bw, bh) {
    if (ph(w[0])) { const q = dye(w), k = Math.min(bw / q.w, bh / q.h); return { svg: S.ph.use(q, (-q.w * k) / 2, (-q.h * k) / 2, q.w * k, q.h * k), w: q.w * k, h: q.h * k }; }
    const b = BOX[S.style(w[0]).slot], s = Math.min(bw / b[2], bh / b[3]);
    return { svg: G(`scale(${s.toFixed(3)}) translate(${-(b[0] + b[2] / 2)} ${-(b[1] + b[3] / 2)})`, wearSvg(w)), w: b[2] * s, h: b[3] * s };
  };
  S.clothSvg = (w, cls = '') => { if (ph(w[0])) { const q = dye(w); return `<svg class="${cls}" viewBox="0 0 ${q.w} ${q.h}" aria-hidden="true">${S.ph.use(q, 0, 0, q.w, q.h)}</svg>`; } const b = BOX[S.style(w[0]).slot]; return `<svg class="${cls}" viewBox="${b.join(' ')}" aria-hidden="true">${wearSvg(w)}</svg>`; };

  // ── 香材小圖（40×40）──
  S.matSvg = function (id) {
    if (ph('i_' + id)) { const q = S.ph.plain('i_' + id), k = Math.min(38 / q.w, 38 / q.h); return `<svg viewBox="0 0 40 40" aria-hidden="true">${S.ph.use(q, 20 - (q.w * k) / 2, 20 - (q.h * k) / 2, q.w * k, q.h * k)}</svg>`; }
    const m = S.mat(id), c = m.color, k = dk(c, 0.4), lf = '#8fc79a', lk = '#5f9a6b';
    const a = {
      fruit: () => E(20, 23, 13, 12.5, c, k) + E(16, 18, 3.5, 2.4, '#ffffff99') + P('M20 11Q22 5 30 7Q27 13 20 11Z', lf, lk, 1.4),
      lemon: () => P('M5 23Q8 11 20 11Q32 11 35 23Q32 34 20 34Q8 34 5 23Z', c, k) + E(15, 18, 4, 2.4, '#ffffff99') + P('M20 11Q22 4 30 6Q27 12 20 11Z', lf, lk, 1.4),
      peach: () => P('M20 13Q34 8 34 22Q32 34 20 35Q8 34 6 22Q6 8 20 13Z', c, k) + P('M20 13Q15 22 20 32', 0, k, 1.4) + P('M20 12Q24 4 31 8Q27 14 20 12Z', lf, lk, 1.4) + E(12, 24, 4, 3, '#ff8f97', 0, 0, 'opacity=".5"'),
      leaf: () => P('M20 35Q4 26 12 8Q30 10 20 35Z', c, k) + P('M22 35Q34 30 34 14Q20 16 22 35Z', lt(c, 0.25), k) + P('M20 33L14 14', 0, k, 1.4),
      beads: () => P('M20 6Q18 20 22 34', 0, lk, 2) + [[13, 14], [26, 13], [14, 24], [27, 24], [18, 32], [21, 18]].map((p) => E(p[0], p[1], 5, 5, c, k, 1.4)).join(''),
      flower: () => flower(20, 20, 17, c === '#fff6dc' || c === '#fff3cf' ? '#fffdf2' : c, '#ffcf5c').replace(/<ellipse/g, `<ellipse stroke="${k}" stroke-width="1"`),
      rose: () => E(20, 21, 14, 13, c, k) + P('M11 20Q14 10 22 12Q31 14 28 22Q25 29 18 26Q14 22 19 18Q24 17 23 21', 0, k, 1.8) + P('M9 30Q4 34 8 37Q15 36 14 32ZM31 30Q36 34 32 37Q25 36 26 32Z', lf, lk, 1.2),
      bell: () => P('M8 36Q8 10 30 8', 0, lk, 2.4) + [[14, 18], [22, 13], [31, 12]].map((p) => P(`M${p[0] - 5} ${p[1] + 9}Q${p[0] - 5} ${p[1]} ${p[0]} ${p[1]}Q${p[0] + 5} ${p[1]} ${p[0] + 5} ${p[1] + 9}Q${p[0]} ${p[1] + 6} ${p[0] - 5} ${p[1] + 9}Z`, '#fffef8', '#a9c9a4', 1.4)).join(''),
      lav: () => P('M14 37L18 18M26 37L23 18', 0, lk, 2) + [6, 11, 16, 21].map((y) => E(16, y, 4, 3.4, c, k, 1) + E(25, y + 2, 4, 3.4, c, k, 1)).join(''),
      pod: () => P('M10 34Q14 18 9 6M16 35Q20 20 17 6', 0, '#7a4f3c', 3.4) + flower(27, 17, 11, '#fffbe6', '#ffcf5c'),
      cloud: () => E(13, 24, 9, 8, '#fffdfd', k, 1.6) + E(27, 24, 9, 8, '#fffdfd', k, 1.6) + E(20, 17, 10, 9, '#fffdfd', k, 1.6) + E(20, 25, 12, 7, '#fffdfd'),
      wood: () => P('M6 16L26 10L35 16V27L15 34L6 28Z', c, k) + E(10.5, 24, 4.6, 7, lt(c, 0.4), k, 1.4) + E(10.5, 24, 2, 3.4, 'none', k, 1.2) + P('M18 18L32 14M19 25L32 21', 0, k, 1.2),
      gem: () => P('M9 27Q6 12 18 8Q33 8 33 22Q32 35 20 34Q11 34 9 27Z', c, k) + P('M14 18Q17 12 23 13', 0, '#ffffffcc', 3),
    }[m.art];
    return `<svg viewBox="0 0 40 40" aria-hidden="true">${a()}</svg>`;
  };

  // ── 香氛成品：原點＝底部中心，約 18×27 ──
  S.scentColor = function (mats, r) {
    let c = null, n = 0;
    mats.forEach((id, i) => { if (id && r[i]) { n += r[i]; c = c ? mix(c, S.mat(id).color, r[i] / n) : S.mat(id).color; } });
    return c ? mix(c, '#ff9dbb', 0.1) : '#ffeef3';
  };
  const label = (i, c, y) => R(-4.5, y - 4, 9, 8, 2, '#fffdf9', '#e8cfc8', 0.5) + [() => heart(0, y, 2.2, c), () => flower(0, y, 3, c), () => star(0, y, 3, c), () => P(`M1.5 ${y - 2.6}Q-3 ${y - 1.5} -1.4 ${y + 1.4}Q0.2 ${y + 3} 2.4 ${y + 1.6}Q-1 ${y + 0.6} 1.5 ${y - 2.6}Z`, c), () => bow(0, y, 2.4, c, dk(c)), () => P(`M-2.4 ${y}H2.4`, 0, c, 1.2)][i]();
  const shade = (w) => `<ellipse cx="0" cy="-.2" rx="${w}" ry="${(w * 0.17).toFixed(2)}" fill="url(#shd)"/>`;
  const CAPH = [7, 7.4, 8, 7.4, 7, 5.6];
  function scentPhoto(p) {
    const c = S.scentColor(p.mats, p.r), H = S.ph, sp = p.type === 'perfume' || p.type === 'edp';
    if (!sp) { const q = H.dyedHex(p.type, c); return shade(9) + H.stand(q, 20, p.type === 'candle' ? 17 : p.type === 'sachet' ? 25 : 31) + (p.type === 'candle' ? label(p.label, dk(c, 0.45), -6) : ''); }
    const q = H.dyedHex('b' + p.bottle, c), k = Math.min(19 / q.w, 20 / q.h), h = q.h * k, bow2 = p.cap === 2 || p.cap === 3, cap = bow2 ? H.dyed('c' + p.cap, p.ribbon) : H.plain('c' + p.cap), ch = CAPH[p.cap], tie = !bow2 && ph('tie') ? H.dyed('tie', p.ribbon) : null;
    return shade(9.5) + H.stand(q, 19, 20) + `<g transform="translate(0 ${(-h + 1).toFixed(2)})">${H.stand(cap, 13, ch)}${tie ? `<g transform="translate(0 4.4)">${H.stand(tie, 8.4, 6)}</g>` : ''}</g>` + label(p.label, dk(c, 0.45), -7);
  }
  S.scent = function (p) {
    if (ph('b0') && ph('c0') && ph('candle')) return scentPhoto(p);
    const c = S.scentColor(p.mats, p.r), k = dk(c, 0.36), g = lt(c, 0.6), rb = S.color(p.ribbon).hex, sh = P('M-5.5 -14V-6', 0, '#ffffffbb', 1.4);
    if (p.type === 'candle') return R(-8, -15, 16, 15, 3, g, k, 1) + R(-7, -12.5, 14, 11.5, 2.4, c) + P('M0 -13V-17', 0, '#7a5a50', 1) + P('M0 -23Q-3.2 -18.5 0 -16.6Q3.2 -18.5 0 -23Z', '#ffd36b', '#f5a04c', 0.7, 'class="flame"') + label(p.label, k, -6.5) + sh.replace('-14', '-11').replace('-6', '-4');
    if (p.type === 'diffuser') return P('M-1 -15L-6 -30M0 -15L0 -32M1 -15L6 -30', 0, '#c79a6b', 1.2) + P('M-3 -16H3V-13Q9 -11 9 -5Q9 0 5 0H-5Q-9 0 -9 -5Q-9 -11 -3 -13Z', g, k, 1) + P('M-8.3 -7H8.3Q8.6 -1 5 -.8H-5Q-8.6 -1 -8.3 -7Z', c) + bow(0, -14, 2.6, rb, dk(rb)) + label(p.label, k, -5);
    if (p.type === 'sachet') return R(-8, -20, 16, 20, 4, lt(c, 0.25), k, 1) + E(0, -16.6, 1.6, 1.6, '#fff', k, 0.7) + P('M0 -17V-24', 0, rb, 1.4) + bow(0, -23, 2.8, rb, dk(rb)) + flower(-3, -6, 4.4, '#fffaf2') + flower(3.4, -10, 3.6, lt(c, 0.6)) + P('M3 -4Q6 -5 6 -2', 0, '#8fbf95', 1);
    const B = [
      'M-3 -18H3V-16Q9 -14 9 -7Q9 0 0 0Q-9 0 -9 -7Q-9 -14 -3 -16Z', 'M-3 -18H3V-16H7Q8 -16 8 -15V-2Q8 0 6 0H-6Q-8 0 -8 -2V-15Q-8 -16 -7 -16H-3Z', 'M-2.6 -18H2.6V-15Q10 -17 9.4 -9.5Q8 -3 0 0Q-8 -3 -9.4 -9.5Q-10 -17 -2.6 -15Z', 'M-2.4 -19H2.4Q2 -14 6.6 -8Q9 0 0 0Q-9 0 -6.6 -8Q-2 -14 -2.4 -19Z',
      'M-2.6 -19H2.6V-12Q8 -11 8 -6V-2Q8 0 6 0H-6Q-8 0 -8 -2V-6Q-8 -11 -2.6 -12Z', 'M-3 -18H3V-16Q7 -17.5 8 -13.5Q11 -10 8.4 -6.5Q9 -1 4 -1Q0 1 -4 -1Q-9 -1 -8.4 -6.5Q-11 -10 -8 -13.5Q-7 -17.5 -3 -16Z', 'M-2.6 -18H2.6L4 -13.6L10 -12.6L6.6 -7.4L7.4 0H-7.4L-6.6 -7.4L-10 -12.6L-4 -13.6Z', 'M-3 -18H3V-16H6L9 -10L5 0H-5L-9 -10L-6 -16H-3Z',
    ][p.bottle], id = 'b' + p.bottle;
    const cap = [() => E(0, -21.6, 4.2, 4.2, lt(rb, 0.4), dk(rb), 0.9), () => R(-3.6, -24.4, 7.2, 6.4, 1.6, '#f6d98b', '#c99c4a', 0.9), () => R(-2.8, -21.4, 5.6, 3.6, 1, '#fff6ee', '#d9b8b8', 0.8) + bow(0, -23.4, 3.6, rb, dk(rb)), () => R(-2.8, -21.4, 5.6, 3.6, 1, '#f6d98b', '#c99c4a', 0.8) + flower(0, -24.4, 5, rb), () => P('M-4 -18L-5 -25L-2 -22L0 -26L2 -22L5 -25L4 -18Z', '#f6d98b', '#c99c4a', 0.9), () => P('M-3 -18L-3.6 -23H3.6L3 -18Z', '#d9ae7d', '#a87b4e', 0.9)][p.cap]();
    return `<clipPath id="${id}"><path d="${B}"/></clipPath>` + P(B, g, k, 1) + `<g clip-path="url(#${id})">${R(-12, -12.5, 24, 14, 0, c)}${E(0, -12.5, 9, 1.3, lt(c, 0.35))}</g>` + P(B, 0, k, 1) + sh + P('M-3.4 -16.6H3.4', 0, rb, 1.8) + cap + label(p.label, k, -6.4);
  };
  S.prodSvg = (p, cls = '') => (p.kind === 'scent' ? `<svg class="${cls}" viewBox="${S.has && S.has('b0') ? '-12 -31.5 24 33' : '-15 -34 30 36'}" aria-hidden="true">${S.scent(p)}</svg>` : S.clothSvg([p.style, p.fabric, p.color], cls));

  // ── 擺飾：原點＝底部中心，約 24×30 ──
  const D = {
    vase: () => P('M-2 -12Q-8 -22 -6 -25M1 -12V-26M3 -12Q8 -20 8 -23', 0, '#8fbf95', 1.4) + flower(-6, -25, 5, '#dfa3ab') + flower(1, -28, 5, '#fff1dc') + flower(8, -23, 4.6, '#cdb6ec') + P('M-4 -13H4Q3 -9 6 -5Q6 0 0 0Q-6 0 -6 -5Q-3 -9 -4 -13Z', '#fff7f3', '#dcb3bb', 1),
    gift: () => R(-9, -14, 18, 14, 2, '#dcaab0', '#a96a76', 1) + R(-10, -17, 20, 5, 1.6, '#eed2d3', '#a96a76', 1) + R(-1.8, -17, 3.6, 17, 0, '#fff7ee') + bow(0, -19, 4.6, '#fff7ee', '#d9a9a0'),
    books: () => R(-11, -5, 22, 5, 1, '#f4a6bb', '#b9647f', 0.9) + R(-9, -10, 19, 5, 1, '#bfe3d3', '#6fa891', 0.9) + R(-10, -15, 18, 5, 1, '#d6c5f1', '#8e78b8', 0.9),
    frame: () => R(-9, -24, 18, 23, 2.5, '#fff3dd', '#cfa56a', 1.6) + R(-6.4, -21.4, 12.8, 17.6, 1, '#ffd9e3') + heart(0, -13, 4, '#ef7f9f') + P('M-5 0L-3 -2M5 0L3 -2', 0, '#cfa56a', 1.4),
    plant: () => P('M0 -9Q-12 -12 -9 -22Q-1 -20 0 -9ZM0 -9Q12 -12 9 -22Q1 -20 0 -9ZM0 -9Q-5 -18 0 -27Q5 -18 0 -9Z', '#a5d3a7', '#639a70', 1) + P('M-7 -10H7L5 0H-5Z', '#ffc7ab', '#c98468', 1),
    lamp: () => E(0, -16, 15, 12, '#fff0b8', 0, 0, 'opacity=".5"') + P('M0 -14V-2', 0, '#cfa56a', 1.8) + E(0, -1.4, 6, 1.8, '#e8c58a', '#b98a4d', 0.8) + P('M-5 -27H5L10 -14H-10Z', '#ffd0dc', '#d5839b', 1) + P('M-9.6 -15.4H9.6', 0, '#fff', 1.4),
    bunny: () => P('M-4 -17Q-7 -29 -3 -29Q1 -28 -1 -17ZM4 -17Q7 -29 3 -29Q-1 -28 1 -17Z', '#fff6f0', '#cfa9a4', 1) + E(0, -5, 7, 6, '#fff6f0', '#cfa9a4', 1) + E(0, -14, 7.6, 6.6, '#fff6f0', '#cfa9a4', 1) + E(-3, -14, 1, 1.4, '#5a3038') + E(3, -14, 1, 1.4, '#5a3038') + E(-5, -11.6, 1.6, 1, '#ffb0bf') + E(5, -11.6, 1.6, 1, '#ffb0bf') + bow(0, -8, 3, '#f4a6bb', '#b9647f'),
    macaron: () => [['#dfa3ab', 0, 9], ['#fbe3a4', 7, 7.6], ['#bfe3d3', 14, 6.2], ['#d6c5f1', 21, 4.8]].map(([c, y, w]) => R(-w, -y - 6.4, w * 2, 2.8, 1.4, c) + R(-w + 0.6, -y - 3.9, w * 2 - 1.2, 1.4, 0.4, '#fff8f0') + R(-w, -y - 2.8, w * 2, 2.8, 1.4, c)).join('') + heart(0, -30, 2.4, '#ef7f9f'),
    mirror: () => E(0, -17, 10, 11, '#e9f5fb', '#e0b46c', 2.4) + P('M-5 -20L0 -25M-4 -14L5 -23', 0, '#fff', 1.6) + P('M0 -6V-2M-6 -1H6', 0, '#e0b46c', 2.4),
    music: () => R(-10, -9, 20, 9, 2, '#eed2d3', '#a96a76', 1) + P('M0 -10V-13', 0, '#cfa56a', 1.4) + P('M-5 -13Q0 -18 5 -13Z', '#fff', '#dcb3bb', 0.9) + E(0, -20, 2.6, 2.6, '#ffe3cf', '#c98468', 0.8) + P('M-2 -17L-7 -21M2 -17L7 -21', 0, '#e8b79c', 1.2) + heart(0, -4.4, 2.2, '#ef7f9f'),
    cakeb: () => E(0, -1.4, 11, 2, '#fff', '#dcb3bb', 0.8) + R(-8.4, -13, 16.8, 11, 2, '#fff3dd', '#dcb38b', 1) + P('M-8.4 -11Q-8 -15 0 -15Q8 -15 8.4 -11Q7 -7 5 -10Q3 -6 0 -9Q-3 -6 -5 -10Q-7 -7 -8.4 -11Z', '#ffb6c8', '#d5839b', 0.8) + P('M-3 -16Q0 -23 3 -16Q0 -13 -3 -16Z', '#ee6f8d', '#b9445f', 0.8),
    shell: () => P('M0 0Q-13 -5 -10 -14Q-5 -21 0 -20Q5 -21 10 -14Q13 -5 0 0Z', '#ffe0d6', '#d79a8a', 1) + P('M0 -1L-7 -15M0 -1V-19M0 -1L7 -15', 0, '#d79a8a', 1),
    moon: () => E(0, -16, 14, 14, '#fff3c4', 0, 0, 'opacity=".5"') + P('M3 -27Q-10 -24 -7 -12Q-3 -3 8 -7Q-3 -11 3 -27Z', '#ffe48f', '#d9ac4d', 1) + star(6, -18, 3, '#fff', '#d9ac4d', 0.6) + P('M-3 -6V-1M-7 0H2', 0, '#d9ac4d', 1.6),
    birdcage: () => P('M-9 -3V-16Q-9 -26 0 -26Q9 -26 9 -16V-3Z', '#fffaf6', '#e0b46c', 1.4) + P('M-4.5 -3V-24M0 -3V-26M4.5 -3V-24', 0, '#e0b46c', 0.9) + E(0, -28, 2, 2, 'none', '#e0b46c', 1) + flower(-3, -7, 5, '#dfa3ab') + flower(4, -9, 4.4, '#cdb6ec') + R(-10, -3, 20, 3, 1.4, '#f0c987', '#c99c4a', 0.8),
  };
  Object.assign(D, {
    poem: () => R(-10, -22, 20, 22, 1.6, '#7f3f50', '#4f2630', 1) + R(-8.4, -20.4, 16.8, 18.8, 1, 'none', '#d9b777', 0.8) + flower(0, -12, 6, '#e6b3b8', '#d9b777') + P('M0 -6V-2', 0, '#8fae8f', 1.2) + P('M6 0V4', 0, '#d9b777', 1.4),
    metro: () => P('M-9 0L-5 -26H5L9 0Z', '#93705f', '#5d4238', 1.2) + P('M-5.4 -4L-3 -22H3L5.4 -4Z', '#ecdcc3', '#5d4238', 0.8) + P('M0 -4L5 -24', 0, '#c9a15f', 1.6) + R(1.4, -17, 5, 4, 1, '#c9a15f', '#8a6a35', 0.7) + R(-10, -2.4, 20, 3, 1.2, '#7a5a4b', '#5d4238', 0.8),
    letter: () => R(-10, -25, 20, 25, 1.5, '#c9a15f', '#8a6a35', 1) + R(-7.6, -22.6, 15.2, 20.2, 0.6, '#fffaf0') + P('M-5 -18H5M-5 -15H5M-5 -12H3M-5 -9H5M-5 -6H0', 0, '#a88f86', 0.8) + E(4.6, -5, 1.8, 1.8, '#9c4a5e'),
    speaker: () => R(-14, -17, 28, 16.4, 2, '#d9cdb8', '#a8997f', 1) + R(-12, -13, 24, 11, 1, '#8f8472') + P('M-6 -7.5Q-3 -10 0 -7.5T6 -7.5', 0, '#d9b777', 1),
    poster: () => R(-10, -28, 20, 28, 1.2, '#4a3236', '#2f1f22', 1) + R(-8.4, -26.4, 16.8, 24.8, 0.6, '#f3e4dc') + P('M-5 -11H6V-17Q2 -21 -5 -20ZM-4 -11V-6M5 -11V-6', '#4a3236', '#4a3236', 0.8) + P('M-5 -23.6H5', 0, '#9c4a5e', 1.4) + P('M-2 -4Q1 -6 2 -4T6 -4.4', 0, '#9c4a5e', 0.8),
  });
  S.deco = (id) => { if (!ph('o_' + id)) return D[id](); const q = S.ph.plain('o_' + id), wide = id === 'speaker'; return shade(wide ? 16 : 9) + S.ph.stand(q, wide ? 32 : 26, 31); };
  S.decoSvg = (id) => `<svg viewBox="-16 -33 32 35" aria-hidden="true">${S.deco(id)}</svg>`;

  // ── 櫃子（122×140 或 248×140）──
  const board = (y, x0, x1, c, k) => R(x0, y, x1 - x0, 4.6, 2, c, k, 0.8);
  const MA = {
    shelf: (c, k, l) => P('M12 16Q12 4 24 6Q34 -4 61 2Q88 -4 98 6Q110 4 110 16V134H12Z', c, k, 1.6) + R(17, 15, 88, 116, 4, l, k, 0.8) + P('M50 9Q61 3 72 9', 0, '#d9b777', 2) + [48, 88, 127].map((y) => board(y, 15, 107, lt(c, 0.25), k)).join('') + P('M18 134V139M104 134V139', 0, k, 5),
    rack: (c, k, l) => P('M14 134V22Q14 12 24 12H98Q108 12 108 22V134', 0, k, 6) + P('M14 134V22Q14 12 24 12H98Q108 12 108 22V134', 0, c, 3.6) + P('M14 30H108', 0, k, 4.4) + P('M14 30H108', 0, '#f6d98b', 2.4) + E(14, 14, 4, 4, l, k, 1) + E(108, 14, 4, 4, l, k, 1) + board(129, 8, 114, l, k) + P('M14 134V139M108 134V139', 0, k, 5),
    table: (c, k, l) => P('M20 90L16 138M228 90L232 138', 0, k, 6) + P('M20 90L16 138M228 90L232 138', 0, c, 3.4) + board(126, 18, 230, l, k) + P('M8 84H240V92Q232 102 224 92Q216 102 208 92Q200 102 192 92Q184 102 176 92Q168 102 160 92Q152 102 144 92Q136 102 128 92Q120 102 112 92Q104 102 96 92Q88 102 80 92Q72 102 64 92Q56 102 48 92Q40 102 32 92Q24 102 16 92Q12 97 8 92Z', l, k, 1.2) + R(6, 83, 236, 5, 2.5, c, k, 1),
    counter: (c, k, l) => board(26, 12, 110, l, k) + P('M20 31V36M102 31V36', 0, k, 2.4) + R(12, 80, 98, 58, 4, c, k, 1.6) + R(18, 90, 40, 42, 3, l, k, 0.8) + R(64, 90, 40, 42, 3, l, k, 0.8) + E(52, 110, 2, 2, '#d9b777', '#a98347', 0.8) + E(70, 110, 2, 2, '#d9b777', '#a98347', 0.8) + R(6, 77, 110, 6, 3, lt(c, 0.4), k, 1) + R(66, 58, 34, 19, 4, '#fff3ee', '#cf98a8', 1.2) + R(71, 47, 24, 12, 3, '#d9f1e6', '#7fb39d', 1) + '<text x="83" y="56" font-family="Noto Serif TC,Songti TC,serif" font-size="7" text-anchor="middle" fill="#4f7f6d">OPEN</text>' + [0, 1, 2].map((i) => E(74 + i * 9, 67, 2.6, 2.6, '#e6b3b8')).join(''),
    dolls: (c, k, l) => board(28, 12, 236, l, k) + P('M24 33V38M224 33V38', 0, k, 2.6) + E(124, 134, 116, 6, l, k, 1) + P('M22 46Q34 66 60 48Q80 68 104 50Q124 70 144 50Q168 68 188 48Q214 66 226 46', 0, k, 1) + [[40, 57], [82, 60], [124, 60], [166, 60], [208, 57]].map((p, i) => E(p[0], p[1], 3, 3.8, '#fff3d0', '#d9b777', 0.8)).join('') + P('M20 134Q124 126 228 134', 0, c, 3),
    taster: (c, k, l) => P('M61 78V130', 0, k, 12) + P('M61 78V130', 0, c, 9) + E(61, 124, 40, 6, l, k, 1) + E(61, 135, 30, 4, c, k, 1.2) + E(61, 78, 46, 8, k) + E(61, 76, 46, 8, l, k, 1) + P('M15 78Q22 92 30 83Q38 94 46 86Q54 96 61 87Q68 96 76 86Q84 94 92 83Q100 92 107 78', 0, c, 3) + P('M61 40Q34 40 34 16Q61 24 88 16Q88 40 61 40Z', l, k, 1) + '<text x="61" y="32" font-family="Noto Serif TC,Songti TC,serif" font-size="9" text-anchor="middle" fill="#a8476a">試香</text>',
    acc: (c, k, l) => R(10, 4, 102, 132, 14, c, k, 1.6) + R(16, 10, 90, 118, 10, l, k, 0.8) + [42, 80, 122].map((y) => board(y, 14, 108, lt(c, 0.25), k)).join('') + P('M50 7Q61 2 72 7', 0, '#d9b777', 2) + P('M22 136V139M100 136V139', 0, k, 5),
    window: (c, k, l) => R(6, 4, 236, 132, 8, c, k, 1.8) + R(14, 14, 220, 112, 5, '#e6f4fb', k, 1) + P('M40 14L20 60M60 14L20 104M210 126L234 76', 0, '#fff', 5, 'opacity=".7"') + P('M14 14H92Q60 34 32 92Q26 112 14 122ZM234 14H156Q188 34 216 92Q222 112 234 122Z', l, k, 1.2) + P('M34 14Q28 60 18 98M58 14Q42 50 24 84M214 14Q220 60 230 98M190 14Q206 50 224 84', 0, k, 0.8) + board(126, 10, 238, lt(c, 0.3), k) + P('M8 4H240V12Q230 22 220 12Q210 22 200 12Q190 22 180 12Q170 22 160 12Q150 22 140 12Q130 22 120 12Q110 22 100 12Q90 22 80 12Q70 22 60 12Q50 22 40 12Q30 22 20 12Q14 18 8 12Z', '#fff7f3', k, 1),
    sofa: (c, k, l) => board(34, 14, 108, l, k) + P('M22 39V44M100 39V44', 0, k, 2.4) + P('M18 112V74Q18 56 34 58Q44 50 61 50Q78 50 88 58Q104 56 104 74V112Z', c, k, 1.6) + P('M61 54V98M40 58V98M82 58V98', 0, k, 0.8) + E(40, 78, 1.8, 1.8, k) + E(61, 76, 1.8, 1.8, k) + E(82, 78, 1.8, 1.8, k) + R(20, 100, 82, 22, 9, l, k, 1.4) + R(8, 84, 18, 46, 9, c, k, 1.5) + R(96, 84, 18, 46, 9, c, k, 1.5) + P('M22 128V138M100 128V138', 0, '#b98a5e', 5),
    flower: (c, k, l) => P('M18 138L26 4H96L104 138', 0, k, 5) + P('M18 138L26 4H96L104 138', 0, '#e6c39c', 3) + P('M24 8Q61 30 98 8', 0, '#8fbf95', 3) + [[28, 11], [42, 18], [61, 20], [80, 18], [94, 11]].map((p, i) => flower(p[0], p[1], 7, i % 2 ? '#fff6ec' : '#dfa3ab')).join('') + board(62, 14, 108, l, k) + board(129, 10, 112, l, k),
  };
  // 選到的東西：虛線圈＋右下角圓點（拉圓點縮放）
  const selRing = ([x, y, r], s) => { const h = r * 0.72, k = 5 / s; return `<g>${E(x, y, r, r, 'none', '#9c4a5e', 1.2 / s, 'stroke-dasharray="4 3" pointer-events="none"')}<g class="hd">${E(x + h, y + h, k * 2.4, k * 2.4, 'transparent')}${E(x + h, y + h, k, k, '#9c4a5e', '#fff', 1.4 / s)}</g></g>`; };
  function itemSvg(st, m, it, i, sel) {
    const [y, , , mode] = S.MODS[m.t].sh[it.sh], s = it.s || 1;
    let g = '';
    if (it.k === 'doll') g = G('scale(.372) translate(-100 -248)', S.doll(S.DOLLS[it.id].sp, st.wear[it.id], { mood: it.id === 'mian' && m.id % 2 ? 'sleep' : 0 }));
    else if (it.k === 'd') g = S.deco(it.id);
    else if (it.k === 'f') { const a = (st.flo || {})[it.id]; if (!a) return ''; g = S.floFlat(a); }
    else {
      const p = S.prod(st, it.id); if (!p) return '';
      if (p.kind === 'scent') g = S.scent(p);
      else {
        const w = [p.style, p.fabric, p.color], sl = S.style(p.style).slot, big = ['top', 'bottom', 'dress', 'outer'].includes(sl);
        if (mode === 'hang') { const c = S.cloth(w, 42, 58); g = P('M0 1Q4 -4 0 -5M-10 7L0 0L10 7', 0, '#b98a5e', 1.4) + G(`translate(0 ${5 + c.h / 2})`, c.svg); }
        else if (mode === 'stand' && big) { const c = S.cloth(w, 52, 62); g = shade(11) + P('M0 0V-20M-9 0H9', 0, '#cfa56a', 2.4) + (ph(w[0]) ? '' : E(0, -c.h - 19, 4, 5, '#f3dcc6', '#cfa56a', 1)) + G(`translate(0 ${-14 - c.h / 2})`, c.svg); }
        else if (big && ph(w[0])) { const c = S.cloth(w, 30, 30); g = shade(13) + G(`translate(0 ${-c.h / 2 + 0.6})`, c.svg); }
        else if (big) { const q = paint(w); g = R(-13, -6.5, 26, 6.5, 2.4, q.f, q.k, 0.9) + R(-13, -13, 26, 6.5, 2.4, q.f, q.k, 0.9) + R(-13, -19.5, 26, 6.5, 2.4, q.f, q.k, 0.9) + P('M-4 -19.5Q0 -15 4 -19.5', 0, q.k, 1); }
        else { const c = S.cloth(w, 26, 24); g = (ph(w[0]) ? shade(10) : '') + G(`translate(0 ${-c.h / 2})`, c.svg); }
      }
      if (p.stock <= 0) g = `<g opacity=".32">${g}</g>` + `<g transform="translate(0 ${mode === 'hang' ? 24 : -11})${it.flip ? ' scale(-1 1)' : ''}">${R(-10, -4.4, 20, 8.8, 4.4, '#fff', '#b9697a', 0.8)}<text y="2.6" font-family="Noto Serif TC,Songti TC,serif" font-size="7" text-anchor="middle" fill="#8f4458">售完</text></g>`;
    }
    return `<g class="it" data-i="${i}" transform="translate(${it.x} ${y + (it.dy || 0)}) scale(${it.flip ? -s : s} ${s})">${g}${sel ? selRing(it.k === 'doll' ? [0, -48, 52] : it.k === 'f' ? [0, -26, 32] : [0, mode === 'hang' ? 24 : mode === 'stand' && it.k === 'p' ? -34 : -13, mode === 'hang' ? 30 : mode === 'stand' && it.k === 'p' ? 40 : 21], s) : ''}</g>`;
  }
  // 櫃子本體：[左, 上, 寬, 高]
  S.MODFIT = { shelf: [8, 2, 106, 136], rack: [6, 2, 110, 137], table: [1, 62, 244, 76], counter: [1, 25, 120, 113], dolls: [0, 18, 246, 121], taster: [9, 2, 104, 136], acc: [9, 2, 104, 136], window: [0, 3, 246, 135], sofa: [1, 27, 120, 111], flower: [9, 2, 104, 136] };
  S.modBase = function (t, col) {
    if (ph('m_' + t)) { const f = S.MODFIT[t] || (S.MODS[t].w === 2 ? [0, 2, 246, 138] : [2, 2, 118, 138]); const q = S.ph.dyed('m_' + t, col), rod = (x, a, b) => `<path d="M${x} ${a}V${b}" stroke="#8d6a34" stroke-width="2.6" stroke-linecap="round"/><path d="M${x - 0.5} ${a}V${b}" stroke="#e3c27e" stroke-width="1.1" stroke-linecap="round"/>`;
      // 站在地板上：影子往右前方落；層架用銅柱撐著，不再懸空
      const sh = `<ellipse cx="${f[0] + f[2] / 2 + 5}" cy="138.5" rx="${f[2] * 0.56}" ry="8" fill="url(#shd)"/><ellipse cx="${f[0] + f[2] / 2}" cy="137.5" rx="${f[2] * 0.52}" ry="4" fill="url(#shd)"/>`;
      if (t === 'taster') return sh + `<svg x="0" y="58" width="122" height="84" viewBox="0 58 122 84">${S.ph.use(q, ...f)}</svg>`; // 只留桌子，不要懸空的吊牌
      return sh + (t === 'counter' ? rod(17, 28, 76) + rod(105, 28, 76) : t === 'sofa' ? rod(24, 30, 90) + rod(98, 30, 90) : '') + S.ph.use(q, ...f) + (t === 'dolls' && S.bloomDolls ? S.bloomDolls() : ''); }
    const c = S.color(col).hex; return MA[t](c, dk(c, 0.36), lt(c, 0.62));
  };
  S.modSvg = function (st, m, sel) {
    return S.modBase(m.t, m.c) + m.items.map((it, i) => itemSvg(st, m, it, i, sel === i)).join('');
  };
  S.modIcon = (t, c) => { return `<svg viewBox="0 0 ${S.MODS[t].w === 2 ? 248 : 122} 142" aria-hidden="true">${S.modBase(t, c || 'pink')}</svg>`; };

  // ── 整間店：寬 390，同一個房間由裡到外三排，每排 143 ──
  S.CW = 124; S.RH = 143; S.X0 = 9; S.MINH = 470;
  S.cellXY = (cell, y0) => [S.X0 + (cell % 3) * S.CW + 1, y0 + Math.floor(cell / 3) * S.RH + 1];
  S.shopSvg = function (st, H, edit) {
    if (S.useSkin) S.useSkin(st.skin || 0);
    const extra = H - S.MINH, y0 = Math.round(38 + extra * 0.42), yb = y0 + 3 * S.RH;
    let o = R(0, 0, 390, H, 0, '#fde3ea'); const real = ph('wall') && ph('street') && ph('hall');
    if (real) o += `<image href="${S.src(S.skArt('st_', 'street'))}" x="0" y="0" width="390" height="${H}" preserveAspectRatio="xMidYMax slice"/>`; else {
    // 天空、花園
    o += R(0, 0, 390, y0 + 20, 0, '#e6e9ee') + [[60, y0 - 62, 1], [300, y0 - 88, 0.8], [190, y0 - 120, 0.6]].map((c) => G(`translate(${c[0]} ${c[1]}) scale(${c[2]})`, E(0, 0, 26, 12, '#fff') + E(16, -8, 16, 13, '#fff') + E(-14, -5, 13, 10, '#fff'))).join('');
    o += R(0, yb - 10, 390, H - yb + 10, 0, '#c9d2bf') + P(`M150 ${yb}H240L262 ${H}H128Z`, '#e9dccd', '#cbb39d', 1.4);
    if (extra > 40) for (let i = 0; i < 9; i++) o += i === 4 ? '' : flower(22 + i * 43, yb + 20 + (i % 3) * 12, 8, ['#d9a0a8', '#fff', '#c0acc6'][i % 3]);
    }
    // 樓層
    if (real) o += `<rect x="-4" y="${yb - 8}" width="398" height="22" fill="url(#topsh)"/>` + S.ph.use(S.hallOf(st), 0, y0, 390, yb + 3 - y0) + R(-2, yb + 2, 394, 6, 0, '#f3e8dc', '#cdb594', 0.8) + S.bloomWall(y0) + `<rect x="0" y="${yb + 8}" width="390" height="9" fill="url(#topsh)"/><rect x="0" y="${y0}" width="390" height="16" fill="url(#topsh)"/>`;
    else for (let r = 0; r < 3; r++) {
      const y = y0 + r * S.RH, w = S.WALLS[st.wall[r]], fl = S.FLOORS[st.floor[r]].c;
      o += R(4, y, 382, S.RH, 0, S.fab(w.f, w.c)) + R(4, y, 382, S.RH, 0, '#fffaf588') + R(4, y + 84, 382, 34, 0, '#fffaf5aa') + P(`M4 ${y + 84}H386`, 0, '#fff', 3) + [0, 1, 2, 3, 4, 5].map((i) => R(12 + i * 62, y + 90, 54, 22, 2, 'none', '#ffffff', 1.6)).join('') + R(4, y + 118, 382, 25, 0, fl) + P(`M4 ${y + 118}H386`, 0, dk(fl, 0.2), 1.6) + P(`M4 ${y + 142}H386`, 0, '#fff', 4) + P(`M60 ${y + 119}L46 ${y + 140}M130 ${y + 119}L124 ${y + 140}M195 ${y + 119}V${y + 140}M260 ${y + 119}L266 ${y + 140}M330 ${y + 119}L344 ${y + 140}`, 0, dk(fl, 0.16), 0.8);
    }
    if (!real) o += P(`M4 ${y0}V${yb}M386 ${y0}V${yb}`, 0, '#fff', 7) + P(`M1 ${y0}V${yb}M389 ${y0}V${yb}`, 0, '#c9a0a5', 1.6);
    if (ph('awning')) {
// 招牌維持原比例，布棚看上方剩多少空間伸縮，矮螢幕也看得到完整招牌
      const aw = S.skinNow().awn, q = aw[0] === '#' ? S.ph.dyedHex('awning', aw) : S.ph.dyed('awning', aw), k = 402 / q.w, cut = Math.round(q.h * 0.46), up = cut * k, room = y0 + 9 - 3, sg = Math.min(1, room / (up + 22)), hu = up * sg, hd = Math.min((q.h - cut) * k, room - hu), yt = y0 + 9 - hd - hu, part = (y, h, t, n) => `<svg x="-6" y="${y.toFixed(1)}" width="402" height="${h.toFixed(1)}" viewBox="0 ${t} ${q.w} ${n}" preserveAspectRatio="none">${S.ph.use(q, 0, 0, q.w, q.h)}</svg>`;
      o += part(yt + hu, hd, cut, q.h - cut) + part(yt, hu + 0.4, 0, cut) + `<text x="195" y="${(yt + hu * 0.5 + 5).toFixed(1)}" font-family="Noto Serif TC,Songti TC,serif" font-size="14.5" text-anchor="middle" fill="#7f3f50" letter-spacing="1">${S.esc(st.name)}</text>`;
    } else {
    // 屋簷和招牌
    let a = ''; for (let i = 0; i < 13; i++) a += P(`M${i * 30} ${y0 - 24}H${i * 30 + 30}V${y0 - 6}Q${i * 30 + 15} ${y0 + 10} ${i * 30} ${y0 - 6}Z`, i % 2 ? '#fbf6f0' : '#c98a95', '#a96a76', 1);
    if (extra > 30) o += P(`M0 ${y0 - 24}L46 ${y0 - 24 - Math.min(60, extra * 0.3)}H344L390 ${y0 - 24}Z`, '#d8a7ad', '#a96a76', 1.6);
    o += a + R(95, y0 - 38 + 1, 200, 27, 4, '#fffaf4', '#c9a15f', 2) + `<text x="195" y="${y0 - 18}" font-family="Noto Serif TC,Songti TC,serif" font-size="15" text-anchor="middle" fill="#7f3f50" letter-spacing="1">${S.esc(st.name)}</text>`;
    }
    if (edit) for (let c = 0; c < 9; c++) { const [x, y] = S.cellXY(c, y0); o += `<rect class="cell" data-c="${c}" x="${x}" y="${y}" width="122" height="139" rx="8"/>`; }
    // 櫃子、地毯、落地花由裡到外畫（room.js）
    o += S.roomSvg(st, y0, edit);
    if (real) o += S.bloomFront(yb, H);
    // 藏在右邊門框後面的小禮物：露出一半，偶爾晃一下
    if (!edit && !st.gift && st.phase !== 'open') { const x = 371, y = y0 + 3 * S.RH - 2; o += `<g data-a="gift" role="button" aria-label="奇怪的小盒子" style="cursor:pointer"><g transform="translate(${x} ${y}) scale(.3)"><g class="peek">${S.giftBox()}</g></g><rect x="${x - 30}" y="${y - 40}" width="50" height="46" fill="transparent"/></g>` ; }
    return { svg: o, y0 };
  };
  // 小報的天氣插畫
  S.wxSvg = function (id) {
    const cl = (x, y, k, f) => G(`translate(${x} ${y}) scale(${k})`, P('M-26 10Q-34 10 -32 1Q-30 -7 -21 -6Q-19 -18 -6 -17Q2 -24 11 -16Q22 -17 23 -6Q33 -5 32 4Q31 10 24 10Z', f, '#8a6f6a', 1.2)), ray = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => { const a = i * 0.5236; return P(`M${40 + Math.cos(a) * 20} ${34 + Math.sin(a) * 20}L${40 + Math.cos(a) * (i % 2 ? 25 : 29)} ${34 + Math.sin(a) * (i % 2 ? 25 : 29)}`, 0, '#b98a4a', 1.6); }).join('');
    const a = {
      sun: () => ray + E(40, 34, 15, 15, '#f3d9a0', '#b98a4a', 1.4) + P('M34 32Q36 30 38 32M42 32Q44 30 46 32M36 38Q40 42 44 38', 0, '#8a5f3a', 1.2),
      rain: () => cl(40, 26, 1, '#dcdde3') + [0, 1, 2, 3, 4, 5].map((i) => P(`M${20 + i * 8} ${42 + (i % 2) * 5}l-3 9`, 0, '#7f93a8', 1.6)).join(''),
      wind: () => P('M10 26H46Q56 26 55 18Q53 12 46 15M10 36H60Q70 37 68 45Q65 51 58 47M16 46H42Q50 47 48 54', 0, '#8a9a92', 1.8) + flower(64, 22, 6, '#e6b3b8') + flower(22, 16, 4.5, '#ecdcc3'),
      mist: () => E(44, 26, 13, 13, '#f6e8d4', '#b9a48a', 1) + [32, 40, 48, 56].map((y, i) => P(`M${8 + i * 4} ${y}Q24 ${y - 4} 40 ${y}T${74 - i * 3} ${y}`, 0, '#a9a3a8', 2)).join(''),
      cool: () => P('M40 8Q56 22 50 42Q46 52 40 54Q34 52 30 42Q24 22 40 8Z', '#c98a5e', '#8a5a3a', 1.4) + P('M40 12V64M40 26L48 21M40 26L32 21M40 36L49 31M40 36L31 31M40 45L46 41M40 45L34 41', 0, '#8a5a3a', 1.1),
      cloud: () => cl(48, 26, 0.8, '#eee9e6') + cl(34, 40, 1, '#fbf8f4'),
      clear: () => P('M12 56Q40 14 68 56', 0, '#e6a9ad', 2.2) + P('M17 56Q40 21 63 56', 0, '#f0cf8e', 2.2) + P('M22 56Q40 28 58 56', 0, '#a9c7b4', 2.2) + cl(20, 52, 0.55, '#fbf8f4') + cl(62, 52, 0.5, '#fbf8f4'),
      hot: () => ray + E(40, 34, 17, 17, '#f6c98a', '#b9783a', 1.4) + P('M10 60Q16 56 22 60T34 60M46 60Q52 56 58 60T70 60', 0, '#d99a6a', 1.6),
      shower: () => G('translate(14 -6) scale(.62)', ray + E(40, 34, 15, 15, '#f3d9a0', '#b98a4a', 1.4)) + cl(36, 30, 0.95, '#dcdde3') + [0, 1, 2, 3].map((i) => P(`M${22 + i * 9} ${46 + (i % 2) * 4}l-3 9`, 0, '#7f93a8', 1.6)).join(''),
      snow: () => cl(40, 24, 1, '#eef0f4') + [[20, 46], [32, 54], [44, 46], [56, 54], [64, 44], [26, 60], [50, 62]].map(([x, y]) => P(`M${x - 3} ${y}H${x + 3}M${x} ${y - 3}V${y + 3}M${x - 2} ${y - 2}L${x + 2} ${y + 2}M${x + 2} ${y - 2}L${x - 2} ${y + 2}`, 0, '#9fb3c6', 1.1)).join(''),
      warm: () => G('translate(-10 -8) scale(.8)', ray + E(40, 34, 15, 15, '#f3d9a0', '#b98a4a', 1.4)) + P('M52 62Q52 50 58 44', 0, '#8fae8a', 1.8) + flower(60, 40, 8, '#e6b3b8') + flower(44, 54, 5.5, '#f1d9c0') + P('M52 56Q46 54 44 58', 0, '#8fae8a', 1.6),
      gale: () => P('M6 22H40Q52 22 50 13Q48 7 41 10M6 34H58Q70 35 68 44Q65 50 58 46M12 46H36Q46 47 44 55Q42 59 37 57', 0, '#8a9a92', 2) + P('M62 18Q70 14 74 20Q70 26 62 22Z', '#c98a5e', '#8a5a3a', 1) + P('M22 58Q28 54 32 59Q28 64 22 61Z', '#d9a66a', '#8a5a3a', 1),
    }[id];
    return `<svg viewBox="0 0 80 68" aria-hidden="true">${a()}</svg>`;
  };
  // 驚喜禮物盒：原點＝底部中心，寬 100。lid 蓋子、body 盒身分開畫，才能打開
  S.giftBox = function (part) {
    if (S.has && S.has('gbody')) {
      const b = S.ph.use(S.ph.plain('gbody'), -45, -78, 90, 78), l = S.ph.use(S.ph.plain('glid'), -49.5, -108, 99, 55);
      return part === 'body' ? b : part === 'lid' ? l : b + l;
    }
    const g = (id, a, b) => `<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
    const df = `<defs>${g('gb1', '#f1cfcd', '#cf949b')}${g('gb2', '#f8e0dc', '#dba5aa')}${g('gb3', '#fffaf0', '#dcc194')}</defs>`;
    const body = R(-44, -66, 88, 66, 5, 'url(#gb1)', '#a96a76', 1.4) + R(-44, -66, 88, 9, 0, '#7f3f5033') + R(-9, -66, 18, 66, 0, 'url(#gb3)', '#c9a15f', 0.8) + [[-30, -42], [-22, -18], [28, -40], [22, -14], [-34, -10], [34, -22]].map((p) => star(p[0], p[1], 3, '#fff6ea')).join('');
    const loop = (k) => P(`M0 -90C${20 * k} -122 ${50 * k} -120 ${46 * k} -103C${43 * k} -90 ${18 * k} -86 0 -90Z`, 'url(#gb3)', '#c9a15f', 1.2) + P(`M${10 * k} -95Q${26 * k} -108 ${36 * k} -106`, 0, '#c9a15f', 1) + P(`M0 -90Q${16 * k} -84 ${26 * k} -66L${19 * k} -68L${15 * k} -61Q${8 * k} -78 0 -88Z`, 'url(#gb3)', '#c9a15f', 1);
    const lid = R(-49, -84, 98, 20, 5, 'url(#gb2)', '#a96a76', 1.4) + R(-10, -84, 20, 20, 0, 'url(#gb3)', '#c9a15f', 0.8) + loop(-1) + loop(1) + E(0, -91, 8, 7, 'url(#gb3)', '#c9a15f', 1.2);
    return df + (part === 'body' ? body : part === 'lid' ? lid : body + lid);
  };
  S.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
})();
