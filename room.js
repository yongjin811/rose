// 店面自由擺放：櫃子和大擺件可以放在房間任何位置。
// 櫃子：對齊在格子上時用 cell；放在別的地方多記 px、py（左上角，y 從房間頂端算）；z＝大小。
// 大擺件（地毯、落地花）：st.props＝{id, t, x 中心, y 站的位置, s 大小, f 翻面}；st.propOwn＝買了幾個，沒擺的在倉庫。
(function () {
  const S = window.S, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), has = (n) => !!(S.has && S.has(n));
  const BASE = 139; // 櫃子腳底離格子頂端多遠
  S.PROPS = [['rug', '花草地毯', 1, 300, 330], ['hydpot', '繡球花盆', 1, 180, 80], ['mound', '玫瑰花叢', 1, 140, 78], ['crate', '小花箱', 1, 120, 72], ['topi', '玫瑰樹', 2, 220, 72], ['bucket', '玫瑰花桶', 2, 160, 74], ['pillar', '玫瑰花柱', 3, 280, 82]].map((p) => ({ id: p[0], name: p[1], lv: p[2], price: p[3], w: p[4] }));
  S.prop = (id) => S.by(S.PROPS, id); S.PROPMAX = 14; S.ZMIN = 0.7; S.ZMAX = 1.3;
  S.modW = (m) => (S.MODS[m.t].w === 2 ? 246 : 122);

  // ── 位置：一律用「腳底中心」[x, y, 大小] ──
  const slot = (cell, w) => { const [x, y] = S.cellXY(cell, 0); return [x + w / 2, y + BASE]; };
  S.spot = function (o) {
    if (o.x != null) return [o.x, o.y, o.s || 1];
    const w = S.modW(o); return (o.px != null ? [o.px + w / 2, o.py + BASE] : slot(o.cell, w)).concat(o.z || 1);
  };
  const near = (o, x, y) => { const w = S.MODS[o.t].w; let b = 0, bd = 1e9; for (let c = 0; c < 9; c++) if (S.fits(c, w)) { const q = slot(c, S.modW(o)), d = Math.hypot(q[0] - x, q[1] - y); if (d < bd) { bd = d; b = c; } } return [b, bd]; };
  // 可以站的範圍：左右留在店裡，最裡面靠牆，最外面到門口
  S.setSpot = function (o, x, y) {
    y = Math.round(clamp(y, 126, 3 * S.RH + 1) * 2) / 2;
    if (o.x != null) { const w = (S.prop(o.t).w * (o.s || 1)) / 2; o.x = Math.round(clamp(x, Math.min(195, w - 24), Math.max(195, 414 - w)) * 2) / 2; o.y = y; return; }
    const w = S.modW(o), h = (w * (o.z || 1)) / 2; x = Math.round(clamp(x, Math.min(195, h + 2), Math.max(195, 388 - h)) * 2) / 2; o.px = x - w / 2; o.py = y - BASE; o.cell = near(o, x, y)[0];
  };
  S.setSize = function (o, v) { v = Math.round(clamp(v, S.ZMIN, S.ZMAX) * 100) / 100; if (o.x != null) { o.s = v; return; } o.z = v; const [x, y] = S.spot(o), h = (S.modW(o) * v) / 2; if (x - h < -6 || x + h > 396) S.setSpot(o, x, y); };
  // 櫃子裡某個位置在房間的哪裡
  S.inRoom = (m, ix, iy) => { const [x, y, z] = S.spot(m); return [x + (ix - S.modW(m) / 2) * z, y + (iy - BASE) * z]; };
  const tf = (o, y0, u) => { const [x, y, z] = S.spot(o); return `translate(${x}${u}, ${y0 + y}${u}) scale(${z})` + (o.x != null ? '' : ` translate(${-S.modW(o) / 2}${u}, ${-BASE}${u})`); };
  S.roomTf = (o, y0) => tf(o, y0, ''); S.roomCss = (o, y0) => tf(o, y0, 'px');

  // 放下櫃子：靠近格子就對齊；疊在別的櫃子上就互換；其他地方放哪算哪。回傳 'swap'、'grid'、'free'
  S.dropPlan = function (st, m, x, y) {
    const other = st.mods.filter((o) => o !== m && o.cell != null).map((o) => { const q = S.spot(o); return [o, Math.hypot(q[0] - x, q[1] - y)]; }).sort((a, b) => a[1] - b[1])[0];
    const [c, d] = near(m, x, y);
    if (d < 40 && m.px == null && c !== m.cell) { const p = S.planMove(st, m.id, c); if (p && Object.keys(p).length > 1 && Object.keys(p).every((id) => S.by(st.mods, +id).px == null)) return { k: 'swap', cell: c }; }
    if (other && other[1] < 26) return { k: 'swap', o: other[0] };
    if (d < 9 && S.cellsOf(c, S.MODS[m.t].w).every((q) => { const a = S.at(st, q); return !a || a === m; })) return { k: 'grid', cell: c };
    return { k: 'free' };
  };
  const onGrid = (m, c) => { delete m.px; delete m.py; m.cell = c; };
  // 櫃子放進格子時，原本站在那一格的花讓位，收進倉庫
  const yieldProps = (st, m) => { if (m.px != null || !st.props) return; const s = S.cellsOf(m.cell, S.MODS[m.t].w).map((c) => slot(c, 122)); st.props = st.props.filter((p) => p.t === 'rug' || !s.some((q) => Math.abs(q[0] - p.x) < 14 && Math.abs(q[1] - p.y) < 8)); };
  S.dropMod = function (st, m, x, y) {
    const p = S.dropPlan(st, m, x, y);
    if (p.k === 'grid') onGrid(m, p.cell);
    else if (p.k === 'free') S.setSpot(m, x, y);
    else if (p.o) { const a = S.spot(m), b = S.spot(p.o), ga = m.px == null && m.cell, gb = p.o.px == null && p.o.cell, same = S.MODS[m.t].w === S.MODS[p.o.t].w; if (same && gb !== false) onGrid(m, gb); else S.setSpot(m, b[0], b[1]); if (same && ga !== false) onGrid(p.o, ga); else S.setSpot(p.o, a[0], a[1]); }
    else S.move(st, m.id, p.cell);
    st.mods.forEach((o) => { if (o.cell != null) yieldProps(st, o); }); return p.k;
  };
  S.store = (m) => { m.cell = null; delete m.px; delete m.py; };
  // 從倉庫拿出來或剛買：有空格放空格，沒有就放在店中間讓人拖
  S.putMod = function (st, m) { const c = S.freeCell(st, S.MODS[m.t].w); if (c != null) { onGrid(m, c); yieldProps(st, m); return true; } S.setSpot(m, 195, 330); return false; };

  // ── 大擺件 ──
  S.propLeft = (st, t) => (st.propOwn[t] || 0) - st.props.filter((p) => p.t === t).length;
  S.putProp = function (st, t) { const spots = [[195, 364], [195, 338], [96, 332], [300, 340], [195, 184], [66, 186], [326, 184]], q = t === 'rug' ? spots[0] : spots.slice(1).find((s) => st.props.every((p) => p.t === 'rug' || Math.hypot(p.x - s[0], p.y - s[1]) > 40)) || [195, 338], p = { id: st.nid++, t, x: q[0], y: q[1], s: 1 }; st.props.push(p); return p; };
  S.buyProp = function (st, t) { const d = S.prop(t); if (S.L(st) < d.lv || st.money < d.price) return null; st.money -= d.price; st.propOwn[t] = (st.propOwn[t] || 0) + 1; return S.putProp(st, t); };
  // 舊存檔：地毯和空格的落地花變成真的擺件，另外送一盆繡球、一叢玫瑰放倉庫
  S.toFree = function (st) {
    if (st.props) return; st.props = []; st.propOwn = { rug: 1 }; st.props.push({ id: st.nid++, t: 'rug', x: 195, y: 364, s: 1 });
    for (let c = 0; c < 9; c++) if (!S.at(st, c)) { const t = ['pillar', 'hydpot', 'topi', 'bucket'][c % 4], q = slot(c, 122); st.propOwn[t] = (st.propOwn[t] || 0) + 1; st.props.push({ id: st.nid++, t, x: q[0], y: q[1] - 1, s: 1 }); }
    ['hydpot', 'mound'].forEach((t) => (st.propOwn[t] = (st.propOwn[t] || 0) + 1));
  };
  // 原點＝底部中心
  S.propSize = (t) => { const w = S.prop(t).w; if (t === 'rug') return [w, 118]; const n = 'x_' + t, a = has(n) && S.ATLAS[n]; return [w, a ? (a[4] / a[3]) * w : w]; };
  S.propSvg = function (t) {
    const n = t === 'rug' ? S.skArt('r_', 'rug') : 'x_' + t; if (!has(n)) return ''; const [w, h] = S.propSize(t);
    return (t === 'rug' ? '' : `<ellipse cx="3" cy="-1" rx="${(w * 0.46).toFixed(1)}" ry="${(w * 0.075).toFixed(1)}" fill="url(#shd)"/>`) + S.ph.use(S.ph.plain(n), -w / 2, -h, w, h);
  };
  S.propIcon = (t) => { const [w, h] = S.propSize(t); return `<svg viewBox="${-w / 2} ${-h} ${w} ${h + 4}" aria-hidden="true">${S.propSvg(t)}</svg>`; };

  // 整間店的東西，照站的位置由裡到外排；地毯一定在最下面。走動的人插在中間（ui.js）
  S.roomSvg = function (st, y0, edit) {
    const l = st.mods.filter((m) => m.cell != null).concat(st.props || []).map((o) => ({ o, b: o.t === 'rug' ? 0 : S.spot(o)[1] })).sort((a, b) => a.b - b.b);
    return `<g id="room">${l.map(({ o, b }) => (o.x != null
      ? `<g class="prop" data-p="${o.id}" data-b="${b}" ${edit ? '' : 'pointer-events="none"'} transform="${S.roomTf(o, y0)}"><g${o.f ? ' transform="scale(-1 1)"' : ''}>${S.propSvg(o.t)}</g></g>`
      : `<g class="mod" data-m="${o.id}" data-b="${b}" role="button" tabindex="0" aria-label="${S.MODS[o.t].name}" transform="${S.roomTf(o, y0)}"><rect width="${S.modW(o)}" height="140" fill="transparent"/>${S.modSvg(st, o)}</g>`)).join('')}</g>`;
  };
})();
