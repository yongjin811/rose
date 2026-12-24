// 送禮用的入口：第一次打開的門、加到主畫面的引導
(function () {
  const S = window.S, ua = navigator.userAgent, ios = /iPhone|iPad|iPod/.test(ua), test = /guide/.test(location.hash);
  const app = navigator.standalone === true || matchMedia('(display-mode:standalone)').matches, own = !window.claude && /\.github\.io$/.test(location.hostname);
  if (ios && navigator.standalone === true) document.documentElement.classList.add('iosapp'); // iPhone 加到主畫面：狀態列下方會有一段模糊，頂端那排往下讓
  let ev = null; window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); ev = e; if (S.onInstall) S.onInstall(); });
  S.canInstall = () => !!ev; S.install = () => { if (ev) { ev.prompt(); ev = null; } };
  if (own && navigator.serviceWorker) navigator.serviceWorker.register('sw.js').catch(() => {});
  // 第一次打開就把整間店存進手機，之後打開不用等
  S.keepAll = async () => {
    if (!own || !navigator.serviceWorker || !window.caches) return;
    try {
      await navigator.serviceWorker.ready; const c = await caches.open('shop-v1'), root = new URL('./', location.href.split(/[?#]/)[0]).href;
      const l = [root, ...[...document.querySelectorAll('script[src]')].map((e) => e.src), ...[...document.querySelectorAll('link[rel=stylesheet],link[rel=manifest],link[rel=apple-touch-icon]')].map((e) => e.href).filter((h) => h.startsWith(root)), ...S.artUrls().map((u) => new URL(u, root).href)];
      await Promise.all(l.map(async (u) => { for (let i = 0; i < 3 && !(await c.match(u)); i++) await c.add(u).catch(() => {}); }));
    } catch (e) { /* 存不進去也能玩 */ }
  };
  if (app && navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  S.needGuide = () => test || (own && ios && !app);
  // 掃卡片進來（網址有 ?g）：先拆信，再請她回桌面點小羊
  const card = /[?&]g\b/.test(location.search);
  S.entryHtml = () => (card ? S.letterHtml() : S.guideHtml());
  S.letterHtml = () => `<div class="letter" role="dialog"><h2 class="l1">有一封信給你</h2><button class="env" data-a="letter" aria-label="拆開信"><span class="cd"><img src="${S.ART}icon180.png" alt="小羊圖示"><b>香氛衣舍</b></span>
      ${S.has && S.has('envb') ? S.pic('envb', 'eb') + `<span class="fl">${S.pic('envf')}<svg class="in" viewBox="0 0 431 323" preserveAspectRatio="none"><path d="M3 6H428V28L215 238L3 38Z" fill="#efe3d3"/><path d="M3 6H428V28L215 238L3 38Z" fill="none" stroke="#d9c3a0" stroke-width="2"/></svg></span>` : `<svg viewBox="0 0 300 200" aria-hidden="true"><defs><linearGradient id="ev1" x2="0" y2="1"><stop stop-color="#fbeae6"/><stop offset="1" stop-color="#eccbc8"/></linearGradient></defs><path d="M2 6L150 118L298 6V190Q298 198 290 198H10Q2 198 2 190Z" fill="url(#ev1)" stroke="#d9b777" stroke-width="1.6"/><path d="M4 196L118 94M296 196L182 94" stroke="#d9b777" stroke-width="1.2" fill="none"/></svg>
      <svg class="fl" viewBox="0 0 300 200" aria-hidden="true"><path d="M2 6Q2 2 8 2H292Q298 2 298 6L160 122Q150 130 140 122Z" fill="#f6dcd9" stroke="#d9b777" stroke-width="1.6"/><g class="wx2" transform="translate(150 112)"><path d="M0 -21Q12 -24 17 -13Q26 -5 20 6Q18 19 5 20Q-8 25 -16 14Q-26 6 -20 -6Q-16 -20 0 -21Z" fill="#a5485e"/><circle r="13" fill="none" stroke="#c9788a" stroke-width="1.6"/><path d="M0 8C-10 1 -9 -6 -4 -7Q-1 -7 0 -3Q1 -7 4 -7C9 -6 10 1 0 8Z" fill="#e2a3ae"/></g></svg>`}</button>
      <p class="l1">輕輕點一下，拆開它</p><div class="l2"><h2>你的小店準備好了</h2><p>回到手機桌面，點這隻小羊就能開門。</p><button class="lk" data-a="toguide">桌面上沒有小羊？</button></div></div>`;
  const I = (d) => `<svg viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  S.guideHtml = function () {
    const inapp = /Line\/|FBAN|FBAV|Instagram|CriOS/.test(ua), st = (n, ic, t, s) => `<li><b>${n}</b>${I(ic)}<span>${t}<small>${s}</small></span></li>`;
    return `<div class="guide" role="dialog"><img src="${S.ART}icon180.png" alt=""><h2>有一間小店，等你來開門</h2><p>${inapp ? '請先用 Safari 打開這個網址，再照下面做' : '先把它放到手機桌面，只要做一次'}</p>
      <ol>${st(1, '<path d="M14 17V4M9.5 8L14 3.5L18.5 8M10 12H7V24H21V12H18"/>', '點「分享」', '沒看到的話，先點網址旁邊的「⋯」')}${st(2, '<rect x="5" y="5" width="18" height="18" rx="4"/><path d="M14 10V18M10 14H18"/>', '選「加入主畫面」', '在選單裡，往下滑就會看到')}${st(3, '<path d="M6 15L11.5 20.5L22 8.5"/>', '按右上角「加入」', '再從桌面點小羊的圖示進來')}</ol>
      <button class="lk" data-a="noguide">先在這裡看看（進度不會帶到桌面）</button></div>`;
  };
  const wreath = () => { let o = ''; for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283, r = 25 + (i % 3) * 2.4, x = Math.cos(a) * r, y = Math.sin(a) * r; o += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="7" ry="3" transform="rotate(${((a * 180) / 3.1416 + 58 + (i % 2) * 40).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="${['#8fa58a', '#a9bba2', '#7a9277'][i % 3]}"/>`; } [0.5, 1.2, 1.9, 2.6, 4, 5.3].forEach((a, i) => { const x = Math.cos(a) * 26, y = Math.sin(a) * 26, k = i % 2 ? 5 : 7; o += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="${k}" fill="#d99aa4"/><circle r="${k * 0.7}" fill="#e8b7bc"/><circle r="${k * 0.38}" fill="#c47885"/></g>`; }); return o; };
  S.doorHtml = function () {
    const real = S.has && S.has('door') && S.has('dwreath'), leaf = (s) => real ? `<div class="leaf ph ${s}" style="background-image:url(${S.src('door')})"></div>` : `<div class="leaf ${s}"><svg viewBox="0 0 195 620" preserveAspectRatio="none"><defs><linearGradient id="dg${s}" x1="0" x2="1"><stop offset="0" stop-color="#fffaf3"/><stop offset="1" stop-color="#ecd9ce"/></linearGradient></defs><rect width="195" height="620" fill="url(#dg${s})"/><g fill="none" stroke="#d3b488" stroke-width="1.6"><rect x="20" y="24" width="155" height="330" rx="4"/><rect x="27" y="31" width="141" height="316" rx="3" stroke="#fff"/><rect x="20" y="380" width="155" height="210" rx="4"/><rect x="27" y="387" width="141" height="196" rx="3" stroke="#fff"/></g></svg><i class="knob"></i></div>`;
    return `<div class="door" role="dialog"><div class="glow"></div>${leaf('l')}${leaf('r')}<div class="wr">${real ? S.pic('dwreath') : `<svg viewBox="-42 -42 84 84">${wreath()}<path d="M0 26C-14 14 -22 24 -16 31Q-8 36 0 28Q8 36 16 31C22 24 14 14 0 26Z" fill="#c98a95" stroke="#a96a76"/><path d="M-1 29L-8 41M1 29L8 41" stroke="#c98a95" stroke-width="3.4" stroke-linecap="round"/></svg>`}</div>
      <div class="dt"><h2>香氛衣舍</h2><p>${S.GIFT_LINE}</p><button class="pill p" data-a="enter">推開門</button></div></div>`;
  };
  S.GIFT_LINE = '從今天起，這間店是你的。';
})();
