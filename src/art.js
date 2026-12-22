"use strict";
// 本地皮肤、原创精灵和场景。选择的图片只保留到页面关闭。
const chooser = document.getElementById("skin");
let customHero = null,
  skinError = false;
chooser.onchange = () => {
  const file = chooser.files[0];
  if (!file) return;
  chooser.value = "";
  if (
    !["image/png", "image/webp", "image/jpeg"].includes(file.type) ||
    file.size > 8 * 1024 * 1024
  ) {
    skinError = true;
    return;
  }
  const src = URL.createObjectURL(file),
    pic = new Image();
  pic.onerror = () => {
    URL.revokeObjectURL(src);
    skinError = true;
  };
  pic.onload = () => {
    URL.revokeObjectURL(src);
    const k = 512 / Math.max(pic.width, pic.height);
    customHero = image(512, 512, () => {
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = "high";
      c.drawImage(
        pic,
        (512 - pic.width * k) / 2,
        (512 - pic.height * k) / 2,
        pic.width * k,
        pic.height * k,
      );
    });
    skinError = false;
  };
  pic.src = src;
};
function skins() {
  const over = button(84, 23, 184, 60, () => {
    skinError = false;
    if (customHero) customHero = null;
    else chooser.click();
  });
  panel(84, 23, 184, 60, over ? "#28385e" : "#0d1633", "#486087");
  text(customHero ? "恢复蓝鲸" : "本地换装", 176, 53, 23, mint);
  if (skinError) text("请选择 8 MB 内的 PNG、JPG 或 WebP", 282, 53, 18, pink, "left");
}

const marine = "#2563d3",
  sea = "#249af6",
  skyBlue = "#62ddff",
  deep = "#163a91";
function oval(x, y, w, h, col) {
  for (let j = -h; j <= h; j++) {
    let r = round(w * sqrt(1 - (j / h) ** 2));
    box(x - r, y + j, 2 * r + 1, 1, col);
  }
}
function whaleFrame(hurt, blink) {
  return image(72, 64, () => {
    oval(39, 33, 29, 24, ink);
    oval(39, 33, 27, 22, deep);
    oval(40, 31, 26, 20, marine);
    oval(42, 28, 23, 17, sea);
    oval(45, 27, 20, 14, "#36b5fe");
    oval(44, 18, 12, 4, skyBlue);
    oval(47, 17, 6, 2, "#ceffff");
    box(56, 20, 3, 2, "#99edff");
    for (let j = 0; j < 16; j++) {
      let w = round(21 * sqrt(1 - ((j + 2) / 18) ** 2));
      box(42 - w, 38 + j, 2 * w + 1, 1, "#b5e6fe");
    }
    oval(46, 41, 18, 10, "#f2ffff");
    for (let i = 0; i < 3; i++) {
      box(41 + 6 * i, 46, 2, 4, "#a2d4f1");
      box(42 + 6 * i, 50, 2, 1, "#a2d4f1");
    }
    for (let x of [37, 58]) {
      if (hurt || blink) {
        for (let i = -3; i <= 3; i++) box(x + (x < 40 ? -1 : 1) * abs(i), 29 + i, 2, 2, ink);
      } else {
        oval(x, 29, 3, 4, ink);
        box(x, 26, 2, 3, white);
        box(x - 1, 31, 1, 1, "#b1eafb");
      }
      box(x - 4, 35, 7, 2, "#ff87a6");
      box(x - 3, 35, 2, 1, "#ffe1cc");
    }
    if (hurt) oval(48, 38, 3, 3, ink);
    else {
      box(43, 36, 2, 2, ink);
      box(45, 38, 6, 2, ink);
      box(51, 36, 2, 2, ink);
    }
    for (let i = 0; i < 3; i++) box(21 + i * 3, 22 - i * 2, 2, 2, skyBlue);
    for (let i = 0; i < 19; i++) {
      let h = round(16 * sqrt(1 - ((18 - i) / 18) ** 2));
      box(18 + i, 23 - h, 1, 6, ink);
      box(18 + i, 24 - h, 1, 3, yellow);
    }
    panel(14, 24, 14, 17, ink, null, 4);
    panel(15, 25, 12, 15, "#ff8734", null, 3);
    panel(16, 26, 10, 12, yellow, null, 3);
    panel(18, 28, 7, 8, ink, null, 2);
    star(21, 31, mint);
    oval(25, 44, 9, 5, ink);
    oval(25, 44, 7, 4, marine);
    box(21, 41, 8, 2, sea);
  });
}
const faces = [whaleFrame(false, false), whaleFrame(false, true), whaleFrame(true, false)];
const fluke = image(26, 24, () => {
  for (let j = 0; j < 14; j++) {
    box(11 + j, 8 + floor(j * 0.7), 4, 6, ink);
    box(12 + j, 8 + floor(j * 0.7), 3, 4, marine);
  }
  for (let i = 0; i < 2; i++) {
    let x = i ? 15 : 7,
      y = i ? 6 : 12;
    oval(x, y, i ? 5 : 7, i ? 6 : 4, ink);
    oval(x, y, i ? 3 : 6, i ? 5 : 2, sea);
    box(x - 2, y - 1, 4, 1, skyBlue);
  }
});
function whale(x, y, size, flip, t, walk = false, hurt = false) {
  if (customHero) {
    c.save();
    c.imageSmoothingEnabled = true;
    c.translate(x, y + (size > 100 ? -43 : -4) + sin(t * (walk ? 13 : 3)) * size * 0.02);
    c.scale(flip ? -1 : 1, 1);
    c.rotate(hurt ? 0.13 : sin(t * (walk ? 13 : 2)) * 0.035);
    c.shadowBlur = size > 100 ? 13 : 5;
    c.shadowColor = hurt ? pink : mint;
    c.drawImage(customHero, -size / 2, -size / 2, size, size);
    c.restore();
    return;
  }
  let beat = sin(t * (walk ? 14 : 3.6)),
    scale = size / 72;
  c.save();
  c.translate(round(x), round(y + beat * size * 0.022));
  c.scale(flip ? -scale : scale, scale);
  c.rotate(hurt ? -0.11 : beat * 0.028);
  c.save();
  c.translate(-22, 4);
  c.rotate(0.23 * sin(t * (walk ? 14 : 5)));
  stamp(fluke, -23, -19);
  c.restore();
  if (size > 90) {
    for (let j = 0; j < 8; j++) {
      let f = (t * 1.3 + j * 0.127) % 1,
        u = 3 + (j % 2 ? 1 : -1) * f * (8 + j),
        v = -20 - 41 * f * (1 - f) - 6 * f;
      pxCircle(u, v, f < 0.67 ? 2 : 1, j % 2 ? "#bfffff" : "#4be4ff");
    }
    for (let i = 0; i < 4; i++) {
      let f = (i * 0.25 + t * 0.4) % 1;
      ring(-37 + sin(i * 17 + f) * 6, 13 - 29 * f, 1 + f * 2, "#a9ffff", 0.6);
    }
  }
  stamp(faces[hurt ? 2 : t % 3.2 > 3.06 ? 1 : 0], -39, -32);
  c.restore();
}

const sprites = [
  [
    ".....oo....oo.....",
    "....opp####ppo....",
    "...oppppppppppo...",
    "..opPPpppppppppo..",
    "..opPppppppppppo..",
    ".oppp##pppp##pppo.",
    ".opp####pp####ppo.",
    ".opp#ww#pp#ww#ppo.",
    ".opp####pp####ppo.",
    ".oppppppppppppppo.",
    ".opppp######ppppo.",
    ".odppppppppppppdo.",
    ".odddppppppppdddo.",
    ".oddodddddddodddo.",
    ".ooo.ooo..ooo.ooo.",
  ],
  [
    "o..............o",
    "oo............oo",
    "opo..o....o..opo",
    "oppo.oooooo.oppo",
    "opPpoPpppppopPpo",
    "odppppppppppppdo",
    ".oddp##pp##pddo.",
    "..oodwwppwwdoo..",
    "....oddddddo....",
    ".....oo..oo.....",
  ],
  [
    "...oo......oo...",
    "..oppooooooppo..",
    ".opPPpppppppppo.",
    ".opPppppppppppo.",
    "oppppppppppppppo",
    "opp##########ppo",
    "opp#ww####ww#ppo",
    "opp#ww####ww#ppo",
    "odp##########pdo",
    "oddppppppppppddo",
    ".oddppppppppddo.",
    ".ooddddddddddoo.",
    "..ooo......ooo..",
  ],
  [
    "......oooo......",
    ".....opPPpo.....",
    "....opPppppo....",
    "...oppppppppo...",
    "..oppp####pppo..",
    ".oppp######pppo.",
    "oppp##wwww##pppo",
    "odpp##wwww##ppdo",
    ".odpp######ppdo.",
    "..odpp####ppdo..",
    "...odppppppdo...",
    "....oddddddo....",
    ".....oddddo.....",
    "......oooo......",
  ],
];
function monster(n, p, P, d) {
  let a = sprites[n],
    pal = { o: ink, "#": ink, p, P, d, w: "#fff897" };
  return image(a[0].length, a.length, () =>
    a.forEach((row, y) =>
      [...row].forEach((v, x) => {
        if (pal[v]) box(x, y, 1, 1, pal[v]);
      }),
    ),
  );
}
const mobs = [
  monster(0, "#fc497e", "#ffabc1", "#af235e"),
  monster(1, "#b172f5", "#f5bcff", "#652eac"),
  monster(2, "#ff833d", "#ffe176", "#c54b35"),
  monster(3, "#71cee2", "#cbffff", "#3477c4"),
  image(52, 44, () => {
    for (let i = -1; i <= 1; i += 2)
      for (let j = 0; j < 3; j++)
        for (let k = 0; k < 16; k++) {
          let x = 26 + i * (5 + j * 6 + k * 0.46),
            y = 23 + sin(k * 0.32 + j * 1.3) * 5 + k * 0.85;
          pxCircle(x, y, 4, ink);
          pxCircle(x, y, 3, "#b03069");
          box(x - 1, y - 2, 2, 2, "#ff9384");
        }
    panel(8, 3, 36, 26, ink, null, 6);
    panel(10, 5, 32, 22, "#df285a", null, 5);
    panel(14, 4, 24, 6, "#ff5374");
    box(18, 5, 7, 2, "#ffb292");
    panel(12, 13, 28, 10, ink, null, 3);
    for (let i of [-1, 1]) {
      box(23 + i * 7, 16, 6, 5, yellow);
      box(24 + i * 6, 16, 4, 3, white);
      for (let j = 0; j < 8; j++) box(25 + i * j, 13 + j * 0.5, 2, 2, ink);
    }
    panel(21, 24, 10, 9, ink, null, 3);
    box(23, 25, 6, 5, "#ff9938");
  }),
];
const sky = image(320, 180, () => {
  let r = seed(884),
    g = c.createLinearGradient(0, 0, 0, 135);
  ["#10143e", "#383276", "#a45392", "#ff9575"].forEach((col, i) => g.addColorStop(i / 3, col));
  box(0, 0, 320, 180, g);
  for (let i = 0; i < 154; i++) {
    let x = r() * 320,
      y = r() * 94;
    box(x, y, 1, 1, "#dad9ff99");
    if (i % 16 == 0) star(x, y, "#ffffeb");
  }
  glow(242, 55, 84, "#ff9655aa");
  pxCircle(242, 55, 39, "#fff1af");
  pxCircle(242, 55, 36, "#fff6cd");
  for (let i = 0; i < 16; i++) {
    let x = 242 + r() * 54 - 27,
      y = 54 + r() * 44 - 22;
    pxCircle(x, y, round(r() * 4), "#ffe9af");
  }
  for (let i = 0; i < 31; i++) {
    let x = r() * 345,
      y = 34 + r() * 49;
    box(x - 22, y, r() * 45, 1, "#ffb8be88");
    box(x, y - 2, r() * 19, 3, "#ffaca688");
  }
  for (let j = 0; j < 2; j++) {
    let color = j ? "#342654" : "#774478";
    for (let x = 0; x < 320; ) {
      let w = 4 + floor(r() * 12),
        y = round(75 + r() * 29 + j * 10);
      box(x, y, w, 129 - y, color);
      box(x + 2, y - 3, w / 2, 4, color);
      if (r() < 0.4) {
        box(x + 3, y - 11, 1, 14, color);
        box(x + 3, y - 11, 1, 1, pink);
      }
      for (let u = x + 2; u < x + w - 1; u += 3)
        for (let v = y + 3; v < 121; v += 4)
          if (r() < 0.46) box(u, v, 1, 2, r() < 0.6 ? "#ffb880" : "#fe6d8b");
      x += w + 1;
    }
  }
  for (let X of [173, 304]) {
    box(X, 65, 4, 57, "#231d45");
    box(X - 3, 75, 10, 3, "#231d45");
    box(X + 1, 54, 1, 13, ink);
    box(X + 1, 53, 1, 2, pink);
    for (let i = -54; i <= 54; i++) {
      let y = 65 + round(37 * (1 - (1 - abs(i) / 54) ** 3));
      box(X + i, y, 1, 2, "#251d42");
      if (i % 6 == 0) box(X + i, y, 1, 112 - y, "#241b4255");
    }
  }
  box(0, 111, 320, 3, "#231d45");
  box(0, 122, 320, 58, "#273063");
  for (let i = 0; i < 570; i++) {
    let x = r() * 320,
      y = r() * 50 + 122;
    box(x, y, r() * 10, 1, abs(x - 240) < r() * 45 ? "#ff859d" : "#63569d");
  }
  for (let x = 185; x < 320; x += 22) {
    box(x, 116, 3, 28, ink);
    box(x, 116, 3, 2, "#7193b8");
  }
  box(184, 117, 136, 2, ink);
  box(184, 127, 136, 1, ink);
  box(168, 141, 160, 39, ink);
  box(168, 141, 160, 2, "#89c8d7");
  box(168, 143, 160, 4, "#51628b");
  box(168, 147, 160, 4, "#292d56");
  for (let i = 170; i < 320; i += 18) {
    box(i, 143, 1, 7, ink);
    box(i, 154, 15, 23, "#171e41");
    box(i + 2, 155, 12, 1, "#343761");
  }
  for (let i = 0; i < 6; i++) {
    box(183 + i * 4, 151, 2, 1, mint);
    box(273 + i * 4, 151, 2, 1, mint);
  }
  g = c.createLinearGradient(0, 0, 210, 0);
  g.addColorStop(0, "#080e28");
  g.addColorStop(0.52, "#0b0d2bf5");
  g.addColorStop(1, "#110e3000");
  box(0, 0, 211, 180, g);
});
const floorArt = image(512, 512, () => {
  let r = seed(512);
  box(0, 0, 512, 512, "#10172d");
  for (let i = 0; i < 8; i++)
    for (let j = 0; j < 8; j++) {
      let x = i * 64,
        y = j * 64;
      box(x + 1, y + 1, 62, 62, ["#17213c", "#19223e", "#17203a"][floor(r() * 3)]);
      box(x + 2, y + 1, 60, 2, "#202b48");
      if (r() < 0.16) {
        box(x + 10, y + 10, 44, 44, "#10182f");
        for (let k = 0; k < 5; k++) box(x + 14, y + 14 + 8 * k, 36, 4, "#222c46");
      }
      if (r() < 0.24)
        for (let k = 0; k < 8; k++) box(x + 10 + r() * 34, y + 10 + r() * 40, 6, 3, "#243253");
      if (i % 4 === 0 && j % 4 === 0) {
        star(x + 31, y + 31, "#3a4760", 3);
        box(x + 31, y + 31, 3, 3, "#6c7e91");
      }
    }
  for (let i = 0; i < 16; i++) {
    let x = r() * 480,
      y = r() * 480;
    for (let j = 0; j < 5; j++) {
      let a = x + r() * 26;
      box(a, y, 3, -4 - r() * 8, "#225064");
      box(a, y - 7, 3, 3, "#28747c");
    }
  }
});
const light = image(640, 640, () => glow(320, 320, 320, "#00aedb16"));
