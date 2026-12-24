// 招呼客人、晨間小報、熟客故事：資料＋規則（不碰畫面）。
// 六種感覺 ax：0 甜美 1 清新 2 溫柔 3 優雅 4 活潑 5 神祕；衣服風格 tag：0 甜美 1 優雅 2 休閒 3 浪漫
(function () {
  const S = window.S, by = S.by, clamp = S.clamp;
  const RG = 'room', WR = 'wear', ROOM = ['candle', 'diffuser', 'sachet'];

  // ── 客人的生活需求 ──（ax 最想要的兩種感覺、no 不要的、mats 指定香材、use 放空間或擦在身上、tag／col／slot 是衣服）
  S.NEEDS = [
    { id: 'parents', kind: 'scent', ax: [2, 1], no: 5, text: '週末第一次見他父母。我不想太張揚，乾乾淨淨就好。', hint: '乾淨、溫和、不搶戲' },
    { id: 'interview', kind: 'scent', ax: [1, 3], no: 0, text: '明天面試。希望對方記得我說的話，不是記得我的香水。', hint: '清爽、俐落、有分寸' },
    { id: 'ex', kind: 'scent', ax: [3, 5], no: 0, text: '下週會在婚禮上遇到前任。我過得很好，想讓味道也這麼說。', hint: '成熟、有距離、讓人回頭' },
    { id: 'sleep', kind: 'scent', ax: [2, 5], no: 4, text: '最近總是三點醒來。有沒有聞了會慢下來的味道？', hint: '安靜、溫柔、偏木質' },
    { id: 'mom', kind: 'scent', ax: [3, 2], no: 4, text: '媽媽六十歲生日。她老是說不用買，可是每次都會偷偷聞我的手腕。', hint: '優雅的花香，柔和一點' },
    { id: 'move', kind: 'scent', ax: [2, 0], no: 5, text: '剛搬家，箱子還沒拆完。想先讓房間有一點家的味道。', hint: '溫暖、帶點甜' },
    { id: 'trip', kind: 'scent', ax: [4, 1], no: 5, text: '請了三年來第一次長假，明天的飛機。想把好心情也帶上。', hint: '明亮、有活力' },
    { id: 'first', kind: 'scent', ax: [0, 2], no: 5, text: '結婚十年，他說今晚要重新約會一次。我有點緊張，很好笑吧。', hint: '甜甜的、像剛認識的時候' },
    { id: 'desk', kind: 'scent', ax: [1, 4], no: 0, text: '下午三點的辦公室，大家都像沒電了。想放一點醒腦的在桌上。', hint: '清新、有精神' },
    { id: 'quit', kind: 'scent', ax: [5, 3], no: 0, text: '今天遞了辭呈。還沒想好下一步，但我想換個味道重新開始。', hint: '沉穩、有個性' },
    { id: 'toast', kind: 'cloth', tag: 1, col: ['berry', 'rose', 'cream', 'blue'], text: '好朋友結婚，要我上台致詞。想穿得得體，又不能搶了新娘的風采。', hint: '優雅，顏色沉穩或柔和' },
    { id: 'reunion', kind: 'cloth', tag: 3, col: ['rose', 'lav', 'pink', 'berry'], text: '二十年沒見的同學會。不用變年輕，但希望他們覺得我過得很好。', hint: '浪漫一點，帶紅或紫' },
    { id: 'walk', kind: 'cloth', tag: 2, col: ['mint', 'sky', 'cream', 'white', 'blue'], text: '醫生叫我每天去散步。與其買運動鞋，不如先買件讓我想出門的衣服。', hint: '舒服好走，顏色清爽' },
    { id: 'tea', kind: 'cloth', tag: 0, col: ['pink', 'peach', 'lemon', 'cream'], text: '跟女兒約好一起喝下午茶。她說這次要換她打扮我。', hint: '甜一點，淡淡的顏色' },
    { id: 'gallery', kind: 'cloth', tag: 1, col: ['white', 'lav', 'choco', 'sky'], text: '晚上有個畫展開幕，全場大概都穿黑的。我不想。', hint: '優雅，但不要沉重' },
    { id: 'date', kind: 'cloth', tag: 3, col: ['pink', 'rose', 'white', 'peach'], text: '離婚之後的第一次約會。朋友說穿平常的就好，可是我想記得今天。', hint: '浪漫、柔和的顏色' },
  ];
  S.needOf = (o) => (o.reg ? S.REGS[o.reg].ch[o.ch].need : by(S.NEEDS, o.need));

  // 推薦得多準：0～1；why＝還差什麼（用客人的話說）
  S.fit = function (n, p) {
    if (p.kind !== n.kind) return { s: 0, why: n.kind === 'scent' ? '我想找的是香氛' : '我想找的是穿戴的東西' };
    let s = 0, why = '';
    const miss = (t) => { why = why || t; };
    if (n.kind === 'scent') {
      const f = S.feel(p.mats, p.r), top = S.topAxes(f), mx = Math.max(...f) || 1, rel = (x) => Math.min(1, f[x] / (mx * 0.85));
      const q = n.ax.map(rel); s += q[0] * 0.48 + q[1] * 0.32; const low = q[0] <= q[1] ? 0 : 1; if (q[low] < 0.9) miss(`要是再${S.AXES[n.ax[low]]}一點就好了`);
      if (n.no != null && top.includes(n.no)) { s -= top[0] === n.no ? 0.3 : 0.12; why = `對我來說有點太${S.AXES[n.no]}了`; }
      if (n.mats) { if (n.mats.some((x) => p.mats.includes(x))) s += 0.2; else { s -= 0.25; why = `裡面好像沒有${n.mats.map((x) => S.mat(x).name).join('或')}`; } }
      if (n.use) { if (ROOM.includes(p.type) === (n.use === RG)) s += 0.05; else { s -= 0.12; miss(n.use === RG ? '這是擦在身上的吧，我想放在空間裡' : '這是放在房間的，我想擦在身上'); } }
      if (S.balance(p.mats, p.r).ok) s += 0.1; else miss('層次有點跳，前後接不太起來');
    } else {
      if (S.style(p.style).tag === n.tag) s += 0.5; else miss(`我想找再${S.TAGS[n.tag]}一點的`);
      if (n.col.includes(p.color)) s += 0.35; else miss(`${S.color(p.color).name}不太像我，${S.color(n.col[0]).name}之類的更好`);
      if (n.slot) { if (n.slot.includes(S.style(p.style).slot)) s += 0.15; else { s -= 0.2; why = `我想找的是${n.slot.slice(0, 2).map((x) => by(S.SLOTS, x).name).join('或')}`; } } else s += 0.1;
    }
    return { s: clamp(s, 0, 1), why };
  };
  S.grade = (x) => (x >= 0.74 ? 2 : x >= 0.52 ? 1 : 0);
  // 架上買得到的
  S.shelfList = (st, kind) => { const d = S.displayed(st); return st.prods.filter((p) => p.on && p.stock > 0 && d[p.id] && (!kind || p.kind === kind)); };
  // 推薦給客人。回傳 {g 0 不對／1 不錯／2 就是它, pay, why}
  S.recommend = function (st, ask, pid) {
    const p = S.prod(st, pid), n = S.needOf(ask), r = S.fit(n, p), g = S.grade(r.s);
    let pay = 0;
    if (g && p.stock > 0) {
      pay = Math.round((S.priceOf(p) * (g === 2 ? 1.5 : 1)) / 10) * 10; p.stock--; st.money += pay; st.total.sold++; st.total.helped = (st.total.helped || 0) + 1;
      if (st.today) { st.today.sales[pid] = (st.today.sales[pid] || 0) + 1; st.today.income += pay; st.today.cost += p.cost; st.today.buyers++; }
    }
    S.addXp(st, [3, 10, 18][g]);
    if (ask.reg) S.regResult(st, ask, p, g);
    return { g, pay, why: r.why };
  };
  S.THANKS = [['謝謝你花時間幫我挑。我再想想，下次來找你。', '嗯……還差一點點。不過聊完心情好多了。'], ['不錯，比我自己挑的好。就這個吧。', '我喜歡。包起來好嗎？'], ['就是它。你怎麼知道的？', '……對，就是這種感覺。我連名字都想好要怎麼跟朋友說了。', '天啊，完全就是我想的樣子。謝謝你認真聽我說。']];

  // ── 晨間小報 ──
  S.WEATHER = [
    { id: 'sun', name: '晴', text: '陽光從九點就很大方。街上的人走得比平常慢。', ax: [1, 4], say: '清新、活潑的香味' },
    { id: 'rain', name: '雨', text: '細雨下到傍晚。適合躲進有燈的地方，聞一點木頭的味道。', ax: [5, 2], fam: ['木質'], say: '木質和溫柔的香味' },
    { id: 'wind', name: '微風', text: '風很輕，窗簾一直在動。花香會走得比人遠。', ax: [3, 1], fam: ['花香'], say: '花香、優雅的香味' },
    { id: 'mist', name: '薄霧', text: '清晨起霧，對面的招牌只剩輪廓。今天適合輕聲說話。', ax: [2, 3], fam: ['麝香'], say: '白麝香和溫柔的香味' },
    { id: 'cool', name: '轉涼', text: '早晚差了八度，外套又回到椅背上。', ax: [0, 5], fam: ['甜香', '琥珀'], slot: ['outer', 'neck'], say: '甜香、琥珀，還有外套和圍巾' },
    { id: 'cloud', name: '多雲', text: '雲層很厚，但沒有要下雨的意思。一個不催人的日子。', ax: [2, 0], say: '甜美、溫柔的香味' },
  ];
  S.EVENTS = [
    { id: 'wed', head: '教堂街今天有婚禮', text: '賓客下午散場，會一路逛到傍晚。洋裝和花香會被多看幾眼。', slot: ['dress'], fam: ['花香'], tag: 3 },
    { id: 'read', head: '拾頁書店夜間讀書會', text: '今晚讀的是一本關於遠行的小說。愛書的人偏愛沉靜的木質香。', fam: ['木質', '草本'], tag: 1 },
    { id: 'market', head: '河岸週末市集開張', text: '手作攤位一路排到橋邊。大家穿得輕鬆，也願意買點小東西。', slot: ['bag', 'hat'], tag: 2 },
    { id: 'recital', head: '音樂學院期末演奏會', text: '傍晚六點起，街上會多出許多穿正裝的人。', slot: ['dress', 'shoe'], tag: 1, ax: [3] },
    { id: 'photo', head: '攝影展《她的房間》開幕', text: '展出四十位女性的梳妝台。看完展的人，常常會想買一瓶自己的香。', kind: 'scent', ax: [3, 5] },
    { id: 'tea', head: '老咖啡館推出新甜點', text: '焦糖布里歐限量供應，整條街都是奶油味。甜香今天特別討喜。', fam: ['甜香', '果香'], tag: 0 },
    { id: 'grad', head: '女子高中畢業典禮', text: '花束賣到缺貨。母親們想替女兒，也想替自己，挑一份紀念。', slot: ['neck', 'hat', 'bag'], ax: [0, 2] },
    { id: 'spring', head: '花店換上新一季的牡丹', text: '門口那桶牡丹擺出來不到一小時就少了一半。', fam: ['花香'], ax: [3, 0] },
    { id: 'home', head: '本週流行整理房間', text: '專欄作家寫道：丟掉三樣舊東西，換一個新的味道。', type: ROOM, ax: [2, 1] },
    { id: 'dance', head: '廣場今晚有露天舞會', text: '樂隊七點開始。有人已經在練習轉圈，裙襬很重要。', slot: ['bottom', 'dress', 'shoe'], tag: 3, ax: [4] },
    { id: 'none', head: '平靜的一天', text: '沒有特別的消息。編輯部認為，這就是好消息。' },
  ];
  S.newPaper = function (st, rnd, day) {
    const pk = (a, no) => { const l = a.filter((x) => x.id !== no); return l[Math.floor(rnd() * l.length)]; }, last = st.next || {};
    return { day, w: pk(S.WEATHER, last.w).id, e: pk(S.EVENTS, last.e).id, c: pk(S.COLORS, last.c).id };
  };
  // 今天和明天的報紙；沒有就補上（舊存檔也會補）
  S.fillPaper = function (st, rnd) {
    if (!st.paper || st.paper.day !== st.day) { st.paper = st.next && st.next.day === st.day ? st.next : S.newPaper(st, rnd, st.day); st.next = null; }
    if (!st.next || st.next.day !== st.day + 1) { st.next = st.paper; st.next = S.newPaper(st, rnd, st.day + 1); }
    return st.paper;
  };
  // 小報對商品的加成：天氣、活動、今日顏色，最多 +0.22
  S.mood = function (st, p) {
    const q = st.paper; if (!q) return 0;
    const w = by(S.WEATHER, q.w), e = by(S.EVENTS, q.e); let b = 0;
    if (p.kind === 'scent') {
      const top = S.topAxes(S.feel(p.mats, p.r)), fam = p.mats.map((x) => S.mat(x).fam);
      if (w.ax.some((a) => top.includes(a))) b += 0.05;
      if (w.fam && w.fam.some((f) => fam.includes(f))) b += 0.04;
      if (e.kind === 'scent') b += 0.04;
      if (e.ax && e.ax.some((a) => top.includes(a))) b += 0.05;
      if (e.fam && e.fam.some((f) => fam.includes(f))) b += 0.06;
      if (e.type && e.type.includes(p.type)) b += 0.08;
    } else {
      const s = S.style(p.style);
      if (w.slot && w.slot.includes(s.slot)) b += 0.08;
      if (e.slot && e.slot.includes(s.slot)) b += 0.08;
      if (e.tag === s.tag) b += 0.06;
      if (p.color === q.c) b += 0.08;
    }
    return Math.min(0.22, b);
  };
  // 今天最適合主打的商品
  S.picks = (st) => st.prods.filter((p) => p.on).map((p) => ({ p, b: S.mood(st, p) })).filter((x) => x.b >= 0.08).sort((a, b) => b.b - a.b).slice(0, 3).map((x) => x.p);

  // ── 穿搭講評：看顏色和諧、件數、風格是否一致（小報和衣櫃共用）──
  const TONE = { pink: 0, rose: 0, berry: 0, peach: 1, lemon: 1, cream: 9, white: 9, choco: 1, lav: 2, sky: 3, blue: 3, mint: 4 }; // 9＝百搭的中性色
  S.lookScore = function (w) {
    const it = Object.keys(w || {}).filter((k) => w[k] && w[k][0]); if (!it.length) return { s: 0, tag: 0, say: '還沒穿衣服' };
    const cs = [...new Set(it.map((k) => w[k][2]))], tones = [...new Set(cs.map((c) => TONE[c]).filter((t) => t !== 9))], pats = it.filter((k) => w[k][1] !== 'plain').length;
    const cnt = [0, 0, 0, 0]; it.forEach((k) => cnt[S.style(w[k][0]).tag]++); const tag = cnt.indexOf(Math.max(...cnt)), full = !!(w.dress || (w.top && w.bottom));
    let s = 50; s += cs.length <= 3 ? 14 : -8 * (cs.length - 3); s += tones.length <= 1 ? 14 : tones.length === 2 ? 5 : -10; s += pats === 1 ? 8 : pats === 0 ? 3 : -5 * (pats - 1);
    s += Math.min(12, it.length * 3); s += (Math.max(...cnt) / it.length) * 10; if (!full) s -= 14; if (w.shoe) s += 3;
    s = Math.round(clamp(s, 20, 100));
    const say = !full ? '再加一件就完整了' : tones.length > 2 ? '顏色有點多，留兩種主色會更好看' : pats > 2 ? '花色有點搶，留一件當主角' : it.length < 4 ? '很乾淨，加個帽飾或包包會更完整' : s >= 92 ? '顏色和比例都剛剛好，可以上封面' : s >= 80 ? '整體很協調，走在路上會被問哪裡買' : '有自己的味道';
    return { s, tag, say };
  };
  S.gossip = function (st, rnd) {
    const l = st.ledger[st.ledger.length - 1], out = [], pk = (a) => a[Math.floor(rnd() * a.length)];
    const ks = Object.keys(S.DOLLS), best = ks.map((k) => ({ k, r: S.lookScore(st.wear[k]) })).sort((a, b) => b.r.s - a.r.s)[0], n = S.DOLLS[best.k].name;
    if (best.r.s >= 88) out.push(pk([`有人看見${n}站在店裡，整條街安靜了三秒。`, `本報評選昨日最佳穿搭：${n}。理由是「看了想回家換衣服」。`, `${n}的${S.TAGS[best.r.tag]}打扮引來兩位路人詢問，店裡表示同款有賣。`]));
    else if (best.r.s >= 70) out.push(`${n}昨天的穿搭頗受好評，讀者來信說「${best.r.say}」。`);
    else out.push(`讀者關心店員的衣櫃：「${best.r.say}。」`);
    if (l) {
      const top = st.prods.slice().sort((a, b) => (b.hist[b.hist.length - 1] || 0) - (a.hist[a.hist.length - 1] || 0))[0], c = top && top.hist[top.hist.length - 1];
      if (c >= 3) out.push(pk([`「${top.name}」昨天賣出 ${c} 件，街角已經有人用它來認人。`, `消息指出，「${top.name}」是昨天最常被提起的名字。`]));
      const nw = st.prods.filter((p) => p.hist.filter((x) => x != null).length === 0 && p.on)[0]; if (nw) out.push(`據傳今天會有新品「${nw.name}」登場。`);
    } else out.push('街上新開了一間香氛衣舍。老闆很年輕，也可能只是笑起來年輕。');
    return out.slice(0, 2);
  };

  // ── 熟客 ──
  // 每章：open 開場、need 需求、hit 選對了、miss 選錯了（之後會再來）；{p}＝推薦的商品名
  S.REGS = {
    an: { name: '予安', job: '拾頁書店的新主人', sp: 'an', wear: { top: ['knit', 'plain', 'cream'], bottom: ['pleat', 'gingham', 'choco'], face: ['round', 'plain', 'choco'], shoe: ['mary', 'plain', 'choco'] }, ch: [
      { t: '舊紙的味道', open: ['你好，我是轉角書店的予安。書店原本是我外婆的，我上個月才接手。', '店裡都是舊紙和灰塵的味道。我不討厭，只是每次開門，都會以為她還在櫃台後面。', '我想換一點味道。不用讓她消失，只要讓我敢把窗打開。'],
        need: { kind: 'scent', ax: [2, 1], no: 5, hint: '像剛曬過的床單，乾淨又溫柔' }, hit: ['……是曬過的被子。她每個星期天都會曬被子。', '「{p}」。我會放在收銀機旁邊，她以前放花的位置。'], miss: ['很好聞，可是放在書旁邊有點吵。', '沒關係，我過兩天再來。我也還在想，自己到底要什麼。'] },
      { t: '第一場讀書會', open: ['我把窗打開了。結果飛進來一隻麻雀，跟我一起盤點了半天。', '下星期要辦第一場讀書會。報名的有十一個人，十一個。', '我不太會站在人前說話。想要一件不用一直拉衣角的衣服，讓我只管說書就好。'],
        need: { kind: 'cloth', tag: 1, col: ['cream', 'white', 'choco', 'mint', 'berry'], hint: '優雅、低調，像書封的顏色' }, hit: ['我穿著「{p}」講了四十分鐘，一次都沒有去拉衣角。', '有位彈鋼琴的老師坐在最後一排，走之前說，她很久沒有這樣聽人說話了。'], miss: ['衣服很美，但穿上去會變成衣服在說話，不是我。', '我再想想，讀書會往後延兩天也沒關係。'] },
      { t: '夾在書裡的玫瑰', gift: 'poem', open: ['我整理到外婆的詩集，中間夾了一朵乾掉的玫瑰。', '旁邊寫著一行字：「留給予安，等她願意回來的時候。」', '……她早就知道我會回來。我想把那朵玫瑰的味道留下來，不要甜，要像她。'],
        need: { kind: 'scent', ax: [3, 2], mats: ['rose'], hint: '一定要有玫瑰，優雅，不要做成糖果' }, hit: ['對。她年輕的時候一定就是這個味道。', '這本詩集放你這裡吧。我已經會背了，而它應該待在有香味的地方。'], miss: ['好聞，但那不是她的玫瑰。', '不急。花已經等了十年，可以再等我們幾天。'] },
      { t: '倉庫裡的鋼琴', wait: ['man', 3], open: ['跟你說一件事。書店倉庫最裡面，有一台蓋著布的鋼琴。', '讀書會的那位曼老師聽說了，站在它前面很久，沒有彈，只是把灰擦掉。', '我想在店裡辦一場晚上的演奏會。燈會關掉一半，需要一種讓人願意待在暗處的味道。'],
        need: { kind: 'scent', ax: [5, 2], no: 4, hint: '夜晚、木頭、安靜下來的心跳' }, hit: ['我在空的書店點上「{p}」，坐了一個小時。第一次覺得這間店是我的。', '海報我自己畫。你要幫我勸曼老師，她說她的手不聽話了。'], miss: ['這個比較像白天。我想要燈關掉一半以後的那種。', '我先去調鋼琴，你慢慢想。'] },
      { t: '寫給你的那一頁', gift: 'letter', wait: ['man', 5], open: ['演奏會結束後，我睡不著，就開始寫字。寫到天亮，寫了外婆、麻雀，還有一間有香味的店。', '出版社回信了。他們問我，新書發表那天想穿什麼。', '我想都沒想就來找你了。這次我不想低調。'],
        need: { kind: 'cloth', tag: 3, col: ['rose', 'berry', 'pink', 'lav'], hint: '浪漫，可以大膽用紅' }, hit: ['發表會那天，我穿著「{p}」念了第一頁。那一頁寫的是你。', '「有些店賣東西，有些店替你記得你是誰。」這是原稿，請你收下。'], miss: ['太像以前的我了。我想看看，還沒見過的那一個。', '離發表會還有時間，我相信你。'] },
    ] },
    man: { name: '梁曼', job: '鋼琴老師', sp: 'man', wear: { dress: ['aline', 'plain', 'lav'], neck: ['pearl', 'plain', 'white'], shoe: ['mary', 'plain', 'berry'] }, ch: [
      { t: '給自己的第一瓶', open: ['我教了三十年鋼琴，手上只有護手霜的味道。', '女兒上個月搬出去了。家裡很整齊，整齊得讓我不知道該做什麼。', '今天路過，忽然想到，我從來沒有替自己買過一瓶香水。不要太年輕，也不要太像我母親。'],
        need: { kind: 'scent', ax: [3, 2], no: 4, hint: '優雅、柔和，屬於現在的她' }, hit: ['嗯。這個人我好像認識，只是很久沒見了。', '「{p}」，我會每天早上擦一點，再去開琴蓋。'], miss: ['這一瓶比較適合我的學生。', '我不趕時間。三十年都過了，再挑幾天無妨。'] },
      { t: '二十年的約', open: ['大學同學找我聚會，二十年沒見了。我們以前說好，要一起去維也納。', '後來一個當了主管，一個去了國外，我生了女兒。誰也沒有去成。', '我不想穿得像要證明什麼。只是希望推開門的時候，她們還認得出我。'],
        need: { kind: 'cloth', tag: 1, col: ['berry', 'lav', 'rose', 'blue', 'cream'], hint: '優雅，帶一點她年輕時喜歡的顏色' }, hit: ['她們一眼就認出我了。說我還是走路很直，像要上台。', '我們買了機票，明年春天。「{p}」已經放進行李箱了。'], miss: ['很漂亮，但穿上去像在演別人。', '沒關係，聚會改到下週了，大家總是要改時間的。'] },
      { t: '星期天的晚餐', gift: 'metro', open: ['女兒說這個星期天要回來吃飯，還說要帶一個人。', '我把她的房間打掃了三次。其實不髒，我只是想讓它聞起來還像她的家。', '她小時候，每次練完琴，我都會烤香草餅乾。'],
        need: { kind: 'scent', ax: [0, 2], mats: ['vanilla'], hint: '香草，像剛出爐的餅乾' }, hit: ['她一進門就停下來，說：「媽，你烤了餅乾？」我沒有烤。可是我們都哭了。', '這個節拍器陪了我三十年。現在我想照自己的速度走，送給你。'], miss: ['這個很高級，但不是家裡廚房的味道。', '她下個星期天也會回來。我們還有機會。'] },
      { t: '不聽話的手', wait: ['an', 4], open: ['你也聽說了吧，書店那台鋼琴。予安請我彈，我答應了，然後後悔了三天。', '我教別人不要怕，可是一坐下來，手就在抖。', '有沒有一種味道，可以讓我想起來，彈琴原本是一件舒服的事？'],
        need: { kind: 'scent', ax: [2, 1], no: 5, hint: '讓呼吸慢下來，清清爽爽的' }, hit: ['我把它擦在手腕內側，彈了一整首舒曼。中間錯了兩個音，我笑了出來。', '原來沒有人規定，不能錯。'], miss: ['有點濃。我一緊張，就會覺得空氣不夠。', '別擔心，離演奏會還有幾天。'] },
      { t: '燈暗下來以後', gift: 'poster', wait: ['an', 4], open: ['今晚就是演奏會了。書店的椅子不夠，予安把書箱都搬出來給人坐。', '女兒坐在第一排，旁邊是那個人，看起來很緊張，比我還緊張。', '最後一件事要拜託你。我想穿一件，三十年前的我會喜歡、現在的我才撐得起來的衣服。'],
        need: { kind: 'cloth', tag: 3, col: ['berry', 'rose', 'blue', 'lav'], hint: '浪漫，深一點的顏色' }, hit: ['燈暗下來的時候，我聞到你選的香，也聽見裙襬的聲音。然後手就不抖了。', '海報我簽了名，三十年來第一次。掛在你店裡，好嗎？'], miss: ['很美，但燈一暗就看不見了。我想要記得住的那種。', '予安說可以晚一點開始，她去多泡一壺茶。'] },
    ] },
  };
  S.GIFTS = { poem: '外婆的詩集', letter: '予安的原稿', metro: '曼老師的節拍器', poster: '簽名海報' };
  const regs = (st) => (st.reg = st.reg || { an: { ch: 0, next: 2 }, man: { ch: 0, next: 3 } });
  S.regReady = function (st, k) {
    const r = regs(st)[k], c = S.REGS[k].ch[r.ch]; if (!c || st.day < r.next) return false;
    return !c.wait || regs(st)[c.wait[0]].ch >= c.wait[1];
  };
  S.regToday = (st) => Object.keys(S.REGS).filter((k) => S.regReady(st, k)).sort((a, b) => regs(st)[a].next - regs(st)[b].next)[0] || null;
  S.regResult = function (st, ask, p, g) {
    const r = regs(st)[ask.reg], c = S.REGS[ask.reg].ch[ask.ch];
    if (r.ch !== ask.ch) return;
    if (!g) { r.next = st.day + 1; return; }
    r.ch++; r.next = st.day + 2; (r.log = r.log || []).push(p.name);
    if (p.kind === 'cloth') r.wear = Object.assign(r.wear || {}, { [S.style(p.style).slot]: [p.style, p.fabric, p.color] });
    S.addXp(st, 25); if (c.gift) st.deco[c.gift] = (st.deco[c.gift] || 0) + 1;
  };
  S.regWear = function (st, k) {
    const w = Object.assign({}, S.REGS[k].wear), n = (regs(st)[k].wear) || {}; Object.assign(w, n);
    if (n.dress) { delete w.top; delete w.bottom; } else if (n.top || n.bottom) { if (w.dress) { delete w.dress; w.top = w.top || ['blouse', 'plain', 'white']; w.bottom = w.bottom || ['pleat', 'plain', 'choco']; } }
    return w;
  };
  // 今天會請你幫忙的客人：一般 2 位（店大了 3 位），輪到熟客時多一位
  S.planAsks = function (st, rnd) {
    const n = st.lv >= 5 ? 3 : 2, pool = S.NEEDS.filter((x) => !(st.seen || []).includes(x.id) && S.shelfList(st, x.kind).length), out = [];
    while (out.length < n && pool.length) out.push({ need: pool.splice(Math.floor(rnd() * pool.length), 1)[0].id });
    st.seen = (st.seen || []).concat(out.map((o) => o.need)).slice(-9);
    const k = S.regToday(st); if (k) out.splice(1, 0, { reg: k, ch: regs(st)[k].ch });
    return out;
  };
})();
