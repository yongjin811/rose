// 圖片素材層：把 src/assets 的圖拿來換色、套花色、分層穿到娃娃身上。
// 圖裡的藍色＝可以換色的布料；沒有圖的項目自動用 art.js 的向量圖。
(function () {
  const S = window.S, IMG = {}, made = new Map();
  const BASE = /\/game\/[^/]*$/.test(location.pathname) ? '../assets/' : 'assets/';
  S.ART = BASE;
  const defs = () => document.getElementById('fabs');
  S.has = (n) => !!(S.ATLAS && S.ATLAS[n] && IMG[S.ATLAS[n][0]]);
  const url = (f) => BASE + f + (S.AV && S.AV[f] ? '?v=' + S.AV[f] : ''); // 有版本號的檔案存進手機後就不用再下載
  S.src = (n) => url(S.ATLAS[n][0]);
  // 圖沒到齊不開門；斷線會自己重試。等超過 60 秒才先開門，晚到的圖再補上
  // 店面風格的圖（sk_、sd_、st_）用到才拿，開門不用多等
  const own = (f) => /^s[kdt]_/.test(f);
  S.loadArt = function (step) {
    const fs = [...new Set(Object.values(S.ATLAS || {}).map((a) => a[0]))].filter((f) => !own(f)); let n = 0, open = false;
    return new Promise((go) => {
      const ready = () => { if (!open) { open = true; go(); } };
      if (!fs.length) ready();
      fs.forEach((f) => {
        const get = (k) => {
          const im = new Image();
          im.onload = () => { IMG[f] = im; n++; if (step) step(n / fs.length); if (n === fs.length && !open) ready(); else if (open && S.onArt) S.onArt(); };
          im.onerror = () => { if (k < 6) setTimeout(() => get(k + 1), 600 * k); }; im.src = url(f);
        }; get(1);
      });
      setTimeout(ready, 60000);
    });
  };
  const got = {};
  const fetchOne = (f) => got[f] || (got[f] = new Promise((ok, no) => { const get = (k) => { const im = new Image(); im.onload = () => { IMG[f] = im; ok(); }; im.onerror = () => { if (k < 4) setTimeout(() => get(k + 1), 500 * k); else { delete got[f]; no(Error('art')); } }; im.src = url(f); }; get(1); }));
  S.loadSkin = (id) => (id ? Promise.all(['sk_', 'sd_', 'st_'].map((p) => p + S.SKINS[id].k + '.webp').concat('sk_bits.webp').map(fetchOne)) : Promise.resolve());
  S.artUrls = () => [...new Set(Object.values(S.ATLAS).map((a) => url(a[0])))];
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
      let r = d[i], e = d[i + 1], b = d[i + 2]; const q = b > e ? (b - r) / (b + 1) : 0; let m = n === 'hall' ? (q - 0.01) / 0.07 : (q - 0.1) / 0.2; m = m < 0 ? 0 : m > 1 ? 1 : m;
      const cool = m < 1 && r > 40 ? Math.min(1, Math.max(0, (b / r - 0.94) * 10)) : 0; // 象牙白的陰影被布料映得偏藍 → 換回暖色
      if (cool) { const l = r * 0.3 + e * 0.59 + b * 0.11, k = cool * (1 - m); r += (Math.min(255, l * 1.04) - r) * k; e += (l * 0.99 - e) * k; b += (l * 0.92 - b) * k; d[i] = r; d[i + 1] = e; d[i + 2] = b; }
      if (m > 0) {
        let l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 142; const hi = l > 1 ? Math.min(1, (l - 1) * up) : 0; l = l < 1 ? Math.pow(l, pw) : 1;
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
  const plain = (n) => reg('p-' + n, () => { const [f, x, y, w, h] = S.ATLAS[n], m = IMG[f]; return { w, h, svg: `<symbol id="p-${n}" viewBox="${x} ${y} ${w} ${h}" preserveAspectRatio="none"><image href="${url(f)}" width="${m.naturalWidth}" height="${m.naturalHeight}"/></symbol>` }; });
  const wrap = (c) => ({ w: c.width, h: c.height, c });
  const dyed = (n, col, fab, px) => reg(`p-${n}-${fab || 'plain'}-${col}`, () => wrap(tint(n, S.color(col).hex, fab, col, px)));
  const dyedHex = (n, hex) => reg(`p-${n}-${hex.slice(1)}`, () => wrap(tint(n, hex)));
  const use = (q, x, y, w, h) => `<use href="#${q.id}" x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}"/>`;
  // 放進 w×h 的框、底部置中（原點＝底部中心）
  const stand = (q, w, h, dy = 0) => { const k = Math.min(w / q.w, h / q.h); return use(q, (-q.w * k) / 2, -q.h * k + dy, q.w * k, q.h * k); };
  S.FLINE = 0.872; // wall 圖裡牆和地板的交界
  // 整間店是同一個房間：最裡面一面牆，前面一整片地板。HLINE＝hall 圖裡牆和地板的交界
  S.HLINE = 0.4405;
  function wood(g, y, w, h, hex) { // 地板換木色，保留木紋和陽光；淡一點，櫃子才跳得出來
    const im = g.getImageData(0, y, w, h), d = im.data, [R, G, B] = rgb(hex); let a = 0, n = 0; for (let i = 0; i < d.length; i += 64) { a += d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11; n++; } a /= n;
    for (let i = 0; i < d.length; i += 4) { let l = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / a; l = 1 + (l - 1) * 0.72; d[i] = Math.min(255, R * l + 14); d[i + 1] = Math.min(255, G * l + 13); d[i + 2] = Math.min(255, B * l + 12); }
    g.putImageData(im, 0, y);
  }
  const fade = (g, x0, y0, x1, y1, st, box) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([a, c]) => q.addColorStop(a, c)); g.fillStyle = q; g.fillRect(...box); };
  function hall(wi, fi) { // 店面用：390×432，牆 118 高
    const wl = S.WALLS[wi], fl = S.FLOORS[fi];
    return reg(`hall-${wi}-${fi}`, () => {
      const w = 1170, h = 1296, yy = 354, c = cv(w, h), g = c.getContext('2d', { willReadFrequently: true }), src = tint('wall', S.color(wl.c).hex, wl.f, wl.c, 2.2), [f, , , W, H] = S.ATLAS.hall, y = H * S.HLINE + 2;
      g.imageSmoothingQuality = 'high'; g.drawImage(src, 0, 0, src.width, Math.round(src.height * S.FLINE), 0, 0, w, yy); g.fillStyle = '#fff8f026'; g.fillRect(0, 0, w, yy);
      g.drawImage(IMG[f], 0, y, W, (W * (h - yy)) / w, 0, yy, w, h - yy); wood(g, yy, w, h - yy, fl.c);
      fade(g, 0, yy, 0, yy + 60, [[0, '#5a34283d'], [1, '#5a342800']], [0, yy, w, 60]); // 牆腳的陰影
      fade(g, 0, 0, w, 0, [[0, '#6b3a4630'], [0.14, '#6b3a4600'], [0.86, '#6b3a4600'], [1, '#6b3a4630']], [0, 0, w, h]);
      const o = wrap(c); o.type = 'image/jpeg'; return o;
    });
  }
  function hallBig(wi, fi) { // 放大櫃子時的背景：同一面牆、同一片地板
    const wl = S.WALLS[wi], fl = S.FLOORS[fi];
    return reg(`hallb-${wi}-${fi}`, () => { const c = tint('hall', S.color(wl.c).hex, wl.f, wl.c, 2.6), g = c.getContext('2d', { willReadFrequently: true }), y = Math.round(c.height * S.HLINE) + 2; wood(g, y, c.width, c.height - y, fl.c); fade(g, 0, y, 0, y + 40, [[0, '#5a34283d'], [1, '#5a342800']], [0, y, c.width, 40]); g.fillStyle = '#fff8f03a'; g.fillRect(0, 0, c.width, c.height); const o = wrap(c); o.type = 'image/jpeg'; return o; });
  }
  // 單獨一張圖（門、花圈、禮物盒……）
  S.pic = (n, cls) => { const q = plain(n); return `<svg class="${cls || ''}" viewBox="0 0 ${q.w} ${q.h}" aria-hidden="true">${use(q, 0, 0, q.w, q.h)}</svg>`; };
  S.ph = { reg, wood, hall, hallBig, plain, dyed, dyedHex, use, stand, IMG, made };

  // ── 娃娃和衣服（200×250 座標）──
  // 衣服是「穿在身上」畫的（v_ 圖），位置在 fits.js。由下到上：娃娃、鞋、裙褲、上衣、洋裝、外套、頸飾、頭再蓋一次、眼鏡、帽子、包包。
  // 薄上衣可以紮進這些裙褲（數字＝腰線）；上衣第 4 格 1＝紮進去、0＝放外面、沒寫＝泡泡袖襯衫紮、其他放外面
  const TUCK = { pleat: 139, shorts: 141, tutu: 125, cake: 126 }, LOOSE = ['tee', 'blouse', 'frill', 'vest'];
  S.canTuck = (w) => !!(w && !w.dress && w.top && w.bottom && LOOSE.includes(w.top[0]) && TUCK[w.bottom[0]]);
  S.tucked = (w) => S.canTuck(w) && (w.top[3] == null ? w.top[0] === 'blouse' : +w.top[3] === 1);
  const HEAD = 'M-40 -20H260V97H156.2A75 48.75 0 0 1 43.8 97H-40Z';
  const tuckPath = (y) => `M-40 -20H260V280H-40ZM76 ${y + 11}H68Q61.5 ${y + 10} 60 ${y + 2}L58 158L50 167V205H150V167L142 158L140 ${y + 2}Q138.5 ${y + 10} 132 ${y + 11}Z`; // 腰側收圓，袖子留在外面
  // 娃娃本體：自己一張圖的直接用；跟別人合在一張大圖的先切成自己一張（手機上從大圖裡取一塊放大會整隻不見）
  const body = (sp) => { const n = 'd_' + sp, a = S.ATLAS[n], m = IMG[a[0]]; return a[3] > m.naturalWidth * 0.8 ? plain(n) : reg('b-' + sp, () => wrap(cut(n))); };
  // 圖層：[圖, x, y, w, h, 裁切]
  function layers(sp, wear) {
    const w = wear || {}, F = S.FITS, L = [], me = body(sp), f = F.doll[sp], put = (v, cl) => { if (!v || !F.w[v[0]] || !S.has('v_' + v[0])) return; const z = dyed('v_' + v[0], v[2], v[1]), [x, y, b] = F.w[v[0]]; L.push([z, x, y, b, (z.h / z.w) * b, cl]); };
    const doll = (cl) => L.push([me, f[0], f[1], f[2], (me.h / me.w) * f[2], cl]);
    doll(); put(w.shoe);
    const IN = w.outer ? 'in' : ''; // 外面有外套：裡面的袖子收進去，不會從肩膀露出來
    if (w.dress) put(w.dress, IN); else if (S.tucked(w)) { put(w.top, 't' + TUCK[w.bottom[0]] + (IN && ' in')); put(w.bottom); } else { put(w.bottom); put(w.top, IN); }
    const under = w.outer && w.outer[0] === 'cardigan' && w.neck && ['pearl', 'choker'].includes(w.neck[0]); // 開襟外套：項鍊戴在裡面
    if (under) put(w.neck); put(w.outer); if (!under) put(w.neck); doll('head'); put(w.face); put(w.hat); put(w.bag);
    return L;
  }
  const clip = (c) => (c === 'head' ? HEAD : c === 'in' ? 'M60 -20H140V146L152 164H260V280H-40V164H48L60 146Z' : tuckPath(+c.slice(1)));
  // 三隻店員和衣服的圖都到齊才換成新娃娃，不會出現沒穿衣服或畫風混在一起
  S.dollReady = (sp) => !!S.FITS && !!S.FITS.doll[sp] && S.has('d_' + sp) && ['d_lamb', 'd_squirrel', 'd_panda', 'v_tee', 'v_pleat', 'v_aline', 'v_mary', 'v_beret', 'v_round', 'v_basket'].every(S.has);
  // 大圖：分層 <use>
  S.dollLayers = function (sp, wear) {
    return layers(sp, wear).map(([q, x, y, w, h, cs]) => (cs || '').split(' ').filter(Boolean).reduce((o, c) => { if (!document.getElementById('cp-' + c)) defs().insertAdjacentHTML('beforeend', `<clipPath id="cp-${c}"><path clip-rule="evenodd" d="${clip(c)}"/></clipPath>`); return `<g clip-path="url(#cp-${c})">${o}</g>`; }, use(q, x, y, w, h))).join('');
  };
  // 小圖：合成一張（店面走動用，省效能）；左右多留一點給斗篷、花籃
  S.dollFlat = function (sp, wear, px = 330) {
    const w = wear || {}, id = 'dl-' + sp + '-' + Object.keys(w).sort().filter((k) => w[k]).map((k) => w[k].join('_')).join('-');
    const q = reg(id, () => {
      const k = px / 262, c = cv(224 * k, px), g = c.getContext('2d'); g.scale(k, k); g.translate(10, 8); g.imageSmoothingQuality = 'high';
      layers(sp, w).forEach(([z, x, y, a, b, cl]) => { g.save(); (cl || '').split(' ').filter(Boolean).forEach((c1) => g.clip(new Path2D(clip(c1)), 'evenodd')); if (z.c) g.drawImage(z.c, x, y, a, b); else { const r = S.ATLAS[z.id.slice(2)]; g.drawImage(IMG[r[0]], r[1], r[2], r[3], r[4], x, y, a, b); } g.restore(); });
      return wrap(c);
    });
    return use(q, -10, -8, 224, 262);
  };
})();
