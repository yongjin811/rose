// 小舖資料：材料、款式、櫃子、擺飾、等級開放表。只有資料，不放規則。
(function () {
  const S = (window.S = window.S || {});
  // 六種感覺，材料的 v 依這個順序
  S.AXES = ['甜美', '清新', '溫柔', '優雅', '活潑', '神祕'];
  S.AXIS_COLOR = ['#f48fb1', '#6cc6b4', '#f3b58b', '#c49ae0', '#f2c14e', '#8b83c9'];
  // 香材照真實調香：note 0 前調／1 中調／2 後調；kind 精油＝蒸餾或冷壓、原精＝溶劑萃取、樹脂、香調＝花果本身萃取不出或量太少，由調香師用多種香料重現、合成＝實驗室製作
  // str 香氣強度（很強的少量就夠）；fam 香調家族；v 六種感覺
  const m = (id, name, note, lv, kind, fam, str, color, art, v, info) => ({ id, name, note, lv, kind, fam, str, color, art, v, info });
  S.NOTES = ['前調', '中調', '後調'];
  S.NOTE_INFO = ['一噴就聞到，約 15 分鐘散去', '前調散去後的主角，約 2～4 小時', '最慢出現、留最久，讓香味定下來'];
  S.IDEAL = [[2, 4], [3, 6], [1, 3]]; // 常見比例：前調 2～4 成、中調 3～6 成、後調 1～3 成
  S.IDEAL0 = [[0, 0], [5, 8], [2, 5]]; // 不放前調（單一花香那一類）：中調 5～8 成、後調 2～5 成
  S.TIER_MAX = 2; // 一段最多放幾種香材
  // 揮發速度介於兩段之間的香材，現實裡兩邊都有人用：值＝另一個可以放的位置
  S.ALSO = { lavender: 0, neroli: 0, pepper: 1, ylang: 2, osmanthus: 2, iris: 2 };
  S.MATS = [
    m('orange', '甜橙', 0, 1, '精油', '柑橘', 1, '#ffb35c', 'fruit', [2, 2, 0, 0, 3, 0], '冷壓果皮取得，明亮帶甜'),
    m('lemon', '檸檬', 0, 1, '精油', '柑橘', 1, '#ffe066', 'lemon', [0, 4, 0, 0, 3, 0], '冷壓果皮取得，清爽但散得快'),
    m('peach', '水蜜桃', 0, 1, '香調', '果香', 1, '#ffb7a8', 'peach', [4, 1, 2, 0, 1, 0], '多汁果香，由香料調出來'),
    m('bergamot', '佛手柑', 0, 2, '精油', '柑橘', 1, '#d8dd74', 'fruit', [0, 3, 1, 3, 1, 0], '古龍水和伯爵茶的經典香氣'),
    m('grapefruit', '葡萄柚', 0, 3, '精油', '柑橘', 1, '#ff9f8a', 'fruit', [1, 3, 0, 0, 4, 0], '微苦帶甜，很有精神'),
    m('mint', '薄荷', 0, 4, '精油', '草本', 1.6, '#8fdcc0', 'leaf', [0, 4, 0, 0, 2, 1], '涼感很強，少量就夠'),
    m('tea', '綠茶', 0, 5, '香調', '草本', 1, '#a9cf8f', 'leaf', [0, 3, 2, 2, 0, 0], '重現剛泡好的茶香'),
    m('pepper', '粉紅胡椒', 0, 7, '精油', '辛香', 1.4, '#f0889a', 'beads', [0, 1, 0, 2, 3, 3], '輕盈的辛香，讓花香更立體'),
    m('rose', '玫瑰', 1, 1, '精油', '花香', 1.2, '#ee7d9c', 'rose', [2, 0, 1, 4, 0, 0], '要很多花瓣才得到一點點，很珍貴'),
    m('jasmine', '茉莉', 1, 1, '原精', '花香', 1.3, '#fff6dc', 'flower', [2, 1, 1, 3, 0, 1], '濃郁白花，通常用溶劑萃取'),
    m('sakura', '櫻花', 1, 1, '香調', '花香', 1, '#ffc6d9', 'flower', [3, 1, 3, 1, 0, 0], '花香很淡，由香料重現'),
    m('lavender', '薰衣草', 1, 2, '精油', '草本', 1, '#b9a2e3', 'lav', [0, 2, 4, 1, 0, 1], '花香加草本，讓人放鬆'),
    m('lily', '鈴蘭', 1, 3, '香調', '花香', 1, '#e8f5e2', 'bell', [0, 3, 2, 3, 0, 0], '花朵萃取不出精油，靠調香師重現'),
    m('neroli', '橙花', 1, 4, '精油', '花香', 1, '#fff3cf', 'flower', [1, 3, 2, 3, 0, 0], '蒸餾苦橙的花，乾淨明亮'),
    m('peony', '牡丹', 1, 6, '香調', '花香', 1, '#f49ac1', 'rose', [2, 1, 1, 4, 1, 0], '水潤花瓣感，由香料重現'),
    m('ylang', '依蘭', 1, 8, '精油', '花香', 1.5, '#ffe39a', 'flower', [3, 0, 1, 2, 0, 3], '濃甜的熱帶花香，少量就夠'),
    m('vanilla', '香草', 2, 1, '原精', '甜香', 1, '#fbe7b2', 'pod', [4, 0, 3, 0, 0, 0], '取自熟成的香草莢'),
    m('musk', '白麝香', 2, 1, '合成', '麝香', 1, '#f3ecf4', 'cloud', [0, 2, 4, 2, 0, 0], '像乾淨衣服和皮膚的味道，不取自動物'),
    m('sandal', '檀香', 2, 1, '精油', '木質', 1, '#d2a679', 'wood', [1, 0, 3, 2, 0, 3], '奶油般滑順的木頭香'),
    m('cedar', '雪松', 2, 3, '精油', '木質', 1, '#b98b67', 'wood', [0, 2, 0, 2, 1, 3], '像剛削好的鉛筆，乾爽'),
    m('benzoin', '安息香', 2, 4, '樹脂', '甜香', 1, '#e0a15e', 'gem', [4, 0, 3, 0, 0, 1], '樹脂，像焦糖加香草，有定香效果'),
    m('patchouli', '廣藿香', 2, 5, '精油', '木質', 1.6, '#8f8a5a', 'leaf', [0, 0, 0, 3, 0, 4], '濃厚的泥土木質香，少量就夠'),
    m('amber', '琥珀', 2, 6, '香調', '琥珀', 1.2, '#e9a13b', 'gem', [2, 0, 1, 3, 0, 4], '不是寶石，是樹脂加香草調成的暖香'),
    m('tonka', '零陵香豆', 2, 8, '原精', '甜香', 1.1, '#9a6a53', 'beads', [3, 0, 3, 1, 0, 2], '像杏仁、香草加乾草'),
    // 2026-12-26 加的香材（一樣照真實調香分前中後）
    m('yuzu', '柚子', 0, 3, '精油', '柑橘', 1, '#f6e27a', 'fruit', [1, 4, 1, 1, 2, 0], '冷壓日本柚子的果皮，清亮帶一點花香'),
    m('pear', '西洋梨', 0, 2, '香調', '果香', 1, '#dfe6a0', 'peach', [3, 3, 2, 0, 1, 0], '水潤清甜，由香料調出來'),
    m('cassis', '黑醋栗', 0, 6, '原精', '果香', 1.3, '#7b5aa6', 'beads', [2, 2, 0, 1, 3, 2], '取自黑醋栗的芽，酸甜帶綠意，很有個性'),
    m('cardamom', '小荳蔻', 0, 5, '精油', '辛香', 1.3, '#b9cf9a', 'beads', [0, 3, 1, 2, 1, 2], '蒸餾種子取得，清涼的辛香'),
    m('osmanthus', '桂花', 1, 4, '原精', '花香', 1.2, '#f6c15a', 'flower', [3, 0, 3, 2, 0, 1], '像杏桃加一點皮革，秋天的味道'),
    m('violet', '紫羅蘭', 1, 3, '香調', '花香', 1, '#a58be0', 'flower', [2, 1, 3, 2, 0, 1], '粉粉的花香，由紫羅蘭酮重現'),
    m('iris', '鳶尾', 1, 8, '原精', '花香', 1.2, '#c9c2e6', 'flower', [0, 1, 3, 4, 0, 2], '取自放了三年的鳶尾根，粉質優雅，非常珍貴'),
    m('freesia', '小蒼蘭', 1, 2, '香調', '花香', 1, '#fff0a8', 'bell', [2, 3, 2, 1, 1, 0], '清透帶一點胡椒感，由香料重現'),
    m('vetiver', '岩蘭草', 2, 5, '精油', '木質', 1.4, '#9a9a6a', 'leaf', [0, 2, 0, 3, 0, 3], '蒸餾草根取得，乾燥的煙燻木質'),
    m('frank', '乳香', 2, 6, '樹脂', '樹脂', 1.2, '#e9dcb8', 'gem', [0, 2, 2, 3, 0, 3], '樹脂，帶檸檬和松香的清冷感，很古老的香料'),
    m('oakmoss', '橡木苔', 2, 7, '原精', '苔蘚', 1.5, '#7f8f6a', 'leaf', [0, 1, 0, 3, 0, 4], '西普香調的靈魂，像潮濕的森林，少量就夠'),
    m('cashmere', '喀什米爾木', 2, 4, '合成', '木質', 1, '#d9c7b8', 'cloud', [1, 0, 4, 2, 0, 1], '像毛衣一樣溫暖的木質麝香，實驗室製作'),
  ];
  S.MATS.forEach((x) => { if (S.ALSO[x.id] != null) x.also = S.ALSO[x.id]; });
  S.RECIPES = [
    ['lemon', 'neroli', 'musk', '古龍水'], ['bergamot', 'lavender', 'tonka', '馥奇香調'], ['bergamot', 'jasmine', 'patchouli', '西普香調'],
    ['orange', 'jasmine', 'vanilla', '橙花布丁'], ['peach', 'sakura', 'musk', '初戀信箋'], ['peach', 'rose', 'vanilla', '午後蜜桃塔'],
    ['tea', 'jasmine', 'musk', '茶屋清晨'], ['lemon', 'lily', 'musk', '雨後花園'], ['mint', 'lavender', 'cedar', '森林晚安'],
    ['bergamot', 'rose', 'sandal', '玫瑰伯爵茶'], ['lemon', 'lavender', 'vanilla', '檸檬瑪德蓮'], ['orange', 'peony', 'amber', '黃昏舞會'],
    ['peach', 'lavender', 'sandal', '午後亞麻'], ['tea', 'neroli', 'cedar', '月下庭院'], ['grapefruit', 'sakura', 'benzoin', '柚子果醬'],
    ['mint', 'lily', 'musk', '晨間露水'], ['pepper', 'rose', 'patchouli', '玫瑰之夜'], ['grapefruit', 'peony', 'musk', '粉紅雲朵'],
    ['orange', 'ylang', 'vanilla', '南法假期'], ['lemon', 'rose', 'musk', '粉色檸檬水'], ['peach', 'peony', 'amber', '公主的披肩'],
    ['tea', 'lavender', 'sandal', '老書房'], ['bergamot', 'neroli', 'cedar', '白襯衫'], ['pepper', 'jasmine', 'amber', '星空劇院'],
    ['grapefruit', 'neroli', 'cedar', '夏日晨跑'], ['peach', 'ylang', 'tonka', '蜜桃杏仁塔'], ['orange', 'rose', 'sandal', '暖暖圍爐'],
    ['lemon', 'jasmine', 'cedar', '山頂日出'], ['pepper', 'peony', 'benzoin', '玫瑰香檳'], ['tea', 'sakura', 'musk', '春天的信'],
    // 2026-12-26 加的配方（新香材）
    ['yuzu', 'freesia', 'musk', '柚子晨霧'], ['pear', 'freesia', 'cashmere', '梨花午後'], ['pear', 'violet', 'vanilla', '紫羅蘭糖'],
    ['cassis', 'rose', 'oakmoss', '莓果絲絨'], ['bergamot', 'rose', 'oakmoss', '玫瑰西普'], ['tea', 'osmanthus', 'sandal', '桂花烏龍'],
    ['cardamom', 'iris', 'vetiver', '灰色羊絨'], ['bergamot', 'iris', 'cashmere', '絲絨粉撲'], ['yuzu', 'lily', 'frank', '雪後初晴'],
    ['grapefruit', 'jasmine', 'vetiver', '夏日襯衫'], ['cardamom', 'osmanthus', 'tonka', '秋日甜點'], ['cassis', 'violet', 'cashmere', '暮色莓園'],
  ].map((r) => ({ t: r[0], m: r[1], b: r[2], name: r[3] }));
  // oil＝香料占比（%），mix＝另外加的基底，ml＝一份容量；照常見的實際做法
  S.TYPES = [
    { id: 'perfume', name: '淡香水', lv: 1, cost: 20, k: 1, oil: 10, mix: '調香酒精', ml: 30, info: '清爽，約留香 3～4 小時' },
    { id: 'edp', name: '淡香精', lv: 3, cost: 32, k: 1.3, oil: 18, mix: '調香酒精', ml: 30, info: '較濃，約留香 5～6 小時' },
    { id: 'candle', name: '香氛蠟燭', lv: 2, cost: 14, k: 0.85, oil: 8, mix: '大豆蠟', ml: 100, info: '融蠟後加香料，倒杯放涼' },
    { id: 'diffuser', name: '擴香瓶', lv: 4, cost: 30, k: 1.25, oil: 25, mix: '擴香基底液', ml: 100, info: '藤枝吸上來，慢慢散香' },
    { id: 'sachet', name: '香氛蠟磚', lv: 6, cost: 12, k: 0.75, oil: 8, mix: '大豆蠟＋蜜蠟', ml: 40, info: '掛衣櫃，不用點火' },
  ];
  S.BOTTLES = ['圓肚', '方瓶', '愛心', '水滴', '長頸', '花瓣', '星星', '寶石'];
  S.CAPS = ['圓珠', '金蓋', '蝴蝶結', '小花', '皇冠', '木塞'];
  S.LABELS = ['愛心', '小花', '星星', '月亮', '蝴蝶結', '素面'];
  S.COLORS = [['pink', '霧粉', '#e6b3b8'], ['rose', '乾燥玫瑰', '#b9697a'], ['cream', '香檳', '#ecdcc3'], ['white', '象牙白', '#fbf6f0'],
    ['lav', '藕紫', '#c0acc6'], ['mint', '鼠尾草', '#b4c4b0'], ['sky', '霧藍', '#afc0cf'], ['lemon', '奶油黃', '#ead9a2'],
    ['peach', '杏桃', '#e8bfa4'], ['choco', '可可', '#93705f'], ['berry', '酒紅', '#7f3f50'], ['blue', '丹寧', '#6f82a3']].map((c) => ({ id: c[0], name: c[1], hex: c[2] }));
  S.FABRICS = [['plain', '素色', 1], ['dot', '點點', 1], ['stripe', '條紋', 1], ['gingham', '格子', 1], ['flower', '碎花', 1], ['heart', '愛心', 2],
    ['berry', '草莓', 3], ['bow', '蝴蝶結', 4], ['cloud', '雲朵', 5], ['sakura', '櫻花', 6], ['lace', '蕾絲', 7], ['star', '星星', 8]].map((f) => ({ id: f[0], name: f[1], lv: f[2] }));
  S.SLOTS = [['hat', '帽飾'], ['face', '眼鏡'], ['neck', '頸飾'], ['top', '上衣'], ['bottom', '裙褲'], ['dress', '洋裝'], ['outer', '外套'], ['shoe', '鞋襪'], ['bag', '包包']].map((s) => ({ id: s[0], name: s[1] }));
  // 款式：id、名稱、部位、等級、成本、風格（跟客人喜好比對）
  const g = (id, name, slot, lv, cost, tag) => ({ id, name, slot, lv, cost, tag });
  S.TAGS = ['甜美', '優雅', '休閒', '浪漫'];
  S.STYLES = [
    g('beret', '貝雷帽', 'hat', 1, 45, 1), g('bowband', '緞帶髮箍', 'hat', 1, 35, 0), g('straw', '草帽', 'hat', 2, 50, 2), g('wreath', '花冠', 'hat', 3, 55, 3), g('beanie', '毛線帽', 'hat', 4, 50, 2), g('minihat', '羽毛小禮帽', 'hat', 5, 65, 1), g('crown', '珍珠髮冠', 'hat', 7, 80, 1), g('veil', '花飾頭紗', 'hat', 8, 110, 3),
    g('round', '圓框眼鏡', 'face', 1, 30, 1), g('heartg', '心形墨鏡', 'face', 4, 40, 0),
    g('scarf', '圍巾', 'neck', 1, 40, 2), g('pearl', '珍珠項鍊', 'neck', 3, 70, 1), g('tie', '蝴蝶領結', 'neck', 2, 30, 0), g('choker', '玫瑰頸鍊', 'neck', 5, 45, 3),
    g('tee', '短袖上衣', 'top', 1, 60, 2), g('blouse', '泡泡袖上衣', 'top', 1, 80, 3), g('knit', '毛衣', 'top', 1, 85, 2), g('hoodie', '連帽衣', 'top', 3, 90, 2), g('vest', '背心', 'top', 4, 60, 1), g('frill', '荷葉上衣', 'top', 6, 95, 1),
    g('pleat', '百褶裙', 'bottom', 1, 75, 0), g('tutu', '薄紗裙', 'bottom', 2, 90, 3), g('shorts', '短褲', 'bottom', 1, 60, 2), g('pants', '長褲', 'bottom', 3, 75, 2), g('cake', '蛋糕裙', 'bottom', 5, 95, 0),
    g('aline', 'A 字洋裝', 'dress', 1, 110, 1), g('pinafore', '吊帶裙', 'dress', 2, 105, 0), g('princess', '宮廷洋裝', 'dress', 5, 160, 3), g('apron', '圍裙洋裝', 'dress', 3, 120, 0), g('romper', '連身褲', 'dress', 6, 110, 2), g('slip', '緞面禮服', 'dress', 7, 190, 1),
    g('cardigan', '針織外套', 'outer', 2, 100, 1), g('cape', '小斗篷', 'outer', 4, 115, 3), g('coat', '牛角外套', 'outer', 6, 140, 2),
    g('mary', '瑪莉珍鞋', 'shoe', 1, 60, 1), g('boots', '短靴', 'shoe', 3, 75, 2), g('socks', '蕾絲襪', 'shoe', 1, 30, 0), g('ballet', '緞帶芭蕾鞋', 'shoe', 4, 70, 3),
    g('tote', '手提包', 'bag', 1, 65, 1), g('basket', '小提籃', 'bag', 3, 70, 3), g('hbag', '心形手袋', 'bag', 5, 80, 0), g('bouquet', '玫瑰捧花', 'bag', 6, 75, 3),
    // 2026-12-26 加的飾品
    g('turban', '蝴蝶結頭巾', 'hat', 2, 45, 2), g('camellia', '山茶花髮飾', 'hat', 3, 55, 1), g('lacecap', '蕾絲頭飾', 'hat', 4, 60, 0), g('earmuff', '毛絨耳罩', 'hat', 3, 50, 2), g('starpin', '星月髮夾', 'hat', 5, 40, 3), g('sailor', '水手帽', 'hat', 4, 55, 2),
    g('cateye', '貓眼墨鏡', 'face', 3, 40, 1), g('lacecol', '蕾絲領片', 'neck', 2, 50, 0), g('bell', '鈴鐺緞帶', 'neck', 1, 35, 0), g('xbag', '斜背小包', 'bag', 2, 70, 2), g('balloon', '心形氣球', 'bag', 4, 45, 3), g('parasol', '蕾絲陽傘', 'bag', 6, 85, 3),
  ];
  // 櫃子：w 佔幾格；sh 層板 [y, x0, x1, 擺法]。單位是 122×140 的小格
  S.MODS = {
    shelf: { name: '香氛櫃', w: 1, lv: 1, price: 600, sh: [[49, 20, 102, 'fold'], [85, 20, 102, 'fold'], [120, 20, 102, 'fold']], bonus: 0.03 },
    rack: { name: '衣架', w: 1, lv: 1, price: 700, sh: [[25, 18, 104, 'hang'], [120, 18, 104, 'fold']], bonus: 0.03 },
    table: { name: '展示桌', w: 2, lv: 1, price: 1200, sh: [[68, 14, 234, 'fold'], [117, 28, 220, 'fold']], bonus: 0.08 },
    counter: { name: '收銀台', w: 1, lv: 1, price: 800, sh: [[74, 14, 74, 'fold'], [26, 16, 106, 'fold']], bonus: 0.05, only: 1 },
    dolls: { name: '娃娃角', w: 2, lv: 1, price: 1500, sh: [[118, 36, 210, 'stand'], [20, 14, 232, 'fold']], bonus: 0.05, doll: 1 },
    taster: { name: '試香台', w: 1, lv: 1, price: 900, sh: [[73, 18, 104, 'fold'], [127, 34, 88, 'fold']], bonus: 0.12 },
    acc: { name: '飾品櫃', w: 1, lv: 2, price: 900, sh: [[41, 22, 100, 'fold'], [68, 22, 100, 'fold'], [97, 22, 100, 'fold'], [120, 22, 100, 'fold']], bonus: 0.05 },
    window: { name: '大櫥窗', w: 2, lv: 3, price: 2200, sh: [[108, 34, 214, 'stand']], bonus: 0.15, doll: 1 },
    sofa: { name: '休息沙發', w: 1, lv: 2, price: 1000, sh: [[106, 28, 94, 'fold'], [28, 20, 102, 'fold']], bonus: 0.02, doll: 1 },
    flower: { name: '花藝角', w: 1, lv: 1, price: 500, sh: [[63, 20, 102, 'fold'], [118, 20, 102, 'fold']], bonus: 0.02 },
  };
  S.DECOS = [['vase', '花瓶', 1, 60], ['gift', '禮物盒', 1, 50], ['books', '精裝書', 1, 40], ['frame', '相框', 1, 60], ['plant', '小盆栽', 1, 60], ['lamp', '桌燈', 2, 120],
    ['bunny', '絨毛兔', 2, 150], ['macaron', '馬卡龍塔', 3, 140], ['mirror', '圓鏡', 3, 160], ['music', '音樂盒', 4, 220], ['cakeb', '小蛋糕', 4, 120], ['shell', '貝殼', 5, 90], ['moon', '月亮燈', 6, 260], ['birdcage', '花鳥籠', 7, 300],
    // 熟客送的禮物：買不到，lv 0 只在拿到後出現
    ['poem', '外婆的詩集', 0, 0], ['metro', '節拍器', 0, 0], ['letter', '予安的原稿', 0, 0], ['poster', '簽名海報', 0, 0], ['speaker', '奶油白音響', 0, 0]].map((d) => ({ id: d[0], name: d[1], lv: d[2], price: d[3], gift: !d[2] }));
  S.WALLS = [['pink', 'plain', 0], ['cream', 'plain', 0], ['pink', 'stripe', 200], ['cream', 'dot', 200], ['lav', 'gingham', 250], ['mint', 'flower', 300], ['sky', 'cloud', 300], ['pink', 'heart', 300], ['peach', 'sakura', 350], ['lav', 'star', 350]].map((w, i) => ({ id: i, c: w[0], f: w[1], price: w[2] }));
  S.FLOORS = [['橡木', '#cda886', 0], ['玫瑰木', '#b98d7d', 0], ['白橡木', '#e4d6c8', 200], ['粉色大理石', '#e3c6c6', 250], ['胡桃木', '#8c6756', 250], ['鼠尾草石磚', '#b9c5b5', 300]].map((f, i) => ({ id: i, name: f[0], c: f[1], price: f[2] }));
  S.DOLLS = {
    mian: { name: '棉棉', sp: 'lamb', job: '招呼客人', say: ['慢慢逛，今天的光線很好。', '這款尾韻很柔，我自己也在用。', '櫃子換了位置，走起來更順了。', '要不要坐一下？我去泡茶。'], pat: ['欸嘿，癢癢的。', '你今天辛苦了，換我抱你。', '再一下下，好舒服。', '有你在，店裡就暖暖的。'] },
    li: { name: '栗栗', sp: 'squirrel', job: '做衣服', say: ['好版型，靠的是肩線。', '這塊布垂墜感很好，做裙子剛好。', '顏色降一階，就耐看很多。', '差一枚釦子，我再找找。'], pat: ['小心，我口袋裡有別針。', '尾巴可以摸，輕一點喔。', '被你一摸，靈感就來了。', '下次幫你也做一件。'] },
    pao: { name: '泡芙', sp: 'panda', job: '調香', say: ['前調是初見，後調才是留下來的人。', '再放一會兒，香味會更圓。', '今天濕度高，花香特別明顯。', '廣藿香一滴就夠了，相信我。'], pat: ['……再多一下也沒關係。', '你手上有玫瑰的味道。', '我沒有臉紅，是毛色。', '今天的你，像剛開的前調。'] },
    ke: { name: '可可', sp: 'fawn', job: '整理花材', say: ['今天的洋桔梗很新鮮，我多留了兩枝。', '花莖斜剪，水才吸得上去。', '這束配尤加利，味道會更乾淨。', '門口那盆，我早上澆過了。'], pat: ['耳朵會動，是因為開心。', '你身上有青草的味道。', '再摸一下，我就把花分你一朵。', '慢慢來，花也是一天一天開的。'] },
    yu: { name: '芋圓', sp: 'koala', job: '泡茶招待', say: ['水剛滾，茶要再等三十秒。', '這位客人喜歡坐窗邊，我記得。', '伯爵茶配佛手柑的香，很合。', '杯子先溫過，茶才不會涼得快。'], pat: ['……我沒有睡著，只是閉目養神。', '你的手很暖，像剛泡好的茶。', '抱一下再去忙，好嗎。', '有你在，午後就不趕了。'] },
    bu: { name: '布丁', sp: 'duck', job: '跑腿送貨', say: ['林小姐的包裹，我順路送過去。', '今天風大，緞帶我多繞了一圈。', '轉角麵包店出爐了，等等帶一份回來。', '這條街，我閉著眼都會走。'], pat: ['羽毛順著摸才不會亂。', '嘿，我跑得快，心也跳得快。', '再誇我一句，我就再跑一趟。', '回來能看到你，路就不遠。'] },
    tao: { name: '桃桃', sp: 'piglet', job: '包裝禮物', say: ['緞帶選霧粉的，拆的人會先笑。', '卡片留一點空白，話才寫得下。', '包裝紙的角要壓平，才顯得用心。', '這份我多放了一小包香氛袋。'], pat: ['鼻子不能捏，其他都可以。', '被你一摸，蝴蝶結都打歪了。', '你今天也很好看，我是說真的。', '把今天的好心情，也包起來吧。'] },
    ma: { name: '麻糬', sp: 'hamster', job: '記帳管庫存', say: ['白麝香剩兩瓶，該補了。', '這個月的花材，比上個月省了一成。', '帳我對過兩次，放心。', '好賣的那款，我多留了一格位置。'], pat: ['臉頰是軟的，不是藏了東西。', '等我記完這一筆……好，可以摸了。', '你一來，數字都變可愛了。', '今天的盈餘，是你的笑。'] },
    mi: { name: '奶酪', sp: 'kitten', job: '櫥窗陳列', say: ['櫥窗的燈我調暗了一格，瓶子比較好看。', '這瓶往左挪兩公分，光才穿得過去。', '路過的人停了三秒，代表陳列對了。', '新品放在視線的高度，其他的交給留白。'], pat: ['……可以，但只有你。', '下巴那裡，再一下。', '呼嚕聲是不小心的，別說出去。', '你坐著就好，我靠一下。'] },
    wan: { name: '捲捲', sp: 'puppy', job: '門口迎賓', say: ['歡迎光臨，外面風大，先進來吧。', '方太太到了，我去幫她拿傘。', '門把我擦過了，亮得可以照鏡子。', '這位是第一次來的客人，我記住了。'], pat: ['尾巴停不下來，請見諒。', '你回來了，我等了一整天。', '再摸一下，我可以站到打烊。', '有你在，每位客人我都想好好迎接。'] },
  };
  S.CREW_MAX = 3; // 同時上班（擺在店裡）的店員數
  S.GUESTS = ['林小姐', '花店老闆', '以晴', '書店店長', '方太太', '若彤', '攝影師', '琴老師', '安娜', '咖啡師', '子芸', '設計師'];
  // 每位街坊固定的樣子和穿搭（跟 S.GUESTS 同順序）：認得出她，才像真的常客
  S.LOOKS = [
    ['bear', 'hat:beret:plain:choco top:blouse:plain:cream bottom:pleat:gingham:choco shoe:mary:plain:choco'],
    ['bunny', 'hat:wreath:plain:pink dress:apron:flower:mint shoe:boots:plain:choco bag:basket:plain:mint'],
    ['cat', 'top:frill:plain:white:1 bottom:cake:plain:sky shoe:ballet:plain:sky neck:pearl:plain:cream'],
    ['pup', 'face:round:plain:choco top:vest:plain:choco bottom:pants:plain:cream shoe:mary:plain:choco neck:tie:plain:berry'],
    ['cat', 'hat:minihat:plain:berry dress:aline:plain:berry neck:pearl:plain:cream shoe:mary:plain:berry bag:tote:plain:choco'],
    ['bunny', 'hat:bowband:plain:rose top:knit:plain:pink bottom:tutu:plain:rose shoe:ballet:plain:rose'],
    ['pup', 'hat:beanie:plain:blue top:hoodie:plain:sky bottom:shorts:plain:blue shoe:boots:plain:choco'],
    ['bear', 'dress:pinafore:plain:blue neck:choker:plain:blue shoe:mary:plain:blue hat:beret:plain:blue'],
    ['cat', 'hat:straw:plain:lemon dress:princess:flower:lemon shoe:ballet:plain:cream bag:hbag:plain:peach'],
    ['bear', 'top:tee:stripe:cream bottom:pants:plain:choco outer:cardigan:plain:choco shoe:boots:plain:choco'],
    ['bunny', 'hat:beret:plain:lav top:blouse:plain:white bottom:pleat:gingham:lav shoe:socks:plain:white bag:tote:plain:lav'],
    ['pup', 'face:round:plain:berry dress:romper:plain:mint outer:cape:plain:cream shoe:ballet:plain:mint'],
  ].map(([sp, w]) => ({ sp, wear: Object.fromEntries(w.split(' ').map((q) => { const [k, ...v] = q.split(':'); return [k, v]; })) }));
  S.lookOf = (who) => S.LOOKS[S.GUESTS.indexOf(who)] || S.LOOKS[0];
  
})();
