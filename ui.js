// 小舖畫面與操作。規則在 model.js，圖在 art.js。
(function () {
  const S = window.S, $ = (q, r = document) => r.querySelector(q), esc = S.esc, rnd = Math.random;
  const app = $('#app'), layer = $('#layer');
  let st, U = { scr: 'shop', edit: false, etab: 'mod', fl: 0, sel: null, undo: [], zu: [], zoom: null, zi: -1, ztab: 'p', doll: 'mian', slot: 'dress' }, guests = [], crew = [], spawnT = 0, y0 = 38, cloud = false, failCloud = false;
  const freshCraft = () => ({ step: 0, note: 0, mats: [null, null, null], x: [null, null, null], seen: null, r: [0, 0, 0], stir: 0, ang: 0, type: 'perfume', bottle: 0, cap: 1, ribbon: 'rose', label: 1, name: '', price: 0 });
  let C = freshCraft(), W = { slot: 'dress', w: ['aline', 'plain', 'rose'], name: '', price: 0 };
  const save = (now) => { if (!S.save(st, now)) toast('這台裝置存不了進度，請到設定複製備份碼'); };
  const money = (n) => '$' + Math.round(n).toLocaleString('en-US');

  // ── 小工具 ──
  let tt; function toast(s) { const t = $('#toast'); t.textContent = s; t.className = 'on'; clearTimeout(tt); tt = setTimeout(() => (t.className = ''), 2000); }
  // 只有「關閉」的長視窗：標題、分頁、關閉固定在最上面，往下捲也看得到
  const CLOSE = '<div class="foot"><button class="pill p" data-a="shut">關閉</button></div>';
  function box(h) { if (h.includes(CLOSE)) h = h.replace(CLOSE, '').replace(/^<h2>(.*?)<\/h2>(<div class="tabs">.*?<\/div>)?/, (q, t, tabs) => `<div class="bh"><h2>${t}</h2><button class="bx" data-a="shut">關閉</button>${tabs || ''}</div>`); const n = layer.innerHTML ? '' : 'in'; layer.innerHTML = `<div class="box ${n} ${h.startsWith('<div class="bh"') ? 'long' : ''}" role="dialog">${h}</div>`; }
  const shut = () => { layer.innerHTML = ''; };
  const F = S.Feel, snd = (k) => { if (st.sound) F.play(k); else F.last = performance.now(); };
  const calm = window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches;
  const tune = () => F.music(!!st.music && !document.hidden && !$('.gift'));
  F.on = () => !!st && !!(st.sound || st.music); F.onTouch = () => { if (st) tune(); };
  const NAV = [['shop', '店面', 'M4 12L6 5H22L24 12M5 13V24H23V13M4 12Q7 16 10 12Q14 16 18 12Q21 16 24 12M11 24V17H17V24'], ['craft', '調香', 'M11 4H17M12 4V9Q5 12 5 18Q5 24 14 24Q23 24 23 18Q23 12 16 9V4M6 17H22'], ['sew', '裁縫', 'M5 23L21 7M19 5Q23 3 24 7Q22 10 19 9ZM5 23Q14 25 14 19Q14 14 21 18'], ['flo', '花藝', 'M14 12Q8 10 9 5Q12 5 14 8Q16 5 19 5Q20 10 14 12ZM14 12V24M14 19Q8 20 6 15Q12 14 14 19ZM14 21Q20 21 22 16Q16 15 14 21Z'], ['wear', '衣櫃', 'M14 9Q11 5 14 4Q18 4 16 8L14 10L25 18H3L14 10M7 18V24H21V18'], ['book', '帳本', 'M6 4H22V24H6ZM10 4V24M14 10H19M14 15H19']];
  const nav = () => `<nav class="nav">${NAV.map((n) => `<button data-a="go" data-v="${n[0]}" class="${U.scr === n[0] ? 'on' : ''}"><svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${n[2]}"/></svg>${n[1]}</button>`).join('')}</nav>`;
  let mv = 0; // 畫面上的錢，慢慢滾到實際數字
  const top = () => `<header class="top"><b>第 ${st.day} 天</b><span class="lv">Lv ${st.lv}</span><div class="bar"><i style="width:${st.lv >= S.MAXLV ? 100 : Math.round((st.xp / S.need(st.lv)) * 100)}%"></i></div><b class="money">${money(mv)}</b></header>`;
  function refreshTop() { const t = $('.top'); if (!t) return; $('.lv', t).textContent = 'Lv ' + st.lv; $('.bar i', t).style.width = (st.lv >= S.MAXLV ? 100 : Math.round((st.xp / S.need(st.lv)) * 100)) + '%'; }
  function rollMoney(dt) {
    if (mv === st.money) return; const d = st.money - mv, m = $('.money'); mv = Math.abs(d) < 1.5 || calm ? st.money : mv + d * Math.min(1, dt * 8);
    if (m) { m.textContent = money(mv); m.classList.toggle('gain', d > 0 && mv !== st.money); }
  }
  // 結算數字從 0 數上去；畫面沒在動時直接顯示結果
  function countUp(root) {
    const l = [...root.querySelectorAll('[data-n]')], end = () => l.forEach((e) => (e.textContent = money(+e.dataset.n))); if (calm) return end();
    const t0 = performance.now(); let k = 0; const go = (t) => { let on = false; l.forEach((e, i) => { const q = S.clamp((t - t0 - 250 - i * 320) / 520, 0, 1); if (q < 1) on = true; e.textContent = money(+e.dataset.n * (1 - Math.pow(1 - q, 3))); }); if (!root.isConnected) return; if (++k % 4 === 0 && on) snd('tick'); if (on) requestAnimationFrame(go); else end(); };
    requestAnimationFrame(go); setTimeout(end, 1900);
  }
  const chip = (a, v, svg, name, o = {}) => `<button class="chip ${o.on ? 'on' : ''} ${o.off ? 'off' : ''}" data-a="${a}" data-v="${v}">${svg}${name ? `<span>${name}</span>` : ''}${o.sub ? `<small>${o.sub}</small>` : ''}${o.n ? `<i class="n">${o.n}</i>` : ''}</button>`;
  let was = { scr: '', zoom: null };
  const keep = {}; // 橫向捲動位置，重畫後保持原位
  function render() {
    app.querySelectorAll('[data-k]').forEach((e) => (keep[e.dataset.k] = [e.scrollLeft, e.scrollTop]));
    app.innerHTML = top() + `<main class="main ${was.scr && was.scr !== U.scr ? 'in' : ''}">${{ shop: shopView, craft: craftView, sew: sewView, flo: floView, wear: wearView, book: bookView }[U.scr]()}</main>` + (U.edit ? editBar() : nav()) + (U.zoom ? zoomView() : '');
    app.querySelectorAll('[data-k]').forEach((e) => { const k = keep[e.dataset.k]; if (k) { e.scrollLeft = k[0]; e.scrollTop = k[1]; } });
    if (U.zoom && U.zoom !== was.zoom && !calm) { const f = $('.zoom'), o = U.zfrom; f.classList.add(was.zoom ? (U.zdir < 0 ? 'left' : 'right') : 'grow'); if (o && !was.zoom) f.style.setProperty('--o', o[0] + 'px ' + o[1] + 'px'); }
    was = { scr: U.scr, zoom: U.zoom };
    if (U.scr === 'shop') drawShop(); if (U.scr === 'flo') floDraw();
  }

  // ── 店面 ──
  function shopView() {
    const open = st.phase === 'open';
    const act = U.edit ? '' : open
      ? `<div class="act"><div class="live"></div><button data-a="speed">速度 ×${st.speed}</button><button data-a="skip">直接打烊</button></div>`
      : `<div class="act"><button data-a="edit">佈置</button><button data-a="paper">小報</button><button data-a="orders">委託</button><button data-a="notes">筆記</button><button data-a="set">設定</button><button class="go" data-a="open">開店</button></div>`;
    return `<div class="scene ${U.edit ? 'editing' : ''}"></div>${act}`;
  }
  function drawShop() {
    const sc = $('.scene'); if (!sc) return;
    const H = Math.max(S.MINH, Math.round((390 * sc.clientHeight) / sc.clientWidth)), r = S.shopSvg(U.edit && U.try != null ? S.trySkin(st, U.try) : st, H, U.edit); y0 = r.y0;
    sc.innerHTML = `<svg viewBox="0 0 390 ${H}">${r.svg}<g id="gs"></g></svg><i class="dusk"></i>${U.edit || calm || !(S.has && S.has('garland')) ? '' : petals(S.skinNow())}`;
    drawSel();
    guests.concat(crew).forEach((g) => (g.el = null)); live();
  }
  // 店裡偶爾飄下幾片花瓣
  const petals = (k) => `<div class="ptl ${k.k}" aria-hidden="true">${[[8, 19, -3], [27, 23, -14], [46, 21, -8], [66, 25, -19], [84, 20, -11], [94, 24, -5]].map((p, i) => `<i style="left:${p[0]}%;animation-duration:${p[1]}s;animation-delay:${p[2]}s;--c:${k.ptl[i % 3]}"></i>`).join('')}</div>`;
  const asker = () => guests.find((g) => g.asking);
  function live() {
    const d = $('.dusk'); if (d) { const t = st.today, k = st.phase === 'open' && t ? t.guests / Math.max(1, t.guests + t.left) : 0; d.style.opacity = Math.max(0, (k - 0.4) / 0.6).toFixed(2); }
    const l = $('.live'); if (l && st.today) l.innerHTML = asker() ? '<button class="askb" data-a="ask">客人想請你推薦</button>' : `進帳 ${money(st.today.income)}<br>還有 ${st.today.left} 位客人`;
  }

  // ── 佈置 ──
  function editBar() {
    const m = U.sel && thing(U.sel), t = m ? 'col' : U.etab === 'col' ? 'mod' : U.etab;
    let row = '';
    if (t === 'mod') row = st.mods.filter((x) => x.cell == null).map((x) => chip('put', x.id, S.modIcon(x.t, x.c), S.MODS[x.t].name, { sub: '倉庫' })).join('') + Object.keys(S.MODS).map((k) => { const d = S.MODS[k]; return d.only && st.mods.some((x) => x.t === k) ? '' : chip('buy', k, S.modIcon(k), d.name, { sub: S.L(st) < d.lv ? 'Lv ' + d.lv : money(d.price), off: S.L(st) < d.lv || st.money < d.price }); }).join('');
    else if (t === 'skin' && U.try != null) { const k = S.SKINS[U.try], own = st.ownS.includes(k.id); row = `<div class="trybar"><p><b>${k.name}</b>${k.note}</p><button class="pill" data-a="skoff">不用了</button><button class="pill p" data-a="skok" ${own || st.money >= k.price ? '' : 'disabled'}>${own ? '換上' : `${money(k.price)} 換上`}</button></div>`; }
    else if (t === 'skin') row = S.SKINS.map((k) => `<button class="skc ${(st.skin || 0) === k.id ? 'on' : ''}" data-a="skin" data-v="${k.id}">${S.skinIcon(st, k.id)}<span>${k.name}</span><small>${(st.skin || 0) === k.id ? '使用中' : st.ownS.includes(k.id) ? '已有' : money(k.price)}</small></button>`).join('') + '<button class="chip" data-a="skmatch">櫃子<br>配成同色</button>';
    else if (t === 'wall' && st.skin) row = `<p style="margin:auto;font-size:14px;line-height:1.5;text-align:center">「${S.SKINS[st.skin].name}」的牆面是整套設計。<br>想換壁紙，先到風格選「玫瑰沙龍」。</p>`;
    else if (t === 'wall' || t === 'floor') row = (t === 'floor' && st.skin ? `<button class="skc ${S.floorId(st) < 0 ? 'on' : ''}" data-a="floor0">${S.skinIcon(st, st.skin)}<span>原本的</span><small>已有</small></button>` : '') + (t === 'wall' ? S.WALLS.map((w) => chip('wall', w.id, `<svg viewBox="0 0 60 30"><rect width="60" height="30" rx="4" fill="${S.fab(w.f, w.c)}"/></svg>`, S.color(w.c).name, { on: st.wall[0] === w.id, sub: st.ownW.includes(w.id) || !w.price ? '已有' : money(w.price) })) : S.FLOORS.map((w) => chip('floor', w.id, `<svg viewBox="0 0 60 30"><rect width="60" height="30" rx="4" fill="${w.c}"/><path d="M0 15H60M20 0V15M42 15V30" stroke="#0002" fill="none"/></svg>`, w.name, { on: S.floorId(st) === w.id, sub: st.ownF.includes(w.id) || !w.price ? '已有' : money(w.price) }))).join('');
    else if (t === 'prop') row = S.PROPS.filter((p) => S.propLeft(st, p.id) > 0).map((p) => chip('pput', p.id, S.propIcon(p.id), p.name, { sub: '倉庫 ' + S.propLeft(st, p.id) })).join('') + S.PROPS.map((p) => chip('pbuy', p.id, S.propIcon(p.id), p.name, { sub: S.L(st) < p.lv ? 'Lv ' + p.lv : money(p.price), off: S.L(st) < p.lv || st.money < p.price })).join('');
    else if (m && m.x != null) row = `<button class="chip" data-a="store">收進<br>倉庫</button><button class="chip" data-a="pflip">左右<br>翻面</button><p style="margin:auto;font-size:14px">拖曳移動，雙指縮放</p>`;
    else row = m ? `<button class="chip" data-a="store">收進<br>倉庫</button>` + S.COLORS.map((c) => `<button class="sw ${m.c === c.id ? 'on' : ''}" data-a="mcol" data-v="${c.id}" aria-label="${c.name}" style="background:${c.hex}"></button>`).join('') : '<p style="margin:auto">先點一個櫃子，就能換顏色</p>';
    const tb = (k, n) => `<button data-a="etab" data-v="${k}" class="${t === k ? 'on' : ''}">${n}</button>`;
    return `<div class="ebar"><div class="tabs seven">${tb('skin', '風格')}${tb('mod', '櫃子')}${tb('prop', '花飾')}${tb('wall', '牆面')}${tb('floor', '地板')}<button data-a="undo" ${U.undo.length ? '' : 'disabled style="opacity:.4"'}>復原</button><button class="on" data-a="done">完成</button></div><div class="row" data-k="e${t}">${row}</div></div>`;
  }
  const snap = () => { U.undo.push(JSON.stringify([st.mods.map((m) => [m.id, m.cell, m.c, m.px, m.py, m.z]), st.wall, st.floor, st.props, st.skin || 0, st.skF])); if (U.undo.length > 30) U.undo.shift(); };
  function pt(svg, e) { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; }
  const thing = (id) => S.by(st.mods, id) || S.by(st.props, id), elOf = (o) => $(o.x != null ? `.prop[data-p="${o.id}"]` : `.mod[data-m="${o.id}"]`);
  const placed = () => st.mods.filter((m) => m.cell != null).concat(st.props), spots = () => Object.fromEntries(placed().map((o) => [o.id, S.roomCss(o, y0)]));
  const stash = (o) => { if (o.x != null) st.props = st.props.filter((p) => p !== o); else S.store(o); };
  function glide(from) { if (calm) return; placed().forEach((o) => { const a = from[o.id], g = elOf(o), b = S.roomCss(o, y0); if (!g || !g.animate || a === b) return; if (!a) g.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 }); else g.animate([{ transform: a }, { transform: b }], { duration: 320, easing: 'cubic-bezier(.25,1.15,.4,1)' }); }); }
  // 依站的位置決定前後：插在第一個站得比較前面的東西之前
  function depth(el, b) { const r = $('#room'); let n = r.firstElementChild; while (n && (n === el || +n.dataset.b <= b)) n = n.nextElementSibling; el.dataset.b = b; if (el.parentNode !== r || el.nextElementSibling !== n) r.insertBefore(el, n); }
  function drawSel(o = U.edit && U.sel && thing(U.sel)) {
    const g = $('#gs'); if (!g) return; if (!o || (o.x == null && o.cell == null)) { g.innerHTML = ''; return; }
    const [x, y, z] = S.spot(o), [w, h] = o.x != null ? S.propSize(o.t) : [S.modW(o), 140], l = x - (w * z) / 2, t = y0 + y - h * z, hx = S.clamp(l + w * z, 14, 376);
    g.innerHTML = `<rect x="${l}" y="${t}" width="${w * z}" height="${h * z}" rx="8" fill="none" stroke="#9c4a5e" stroke-width="1.6" stroke-dasharray="5 4" pointer-events="none"/><g class="rh" style="cursor:nwse-resize"><circle cx="${hx}" cy="${t}" r="20" fill="transparent"/><circle cx="${hx}" cy="${t}" r="7.5" fill="#9c4a5e" stroke="#fff" stroke-width="2"/></g>`;
  }
  // ── 佈置：直接在店面上拖曳、縮放 ──
  function roomDown(e) {
    const svg = $('.scene svg'); if (!svg || !e.target.closest('.scene')) return; if (U.try != null) return; if (e.isPrimary) fing.clear();
    fing.set(e.pointerId, { x: e.clientX, y: e.clientY }); hold(svg, e);
    if (fing.size === 2) { const o = drag && drag.ro ? drag.ro : U.sel && thing(U.sel); if (!o) return; snap(); if (drag && drag.at) S.setSpot(o, ...drag.at); if (drag && drag.g) drag.g.classList.remove('drag'); $('.scene').classList.remove('dragging'); U.sel = o.id; drag = { ro: o, pinch: 1, d0: gap(), s0: S.spot(o)[2] }; return; }
    if (fing.size > 1) return;
    const p = pt(svg, e), s = U.sel && thing(U.sel);
    if (s && e.target.closest('.rh')) { snap(); const c = S.spot(s); drag = { ro: s, size: 1, svg, c: [c[0], y0 + c[1]], d0: Math.max(10, Math.hypot(p[0] - c[0], p[1] - y0 - c[1])), s0: c[2] }; return; }
    const g = e.target.closest('.mod,.prop'); if (!g) { if (U.sel) { U.sel = null; render(); } return; }
    const o = thing(+(g.dataset.m || g.dataset.p)), c = S.spot(o); drag = { ro: o, g, svg, dx: p[0] - c[0], dy: p[1] - c[1], sx: e.clientX, sy: e.clientY, on: false };
  }
  function roomMove(e) {
    const o = drag.ro; if (drag.pinch || drag.size) {
      if (drag.pinch) { if (fing.size !== 2) return; S.setSize(o, (drag.s0 * gap()) / drag.d0); } else { const p = pt(drag.svg, e); S.setSize(o, (drag.s0 * Math.hypot(p[0] - drag.c[0], p[1] - drag.c[1])) / drag.d0); }
      elOf(o).setAttribute('transform', S.roomTf(o, y0)); drawSel(o); return;
    }
    if (!drag.on) { if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 7) return; drag.on = true; drag.g.classList.add('drag'); $('.scene').classList.add('dragging'); }
    const p = pt(drag.svg, e), t = { ...o }; S.setSpot(t, p[0] - drag.dx, p[1] - drag.dy); const c = S.spot(t); drag.at = [c[0], c[1]]; drag.css = S.roomCss(t, y0);
    drag.g.setAttribute('transform', S.roomTf(t, y0)); if (o.t !== 'rug') depth(drag.g, c[1]); drawSel(t);
    $('.ebar').classList.toggle('take', e.clientY > $('.ebar').getBoundingClientRect().top);
    if (o.x == null) { const q = S.dropPlan(st, o, c[0], c[1]), on = q.cell != null ? S.cellsOf(q.cell, S.MODS[o.t].w) : q.o && q.o.px == null ? S.cellsOf(q.o.cell, S.MODS[q.o.t].w) : []; app.querySelectorAll('.cell').forEach((k) => k.classList.toggle('ok', on.includes(+k.dataset.c))); }
  }
  let tapO = 0;
  function roomEnd(e, d) {
    const o = d.ro; if (d.pinch || d.size) { snd('soft'); save(); render(); return; }
    if (!d.on) {
      const now = Date.now(), dbl = tapO === o.id && now - tapT < 350; tapO = o.id; tapT = now;
      if (dbl && o.x != null) { tapT = 0; U.sel = o.id; A.pflip(); return; }
      U.sel = !d.lp && U.sel === o.id ? null : o.id; render(); return;
    }
    const from = spots(); from[o.id] = d.css; snap(); U.sel = o.id;
    if (e.clientY > $('.ebar').getBoundingClientRect().top) { stash(o); U.etab = o.x != null ? 'prop' : 'mod'; U.sel = null; toast(o.x != null ? S.prop(o.t).name + '收進倉庫' : S.MODS[o.t].name + '收進倉庫，擺設會保留'); }
    else if (o.x != null) S.setSpot(o, ...d.at); else S.dropMod(st, o, ...d.at);
    snd('drop'); save(); render(); glide(from);
  }
  // 放下物品：輕輕壓一下再彈回來；聲音跟材質走
  const matSnd = (o) => { if (!o) return 'drop'; if (o.k === 'p') { const p = S.prod(st, o.id); return p && p.kind === 'cloth' ? 'cloth' : p && p.type === 'sachet' ? 'cloth' : 'glass'; } return o.k === 'doll' ? 'cloth' : o.k === 'f' || ['vase', 'frame', 'mirror'].includes(o.id) ? 'glass' : 'drop'; };
  function settle() { const g = $(`.zoom .it[data-i="${U.zi}"]`), t = g && g.getAttribute('transform'); if (!g || calm || !t) return; const t0 = performance.now(), go = (n) => { if (!g.isConnected || (drag && drag.z)) return; const q = S.clamp((n - t0) / 340, 0, 1), k = Math.sin(q * Math.PI * 2.2) * (1 - q) * 0.09; g.setAttribute('transform', q < 1 ? `${t} scale(${(1 + k).toFixed(3)} ${(1 - k).toFixed(3)})` : t); if (q < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }
  let drag = null, tapT = 0, tapI = -1, quiet = 0;
  const fing = new Map(); // 放大畫面上的手指
  // 畫面重畫時手指不會斷：抓在不會被換掉的外框上
  function hold(el, e) { try { el.setPointerCapture(e.pointerId); } catch (x) { /* 抓不住也能拖 */ } }
  const zsnap = () => { U.zu.push(JSON.stringify({ i: Object.fromEntries(st.mods.map((m) => [m.id, m.items])), d: st.deco, m: st.money })); if (U.zu.length > 30) U.zu.shift(); const b = $('[data-a="zundo"]'); if (b) b.disabled = false; };
  const SMIN = 0.6, SMAX = 1.8;
  const gap = () => { const [a, b] = [...fing.values()]; return Math.max(12, Math.hypot(a.x - b.x, a.y - b.y)); };
  function zoomDown(e) {
    const svg = $('.zoom svg'), m = S.by(st.mods, U.zoom), p = pt(svg, e), it = e.target.closest('.it'), hd = e.target.closest('.hd');
    if (e.isPrimary) fing.clear();
    fing.set(e.pointerId, { x: e.clientX, y: e.clientY }); hold(svg, e); e.preventDefault();
    if (fing.size === 2 && m.items[U.zi]) { zsnap(); drag = { z: 'pinch', d0: gap(), s0: m.items[U.zi].s || 1 }; quiet = Date.now(); return; }
    if (fing.size > 1) return;
    if (hd) { zsnap(); const o = m.items[U.zi], c = itemXY(m, o); drag = { z: 'size', svg, c, d0: Math.max(4, Math.hypot(p[0] - c[0], p[1] - c[1])), s0: o.s || 1 }; quiet = Date.now(); return; }
    if (!it) { drag = { z: 'swipe', sx: e.clientX, sy: e.clientY }; return; }
    const i = +it.dataset.i, o = m.items[i], now = Date.now(), xy = itemXY(m, o);
    const dbl = tapI === i && now - tapT < 350; tapT = now; tapI = i; quiet = now; U.zi = i;
    if (dbl) { zsnap(); o.flip = !o.flip; tapT = 0; save(); }
    drag = { z: 'move', svg, dx: p[0] - xy[0], dy: p[1] - xy[1], sx: e.clientX, sy: e.clientY, on: false }; zoomDraw();
  }
  const itemXY = (m, o) => [o.x, S.MODS[m.t].sh[o.sh][0] + (o.dy || 0)];
  function setSize(v) { const o = S.by(st.mods, U.zoom).items[U.zi]; if (o) { o.s = Math.round(S.clamp(v, SMIN, SMAX) * 100) / 100; zoomDraw(); } }
  function zoomMove(e) {
    if (drag.z === 'swipe') return;
    if (drag.z === 'tray') {
      const up = drag.sy - e.clientY; if (up < 14 || up < Math.abs(e.clientX - drag.sx)) return;
      const n = st.mods.reduce((a, q) => a + q.items.length, 0), v = drag.v; drag = null; quiet = Date.now(); A.zadd(v, true);
      const m = S.by(st.mods, U.zoom), svg = $('.zoom svg'); if (U.zi < 0 || (st.mods.reduce((a, q) => a + q.items.length, 0) <= n && !v.startsWith('doll'))) return;
      hold(svg, e); const o = m.items[U.zi], h = S.MODS[m.t].sh[o.sh][3] === 'hang';
      drag = { z: 'move', fresh: true, svg, dx: 0, dy: o.k === 'doll' ? -44 : h ? 14 : -12, sx: -99, sy: -99, on: false };
    }
    const m = S.by(st.mods, U.zoom), o = m.items[U.zi]; if (!o) return; quiet = Date.now();
    if (drag.z === 'pinch') { if (fing.size === 2) setSize((drag.s0 * gap()) / drag.d0); return; }
    const p = pt(drag.svg, e);
    if (drag.z === 'size') { setSize((drag.s0 * Math.hypot(p[0] - drag.c[0], p[1] - drag.c[1])) / drag.d0); return; }
    if (!drag.on) { if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 4) return; drag.on = true; tapT = 0; if (!drag.fresh) zsnap(); m.items.splice(U.zi, 1); m.items.push(o); U.zi = m.items.length - 1; }
    S.slide(st, m, o, p[0] - drag.dx, p[1] - drag.dy); zoomDraw();
    drag.out = e.clientY > $('.zoom').getBoundingClientRect().bottom + 8; $('.full').classList.toggle('away', drag.out);
  }
  app.addEventListener('pointerdown', (e) => {
    if (U.scr === 'flo' && floDown(e)) return;
    const f = e.target.closest('#flask'); if (f) { drag = { flask: 1, x: e.clientX, y: e.clientY }; hold(f, e); return; }
    if (U.zoom) { if (e.target.closest('.zoom')) zoomDown(e); else { const b = e.target.closest('[data-a="zadd"]'); if (b) drag = { z: 'tray', v: b.dataset.v, sx: e.clientX, sy: e.clientY }; } return; }
    if (U.edit) roomDown(e);
  });
  let lp = 0, lpAt = null;
  app.addEventListener('pointerdown', (e) => {
    const g = e.target.closest('.scene .mod'); clearTimeout(lp); if (!g || U.edit || U.zoom || st.phase === 'open') return;
    const id = +g.dataset.m, x = e.clientX, y = e.clientY, pid = e.pointerId; lpAt = [x, y];
    lp = setTimeout(() => {
      quiet = Date.now() + 600; A.edit(); const h = $(`.mod[data-m="${id}"]`), svg = h.ownerSVGElement, p = pt(svg, e), o = S.by(st.mods, id), xy = S.spot(o); fing.clear(); fing.set(pid, { x, y });
      drag = { ro: o, g: h, svg, dx: p[0] - xy[0], dy: p[1] - xy[1], sx: x, sy: y, on: false, lp: true }; drawSel(o); hold(svg, { pointerId: pid }); snd('tap');
    }, 420);
  });
  window.addEventListener('pointerup', () => clearTimeout(lp)); window.addEventListener('pointercancel', () => clearTimeout(lp));
  window.addEventListener('pointermove', (e) => {
    if (lpAt && Math.hypot(e.clientX - lpAt[0], e.clientY - lpAt[1]) > 9) clearTimeout(lp);
    if (fing.has(e.pointerId)) fing.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!drag) return;
    if (drag.fl) return floMove(e);
    if (drag.ro) return roomMove(e);
    if (drag.z) return zoomMove(e);
    if (drag.flask) { const d = Math.hypot(e.clientX - drag.x, e.clientY - drag.y); drag.x = e.clientX; drag.y = e.clientY; stir(d / 9); return; }
  });
  function endDrag(e) {
    fing.delete(e.pointerId);
    if (!drag) return; const d = drag; drag = null; if (d.fl) return floEnd(e, d);
    if (d.ro) return roomEnd(e, d);
    if (d.z === 'swipe') { const x = e.clientX - d.sx; if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(e.clientY - d.sy) * 1.5) { quiet = Date.now(); A.znext(x < 0 ? 1 : -1); } return; }
    if (d.z === 'tray') return;
    if (d.z) { quiet = Date.now(); const it = S.by(st.mods, U.zoom).items[U.zi]; if (d.out) A.zdel(); save(); zoomDraw(); if (!d.out && d.on && it) { snd(matSnd(it)); settle(); } return; }
    if (d.flask) return;
  }
  window.addEventListener('pointerup', endDrag); window.addEventListener('pointercancel', endDrag);

  // ── 櫃子放大 ──
  function zoomView() {
    const m = S.by(st.mods, U.zoom), d = S.MODS[m.t];
    const tabs = [['p', '商品'], ['d', '擺飾']].concat(d.doll ? [['doll', `店員 ${S.onDuty(st).length}／${S.CREW_MAX}`]] : []);
    if (!tabs.some((t) => t[0] === U.ztab)) U.ztab = 'p';
    let row = '';
    if (U.ztab === 'p') row = st.prods.map((p) => chip('zadd', 'p:' + p.id, S.prodSvg(p), esc(p.name.slice(0, 6)), { n: p.stock })).join('') || '<p style="margin:auto">還沒有商品，先去調香或裁縫</p>';
    else if (U.ztab === 'd') row = S.floLeft(st).map((id) => chip('zadd', 'f:' + id, S.floIcon(st.flo[id]), esc(st.flo[id].n.slice(0, 6)), { sub: '花架' })).join('') + chip('go', 'flo', '<svg viewBox="0 0 28 28" fill="none" stroke="#9c4a5e" stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"><path d="' + NAV.find((n) => n[0] === 'flo')[2] + '"/></svg>', '去插花') + S.DECOS.filter((x) => !x.gift || S.decoLeft(st, x.id)).sort((a, b) => !!b.gift - !!a.gift).map((x) => { const n = S.decoLeft(st, x.id); return chip('zadd', 'd:' + x.id, S.decoSvg(x.id), x.name, { sub: S.L(st) < x.lv ? 'Lv ' + x.lv : n ? '有 ' + n + ' 個' : money(x.price), off: S.L(st) < x.lv || (!n && st.money < x.price) }); }).join('');
    else { const on = S.onDuty(st); row = Object.keys(S.DOLLS).sort((a, b) => on.includes(b) - on.includes(a)).map((k) => chip('zadd', 'doll:' + k, S.dollSvg(S.DOLLS[k].sp, st.wear[k], { only: 1 }), S.DOLLS[k].name, { sub: on.includes(k) ? '上班中' : S.DOLLS[k].job, on: on.includes(k) })).join(''); }
    return `<section class="full"><div class="head"><button class="arr" data-a="znext" data-v="-1" aria-label="上一個櫃子">‹</button><b>${d.name}</b><button class="arr" data-a="znext" data-v="1" aria-label="下一個櫃子">›</button><span style="flex:1"></span><button class="pill" data-a="zundo" ${U.zu.length ? '' : 'disabled'}>復原</button><button class="pill p" data-a="zdone">完成</button></div><div class="zoom"><svg viewBox="-2 -4 ${(d.w === 2 ? 246 : 122) + 4} 146"></svg></div>
      <div class="hint">拖曳移動　雙指或拉圓點縮放　點兩下翻轉　往下拖收回</div>
      <div class="tabs">${tabs.map((x) => `<button data-a="ztab" data-v="${x[0]}" class="${U.ztab === x[0] ? 'on' : ''}">${x[1]}</button>`).join('')}</div><div class="row" style="flex:0 0 82px" data-k="z${U.ztab}">${row}</div></section>`;
  }
  function zoomDraw() { const s = $('.zoom svg'); if (s) s.innerHTML = (S.has && S.has('hall') ? S.ph.use(S.hallBigOf(st), (S.MODS[S.by(st.mods, U.zoom).t].w === 2 ? 123 : 61) - 175, 114 - 622 * S.HLINE, 350, 622) : '') + S.modSvg(st, S.by(st.mods, U.zoom), U.zi); }

  // ── 調香 ──
  const STEP = ['選香材', '調和', '裝瓶', '命名上架'];
  function craftView() {
    const c = C, total = c.r.reduce((a, b) => a + b, 0), all = !!(c.mats[1] && c.mats[2]); // 中調、後調一定要有；前調可以不放
    const in2 = (i) => [c.mats[i], c.x[i]].filter(Boolean), two = (ids) => (ids.length < 2 ? S.matSvg(ids[0]) : `<svg viewBox="0 0 72 40" aria-hidden="true">${ids.map((id, k) => `<g transform="translate(${k * 34} 1) scale(.95)">${S.matSvg(id).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '')}</g>`).join('')}</svg>`); // 上面三格：兩種並排
    const names = (ids) => ids.map((id) => S.mat(id).name).join('＋'), inner = (id) => S.matSvg(id).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
    const pair = (ids) => (ids.length < 2 ? S.matSvg(ids[0]) : `<svg viewBox="0 0 40 40" aria-hidden="true"><g transform="translate(0 0) scale(.68)">${inner(ids[0])}</g><g transform="translate(13 13) scale(.68)">${inner(ids[1])}</g></svg>`); // 調和那一列：兩種香材疊成一格
    const brief = (ids) => (names(ids).length <= 7 ? names(ids) : ids.map((id) => S.mat(id).name).sort((a, b) => a.length - b.length)[0] + '等2種');
    let b = '', ok = false;
    if (c.step === 0) {
      const mine = in2(c.note), cid = mine.includes(c.seen) ? c.seen : mine[mine.length - 1], cur = cid && S.mat(cid); ok = all;
      const lab = (i) => { const ids = in2(i); return !ids.length ? S.NOTES[i] + (i ? '' : '　可不放') : ids.length === 1 ? S.NOTES[i] + '　' + names(ids) : names(ids).length <= 8 ? names(ids) : S.NOTES[i] + '　2 種'; };
      b = `<div class="pad"><div class="grid g3">${[0, 1, 2].map((i) => chip('note', i, in2(i).length ? two(in2(i)) : '<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="13" fill="none" stroke="#d9a6ad" stroke-dasharray="4 3"/></svg>', lab(i), { on: c.note === i })).join('')}</div>
        <h3>${S.NOTES[c.note]}<small>${S.NOTE_INFO[c.note]}</small></h3>
        <div class="grid g5 tall">${S.MATS.filter((m) => S.inTier(m, c.note)).sort((a, b) => (a.note !== c.note) - (b.note !== c.note)).map((m) => chip('mat', m.id, S.matSvg(m.id), S.L(st) < m.lv ? 'Lv ' + m.lv : m.name, { on: mine.includes(m.id), off: S.L(st) < m.lv })).join('')}</div>
        <h3>${cur ? cur.name + '<small>' + cur.kind + '．' + cur.fam + (cur.also != null ? '．' + S.NOTES[Math.min(cur.note, cur.also)] + '或' + S.NOTES[Math.max(cur.note, cur.also)] + '都能放' : '') + '</small>' : '香材介紹'}</h3><div class="info">${cur ? cur.info : '每一段可以放一到兩種香材，再點一次就拿掉。' + (c.note ? '' : '前調可以不放。')}</div></div>`;
    } else if (c.step === 1) {
      ok = total === 10 && c.stir >= 100;
      const ideal = c.mats[0] ? S.IDEAL : S.IDEAL0;
      const rows = [2, 1, 0].map((i) => { if (!c.mats[i]) return `<div class="drop" style="opacity:.55"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="13" fill="none" stroke="#d9a6ad" stroke-dasharray="4 3"/></svg><span>不放${S.NOTES[i]}<small>一開始就聞到中調</small></span><i></i><b></b></div>`; const ids = in2(i), m = S.mat(ids[0]); return `<div class="drop">${pair(ids)}<span>${brief(ids)}<small>${S.NOTES[i]}　建議 ${ideal[i][0]}～${ideal[i][1]} 成</small></span><input type="range" class="sl" data-i="${i}" min="0" max="10" step="1" value="${c.r[i]}" style="--c:${m.color};--p:${c.r[i] * 10}%" aria-label="${names(ids)}比例"><b id="rb${i}">${c.r[i]} 成</b></div>`; }).join('');
      b = `<div class="flask" id="flask">${flask()}</div><div class="pad" style="padding-top:0"><div class="info" style="text-align:center" id="tip">${mixTip()}</div>${rows}
        <div class="ax" id="ax">${axes()}</div></div>`;
    } else if (c.step === 2) {
      ok = true; const t = S.by(S.TYPES, c.type), spray = c.type === 'perfume' || c.type === 'edp', o = (extra) => Object.assign({ kind: 'scent' }, c, S.flat(c), extra);
      const vw = (x) => S.prodSvg(o(x));
      b = `<div class="flask" style="height:150px">${S.prodSvg(o())}</div><div class="pad" style="padding-top:0"><div class="grid g5">${S.TYPES.map((x) => chip('type', x.id, '', x.name, { on: c.type === x.id, off: S.L(st) < x.lv, sub: S.L(st) < x.lv ? 'Lv ' + x.lv : '香料 ' + x.oil + '%' })).join('').replace(/class="chip/g, 'style="height:44px;justify-content:center" class="chip')}</div>
        <h3>${t.name}<small>${t.info}</small></h3>
        ${spray ? `<h3>瓶型</h3><div class="grid g4">${S.BOTTLES.map((n, i) => chip('bottle', i, vw({ bottle: i }), '', { on: c.bottle === i })).join('')}</div><h3>瓶蓋</h3><div class="grid" style="grid-template-columns:repeat(6,minmax(0,1fr))">${S.CAPS.map((n, i) => chip('cap', i, vw({ cap: i }), '', { on: c.cap === i })).join('')}</div>` : ''}
        <h3>緞帶</h3><div class="sws" style="padding:4px" data-k="rb">${S.COLORS.map((q) => `<button class="sw ${c.ribbon === q.id ? 'on' : ''}" data-a="ribbon" data-v="${q.id}" aria-label="${q.name}" style="background:${q.hex}"></button>`).join('')}</div>
        <h3>標籤</h3><div class="seg">${S.LABELS.map((n, i) => `<button data-a="label" data-v="${i}" class="${c.label === i ? 'on' : ''}" style="font-size:13px">${n}</button>`).join('')}</div></div>`;
    } else {
      ok = true; const f = S.flat(c), p = S.mkScent(Object.assign({}, c, f)), t = S.by(S.TYPES, c.type), oil = (t.ml * t.oil) / 100;
      b = `<div class="flask" style="height:130px">${S.prodSvg(p)}</div><div class="pad" style="padding-top:0"><h3>名字</h3><input type="text" id="nm" maxlength="12" value="${esc(c.name)}" aria-label="商品名稱">
        <h3>每份 ${t.ml} ml 的配方<small>${S.family(f.mats, f.r)}</small></h3><div style="font-size:14px;line-height:1.6">${f.mats.map((id, i) => `<span style="white-space:nowrap">${S.mat(id).name} ${((oil * f.r[i]) / 10).toFixed(1)} ml</span>`).reverse().join('、')}<br>${t.mix} ${(t.ml - oil).toFixed(1)} ml（香料共 ${t.oil}%）</div>
        <h3>定價<small>每份成本 ${money(p.cost)}</small></h3>${priceSeg(p, c.price, 'cprice')}</div>`;
    }
    const p4 = c.step === 3 && S.mkScent(Object.assign({}, c, S.flat(c)));
    return `<div class="steps">${STEP.map((s, i) => `<i class="${c.step === i ? 'on' : ''}">${s}</i>`).join('')}</div>${b}<div class="foot"><button class="pill" data-a="cback" ${c.step ? '' : 'disabled'}>上一步</button><button class="pill p" data-a="cnext" ${ok ? '' : 'disabled'}>${c.step === 3 ? '做 6 份　' + money(S.batchCost(p4)) : '下一步'}</button></div>`;
  }
  function mixTip() {
    const c = C, f = S.flat(c), left = 10 - c.r.reduce((a, b) => a + b, 0), bal = S.balance(f.mats, f.r, f.t);
    return left ? `滑動滴入香料：先後調定底，再中調，最後前調<br>還差 ${left} 成` : c.stir < 100 ? '在量杯上畫圈，把香料攪勻<br>' + bal.tip : S.family(f.mats, f.r) + '<br>' + bal.tip;
  }
  const axes = () => { const q = S.flat(C), f = S.feel(q.mats, q.r), any = C.r.some(Boolean); return S.AXES.map((a, i) => `<span>${a}<div><i style="width:${any ? Math.min(100, f[i] * 28) : 0}%;background:${S.AXIS_COLOR[i]}"></i></div></span>`).join(''); };
  // 滑桿：滿 10 成就滑不動，要先把別的調少
  function pour(el) {
    const i = +el.dataset.i, rest = 10 - C.r.reduce((a, b, k) => a + (k === i ? 0 : b), 0), v = Math.min(+el.value, rest);
    if (+el.value > rest) { el.value = v; if (v === C.r[i]) toast('已經滿 10 成，先把別的調少一點'); }
    if (v !== C.r[i]) { C.r[i] = v; C.stir = 0; snd('liquid'); }
    el.style.setProperty('--p', v * 10 + '%'); $('#rb' + i).textContent = v + ' 成'; $('#flask').innerHTML = flask(); $('#tip').innerHTML = mixTip(); $('#ax').innerHTML = axes(); $('[data-a="cnext"]').disabled = true;
  }
  const priceSeg = (p, cur, a) => `<div class="seg">${[1, 0, 2].map((i) => `<button data-a="${a}" data-v="${i}" class="${cur === i ? 'on' : ''}">${['剛好', '親民', '精品'][i]}<br>${money(S.priceOf(Object.assign({}, p, { price: i })))}</button>`).join('')}</div>`;
  function flask() {
    const c = C, fl = S.flat(c), total = c.r.reduce((a, b) => a + b, 0), col = S.scentColor(fl.mats, fl.r), h = total * 8.6, y = 122 - h, a = c.ang, done = c.stir / 100;
    let sw = ''; for (let i = 0; i < 5; i++) { const q = a + i * 1.26; sw += `<ellipse cx="${100 + Math.cos(q) * 26}" cy="${122 - h / 2 + Math.sin(q) * h * 0.24}" rx="${10 - done * 6}" ry="${4 - done * 2}" fill="${i % 2 ? '#fff' : S.dk(col, 0.2)}" opacity="${0.55 * (1 - done) + 0.1}"/>`; }
    if (S.has && S.has('beaker')) { // 霧玻璃量杯：液體用「相乘」疊上去，看起來在杯子裡
      const l = 68.4, r = 137.4, m = (l + r) / 2, R = (r - l) / 2, ty = 121 - total * 9.2;
      let s2 = ''; for (let i = 0; i < 4; i++) { const q = a + i * 1.57; s2 += `<path d="M${m + Math.cos(q) * 27} ${ty + Math.sin(q) * 3.4}Q${m + Math.cos(q + 0.7) * 24} ${ty + Math.sin(q + 0.7) * 5} ${m + Math.cos(q + 1.2) * 12} ${ty + Math.sin(q + 1.2) * 2.2}" fill="none" stroke="${i % 2 ? '#fff' : S.dk(col, 0.22)}" stroke-width="${2.6 - done * 1.6}" stroke-linecap="round" opacity="${0.7 * (1 - done) + 0.12}"/>`; }
      const rod = `<path d="M${m + Math.cos(a) * 16} ${total ? ty + 4 : 110}L${128 + Math.cos(a) * 5} -2" stroke="#fdf8ee" stroke-width="4.4" stroke-linecap="round"/><path d="M${m + Math.cos(a) * 16 + 1.2} ${total ? ty + 4 : 110}L${129.2 + Math.cos(a) * 5} -2" stroke="#d9bd8a" stroke-width="1.3" stroke-linecap="round"/>`;
      return `<svg viewBox="30 -4 140 138"><defs><linearGradient id="lq" x2="1"><stop stop-color="${S.dk(col, 0.12)}"/><stop offset=".28" stop-color="${S.lt(col, 0.18)}"/><stop offset=".7" stop-color="${col}"/><stop offset="1" stop-color="${S.dk(col, 0.16)}"/></linearGradient></defs><ellipse cx="${m}" cy="125" rx="50" ry="6" fill="#6b3a4622"/>${S.ph.use(S.ph.plain('beaker'), 57.4, 4, 85.3, 124)}${total ? `<g style="mix-blend-mode:multiply"><path d="M${l} ${ty}V114Q${l + 2} 121 ${m} 124.4Q${r - 2} 121 ${r} 114V${ty}Z" fill="url(#lq)" opacity=".86"/></g><ellipse cx="${m}" cy="${ty}" rx="${R}" ry="5.6" fill="${S.lt(col, 0.42)}"/><ellipse cx="${m}" cy="${ty}" rx="${R}" ry="5.6" fill="none" stroke="#fff" stroke-width=".8" opacity=".7"/>${s2}<path d="M74 ${ty + 9}V110" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="${total > 2 ? 0.45 : 0}"/>` : ''}${rod}${done >= 1 ? '<path d="M88 -1l1.4 4 4 1.4 -4 1.4 -1.4 4 -1.4 -4 -4 -1.4 4 -1.4ZM150 34l1.2 3.4 3.4 1.2 -3.4 1.2 -1.2 3.4 -1.2 -3.4 -3.4 -1.2 3.4 -1.2Z" fill="#d9b777"/>' : ''}</svg>`;
    }
    return `<svg viewBox="30 0 140 136"><ellipse cx="100" cy="128" rx="54" ry="6" fill="#ecd6d2"/><path d="M60 ${y}H140V116Q140 124 132 124H68Q60 124 60 116Z" fill="${col}"/>${total ? `<ellipse cx="100" cy="${y}" rx="40" ry="5" fill="${S.lt(col, 0.4)}"/>${sw}` : ''}<path d="M56 24H144L140 32V116Q140 124 132 124H68Q60 124 60 116V32Z" fill="#ffffff44" stroke="#b9969a" stroke-width="2.4" stroke-linejoin="round"/><path d="M60 104H70M60 82H74M60 60H70M60 38H74" stroke="#b9969a" stroke-width="1.4"/><path d="M${106 + Math.cos(a) * 14} ${Math.max(60, 110 - Math.sin(a) * 5)}L${126 + Math.cos(a) * 9} 4" stroke="#d9c3a0" stroke-width="5" stroke-linecap="round"/>${done >= 1 ? '<path d="M84 18Q78 10 86 4M104 16Q98 8 106 2" stroke="#d9a6ad" stroke-width="2" fill="none" stroke-linecap="round"/>' : ''}</svg>`;
  }
  function stir(n) {
    if (C.step !== 1 || C.r.reduce((a, b) => a + b, 0) < 10) return;
    if (Math.floor((C.stir + n) / 12) > Math.floor(C.stir / 12) && C.stir < 100) snd('liquid'); const was = C.stir; C.stir = Math.min(100, C.stir + n); C.ang += n / 12;
    if (was < 100 && C.stir >= 100) { snd('ok'); render(); } else $('#flask').innerHTML = flask();
  }

  // ── 款式、花色、顏色挑選（裁縫和衣櫃共用）──
  function picker(slot, w, none) {
    const f = w ? w[1] : 'plain', c = w ? w[2] : 'rose';
    return `<div class="tabs" data-k="slot" style="padding-top:6px">${S.SLOTS.map((s) => `<button data-a="slot" data-v="${s.id}" class="${slot === s.id ? 'on' : ''}">${s.name}</button>`).join('')}</div>
      <div class="row" style="flex:0 0 78px" data-k="st${slot}">${none ? chip('style', '', '<svg viewBox="0 0 40 40"><path d="M12 12L28 28M28 12L12 28" stroke="#c9a0a5" stroke-width="2"/></svg>', '不穿', { on: !w }) : ''}${S.STYLES.filter((s) => s.slot === slot).map((s) => chip('style', s.id, S.clothSvg([s.id, f, c]), s.name, { on: w && w[0] === s.id, off: S.L(st) < s.lv, sub: S.L(st) < s.lv ? 'Lv ' + s.lv : '' })).join('')}</div>
      <div class="sws" data-k="fab">${S.FABRICS.map((x) => `<button class="sw ${f === x.id ? 'on' : ''}" data-a="fabric" data-v="${x.id}" aria-label="${x.name}" ${S.L(st) < x.lv ? 'style="opacity:.35"' : ''}><svg viewBox="0 0 30 30"><rect width="30" height="30" fill="${S.fab(x.id, c)}"/></svg></button>`).join('')}</div>
      <div class="sws" data-k="col">${S.COLORS.map((x) => `<button class="sw ${c === x.id ? 'on' : ''}" data-a="color" data-v="${x.id}" aria-label="${x.name}" style="background:${x.hex}"></button>`).join('')}</div>`;
  }
  const wName = (w) => S.color(w[2]).name + (w[1] === 'plain' ? '' : S.by(S.FABRICS, w[1]).name) + S.style(w[0]).name;
  function sewView() {
    const w = W.w, base = { mary: 0 }, look = Object.assign({ shoe: ['mary', 'plain', 'choco'] }, ['top', 'outer'].includes(W.slot) ? { bottom: ['pleat', 'plain', 'cream'] } : W.slot === 'bottom' ? { top: ['tee', 'plain', 'white'] } : {}, { [W.slot]: w });
    const p = S.mkCloth({ style: w[0], fabric: w[1], color: w[2] });
    return `<div class="stage room" ${S.has && S.has('boudoir') ? `style="background-image:url(${S.src('boudoir')})"` : ''}><div class="dw"><i class="sh"></i>${S.dollSvg('squirrel', look)}</div><div class="rib">做新衣服來賣</div><div class="ware"><i></i>${S.clothSvg(w)}<b>4 件</b><small>成本 ${money(p.cost * 4)}</small></div><div class="say"><b>${wName(w)}</b><span>每件成本 ${money(p.cost)}</span></div></div>${picker(W.slot, w)}<div class="foot"><button class="pill p" data-a="sewok">做 4 件，去定價</button></div>`;
  }
  const pearls = (n) => { const k = Math.max(1, Math.round(n / 20)); return `<span class="prl" aria-label="穿搭 ${n} 分">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= k ? 'on' : ''}"></i>`).join('')}</span>`; };
  function wearView() {
    const w = st.wear[U.doll], d = S.DOLLS[U.doll], r = S.lookScore(w), big = U.big;
    return `<div class="stage room ${big ? 'solo' : ''}" ${S.has && S.has('boudoir') ? `style="background-image:url(${S.src('boudoir')})"` : ''}><div class="dw" data-a="pat"><i class="sh"></i>${S.dollSvg(d.sp, w)}</div>
      ${big ? '' : `<div class="who">${Object.keys(S.DOLLS).map((k) => `<button data-a="doll" data-v="${k}" class="${U.doll === k ? 'on' : ''} ${S.onDuty(st).includes(k) ? 'duty' : ''}" aria-label="${S.DOLLS[k].name}${S.onDuty(st).includes(k) ? '（上班中）' : ''}">${S.dollSvg(S.DOLLS[k].sp, st.wear[k], { only: 1 })}</button>`).join('')}</div>
      <div class="side"><button class="pill" data-a="mixme">幫我搭</button><button class="pill" data-a="lsave">存穿搭</button><button class="pill" data-a="looks">穿搭簿</button></div>`}
      ${!big && S.canTuck(w) ? `<button class="pill eye2 tk" data-a="tuck">${S.tucked(w) ? '放外面' : '紮進去'}</button>` : ''}<button class="pill eye2" data-a="admire">${big ? '回到衣櫃' : '看全身'}</button>
      <div class="say"><b>${d.name}</b>${pearls(r.s)}<span>${U.say || r.say}</span></div></div>${big ? '' : picker(U.slot, w[U.slot], true)}`;
  }
  // 換裝、摸摸的亮片和愛心
  function sparkle(kind) {
    const b = $('.dw'); if (!b) return; let h = '';
    for (let i = 0; i < 14; i++) { const x = 12 + rnd() * 76, y = kind === 'heart' ? 8 + rnd() * 34 : 10 + rnd() * 78, z = 9 + rnd() * 13; h += `<svg class="sp" viewBox="-10 -10 20 20" style="left:${x}%;top:${y}%;width:${z}px;animation-delay:${(rnd() * 0.35).toFixed(2)}s">${kind === 'heart' ? S.ic.heart(0, 0, 7, ['#e6929f', '#d9a6ad', '#f6d5d2'][i % 3]) : `<path d="M0 -9Q1.4 -1.4 9 0Q1.4 1.4 0 9Q-1.4 1.4 -9 0Q-1.4 -1.4 0 -9Z" fill="${['#fff', '#f3dba6', '#f6d5d2'][i % 3]}"/>`}</svg>`; }
    b.insertAdjacentHTML('beforeend', `<div class="sps">${h}</div>`); b.classList.add(kind === 'heart' ? 'hop' : 'pop2'); setTimeout(() => { const q = $('.sps'); if (q) q.remove(); b.classList.remove('hop', 'pop2'); }, 1300);
  }
  function autoLook(no = []) {
    const has = (s) => S.STYLES.filter((x) => x.slot === s && x.lv <= S.L(st) && !no.includes(x.id)).map((x) => x.id), pk = (a) => a[Math.floor(rnd() * a.length)];
    const [a, b, c] = pk([['rose', 'cream', 'choco'], ['pink', 'white', 'berry'], ['lav', 'white', 'blue'], ['mint', 'cream', 'choco'], ['sky', 'white', 'blue'], ['berry', 'pink', 'cream'], ['peach', 'cream', 'choco'], ['lemon', 'white', 'sky']]);
    const fb = pk(S.FABRICS.filter((x) => x.lv <= S.L(st))).id, w = {};
    if (rnd() < 0.5) w.dress = [pk(has('dress')), fb, a]; else { w.top = [pk(has('top')), 'plain', b]; w.bottom = [pk(has('bottom')), fb, a]; }
    w.shoe = [pk(has('shoe')), 'plain', c]; if (rnd() < 0.7) w.hat = [pk(has('hat')), 'plain', rnd() < 0.5 ? a : c]; if (rnd() < 0.35) w.neck = [pk(has('neck')), 'plain', c]; if (rnd() < 0.5) w.bag = [pk(has('bag')), 'plain', c]; if (has('outer').length && rnd() < 0.3) w.outer = [pk(has('outer')), 'plain', c]; if (rnd() < 0.15) w.face = [pk(has('face')), 'plain', c];
    return w;
  }

  // ── 花藝：點花材就插進去；拖花頭移動、雙指縮放、點兩下翻面、拖出瓶外收回 ──
  const floFresh = () => ({ v: 'v2', s: [], sel: -1, tab: 'main', id: null, undo: [], name: '' });
  let B = floFresh(); // 正在插的這一盆
  const FT = [['vase', '花器'], ['main', '主花'], ['fill', '配花'], ['leaf', '葉材']];
  const floOld = () => (B.id ? st.flo[B.id] : null), floSnap = () => { B.undo.push(JSON.stringify([B.v, B.s])); if (B.undo.length > 40) B.undo.shift(); };
  function floView() {
    const row = B.tab === 'vase' ? S.VASES.map((v) => chip('fvase', v.id, S.pic('z_' + v.id), v.name, { on: B.v === v.id, off: S.L(st) < v.lv, sub: S.L(st) < v.lv ? 'Lv ' + v.lv : money(v.price) }))
      : S.FLOWERS.filter((f) => f.role === B.tab).map((f) => chip('fadd', f.id, S.pic('f_' + f.id), f.name, { off: S.L(st) < f.lv, sub: S.L(st) < f.lv ? 'Lv ' + f.lv : money(f.price), n: B.s.filter((q) => q[0] === f.id).length || '' }));
    const n = Object.keys(st.flo).length;
    return `<div class="stage room flo"><svg id="fsv" viewBox="0 0 200 272" preserveAspectRatio="xMidYMax meet"></svg><div class="rib">${B.id ? '重新插這一盆' : '插一盆，擺進店裡'}</div>
      <div class="side"><button class="pill" data-a="fauto">幫我插</button><button class="pill" data-a="fundo" ${B.undo.length ? '' : 'disabled'}>復原</button><button class="pill" data-a="frack">花架 ${n}</button></div><div class="say"></div></div>
      <div class="tabs four">${FT.map((x) => `<button data-a="ftab" data-v="${x[0]}" class="${B.tab === x[0] ? 'on' : ''}">${x[1]}</button>`).join('')}</div><div class="row" style="flex:0 0 84px" data-k="f${B.tab}">${row.join('')}</div>
      <div class="foot"><button class="pill" data-a="fclear" ${B.s.length || B.id ? '' : 'disabled'}>重來</button><button class="pill p" data-a="fdone" ${B.s.length ? '' : 'disabled'}>完成　${money(S.floCost(B, floOld()))}</button></div>`;
  }
  function floDraw() {
    const s = $('#fsv'); if (!s) return; const t = S.has('m_taster') ? S.ph.dyed('m_taster', 'cream') : null;
    s.innerHTML = (S.has('hall') ? S.ph.use(S.hallBigOf(st), -160, 262 - 924 * S.HLINE, 520, 924) : '') + (t ? `<ellipse cx="100" cy="258" rx="92" ry="12" fill="url(#shd)"/><svg x="-2" y="211.5" width="204" height="140" viewBox="0 58 122 84">${S.ph.use(t, ...S.MODFIT.taster)}</svg>` : '') + S.floSvg(B, B.sel);
    floSay();
  }
  function floSay() { const e = $('.flo .say'); if (!e) return; const r = S.floScore(B), f = B.s[B.sel] && S.flower(B.s[B.sel][0]); e.innerHTML = `<b>${B.s.length} 枝</b>${B.s.length ? pearls(r.s) : ""}<span>${f && f.word ? f.name + '：' + f.word : r.say}</span>`; }
  const floPt = (e) => pt($('#fsv'), e);
  function floDown(e) {
    if (layer.innerHTML) return false; const c = e.target.closest('[data-a="fadd"]'); if (c) { drag = { fl: 'tray', v: c.dataset.v, sx: e.clientX, sy: e.clientY }; return true; }
    const s = e.target.closest('#fsv'); if (!s) return false; if (e.isPrimary) fing.clear(); fing.set(e.pointerId, { x: e.clientX, y: e.clientY }); hold(s, e); e.preventDefault();
    if (fing.size === 2 && B.s[B.sel]) { floSnap(); drag = { fl: 'pinch', d0: gap(), s0: B.s[B.sel][3] }; return true; }
    if (fing.size > 1) return true;
    const g = e.target.closest('.fh'); if (!g) { if (B.sel >= 0) { B.sel = -1; floDraw(); } return true; }
    const i = +g.dataset.i, p = floPt(e), q = B.s[i], now = Date.now(); if (B.sel === i && tapI === 'f' + i && now - tapT < 350) { floSnap(); q[4] = q[4] ? 0 : 1; tapT = 0; snd('soft'); } else tapT = now; tapI = 'f' + i;
    B.sel = i; floDraw(); drag = { fl: 'move', dx: p[0] - q[1], dy: p[1] - q[2], sx: e.clientX, sy: e.clientY, on: false }; return true;
  }
  function floMove(e) {
    const d = drag;
    if (d.fl === 'tray') { const up = d.sy - e.clientY; if (up < 14 || up < Math.abs(e.clientX - d.sx)) return; drag = null; quiet = Date.now(); if (!floAdd(d.v, floPt(e))) return; hold($('#fsv'), e); drag = { fl: 'move', dx: 0, dy: 6, sx: -99, sy: -99, on: true, fresh: true }; return; }
    const q = B.s[B.sel]; if (!q) return;
    if (d.fl === 'pinch') { if (fing.size === 2) { q[3] = Math.round(S.clamp((d.s0 * gap()) / d.d0, 0.55, 1.6) * 100) / 100; floDraw(); } return; }
    if (!d.on) { if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 4) return; d.on = true; tapT = 0; floSnap(); }
    const p = floPt(e); q[1] = Math.round(S.clamp(p[0] - d.dx, 10, 190) * 2) / 2; q[2] = Math.round(S.clamp(p[1] - d.dy, 12, S.mouthY(B.v) + 30) * 2) / 2; S.floNudge($('#fsv'), B, B.sel);
    d.out = e.clientY > $('.flo.stage').getBoundingClientRect().bottom + 6; $('.main').classList.toggle('away', d.out);
  }
  function floEnd(e, d) {
    if (d.fl === 'tray') return; quiet = Date.now(); if (d.fl === 'move' && !d.on) return; const i = B.sel;
    if (d.out) { B.s.splice(i, 1); B.sel = -1; snd('soft'); render(); return toast('這一枝收回去了'); }
    render(); floBob(i); snd(d.fl === 'pinch' ? 'soft' : 'leaf');
  }
  // 插好那一下：花頭輕輕晃一晃
  function floBob(i) { const b = $(`.fh[data-i="${i}"] .bl`); if (!b || calm) return; const t0 = performance.now(), go = (n) => { if (!b.isConnected) return; const q = S.clamp((n - t0) / 620, 0, 1), k = Math.sin(q * Math.PI * 3.4) * (1 - q); b.setAttribute('transform', q < 1 ? `rotate(${(k * 9).toFixed(2)}) scale(${(1 + k * 0.05).toFixed(3)})` : ''); if (q < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); }
  function floAdd(id, p) {
    const f = S.flower(id); if (S.L(st) < f.lv) { toast(`店面 ${f.lv} 級開放`); return false; } if (B.s.length >= S.FMAX) { toast('瓶子插滿了，先收回幾枝'); return false; }
    const q = p || S.floSpot(B, id, rnd); if (S.floCost({ v: B.v, s: B.s.concat([[id]]) }, floOld()) > st.money) { toast('錢還不夠買這一枝'); return false; }
    floSnap(); B.s.push([id, q[0], S.clamp(q[1], 12, S.mouthY(B.v) + 30), 1, rnd() < 0.5 ? 1 : 0]); B.sel = B.s.length - 1; render(); if (!p) { floBob(B.sel); snd('leaf'); } return true;
  }
  function floRack() {
    const l = Object.keys(st.flo);
    box(`<h2>花架</h2>${l.length ? l.map((id) => { const a = st.flo[id], m = S.floAt(st, id); return `<div class="od fr">${S.floIcon(a)}<div><b style="font-weight:600">${esc(a.n)}</b><br><small>${S.floWord(a) || '自然的綠意'}</small><br><small>${m ? '擺在' + S.MODS[m.t].name + (m.cell == null ? '（倉庫）' : '') : '還在花架上'}</small></div><div class="btns"><button data-a="fredo" data-v="${id}">重新插</button>${m ? '' : `<button data-a="fput" data-v="${id}">擺出去</button>`}<button data-a="fdel" data-v="${id}">拆掉</button></div></div>`; }).join('') : '<p>插好的花會收在這裡。</p>'}${CLOSE}`);
  }

  // ── 帳本 ──
  function bookView() {
    const l = st.ledger, t = l[l.length - 1], ds = l.slice(-7), mx = Math.max(1, ...ds.map((d) => d.profit));
    const ps = st.prods.slice().sort((a, b) => b.on - a.on || (b.hist[b.hist.length - 1] || 0) - (a.hist[a.hist.length - 1] || 0));
    return `<div class="pad" data-k="book"><h3>${t ? '第 ' + t.day + ' 天結算' : '還沒開過店'}<small>成本＝賣出商品＋廣告＋花材</small></h3>
      <div class="big"><div>進帳<b>${money(t ? t.income : 0)}</b></div><div>成本<b>${money(t ? t.cost : 0)}</b></div><div class="hot">盈利<b>${money(t ? t.profit : 0)}</b></div></div>
      ${ds.length > 1 ? `<div class="days">${ds.map((d) => `<div>${money(d.profit)}<i style="height:${Math.max(2, (Math.max(0, d.profit) / mx) * 34)}px"></i>第 ${d.day} 天</div>`).join('')}</div>` : ''}
      <h3>商品<small>熱賣的多做，滯銷的打廣告或下架</small></h3>${ps.map((p) => {
        const h = p.hist, a = h[h.length - 1], b = h[h.length - 2], s = S.status(st, p), cmp = a == null ? '還沒開賣' : `賣 ${a} 件` + (b == null ? '' : a === b ? '，跟前一天一樣' : `，比前一天${a > b ? '多' : '少'} ${Math.abs(a - b)}`);
        return `<div class="pr">${S.prodSvg(p)}<div><div class="nm">${esc(p.name)}</div><small>${cmp}</small><small>${s === '滯銷' ? S.tip(st, p) : `售價 ${money(S.priceOf(p))}，每件賺 ${money(S.priceOf(p) - p.cost)}`}</small></div><div style="text-align:center"><span class="tag ${s}">${s}</span><small>庫存 ${p.stock}</small></div>
        <div class="btns"><button data-a="more1" data-v="${p.id}">多做 ${S.batch(p)}</button><button data-a="ad" data-v="${p.id}" ${p.ad ? 'disabled' : ''}>${p.ad ? '廣告剩 ' + p.ad + ' 天' : '廣告 $100'}</button><button data-a="off" data-v="${p.id}">${p.on ? '下架' : '重新上架'}</button><button data-a="pedit" data-v="${p.id}">調整</button></div></div>`;
      }).join('')}</div>`;
  }

  // ── 視窗 ──
  function ordersBox() {
    S.fillOrders(st, rnd); save();
    box(`<h2>委託</h2><p style="font-size:14px">沒有期限。交付可拿 1.8 倍價錢。</p>${st.orders.map((o, i) => {
      const ok = st.prods.filter((p) => S.orderOk(o, p));
      return `<div class="od">${S.dollSvg(o.sp || S.lookOf(o.who).sp, o.sp ? {} : S.lookOf(o.who).wear, { only: 1 })}<div><b style="font-weight:600">${o.who}</b><br>${o.text}${o.need ? `<br><small>${S.needOf(o).hint}</small>` : ''}</div><div class="btns"><button data-a="oskip" data-v="${i}">換一張</button>${ok.length ? `<button data-a="odo" data-v="${i}:${ok[0].id}" style="background:var(--deep);color:#fff">交付${esc(ok[0].name)}</button>` : `<button data-a="go" data-v="${o.kind === 'scent' ? 'craft' : 'sew'}">${o.kind === 'scent' ? '去調香' : '去裁縫'}</button>`}</div></div>`;
    }).join('')}<div class="foot"><button class="pill p" data-a="shut">關閉</button></div>`);
  }
  function notesBox() {
    const t = U.ntab || 'rec', tb = `<div class="tabs"><button data-a="ntab" data-v="rec" class="${t === 'rec' ? 'on' : ''}">配方　${st.found.length}／${S.RECIPES.length}</button><button data-a="ntab" data-v="reg" class="${t === 'reg' ? 'on' : ''}">熟客</button></div>`;
    const rec = () => S.RECIPES.map((r) => { const f = st.found.includes(r.name), lv = Math.max(...[r.t, r.m, r.b].map((x) => S.mat(x).lv)); return `<div class="rec">${S.matSvg(f || lv <= S.L(st) ? r.t : 'musk')}<span style="text-align:left">${f ? `${r.name}<br><small>${[r.t, r.m, r.b].map((x) => S.mat(x).name).join('、')}</small>` : `？？？<br><small>${lv > S.L(st) ? 'Lv ' + lv + ' 後可調' : '提示：前調是' + S.mat(r.t).name}</small>`}</span></div>`; }).join('') + '<p style="font-size:13px">遊戲是簡化的調香。現實中自己調，要查每種香材的安全用量。</p>';
    const reg = () => Object.keys(S.REGS).map((k) => {
      const r = (st.reg || {})[k] || { ch: 0 }, q = S.REGS[k], n = q.ch.length;
      if (!r.ch) return `<div class="rg off"><div class="pf">${S.dollSvg(q.sp, {}, { only: 1 })}</div><div><b>還不認識</b><small>有一天會推開店門</small></div></div>`;
      return `<div class="rg"><div class="pf">${S.dollSvg(q.sp, S.regWear(st, k), { only: 1 })}</div><div><b>${q.name}</b><small>${q.job}</small><div class="chs">${q.ch.map((c, i) => `<button data-a="reread" data-v="${k}:${i}" ${i < r.ch ? '' : 'disabled'}>${i < r.ch ? c.t : '……'}</button>`).join('')}</div>${r.ch >= n ? '<small>故事走到這裡，她還是會常來坐坐。</small>' : ''}</div></div>`;
    }).join('');
    box(`<h2>筆記</h2>${tb}<div class="nb">${t === 'rec' ? rec() : reg()}</div><div class="foot"><button class="pill p" data-a="shut">關閉</button></div>`);
  }
  // ── 晨間小報 ──
  function paperBox() {
    snd('page');
    const q = S.fillPaper(st, rnd), w = S.by(S.WEATHER, q.w), e = S.by(S.EVENTS, q.e), c = S.color(q.c), nx = st.next, pk = S.picks(st), k = S.regToday(st);
    if (!st.gos || st.gos.day !== st.day) st.gos = { day: st.day, t: S.gossip(st, rnd) };
    st.readDay = st.day; save();
    layer.innerHTML = `<div class="paper" role="dialog"><div class="mast"><small>香氛街　第 ${st.day} 號</small><h2>晨間小報</h2><small>${w.name}　一份 免費</small></div>
      <div class="wx">${S.wxSvg(w.id)}<p>${w.text}<br><b>${w.say}今天比較受歡迎</b></p></div>
      <h3>${e.head}</h3><p>${e.text}</p>
      <div class="cols"><div><h4>今日顏色</h4><div class="tc"><i style="background:${c.hex}"></i>${c.name}</div></div><div><h4>明天預告</h4><p>${S.by(S.WEATHER, nx.w).name}。${S.by(S.EVENTS, nx.e).head}</p></div></div>
      <h4>街談</h4>${st.gos.t.map((x) => `<p>${esc(x)}</p>`).join('')}${k ? `<p>${st.reg[k].ch ? S.REGS[k].name + '說今天會繞過來。' : '有位沒見過的客人，昨天在櫥窗前站了很久。'}</p>` : ''}
      ${pk.length ? `<div class="pks"><h4>今天適合主打</h4><div>${pk.map((p) => `<span>${S.prodSvg(p)}<small>${esc(p.name.slice(0, 7))}</small></span>`).join('')}</div></div>` : ''}
      <button class="pill p" data-a="shut">開始準備</button></div>`;
  }
  // ── 招呼客人：對話 → 挑商品 → 反應 ──
  let T = null;
  const bg = (n) => (S.has && S.has(n) ? ` style="background-image:url(${S.src(n)})"` : '');
  function talkBox() {
    const l = T.lines[T.i], last = T.i === T.lines.length - 1; T.at = performance.now() + (calm ? 0 : [...l].length * 32);
    layer.innerHTML = `<div class="talk ${T.i ? '' : 'in'}" role="dialog"${bg('salon')}><div class="sc">${T.sp ? S.dollSvg(T.sp, T.wear, { mood: T.mood }) : ''}${T.badge && last ? `<div class="bdg">${T.badge}</div>` : ''}</div><button class="tx" data-a="tnext"><b>${T.who}</b><span class="tw">${[...l].map((c, i) => `<em style="animation-delay:${i * 32}ms">${esc(c)}</em>`).join('')}</span><i>${last ? (T.end || '繼續') : '▾'}</i></button></div>`;
  }
  const tags = (p) => (p.kind === 'scent' ? S.topAxes(S.feel(p.mats, p.r)).map((i) => S.AXES[i]).join('．') : S.TAGS[S.style(p.style).tag] + '．' + S.color(p.color).name);
  function pickBox() {
    const n = S.needOf(T.ask), l = S.shelfList(st, n.kind), sel = T.pid && S.prod(st, T.pid);
    layer.innerHTML = `<div class="talk pick" role="dialog"><div class="ask"><div class="pf">${S.dollSvg(T.sp, T.wear, { only: 1 })}</div><p><b>${T.who}</b><br>${n.hint}</p></div>
      <div class="grid g3 pg">${l.map((p) => `<button data-a="tpick" data-v="${p.id}" class="pc ${T.pid === p.id ? 'on' : ''}">${S.prodSvg(p)}<span>${esc(p.name.slice(0, 7))}</span><small>${tags(p)}</small></button>`).join('') || `<p style="grid-column:1/-1">架上還沒有${n.kind === 'scent' ? '香氛' : '服飾'}</p>`}</div>
      <div class="foot">${T.ask.reg ? '<button class="pill" data-a="tno">今天還沒有</button>' : '<button class="pill" data-a="tkeep">記成委託</button>'}<button class="pill p" data-a="tgive" ${sel ? '' : 'disabled'}>推薦這款</button></div></div>`;
  }
  function setBox() {
    box(`<h2>設定</h2><h3>店名</h3><input type="text" id="sn" maxlength="12" value="${esc(st.name)}" aria-label="店名"><div class="foot"><button class="pill" data-a="snd">音效：${st.sound ? '開' : '關'}</button><button class="pill" data-a="mus">音樂：${st.music ? '開' : '關'}</button></div><div class="foot"><button class="pill" data-a="help">怎麼玩</button>${st.gift ? '<button class="pill" data-a="ghide">重新藏禮物</button>' : ''}</div>
      <h3>備份碼<small>換手機時貼到新手機</small></h3><textarea id="bk" aria-label="備份碼" placeholder="把備份碼貼在這裡，再按載入"></textarea><div class="foot"><button class="pill" data-a="bcopy">複製備份碼</button><button class="pill" data-a="bload">載入</button></div>
      <p style="font-size:13px">${cloud ? '進度存在你的帳號，手機和電腦共用。' : failCloud ? '目前連不到雲端，進度先存在這台裝置。' : '進度存在這台裝置。'}</p><div class="foot"><button class="pill" data-a="reset">重新開始</button><button class="pill p" data-a="setok">完成</button></div>`);
  }
  function helpBox() {
    box(`<h2>歡迎來到香氛衣舍</h2><div style="text-align:left;line-height:1.75"><p>這間店交給你了。</p><p><b>店面</b>：點櫃子放大，用手指拖曳、雙指縮放來擺設。長按櫃子就能搬動，拖到哪就放哪，疊在別的櫃子上會互換。「佈置」裡還有地毯和落地花。</p><p><b>調香、裁縫</b>：做出自己的香氛和衣服。</p><p><b>花藝</b>：買花材，把花拖進瓶裡，插好擺進店裡，客人會多一點。</p><p><b>衣櫃</b>：幫十位店員穿搭，選三位到店裡上班（放大櫃子後的「店員」）。店員穿的款式會比較好賣。</p><p><b>開店後</b>：到帳本看哪個好賣，決定多做、廣告或下架。</p></div><div class="foot"><button class="pill p" data-a="shut2">開始</button></div>`);
  }
  function news() {
    if (!st.news || !st.news.length) return false;
    const a = st.news.slice(), l = [].concat(...a.map(S.unlocks)); st.news = []; save(); snd('up');
    box(`<h2>店面升級了</h2><div class="lvl">${a[a.length - 1]}</div>${l.length ? `<p>新開放</p><div class="gets">${l.map((x, i) => `<span style="animation-delay:${(0.35 + Math.min(i, 12) * 0.09).toFixed(2)}s">${x}</span>`).join('')}</div>` : '<p>來客會再多一些</p>'}<div class="foot"><button class="pill p" data-a="shut2">太好了</button></div>`); return true;
  }
  // 開店：門口掛牌翻到「營業中」
  function signBox() {
    const w = S.by(S.WEATHER, st.paper.w), id = {}; snd('door'); if (calm) return;
    layer.innerHTML = `<div class="sign" data-a="signok" role="dialog" aria-label="開店了"><div class="sg"><svg viewBox="0 0 200 60"><path d="M100 6L22 60M100 6L178 60" stroke="#c9a15f" stroke-width="1.8" fill="none"/><circle cx="100" cy="6" r="5" fill="#e8cf9c" stroke="#a97f3f"/></svg><div class="sf"><b class="bk">準備中</b><b>營業中</b></div></div><p>第 ${st.day} 天，${w.name}</p></div>`;
    U.sgn = id; setTimeout(() => { if (U.sgn === id && $('.sign')) snd('drop'); }, 640); setTimeout(() => { if (U.sgn === id && $('.sign')) A.signok(); }, 1900);
  }
  function dayBox(t) {
    const best = st.prods.slice().sort((a, b) => (b.hist[b.hist.length - 1] || 0) - (a.hist[a.hist.length - 1] || 0))[0], slow = st.prods.filter((p) => S.status(st, p) === '滯銷')[0];
    box(`<h2>第 ${t.day} 天打烊</h2><div class="big"><div>進帳<b data-n="${t.income}">$0</b></div><div>成本<b data-n="${t.cost}">$0</b></div><div class="hot">盈利<b data-n="${t.profit}">$0</b></div></div><p>來了 ${t.guests} 位，${t.buyers} 位有買</p>
      ${best && best.hist[best.hist.length - 1] ? `<div class="rec">${S.prodSvg(best)}<span style="text-align:left">今天賣最好：${esc(best.name)}，${best.hist[best.hist.length - 1]} 件</span></div>` : ''}${slow ? `<div class="rec">${S.prodSvg(slow)}<span style="text-align:left">${esc(slow.name)}賣得慢。${S.tip(st, slow)}</span></div>` : ''}
      <div class="foot"><button class="pill" data-a="tobook">看帳本</button><button class="pill p" data-a="shut2">準備第 ${st.day} 天</button></div>`);
    $('.box').classList.add('day'); countUp($('.box'));
  }
  function prodBox(p) { box(`<h2>調整商品</h2><div style="height:90px">${S.prodSvg(p).replace('<svg ', '<svg style="height:90px;margin:auto" ')}</div><h3>名字</h3><input type="text" id="pn" maxlength="12" value="${esc(p.name)}" aria-label="商品名稱"><h3>定價</h3><div id="pp">${priceSeg(p, p.price, 'pprice')}</div><div class="foot"><button class="pill" data-a="pdel" data-v="${p.id}">刪除</button><button class="pill p" data-a="pok" data-v="${p.id}">完成</button></div>`); U.pp = p.price; U.pid = p.id; }
  const ask = (txt, yes, a, v) => box(`<h2>${txt}</h2><div class="foot"><button class="pill" data-a="shut">取消</button><button class="pill p" data-a="${a}" data-v="${v || ''}">${yes}</button></div>`);

  // ── 開店動畫 ──
  function spawn() {
    const t = st.today; t.left--; t.guests++;
    const g = S.newGuest(rnd); g.sp = S.SPECIES[Math.floor(rnd() * S.SPECIES.length)]; g.wear = autoLook(['veil', 'bouquet', 'crown', 'slip']); g.x = 195; g.y = 460; g.op = 0;
    const wish = S.wish(st, g, rnd); g.q = [];
    wish.forEach((w) => g.q.push({ go: w }, { visit: w }));
    g.q.push({ pay: 1 }, { out: 1 }); if (!wish.length) g.q = [{ say: '還在準備嗎？' }, { out: 1 }];
    if (t.asks && t.asks.length && t.guests % 3 === 2) {
      const a = t.asks.shift(); g.ask = a;
      if (a.reg) { g.sp = S.REGS[a.reg].sp; g.wear = S.regWear(st, a.reg); g.who = S.REGS[a.reg].name; g.q = [{ out: 1 }]; } else { g.who = S.GUESTS[Math.floor(rnd() * S.GUESTS.length)]; Object.assign(g, S.lookOf(g.who)); }
      g.q.unshift({ ask: 1 });
    }
    guests.push(g); snd('door'); live();
  }
  const modX = (m, pid) => { const it = m.items.find((i) => i.k === 'p' && i.id === pid); return [S.inRoom(m, it ? it.x : 61, 0)[0], S.spot(m)[1] + 2]; };
  // 走路：x、y 都是地板上的位置，ly＝目前畫在哪個深度。要穿過擋在身上的櫃子時，先淡出換到它的前面或後面再淡入
  const crossing = (g) => { const a = Math.min(g.ly, g.y), b = Math.max(g.ly, g.y); return placed().some((o) => { if (o.t === 'rug') return false; const [x, y, z] = S.spot(o); return y > a && y <= b && Math.abs(g.x - x) < ((o.x != null ? S.prop(o.t).w * 0.8 : S.modW(o)) * z) / 2 + 8; }); };
  function walk(g, x, y, dt, v = 62) {
    if (g.ly == null) g.ly = g.y;
    if (g.sw) { g.op -= dt * 8; if (g.op <= 0) { g.op = 0; g.ly = g.y; g.sw = false; } return false; }
    if (g.op < 1) g.op = Math.min(1, g.op + dt * 6);
    const dx = x - g.x, dy = y - g.y, d = Math.hypot(dx, dy), s = v * dt;
    if (d <= s) { g.x = x; g.y = y; g.step = 0; } else { g.x += (dx / d) * s; g.y += (dy / d) * s; g.step = (g.step || 0) + (dt * v) / 7; g.dir = Math.sign(dx); }
    if (g.ly !== g.y) { if (crossing(g)) { g.sw = true; return false; } g.ly = g.y; }
    return d <= s;
  }
  function stepGuest(g, dt) {
    if (g.wait > 0) { g.wait -= dt; if (g.wait <= 0) g.say = null; return; }
    const a = g.q[0]; if (!a) { g.gone = true; return; }
    if (a.go) { const m = S.by(st.mods, a.go.mod); if (!m || m.cell == null) { g.q.splice(0, 2); return; } const [x, y] = modX(m, a.go.pid); if (walk(g, S.clamp(x + 16, 20, 370), y, dt)) { g.q.shift(); g.wait = 0.9; g.say = '…'; } }
    else if (a.visit) {
      g.q.shift(); const lv = st.lv, p = S.prod(st, a.visit.pid), before = p && p.stock, r = S.visit(st, g, a.visit.pid, rnd);
      g.say = r.say; g.wait = 1.7; if (r.buy) { snd('sale'); g.plus = '+' + r.price; g.pt = 1.6; }
      refreshTop(); live(); if (r.buy && (p.stock === 0 || before === 0)) U.redraw = true; if (lv !== st.lv) toast('店面升到 ' + st.lv + ' 級');
    } else if (a.ask) { // 不催：在店面等 40 秒，沒空理她就自己逛
      if (!walk(g, 150, 428, dt)) return;
      if (!g.asking) { g.asking = true; g.left = 40; g.say = '可以幫我挑嗎？'; snd('ok'); live(); }
      if (U.scr === 'shop') g.left -= dt / (st.speed || 1); if (g.left <= 0) { g.asking = false; g.say = null; g.q.shift(); live(); }
    } else if (a.say) { g.op = 1; g.say = a.say; g.wait = 2; g.q.shift(); }
    else if (a.pay) { const c = st.mods.find((m) => m.t === 'counter' && m.cell != null); if (!g.bought || !c) { g.q.shift(); return; } if (walk(g, S.inRoom(c, 84, 0)[0], S.spot(c)[1] + 2, dt)) { g.q.shift(); g.say = '謝謝，我會再來'; g.wait = 1.1; } }
    else if (g.leave) { g.y += 68 * dt; g.ly = g.y; g.step += dt * 9; g.op -= dt * 2.4; if (g.op <= 0) { g.op = 0; g.q = []; g.gone = true; } } else if (walk(g, 195, 428, dt)) g.leave = true; // 從大門走出去
  }
  function drawGuest(g) {
    const root = $('#room'); if (!root) return; if (g.ly == null) g.ly = g.y;
    if (!g.el || !g.el.isConnected) { root.insertAdjacentHTML('beforeend', `<g><g class="b"><g transform="scale(${g.k || 0.345}) translate(-100 -248)">${S.doll(g.sp, g.wear)}</g></g><g class="t"></g></g>`); g.el = root.lastElementChild; g.last = null; if (g.ask) { g.el.setAttribute("data-a", "ask"); g.el.style.cursor = "pointer"; } }
    depth(g.el, g.ly); if (g.sk !== g.k) { g.sk = g.k; g.el.firstElementChild.firstElementChild.setAttribute('transform', `scale(${g.k || 0.345}) translate(-100 -248)`); }
    const y = y0 + g.y; g.el.setAttribute('transform', `translate(${g.x.toFixed(1)} ${(y + (g.dy || 0)).toFixed(1)})`); g.el.setAttribute('opacity', Math.max(0, g.op).toFixed(2));
    g.el.firstElementChild.setAttribute('transform', `rotate(${(g.step ? Math.sin(g.step) * 3 : Math.sin(performance.now() / 900 + g.x) * 0.7).toFixed(1)}) translate(0 ${(-Math.abs(Math.sin(g.step || 0)) * 2.4).toFixed(1)})`);
    const k = (g.say || '') + (g.pt > 0 ? g.plus : ''); if (k !== g.last) {
      g.last = k; const w = (g.say || '').length * 10.5 + 14, bx = S.clamp(-w / 2, 6 - g.x, 384 - g.x - w);
      g.el.lastElementChild.innerHTML = (g.say ? `<g class="bub"><rect x="${bx}" y="-112" width="${w}" height="20" rx="8" fill="#fffdfa" stroke="#c9a15f" stroke-width=".9"/><text x="${bx + w / 2}" y="-98" font-size="10.5" text-anchor="middle" fill="#4a3236">${g.say}</text></g>` : '') + (g.pt > 0 ? `<text class="pls" y="-116" font-size="13" text-anchor="middle" fill="#9c4a5e" stroke="#fff" stroke-width="3" paint-order="stroke">${g.plus}</text>` : '');
    }
  }
  // ── 店員自己走動：輪流離開娃娃角巡櫃子、招呼客人，再回去休息。佈置、放大櫃子時都在原位；不寫進存檔 ──
  const TIDY = { shelf: ['瓶身擦亮了。', '這層聞起來好舒服。', '標籤朝前，好了。'], rack: ['衣架排整齊了。', '這件今天特別好看。'], table: ['桌花再往左一點。', '這樣擺剛剛好。'], counter: ['今天的帳很清楚。', '緞帶還夠用。'], taster: ['試香紙補好了。'], acc: ['珍珠要輕輕放。'], window: ['櫥窗亮亮的。'], sofa: ['抱枕拍鬆了。'], flower: ['花換過水了。', '玫瑰開得正好。'] }, HI = ['歡迎光臨。', '慢慢看，不急。', '想試聞可以跟我說。', '今天穿得真好看。'];
  const CHAT = ['今天的花好香。', '等一下一起喝茶嗎？', '你這身好好看。', '剛剛那位客人笑了。', '晚一點換我顧櫃台。'];
  const pick = (l) => l[Math.floor(rnd() * l.length)];
  function crewHome(id) { for (const m of st.mods) { const i = m.cell == null ? -1 : m.items.findIndex((q) => q.k === 'doll' && q.id === id); if (i >= 0) { const q = m.items[i]; const [x, y] = S.inRoom(m, q.x, S.MODS[m.t].sh[q.sh][0] + (q.dy || 0)), b = S.spot(m); return { m, i, x, y: b[1] + 2, dy: y - b[1] - 2, k: 0.372 * (q.s || 1) * b[2], k0: 0.372 * (q.s || 1) }; } } return null; }
  const crewItem = (h, on) => { const e = $(`.mod[data-m="${h.m.id}"] .it[data-i="${h.i}"]`); if (e) e.style.visibility = on ? '' : 'hidden'; };
  function crewPlan(c, h) {
    const g = st.phase === 'open' && guests.filter((x) => x.op >= 1 && !x.ask && x.wait > 0)[0], goal = (o) => (o.q.length ? o.q[o.q.length - 1][1] : o.y), ys = crew.filter((o) => o !== c && o.out).map(goal), busy = (y) => ys.some((q) => Math.abs(q - y) < 60), all = st.mods.filter((m) => m.cell != null && !S.MODS[m.t].doll), free = all.filter((m) => !busy(S.spot(m)[1])), ms = free.length ? free : all; c.q = []; // 分散在不同排，不擠在一起
    if (g && !busy(g.y) && rnd() < 0.7) c.q.push([g.x + (g.x > 195 ? -40 : 40), g.y, pick(HI)]);
    for (let n = c.q.length ? 0 : 1 + Math.floor(rnd() * 2); n > 0 && ms.length; n--) { const m = ms.splice(Math.floor(rnd() * ms.length), 1)[0]; c.q.push([S.inRoom(m, S.MODS[m.t].w === 2 ? 60 + rnd() * 130 : 40 + rnd() * 42, 0)[0], S.spot(m)[1] + 2, rnd() < 0.6 && TIDY[m.t] ? pick(TIDY[m.t]) : null]); }
    const mate = crew.find((o) => o !== c && o.out && !o.q.length && o.y === o.ly); if (mate && st.phase !== 'open' && rnd() < 0.2) c.q = [[mate.x + (mate.x > 195 ? -46 : 46), mate.y, pick(CHAT)]];
    c.q.forEach((a) => { const o = crew.find((e) => { const t = e.q.length ? e.q[e.q.length - 1] : [e.x, e.y]; return e !== c && e.out && Math.abs(t[1] - a[1]) < 30 && Math.abs(t[0] - a[0]) < 44; }); if (o) { const t = o.q.length ? o.q[o.q.length - 1][0] : o.x; a[0] = t > 195 ? t - 46 : t + 46; } });
  }
  function stepCrew(dt) {
    if (U.edit || calm) { crew = []; return; }
    if (U.scr !== 'shop' || U.zoom || layer.innerHTML) return;
    if (!$('#room')) return;
    Object.keys(S.DOLLS).forEach((id, n) => { if (!crew.some((c) => c.id === id)) crew.push({ id, sp: S.DOLLS[id].sp, op: 1, q: [], rest: 1.2 + (n % 3) * 3.5, wait: 0 }); });
    crew.forEach((c) => {
      const h = crewHome(c.id); if (!h) { if (c.el) c.el.remove(); c.el = null; c.out = false; c.rest = 3; return; }
      c.wear = st.wear[c.id]; c.k = c.out && h.dy ? h.k0 + (h.k - h.k0) * S.clamp(c.dy / h.dy, 0, 1) : h.k; // 小櫃子上的娃娃走下來會變回一般大小
      if (!c.out) { c.rest -= dt; if (c.rest > 0 || crew.filter((x) => x.out).length > 1) return; // 娃娃角至少留一隻
         crewPlan(c, h); if (!c.q.length) { c.rest = 5; return; } Object.assign(c, { out: true, trips: 2 + Math.floor(rnd() * 3), x: h.x, y: h.y, ly: h.y, sw: false, dy: h.dy, op: 1, step: 0, wait: 0, say: null }); }
      const a = c.q[0], down = (to) => { const d = to - c.dy; c.dy += Math.sign(d) * Math.min(Math.abs(d), 60 * dt); return c.dy === to; };
      if (c.wait > 0) { c.wait -= dt; if (c.wait <= 0) c.say = null; }
      else if (a) { if (down(0) && walk(c, S.clamp(a[0], 24, 366), a[1], dt, 40)) { c.q.shift(); c.say = a[2]; c.wait = 2.6 + rnd() * 2.4; c.idle = c.q.length ? 0 : 5 + rnd() * 9; } }
      else if (c.idle > 0) c.idle -= dt; // 做完就待在原地看店，不急著回去
      else if (c.trips-- > 0) crewPlan(c, h);
      else if (walk(c, h.x, h.y, dt, 40) && down(h.dy)) { c.out = false; c.rest = 6 + rnd() * 9; if (c.el) c.el.remove(); c.el = null; crewItem(h, true); return; }
      const was = c.el && c.el.isConnected; drawGuest(c); if (!was) { crewItem(h, false); c.el.setAttribute('data-a', 'crewpat'); c.el.setAttribute('data-v', c.id); c.el.style.cursor = 'pointer'; }
    });
  }
  let lastT = 0, saveT = 0;
  function frame(t) {
    const dt = Math.min(0.2, (t - lastT) / 1000 || 0); lastT = t; rollMoney(dt); tick(dt * (st.speed || 1)); requestAnimationFrame(frame);
  }
  function tick(dt) {
    if (st) stepCrew(dt / (st.speed || 1));
    if (st.phase === 'open' && !layer.innerHTML) {
      spawnT -= dt; if (st.today.left > 0 && spawnT <= 0 && guests.length < 5) { spawn(); spawnT = 4.5 + rnd() * 3; }
      guests.forEach((g) => { stepGuest(g, dt); if (g.pt > 0) g.pt -= dt; });
      guests.filter((g) => g.gone && g.el).forEach((g) => g.el.remove()); guests = guests.filter((g) => !g.gone);
      if (U.redraw && U.scr === 'shop' && !U.zoom) { U.redraw = false; drawShop(); }
      if (U.scr === 'shop' && !U.zoom) guests.forEach(drawGuest);
      saveT += dt; if (saveT > 5) { saveT = 0; save(); }
      if (st.phase === 'open' && st.today.left <= 0 && !guests.length) closeShop();
    }
  }
  function closeShop() { guests = []; S.close(st); const t = st.ledger[st.ledger.length - 1]; S.nextDay(st); save(true); snd('up'); U.scr = 'shop'; U.zoom = null; render(); dayBox(t); }

  // ── 按鈕 ──
  const A = {
    go(v) { if (v !== U.scr) snd('page'); shut(); U.big = false; U.scr = v; U.edit = false; U.zoom = null; U.say = null; if (v === 'craft' && C.step === 3 && C.done) C = freshCraft(); render(); },
    letter() { const l = $('.letter'); if (l.classList.contains('go')) return; l.classList.add('go'); snd('page'); setTimeout(() => snd('glitter'), 700); }, toguide() { layer.innerHTML = S.guideHtml(); },
    noguide() { shut(); begin(); }, enter() { const d = $('.door'); if (!d || d.classList.contains('go')) return; d.classList.add('go'); snd('door'); setTimeout(() => { snd('glitter'); }, 500); setTimeout(() => { shut(); helpBox(); }, calm ? 50 : 1500); },
    signok() { if ($('.sign')) shut(); }, shut() { shut(); render(); }, shut2() { shut(); render(); if (!news()) paperOnce(); }, paper: paperBox, ntab(v) { U.ntab = v; notesBox(); },
    reread(v) { const [k, i] = v.split(':'), q = S.REGS[k], c = q.ch[+i], nm = (((st.reg[k] || {}).log || [])[+i]) || '那一款'; T = { who: q.name, sp: q.sp, wear: S.regWear(st, k), lines: c.open.concat(c.hit).map((x) => x.replace('{p}', nm)), i: 0, end: '合上', then: notesBox }; talkBox(); },
    ask() {
      const g = asker(); if (!g || U.scr !== 'shop') return; const a = g.ask, c = a.reg && S.REGS[a.reg].ch[a.ch];
      T = { g, ask: a, who: g.who, sp: g.sp, wear: g.wear, lines: c ? c.open : [S.needOf(a).text], i: 0, end: '幫她挑', then: pickBox, pid: null }; snd('tap'); talkBox();
    },
    tnext() { if (performance.now() < T.at) { T.at = 0; $('.tw').classList.add('all'); F.last = performance.now(); return; } if (T.i < T.lines.length - 1) { T.i++; snd('tap'); talkBox(); } else T.then(); }, tpick(v) { T.pid = +v; snd('tap'); pickBox(); },
    tgive() {
      const lv = st.lv, a = T.ask, c = a.reg && S.REGS[a.reg].ch[a.ch], p = S.prod(st, T.pid), r = S.recommend(st, a, T.pid), said = c ? (r.g ? c.hit : c.miss) : [pickOne(S.THANKS[r.g])];
      T.lines = (r.g ? [] : ['「' + r.why + '。」']).concat(said).map((x) => x.replace('{p}', p.name)); if (!c && !r.g) T.lines = [r.why + '。' + said[0]];
      T.i = 0; T.mood = r.g ? 'happy' : 0; T.end = '送她出門'; T.badge = r.g ? `${['', '不錯', '就是它'][r.g]}　+${money(r.pay)}` : ''; snd(r.g === 2 ? 'up' : r.g ? 'sale' : 'soft');
      const gift = r.g && c && c.gift; T.then = () => { leaveAsk(); if (gift) snd('up'), box(`<h2>${S.GIFTS[gift]}</h2>${showcase(S.decoSvg(gift))}<p>${T.who}送的。已收進倉庫，到櫃子的「擺飾」就能放上去。</p><div class="foot"><button class="pill p" data-a="shut">好好收著</button></div>`); if (st.lv !== lv) toast('店面升到 ' + st.lv + ' 級'); };
      save(); refreshTop(); talkBox();
    },
    tkeep() { const n = S.needOf(T.ask); st.orders = st.orders.slice(-2); st.orders.push({ who: T.who, sp: T.g.sp, kind: n.kind, need: T.ask.need, text: n.text }); leaveAsk(); toast('記進委託了，做好再交給她'); },
    tno() { T.lines = T.ask.reg ? ['沒關係，我過兩天再來。你慢慢想。'] : ['好，我再逛逛。']; if (T.ask.reg) st.reg[T.ask.reg].next = st.day + 1; T.i = 0; T.end = '送她出門'; T.badge = ''; T.then = leaveAsk; talkBox(); }, tobook() { shut(); U.scr = 'book'; render(); news(); },
    edit() { U.edit = true; U.sel = null; U.try = null; U.undo = []; U.etab = 'mod'; render(); toast('拖到哪就放哪，疊在別的櫃子上會互換'); },
    done() { U.edit = false; U.sel = null; U.try = null; save(true); render(); }, etab(v) { U.etab = v; U.sel = null; U.try = null; render(); }, skin(v) { trySkin(+v); }, skoff() { keepOld(); U.try = null; render(); veil(); }, skok() { wearSkin(U.try); },
    skmatch() { snap(); S.wearSkin(st, st.skin || 0, true); save(); render(); snd('soft'); }, floor0() { snap(); S.setFloor(st, -1); save(); render(); },
    undo() { const j = U.undo.pop(), from = spots(); if (!j) return; const [m, w, f, pr, sk, sf] = JSON.parse(j); if (pr) st.props = pr; st.skin = sk; st.skF = sf; U.try = null; U.sel = null; m.forEach((x) => { const o = S.by(st.mods, x[0]); if (o) { S.store(o); o.cell = x[1]; o.c = x[2]; if (x[3] != null) { o.px = x[3]; o.py = x[4]; } o.z = x[5] || 1; } }); st.mods.forEach((o) => { if (!m.some((x) => x[0] === o.id)) S.store(o); }); st.wall = w; st.floor = f; save(); render(); glide(from); },
    put(v) { const m = S.by(st.mods, +v), from = spots(); snap(); if (!S.putMod(st, m)) toast('放在店中間了，拖到喜歡的位置'); U.sel = m.id; snd('drop'); save(); render(); glide(from); },
    pput(v) { if (st.props.length >= S.PROPMAX) return toast('花飾擺滿了，先收一件進倉庫'); const from = spots(); snap(); U.sel = S.putProp(st, v).id; snd('leaf'); save(); render(); glide(from); },
    pbuy(v) { const d = S.prop(v); if (S.L(st) < d.lv) return toast(`店面 ${d.lv} 級開放`); if (st.money < d.price) return toast('錢還不夠'); if (st.props.length >= S.PROPMAX) return toast('花飾擺滿了，先收一件進倉庫'); ask(`買${d.name}，${money(d.price)}？`, '買', 'pbuyok', v); },
    pbuyok(v) { shut(); const from = spots(), p = S.buyProp(st, v); if (!p) return; U.sel = p.id; snd('ok'); save(true); render(); glide(from); toast(S.prop(v).name + '放好了，可以拖到想要的位置'); },
    pflip() { const o = thing(U.sel); if (!o) return; snap(); o.f = o.f ? 0 : 1; snd('page'); save(); render(); },
    buy(v) { const d = S.MODS[v]; if (S.L(st) < d.lv) return toast(`店面 ${d.lv} 級開放`); if (st.money < d.price) return toast('錢還不夠'); ask(`買${d.name}，${money(d.price)}？`, '買', 'buyok', v); },
    buyok(v) { shut(); const m = S.buyMod(st, v); snd('ok'); save(true); render(); if (m) { U.sel = m.id; render(); toast(S.MODS[v].name + '放好了，可以拖到想要的位置'); } },
    store() { const m = thing(U.sel); if (!m) return; snap(); stash(m); U.sel = null; save(); render(); }, mcol(v) { snap(); S.by(st.mods, U.sel).c = v; save(); render(); },
    wall(v) { deal(S.WALLS[v], st.ownW, 'wall'); }, floor(v) { deal(S.FLOORS[v], st.ownF, 'floor'); },
    znext(v) { U.zdir = +v; snd('page'); const l = st.mods.filter((m) => m.cell != null).sort((a, b) => { const p = S.spot(a), q = S.spot(b); return Math.abs(p[1] - q[1]) > 40 ? p[1] - q[1] : p[0] - q[0]; }), i = l.findIndex((m) => m.id === U.zoom); U.zoom = l[(i + +v + l.length) % l.length].id; U.zi = -1; render(); zoomDraw(); },
    zundo() { const j = U.zu.pop(); if (!j) return; const o = JSON.parse(j); st.mods.forEach((m) => { if (o.i[m.id]) m.items = o.i[m.id]; }); st.deco = o.d; st.money = o.m; U.zi = -1; save(); render(); zoomDraw(); },
    zdone() { U.zoom = null; U.zi = -1; U.zu = []; save(true); render(); }, ztab(v) { U.ztab = v; render(); zoomDraw(); },
    zadd(v, up) {
      if (!up && Date.now() - quiet < 350) return;
      const m = S.by(st.mods, U.zoom), i = v.indexOf(':'), k = v.slice(0, i), id = k === 'p' ? +v.slice(i + 1) : v.slice(i + 1); let was = null;
      if (k === 'd') { const d = S.by(S.DECOS, id); if (S.L(st) < d.lv) return toast(`店面 ${d.lv} 級開放`); if (d.gift && !S.decoLeft(st, id)) return toast('已經擺出來了'); if (!S.decoLeft(st, id) && st.money < d.price) return toast('錢還不夠'); }
      if (k === 'f' && (!st.flo[id] || S.floAt(st, id))) return;
      if (k === 'doll' && !S.canDuty(st, id)) return toast(`最多 ${S.CREW_MAX} 位店員上班，先把一位往下拖收回`);
      if (k === 'doll') { was = st.mods.map((q) => [q, q.items.slice()]); st.mods.forEach((q) => (q.items = q.items.filter((o) => !(o.k === 'doll' && o.id === id)))); }
      zsnap(); const n = S.place(st, m, { k, id }, U.zi >= 0 && m.items[U.zi] ? m.items[U.zi].sh : null);
      if (!n) { U.zu.pop(); U.zi = -1; if (was) was.forEach((q) => (q[0].items = q[1])); return toast('這個櫃子滿了'); }
      if (k === 'd') { if (S.decoLeft(st, id)) st.deco[id]--; else st.money -= S.by(S.DECOS, id).price; } if (k === 'p') S.prod(st, id).on = true;
      U.zi = m.items.length - 1; if (!up) snd(matSnd(m.items[U.zi])); save(); render(); zoomDraw(); if (!up) settle();
    },
    zdel() { const m = S.by(st.mods, U.zoom), o = m.items[U.zi]; if (!o) return; m.items.splice(U.zi, 1); U.zi = -1; fing.clear(); if (o.k === 'd') st.deco[o.id] = S.decoLeft(st, o.id) + 1; snd('drop'); toast(o.k === 'f' ? '收回花架，可以再拿出來放' : o.k === 'd' ? '收回倉庫，可以再拿出來放' : '從這個櫃子收回'); render(); },
    note(v) { C.note = +v; render(); }, mat(v) {
      const m = S.mat(v), k = C.note; if (S.L(st) < m.lv) return toast(`店面 ${m.lv} 級開放`);
      const drop = (i) => { if (C.x[i] === v) C.x[i] = null; else if (C.mats[i] === v) { C.mats[i] = C.x[i]; C.x[i] = null; } };
      if (C.mats[k] === v || C.x[k] === v) drop(k); // 再點一次＝拿掉
      else if (C.mats[k] && C.x[k]) return toast(`一段最多 ${S.TIER_MAX} 種，先點掉一種`);
      else { [0, 1, 2].forEach(drop); if (C.mats[k]) C.x[k] = v; else C.mats[k] = v; } // 跨段香材換位置：先從另一段拿走
      C.seen = v; C.r = [0, 0, 0]; C.stir = 0; snd('tap'); render();
    },
    type(v) { const t = S.by(S.TYPES, v); if (S.L(st) < t.lv) return toast(`店面 ${t.lv} 級開放`); C.type = v; render(); }, bottle(v) { C.bottle = +v; snd('glass'); render(); }, cap(v) { C.cap = +v; snd('glass'); render(); }, ribbon(v) { C.ribbon = v; snd('cloth'); render(); }, label(v) { C.label = +v; render(); }, cprice(v) { C.price = +v; render(); },
    cback() { C.step--; render(); },
    cnext() {
      if (C.step < 3) { C.step++; keep.x = 0; if (C.step === 3 && !C.name) { const f = S.flat(C), r = S.recipeOf(f.mats, f.r, f.t); C.name = r ? r.name : S.mat(C.mats[1]).name + S.mat(C.mats[2]).name; } snd('ok'); return render(); }
      const fl = S.flat(C), o = { kind: 'scent', name: C.name.trim() || '無題', mats: fl.mats, r: fl.r, t: fl.t, type: C.type, bottle: C.bottle, cap: C.cap, ribbon: C.ribbon, label: C.label, price: C.price };
      made(S.addProduct(st, o)); C = freshCraft();
    },
    slot(v) { if (U.scr === 'sew') { if (W.slot !== v) { W.slot = v; W.w = [S.STYLES.find((s) => s.slot === v && s.lv <= S.L(st)) ? S.STYLES.find((s) => s.slot === v && s.lv <= S.L(st)).id : S.STYLES.find((s) => s.slot === v).id, W.w[1], W.w[2]]; } } else U.slot = v; render(); },
    tuck() { const w = st.wear[U.doll]; if (!S.canTuck(w)) return; w.top[3] = S.tucked(w) ? 0 : 1; dressed(); snd('cloth'); render(); sparkle(); },
    crewpat(v) { const c = crew.find((x) => x.id === v); if (!c || !c.out) return; c.say = pick(S.DOLLS[v].pat); c.wait = 2.6; c.step = 0; snd('soft'); },
    style(v) {
      if (v && S.L(st) < S.style(v).lv) return toast(`店面 ${S.style(v).lv} 級開放`);
      if (U.scr === 'sew') W.w = [v, W.w[1], W.w[2]];
      else { const w = st.wear[U.doll], s = U.slot, old = w[s] || ['', 'plain', 'rose']; if (!v) delete w[s]; else { w[s] = [v, old[1], old[2]]; if (s === 'dress') { delete w.top; delete w.bottom; } if (s === 'top' || s === 'bottom') delete w.dress; } dressed(); }
      snd('cloth'); render(); if (U.scr === 'wear') sparkle();
    },
    fabric(v) { const f = S.by(S.FABRICS, v); if (S.L(st) < f.lv) return toast(`${f.name}布料，店面 ${f.lv} 級開放`); swap(1, v); }, color(v) { swap(2, v); },
    sewok() {
      if (S.L(st) < S.style(W.w[0]).lv) return toast(`店面 ${S.style(W.w[0]).lv} 級開放`);
      const p = S.mkCloth({ style: W.w[0], fabric: W.w[1], color: W.w[2] }); W.price = 0;
      box(`<h2>製作 4 件</h2><div style="height:110px">${S.clothSvg(W.w).replace('<svg ', '<svg style="height:110px;margin:auto" ')}</div><h3>名字</h3><input type="text" id="wn" maxlength="12" value="${wName(W.w).slice(0, 12)}" aria-label="商品名稱"><h3>定價<small>每件成本 ${money(p.cost)}</small></h3><div id="wp">${priceSeg(p, 0, 'wprice')}</div><div class="foot"><button class="pill" data-a="shut">再想想</button><button class="pill p" data-a="sewgo">製作　${money(p.cost * 4)}</button></div>`);
    },
    wprice(v) { W.price = +v; $('#wp').innerHTML = priceSeg(S.mkCloth({ style: W.w[0], fabric: W.w[1], color: W.w[2] }), W.price, 'wprice'); },
    sewgo() { const n = $('#wn').value.trim(); made(S.addProduct(st, { kind: 'cloth', name: n || wName(W.w), style: W.w[0], fabric: W.w[1], color: W.w[2], price: W.price })); },
    place(v) { shut(); U.scr = 'shop'; U.zoom = +v; U.zu = []; U.zi = -1; U.ztab = 'p'; render(); zoomDraw(); },
    doll(v) { U.doll = v; U.say = null; render(); }, mixme() { st.wear[U.doll] = autoLook(); dressed(); render(); sparkle(); snd('glitter'); },
    admire() { U.big = !U.big; render(); }, pat() { const s = S.DOLLS[U.doll].pat || S.DOLLS[U.doll].say; U.say = s[Math.floor(rnd() * s.length)]; const q = $('.say span'); if (q) q.textContent = U.say; snd('glitter'); sparkle('heart'); },
    lsave() { if (st.looks.length >= 12) return toast('穿搭簿滿了，先刪一套'); st.looks.push(JSON.parse(JSON.stringify(st.wear[U.doll]))); save(); toast('存進穿搭簿'); },
    looks() { box(`<h2>穿搭簿　${st.looks.length}／12</h2>${st.looks.length ? `<div class="grid g3">${st.looks.map((l, i) => `<div><button data-a="luse" data-v="${i}" style="width:100%">${S.dollSvg(S.DOLLS[U.doll].sp, l)}</button><button class="pill" style="height:30px;font-size:13px" data-a="ldel" data-v="${i}">刪除</button></div>`).join('')}</div>` : '<p>搭好喜歡的，按「存穿搭」就會出現在這裡。</p>'}<div class="foot"><button class="pill p" data-a="shut">關閉</button></div>`); },
    luse(v) { st.wear[U.doll] = JSON.parse(JSON.stringify(st.looks[v])); dressed(); shut(); render(); }, ldel(v) { st.looks.splice(v, 1); save(); A.looks(); },
    ftab(v) { B.tab = v; render(); }, fvase(v) { const x = S.vase(v); if (S.L(st) < x.lv) return toast(`店面 ${x.lv} 級開放`); if (B.v === v) return; const d = S.mouthY(v) - S.mouthY(B.v); floSnap(); B.v = v; B.s.forEach((q) => { q[2] = Math.max(12, q[2] + d); }); snd('glass'); render(); },
    fadd(v) { if (Date.now() - quiet < 350) return; floAdd(v); }, fundo() { const j = B.undo.pop(); if (!j) return; [B.v, B.s] = JSON.parse(j); B.sel = -1; render(); }, frack: floRack,
    fauto() { const a = S.floAuto(B.v, S.L(st), rnd); if (S.floCost(a, floOld()) > st.money) return toast('錢還不夠插滿一盆'); floSnap(); B.s = a.s; B.sel = -1; snd('glitter'); render(); B.s.forEach((q, i) => setTimeout(() => floBob(i), i * 28)); },
    fclear() { B = Object.assign(floFresh(), { v: B.v, tab: B.tab }); render(); },
    fdone() { B.sel = -1; const c = S.floCost(B, floOld()); if (c > st.money) return toast('錢還不夠，收回幾枝試試'); render(); box(`<h2>${B.id ? '換上新的花' : '完成這一盆'}</h2>${showcase(S.floBig(B))}<h3>名字</h3><input type="text" id="fn" maxlength="12" value="${esc(B.name || S.floName(B)).slice(0, 12)}" aria-label="花的名字"><p style="font-size:14px">${S.floBill(B)}</p><div class="foot"><button class="pill" data-a="shut">再調整</button><button class="pill p" data-a="fgo">${c ? '買下花材　' + money(c) : '完成'}</button></div>`); },
    fgo() {
      const lv = st.lv, n = $('#fn').value.trim() || S.floName(B), r = S.floScore(B), id = S.floMake(st, B, n, B.id); if (!id) return toast('錢還不夠');
      const m = S.floAt(st, id) || S.floPlace(st, id), a = st.flo[id]; B = floFresh(); save(true); snd('up'); render(); layer.innerHTML = '';
      box(`<h2>${esc(n)}</h2>${showcase(S.floBig(a))}<p class="fam">${S.floWord(a) || '自然的綠意'}</p><p>${pearls(r.s)}</p><p>${m ? '擺在' + S.MODS[m.t].name + '了，可以再調整位置' : '櫃子滿了，先收在花架上'}</p><div class="foot"><button class="pill" data-a="shut2">再插一盆</button>${m && m.cell != null ? `<button class="pill p" data-a="place" data-v="${m.id}">去看看</button>` : '<button class="pill p" data-a="go" data-v="shop">回店面</button>'}</div>`); if (st.lv !== lv) toast('店面升到 ' + st.lv + ' 級');
    },
    fredo(v) { const a = st.flo[v]; B = Object.assign(floFresh(), { id: v, v: a.v, s: a.s.map((q) => q.slice()), name: a.n }); shut(); U.scr = 'flo'; render(); },
    fput(v) { const m = S.floPlace(st, v); if (!m) return toast('櫃子滿了，先挪一個位置'); save(); A.place(m.id); }, fdel(v) { ask(`拆掉「${esc(st.flo[v].n)}」？花材不會退錢`, '拆掉', 'fdel2', v); }, fdel2(v) { S.floDrop(st, v); if (B.id === v) B = floFresh(); save(); shut(); render(); floRack(); },
    more1(v) { const p = S.prod(st, +v); S.make(st, p); snd('ok'); save(); render(); toast(`${p.name} 多了 ${S.batch(p)} 份`); },
    ad(v) { if (S.advertise(st, +v)) { snd('ok'); save(); render(); toast('廣告 3 天，會有更多人注意到'); } else toast('錢還不夠'); },
    off(v) { const p = S.prod(st, +v); if (p.on) { S.unlist(st, p.id); toast('已下架，庫存還在'); } else { p.on = true; const m = S.autoPlace(st, p.id); toast(m ? '放回' + S.MODS[m.t].name : '櫃子滿了，請到店面挪位置'); } save(); render(); },
    pedit(v) { prodBox(S.prod(st, +v)); }, pprice(v) { U.pp = +v; $('#pp').innerHTML = priceSeg(S.prod(st, U.pid), U.pp, 'pprice'); },
    pok(v) { const p = S.prod(st, +v); p.name = $('#pn').value.trim() || p.name; p.price = U.pp; save(); shut(); render(); }, pdel(v) { ask('刪除後庫存也會不見，確定？', '刪除', 'pdel2', v); }, pdel2(v) { S.removeProduct(st, +v); save(); shut(); render(); },
    open() { const d = S.displayed(st); if (!st.prods.some((p) => p.on && p.stock > 0 && d[p.id])) return toast('架上沒有可以賣的商品'); S.fillPaper(st, rnd); S.open(st); S.openAsks(st, rnd); guests = []; spawnT = 0.3; save(); render(); signBox(); },
    speed() { st.speed = st.speed === 1 ? 2 : st.speed === 2 ? 4 : 1; render(); },
    skip() { guests.forEach((g) => g.q.forEach((a) => a.visit && S.visit(st, g, a.visit.pid, rnd))); guests = []; while (st.today.left > 0) { st.today.left--; st.today.guests++; const g = S.newGuest(rnd); S.wish(st, g, rnd).forEach((w) => S.visit(st, g, w.pid, rnd)); } closeShop(); },
    orders: ordersBox, oskip(v) { st.orders.splice(v, 1); ordersBox(); }, odo(v) { const [i, p] = v.split(':'); const n = S.deliver(st, +i, +p); snd('sale'); save(); refreshTop(); ordersBox(); toast('委託完成，收到 ' + money(n)); },
    notes: notesBox, set: setBox, help: helpBox, gift() { if (st.gift) return; U.gt = 0; U.gm = 0; giftBox(); snd('door'); }, gtap: giftTap, gmsg: giftMsg, gdone() { if (U.gm < 2) return giftMsg(); musicStop(); setTimeout(tune, 700); st.gift = 1; st.deco.speaker = 1; save(true); shut(); render(); toast('音響收進倉庫了，可以擺進店裡'); },
    ghide() { name(); st.gift = 0; delete st.deco.speaker; st.mods.forEach((m) => (m.items = m.items.filter((i) => i.id !== 'speaker'))); save(true); shut(); U.scr = 'shop'; render(); toast('禮物重新藏好了'); }, snd() { name(); st.sound = !st.sound; save(); setBox(); }, mus() { name(); st.music = !st.music; save(); tune(); setBox(); }, setok() { name(); save(true); shut(); render(); },
    bcopy() { const c = S.encode(st), t = $('#bk'); t.value = c; t.select(); (navigator.clipboard ? navigator.clipboard.writeText(c) : Promise.reject()).then(() => toast('已複製備份碼'), () => toast('請長按框內文字，全選後複製')); },
    bload() { const s = S.decode($('#bk').value); if (!s) return toast('備份碼不對，請整段貼上'); U.imp = s; ask(`換成第 ${+s.day || 1} 天的進度？現在的進度會被取代`, '換過去', 'bload2'); }, bload2() { B = floFresh(); st = U.imp; guests = []; fix(); save(true); A.go('shop'); toast('進度載入完成'); },
    reset() { ask('重新開始？現在的進度會清掉', '重新開始', 'reset2'); }, reset2() { B = floFresh(); st = S.newGame(); S.toOpen(st); st.music = true; mv = st.money; guests = []; C = freshCraft(); save(true); A.go('shop'); layer.innerHTML = S.doorHtml(); },
  };
  // ── 藏起來的禮物：搖三下打開 ──
  const GT = ['咦，誰把這個放在這裡？', '搖一搖，裡面沉沉的。', '緞帶鬆開了一點點……', '給你的'];
  function giftBox() {
    const n = U.gt, open = n >= 3; let c = '';
    if (open) for (let i = 0; i < 34; i++) c += `<i class="cf" style="left:${(rnd() * 100).toFixed(1)}%;background:${['#f3dba6', '#e6b3b8', '#fffaf0', '#b9697a', '#c0acc6'][i % 5]};animation-delay:${(rnd() * 1.6).toFixed(2)}s;animation-duration:${(2.6 + rnd() * 2.2).toFixed(2)}s;border-radius:${i % 3 ? 2 : 8}px"></i>`;
    layer.innerHTML = `<div class="gift ${open ? 'open' : 's' + n}" role="dialog" data-a="${open ? 'gmsg' : 'gtap'}">${open ? '<div class="rays"></div>' + c : ''}<h2>${GT[n]}</h2>
      <div class="gw">${open ? `<img class="spk" src="${S.src('o_speaker')}" alt="奶油白色的復古音響">` : ''}<svg class="gx" viewBox="-70 -130 140 136" aria-hidden="true"><g class="gb">${S.giftBox('body')}</g><g class="gl">${S.giftBox('lid')}</g></svg></div>
      ${open ? '<div class="eq">' + '<i></i>'.repeat(9) + '</div><p>以後的每個早晨，都有音樂。</p><button class="pill p" data-a="gdone">收下禮物</button>' : `<p>${['輕輕點一下盒子', '再搖一次', '最後一下，打開它'][n]}</p>`}</div>`;
  }
  function giftTap() { tune(); if (U.gt >= 3) return; U.gt++; snd(U.gt < 3 ? 'drop' : 'up'); giftBox(); if (U.gt === 3) { U.gmt = Date.now() + 1600; setTimeout(musicPlay, 900); setTimeout(() => { if (!U.gm) giftMsg(); }, 3200); } }
  // 音響出現後的小玩笑：先跳一則刷卡通知，再按一次跳轉帳通知（沒有任何銀行名稱、標誌、卡號）
  const GM = [['刷卡通知', '您已刷卡 9,800 元', '，點擊查看消費明細', 'M3 7.5Q3 5 5.5 5H22.5Q25 5 25 7.5V20.5Q25 23 22.5 23H5.5Q3 23 3 20.5ZM3 10.5H25M7 18.5H13'], ['轉帳通知', '已轉帳 50,000 元', '', 'M4 10H23L18 5M24 18H5L10 23']];
  function giftMsg() {
    const g = $('.gift.open'); if (!g || U.gm >= 2 || Date.now() < U.gmt) return; U.gmt = Date.now() + 450;
    const [t, b, tail, d] = GM[U.gm++], n = new Date(), z = (v) => String(v).padStart(2, '0'), old = $('.ntf', g); if (old) old.classList.add('back');
    g.insertAdjacentHTML('beforeend', `<div class="ntf" role="status"><i><svg viewBox="0 0 28 28" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg></i><div><b>${t}<small>現在</small></b><span>${b}</span><span>${n.getFullYear()}/${z(n.getMonth() + 1)}/${z(n.getDate())} ${z(n.getHours())}:${z(n.getMinutes())}${tail}</span></div></div>`);
    snd('ntf');
  }
  // 拆開後的小曲子（自己寫的旋律，程式即時演奏）
  let mus = null;
  function musicPlay() {
    if (!st.sound || !$('.gift.open') || mus) return;
    try {
      const ac = F.ctx(), out = ac.createGain(); out.gain.value = 0.5; out.connect(ac.destination); mus = out;
      const B = 0.36, t0 = ac.currentTime + 0.05, f = (n) => 440 * Math.pow(2, (n - 69) / 12);
      const note = (n, t, d, v) => { [[1, v], [2, v * 0.28], [3, v * 0.08]].forEach(([k, a]) => { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.value = f(n) * k; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(a, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + 0.05); }); };
      const mel = [[76, 2], [79, 1], [83, 2], [81, 1], [79, 1.5], [78, 0.5], [76, 1], [74, 3], [72, 2], [76, 1], [81, 2], [79, 1], [78, 1], [76, 1], [78, 1], [79, 3], [76, 2], [79, 1], [84, 2], [83, 1], [81, 1.5], [79, 0.5], [78, 1], [76, 3], [74, 1], [76, 1], [78, 1], [81, 2], [78, 1], [79, 6]];
      const ch = [[52, 59, 67], [48, 55, 64], [55, 62, 71], [50, 57, 66], [48, 55, 64], [45, 52, 60], [50, 57, 66], [55, 62, 71], [52, 59, 67], [48, 55, 64], [50, 57, 66], [52, 59, 67], [45, 52, 60], [50, 57, 66], [55, 62, 71], [55, 62, 71]];
      let t = t0; mel.forEach(([n, d]) => { note(n, t, d * B * 1.5 + 0.5, 0.1); t += d * B; });
      ch.forEach((c, i) => c.forEach((n, k) => note(n, t0 + (i * 3 + k) * B, 1.3, k ? 0.035 : 0.06)));
    } catch (e) { /* 沒聲音也能拆 */ }
  }
  function musicStop() { if (mus) { try { mus.gain.exponentialRampToValueAtTime(0.0001, F.ctx().currentTime + 0.5); } catch (e) { /* 已停 */ } mus = null; } }
  const pickOne = (a) => a[Math.floor(rnd() * a.length)];
  function leaveAsk() { const g = T.g; shut(); if (g) { g.asking = false; g.say = '謝謝你'; g.wait = 1.2; g.q = [{ out: 1 }]; } U.redraw = true; save(); render(); }
  function paperOnce() { if (st.phase === 'prep' && st.readDay !== st.day) paperBox(); }
  const name = () => { const n = $('#sn'); if (n && n.value.trim()) st.name = n.value.trim(); };
  function deal(w, own, k) {
    if (w.price && !own.includes(w.id)) { if (st.money < w.price) return toast('錢還不夠'); U.pay = [w, own, k]; return ask(`${k === 'wall' ? '壁紙' : '地板'} ${money(w.price)}，整間店一起換`, '買', 'dealok'); }
    snap(); if (k === 'floor') S.setFloor(st, w.id); else st[k] = [w.id, w.id, w.id]; save(); render();
  }
  // 換風格：先整間試看，喜歡再換上；畫面淡過去，不會閃一下
  function veil() { const o = $('.scene svg'); if (calm || !U.old || !o) return; const c = U.old; U.old = null; c.classList.add('oldv'); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach((e) => e.removeAttribute('id')); $('.scene').appendChild(c); setTimeout(() => c.remove(), 520); }
  const keepOld = () => { const o = $('.scene svg'); U.old = o ? o.cloneNode(true) : null; };
  async function trySkin(v) {
    if (v === (st.skin || 0)) { if (U.try != null) { keepOld(); U.try = null; render(); veil(); } return; }
    if (!S.skinReady(v)) { toast('正在把東西搬進來', 2500); try { await S.loadSkin(v); } catch (e) { return toast('網路不穩，等一下再試'); } if (!U.edit || U.etab !== 'skin') return; }
    keepOld(); U.try = v; render(); veil(); snd('page');
  }
  function wearSkin(v) {
    if (!S.buySkin(st, v)) return toast('錢還不夠'); snap(); S.wearSkin(st, v); U.try = null; save(true); render(); snd('up'); sparkle(); const g = document.createElement('div'); g.className = 'skdone'; g.innerHTML = glint(16) + `<b>${S.SKINS[v].name}</b>`; $('.scene').appendChild(g); setTimeout(() => g.remove(), 1900);
  }
  A.dealok = () => { const [w, own, k] = U.pay; st.money -= w.price; own.push(w.id); shut(); deal(w, own, k); snd('ok'); };
  const dressed = () => { U.say = null; save(); };
  function swap(i, v) { if (U.scr === 'sew') W.w[i] = v; else { const w = st.wear[U.doll][U.slot]; if (!w) return toast('先選一件款式'); w[i] = v; U.say = null; save(); snd('cloth'); render(); return sparkle(); } snd('cloth'); render(); }
  const glint = (n) => { let h = ''; for (let i = 0; i < n; i++) h += `<svg class="sp" viewBox="-10 -10 20 20" style="left:${8 + rnd() * 82}%;top:${8 + rnd() * 66}%;width:${8 + rnd() * 12}px;animation-delay:${(0.35 + rnd() * 1.1).toFixed(2)}s"><path d="M0 -9Q1.4 -1.4 9 0Q1.4 1.4 0 9Q-1.4 1.4 -9 0Q-1.4 -1.4 0 -9Z" fill="${['#fff', '#e8c987', '#e6b3b8'][i % 3]}"/></svg>`; return `<div class="sps">${h}</div>`; };
  const showcase = (svg) => `<div class="show"><i class="ry"></i><i class="pd"></i>${svg}${glint(12)}</div>`;
  function made(r) {
    const m = S.autoPlace(st, r.p.id); save(true); snd('up'); render();
    const bal = r.p.kind === 'scent' ? `<p class="fam">${S.family(r.p.mats, r.p.r)}</p><p>${S.balance(r.p.mats, r.p.r, r.p.t).tip}</p>` : '';
    box(`<h2>${esc(r.p.name)}</h2>${showcase(S.prodSvg(r.p))}${r.rec ? `<p style="color:var(--deep)">發現配方「${r.rec.name}」！</p>` : ''}${bal}<p>${m ? '已放到' + S.MODS[m.t].name + '，可以再調整位置' : '櫃子滿了，請到店面挪個位置'}</p><div class="foot"><button class="pill" data-a="shut2">再做一款</button>${m ? `<button class="pill p" data-a="place" data-v="${m.id}">去擺放</button>` : '<button class="pill p" data-a="go" data-v="shop">回店面</button>'}</div>`);
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-a]'); if (b) { if (!b.disabled) { const t = F.last; A[b.dataset.a](b.dataset.v); if (F.last === t) snd('tap'); } return; }
    const m = !U.edit && !U.zoom && e.target.closest('.scene .mod');
    if (m) { if (Date.now() < quiet) return; if (st.phase === 'open') return toast('營業中，打烊後再調整擺設'); const q = m.getBoundingClientRect(), a = app.getBoundingClientRect(); U.zfrom = [Math.round(q.left + q.width / 2 - a.left), Math.round(q.top + q.height / 2 - a.top - 42)]; U.zoom = +m.dataset.m; U.zi = -1; U.zu = []; snd('page'); render(); zoomDraw(); }
    else if (U.zoom && Date.now() - quiet > 400 && e.target.closest('.zoom')) { U.zi = -1; zoomDraw(); }
  });
  document.addEventListener('input', (e) => { if (e.target.id === 'nm') C.name = e.target.value; if (e.target.classList.contains('sl')) pour(e.target); });
  document.addEventListener('visibilitychange', () => { if (!st) return; if (document.hidden) save(true); tune(); });
  document.addEventListener('wheel', (e) => { if (!U.zoom || U.zi < 0 || !e.target.closest('.zoom')) return; e.preventDefault(); const o = S.by(st.mods, U.zoom).items[U.zi]; setSize((o.s || 1) * (e.deltaY < 0 ? 1.06 : 0.94)); save(); }, { passive: false });
  document.addEventListener('gesturestart', (e) => e.preventDefault());
  let seen = ''; new ResizeObserver(() => { const k = app.clientWidth + 'x' + app.clientHeight; if (k === seen) return; seen = k; if (st && U.scr === 'shop' && !drag) drawShop(); }).observe(app);
  function fix() { S.toHall(st); S.toCrew(st); U.bloomed = S.toBloom(st); S.toFree(st); S.toSkin(st); S.toOpen(st); if (!S.skinReady(st.skin)) S.loadSkin(st.skin).then(() => render()).catch(() => {}); if (st.music == null) st.music = true; mv = st.money; ['deco', 'wear'].forEach((k) => (st[k] = st[k] || {})); ['looks', 'found', 'orders', 'ledger', 'seen'].forEach((k) => (st[k] = st[k] || [])); S.fillPaper(st, rnd); S.regToday(st); if (st.phase === 'closed') S.nextDay(st); if (st.phase === 'open' && !st.today) st.phase = 'prep'; }
  function bloomBox(aw) { box(`<h2>店裡開花了</h2>${showcase(S.floBig(Object.values(st.flo)[0]))}<p>花店老闆送來花藝角和兩盆花。<br>想自己插，就到「花藝」買花材。</p>${aw > 0 ? `<p>你不在時，店員賺了 ${money(aw)}。</p>` : ''}<div class="foot"><button class="pill" data-a="shut2">先看看店面</button><button class="pill p" data-a="go" data-v="flo">去插花</button></div>`); }
  let begin = () => {};
  const bar = (p) => { const b = $('.boot i'); if (b) b.style.setProperty('--w', Math.round(p * 100) + '%'); };
  // 現在用的風格的圖也要到齊才開門；真的拿不到就先用原本的店面，圖到了再換
  const skinFirst = (r) => Promise.race([S.loadSkin(r.st && r.st.skin).catch(() => {}), new Promise((ok) => setTimeout(ok, 20000))]);
  Promise.all([S.load().then(async (r) => { await skinFirst(r); return r; }), S.loadArt ? S.loadArt(bar) : 0]).then(([r]) => {
    cloud = r.cloud; failCloud = r.fail; const fresh = !r.st; st = r.st || S.newGame(); fix();
    const aw = !fresh && st.phase === 'prep' ? S.away(st, Date.now() - (st.at || Date.now())) : 0;
    S.ui = { tick, get st() { return st; }, set st(v) { st = v; }, U, A, render, get C() { return C; }, get B() { return B; }, get guests() { return guests; }, get crew() { return crew; } };
    save(); render(); requestAnimationFrame(frame); if (S.keepAll) S.keepAll();
    let late = 0; S.onArt = () => { clearTimeout(late); late = setTimeout(() => { if (!drag) render(); }, 400); };
    begin = () => { if (fresh) layer.innerHTML = S.doorHtml(); else if (U.bloomed && !S.NOSAVE) bloomBox(aw); else if (aw > 0) box(`<h2>歡迎回來</h2><p>你不在時，店員幫忙顧店，賺了 ${money(aw)}。</p><div class="foot"><button class="pill p" data-a="shut2">謝謝大家</button></div>`); else if (!S.NOSAVE) paperOnce(); };
    if (S.needGuide()) layer.innerHTML = S.entryHtml(); else begin();
  });
})();
