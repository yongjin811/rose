// 圖片素材層：把 src/assets 的圖拿來換色、套花色、分層穿到娃娃身上。
// 圖裡的藍色＝可以換色的布料；沒有圖的項目自動用 art.js 的向量圖。
(function () {
  const S = window.S, IMG = {}, made = new Map();
  const BASE = /\/game\/[^/]*$/.test(location.pathname) ? '../assets/' : 'assets/';
  S.ART = BASE;
  const defs = () => document.getElementById('fabs');
  S.has = (n) => !!(S.ATLAS && S.ATLAS[n] && IMG[S.ATLAS[n][0]]);
  S.src = (n) => BASE + S.ATLAS[n][0];
  S.loadArt = function (step) {
    const fs = [...new Set(Object.values(S.ATLAS || {}).map((a) => a[0]))]; let n = 0;
    return Promise.all(fs.map((f) => new Promise((ok) => {
      const im = new Image(), end = (good) => { if (good) IMG[f] = im; if (im.done) return; im.done = true; n++; if (step) step(n / fs.length); ok(); };
      im.onload = () => end(true); im.onerror = () => end(false); im.src = BASE + f; setTimeout(() => end(false), 12000); // 網路卡住也要能開門
    })));
  };
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  function cut(n) { const [f, x, y, w, h] = S.ATLAS[n], c = cv(w, h); c.getContext('2d', { willReadFrequently: true }).drawImage(IMG[f], x, y, w, h, 0, 0, w, h); return c; }
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

  // 花色的一格：把小段 SVG 畫到 canvas
  function tile(f, c, k) {
    const [n, svg] = S.fabTile(f, c), t = cv(n * k, n * k), g = t.getContext('2d'), d = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${svg}</svg>`, 'image/svg+xml'); g.scale(t.width / n, t.height / n); g.lineJoin = g.lineCap = 'round';
    d.documentElement.querySelectorAll('path,ellipse,rect').forEach((e) => {
      const a = (q) => +e.getAttribute(q) || 0, p = new Path2D(e.tagName === 'path' ? e.getAttribute('d') : undefined);
      if (e.tagName === 'ellipse') p.ellipse(a('cx'), a('cy'), a('rx'), a('ry'), 0, 0, 7); if (e.tagName === 'rect') p.rect(a('x'), a('y'), a('width'), a('height'));
      const fl = e.getAttribute('fill'), st = e.getAttribute('stroke'); if (fl && fl !== 'none') { g.fillStyle = fl; g.fill(p); } if (st) { g.strokeStyle = st; g.lineWidth = a('stroke-width'); g.stroke(p); }
    });
    return t;
  }
  // 藍色部分換成指定顏色／花色，保留皺褶和光影；其他顏色不動
  function tint(n, hex, fab, col, px) {
    const c = cut(n), g = c.getContext('2d'), w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), d = im.data; let pd = null;
    if (fab && fab !== 'plain') { const q = cv(w, h), y = q.getContext('2d', { willReadFrequently: true }); y.fillStyle = y.createPattern(tile(fab, col, px || 1.6), 'repeat'); y.fillRect(0, 0, w, h); pd = y.getImageData(0, 0, w, h).data; }
    const [R, G, B] = rgb(hex), dark = (R + G + B) / 765, up = 0.55 + 0.35 * dark, pw = 1.25 - 0.45 * dark;
    for (let i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      const r = d[i], e = d[i + 1], b = d[i + 2], q = b > e ? (b - r) / (b + 1) : 0; let m = (q - 0.1) / 0.2; m = m < 0 ? 0 : m > 1 ? 1 : m;
      if (m > 0) {
        let l = (r * 0.3 + e * 0.59 + b * 0.11) / 142; const hi = l > 1 ? Math.min(1, (l - 1) * up) : 0; l = l < 1 ? Math.pow(l, pw) : 1;
        const x = pd ? pd[i] : R, y = pd ? pd[i + 1] : G, z = pd ? pd[i + 2] : B, gr = Math.min(b, Math.max(r, e) * 1.02);
        d[i] = (x * l + (255 - x * l) * hi) * m + r * (1 - m); d[i + 1] = (y * l + (255 - y * l) * hi) * m + e * (1 - m); d[i + 2] = (z * l + (255 - z * l) * hi) * m + gr * (1 - m);
      }
    }
    g.putImageData(im, 0, 0); return c;
  }
  // 登記成 <symbol>，之後到處 <use>，同一張只存一份
  function reg(id, build) {
    let q = made.get(id);
    if (!q) {
      const r = build(); q = { id, w: r.w, h: r.h, c: r.c };
      defs().insertAdjacentHTML('beforeend', r.svg || `<symbol id="${id}" viewBox="0 0 ${r.w} ${r.h}" preserveAspectRatio="none"><image href="${r.c.toDataURL(r.type || 'image/png', 0.9)}" width="${r.w}" height="${r.h}" preserveAspectRatio="none"/></symbol>`);
      if (made.size > 420) for (const k of made.keys()) { if (made.size < 340) break; if (!document.querySelector(`#app [href="#${k}"],#layer [href="#${k}"]`)) { const e = document.getElementById(k); if (e) e.remove(); made.delete(k); } }
    } else made.delete(id);
    made.set(id, q); return q;
  }
  const plain = (n) => reg('p-' + n, () => { const [f, x, y, w, h] = S.ATLAS[n], m = IMG[f]; return { w, h, svg: `<symbol id="p-${n}" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="none"><image href="${BASE + f}" width="${m.naturalWidth}" height="${m.naturalHeight}"/></symbol>` }; });
  const wrap = (c) => ({ w: c.width, h: c.height, c });
  const dyed = (n, col, fab, px) => reg(`p-${n}-${fab || 'plain'}-${col}`, () => wrap(tint(n, S.color(col).hex, fab, col, px)));
  const dyedHex = (n, hex) => reg(`p-${n}-${hex.slice(1)}`, () => wrap(tint(n, hex)));
  const use = (q, x, y, w, h) => `<use href="#${q.id}" x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}"/>`;
  // 放進 w×h 的框、底部置中（原點＝底部中心）
  const stand = (q, w, h, dy = 0) => { const k = Math.min(w / q.w, h / q.h); return use(q, (-q.w * k) / 2, -q.h * k + dy, q.w * k, q.h * k); };
  // 一層樓的牆和地板：牆換顏色花色，地板換木色；FLINE＝圖裡牆和地板的交界
  S.FLINE = 0.83;
  function room(wi, fi) {
    const wl = S.WALLS[wi], fl = S.FLOORS[fi];
    return reg(`room-${wi}-${fi}`, () => {
      const src = tint('wall', S.color(wl.c).hex, wl.f, wl.c, 2.2), w = 1146, h = 429, c = cv(w, h), g = c.getContext('2d', { willReadFrequently: true }), y = Math.round(src.height * S.FLINE), yy = Math.round(h * 0.826);
      g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, src.width, y, 0, 0, w, yy); g.drawImage(src, 0, y, src.width, src.height - y, 0, yy, w, h - yy);
      const im = g.getImageData(0, yy, w, h - yy), d = im.data, [R, G, B] = rgb(fl.c); let a = 0; for (let i = 0; i < d.length; i += 16) a += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; a /= d.length / 16;
      for (let i = 0; i < d.length; i += 4) { const l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / a; d[i] = Math.min(255, R * l); d[i + 1] = Math.min(255, G * l); d[i + 2] = Math.min(255, B * l); }
      g.putImageData(im, 0, yy); g.fillStyle = '#fff8f0'; g.globalAlpha = 0.16; g.fillRect(0, 0, w, yy); g.globalAlpha = 1; // 牆淡一點，櫃子才跳得出來
      const o = wrap(c); o.type = 'image/jpeg'; return o;
    });
  }
  S.ph = { room, plain, dyed, dyedHex, use, stand, IMG, made };

  // ── 娃娃和衣服的位置（200×250 座標）──
  // 娃娃：[左, 上, 寬]；head＝頭部橢圓 [cx, cy, rx, ry, 耳朵下緣]，衣服會塞到頭的後面
  S.FIT = {
    doll: {}, head: [100, 60, 50, 52, 80],
    // 款式：[中心 x, 上緣 y, 寬]
    w: {},
    hand: [[[36, 142], [62, 134], [66, 178], [28, 180]], [[164, 142], [138, 134], [134, 178], [172, 180]]],
  };
  const slotOrder = ['shoe', 'bottom', 'top', 'dress', 'outer'];
  // 一套穿搭由下到上的圖層：[圖, x, y, w, h, 裁切]
  function layers(sp, wear) {
    const w = wear || {}, F = S.FIT, dn = 'd_' + sp, q = plain(dn), f = F.doll[sp] || [100 - q.w * 0.129, 4, q.w * 0.258], L = [], h = (q.h / q.w) * f[2], me = [q, f[0], f[1], f[2], h];
    const put = (v) => { if (!v || !S.has(v[0])) return; const [n, fab, col] = v, z = dyed(n, col, fab), b = F.w[n] || [100, 100, 100], o = ((F.adj || {})[sp] || {})[S.style(n).slot] || [0, 0, 1], bw = b[2] * o[2]; L.push([z, b[0] + o[0] - bw / 2, b[1] + o[1], bw, (z.h / z.w) * bw]); };
    L.push(me);
    slotOrder.forEach((s) => { if (w.dress && (s === 'top' || s === 'bottom')) return; put(w[s]); });
    if (w.dress || w.bottom || w.outer) L.push([...me, 'hand']);
    put(w.neck); L.push([...me, 'head']); put(w.face); put(w.hat); put(w.bag);
    return L;
  }
  const headPath = (sp) => { const [cx, cy, rx, ry, y] = ((S.FIT.heads || {})[sp]) || S.FIT.head; return `M-40 -20H240V${y}H${cx + rx}A${rx} ${ry} 0 0 1 ${cx - rx} ${y}H-40Z`; };
  const handPath = () => S.FIT.hand.map((p) => 'M' + p.map((q) => q.join(' ')).join('L') + 'Z').join('');
  // 三隻店員和衣服的圖都到齊才換成新娃娃，不會出現沒穿衣服或畫風混在一起
  S.dollReady = (sp) => S.has('d_' + sp) && ['d_lamb', 'd_squirrel', 'd_panda', 'aline', 'blouse', 'mary', 'beret'].every(S.has);
  // 大圖：分層 <use>
  S.dollLayers = function (sp, wear) {
    const id = 'h' + sp; if (!document.getElementById('cp-' + id)) defs().insertAdjacentHTML('beforeend', `<clipPath id="cp-${id}"><path d="${headPath(sp)}"/></clipPath>` + (document.getElementById('cp-hand') ? '' : `<clipPath id="cp-hand"><path d="${handPath()}"/></clipPath>`));
    return layers(sp, wear).map(([q, x, y, w, h, c]) => (c ? `<g clip-path="url(#cp-${c === 'hand' ? 'hand' : id})">${use(q, x, y, w, h)}</g>` : use(q, x, y, w, h))).join('');
  };
  // 小圖：合成一張（店面走動用，省效能）
  S.dollFlat = function (sp, wear, px = 330) {
    const w = wear || {}, id = 'dl-' + sp + '-' + Object.keys(w).sort().filter((k) => w[k]).map((k) => w[k].join('_')).join('-');
    const q = reg(id, () => {
      const k = px / 262, c = cv(200 * k, px), g = c.getContext('2d'); g.scale(k, k); g.translate(0, 8); g.imageSmoothingQuality = 'high';
      layers(sp, w).forEach(([z, x, y, a, b, cl]) => { g.save(); if (cl) g.clip(new Path2D(cl === 'hand' ? handPath() : headPath(sp))); if (z.c) g.drawImage(z.c, x, y, a, b); else { const n = z.id.slice(2), r = S.ATLAS[n]; g.drawImage(IMG[r[0]], r[1], r[2], r[3], r[4], x, y, a, b); } g.restore(); });
      return wrap(c);
    });
    return use(q, 0, -8, 200, 262);
  };
})();
