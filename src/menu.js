"use strict";
// 界面控件与主菜单
function hit(x, y, w, h, p = mouse) {
  return p.x >= x && p.x < x + w && p.y >= y && p.y < y + h;
}
function button(x, y, w, h, f) {
  buttons.push({ x, y, w, h, f });
  return hit(x, y, w, h);
}
function btn(x, y, w, h, label, f, primary = true) {
  let over = button(x, y, w, h, f),
    col = primary ? (over ? "#fff491" : yellow) : over ? "#324676" : "#222d50";
  panel(x, y + 6, w, h, primary ? "#bf663b" : ink);
  panel(x, y, w, h, col, primary ? ink : "#53638b");
  box(x + 8, y + 1, w - 16, 3, "#ffffff42");
  text(label, x + w / 2, y + h / 2, primary ? 26 : 21, primary ? ink : white);
}
const touch = navigator.maxTouchPoints > 0 || matchMedia("(pointer:coarse)").matches;
const portrait = matchMedia("(orientation:portrait)");
function tools() {
  if (touch) {
    let left = 1249;
    function square(label, fn) {
      left -= 78;
      let hot = button(left - 5, 13, 88, 88, fn);
      panel(left, 20, 78, 74, hot ? "#30446b" : "#0d152e", "#435475");
      text(label, left + 39, 56, 25, white);
      left -= 14;
    }
    if (document.fullscreenEnabled)
      square(document.fullscreenElement ? "退出" : "全屏", () => {
        (document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen()
        )?.catch(() => {});
      });
    square(muted ? "开声" : "静音", toggleSound);
    if (mode === "play") square("暂停", pause);
    return;
  }
  function icon(x, fn, type) {
    let y = 26,
      over = button(x, y, 46, 44, fn);
    panel(x, y, 46, 44, over ? "#33406a" : "#0e1530", "#526186", 5);
    if (type == 0) {
      box(x + 13, y + 18, 6, 9, white);
      box(x + 18, y + 15, 3, 15, white);
      box(x + 21, y + 12, 3, 21, white);
      if (muted) {
        line(x + 28, y + 17, x + 36, y + 27, pink, 3);
        line(x + 36, y + 17, x + 28, y + 27, pink, 3);
      } else {
        box(x + 28, y + 18, 2, 9, mint);
        box(x + 33, y + 15, 2, 15, mint);
      }
    }
    if (type == 1)
      for (let a of [-1, 1])
        for (let b of [-1, 1]) {
          box(x + 23 + a * 11, y + 22 + b * 10, -a * 8, -b * 3, white);
          box(x + 23 + a * 11, y + 22 + b * 10, -a * 3, -b * 8, white);
        }
    if (type == 2) {
      box(x + 15, y + 13, 5, 18, white);
      box(x + 26, y + 13, 5, 18, white);
    }
  }
  icon(
    1199,
    () => {
      (document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen()
      )?.catch(() => {});
    },
    1,
  );
  icon(1139, toggleSound, 0);
  if (mode === "play") icon(1079, pause, 2);
}
function menu() {
  stamp(sky, 0, 0, 1280, 720);
  for (let i = 0; i < 32; i++) {
    let x = 684 + ((i * 377) % 570) + 8 * sin(clock + i),
      y = 714 - ((i * 83 + clock * (21 + (i % 13))) % 600);
    ring(x, y, 2 + (i % 7), "#9cf7ff7f", 1.5);
  }
  for (let [x, y, k] of [
    [726, 269, 0],
    [1189, 335, 7],
    [798, 112, 1],
    [1145, 602, 3],
  ]) {
    stamp(animated[k][floor(clock * 2) % 2], x - 34, y + 9 * sin(clock * 2 + x), 68, 56);
  }
  glow(959, 557, 194, "#60ffec66");
  c.save();
  c.translate(950, 566);
  c.scale(1, 0.16);
  ring(0, 0, 155, mint, 5);
  ring(0, 0, 135, "#94faff", 2);
  for (let i = 0; i < 10; i++)
    disk(155 * cos(clock + (i * T) / 10), 155 * sin(clock + (i * T) / 10), 6, white);
  c.restore();
  whale(965, 379, 390, false, clock);
  box(80, 69, 36, 6, mint);
  text("W H A L E   R U S H", 132, 72, 21, mint, "left", 700, true);
  box(384, 63, 2, 18, "#587a9a");
  text("2.4   潮汐共鸣", 409, 72, 20, "#a7e8fa", "left");
  c.save();
  c.translate(74, 164);
  c.transform(1, 0, -0.09, 1, 0, 0);
  for (let i = 0; i < 4; i++) {
    let s = "胖鲸破潮"[i];
    for (let j = 11; j >= 0; j--)
      text(
        s,
        i * 128,
        j,
        124,
        j > 6 ? ink : j ? (i < 2 ? "#247d94" : "#96562e") : i < 2 ? white : yellow,
        "left",
        900,
      );
  }
  c.restore();
  text("守住珊瑚礁，3 分钟后迎战深海首领", 82, 274, 24, "#d2f5ff", "left");
  difficulties.forEach(({ name, step, color }, i) => {
    let x = 82 + i * 190,
      y = 321,
      active = selected === i;
    let hot = button(x, y, 174, 90, () => selectMode(i));
    panel(x, y, 174, 90, active ? color : hot ? "#22496b" : "#0b203c", active ? color : "#426583");
    text(name, x + 87, y + 29, 28, active ? ink : white);
    text("每 " + step + " 级涨潮", x + 87, y + 64, 19, active ? "#172949" : sub);
  });
  btn(82, 448, 338, 78, "迎战怪潮", start);
  const reading = button(435, 448, 200, 78, toggleGuide);
  panel(435, 454, 200, 78, ink);
  panel(435, 448, 200, 78, reading ? "#16465f" : "#0d2542", mint);
  skillIcon(targetRecipe >= 0 ? 11 + targetRecipe : 13, 472, 486, 52);
  text("共鸣图鉴", 558, 487, 24, mint);
  if (autoPick || targetRecipe >= 0) {
    const title =
      (autoPick ? "自动选卡" : "已追踪") +
      (targetRecipe >= 0 ? "  ·  " + recipes[targetRecipe].name : "");
    panel(811, 617, 297, 48, ink, "#38647e");
    text(title, 959, 642, 21, mint);
  }
  testButton();
  text(
    "最高击杀 " + record.kill + "   ·   通关 " + record.wins + " 次",
    82,
    578,
    22,
    white,
    "left",
  );
  let over = button(435, 550, 200, 60, () => {
    mode = "scores";
    noticeUntil = 0;
  });
  panel(435, 550, 200, 60, over ? "#25476a" : "#0a203c", "#38647e");
  text("战绩与备份", 535, 580, 22, mint);
  text(
    touch
      ? "拖动移动    ·    右手冲刺    ·    自动攻击"
      : "WASD / 方向键移动    ·    空格冲刺    ·    自动攻击",
    82,
    655,
    touch ? 24 : 20,
    sub,
    "left",
  );
  if (!localOK && !dbOK) text("无法自动保存，请手动导出战绩", 82, 696, 19, pink, "left");
  tools();
}
