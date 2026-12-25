/* 身形變形：身體和衣服共用同一組對應點，一起變形，所以永遠貼著。
   base＝三個基準身形（0 纖瘦、1 適中、2 勻稱）的對應點 {名稱:[x,y]}，座標是同一張畫布的像素。
   shot＝每個身形用的那張圖上，同樣幾個點在哪裡；沒給就是 base（圖本來就是那個身形）。 */
(function () {
  'use strict';
  const W = window.WARP = {};
  const U = (r2) => r2 > 0 ? r2 * Math.log(r2) : 0;

  // 薄板樣條：把 src 的點準確送到 dst，中間平滑
  W.tps = function (src, dst) {
    const n = src.length, N = n + 3, k = 1 / 1000, A = [];
    for (let i = 0; i < N; i++) A.push(new Float64Array(N + 2));
    for (let i = 0; i < n; i++) {
      const x = src[i][0] * k, y = src[i][1] * k;
      for (let j = 0; j < n; j++) { const a = x - src[j][0] * k, b = y - src[j][1] * k; A[i][j] = U(a * a + b * b); }
      A[i][n] = A[n][i] = 1; A[i][n + 1] = A[n + 1][i] = x; A[i][n + 2] = A[n + 2][i] = y;
      A[i][N] = dst[i][0]; A[i][N + 1] = dst[i][1];
    }
    for (let c = 0; c < N; c++) {
      let p = c; for (let r = c + 1; r < N; r++) if (Math.abs(A[r][c]) > Math.abs(A[p][c])) p = r;
      if (Math.abs(A[p][c]) < 1e-12) throw Error('對應點重複或排成一線');
      [A[c], A[p]] = [A[p], A[c]];
      for (let r = 0; r < N; r++) if (r !== c) {
        const f = A[r][c] / A[c][c]; if (!f) continue;
        for (let q = c; q < N + 2; q++) A[r][q] -= f * A[c][q];
      }
    }
    const wx = A.map((r, i) => r[N] / r[i]), wy = A.map((r, i) => r[N + 1] / r[i]);
    return (x, y) => {
      x *= k; y *= k; let X = wx[n] + wx[n + 1] * x + wx[n + 2] * y, Y = wy[n] + wy[n + 1] * x + wy[n + 2] * y;
      for (let i = 0; i < n; i++) { const a = x - src[i][0] * k, b = y - src[i][1] * k, u = U(a * a + b * b); X += wx[i] * u; Y += wy[i] * u; }
      return [X, Y];
    };
  };

  // 高矮：腿和軀幹分開調，頭的大小不變，腳底不動。h＝-1 矮 … 1 高
  W.tall = function (p, h, m) {
    const leg = 1 + .075 * h, tor = 1 + .045 * h, y = p[1];
    let up = m.foot - y; const hip = m.foot - m.hip, neck = m.foot - m.neck;
    if (up <= hip) up *= leg;
    else if (up <= neck) up = hip * leg + (up - hip) * tor;
    else up = hip * leg + (neck - hip) * tor + (up - neck);
    const f = m.fit || 1;                                    // 整個人縮一點，最高的時候頭才不會出畫面
    return [m.cx + (p[0] - m.cx) * (1 + .012 * h) * f, m.foot - up * f];
  };

  // 目標身形的對應點。w＝0 纖瘦 … 2 勻稱
  W.target = function (base, names, w, h, m) {
    const i = Math.min(1, Math.floor(w)), t = w - i;
    return names.map(n => { const a = base[i][n], b = base[i + 1][n]; return W.tall([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], h, m); });
  };

  // 這個胖瘦要用哪一張原圖：只在兩張正中間很窄的一段混合，其他時候只用一張，布料才清楚
  W.mix = function (w) {
    const i = Math.min(1, Math.floor(w)), t = Math.min(1, Math.max(0, (w - i - .47) / .06)), s = t * t * (3 - 2 * t);
    return s <= 0 ? [[i, 1]] : s >= 1 ? [[i + 1, 1]] : [[i, 1], [i + 1, s]];
  };

  W.NX = 28; W.NY = 56;
  W.mesh = function (f, cw, ch) {
    const o = new Float32Array((W.NX + 1) * (W.NY + 1) * 4); let q = 0;
    for (let j = 0; j <= W.NY; j++) for (let i = 0; i <= W.NX; i++) {
      const u = i / W.NX, v = j / W.NY, p = f(u * cw, v * ch); o[q++] = p[0]; o[q++] = p[1]; o[q++] = u; o[q++] = v;
    }
    return o;
  };
  // 網格有沒有翻面（翻面＝布料會打摺破圖）；回傳最小的面積比例
  W.fold = function (o, cw, ch) {
    const c = cw / W.NX * ch / W.NY, r = W.NX + 1; let m = 9;
    for (let j = 0; j < W.NY; j++) for (let i = 0; i < W.NX; i++) {
      const a = (j * r + i) * 4, b = a + 4, d = a + r * 4;
      m = Math.min(m, ((o[b] - o[a]) * (o[d + 1] - o[a + 1]) - (o[b + 1] - o[a + 1]) * (o[d] - o[a])) / c);
    }
    return m;
  };

  // 畫一個人。layers 由後到前，每層＝[圖0, 圖1, 圖2]（三個身形各一張），可以加 .o＝透明度、.sh＝這層是陰影（灰階圖，把底下已經畫的壓暗）。
  // 圖可以是整張畫布的圖，或 {c:只有畫的那一塊, u:[x, y, 寬, 高]（那一塊在整張畫布的位置，0～1）}
  W.Painter = function (canvas, cw, ch) {
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: true });
    if (!gl) throw Error('這個瀏覽器不能用 WebGL');
    const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
    const P = gl.createProgram();
    gl.attachShader(P, sh(gl.VERTEX_SHADER, 'attribute vec4 a;uniform vec2 s;uniform vec4 r;varying vec2 v;void main(){v=(a.zw-r.xy)/r.zw;gl_Position=vec4(a.xy/s*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);}'));
    gl.attachShader(P, sh(gl.FRAGMENT_SHADER, 'precision mediump float;varying vec2 v;uniform sampler2D t;uniform float o;uniform float m;void main(){vec4 c=texture2D(t,v);gl_FragColor=m>.5?vec4(0.,0.,0.,c.r*o):c*o;}'));
    gl.linkProgram(P); gl.useProgram(P);
    const idx = [], r = W.NX + 1;
    for (let j = 0; j < W.NY; j++) for (let i = 0; i < W.NX; i++) { const a = j * r + i; idx.push(a, a + 1, a + r, a + 1, a + r + 1, a + r); }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    const la = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(la); gl.vertexAttribPointer(la, 4, gl.FLOAT, false, 0, 0);
    const us = gl.getUniformLocation(P, 's'), uo = gl.getUniformLocation(P, 'o'), ur = gl.getUniformLocation(P, 'r'), um = gl.getUniformLocation(P, 'm'), FULL = [0, 0, 1, 1];
    gl.uniform2f(us, cw, ch); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
    const T = new Map();
    const tex = (im) => {
      if (T.has(im)) return T.get(im);
      const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
      for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      T.set(im, t); return t;
    };
    const pass = (layers, shot, names, i, to) => {
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.bufferData(gl.ARRAY_BUFFER, W.mesh(W.tps(names.map(n => shot[i][n]), to), cw, ch), gl.DYNAMIC_DRAW); 
      for (const l of layers) {
        const o = l.o == null ? 1 : l.o, e = l[i]; if (o <= 0 || !e) continue;
        if (l.sh) gl.blendFuncSeparate(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);      // 陰影只壓暗顏色，不動透明度
        gl.uniform1f(uo, o); gl.uniform1f(um, l.sh ? 1 : 0); gl.uniform4fv(ur, e.u || FULL); gl.bindTexture(gl.TEXTURE_2D, tex(e.c || e)); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
      }
    };
    return {
      free(im) { if (T.has(im)) { gl.deleteTexture(T.get(im)); T.delete(im); } },
      draw(out, layers, base, w, h, m, shot = base) {           // out＝2D 畫布；兩張原圖要混合時，先各自疊好整個人再混
        const g = out.getContext('2d'), names = Object.keys(base[0]), to = W.target(base, names, w, h, m);
        g.clearRect(0, 0, out.width, out.height);
        let mix = W.mix(w); if (mix.length > 1 && layers.every(l => l[mix[0][0]] === l[mix[1][0]])) mix = [[mix[1][0], 1]];      // 兩個身形用同一張圖就不必混
        for (const [i, a] of mix) { pass(layers, shot, names, i, to); g.globalAlpha = a; g.drawImage(canvas, 0, 0, out.width, out.height); }
        g.globalAlpha = 1;
      }
    };
  };
})();
