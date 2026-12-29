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
  const kick = reduceMotion ? 0 : shake * 0.46;
  let X = round(640 - p.x + kick * sin(time * 147)),
    Y = round(360 - p.y + kick * cos(time * 117));
  c.save();
  c.translate(X, Y);
  const tile = floorArt.width;
  for (let x = floor(-X / tile) * tile; x < 1280 - X; x += tile)
    for (let y = floor(-Y / tile) * tile; y < 720 - Y; y += tile) stamp(floorArt, x, y);
  c.save();
  c.translate(-X, -Y);
  water();
  c.restore();
  stamp(light, p.x - 320, p.y - 320);
  if (vortex) drawVortex(vortex);
  for (let d of drops) {
    let { x, y, k } = d;
    if (abs(x + X - 640) > 670 || abs(y + Y - 360) > 380) continue;
    if (k) {
      disk(x, y, 16, ink);
      ring(x, y, 14, k === 1 ? pink : yellow);
      if (k === 1) text("+", x, y, 21, pink);
      else skillIcon(k === 2 ? 9 : 11, x, y, 24);
    } else {
      let a = d.n > 1 ? lilac : mint;
      box(x - 4, y - 7, 8, 14, "#0b4654");
      box(x - 6, y - 4, 12, 8, a);
      box(x - 3, y - 7, 6, 14, a);
      box(x - 3, y - 4, 4, 5, white);
    }
  }
  for (const m of foes) drawFoe(m);
  for (const shot of shots) {
    const b = whale.trail ? whale.trail(shot) : shot;
    line(b.x, b.y, b.x - b.vx * 0.036, b.y - b.vy * 0.036, "#ffb739", 8);
    line(b.x, b.y, b.x - b.vx * 0.025, b.y - b.vy * 0.025, "#fffbc2", 4);
  }
  for (let b of fx) {
    c.globalAlpha = min(1, b.t * 6);
    if (b.storm) drawStorm(b);
    else if (b.ricochet) drawRicochet(b);
    else if (b.line) {
      let x = (b.x + b.X) / 2 + 12,
        y = (b.y + b.Y) / 2 - 12;
      for (let w of [9, 3]) {
        line(b.x, b.y, x, y, w === 9 ? "#9951ef" : white, w);
        line(x, y, b.X, b.Y, w === 9 ? "#9951ef" : white, w);
      }
    } else if (b.r) ring(b.x, b.y, b.r * (1 - b.t / 0.38), active[2] ? "#a1edff" : mint, 6);
    else box(b.x, b.y, 6, 6, b.col);
  }
  c.globalAlpha = 1;
  if (up[4]) ring(p.x, p.y, 100, "#58ffda30");
  for (let i = 0; i < up[4]; i++) {
    let b = blades(i);
    c.save();
    c.translate(b.x, b.y);
    c.rotate(time * 3.8 + (T * i) / up[4] + PI / 4);
    skillIcon(active[2] ? 13 : 4, 0, 0, 45);
    c.restore();
  }
  // 把高危弹幕绘制在所有攻击效果上面。
  for (let b of red) {
    if (abs(p.x - b.x) > 660 || abs(p.y - b.y) > 380) continue;
    line(b.x, b.y, b.x - b.vx * 0.085, b.y - b.vy * 0.085, "#ff456b99", 8);
    disk(b.x, b.y, 12, "#660e37");
    disk(b.x, b.y, 10, "#ff295a");
    disk(b.x, b.y, 6, "#fff3ca");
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
  if (mode !== "play") return;
  if (shake > 0 && !reduceMotion) {
    c.globalAlpha = shake * 0.013;
    box(0, 0, 1280, 720, pink);
    c.globalAlpha = 1;
  }
  panel(25, 23, 284, 77, "#0c122b", "#36496a");
  text("LV." + level, 43, 47, 21, mint, "left", 900, true);
  text(current().name + "·" + tier(), 146, 47, 17, current().color);
  text(ceil(p.hp) + " / " + p.max, 290, 47, 20, white, "right", 800, true);
  bar(41, 63, 252, 16, p.hp / p.max, pink);
  bar(41, 83, 252, 8, xp / need, mint);
  panel(509, 22, 262, 62, "#0c122b", "#36496a");
  text(timer(time), 640, 45, 32, white, "center", 900, true);
  text(
    boss
      ? kings[boss.kind].name + "  ·  " + ceil((100 * boss.hp) / boss.max) + "%"
      : (conquered ? "无尽模式  ·  " : "") + "巨兽倒计时  " + timer(ceil(nextBoss - time)),
    640,
    70,
    boss ? 19 : 16,
    boss ? kings[boss.kind].color : sub,
  );
  panel(touch ? 792 : 855, 26, touch ? 170 : 203, 45, "#0c122b", "#36496a");
  stamp(mobs[0], touch ? 802 : 871, 36, 30, 25);
  text("击杀   " + kills, touch ? 842 : 918, 49, 20, white, "left");
  if (boss) bar(437, 98, 406, 15, boss.hp / boss.max, kings[boss.kind].color);
  tools();
  drawLoadout();
  let ready = p.cd <= 0;
  if (touch) {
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
  } else {
    let o = button(1038, 627, 205, 63, dash);
    panel(1038, 627, 205, 63, o ? "#284258" : ink, ready ? mint : sub);
    if (ready) skillIcon(7, 1070, 658, 39);
    text(
      ready ? "冲刺    SPACE" : "冲刺   " + p.cd.toFixed(1) + " s",
      ready ? 1160 : 1141,
      657,
      19,
      ready ? mint : sub,
    );
  }
  if (stick) {
    disk(stick.x, stick.y, 83, "#d7ecff33");
    disk(stick.x + stick.dx * 48, stick.y + stick.dy * 48, 35, "#ffffff88");
  }
  drawBottomNotice();
}
let reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
function overlay() {
  box(0, 0, 1280, 720, "#04091cce");
  if (mode === "choose") return drawChoices();
  const paused = mode === "paused",
    won = mode === "win";
  const col = won ? yellow : mint;
  panel(109, 109, 1062, 512, "#101e39", "#456287", 14);
  box(127, 109, 1026, 4, col);
  box(606, 145, 2, 441, "#2f4564");
  text(
    current().name +
      "    /    " +
      (conquered && !won ? "无尽挑战" : "珊瑚礁") +
      "    /    LV." +
      level,
    357,
    169,
    21,
    col,
  );
  text(paused ? "已暂停" : won ? "珊瑚礁守住了！" : "本次挑战结束", 357, 232, 41);
  text(timer(time) + "     /     击杀 " + kills, 357, 301, 24, white);
  text(
    paused
      ? "生命 " + ceil(p.hp) + " / " + p.max + "     经验 " + floor(xp) + " / " + need
      : won
        ? "继续挑战，每 60 秒迎战更强的巨兽"
        : "最高击杀  " + record.kill + "    ·    最长生存  " + timer(record.time),
    357,
    347,
    20,
    sub,
  );
  btn(178, 408, 358, 68, paused ? "继续游戏" : won ? "进入无尽模式" : "再来一局", resume);
  btn(
    178,
    506,
    358,
    59,
    "返回主界面",
    () => {
      save(true);
      mode = "menu";
    },
    false,
  );
  text("本局强化", 657, 171, 28, white, "left");
  text("共鸣 " + active.filter(Boolean).length + " / 4", 1118, 171, 21, mint, "right");
  const owned = up.map((n, j) => (n ? j : -1)).filter((j) => j >= 0);
  if (!owned.length) text("拾取绿色晶体，升级后选择强化", 886, 266, 21, sub);
  owned.forEach((j, i) => {
    const x = 659 + (i % 6) * 79,
      y = 212 + floor(i / 6) * 74;
    panel(x, y, 62, 57, "#0b142c", "#435677", 6);
    skillIcon(j, x + 27, y + 26, 46);
    panel(x + 38, y + 38, 28, 22, "#0a132a", null, 3);
    text(up[j], x + 52, y + 49, 17, white, "center", 800, true);
  });
  const description = active
    .map((v, i) => (v ? recipes[i].name : ""))
    .filter(Boolean)
    .join("  /  ");
  text(description || "组合两项技能可激活共鸣", 889, 382, 20, description ? mint : sub);
  if (paused) {
    btn(657, 418, 460, 57, touch ? "共鸣图鉴" : "共鸣图鉴    G", toggleGuide, false);
    switchButton(657, 505, 220, "自动选卡", autoPick, () => {
      autoPick = !autoPick;
    });
    switchButton(897, 505, 220, "屏幕震动", !reduceMotion, () => {
      reduceMotion = !reduceMotion;
    });
  } else {
    box(660, 430, 457, 2, "#2f4564");
    text(
      "武器伤害 " + (100 + 35 * up[1]) + "%     齐射 " + (1 + up[0]) + " 发",
      889,
      481,
      22,
      white,
    );
    text(
      "移速 " + (100 + up[7] * 12) + "%     冲刺冷却 " + (2.3 - up[7] * 0.2).toFixed(1) + " 秒",
      889,
      535,
      21,
      sub,
    );
  }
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
  if (guideOpen) guide();
  else if (mode === "scores") scoreBoard();
  else if (mode === "menu") menu();
  else {
    arena();
    if (mode !== "play") overlay();
  }
  cv.style.cursor = buttons.some((b) => hit(b.x, b.y, b.w, b.h)) ? "pointer" : "default";
}
