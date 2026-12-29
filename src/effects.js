"use strict";
// 所有特效按对局时间推进，暂停、翻图鉴都不会消耗随机数。
function drawVortex(v) {
  const age = time - v.born;
  c.save();
  c.translate(v.x, v.y);
  c.globalAlpha = min(1, (1.2 - age) * 4);
  disk(0, 0, 158, "#14edcc18");
  ring(0, 0, 158, "#55ffe09c", 2);
  ring(0, 0, (158 * (age % 0.4)) / 0.4, "#c3fff08a", 3);
  c.rotate(age * 4.8);
  for (let k = 0; k < 4; k++) {
    c.rotate(PI / 2);
    c.beginPath();
    c.moveTo(20, 0);
    c.bezierCurveTo(64, -8, 136, 24, 109, 96);
    c.bezierCurveTo(154, 24, 65, -23, 20, 0);
    c.fillStyle = "#5fffe7a0";
    c.fill();
    star(127, 32, white, 2);
    box(132, 18, 4, 4, mint);
  }
  c.restore();
}
function drawStorm(b) {
  const a = 1 - b.t / 0.34;
  disk(b.x, b.y, 112, "#b987ff23");
  ring(b.x, b.y, 79 + 35 * a, lilac, 4 * (1 - a) + 1);
  ring(b.x, b.y, 62 + 50 * a, "#effaff99", 2);
  c.save();
  c.translate(b.x, b.y);
  const t = floor(a * 6);
  for (const side of [-1, 1]) {
    c.beginPath();
    c.moveTo(0, 0);
    for (let i = 1; i <= 6; i++) c.lineTo(side * (10 + sin(i * 3.5 + t) * 15) - i * 5, -i * 25);
    c.strokeStyle = "#8e62ff";
    c.lineWidth = side === -1 ? 8 : 4;
    c.stroke();
    c.strokeStyle = white;
    c.lineWidth = side === -1 ? 4 : 2;
    c.stroke();
  }
  star(0, 0, white, 4);
  c.restore();
}
function drawRicochet(b) {
  const u = min(1, (0.14 - b.t) * 25);
  const x = b.x + (b.X - b.x) * u,
    y = b.y + (b.Y - b.y) * u;
  line(b.x, b.y, x, y, "#fa9c367d", 6);
  line(b.x, b.y, x, y, "#ffea87", 2);
  star(x, y, white, 2);
}
function drawBottomNotice() {
  const imminent = 24 - (time % 24);
  if (awakening && time - awakening.time < 2) {
    const { i } = awakening,
      r = recipes[i];
    panel(461, 517, 358, 62, "#0b1430", r.color);
    skillIcon(i + 11, 506, 548, 54);
    text("共鸣激活  ·  " + r.name, 662, 548, 24, r.color);
  }
  let s = alertTime > 0 ? alert : time < 4 ? "移动躲避怪物，拾取绿色晶体升级" : "";
  let warning = false;
  if (!boss && nextBoss - time <= 5) {
    s = kings[nextKing].name + "即将出现  ·  " + ceil(nextBoss - time) + " 秒";
    warning = true;
  } else if (!boss && imminent < 2 && foes.length < 145) {
    s = "怪潮将至  ·  " + ceil(imminent) + " 秒";
    warning = true;
  }
  if (s) {
    const w = max(290, s.length * 21 + 40);
    panel(640 - w / 2, 588, w, 44, "#0b132bef", warning ? pink : null);
    text(s, 640, 610, 20, warning ? "#ff99aa" : yellow);
  }
}
function drawLoadout() {
  let i = 0;
  up.forEach((n, j) => {
    if (!n) return;
    const x = 25 + i++ * 54;
    panel(x, 652, 44, 44, "#0a122ae6", "#3c526b", 4);
    skillIcon(j, x + 20, 671, 35);
    panel(x + 26, 680, 22, 19, "#0a122a", null, 3);
    text(n, x + 37, 689, 15, white, "center", 800, true);
  });
  let slot = 0;
  active.forEach((on, j) => {
    if (!on) return;
    const x = 649 + slot++ * 56;
    panel(x, 652, 44, 44, ink, recipes[j].color, 4);
    skillIcon(j + 11, x + 22, 674, 40);
  });
  if (autoPick || targetRecipe >= 0) {
    const tagged = targetRecipe >= 0;
    const r = recipes[targetRecipe];
    const just = recentPick && time - recentPick.time < 1.4;
    const id = just ? recentPick.i : tagged ? targetRecipe + 11 : -1;
    const s = just
      ? skills[id][0] + " Lv." + up[id]
      : (autoPick ? "自动选卡" : "追踪") +
        (tagged ? "  ·  " + r.name + " " + progressOf(r) + "/3" : "");
    const w = id < 0 ? 111 : 284;
    panel(25, 110, w, 41, "#0a112cd9");
    if (id >= 0) skillIcon(id, 52, 130, 34);
    text(s, id >= 0 ? 79 : 40, 131, 18, just ? white : tagged ? r.color : mint, "left");
  }
}
