/* 人物與衣服資料。點的座標量自 tools/fit3.py 取下來的圖（畫布 700×1630，圖檔是它的 K 倍；穿好整套的外形，單件也用同一組點一起變形）；左、右兩個 x，同一個 y。 */
(function () {
  'use strict';
  const pts = (rows) => { const o = {}; for (const [k, y, l, r] of rows) { if (r == null) o[k] = [l, y]; else { o[k + 'L'] = [l, y]; o[k + 'R'] = [r, y]; } } return o; };
  const CX = 352, S = pts([['top', 32, 352], ['bun', 60, 290, 408], ['hair', 180, 266, 435], ['eye', 223, 319, 378], ['mouth', 286, 351], ['chin', 322, 351], ['neck', 332, 312, 389], ['sh', 400, 206, 495], ['band', 478, 273, 430], ['arm', 480, 182, 517], ['el', 560, 172, 527], ['fo', 700, 146, 548], ['cuff', 893, 222, 473], ['slv', 870, 134, 561], ['hand', 988, 220, 475], ['kn', 1100, 157, 544], ['coat', 1328, 246, 453], ['scarf', 1330, 142, 581], ['calf', 1480, 137, 563], ['hem', 1540, 75, 635], ['ft', 1600, 286, 407]]);
  const M = pts([['top', 28, 352], ['bun', 56, 284, 414], ['hair', 180, 257, 445], ['eye', 224, 318, 385], ['mouth', 288, 350], ['chin', 326, 350], ['neck', 337, 309, 394], ['sh', 400, 194, 507], ['band', 486, 269, 436], ['arm', 480, 162, 537], ['el', 560, 150, 547], ['fo', 700, 124, 569], ['cuff', 909, 205, 488], ['slv', 870, 107, 587], ['hand', 1004, 204, 491], ['kn', 1100, 132, 567], ['coat', 1328, 231, 457], ['scarf', 1330, 116, 609], ['calf', 1480, 107, 596], ['hem', 1540, 37, 670], ['ft', 1598, 280, 412]]);
  // 適中：兩個身形的正中間，用勻稱那張圖收窄（一張圖，布料清楚）
  const mid = {}; for (const k in S) mid[k] = [(S[k][0] + M[k][0]) / 2, (S[k][1] + M[k][1]) / 2];
  // 物品：slot＝同一格只能穿一件（沒寫＝自己一格）；z＝衣服由裡到外的順序；under＝跟這幾件一起穿時改穿在它裡面；art＝圖名（沒寫＝代號）；hair＝只能配這幾種髮型；no＝位置會打架、不能一起戴的
  const AO = ['ao', 'ao_b', 'ao_p'];      // 襖穿在裙子外面
  const items = {
    ru: { name: '繡金上襦', tab: '衣', slot: 'top', z: 10 },
    ru_p: { name: '淡粉上襦', tab: '衣', slot: 'top', z: 10 },
    ao: { name: '織金立領襖', tab: '衣', slot: 'top', z: 10 },
    ao_b: { name: '月白立領襖', tab: '衣', slot: 'top', z: 10 },
    ao_p: { name: '淡粉立領襖', tab: '衣', slot: 'top', z: 10 },
    song: { name: '妃色交領衫', tab: '衣', slot: 'top', z: 10 },
    daxiu: { name: '朱紅大袖襦', tab: '衣', slot: 'top', z: 10 },
    skirt: { name: '桃花齊胸裙', tab: '裙', slot: 'skirt', z: 20 },
    skirt_c: { name: '天青齊胸裙', tab: '裙', slot: 'skirt', z: 20 },      // _c、_v、_n、_g＝tools/dye4.py 染出來的顏色
    skirt_v: { name: '藕荷齊胸裙', tab: '裙', slot: 'skirt', z: 20 },
    mamian: { name: '朱紅馬面裙', tab: '裙', slot: 'skirt', z: 20, under: AO },
    mamian_n: { name: '寶藍馬面裙', tab: '裙', slot: 'skirt', z: 20, under: AO },
    mamian_g: { name: '墨綠馬面裙', tab: '裙', slot: 'skirt', z: 20, under: AO },
    baidie: { name: '墨梅百迭裙', tab: '裙', slot: 'skirt', z: 20 },      // 百迭裙、間色裙的腰帶好看，繫在襖外面
    jianse: { name: '朱白間色裙', tab: '裙', slot: 'skirt', z: 20 },
    robe: { name: '輕紗大袖衫', tab: '披', slot: 'robe', z: 30 },
    robe_p: { name: '淡粉大袖衫', tab: '披', slot: 'robe', z: 30 },
    beizi: { name: '煙粉褙子', tab: '披', slot: 'robe', z: 30 },
    bijia: { name: '琥珀比甲', tab: '披', slot: 'robe', z: 30 },
    yunjian: { name: '牡丹雲肩', tab: '披', slot: 'cape', z: 35 },
    scarf: { name: '鵝黃披帛', tab: '披', slot: 'scarf', z: 40 },
    scarf_p: { name: '胭脂披帛', tab: '披', slot: 'scarf', z: 40 },
    scarf_g: { name: '水綠披帛', tab: '披', slot: 'scarf', z: 40 },
    yingluo: { name: '蓮花瓔珞', tab: '飾', slot: 'neck', z: 45 },
    updo: { name: '雙環高髻', tab: '髮', slot: 'hair', art: 'h_updo' },
    low: { name: '低垂髻', tab: '髮', slot: 'hair', art: 'h_low' },
    twin: { name: '雙丫髻', tab: '髮', slot: 'hair', art: 'h_twin' },
    loops: { name: '雙垂髻', tab: '髮', slot: 'hair', art: 'h_loops' },
    crown: { name: '金絲花冠', tab: '飾', slot: 'crest', art: 'o_crown', hair: ['updo'] },
    phoenix: { name: '金鳳簪', tab: '飾', slot: 'crest', art: 'o_phoenix', hair: ['updo'] },
    peony: { name: '粉牡丹', tab: '飾', art: 'o_peony', hair: ['updo'] },
    velvet: { name: '紅絨花', tab: '飾', art: 'o_velvet', hair: ['updo'], no: ['peony', 'buyao'] },
    buyao: { name: '珍珠步搖', tab: '飾', art: 'o_buyao', hair: ['updo'] },
    pin: { name: '蜻蜓簪', tab: '飾', art: 'o_pin', hair: ['updo'] },
    comb: { name: '白玉梳', tab: '飾', art: 'o_comb', hair: ['low'] },
    plum: { name: '粉梅簪花', tab: '飾', art: 'o_plum', hair: ['low'] },
    butterfly: { name: '金蝶流蘇', tab: '飾', art: 'o_butterfly', hair: ['low'] },
    ribbon: { name: '珠花絲帶', tab: '飾', art: 'o_ribbon', hair: ['twin'] },
    earring: { name: '珍珠耳墜', tab: '飾', slot: 'ear', art: 'o_earring' },
    ear_jade: { name: '青玉耳墜', tab: '飾', slot: 'ear', art: 'o_ear_jade' },
    ear_red: { name: '紅穗耳墜', tab: '飾', slot: 'ear', art: 'o_ear_red' }
  };
  const B = window.H2BOX || {}; for (const k in items) if (!B[(items[k].art || k) + '0']) delete items[k];      // 還沒畫好的先不出現
  // 臉：pre＝圖名的前綴（頭是 h_<pre><髮型>，表情貼片是 face_<pre><表情>，小圖 t_face_<pre>）。每種髮型、每個表情都畫好的臉才出現
  const looks = ['smile', 'laugh', 'shy'], hairs = Object.keys(items).filter(k => items[k].slot === 'hair');
  const faces = [{ id: 'a', name: '溫婉', pre: '' }, { id: 'b', name: '清雅', pre: 'f2_' }, { id: 'c', name: '明豔', pre: 'f3_' }]
    .filter(f => hairs.every(h => B['h_' + f.pre + h + '0']) && looks.slice(1).every(l => B['face_' + f.pre + l + '0']));
  window.H2 = {
    W: 700, H: 1630, K: 1.5,
    M: { cx: CX, foot: 1600, hip: 860, neck: 345, fit: .94 },
    lin: { pic: [0, 1, 1], shot: [S, M, M], base: [S, mid, M], shapes: ['纖瘦', '適中', '勻稱'], looks, faces },     // 人物 1：pic＝三個身形各用哪張圖，shot＝那張圖上的點，base＝要變成的身形；looks[0] 已經畫在頭上，其他的疊 face_<表情>；faces＝可以選的臉
    tabs: ['衣', '裙', '披', '髮', '飾', '臉', '身'].filter(t => t !== '臉' || faces.length > 1), items,      // 只有一張臉時不顯示「臉」分頁
    first: ['ru', 'skirt', 'robe', 'scarf', 'updo', 'crown', 'peony', 'buyao', 'earring']      // 第一次打開穿的
  };
})();
