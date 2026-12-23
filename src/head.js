"use strict";
// 头发、脸、肩膀和围裙都取自同一帧。网格按高度改变转角，颈部连续过渡到肩膀。
// 各行依次沿发梢、发箍、刘海、眼睛、嘴和衣领标出控制点。
function createPoseTurn(scale) {
  const step = Math.PI / 4;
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
  // 相邻视角的对应点都使用同一套角色坐标。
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

  // 预先计算每个视角向左、向右转时的行坐标。以角色中心为原点。
  const width = 56 * scale,
    top = -36,
    height = (26 - top) * scale;
  function project(pair, end) {
    const marks = rows.map((_, r) => knots(pair, end, r));
    const lines = [];
    for (let y = 0; y < height; y++) {
      const yWorld = top + (y + 0.5) / scale;
      let r = 0;
      while (r < rows.length - 2 && yWorld > rows[r + 1]) r++;
      const t = clamp((yWorld - rows[r]) / (rows[r + 1] - rows[r]));
      lines.push(
        Float32Array.from(marks[r], (v, k) => mix(v, marks[r + 1][k], t) * scale + width / 2),
      );
    }
    return lines;
  }
  const pairs = Array.from({ length: 8 }, (_, i) => [project(i, 0), project(i, 1)]);
  const dst = new Float32Array(16);
  const row = new Uint8ClampedArray(width * 4);
  const smooth = (x) => {
    const t = clamp(x);
    return t * t * (3 - 2 * t);
  };
  const delta = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  // 只读取角色周围的小画布。所有像素共用一条连续的投影，背景和武器不参与。
  return function turn(g, state) {
    const base = state.frame * step,
      index = (10 - state.frame) % 8;
    const head = -delta(state.head, base) / step,
      torso = -delta(state.body, base) / step;
    if (Math.abs(head) + Math.abs(torso) < 0.0001) return;
    const offsetX = (g.canvas.width - width) / 2,
      offsetY = g.canvas.height / 2 + top * scale;
    const pixels = g.getImageData(offsetX, offsetY, width, height);
    const data = pixels.data;
    const twist =
      (Math.cos(state.body) - Math.cos(base)) * scale * (Math.sin(base) < 0 ? -3.5 : 5.4);
    for (let y = 0; y < height; y++) {
      const yy = top + (y + 0.5) / scale;
      const neck = smooth((yy - 1) / 10);
      const yaw = mix(head, torso, neck);
      const pair = pairs[yaw >= 0 ? index : (index + 7) % 8];
      const from = pair[yaw >= 0 ? 0 : 1][y],
        to = pair[yaw >= 0 ? 1 : 0][y];
      const weight = Math.min(Math.abs(yaw), 0.55) * (1 - neck);
      const chest = twist * neck * (1 - smooth((yy - 10) / 16));
      const last = from.length - 1;
      for (let k = 0; k <= last; k++) {
        const center = 1 - Math.abs((from[k] * 2) / width - 1);
        dst[k] = mix(from[k], to[k], weight) + chest * center;
      }
      const start = y * width * 4;
      row.set(data.subarray(start, start + width * 4));
      for (let k = 0; k < last; k++) {
        const end = Math.min(width, Math.ceil(dst[k + 1] - 0.5));
        const slope = (from[k + 1] - from[k]) / (dst[k + 1] - dst[k]);
        for (let x = Math.max(0, Math.ceil(dst[k] - 0.5)); x < end; x++) {
          const sample = Math.min(
            width - 1.001,
            Math.max(0, from[k] + (x + 0.5 - dst[k]) * slope - 0.5),
          );
          const col = sample | 0,
            i = col * 4,
            j = start + x * 4,
            f = sample - col;
          data[j] = mix(row[i], row[i + 4], f);
          data[j + 1] = mix(row[i + 1], row[i + 5], f);
          data[j + 2] = mix(row[i + 2], row[i + 6], f);
          data[j + 3] = mix(row[i + 3], row[i + 7], f);
        }
      }
    }
    g.putImageData(pixels, offsetX, offsetY);
  };
}
