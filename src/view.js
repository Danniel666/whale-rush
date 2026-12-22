"use strict";
// 战斗界面、升级选项和结算界面
function timer(t) {
  return String(floor(t / 60)).padStart(2, "0") + ":" + String(floor(t % 60)).padStart(2, "0");
}
function bar(x, y, w, h, k, col) {
  box(x, y, w, h, ink);
  box(x + 2, y + 2, (w - 4) * min(1, max(0, k)), h - 4, col);
  box(x + 2, y + 2, (w - 4) * min(1, max(0, k)), 2, "#ffffff50");
}
function pointer(m, col) {
  let dx = m.x - p.x,
    dy = m.y - p.y,
    s = min(582 / abs(dx), 247 / abs(dy));
  if (s >= 1) return;
  c.save();
  c.translate(dx * s + p.x, dy * s + p.y);
  c.rotate(atan2(dy, dx));
  for (let i = -8; i <= 8; i++) box(-abs(i), i, 7, 1, col);
  c.restore();
}
function arena() {
  let X = round(640 - p.x + shake * (random() - 0.5)),
    Y = round(360 - p.y + shake * (random() - 0.5));
  c.save();
  c.translate(X, Y);
  for (let x = floor(-X / 512) * 512; x < 1280 - X; x += 512)
    for (let y = floor(-Y / 512) * 512; y < 720 - Y; y += 512) stamp(floorArt, x, y);
  stamp(light, p.x - 320, p.y - 320);
  for (let d of drops) {
    let { x, y, k } = d;
    if (abs(x + X - 640) > 670 || abs(y + Y - 360) > 380) continue;
    if (k) {
      disk(x, y, 16, ink);
      ring(x, y, 14, k === 1 ? pink : yellow);
      text(k === 1 ? "+" : "U", x, y, 21, k === 1 ? pink : yellow);
    } else {
      let a = d.n > 1 ? lilac : mint;
      box(x - 4, y - 7, 8, 14, "#0b4654");
      box(x - 6, y - 4, 12, 8, a);
      box(x - 3, y - 7, 6, 14, a);
      box(x - 3, y - 4, 4, 5, white);
    }
  }
  for (let m of foes) {
    let { x, y, r, k } = m;
    y += sin(time * 6 + m.id) * 3;
    box(x - r, y + r * 0.78, r * 2, 6, "#06091a92");
    if (m.flash > 0) c.globalAlpha = 0.53;
    stamp(mobs[k], x - r * 1.2, y - r, 2.4 * r, 2 * r);
    c.globalAlpha = 1;
    if (k === 4) {
      for (let i = -1; i <= 1; i++) {
        box(x + i * 19 - 7, y - 79 + (i ? 6 : 0), 14, 21, yellow);
      }
      box(x - 26, y - 63, 52, 10, yellow);
      box(x - 4, y - 65, 9, 8, pink);
      pointer(m, pink);
    }
    if (k === 3 && m.cd < 0.55) {
      ring(x, y, r + 5, pink);
      if (tier() >= 3)
        for (let i = -1; i <= 1; i++) {
          let a = atan2(p.y - m.y, p.x - m.x) + i * 0.36;
          line(x + cos(a) * 25, y + sin(a) * 25, x + cos(a) * 53, y + sin(a) * 53, "#ff8799cc", 3);
        }
    }
  }
  for (let b of shots) {
    line(b.x, b.y, b.x - b.vx * 0.036, b.y - b.vy * 0.036, "#ffb739", 8);
    line(b.x, b.y, b.x - b.vx * 0.025, b.y - b.vy * 0.025, "#fffbc2", 4);
  }
  for (let b of red) {
    disk(b.x, b.y, 11, "#ec285a");
    disk(b.x, b.y, 6, "#fff0c0");
  }
  for (let b of fx) {
    c.globalAlpha = min(1, b.t * 6);
    if (b.line) {
      let x = (b.x + b.X) / 2 + 12,
        y = (b.y + b.Y) / 2 - 12;
      for (let w of [9, 3]) {
        line(b.x, b.y, x, y, w === 9 ? "#9951ef" : white, w);
        line(x, y, b.X, b.Y, w === 9 ? "#9951ef" : white, w);
      }
    } else if (b.r) ring(b.x, b.y, b.r * (1 - b.t / 0.38), mint, 6);
    else box(b.x, b.y, 6, 6, b.col);
  }
  c.globalAlpha = 1;
  if (up[4]) ring(p.x, p.y, 100, "#58ffda30");
  for (let i = 0; i < up[4]; i++) {
    let b = blades(i);
    disk(b.x, b.y, 16, mint);
    disk(b.x + 5, b.y - 4, 13, ink);
    star(b.x - 10, b.y + 8, white, 2);
  }
  disk(p.x, p.y + 18, 21, "#070a2088");
  if (p.ifr > 0) {
    ring(p.x, p.y, 35, p.dash > 0 ? mint : pink, 3);
    if (sin(time * 50) > 0) c.globalAlpha = 0.55;
  }
  whale(p.x, p.y - 2, 66, p.face < 0, time, p.moving, p.ouch > 0.26);
  c.globalAlpha = 1;
  if (p.ouch > 0) {
    let y = p.y - 43 - (0.54 - p.ouch) * 73;
    c.globalAlpha = min(1, p.ouch * 6);
    text("−" + p.loss, p.x, y + 3, 30, ink);
    text("−" + p.loss, p.x, y, 30, "#ff8a95");
    c.globalAlpha = 1;
  }
  bar(p.x - 23, p.y + 27, 46, 7, p.hp / p.max, mint);
  c.restore();
  if (shake > 0) {
    c.globalAlpha = shake * 0.013;
    box(0, 0, 1280, 720, pink);
    c.globalAlpha = 1;
  }
  panel(25, 23, 284, 77, "#0c122b", "#36496a");
  text("LV." + level, 43, 47, 21, mint, "left", 900, true);
  text("潮汐 " + tier(), 148, 47, 17, yellow);
  text(ceil(p.hp) + " / " + p.max, 290, 47, 20, white, "right", 800, true);
  bar(41, 63, 252, 16, p.hp / p.max, pink);
  bar(41, 83, 252, 8, xp / need, mint);
  panel(509, 22, 262, 62, "#0c122b", "#36496a");
  text(timer(time), 640, 45, 32, white, "center", 900, true);
  text(
    boss
      ? "巨兽来袭"
      : (conquered ? "无尽模式  ·  " : "") + "巨兽倒计时  " + timer(ceil(nextBoss - time)),
    640,
    70,
    14,
    boss ? pink : sub,
  );
  panel(touch ? 792 : 855, 26, touch ? 170 : 203, 45, "#0c122b", "#36496a");
  stamp(mobs[0], touch ? 802 : 871, 36, 30, 25);
  text("击杀   " + kills, touch ? 842 : 918, 49, 20, white, "left");
  if (boss) bar(437, 98, 406, 15, boss.hp / boss.max, pink);
  if (mode === "play") tools();
  let i = 0;
  up.forEach((n, j) => {
    if (!n) return;
    let x = 28 + i++ * 56;
    panel(x, 646, 46, 46, ink, skills[j][4], 4);
    text(skills[j][5], x + 20, 666, 24, skills[j][4]);
    text(n, x + 42, 684, 14, white, "right");
  });
  let ready = p.cd <= 0;
  if (touch && mode === "play") {
    const col = ready ? mint : sub;
    button(995, 444, 255, 250, dash);
    disk(1121, 565, 91, "#0a1234c9");
    ring(1121, 565, 88, "#425271", 7);
    ring(1121, 565, 88, col, 7, ready ? 1 : max(0.01, 1 - p.cd / (2.3 - 0.2 * up[7])));
    text(ready ? "冲刺" : p.cd.toFixed(1) + "s", 1121, 566, 36, col);
    if (!stick) {
      disk(158, 528, 88, "#090e2370");
      ring(158, 528, 86, "#c3e5ff66", 4);
      disk(158, 528, 37, "#a4cbef55");
    }
  } else if (mode === "play") {
    let o = button(1038, 627, 205, 63, dash);
    panel(1038, 627, 205, 63, o ? "#284258" : ink, ready ? mint : sub);
    text(
      ready ? "⚡ 冲刺    SPACE" : "冲刺   " + p.cd.toFixed(1) + " s",
      1141,
      657,
      19,
      ready ? mint : sub,
    );
  }
  if (stick) {
    disk(stick.x, stick.y, 83, "#d7ecff33");
    disk(stick.x + stick.dx * 48, stick.y + stick.dy * 48, 35, "#ffffff88");
  }
  if (alertTime > 0 || time < 4) {
    let s = alertTime > 0 ? alert : "移动躲避怪物，拾取绿色晶体升级";
    panel(427, 567, 426, 44, ink);
    text(s, 640, 589, 19, yellow);
  }
}
function overlay() {
  box(0, 0, 1280, 720, "#060a1fdf");
  if (mode === "choose") {
    text(
      level % 5 === 0
        ? "第 " + tier() + " 次涨潮   ·   怪物强化"
        : "LV. " + level + "    /    下次涨潮 LV. " + (tier() * 5 + 5),
      640,
      76,
      23,
      level % 5 === 0 ? yellow : mint,
      "center",
      700,
      true,
    );
    text("选择一项强化", 640, 135, 45);
    choice.forEach((j, i) => {
      let { 0: name, 1: desc, 2: detail, 4: col, 5: icon } = skills[j],
        x = 640 - choice.length * 176 + i * 352 + 14,
        y = 208;
      let on = button(x, y, 324, 320, () => pick(i));
      if (on) y -= 6;
      panel(x, y + 7, 324, 320, ink);
      panel(x, y, 324, 320, on ? "#283958" : "#151e3a", on ? col : "#42577b");
      box(x + 10, y, 304, 5, col);
      text("0" + (i + 1), x + 20, y + 31, 19, sub, "left", 700, true);
      text(up[j] ? "LV." + (up[j] + 1) : "NEW", x + 300, y + 31, 18, col, "right", 800, true);
      glow(x + 162, y + 90, 81, col + "3a");
      panel(x + 126, y + 54, 72, 72, ink, col, 8);
      text(icon, x + 162, y + 90, 42, col);
      text(name, x + 162, y + 163, 28);
      text(desc, x + 162, y + 214, 25, col);
      text(detail, x + 162, y + 263, 20, sub);
    });
    if (rolls > 0)
      btn(
        502,
        553,
        276,
        78,
        "↻   刷新  ·  " + rolls + " 次",
        () => {
          rolls--;
          roll();
        },
        false,
      );
    text(touch ? "轻触卡片选择强化" : "点击卡片或按数字键 1 / 2 / 3", 640, 665, 22, sub);
    return;
  }
  let paused = mode === "paused",
    won = mode === "win";
  panel(361, 118, 558, 492, "#131c38", "#516791");
  text(
    paused ? "P A U S E" : won ? "V I C T O R Y" : "G A M E   O V E R",
    640,
    174,
    20,
    won ? yellow : mint,
    "center",
    700,
    true,
  );
  text(paused ? "暂歇片刻" : won ? "港口守住了！" : "本次挑战结束", 640, 244, 43, white);
  text(timer(time) + "      /      击杀 " + kills + "      /      LV." + level, 640, 318, 23, mint);
  text(
    paused
      ? touch
        ? "左手拖动移动，右手轻触冲刺"
        : "移动  WASD     ·     冲刺  空格     ·     暂停  P"
      : won
        ? "继续挑战，每 60 秒迎战更强的巨兽"
        : "最高击杀  " + record.kill + "    ·    最长生存  " + timer(record.time),
    640,
    364,
    18,
    sub,
  );
  btn(470, 412, 340, 63, paused ? "继续游戏" : won ? "进入无尽模式" : "再来一局", resume);
  btn(
    470,
    505,
    340,
    51,
    "返回主界面",
    () => {
      save();
      mode = "menu";
    },
    false,
  );
  tools();
}
function resume() {
  if (mode === "paused" || mode === "win") {
    mode = "play";
    stick = null;
  } else if (mode === "dead" || mode === "menu") start();
}
function render() {
  buttons = [];
  c.imageSmoothingEnabled = false;
  if (mode === "menu") menu();
  else {
    arena();
    if (mode !== "play") overlay();
  }
  cv.style.cursor = buttons.some((b) => hit(b.x, b.y, b.w, b.h)) ? "pointer" : "default";
}
