// 小舖規則：不碰畫面，可單獨測試。
(function () {
  const S = window.S, by = (a, id) => a.find((x) => x.id === id);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  S.clamp = clamp; S.by = by;
  S.mat = (id) => by(S.MATS, id); S.style = (id) => by(S.STYLES, id); S.color = (id) => by(S.COLORS, id);
  S.need = (lv) => 20 + Math.round(40 * Math.pow(lv, 1.5));
  S.MAXLV = 20;
  // 素材全部開放：等級不擋材料、款式、布料、櫃子、擺飾、花；風格、壁紙、地板直接擁有。改成 false 就回到照等級開放
  S.OPEN = true;
  S.L = (st) => (S.OPEN ? 99 : st.lv);
  // 後來加入的店員：預設穿搭（舊存檔沒有的補上，已經穿的不動）；上班＝擺在店裡的櫃子上，最多 S.CREW_MAX 位
  const toWear = (s) => Object.fromEntries(s.split(' ').map((q) => { const [k, ...v] = q.split(':'); return [k, v]; }));
  S.crewWear = () => ({ ke: toWear('hat:wreath:plain:mint dress:apron:flower:mint shoe:boots:plain:choco'), yu: toWear('top:tee:stripe:cream bottom:pants:plain:choco outer:cardigan:plain:choco shoe:boots:plain:choco'), bu: toWear('hat:beanie:plain:blue top:hoodie:plain:sky bottom:shorts:plain:blue shoe:boots:plain:choco'), tao: toWear('hat:bowband:plain:rose top:knit:plain:pink bottom:tutu:plain:rose shoe:ballet:plain:rose'), ma: toWear('hat:beret:plain:lav top:blouse:plain:white bottom:pleat:gingham:lav shoe:socks:plain:white'), mi: toWear('hat:camellia:plain:rose dress:princess:plain:lav neck:lacecol:plain:white shoe:ballet:plain:lav'), wan: toWear('hat:sailor:plain:blue top:tee:stripe:blue bottom:shorts:plain:cream neck:bell:plain:blue shoe:mary:plain:choco') });
  S.toCrew = (st) => { const w = S.crewWear(); st.wear = st.wear || {}; Object.keys(S.DOLLS).forEach((k) => { if (!st.wear[k]) st.wear[k] = w[k] || {}; }); };
  S.onDuty = (st) => [...new Set(st.mods.flatMap((m) => m.items.filter((o) => o.k === 'doll').map((o) => o.id)))];
  S.canDuty = (st, id) => { const on = S.onDuty(st); return on.includes(id) || on.length < S.CREW_MAX; };
  S.toOpen = (st) => { if (S.OPEN) { const all = (a) => a.map((x) => x.id); st.ownS = all(S.SKINS); st.ownW = all(S.WALLS); st.ownF = all(S.FLOORS); } };

  S.newGame = function () {
    const it = (k, id, x, sh, o) => Object.assign({ k, id, x, sh, s: 1 }, o);
    const st = {
      v: 1, at: 0, name: 'Rosé 香氛衣舍', day: 1, money: 3000, lv: 1, xp: 0, nid: 20, phase: 'prep', speed: 1, sound: true,
      mods: [
        { id: 1, t: 'shelf', cell: 0, c: 'cream', items: [it('p', 1, 30, 0), it('p', 2, 60, 0), it('d', 'vase', 92, 0), it('p', 1, 40, 1), it('p', 2, 76, 1), it('d', 'gift', 34, 2)] },
        { id: 2, t: 'taster', cell: 1, c: 'cream', items: [it('p', 1, 60, 0)] },
        { id: 3, t: 'rack', cell: 2, c: 'cream', items: [it('p', 3, 40, 0), it('p', 4, 78, 0)] },
        { id: 4, t: 'dolls', cell: 3, c: 'rose', items: [it('doll', 'mian', 46, 0), it('doll', 'li', 124, 0), it('doll', 'pao', 202, 0), it('d', 'books', 40, 1), it('d', 'plant', 206, 1)] },
        { id: 5, t: 'counter', cell: 6, c: 'rose', items: [it('d', 'vase', 32, 0)] },
        { id: 6, t: 'table', cell: 7, c: 'cream', items: [it('p', 2, 60, 0), it('d', 'gift', 124, 0), it('p', 3, 180, 0), it('d', 'plant', 70, 1)] },
      ],
      deco: {}, hall: 1, wall: [0, 0, 0], floor: [0, 0, 0], ownW: [0, 1], ownF: [0, 1],
      prods: [
        S.mkScent({ id: 1, name: '蜜桃白麝香', mats: ['peach', 'sakura', 'musk'], r: [3, 5, 2], type: 'perfume', bottle: 0, cap: 2, ribbon: 'rose', label: 0 }),
        S.mkScent({ id: 2, name: '晨光檸檬', mats: ['lemon', 'jasmine', 'musk'], r: [5, 3, 2], type: 'perfume', bottle: 1, cap: 1, ribbon: 'choco', label: 1 }),
        S.mkCloth({ id: 3, name: '霧粉泡泡袖', style: 'blouse', fabric: 'plain', color: 'pink' }),
        S.mkCloth({ id: 4, name: '藕紫格紋裙', style: 'pleat', fabric: 'gingham', color: 'lav' }),
      ].map((p) => ((p.stock = p.kind === 'scent' ? 6 : 4), p)),
      wear: {
        mian: { dress: ['aline', 'plain', 'rose'], hat: ['bowband', 'plain', 'cream'], shoe: ['mary', 'plain', 'berry'] },
        li: { top: ['blouse', 'plain', 'white'], bottom: ['pleat', 'gingham', 'choco'], shoe: ['mary', 'plain', 'choco'] },
        pao: { top: ['knit', 'plain', 'cream'], bottom: ['shorts', 'plain', 'berry'], neck: ['scarf', 'gingham', 'rose'] },
        ...S.crewWear(),
      },
      looks: [], found: [], orders: [], ledger: [], today: null, paper: null, next: null, seen: [], reg: null, total: { sold: 0, orders: 0 },
    };
    if (S.toBloom) S.toBloom(st); if (S.toFree) S.toFree(st); if (S.toSkin) S.toSkin(st); return st;
  };

  // 店面改成一整間（12/24）：舊存檔的牆、地板合成一種；櫃子顏色還是最早的預設才換成新配色，自己換過的不動
  S.toHall = function (st) {
    if (st.hall) return; st.hall = 1; const old = { 1: ['shelf', 'pink', 'cream'], 3: ['rack', 'lav', 'cream'], 4: ['dolls', 'pink', 'rose'] };
    const w = st.wall || [0], f = st.floor || [0], same = w.join() === '1,0,1'; st.wall = Array(3).fill(same ? 0 : w[0] || 0); st.floor = Array(3).fill(f[0] || 0);
    if (Object.keys(old).every((id) => { const m = st.mods.find((x) => x.id === +id); return !m || m.c === old[id][1]; })) st.mods.forEach((m) => { const o = old[m.id]; if (o && m.t === o[0]) m.c = o[2]; });
  };

  // ── 商品 ──
  // 比例乘上香氣強度：很強的香材加一點就會搶味道
  // 一瓶香水：mats 香材、r 各佔幾成（合計 10）、t 各在哪一段（0 前 1 中 2 後）。舊的三種香材那種沒有 t＝[0, 1, 2]
  const tierOf = (mats, t) => t || mats.map((_, i) => i);
  S.inTier = (m, k) => m.note === k || m.also === k;
  // 調香檯的草稿（每段主香材 mats、第二種 x、每段幾成 r）→ 一瓶香水的寫法；同一段兩種香材各佔一半
  S.flat = function (c) {
    const o = { mats: [], r: [], t: [] };
    for (let k = 0; k < 3; k++) { const ids = [c.mats[k], c.x && c.x[k]].filter(Boolean); ids.forEach((id) => { o.mats.push(id); o.r.push(c.r[k] / ids.length); o.t.push(k); }); }
    return o;
  };
  const weigh = (mats, r) => r.map((x, k) => (mats[k] ? x * S.mat(mats[k]).str : 0));
  S.feel = function (mats, r) {
    const w = weigh(mats, r), sum = w.reduce((a, b) => a + b, 0) || 1;
    return S.AXES.map((_, i) => mats.reduce((a, id, k) => a + (id ? S.mat(id).v[i] * w[k] / sum : 0), 0));
  };
  // 平衡：三個香階都落在常見比例，且沒有太強的香材過量
  S.balance = function (mats, r, t) {
    t = tierOf(mats, t); const sum = [0, 0, 0]; mats.forEach((id, i) => { if (id) sum[t[i]] += r[i]; });
    if (Math.abs(sum[0] + sum[1] + sum[2] - 10) > 0.01) return { ok: false, tip: '' };
    const noTop = !mats.some((id, i) => id && t[i] === 0), ideal = noTop ? S.IDEAL0 : S.IDEAL;
    for (let k = noTop ? 1 : 0; k < 3; k++) {
      const [a, b] = ideal[k];
      if (sum[k] < a) return { ok: false, tip: ['前調少一點，開場會比較平淡', '中調偏少，主角不夠明顯', '沒有足夠後調，香味很快散掉'][k] };
      if (sum[k] > b) return { ok: false, tip: ['前調偏多，香味散得比較快', '中調偏多，層次會變少', '後調偏多，聞起來比較厚重'][k] };
    }
    const k = mats.findIndex((id, i) => id && S.mat(id).str >= 1.5 && r[i] > [2, 4, 1][t[i]]);
    if (k >= 0) return { ok: false, tip: S.mat(mats[k]).name + '味道很強，少一點更好' };
    return { ok: true, tip: noTop ? '沒有前調，一開始就是主角，安靜而直接' : '比例平衡，層次很漂亮' };
  };
  S.family = function (mats, r) {
    const w = weigh(mats, r), f = {};
    mats.forEach((id, k) => { const n = S.mat(id).fam; f[n] = (f[n] || 0) + w[k]; });
    return Object.keys(f).sort((a, b) => f[b] - f[a]).slice(0, 2).join('') + '調';
  };
  S.topAxes = (f) => f.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).slice(0, 2).map((x) => x[1]);
  S.recipeOf = (mats, r, t) => (mats.length === 3 && (!t || t.join() === '0,1,2') && r.every((x) => x >= 1) && S.RECIPES.find((q) => q.t === mats[0] && q.m === mats[1] && q.b === mats[2])) || null;
  const round10 = (v) => Math.max(10, Math.round(v / 10) * 10);
  S.mkScent = function (o) {
    const t = by(S.TYPES, o.type), rec = S.recipeOf(o.mats, o.r, o.t), bal = S.balance(o.mats, o.r, o.t).ok;
    const cost = Math.round(o.mats.reduce((a, id) => a + 6 + S.mat(id).lv, 0) + t.cost * 0.8);
    return Object.assign({ kind: 'scent', price: 0, stock: 0, ad: 0, on: true, hist: [], cost, base: round10(cost * 2.9 * (0.6 + 0.4 * t.k) * (rec ? 1.2 : 1) * (bal ? 1.15 : 1)) }, o);
  };
  S.mkCloth = function (o) {
    const c = S.style(o.style).cost + by(S.FABRICS, o.fabric).lv * 2;
    return Object.assign({ kind: 'cloth', price: 0, stock: 0, ad: 0, on: true, hist: [], cost: c, base: round10(c * 2.6) }, o);
  };
  S.priceOf = (p) => round10(p.base * [1, 0.8, 1.25][p.price]);
  S.batch = (p) => (p.kind === 'scent' ? 6 : 4);
  S.batchCost = (p) => p.cost * S.batch(p);
  S.prod = (st, id) => by(st.prods, id);
  // 沒錢時照樣能做：付得起多少付多少，不會卡住
  S.make = function (st, p) {
    st.money = Math.max(0, st.money - S.batchCost(p));
    p.stock += S.batch(p);
  };
  S.addProduct = function (st, o) {
    const p = o.kind === 'scent' ? S.mkScent(o) : S.mkCloth(o);
    p.id = st.nid++; st.prods.push(p); S.make(st, p);
    let rec = null;
    if (p.kind === 'scent') { const q = S.recipeOf(p.mats, p.r, p.t); if (q && !st.found.includes(q.name)) { st.found.push(q.name); S.addXp(st, 25); rec = q; } }
    return { p, rec };
  };
  S.removeProduct = function (st, id) { st.prods = st.prods.filter((p) => p.id !== id); st.mods.forEach((m) => (m.items = m.items.filter((i) => !(i.k === 'p' && i.id === id)))); };
  S.unlist = function (st, id) { S.prod(st, id).on = false; st.mods.forEach((m) => (m.items = m.items.filter((i) => !(i.k === 'p' && i.id === id)))); };
  S.AD = 100;
  S.advertise = function (st, id) { const p = S.prod(st, id); if (st.money < S.AD || p.ad > 0) return false; st.money -= S.AD; p.ad = 3; st.adSpent = (st.adSpent || 0) + S.AD; return true; };

  // ── 櫃子 ──
  const W = (m) => S.MODS[m.t].w;
  S.cellsOf = (cell, w) => (w === 1 ? [cell] : [cell, cell + 1]);
  S.fits = (cell, w) => cell >= 0 && cell < 9 && (cell % 3) + w <= 3;
  S.at = (st, cell) => st.mods.find((m) => m.cell != null && S.cellsOf(m.cell, W(m)).includes(cell));
  // 搬到 cell：回傳 {櫃子id: 新格子} 或 null（放不下）。被擠開的櫃子換到原本的位置
  S.planMove = function (st, id, cell) {
    const m = by(st.mods, id), w = W(m);
    if (!S.fits(cell, w)) { cell -= 1; if (!S.fits(cell, w)) return null; }
    const from = m.cell, target = S.cellsOf(cell, w), out = { [id]: cell };
    const others = st.mods.filter((o) => o.cell != null && o.id !== id);
    const hit = others.filter((o) => S.cellsOf(o.cell, W(o)).some((c) => target.includes(c)));
    if (!hit.length) return out;
    if (from == null) return null;
    const used = new Set(target);
    others.forEach((o) => hit.includes(o) || S.cellsOf(o.cell, W(o)).forEach((c) => used.add(c)));
    const rowOf = (c) => Math.floor(c / 3), cand = [from];
    [rowOf(from), rowOf(cell)].forEach((r) => [0, 1, 2].forEach((c) => cand.push(r * 3 + c)));
    for (const o of hit.sort((a, b) => W(b) - W(a) || a.cell - b.cell)) {
      const c = cand.find((c) => S.fits(c, W(o)) && S.cellsOf(c, W(o)).every((x) => !used.has(x)));
      if (c == null) return null;
      out[o.id] = c; S.cellsOf(c, W(o)).forEach((x) => used.add(x));
    }
    return out;
  };
  S.move = function (st, id, cell) { const p = S.planMove(st, id, cell); if (!p) return false; st.mods.forEach((m) => { if (p[m.id] != null) m.cell = p[m.id]; }); return true; };
  S.freeCell = (st, w) => { for (let c = 0; c < 9; c++) if (S.fits(c, w) && S.cellsOf(c, w).every((x) => !S.at(st, x))) return c; return null; };
  S.buyMod = function (st, t) {
    const d = S.MODS[t]; if (st.money < d.price || S.L(st) < d.lv) return null;
    st.money -= d.price; const m = { id: st.nid++, t, cell: null, c: 'pink', items: [] }; if (S.putMod) S.putMod(st, m); else m.cell = S.freeCell(st, d.w); st.mods.push(m); return m;
  };
  // 擺飾：買一個就能放一個；沒放出去的在倉庫
  S.decoLeft = (st, id) => st.deco[id] || 0;

  S.itemW = function (st, it, mode) {
    const s = it.s || 1;
    if (it.k === 'doll') return 74 * s;
    if (it.k === 'd') return 24 * s; if (it.k === 'f') return 38 * s;
    const p = S.prod(st, it.id);
    if (!p || p.kind === 'scent') return 18 * s;
    const sl = S.style(p.style).slot, big = ['top', 'bottom', 'dress', 'outer'].includes(sl);
    return (big ? { hang: 36, stand: 44, fold: 27 }[mode] : 26) * s;
  };
  // 找空位放進櫃子，放不下回 null
  S.place = function (st, mod, it, sh0) {
    const d = S.MODS[mod.t];
    if (it.k === 'doll' && !d.doll) return null;
    const p = it.k === 'p' && S.prod(st, it.id), cloth = p && p.kind === 'cloth';
    const order = d.sh.map((_, i) => i).filter((i) => (it.k === 'doll' ? i === 0 : d.sh[i][3] !== 'hang' || cloth));
    if (sh0 != null && order.includes(sh0)) { order.splice(order.indexOf(sh0), 1); order.unshift(sh0); }
    for (const i of order) {
      const [, x0, x1, mode] = d.sh[i], w = S.itemW(st, it, mode);
      const doll = it.k === 'doll'; // 店員站得比商品開：三位剛好站滿娃娃角（跟開店時的位置一樣），收回一位後換別人上得去
      for (let x = doll ? x0 + 10 : x0 + w / 2 - 6; x <= (doll ? x1 - 8 : x1 - w / 2 + 6); x += 2) {
        if (mod.items.every((o) => o.sh !== i || Math.abs(o.x - x) >= (S.itemW(st, o, mode) + w) / 2 - 2)) { const n = Object.assign({ s: 1 }, it, { x, sh: i }); mod.items.push(n); return n; }
      }
    }
    return null;
  };
  // 用手指滑到任何位置：靠近層板會輕輕吸住，其他高度就停在那裡（dy＝離層板多遠）
  S.slide = function (st, mod, o, x, y) {
    const d = S.MODS[mod.t], cloth = o.k === 'p' && S.prod(st, o.id).kind === 'cloth', W = d.w === 2 ? 246 : 122;
    let best = 0, bd = 1e9;
    d.sh.forEach((q, i) => { if (o.k === 'doll' ? i !== 0 : q[3] === 'hang' && !cloth) return; const k = Math.abs(q[0] - y); if (k < bd) { bd = k; best = i; } });
    const q = d.sh[best], hang = q[3] === 'hang'; o.sh = best;
    o.x = Math.round(clamp(x, 8, W - 8) * 2) / 2;
    const dy = clamp(y, hang ? 8 : o.k === 'doll' ? 90 : 20, 138) - q[0];
    o.dy = Math.abs(dy) < 3 ? 0 : Math.round(dy * 2) / 2;
  };
  S.autoPlace = function (st, pid) {
    const p = S.prod(st, pid), pref = p.kind === 'scent' ? ['shelf', 'taster', 'table', 'counter'] : ['rack', 'acc', 'window', 'table', 'shelf'];
    const list = st.mods.filter((m) => m.cell != null && pref.includes(m.t)).sort((a, b) => pref.indexOf(a.t) - pref.indexOf(b.t));
    for (const m of list) if (S.place(st, m, { k: 'p', id: pid })) return m;
    return null;
  };
  S.displayed = function (st) {
    const out = {};
    st.mods.forEach((m) => { if (m.cell != null) m.items.forEach((i) => { if (i.k === 'p') (out[i.id] = out[i.id] || []).push(m); }); });
    return out;
  };

  // ── 開店 ──
  S.guestCount = (st) => 10 + Math.round(st.lv * 1.3) + Math.min(6, Math.floor(st.mods.reduce((a, m) => a + (m.cell != null ? m.items.reduce((n, i) => n + (i.k === 'd' ? 1 : i.k === 'f' ? 2 : 0), 0) : 0), 0) / 4));
  S.open = function (st) { st.phase = 'open'; st.today = { left: S.guestCount(st), sales: {}, income: 0, cost: 0, buyers: 0, guests: 0 }; };
  S.openAsks = function (st, rnd) { st.today.asks = S.planAsks(st, rnd); };
  S.newGuest = function (rnd) { return { axis: Math.floor(rnd() * 6), tag: Math.floor(rnd() * 4), cloth: rnd() < 0.5, rich: rnd(), bought: 0 }; };
  S.chance = function (st, g, p, mods) {
    let c = 0.2 + Math.max(0, ...mods.map((m) => S.MODS[m.t].bonus));
    if (p.kind === 'scent') { const f = S.feel(p.mats, p.r); c += S.topAxes(f).includes(g.axis) ? 0.26 : f[g.axis] < 0.4 ? -0.1 : 0.04; if (S.recipeOf(p.mats, p.r, p.t)) c += 0.05; if (S.balance(p.mats, p.r, p.t).ok) c += 0.05; if (g.cloth) c -= 0.06; }
    else { c += S.style(p.style).tag === g.tag ? 0.24 : 0; if (!g.cloth) c -= 0.06; if (Object.values(st.wear).some((w) => Object.values(w).some((x) => x && x[0] === p.style))) c += 0.12; }
    c += [0, 0.12, -0.14 + g.rich * 0.1][p.price] + (p.ad > 0 ? 0.2 : 0) + S.mood(st, p) - g.bought * 0.3;
    return clamp(c, 0.03, 0.95);
  };
  // 客人想看哪幾樣：廣告中的比較容易被注意到
  S.wish = function (st, g, rnd) {
    const disp = S.displayed(st), pool = st.prods.filter((p) => p.on && disp[p.id]).map((p) => ({ p, w: (p.ad > 0 ? 2.2 : 1) * ((p.kind === 'cloth') === g.cloth ? 1.4 : 1) * Math.min(1.6, 0.8 + 0.2 * disp[p.id].length) }));
    const out = [], n = rnd() < 0.5 ? 2 : 3;
    while (pool.length && out.length < n) {
      let r = rnd() * pool.reduce((a, x) => a + x.w, 0), i = 0;
      while (i < pool.length - 1 && (r -= pool[i].w) > 0) i++;
      const p = pool.splice(i, 1)[0].p, ms = disp[p.id];
      out.push({ pid: p.id, mod: ms[Math.floor(rnd() * ms.length)].id });
    }
    return out;
  };
  S.visit = function (st, g, pid, rnd) {
    const p = S.prod(st, pid); if (!p || !p.on) return { buy: false, say: '咦，收起來了' };
    if (p.stock <= 0 && st.lv >= 5 && st.money >= S.batchCost(p)) S.make(st, p);
    if (p.stock <= 0) return { buy: false, say: '可惜，賣完了' };
    const mods = S.displayed(st)[pid] || [];
    if (rnd() < S.chance(st, g, p, mods)) {
      const price = S.priceOf(p), t = st.today;
      p.stock--; st.money += price; g.bought++;
      if (g.bought === 1) t.buyers++;
      t.sales[pid] = (t.sales[pid] || 0) + 1; t.income += price; t.cost += p.cost; st.total.sold++;
      S.addXp(st, 6);
      return { buy: true, price, say: ['就是它了', '很有質感', '想送給朋友', '很適合我'][Math.floor(rnd() * 4)] };
    }
    if (p.price === 2) return { buy: false, say: '喜歡，但有點貴' };
    if (p.kind === 'scent') return { buy: false, say: S.topAxes(S.feel(p.mats, p.r)).includes(g.axis) ? '下次再買' : '想要' + S.AXES[g.axis] + '一點的' };
    return { buy: false, say: S.style(p.style).tag === g.tag ? '再想想' : '想找' + S.TAGS[g.tag] + '風的' };
  };
  S.close = function (st) {
    const t = st.today, ad = (st.adSpent || 0) + (st.flSpent || 0);
    st.prods.forEach((p) => { p.hist.push(p.on || t.sales[p.id] ? t.sales[p.id] || 0 : null); p.hist = p.hist.slice(-7); if (p.ad > 0) p.ad--; });
    st.ledger.push({ day: st.day, income: t.income, cost: t.cost + ad, profit: t.income - t.cost - ad, guests: t.guests, buyers: t.buyers });
    st.ledger = st.ledger.slice(-30); st.adSpent = 0; st.flSpent = 0; st.phase = 'closed'; st.today = null;
  };
  S.nextDay = function (st) { st.day++; st.phase = 'prep'; };
  S.status = function (st, p) {
    const h = p.hist.filter((x) => x != null).slice(-3);
    if (!p.on) return '已下架';
    if (!h.length) return '新品';
    const avg = (a) => a.reduce((x, y) => x + y, 0) / a.length, me = avg(h);
    const all = st.prods.filter((q) => q.on).map((q) => q.hist.filter((x) => x != null).slice(-3)).filter((a) => a.length).map(avg), mean = avg(all);
    if (me >= 2 && me >= mean * 1.3) return '熱賣';
    if (me === 0 || (me < 1 && me <= mean * 0.5)) return h.length < 2 && me > 0 ? '普通' : '滯銷';
    return '普通';
  };
  S.tip = function (st, p) {
    const d = S.displayed(st)[p.id];
    if (!d) return '還沒放到架上';
    if (p.stock <= 0) return '沒貨了，多做一點吧';
    if (p.price === 2) return '試試降一點價錢';
    if (!d.some((m) => S.MODS[m.t].bonus >= 0.08)) return '放到展示桌、試香台或櫥窗試試';
    if (p.kind === 'cloth') return '讓娃娃穿上同款試試';
    return '打廣告，或換個香味再試';
  };

  // ── 成長、委託 ──
  S.addXp = function (st, n) { st.xp += n; while (st.lv < S.MAXLV && st.xp >= S.need(st.lv)) { st.xp -= S.need(st.lv); st.lv++; (st.news = st.news || []).push(st.lv); } };
  S.unlocks = function (lv) {
    const l = [];
    if (S.OPEN) return lv === 5 ? ['賣完時娃娃自動補貨'] : l;
    S.MATS.forEach((x) => x.lv === lv && l.push('材料 ' + x.name)); S.TYPES.forEach((x) => x.lv === lv && l.push(x.name));
    S.STYLES.forEach((x) => x.lv === lv && l.push(x.name)); S.FABRICS.forEach((x) => x.lv === lv && l.push(x.name + '布料'));
    Object.values(S.MODS).forEach((x) => x.lv === lv && l.push(x.name)); S.DECOS.forEach((x) => x.lv === lv && l.push(x.name));
    (S.FLOWERS || []).forEach((x) => x.lv === lv && l.push('花材 ' + x.name)); (S.VASES || []).forEach((x) => x.lv === lv && l.push('花器 ' + x.name));
    if (lv === 5) l.unshift('賣完時娃娃自動補貨');
    return l;
  };
  S.newOrder = function (st, rnd) {
    const pick = (a) => a[Math.floor(rnd() * a.length)], who = pick(S.GUESTS.filter((n) => !(st.orders || []).some((o) => o && o.who === n)));
    if (rnd() < 0.55) {
      const mats = S.MATS.filter((x) => x.lv <= S.L(st)), a = pick(mats), axis = a.v.indexOf(Math.max(...a.v));
      return rnd() < 0.5 ? { who, kind: 'scent', axis, text: `想要一款聞起來很「${S.AXES[axis]}」的香氛。` } : { who, kind: 'scent', mat: a.id, text: `想要有「${a.name}」香味的香氛。` };
    }
    const s = pick(S.STYLES.filter((x) => x.lv <= S.L(st))), c = pick(S.COLORS);
    return rnd() < 0.5 ? { who, kind: 'cloth', style: s.id, text: `想找一件「${s.name}」。` } : { who, kind: 'cloth', slot: s.slot, color: c.id, text: `想找${c.name}色的${by(S.SLOTS, s.slot).name}。` };
  };
  S.orderOk = function (o, p) {
    if (p.kind !== o.kind || p.stock <= 0) return false;
    if (o.need) return S.grade(S.fit(S.needOf(o), p).s) === 2;
    if (o.kind === 'scent') return o.mat ? p.mats.includes(o.mat) : S.topAxes(S.feel(p.mats, p.r))[0] === o.axis;
    return o.style ? p.style === o.style : p.color === o.color && S.style(p.style).slot === o.slot;
  };
  S.fillOrders = function (st, rnd) { while (st.orders.length < 3) st.orders.push(S.newOrder(st, rnd)); };
  S.deliver = function (st, i, pid) {
    const o = st.orders[i], p = S.prod(st, pid); if (!S.orderOk(o, p)) return 0;
    const pay = round10(S.priceOf(p) * 1.8); p.stock--; st.money += pay; st.total.orders++; st.orders.splice(i, 1); S.addXp(st, 30); return pay;
  };
  // 離開時娃娃顧店：最多 8 小時、約平常三成
  S.away = function (st, ms) {
    const h = Math.min(8, ms / 3600000); if (h < 0.5 || !st.ledger.length) return 0;
    const l = st.ledger.slice(-3), avg = l.reduce((a, x) => a + Math.max(0, x.profit), 0) / l.length;
    const n = Math.round(avg * 0.3 * h / 10) * 10; st.money += n; return n;
  };
  S.encode = (st) => 'SHOP1:' + btoa(unescape(encodeURIComponent(JSON.stringify(st))));
  S.decode = function (code) {
    try { const c = String(code).replace(/\s+/g, ''); if (!c.startsWith('SHOP1:')) return null; const st = JSON.parse(decodeURIComponent(escape(atob(c.slice(6))))); return st && st.v === 1 && Array.isArray(st.mods) && Array.isArray(st.prods) ? st : null; } catch (e) { return null; }
  };
})();
