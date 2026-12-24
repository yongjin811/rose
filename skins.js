// 店面風格：一鍵換整間（牆、地板、遮陽棚、花環、地毯、門口花盆、外面街景、櫃子配色）。
// 存檔：st.skin＝現在的風格、st.ownS＝有的風格、st.skF＝各風格選的地板（沒有＝原本的地板）。0 號是原本的店面，壁紙和地板照舊用 st.wall、st.floor。
// 櫃子配色 pal＝[一般櫃子, 娃娃角和櫃台]；還是上一個風格配色的櫃子才跟著換，自己換過顏色的不動。
(function () {
  const S = window.S, has = (n) => !!(S.has && S.has(n));
  S.SKINS = [
    ['rose', '玫瑰沙龍', 0, 'rose', ['cream', 'rose'], 0, 0, ['#f3c9cd', '#fbeee2', '#e6a9b2'], '粉色法式牆板、玫瑰花環'],
    ['winter', '冬日暖爐', 0, 'berry', ['cream', 'berry'], 395, 0, ['#ffffff', '#f4f7ff', '#ffffff'], '壁爐、雪夜、冷杉和紅漿果'],
    ['glass', '玻璃花房', 800, 'mint', ['white', 'mint'], 396, 0, ['#ffffff', '#cfe0c4', '#fbf6e6'], '玻璃拱窗、常春藤、鼠尾草地磚'],
    ['sea', '海岸白屋', 800, 'sky', ['white', 'sky'], 400, 0, ['#f2a08f', '#ffffff', '#f7c4b4'], '白牆拱門、碧藍的海、九重葛'],
    ['moon', '月光薰衣草', 1000, 'lav', ['white', 'lav'], 391, 0, ['#ffe9b8', '#d9cdf0', '#fff6dc'], '滿月窗景、紫藤、星星燈串'],
    ['deco', '香檳年代', 1200, '#4a4246', ['cream', 'choco'], 436, 42, ['#e9cf94', '#fff8ea', '#f3e3c0'], '金色扇形飾線、大理石、蘭花珍珠'],
  ].map((s, i) => ({ id: i, k: s[0], name: s[1], price: s[2], awn: s[3], pal: s[4], line: s[5], top: s[6], ptl: s[7], note: s[8] }));
  let cur = 0; // 正在畫的風格（試看時跟存檔不同）
  const now = () => S.SKINS[cur] || S.SKINS[0];
  S.skinNow = now; S.useSkin = (id) => (cur = S.SKINS[id] && (!id || S.skinReady(id)) ? id : 0);
  S.skinReady = (id) => !id || ['sk_', 'g_', 'st_', 'p_'].every((p) => has(p + S.SKINS[id].k));
  // 這個風格自己的圖；沒有就用原本的
  S.skArt = (p, base) => (cur && has(p + now().k) ? p + now().k : base);
  S.toSkin = (st) => { st.skin = S.SKINS[st.skin] ? st.skin : 0; st.ownS = [...new Set([0, 1].concat(st.ownS || []))]; st.skF = st.skF || {}; };
  const accent = (m) => (m.t === 'dolls' || m.t === 'counter' ? 1 : 0);
  // 換風格：回傳換好的櫃子顏色 [[id, 顏色]…]；all＝全部配成同色
  S.skinMods = (st, id, all) => { const a = (S.SKINS[st.skin || 0]).pal, b = S.SKINS[id].pal; return st.mods.map((m) => [m.id, all || m.c === a[accent(m)] ? b[accent(m)] : m.c]); };
  S.wearSkin = (st, id, all) => { S.skinMods(st, id, all).forEach(([i, c]) => (S.by(st.mods, i).c = c)); st.skin = id; };
  S.buySkin = (st, id) => { const k = S.SKINS[id]; if (st.ownS.includes(id)) return true; if (st.money < k.price) return false; st.money -= k.price; st.ownS.push(id); return true; };
  // 試看：不動存檔，只給畫面用的樣子
  S.trySkin = (st, id) => { const c = Object.fromEntries(S.skinMods(st, id)); return { ...st, skin: id, mods: st.mods.map((m) => ({ ...m, c: c[m.id] })) }; };
  S.floorId = (st) => (st.skin ? (st.skF && st.skF[st.skin] != null ? st.skF[st.skin] : -1) : st.floor[0]);
  S.setFloor = (st, id) => { if (st.skin) st.skF[st.skin] = id; else st.floor = [id, id, id]; };

  const shadeAt = (g, x, y, w, h, st, down) => { const q = down ? g.createLinearGradient(0, y, 0, y + h) : g.createLinearGradient(0, 0, w, 0); st.forEach(([a, c]) => q.addColorStop(a, c)); g.fillStyle = q; g.fillRect(x, y, w, h); };
  function room(st, big) {
    const k = S.SKINS[cur], fi = S.floorId(st), n = 'sk_' + k.k, f = S.ATLAS[n][0];
    return S.ph.reg(`${n}-${fi}-${big ? 'b' : 's'}`, () => {
      const w = big ? 1080 : 1170, h = big ? 1920 : 1296, yy = big ? Math.round(h * S.HLINE) : 354, c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d', { willReadFrequently: true }), im = S.ph.IMG[f], hw = k.line - k.top, ww = Math.min(1300, (hw * w) / yy); g.imageSmoothingQuality = 'high';
      g.drawImage(im, 650 - ww / 2, k.top, ww, hw, 0, 0, w, yy);
      const fh = 1300 - k.line - 4, fw = Math.min(1300, ((fh * w) / (h - yy)) * (big ? 1.25 : 1.2)); g.drawImage(im, 650 - fw / 2, k.line, fw, fh, 0, yy, w, h - yy);
      if (fi >= 0) S.ph.wood(g, yy, w, h - yy, S.FLOORS[fi].c);
      shadeAt(g, 0, yy, w, 50, [[0, '#3a24282e'], [1, '#3a242800']], true);
      if (big) { g.fillStyle = '#fff8f030'; g.fillRect(0, 0, w, h); } else shadeAt(g, 0, 0, w, h, [[0, '#4a2c3a2b'], [0.14, '#4a2c3a00'], [0.86, '#4a2c3a00'], [1, '#4a2c3a2b']]);
      return { w, h, c, type: 'image/jpeg' };
    });
  }
  S.hallOf = (st) => (cur ? room(st) : S.ph.hall(st.wall[0], st.floor[0]));
  S.hallBigOf = (st) => { S.useSkin(st.skin || 0); return cur ? room(st, true) : S.ph.hallBig(st.wall[0], st.floor[0]); };
  S.skinIcon = (st, id) => (id ? (has('t_' + S.SKINS[id].k) ? S.pic('t_' + S.SKINS[id].k).replace('<svg ', '<svg preserveAspectRatio="xMidYMin slice" ') : '') : `<svg viewBox="0 0 390 254" preserveAspectRatio="xMidYMin slice" aria-hidden="true">${S.ph.use(S.ph.hall(st.wall[0], st.floor[0]), 0, 0, 390, 432)}${S.ph.use(S.ph.plain('garland'), -6, -16, 402, 114)}</svg>`);
})();
