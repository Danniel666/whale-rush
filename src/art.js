"use strict";
// 角色由首页的八方向渲染器装载。
let skins = () => {},
  whale = () => {};
const seaColors = [
  "#f77cac",
  "#75ddff",
  "#ff825c",
  "#b890ff",
  "#ffc857",
  "#74bdff",
  "#fdb849",
  "#71e4bd",
  "#d983fe",
];
const kings = [
  { name: "赤潮章皇", hint: "躲开环形弹幕", color: "#ff72a5" },
  { name: "铁钳领主", hint: "避开双钳夹击", color: "#ffb455" },
  { name: "裂浪巨鲨", hint: "横移躲开突进", color: "#73d6ff" },
  { name: "星灯水母", hint: "穿过螺旋弹幕", color: "#df95ff" },
];
function oval(x, y, w, h, col) {
  for (let j = -h; j <= h; j++) {
    let r = round(w * sqrt(1 - (j / h) ** 2));
    box(x - r, y + j, 2 * r + 1, 1, col);
  }
}
function poly(col, ...points) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = col;
  c.fill();
}
function creature(k, f, royal = false) {
  return image(48, 40, () => {
    const mid = royal
        ? k === 0
          ? "#bf70ff"
          : k === 2
            ? "#ff6134"
            : k === 5
              ? "#318bda"
              : "#fa4279"
        : seaColors[k],
      low = [
        "#aa3978",
        "#2276b5",
        "#bf362e",
        "#673b9a",
        "#ae2155",
        "#244290",
        "#cf5628",
        "#228f9e",
        "#6539b4",
      ][k];
    const hilite = royal ? "#ffed96" : "#dafaff";
    function rim(x, y, w, h, col) {
      oval(x, y, w + 1, h + 1, ink);
      oval(x, y, w, h, col);
    }
    function both(fn) {
      for (const d of [-1, 1]) {
        c.save();
        c.translate(24, 0);
        c.scale(d, 1);
        fn(d);
        c.restore();
      }
    }
    function face(y, angry = false) {
      both(() => {
        panel(3, y - 3, 6, 7, ink, null, 1);
        box(4, y - 2, 3, 4, angry ? "#ffe768" : white);
        box(4, y, 2, 2, ink);
        if (angry) {
          box(2, y - 3, 4, 2, ink);
          box(6, y - 5, 4, 2, ink);
        }
      });
    }
    if (k === 0 || k === 4 || k === 7) {
      const squid = k === 7;
      for (let i = -2; i <= 2; i++) {
        let xx = 24 + i * 5;
        for (let j = 0; j < 9; j++) {
          let x = xx + round(2 * sin(i + j * 0.7 + f * 2)) + i * j * 0.33;
          pxCircle(x, 24 + j, 3, ink);
          pxCircle(x, 24 + j, 2, low);
          if (j === 8) pxCircle(x, 24 + j, 1, mid);
        }
      }
      if (squid) {
        poly(ink, [8, 21], [24, 0], [40, 21]);
        poly(mid, [11, 20], [24, 3], [37, 20]);
      }
      rim(24, 17, squid ? 10 : 15, 12, low);
      oval(24, 15, squid ? 10 : 14, 10, mid);
      if (k === 0) {
        panel(8, 21, 33, 5, low, ink, 2);
        box(10, 21, 29, 2, hilite);
        for (let i = 0; i < 4; i++) box(14 + i * 6, 10 + (i % 2) * 2, 2, 2, hilite);
      } else {
        box(21, 23, 7, 5, ink);
        box(23, 24, 3, 3, yellow);
      }
      face(17, royal || squid);
    } else if (k === 1) {
      both(() => {
        poly(ink, [1, 15], [22, 5 + f * 6], [14, 24], [3, 29]);
        poly(mid, [2, 16], [19, 9 + f * 6], [12, 22], [3, 27]);
        box(11, 16, 3, 2, white);
      });
      line(24, 24, 22 + f * 6, 37, ink, 4);
      rim(24, 20, 9, 9, low);
      oval(24, 17, 8, 7, mid);
      face(18);
    } else if (k === 2) {
      both(() => {
        for (let i = 0; i < 3; i++) {
          let y = 22 + i * 4;
          box(10, y, 9, 3, ink);
          box(17, y + 1, 3, 4, low);
        }
        let y = 14 + f * 3;
        rim(17, y, 6, 7, low);
        oval(17, y - 2, 5, 5, mid);
        box(16, y - 7, 3, 6, ink);
        box(18, y - 2, 2, 2, hilite);
      });
      rim(24, 21, 13, 10, low);
      oval(24, 19, 12, 8, mid);
      face(16, true);
      box(19, 23, 11, 3, ink);
      box(21, 24, 6, 1, white);
    } else if (k === 3 || k === 5) {
      both(() => {
        poly(ink, [6, 19], [22, 13 + f * 5], [16, 27], [5, 30]);
        poly(low, [7, 20], [19, 16 + f * 5], [15, 25], [7, 28]);
      });
      if (k === 5) {
        poly(ink, [17, 13], [22, 0], [33, 13]);
        poly(mid, [20, 12], [23, 4], [30, 12]);
      }
      rim(24, 21, 13, 12, low);
      oval(24, 18, 12, 9, mid);
      oval(24, 25, 10, 7, white);
      panel(15, 21, 19, 9, ink, null, 3);
      for (let i = 0; i < 4; i++) {
        box(18 + i * 4, 21, 2, 3, white);
        box(19 + i * 4, 27, 2, 2, white);
      }
      if (k === 3) {
        line(24, 12, 31, 3, ink, 3);
        line(31, 3, 36, 6, ink, 3);
        pxCircle(36, 7, 4, ink);
        pxCircle(36, 7, 3, f ? yellow : mint);
      }
      face(16, true);
    } else {
      let r = k === 8 ? 10 : 12 + f;
      for (let i = 0; i < 12; i++) {
        let a = (T * (i + 0.5)) / 12;
        c.save();
        c.translate(24, 20);
        c.rotate(a);
        poly(ink, [r - 3, -4], [19, 0], [r - 3, 4]);
        poly(k === 8 ? mid : yellow, [r - 2, -2], [17, 0], [r - 2, 2]);
        c.restore();
      }
      rim(24, 20, r, r, low);
      oval(24, 18, r - 1, r - 2, mid);
      face(19, k === 8);
      pxCircle(24, 25, 2, ink);
      box(18, 12, 3, 2, white);
    }
    if (royal) {
      poly(ink, [13, 1], [20, 5], [24, 0], [28, 5], [35, 1], [32, 11], [16, 11]);
      poly(yellow, [15, 3], [20, 7], [24, 2], [28, 7], [33, 3], [31, 9], [17, 9]);
      box(23, 6, 3, 3, pink);
    } else if (k !== 1) box(18, 11, 4, 2, "#ffffffaa");
  });
}
const animated = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((k) => [creature(k, 0), creature(k, 1)]);
const monarchs = [4, 2, 5, 0].map((k) => [creature(k, 0, true), creature(k, 1, true)]);
const mobs = animated.map((a) => a[0]);
function coral(x, y, h, col, tip, r) {
  function grow(x, y, n, dx, w) {
    let X = x + n * dx,
      Y = y - n;
    line(x, y, X, Y, col, w);
    if (n < 4) {
      disk(X, Y, w * 0.8, tip);
      return;
    }
    grow(X, Y, n * 0.61, dx * 0.5 + r() - 0.5, w * 0.72);
    grow(X, Y, n * 0.48, dx + (r() < 0.5 ? -0.86 : 0.86), w * 0.68);
  }
  grow(x, y, h, 0, h * 0.28);
}
function kelp(x, y, h, col) {
  for (let j = 0; j < 5; j++) {
    let n = h * (1 - 0.13 * abs(j - 2));
    c.beginPath();
    c.moveTo(x, y);
    c.quadraticCurveTo(x + (j - 2) * h * 0.35 - 6, y - n * 0.54, x + (j - 2) * h * 0.21 + 4, y - n);
    c.quadraticCurveTo(x + (j - 2) * h * 0.35 + 4, y - n * 0.52, x + 2, y);
    c.fillStyle = col;
    c.fill();
  }
}
function shoal(x, y, z, col) {
  oval(x, y, 3 * z, z, col);
  poly(col, [x + 2 * z, y], [x + 5 * z, y - 2 * z], [x + 5 * z, y + 2 * z]);
}
const sky = image(480, 270, () => {
  const rand = seed(153);
  let g = c.createLinearGradient(0, 0, 0, 270);
  ["#32cfda", "#136595", "#132f65", "#0b163b"].forEach((v, i) => g.addColorStop(i / 3, v));
  box(0, 0, 480, 270, g);
  glow(368, 14, 156, "#89fffb9c");
  for (let i = 0; i < 17; i++) {
    let x = 190 + rand() * 360,
      w = rand() * 29;
    poly("#b5fff512", [x, 0], [x + w, 0], [x - 100 + w * 1.8, 230], [x - 112, 230]);
  }
  for (let i = 0; i < 480; i++) {
    let x = rand() * 480,
      y = rand() ** 3 * 24;
    box(x, y, rand() * 32, 1, "#dcfff752");
  }
  for (let i = 0; i < 142; i++) box(rand() * 480, rand() * 223, 1, 1, "#aefff8aa");
  for (let i = 0; i < 24; i++) shoal(238 + rand() * 235, 44 + rand() * 84, 1, "#12527ca1");
  // 远处的鲸群
  for (let [x, y, z] of [
    [285, 42, 0.9],
    [256, 65, 0.48],
    [451, 113, 0.42],
  ]) {
    c.save();
    c.translate(x, y);
    c.scale(z, z);
    c.rotate(-0.16);
    let a = "#0d4b72";
    oval(0, 0, 27, 10, a);
    poly(a, [1, -9], [45, 3], [46, 6], [6, 10]);
    poly(a, [42, 5], [49, -4], [60, -5], [49, 4], [56, 12], [46, 11]);
    poly(a, [-7, 4], [12, 17], [17, 16], [9, 5]);
    c.restore();
  }
  for (let j = 0; j < 3; j++)
    for (let x = 0; x <= 480; x += 8) {
      let y = 174 + 31 * j + 14 * sin(x * 0.067 + j) + rand() * 12,
        col = ["#134373", "#102f5b", "#0a2046"][j];
      oval(x, y + 45, 24, 46, col);
      if (rand() < 0.28) kelp(x, y + 3, 10 + rand() * 26, col);
    }
  for (let i = 0; i < 26; i++) {
    let x = rand() * 520;
    coral(
      x,
      260 + rand() * 22,
      10 + rand() * 15,
      i % 2 ? "#3452a3" : "#973e83",
      i % 2 ? "#32b8f0" : "#ff8aaf",
      rand,
    );
    kelp(x + 18, 276, 24 + rand() * 42, "#0e5470");
  }
  coral(469, 230, 38, "#992a72", "#ff9fbe", rand);
  kelp(470, 245, 96, "#0e3755");
  g = c.createLinearGradient(0, 0, 317, 0);
  g.addColorStop(0, "#061026");
  g.addColorStop(0.59, "#081731eb");
  g.addColorStop(1, "#07153400");
  box(0, 0, 319, 270, g);
});
const floorArt = image(768, 768, () => {
  const rand = seed(408);
  box(0, 0, 768, 768, "#08213b");
  for (let i = 0; i < 135; i++) {
    let x = rand() * 768,
      y = rand() * 768;
    for (let dx of [-768, 0, 768])
      for (let dy of [-768, 0, 768]) {
        if (x + dx < -97 || x + dx > 865 || y + dy < -97 || y + dy > 865) continue;
        glow(x + dx, y + dy, 96, i % 2 ? "#0a958d21" : "#233c9224");
      }
  }
  for (let i = 0; i < 360; i++) {
    let x = rand() * 768,
      y = rand() * 768;
    box(x, y, rand() * 6, 2, "#63deed30");
    if (i % 7 === 0) line(x - 8, y + 2, x + 21, y - 4, "#5ceafa15", 2);
  }

  // 岩礁与海草分簇分布，保持场地中心易于观察。
  for (let row = 0; row < 3; row++)
    for (let col = 0; col < 3; col++) {
      const x = 110 + col * 258 + rand() * 70,
        y = row * 237 + 124 + rand() * 90;
      const kind = (row + col * 2) % 4;
      c.save();
      c.translate(x, y);
      c.globalAlpha = 0.78;
      if (kind === 2) {
        c.rotate(rand() * 1.3 - 0.7);
        for (let i = 0; i < 6; i++) {
          let rad = 13 + rand() * 7;
          ring(i * 11 - 27, 0, rad, "#35707c66", 3, 0.45);
          ring(i * 11 - 27, 0, rad, "#34727d50", 3, -0.42);
        }
        line(-38, -16, 39, -16, "#3c6d7e66", 5);
      } else {
        for (let i = 0; i < 16; i++) {
          let xx = rand() * 124 - 62,
            yy = rand() * 42 - 21,
            w = 3 + floor(rand() * 17);
          oval(xx, yy, w, ceil(w * 0.57), "#071832");
          oval(xx - 1, yy - 4, w - 2, ceil(w * 0.44), i % 2 ? "#113954" : "#1d435f");
        }
        for (let j = 0; j < 4; j++) {
          let xx = rand() * 105 - 55,
            yy = rand() * 24 - 6;
          if (j === 1 || kind === 0) kelp(xx, yy, 18 + rand() * 59, j % 2 ? "#0f6074" : "#0a4956");
          else
            coral(
              xx,
              yy,
              9 + rand() * 19,
              kind === 3 ? "#515095" : "#864572",
              kind === 3 ? "#6788d1" : "#cf79a4",
              rand,
            );
        }
      }
      c.restore();
    }
  for (let i = 0; i < 19; i++) {
    let x = 23 + rand() * 713,
      y = 25 + rand() * 713;
    if (i % 3 === 0) {
      c.save();
      c.translate(x, y);
      c.rotate(i);
      for (let j = 0; j < 5; j++) {
        c.rotate(T / 5);
        poly("#98659b73", [-4, 0], [0, -14], [4, 0]);
      }
      disk(0, 0, 3, "#cb829e85");
      c.restore();
    } else {
      for (let k = 0; k < 5; k++)
        oval(x + rand() * 25, y + rand() * 17, 1 + floor(rand() * 5), 2, "#4068866f");
    }
  }
});
const light = image(640, 640, () => glow(320, 320, 320, "#00bfc230"));
function water() {
  for (let i = 0; i < 44; i++) {
    let x = ((((i * 711 - p.x * 0.6 + sin(time + i) * 9) % 1340) + 1340) % 1340) - 30,
      y = ((((i * 157 - p.y * 0.6 - time * (10 + (i % 17))) % 780) + 780) % 780) - 30;
    ring(x, y, 2 + (i % 6), "#77e9ff40", 1.4);
    box(x - 2, y - 2, 2, 1, "#dcffff77");
  }
}
