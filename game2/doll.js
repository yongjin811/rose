/* 一個人身上的圖層：載入（只留有畫的那一塊）、由後到前排好、手指點到哪一件。
   圖名：<代號><0|1>＝衣服；<代號>b＝繞到身體後面的那一片；<代號>s＝落在裡面那層的陰影；torso＝中衣身體；hand＝手（永遠在衣服上面）；
   h_<髮型>＝整個頭；face_<表情>＝五官貼片；o_<飾品>。0＝纖瘦那張圖、1＝勻稱那張圖。
   臉可以選（X.face＝people.js faces 的第幾個）：第二張臉起圖名多一段前綴，h_f2_<髮型>、face_f2_<表情>；飾品所有臉共用。 */
(function () {
  'use strict';
  const D = window.H2, B = window.H2BOX || {}, IT = D.items, who = D.lin, cache = new Map();
  const X = window.DOLL = { dir: '../assets/h2/', SH: .34, ready: {}, face: 0 };
  X.url = k => X.dir + k + '.webp' + (X.V && X.V[k] ? '?v=' + X.V[k] : '');      // 上網版每張圖帶版本號（tools/site.py 加的 X.V）：沒變的直接用手機裡存的
  const hairy = id => IT[id] && IT[id].slot === 'hair';
  X.head = (id, f = X.face) => 'h_' + who.faces[f].pre + id;                     // 這張臉梳這個髮型的頭
  X.looks = (f = X.face) => who.looks.slice(1).map(n => 'face_' + who.faces[f].pre + n);
  X.thumb = id => 't_' + (hairy(id) ? who.faces[X.face].pre : '') + id;           // 衣櫃小圖（髮型的小圖跟著臉換）
  X.has = n => !!B[n + '0'];
  const one = (n, i) => {
    const k = n + i;
    if (!cache.has(k)) cache.set(k, new Promise((ok, no) => {
      const im = new Image();
      im.onload = () => {
        const W = im.naturalWidth, H = im.naturalHeight, b = B[k] || [0, 0, W, H], c = document.createElement('canvas'); c.width = b[2]; c.height = b[3]; c.getContext('2d').drawImage(im, -b[0], -b[1]);
        ok({ c, b, s: W / D.W, u: [b[0] / W, b[1] / H, b[2] / W, b[3] / H] });
      };
      im.onerror = () => { cache.delete(k); no(Error('沒有圖 ' + k)); }; im.src = X.url(k);
    }));
    return cache.get(k);
  };
  // 一個圖名 → [身形 0, 1, 2 各用的圖]
  X.set = n => X.ready[n] ? Promise.resolve(X.ready[n]) : Promise.all([0, 1].map(i => one(n, i))).then(a => X.ready[n] = who.pic.map(k => a[k]));
  X.art = id => hairy(id) ? X.head(id) : IT[id].art || id;
  X.parts = id => { const a = IT[id] ? X.art(id) : id; return [a, a + 'b', a + 's'].filter(X.has); };
  X.need = ids => Promise.all([].concat(ids).flatMap(id => X.parts(id).map(X.set)));
  X.core = () => X.need(['torso', 'hand', ...X.looks()]);
  X.prep = (f, hair) => Promise.all([X.head(hair, f), ...X.looks(f)].map(X.set));      // 換臉前先把那張臉的圖載好
  const toss = (n, P) => { if (X.ready[n]) { for (const a of new Set(X.ready[n])) P && P.free(a.c); delete X.ready[n]; cache.delete(n + 0); cache.delete(n + 1); } };
  X.sweep = (P, keep = []) => { const ok = new Set([...X.looks(), ...keep]); for (const n in X.ready) if (/^(h_|face_)/.test(n) && !ok.has(n)) toss(n, P); };      // 別張臉的圖用完就放掉
  X.drop = (id, P) => { for (const n of X.parts(id)) toss(n, P); };

  // 衣服由裡到外的順序（不同搭配順序不同：例如襖穿在馬面裙外面，齊胸裙繫在上衣外面）
  X.order = ids => { const z = k => { const u = (IT[k].under || []).find(q => ids.includes(q)); return u ? IT[u].z - .5 : IT[k].z; }; return ids.filter(k => IT[k] && IT[k].z).sort((a, b) => z(a) - z(b)); };
  // op＝{物品:穿著的程度 0～1}；look＝每種表情的濃度；first＝正要換上的髮型（墊在最下面，舊的在上面淡出）；old＝{n:換臉前那個頭的圖名, o:還剩多少}，蓋在新的臉上淡出。回傳由後到前的圖層，還沒載好的先不畫
  X.layers = (op, look = [], first, old) => {
    const ids = Object.keys(op).filter(k => op[k] > 0 && IT[k]), g = X.order(ids), L = [];
    const add = (n, o, sh) => { const a = X.ready[n]; if (a && o > 0) L.push(Object.assign([...a], { o, sh, n })); };
    for (const k of g) add(k + 'b', op[k]);
    add('torso', 1);
    for (const k of g) { add(k + 's', op[k] * X.SH, 1); add(k, op[k]); }
    add('hands', X.SH, 1); add('hand', 1);
    for (const k of ids.filter(k => IT[k].slot === 'hair').sort((a, b) => (b === first) - (a === first))) add(X.art(k), k === first ? 1 : op[k]);
    X.looks().forEach((n, i) => add(n, look[i + 1] || 0));
    if (old) add(old.n, old.o);
    for (const k of ids.filter(k => X.art(k).startsWith('o_'))) { add(X.art(k) + 's', op[k] * X.SH, 1); add(X.art(k), op[k]); }
    return L;
  };

  // 原圖上 (x, y)（畫布座標）這一點，圖層 n 有多不透明（0～255）；r＝往外多找幾點（小飾品好點）
  X.alpha = (n, i, x, y, r = 0) => {
    const a = (X.ready[n] || [])[i]; if (!a) return 0;
    if (!a.hit) { const q = 4, c = document.createElement('canvas'); c.width = Math.ceil(a.b[2] / q); c.height = Math.ceil(a.b[3] / q); const g = c.getContext('2d'); g.drawImage(a.c, 0, 0, c.width, c.height); a.hit = { w: c.width, h: c.height, q, d: g.getImageData(0, 0, c.width, c.height).data }; }
    const h = a.hit; let m = 0;
    for (let dy = -r; dy <= r; dy += r || 1) for (let dx = -r; dx <= r; dx += r || 1) {
      const px = Math.round(((x + dx) * a.s - a.b[0]) / h.q), py = Math.round(((y + dy) * a.s - a.b[1]) / h.q);
      if (px >= 0 && py >= 0 && px < h.w && py < h.h) m = Math.max(m, h.d[(py * h.w + px) * 4 + 3]);
    }
    return m;
  };
  // 手指按在哪一件上（最外面的優先；髮型不能脫所以不算）
  X.pick = (op, i, x, y) => {
    const ids = Object.keys(op).filter(k => op[k] > .5 && IT[k]);
    for (const k of ids.filter(k => X.art(k).startsWith('o_')).reverse()) if (X.alpha(X.art(k), i, x, y, 7) > 70) return k;
    for (const k of X.order(ids).reverse()) if (X.alpha(k, i, x, y) > 70 || X.alpha(k + 'b', i, x, y) > 70) return k;
    return null;
  };
})();
window.DOLL.V = {"ao0":"2758bf8b","ao1":"bf5fab75","ao_b0":"816f645d","ao_b1":"993704f6","ao_bs0":"5f69ffc0","ao_bs1":"d4b8bda7","ao_p0":"927a4fca","ao_p1":"7e7aa991","ao_ps0":"5f69ffc0","ao_ps1":"d4b8bda7","aos0":"5f69ffc0","aos1":"d4b8bda7","baidie0":"b3f69ac6","baidie1":"4e9f541f","baidies0":"9c829883","baidies1":"daea5a53","beizi0":"37dea490","beizi1":"3664974d","beizib0":"3dafae78","beizib1":"7ee4592c","beizis0":"5f651fe8","beizis1":"6052399a","bijia0":"ab105009","bijia1":"3e30ddec","bijias0":"e23eae03","bijias1":"7d1f8164","daxiu0":"f100aaf1","daxiu1":"1b34e9c7","daxius0":"3cda69ca","daxius1":"6eafef64","face_f2_laugh0":"8f4bdbc1","face_f2_laugh1":"41882ef4","face_f2_shy0":"deb29fc8","face_f2_shy1":"d5aa7739","face_f3_laugh0":"b45f5119","face_f3_laugh1":"22dda190","face_f3_shy0":"023e2527","face_f3_shy1":"de07c6d7","face_laugh0":"5cd20bea","face_laugh1":"b3d3d664","face_shy0":"01a0fce5","face_shy1":"41349531","h_f2_loops0":"32a74063","h_f2_loops1":"75a301b9","h_f2_low0":"ba174b8c","h_f2_low1":"0bff6b4e","h_f2_twin0":"3e2e43eb","h_f2_twin1":"93badc4c","h_f2_updo0":"11efb2ec","h_f2_updo1":"aa0a0205","h_f3_loops0":"f0d1f16f","h_f3_loops1":"26d63b12","h_f3_low0":"5efa13af","h_f3_low1":"b06c7e79","h_f3_twin0":"95fdb860","h_f3_twin1":"e8860538","h_f3_updo0":"1ae18977","h_f3_updo1":"72b550c0","h_loops0":"9a1fda96","h_loops1":"d3297b17","h_low0":"663df250","h_low1":"d91fa07a","h_twin0":"bba0f8d9","h_twin1":"6c4dcccf","h_updo0":"1a8fa42b","h_updo1":"3b20e122","hand0":"6d537a46","hand1":"a99b1afe","hands0":"db70f68c","hands1":"1da238a3","jianse0":"e2755c0c","jianse1":"6da69662","jianses0":"0232941c","jianses1":"a3c3eb50","mamian0":"55e5df1e","mamian1":"95bb8df9","mamian_g0":"33dacd99","mamian_g1":"e3567722","mamian_gs0":"a41c2a88","mamian_gs1":"9e820418","mamian_n0":"1688e597","mamian_n1":"b1432e86","mamian_ns0":"a41c2a88","mamian_ns1":"9e820418","mamians0":"a41c2a88","mamians1":"9e820418","o_butterfly0":"80b4b559","o_butterfly1":"df13da15","o_butterflys0":"005ae6ad","o_butterflys1":"972dab6f","o_buyao0":"1ebc50d0","o_buyao1":"9e347d65","o_buyaos0":"b6ff12c6","o_buyaos1":"2add713b","o_comb0":"8c4fdfe9","o_comb1":"b2742c08","o_combs0":"d3c421c8","o_combs1":"44446406","o_crown0":"3cd6f38b","o_crown1":"98c24846","o_crowns0":"034bc8bf","o_crowns1":"c90601cd","o_ear_jade0":"653c201e","o_ear_jade1":"360fe2b2","o_ear_jades0":"b757a69c","o_ear_jades1":"0cc0f703","o_ear_red0":"8100f120","o_ear_red1":"0a0f3aca","o_ear_reds0":"033b3001","o_ear_reds1":"c868c7d4","o_earring0":"4813de2d","o_earring1":"4de275cc","o_earrings0":"b94ca68f","o_earrings1":"b2c59c76","o_peony0":"62c93355","o_peony1":"142de9bd","o_peonys0":"a0bda0e9","o_peonys1":"caf87bf5","o_phoenix0":"cf52d6b9","o_phoenix1":"609eff6d","o_phoenixs0":"f0870090","o_phoenixs1":"c67d4687","o_pin0":"aa1722cd","o_pin1":"1a53ba92","o_pins0":"7b81c277","o_pins1":"e62698ee","o_plum0":"ab7191d5","o_plum1":"718f44e6","o_plums0":"ca503d41","o_plums1":"71e2d87d","o_ribbon0":"74cbdebd","o_ribbon1":"d7001e04","o_ribbons0":"3504da21","o_ribbons1":"917e8c92","o_velvet0":"668a053e","o_velvet1":"e156bcd0","o_velvets0":"b269f1a7","o_velvets1":"c105a7ca","robe0":"53c3a8af","robe1":"0c8b73cf","robe_p0":"fc28b5a7","robe_p1":"9baa2597","robe_pb0":"1b01514d","robe_pb1":"6cede49d","robe_ps0":"f0496729","robe_ps1":"06123624","robeb0":"693fdc75","robeb1":"9378d778","robes0":"f0496729","robes1":"06123624","ru0":"58dd0027","ru1":"1cd803aa","ru_p0":"8dc9f7da","ru_p1":"7dfc789b","ru_ps0":"92e4a51b","ru_ps1":"1a547a78","rus0":"92e4a51b","rus1":"1a547a78","scarf0":"394c1b32","scarf1":"1fe6dd06","scarf_g0":"094ad062","scarf_g1":"824a1eca","scarf_gs0":"4cb06c7d","scarf_gs1":"be7fef78","scarf_p0":"1a78e631","scarf_p1":"4f598a75","scarf_ps0":"4cb06c7d","scarf_ps1":"be7fef78","scarfs0":"4cb06c7d","scarfs1":"be7fef78","skirt0":"2ff3f85a","skirt1":"215b804f","skirt_c0":"341aa9b3","skirt_c1":"270ce218","skirt_cs0":"87832dc2","skirt_cs1":"a924b8fd","skirt_v0":"9592ef55","skirt_v1":"ba3e11a9","skirt_vs0":"87832dc2","skirt_vs1":"a924b8fd","skirts0":"87832dc2","skirts1":"a924b8fd","song0":"2fc898a3","song1":"e9d0a0c0","songs0":"c14dd14f","songs1":"e0a68678","t_ao":"dc1f6b3e","t_ao_b":"d9f7a86c","t_ao_p":"6b2a32da","t_baidie":"c7a2bdc6","t_beizi":"fc24caf1","t_bijia":"ec9f0474","t_butterfly":"929e50ef","t_buyao":"63d6055f","t_comb":"5ebab911","t_crown":"fdd75767","t_daxiu":"62c7e0f7","t_ear_jade":"45048d4c","t_ear_red":"c5c111ad","t_earring":"60556c29","t_f2_loops":"360752f7","t_f2_low":"9a80b601","t_f2_twin":"bd2b1108","t_f2_updo":"c53da957","t_f3_loops":"fe3f6fba","t_f3_low":"93a5585b","t_f3_twin":"5f463799","t_f3_updo":"a337cdbb","t_face_":"b30d38ee","t_face_f2_":"ea713a75","t_face_f3_":"8953d0ab","t_jianse":"c4df7554","t_loops":"ca1d1b8f","t_low":"f63d5ecd","t_mamian":"22fd14b5","t_mamian_g":"dec0a3c7","t_mamian_n":"af1fb1a3","t_peony":"c76235fd","t_phoenix":"ac1fe799","t_pin":"95df0122","t_plum":"9e1b4be1","t_ribbon":"02df5b32","t_robe":"74986ead","t_robe_p":"b3ca6109","t_ru":"175b6dde","t_ru_p":"92691317","t_scarf":"1adbe736","t_scarf_g":"2b510195","t_scarf_p":"e410f50c","t_skirt":"c23bbf50","t_skirt_c":"28404857","t_skirt_v":"f79d68fd","t_song":"b1d7547e","t_twin":"dc9a6f5c","t_updo":"cb215f13","t_velvet":"93d90cc4","t_yingluo":"295351fe","t_yunjian":"0ea9f798","torso0":"ff931518","torso1":"d5e76740","yingluo0":"6b209708","yingluo1":"ed1eb775","yingluos0":"bd53209b","yingluos1":"78d0e196","yunjian0":"9f9fe7d7","yunjian1":"890db726","yunjians0":"8869d022","yunjians1":"4dd92422"};
