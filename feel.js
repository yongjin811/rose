// 手感：音效、背景音樂、觸感。全部由程式即時合成，沒有外部音檔。
(function () {
  const S = window.S; let ac = null, bus = null, tm = 0, want = false, lastPlay = 0;
  const hz = (n) => 440 * Math.pow(2, (n - 69) / 12), rnd = Math.random;
  // 訊號：音效、音樂 → 一點房間殘響 → 壓縮
  function wire(c) {
    const g = (v) => { const x = c.createGain(); x.gain.value = v; return x; };
    const out = c.createDynamicsCompressor(), sfx = g(0.9), mus = g(0), wet = g(0.3), rev = c.createConvolver(), lp = c.createBiquadFilter();
    const n = Math.floor(c.sampleRate * 1.7), ir = c.createBuffer(2, n, c.sampleRate);
    for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { const t = i / n; y += ((rnd() * 2 - 1) - y) * (0.55 - 0.45 * t); d[i] = y * Math.pow(1 - t, 2.6); } }
    rev.buffer = ir; lp.type = 'lowpass'; lp.frequency.value = 5200;
    sfx.connect(out); sfx.connect(wet); mus.connect(lp); lp.connect(out); lp.connect(wet); wet.connect(rev); rev.connect(out); out.connect(c.destination);
    const nb = c.createBuffer(1, c.sampleRate, c.sampleRate), q = nb.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = rnd() * 2 - 1;
    return { sfx, mus, nb };
  }
  function env(c, to, t, d, v, at) { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + at); g.gain.exponentialRampToValueAtTime(0.0001, t + at + d); g.connect(to); return g; }
  // 一個音：parts＝[倍頻, 音量, 長度比例]
  function tone(c, to, f, t, d, v, parts = [[1, 1, 1]], at = 0.004, f2) {
    parts.forEach(([k, a, l]) => { const o = c.createOscillator(); o.frequency.setValueAtTime(f * k, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2 * k, t + d * 0.8); o.connect(env(c, to, t, d * l, v * a, at)); o.start(t); o.stop(t + d * l + at + 0.05); });
  }
  function hush(c, to, nb, t, d, v, f, f2, q = 1) { const s = c.createBufferSource(), b = c.createBiquadFilter(); s.buffer = nb; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + d); s.connect(b); b.connect(env(c, to, t, d, v, d * 0.25)); s.start(t, rnd() * 0.5); s.stop(t + d * 1.4 + 0.05); }
  const CEL = [[1, 1, 1], [3, 0.16, 0.45], [6.1, 0.05, 0.2]], BELL = [[1, 1, 1], [2.02, 0.5, 0.7], [2.98, 0.32, 0.5], [5.2, 0.12, 0.3]], GLASS = [[1, 1, 1], [2.32, 0.4, 0.6], [4.25, 0.14, 0.3]], KEY = [[1, 1, 1], [2, 0.3, 0.6], [3, 0.09, 0.4]];
  const FX = {
    tap: (c, b, t) => { tone(c, b.sfx, 520, t, 0.05, 0.12, undefined, 0.002, 330); hush(c, b.sfx, b.nb, t, 0.02, 0.12, 2600, 1800); },
    page: (c, b, t) => { hush(c, b.sfx, b.nb, t, 0.16, 0.17, 1300, 3600, 0.8); hush(c, b.sfx, b.nb, t + 0.1, 0.07, 0.09, 2600, 1400); },
    drop: (c, b, t) => { tone(c, b.sfx, 210, t, 0.11, 0.17, undefined, 0.002, 105); hush(c, b.sfx, b.nb, t, 0.03, 0.09, 900, 500); },
    glass: (c, b, t) => { const p = 1 + (rnd() - 0.5) * 0.05; tone(c, b.sfx, 1870 * p, t, 0.42, 0.034, GLASS, 0.002); tone(c, b.sfx, 190, t, 0.07, 0.1, undefined, 0.002, 110); },
    cloth: (c, b, t) => { hush(c, b.sfx, b.nb, t, 0.17, 0.14, 1900, 800, 0.7); hush(c, b.sfx, b.nb, t + 0.09, 0.12, 0.08, 1200, 2300, 0.7); },
    liquid: (c, b, t) => [0, 0.075].forEach((d, i) => tone(c, b.sfx, 420 + rnd() * 120 + i * 150, t + d, 0.07, 0.06, undefined, 0.006, 900 + i * 250)),
    ok: (c, b, t) => [[72, 0], [79, 0.09]].forEach(([n, d]) => tone(c, b.sfx, hz(n), t + d, 0.7, 0.075, CEL)),
    sale: (c, b, t) => { [[79, 0], [84, 0.07], [88, 0.14]].forEach(([n, d]) => tone(c, b.sfx, hz(n), t + d, 0.6, 0.055, CEL)); hush(c, b.sfx, b.nb, t, 0.04, 0.03, 6000, 7500, 3); },
    door: (c, b, t) => [[0, 1], [0.13, 0.6], [0.24, 0.35]].forEach(([d, a]) => tone(c, b.sfx, 1480 * (1 + d * 0.06), t + d, 0.85, 0.036 * a, BELL, 0.002)),
    up: (c, b, t) => [60, 64, 67, 71, 74, 79, 83].forEach((n, i) => tone(c, b.sfx, hz(n), t + i * 0.065, 1.3, 0.05, CEL)),
    leaf: (c, b, t) => { hush(c, b.sfx, b.nb, t, 0.13, 0.11, 3200, 1700, 0.8); tone(c, b.sfx, hz([76, 79, 81, 84][Math.floor(rnd() * 4)]), t + 0.03, 0.5, 0.032, CEL); },
    soft: (c, b, t) => [[67, 0], [64, 0.13]].forEach(([n, d]) => tone(c, b.sfx, hz(n), t + d, 0.6, 0.06, KEY)),
    glitter: (c, b, t) => [84, 91, 88, 96].forEach((n, i) => tone(c, b.sfx, hz(n), t + i * 0.05, 0.5, 0.022, CEL)),
    ntf: (c, b, t) => [[88, 0], [93, 0.1], [100, 0.2]].forEach(([n, d]) => tone(c, b.sfx, hz(n), t + d, 0.8, 0.06, CEL, 0.002)),
    tick: (c, b, t) => tone(c, b.sfx, 1250, t, 0.025, 0.05, undefined, 0.002),
  };
  const BUZZ = { drop: 9, glass: 7, ok: 10, sale: 12, ntf: [14, 60, 14], up: [10, 50, 16] };

  // 背景音樂：慢板小圓舞曲，和弦固定、旋律用動機變奏，每輪都不太一樣，隔一輪留白
  const CH = [[53, [57, 60, 64]], [50, [57, 60, 65]], [55, [58, 62, 65]], [48, [58, 60, 64]], [57, [55, 60, 64]], [50, [57, 60, 65]], [55, [58, 62, 65]], [48, [58, 62, 64]], [46, [57, 62, 65]], [46, [55, 61, 65]], [57, [55, 60, 64]], [50, [54, 60, 66]], [55, [58, 62, 69]], [48, [58, 62, 64]], [53, [57, 60, 64]], [53, [57, 60, 67]]];
  const SCALE = [65, 67, 69, 70, 72, 74, 76, 77, 79, 81, 82, 84], RH = [[2, 1], [3], [1, 1, 1], [1.5, 0.5, 1], [2, 1], [3]], BEAT = 0.74;
  let bar = 0, next = 0, mot = null, pos = 6;
  function motif() { return [0, 1, 2, 3].map((i) => { const r = i === 3 ? [3] : RH[Math.floor(rnd() * RH.length)]; return r.map((d) => [d, Math.floor(rnd() * 5) - 2]); }); }
  function playBar(c, b, t, i) {
    const k = i % 16, [lo, up] = CH[k], round = Math.floor(i / 16);
    tone(c, b.mus, hz(lo - 12 + 12), t, BEAT * 3.4, 0.15, KEY, 0.02);
    [1, 2].forEach((q) => up.forEach((n, j) => tone(c, b.mus, hz(n), t + BEAT * q + j * 0.012, BEAT * 1.5, 0.034, KEY, 0.012)));
    if (k % 8 === 0) mot = motif(); if (round % 2) { if (k % 4 === 3) tone(c, b.mus, hz(up[1] + 24), t + BEAT, 2.2, 0.026, CEL); return; }
    let at = t; const tones = up.map((n) => (n % 12)); mot[k % 4].forEach(([d, mv], j) => {
      pos = Math.max(1, Math.min(SCALE.length - 2, pos + mv)); if (pos > 9) pos -= 2; let p = pos;
      if (j === 0) for (let q = 0; q < 4; q++) { if (tones.includes(SCALE[pos + q] % 12)) { p = pos + q; break; } if (tones.includes(SCALE[pos - q] % 12)) { p = pos - q; break; } }
      if (!SCALE[p]) p = pos; let n = SCALE[p]; if (k === 9 && n % 12 === 2) n -= 1; if (k === 11 && n % 12 === 5) n += 1;
      tone(c, b.mus, hz(n), at + rnd() * 0.012, d * BEAT * 1.3 + 0.35, 0.082 * (j ? 0.82 : 1), CEL, 0.006); at += d * BEAT;
    });
  }
  function pump() { if (!ac || ac.state !== 'running' || !want) return; if (next < ac.currentTime) next = ac.currentTime + 0.15; while (next < ac.currentTime + 1.6) { playBar(ac, bus, next, bar++); next += BEAT * 3; } }
  const fade = (v, s) => { if (!bus) return; const g = bus.mus.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + s); };
  const LEVEL = 0.34;
  const F = {
    ctx() { try { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); bus = wire(ac); } if (ac.state !== 'running') ac.resume(); } catch (e) { return null; } return ac; },
    play(k) { lastPlay = performance.now(); const c = F.ctx(); if (!c || !FX[k]) return; try { FX[k](c, bus, c.currentTime + 0.004); } catch (e) { /* 沒聲音也能玩 */ } if (BUZZ[k] && navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive) navigator.vibrate(BUZZ[k]); },
    get last() { return lastPlay; }, set last(v) { lastPlay = v; },
    music(on, s = 1.6) { if (on === want) return; want = on; if (!ac && !on) return; if (!F.ctx()) return; fade(on ? LEVEL : 0, s); if (on) { if (!tm) tm = setInterval(pump, 400); pump(); } },
    // 檢查用：離線算出一段聲音，回傳音量
    async probe(kind, sec = 2) {
      const c = new OfflineAudioContext(1, Math.floor(44100 * sec), 44100), b = wire(c); if (kind === 'music') { b.mus.gain.value = LEVEL; for (let i = 0; i * BEAT * 3 < sec; i++) playBar(c, b, i * BEAT * 3 + 0.05, i); } else FX[kind](c, b, 0.02);
      const d = (await c.startRendering()).getChannelData(0); let p = 0, e = 0; for (const x of d) { p = Math.max(p, Math.abs(x)); e += x * x; } return { kind, peak: +p.toFixed(3), rms: +Math.sqrt(e / d.length).toFixed(4), bad: d.some((x) => !isFinite(x)) };
    }, kinds: Object.keys(FX), bus: () => bus,
  };
  S.Feel = F;
  // 手機要先碰一下畫面才准發聲；切到背景就停
  ['pointerup', 'touchend'].forEach((e) => window.addEventListener(e, () => { if (F.on && F.on()) F.ctx(); if (F.onTouch) F.onTouch(); }, { passive: true }));
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (F.on && F.on()) ac.resume(); });
})();
