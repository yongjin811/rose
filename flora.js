// 花藝：花材、花器、插花的規則和畫法。作品存在 st.flo，擺在櫃子上是 {k:'f', id}。
// 作品＝{n 名字, v 花器, s:[[花, x, y, 大小, 翻面], …]}；座標 200×240，花器站在 (100, 232)。
(function () {
  const S = window.S, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // id、名字、角色（main 主花／fill 配花／leaf 葉材）、等級、一枝價錢、色系、花語、圖的大小
  S.FLOWERS = [
    ['rosep', '粉玫瑰', 'main', 1, 20, 'pink', '謝謝你的溫柔', 1], ['rosec', '香檳玫瑰', 'main', 1, 20, 'cream', '只想對你好', 1], ['tulip', '鬱金香', 'main', 1, 16, 'pink', '體貼的心意', 0.94], ['daisy', '瑪格麗特', 'main', 1, 12, 'white', '藏在心裡的喜歡', 0.84], ['carn', '康乃馨', 'main', 1, 14, 'mauve', '一直記得你的好', 0.94],
    ['hydr', '繡球花', 'main', 2, 28, 'blue', '圍在一起的家人', 1.2], ['ranun', '陸蓮花', 'main', 2, 22, 'peach', '你總是閃閃發光', 0.96], ['anem', '銀蓮花', 'main', 4, 24, 'white', '安靜的期待', 0.94], ['peony', '牡丹', 'main', 4, 36, 'pink', '圓滿的幸福', 1.16], ['roser', '酒紅玫瑰', 'main', 5, 30, 'red', '深深的愛', 1],
    ['gyp', '滿天星', 'fill', 1, 10, 'white', '默默守著你', 1.1], ['lavf', '薰衣草', 'fill', 2, 12, 'blue', '等待也是甜的', 1.04], ['sweetp', '香豌豆', 'fill', 3, 16, 'mauve', '溫柔的回憶', 1], ['orchid', '蝴蝶蘭', 'fill', 6, 40, 'white', '幸福正飛過來', 1.14],
    ['euca', '尤加利', 'leaf', 1, 8, 'leaf', '', 1.18], ['fern', '蕨葉', 'leaf', 1, 8, 'leaf', '', 1.24],
  ].map((f) => ({ id: f[0], name: f[1], role: f[2], lv: f[3], price: f[4], hue: f[5], word: f[6], k: f[7] }));
  // 花器：cx 瓶口中心（圖寬比例）、hw 瓶口半寬、dy 瓶口比圖頂低多少
  S.VASES = [['v5', '藤編花籃', 1, 40, 0.5, 40, 5], ['v3', '琺瑯水壺', 1, 50, 0.36, 21, 6], ['v2', '粉陶圓瓶', 1, 60, 0.5, 25, 3], ['v7', '玫瑰茶杯', 2, 70, 0.51, 27, 4], ['v1', '象牙瓷瓶', 2, 90, 0.5, 16, 2], ['v4', '雕花瓷缽', 3, 120, 0.5, 30, 5], ['v6', '細口瓶', 4, 100, 0.5, 7, 2], ['v8', '古銅花桶', 5, 140, 0.5, 34, 4]]
    .map((v) => ({ id: v[0], name: v[1], lv: v[2], price: v[3], cx: v[4], hw: v[5], dy: v[6] }));
  const FL = (id) => S.by(S.FLOWERS, id), VS = (id) => S.by(S.VASES, id), VK = 0.34, FK = 0.232, VH = { v1: 330, v2: 261, v3: 284, v4: 290, v5: 221, v6: 321, v7: 195, v8: 258 };
  S.flower = FL; S.vase = VS; S.FMAX = 24;
  S.mouthY = (v) => 232 - VH[v] * VK + VS(v).dy;

  // ── 規則 ──
  const count = (s) => s.reduce((o, q) => ((o[q[0]] = (o[q[0]] || 0) + 1), o), {});
  // 重新插時只付新加的花和換掉的花器
  S.floCost = function (a, old) {
    const c = count(a.s), o = old ? count(old.s) : {};
    return (old && old.v === a.v ? 0 : VS(a.v).price) + Object.keys(c).reduce((n, id) => n + Math.max(0, c[id] - (o[id] || 0)) * FL(id).price, 0);
  };
  S.floBill = (a) => { const c = count(a.s); return S.FLOWERS.filter((f) => c[f.id]).map((f) => f.name + ' ' + c[f.id] + ' 枝').concat(VS(a.v).name).join('、'); };
  S.floScore = function (a) {
    const n = { main: 0, fill: 0, leaf: 0 }, hue = new Set(); a.s.forEach((q) => { const f = FL(q[0]); n[f.role]++; if (f.role !== 'leaf') hue.add(f.hue); });
    const all = a.s.length, xs = a.s.map((q) => q[1]), wide = all ? Math.max(...xs) - Math.min(...xs) : 0;
    const s = all ? clamp(18 + Math.min(n.main, 5) * 8 + Math.min(n.fill, 3) * 6 + Math.min(n.leaf, 4) * 5 + (hue.size <= 3 && n.main ? 6 : hue.size > 4 ? -10 : 0) + (wide > 80 ? 4 : 0), 10, 100) : 0;
    const say = !all ? '點花材，或把花拖進瓶裡' : !n.main ? '選一種主花當主角' : n.main < 3 ? '主花再多一兩枝，會更飽滿' : !n.leaf ? '加點葉子，花色會更亮' : hue.size > 4 ? '顏色收在三種內，更有質感' : !n.fill ? '配一點小花，層次就出來了' : wide < 80 ? '花頭往兩邊散開一些' : s >= 84 ? '層次剛剛好，很美' : '很協調，再豐富一點也好';
    return { s, say };
  };
  S.floName = function (a) { const c = count(a.s), l = S.FLOWERS.filter((f) => c[f.id]).sort((x, y) => (y.role === 'main') - (x.role === 'main') || (y.role === 'fill') - (x.role === 'fill') || c[y.id] - c[x.id]); return l.length > 1 ? l[0].name + '與' + l[1].name : l[0] ? '一束' + l[0].name : '無題'; };
  S.floWord = function (a) { const c = count(a.s), f = S.FLOWERS.filter((x) => c[x.id] && x.word).sort((x, y) => (y.role === 'main') - (x.role === 'main') || c[y.id] - c[x.id])[0]; return f ? f.word : ''; };
  // 新的一枝插哪裡：主花在中間、配花外圈、葉子最外面，挑離別人最遠的位置
  S.floSpot = function (a, id, rnd) {
    const role = FL(id).role, my = S.mouthY(a.v), c = [], [r0, r1] = { main: [0, 1], fill: [0.72, 1.28], leaf: [1.05, 1.5] }[role];
    for (let i = 0; i < 70; i++) { const t = -Math.PI * (rnd() * 1.16 - 0.08), r = r0 + Math.sqrt(rnd()) * (r1 - r0); c.push([100 + Math.cos(t) * r * 48, my - 4 + Math.sin(t) * r * 60]); }
    const near = a.s.filter((q) => role !== 'leaf' || FL(q[0]).role === 'leaf'); let best = c[0], bd = -1;
    c.forEach((p) => { if (p[0] < 18 || p[0] > 182 || p[1] < 16) return; const d = near.length ? Math.min(...near.map((q) => Math.hypot(q[1] - p[0], q[2] - p[1]))) : 60 - Math.hypot(p[0] - 100, p[1] - (my - 30)); if (d > bd) { bd = d; best = p; } });
    return [Math.round(best[0]), Math.round(best[1])];
  };
  // 幫我插：挑一組協調的配色，用買得到的花
  const MIX = [['rosep', 'rosec', 'gyp', 'euca'], ['rosec', 'daisy', 'gyp', 'fern'], ['tulip', 'rosec', 'gyp', 'euca'], ['carn', 'rosep', 'gyp', 'euca'], ['hydr', 'rosec', 'gyp', 'euca'], ['ranun', 'rosec', 'lavf', 'euca'], ['hydr', 'daisy', 'lavf', 'fern'], ['peony', 'rosep', 'sweetp', 'euca'], ['anem', 'rosep', 'sweetp', 'fern'], ['roser', 'ranun', 'gyp', 'euca'], ['peony', 'rosec', 'orchid', 'euca']];
  S.floAuto = function (v, lv, rnd) {
    const ok = MIX.filter((m) => m.every((id) => FL(id).lv <= lv)), m = ok[Math.floor(rnd() * ok.length)], a = { v, s: [] }, big = VS(v).hw > 20;
    const add = (id, n, k) => { for (let i = 0; i < n; i++) { const p = S.floSpot(a, id, rnd); a.s.push([id, p[0], p[1], Math.round((k + rnd() * 0.16) * 100) / 100, rnd() < 0.5 ? 1 : 0]); } };
    add(m[0], big ? 4 : 2, 0.96); add(m[1], big ? 3 : 2, 0.84); add(m[2], big ? 4 : 2, 0.86); add(m[3], big ? 4 : 3, 0.88); return a;
  };
  S.floAt = (st, id) => st.mods.find((m) => m.items.some((i) => i.k === 'f' && i.id === id));
  S.floLeft = (st) => Object.keys(st.flo || {}).filter((id) => !S.floAt(st, id));
  // 付錢、存成作品；old＝重新插的那一盆
  S.floMake = function (st, a, name, old) {
    const c = S.floCost(a, old && st.flo[old]); if (!a.s.length || st.money < c) return null;
    st.money -= c; st.flSpent = (st.flSpent || 0) + c; const id = old || 'f' + st.nid++;
    st.flo[id] = { n: name, v: a.v, s: a.s.map((q) => q.slice()) }; if (!old) S.addXp(st, 10); return id;
  };
  S.floDrop = function (st, id) { delete st.flo[id]; st.mods.forEach((m) => (m.items = m.items.filter((i) => !(i.k === 'f' && i.id === id)))); };
  S.floPlace = function (st, id) { const pref = ['flower', 'table', 'counter', 'taster', 'dolls', 'shelf']; for (const m of st.mods.filter((x) => x.cell != null && pref.includes(x.t)).sort((x, y) => pref.indexOf(x.t) - pref.indexOf(y.t))) if (S.place(st, m, { k: 'f', id })) return m; return null; };

  // 開幕花禮：花藝角加兩盆花（舊存檔補送一次；沒有空格就放倉庫）
  const G1 = { n: '開幕的祝福', v: 'v2', s: [['euca', 36, 104, 0.95, 1], ['euca', 164, 100, 0.95, 0], ['fern', 74, 60, 0.85, 1], ['fern', 134, 62, 0.8, 0], ['gyp', 58, 82, 0.9, 0], ['gyp', 144, 80, 0.9, 1], ['gyp', 104, 58, 0.85, 0], ['rosec', 92, 76, 0.9, 0], ['tulip', 122, 82, 0.92, 0], ['rosep', 66, 112, 1, 1], ['rosec', 134, 114, 0.94, 1], ['rosep', 100, 116, 1.04, 0]] };
  const G2 = { n: '早晨的花籃', v: 'v5', s: [['fern', 40, 126, 0.85, 1], ['fern', 162, 126, 0.85, 0], ['euca', 78, 100, 0.8, 1], ['euca', 126, 100, 0.8, 0], ['gyp', 100, 104, 0.9, 0], ['daisy', 64, 128, 0.9, 0], ['carn', 100, 130, 1, 0], ['daisy', 138, 128, 0.9, 1], ['rosec', 80, 150, 0.9, 0], ['rosep', 122, 150, 0.9, 1], ['daisy', 48, 154, 0.74, 0], ['daisy', 154, 154, 0.74, 1]] };
  S.toBloom = function (st) {
    st.flo = st.flo || {}; if (st.bloom) return false; st.bloom = 1;
    const a = 'f' + st.nid++, b = 'f' + st.nid++; st.flo[a] = JSON.parse(JSON.stringify(G1)); st.flo[b] = JSON.parse(JSON.stringify(G2));
    if (!st.mods.some((m) => m.t === 'flower')) st.mods.push({ id: st.nid++, t: 'flower', cell: S.at(st, 5) ? S.freeCell(st, 1) : 5, c: 'cream', items: [{ k: 'f', id: a, x: 61, sh: 0, s: 0.92 }, { k: 'f', id: b, x: 61, sh: 1, s: 0.94 }] });
    return true;
  };

  // ── 畫法 ──
  const ready = () => !!(S.has && S.has('f_rosep') && S.has('z_v2')), img = (n) => S.ph.plain(n);
  // 每枝花：花頭跟著手指，角度自己朝向瓶口，花莖接回瓶口
  function geo(a) {
    const v = VS(a.v), my = S.mouthY(a.v);
    return a.s.map(([id, x, y, s, flip], i) => {
      const f = FL(id), at = S.ATLAS['f_' + id], w = at[3] * FK * f.k * s, h = at[4] * FK * f.k * s, t = clamp(Math.atan2(x - 100, my + 34 - y), -1.35, 1.35) * 0.86;
      const ex = x - Math.sin(t) * h * 0.5, ey = y + Math.cos(t) * h * 0.5, sx = 100 + clamp((x - 100) * 0.22, 4 - v.hw, v.hw - 4), sy = my + 9;
      return { i, id, x, y, w, h, t, flip: flip ? -1 : 1, z: y + { leaf: -60, fill: -14, main: 0 }[f.role], stem: ey < sy ? `M${sx.toFixed(1)} ${sy.toFixed(1)}Q${(sx + (ex - sx) * 0.3).toFixed(1)} ${((sy + ey) / 2).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}` : 'M0 0' };
    });
  }
  const vaseBox = (a) => { const v = VS(a.v), at = S.ATLAS['z_' + a.v], w = at[3] * VK, h = at[4] * VK; return [100 - w * v.cx, 232 - h, w, h]; };
  const tf = (g) => `translate(${g.x} ${g.y}) rotate(${((g.t * 180) / Math.PI).toFixed(1)})`;
  // 插花時：分層的 SVG，每枝都能單獨動
  S.floSvg = function (a, sel) {
    const l = geo(a), b = vaseBox(a), z = l.slice().sort((p, q) => p.z - q.z);
    return `<ellipse cx="100" cy="232" rx="${b[2] * 0.55}" ry="7" fill="url(#shd)"/>` + z.map((g) => `<g class="fs" data-i="${g.i}"><path d="${g.stem}" stroke="#66835a" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="${g.stem}" stroke="#a8c094" stroke-width=".9" fill="none" stroke-linecap="round"/></g>`).join('') + S.ph.use(img('z_' + a.v), ...b)
      + z.map((g) => `<g class="fh" data-i="${g.i}" transform="${tf(g)}">${S.flower(g.id).role === 'main' ? `<ellipse cx="0" cy="${(g.h * 0.1).toFixed(1)}" rx="${(g.w * 0.62).toFixed(1)}" ry="${(g.h * 0.5).toFixed(1)}" fill="url(#shd)" opacity=".7"/>` : ''}<g class="bl"><g transform="scale(${g.flip} 1)">${S.ph.use(img('f_' + g.id), -g.w / 2, -g.h * 0.48, g.w, g.h)}</g></g>${sel === g.i ? `<circle r="${(Math.max(g.w, g.h) * 0.56).toFixed(1)}" fill="none" stroke="#fff" stroke-width="2.2" opacity=".9"/><circle r="${(Math.max(g.w, g.h) * 0.56).toFixed(1)}" fill="none" stroke="#9c4a5e" stroke-width="1.1" stroke-dasharray="4 3"/>` : ''}<circle r="${Math.max(13, Math.min(g.w, g.h) * 0.5).toFixed(1)}" fill="transparent"/></g>`).join('');
  };
  // 拖曳中只動那一枝，不重畫整盆
  S.floNudge = function (root, a, i) { const g = geo(a)[i], h = root.querySelector(`.fh[data-i="${i}"]`), s = root.querySelectorAll(`.fs[data-i="${i}"] path`); if (h) h.setAttribute('transform', tf(g)); s.forEach((p) => p.setAttribute('d', g.stem)); };
  const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
  // 擺在店裡：合成一張圖。原點＝底部中心，高 57
  S.floFlat = function (a) {
    if (!ready()) return S.deco('vase');
    const q = S.ph.reg('flo-' + hash(JSON.stringify([a.v, a.s])), () => {
      const k = 1.8, c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 200 * k; c.height = 240 * k; g.scale(k, k); g.imageSmoothingQuality = 'high'; g.lineCap = 'round';
      const put = (n, ...b) => { const r = S.ATLAS[n]; g.drawImage(S.ph.IMG[r[0]], r[1], r[2], r[3], r[4], ...b); }, z = geo(a).sort((p, r) => p.z - r.z);
      z.forEach((e) => { const p = new Path2D(e.stem); g.strokeStyle = '#66835a'; g.lineWidth = 2.6; g.stroke(p); g.strokeStyle = '#a8c094'; g.lineWidth = 0.9; g.stroke(p); });
      put('z_' + a.v, ...vaseBox(a));
      z.forEach((e) => { g.save(); g.translate(e.x, e.y); g.rotate(e.t); g.scale(e.flip, 1); if (S.flower(e.id).role === 'main') { g.shadowColor = 'rgba(58,32,36,.4)'; g.shadowBlur = 7 * k; g.shadowOffsetY = 2 * k; } put('f_' + e.id, -e.w / 2, -e.h * 0.48, e.w, e.h); g.restore(); });
      return { w: c.width, h: c.height, c };
    });
    return `<ellipse cx="0" cy="-.6" rx="11" ry="2" fill="url(#shd)"/>` + S.ph.use(q, -24, -55.7, 48, 57.6);
  };
  S.floIcon = (a) => `<svg viewBox="-24 -54 48 56" aria-hidden="true">${S.floFlat(a)}</svg>`;
  S.floBig = (a) => `<svg viewBox="10 26 180 214" aria-hidden="true">${ready() ? S.floSvg(a) : ''}</svg>`;

  // ── 店面的花飾：不能點、不擋櫃子 ──
  const at = (n, x, y, w, o = '') => { const q = img(n), h = (q.h / q.w) * w; return `<g transform="translate(${x} ${y})${o}">${S.ph.use(q, -w / 2, -h, w, h)}</g>`; };
  const shade = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${(r * 0.16).toFixed(1)}" fill="url(#shd)"/>`;
  const real = () => !!(S.has && S.has('garland') && S.has('x_mound'));
  S.bloomWall = (y0) => { if (!real()) return ''; const q = img(S.skArt('g_', 'garland')); return S.ph.use(q, -6, y0 - 16, 402, 402 * (q.h / q.w)); };
  // 空著的格子放一盆落地花，店裡就不會空一塊
  S.bloomDolls = () => { if (!real()) return ''; const c = S.skArt('c_', 'x_corner'), m = S.skArt('c_', 'x_mound'), t = c === m ? 50 : 62; return `<g pointer-events="none">${at(c, 20, t, 46) + at(c, 226, t, 46, ' scale(-1 1)') + at(m, 24, 141, 50) + at(m, 222, 141, 50, ' scale(-1 1)')}</g>`; };
  S.bloomFront = (yb, H) => { if (!real() || H - yb <= 62) return ''; const p = S.skArt('p_', ''), h = p && img(p), w = p && Math.min(62, (84 * h.w) / h.h); return `<g pointer-events="none">${shade(46, yb + 45, 34) + (p ? at(p, 46, yb + 48, w) : at('x_crate', 44, yb + 48, 70)) + shade(346, yb + 45, 30) + (p ? at(p, 344, yb + 48, w, ' scale(-1 1)') : at('x_hydpot', 344, yb + 48, 62))}</g>`; };
})();
