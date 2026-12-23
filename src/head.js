"use strict";
// 头部有独立的连续朝向。每一行对应同一高度上的轮廓、发箍、刘海和五官。
// 相邻视角共享控制点；转到侧面时远眼逐渐收进侧脸轮廓。
function createHeadTurn(atlas, profiles) {
  const scale = 3,
    w = 56 * scale,
    h = 46 * scale,
    top = -37,
    steps = 16;
  const views = [2, 1, 0, 3, 4, 3, 0, 1];
  const rows = [-29, -21, -11, -3, 2, 6];
  const marks = [
    [
      // 正面
      [-14, -10, -7, -4, -2, 0, 3, 6, 10, 14],
      [-17, -14, -12, -9, -5, -1, 4, 9, 12, 16],
      [-18, -16, -13, -10, -6, -1, 5, 10, 14, 18],
      [-19, -16, -12, -10, -6.6, -1.5, 4.2, 7.8, 12, 18],
      [-22, -16, -12, -9, -5, -1.2, 3, 7, 12, 21],
      [-18, -14, -10, -7, -4, -1, 3, 7, 11, 18],
    ],
    [
      // 斜前
      [-13, -8, -5, 0, 3, 5, 8, 10, 12, 14],
      [-16, -13, -10, -6, -1, 4, 8, 12, 15, 17],
      [-17, -13, -9, -6, 1.5, 7, 12, 15, 17, 19],
      [-19, -13, -8, -2, 3.5, 9, 13.3, 15, 17, 19],
      [-22, -13, -8, -1, 4, 9.5, 12.5, 14.8, 17, 19],
      [-17, -13, -8, -1, 3, 8, 11, 14, 16, 18],
    ],
    [
      // 侧面
      [-12, -7, -3, 1, 4, 6, 9, 11, 13, 15],
      [-16, -12, -8, -2, 3, 8, 11, 13, 15, 17],
      [-17, -6, -3, 1, 7, 12, 15, 16, 17, 18],
      [-17, -6, 0, 6.5, 11.7, 13.7, 14.6, 15.3, 16.6, 19],
      [-17, -6, 0, 5, 11, 14.5, 15.4, 16.4, 18, 20],
      [-17, -10, -4, 2, 7, 11, 13, 15, 17, 19],
    ],
  ];
  const backTurn = [
    [
      [-14, -6, 0, 6, 11, 14],
      [-15, -8, -3, 3, 10, 15],
    ],
    [
      [-16, -12, -7, -1, 5, 11],
      [-16, -11, -5, 2, 9, 15],
    ],
    [
      [-16, -13, -9, 1, 8.5, 17],
      [-18, -14, -8, 6, 14, 18],
    ],
    [
      [-16, -14, -10, 1, 8.5, 17],
      [-18, -14, -8, 6, 14, 18],
    ],
    [
      [-21, -16, -10, 0, 9, 17],
      [-22, -15, -8, 6, 14, 22],
    ],
    [
      [-17, -13, -8, 0, 9, 17],
      [-18, -14, -8, 6, 13, 18],
    ],
  ];
  // 经过侧后方时，耳边的蝴蝶结从前景移动到发束后面。
  const profileTurn = [
    [
      [-13, -7, -3, 1, 5, 10, 14],
      [-14, -10, -5, -1, 3, 7, 13],
    ],
    [
      [-16, -10, -5, 0, 5, 11, 16],
      [-16, -10, -5, 0, 6, 12, 16],
    ],
    [
      [-17, -12, -6, 1, 8, 14, 18],
      [-16, -4, 7, 10, 13, 15, 18],
    ],
    [
      [-17, -12, -6, 3, 11.7, 14, 16.5],
      [-16, -4, 8, 12, 14.5, 16, 17],
    ],
    [
      [-17, -13, -6, 3, 11, 14, 16.5],
      [-21, -6, 7, 11, 14, 15.8, 17],
    ],
    [
      [-17, -12, -6, 0, 6, 12, 17],
      [-17, -8, 2, 6, 9, 13, 17],
    ],
  ];
  const mix = (a, b, t) => a + (b - a) * t;
  const clamp = (t) => Math.max(0, Math.min(1, t));
  const cache = [];
  const sources = views.map((view, i) => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext("2d"),
      frame = atlas[view],
      shape = profiles[view];
    const sx = shape.target / shape.width;
    const dir = i > 4 ? -1 : 1,
      shift = Math.sin((i * Math.PI) / 4) * dir * 0.42 - shape.center * sx;
    g.translate(w / 2, -top * scale);
    g.scale(scale * dir, scale);
    g.transform(sx, 0, (-shift * 0.38) / 28.6, 0.95, shift * 0.79, 0.65);
    g.imageSmoothingQuality = "high";
    g.drawImage(frame.pic, frame.dx, frame.dy, frame.w, frame.h);
    return g.getImageData(0, 0, w, h).data;
  });
  // 按投影后的控制网格采样两侧原画，所有坐标均在同一颈部坐标系内。
  function knots(pair, index, row) {
    const flip = pair >= 4;
    const s = flip ? 7 - pair : pair;
    const end = flip ? 1 - index : index;
    const values =
      s === 3 ? backTurn[row][end] : s === 2 ? profileTurn[row][end] : marks[s + end][row];
    if (!flip) return [-28, ...values, 28];
    if (s === 0 && end === 0) {
      // 正面只有一张原画，不能直接翻转不对称的刘海和眼睛。
      if (row === 3) return [-28, -18, -12, -10, -6.6, -1.5, 4.2, 8, 11, 16, 19, 28];
      if (row === 4) return [-28, -21, -14, -9, -5, -1.2, 3, 7, 12, 16, 22, 28];
      if (row === 2) return [-28, -18, -15, -10, -6, -1, 4, 9, 13, 16, 18, 28];
    }
    return [
      -28,
      ...values
        .slice()
        .reverse()
        .map((x) => -x),
      28,
    ];
  }
  function build(id) {
    const i = Math.floor(id / steps),
      j = (i + 1) % 8,
      t = id / steps - i;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const g = canvas.getContext("2d"),
      data = g.createImageData(w, h),
      buf = data.data;
    const A = sources[i],
      B = sources[j];
    const aa = rows.map((_, r) => knots(i, 0, r)),
      bb = rows.map((_, r) => knots(i, 1, r));
    const n = aa[0].length;
    const ax = new Float32Array(n),
      bx = new Float32Array(n),
      dx = new Float32Array(n);
    for (let y = 0; y < h; y++) {
      const yy = top + (y + 0.5) / scale;
      let r = 0;
      while (r < rows.length - 2 && yy > rows[r + 1]) r++;
      const q = clamp((yy - rows[r]) / (rows[r + 1] - rows[r]));
      for (let k = 0; k < n; k++) {
        ax[k] = mix(aa[r][k], aa[r + 1][k], q) * scale + w / 2;
        bx[k] = mix(bb[r][k], bb[r + 1][k], q) * scale + w / 2;
        dx[k] = mix(ax[k], bx[k], t);
      }
      const nextTexture = i < 4 ? t >= 0.5 : t > 0.5;
      for (let x = 0, k = 0; x < w; x++) {
        while (k < n - 2 && x + 0.5 > dx[k + 1]) k++;
        const u = (x + 0.5 - dx[k]) / (dx[k + 1] - dx[k]);
        const control = nextTexture ? bx : ax;
        const sample = Math.max(0, Math.min(w - 1.001, mix(control[k], control[k + 1], u) - 0.5));
        const m = (y * w + x) * 4;
        const src = nextTexture ? B : A,
          pos = (y * w + Math.floor(sample)) * 4,
          frac = sample - Math.floor(sample);
        for (let ch = 0; ch < 4; ch++) buf[m + ch] = mix(src[pos + ch], src[pos + ch + 4], frac);
        buf[m + 3] *= clamp((8.6 - yy) / 4.2);
      }
    }
    g.putImageData(data, 0, 0);
    return canvas;
  }
  function picture(i) {
    i %= 8 * steps;
    return cache[i] || (cache[i] = build(i));
  }
  // 缓存至多 128 个姿态，每个姿态只在首次遇到时计算。
  const buffer = document.createElement("canvas");
  buffer.width = w;
  buffer.height = h;
  const pen = buffer.getContext("2d");
  function paint(g, angle, sway) {
    const u = ((((2 - (angle * 4) / Math.PI) % 8) + 8) % 8) * steps;
    const i = Math.floor(u);
    // 纹理交界只采样一侧，避免五官和发饰出现双重轮廓。
    const f = i % steps === (i < 4 * steps ? steps / 2 - 1 : steps / 2) ? Math.round(u - i) : u - i;
    pen.clearRect(0, 0, w, h);
    pen.globalCompositeOperation = "lighter";
    if (f < 1) {
      pen.globalAlpha = 1 - f;
      pen.drawImage(picture(i), 0, 0);
    }
    if (f > 0) {
      pen.globalAlpha = f;
      pen.drawImage(picture(i + 1), 0, 0);
    }
    pen.globalAlpha = 1;
    // 固定发根，发梢可随惯性偏转。
    const cut = 10 * scale;
    g.save();
    g.translate(0, top + 10);
    g.transform(1, 0, -sway, 1, 0, 0);
    g.drawImage(buffer, 0, 0, w, cut, -28, -10, 56, 10);
    g.restore();
    g.drawImage(buffer, 0, cut, w, h - cut, -28, top + 10, 56, h / scale - 10);
  }
  return paint;
}
