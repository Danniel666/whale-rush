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
  skins();
  for (let i = 0; i < 24; i++) {
    let x = (i * 317 + clock * 23) % 1300,
      y = 698 - ((i * 53 + clock * 34) % 360);
    box(x, y, 5, 5, i % 3 ? yellow : pink);
  }
  for (let i = 0; i < 4; i++) {
    let x = 730 + i * 144 + (i === 2 ? 144 : i === 3 ? -70 : 0) + sin(clock + i) * 19,
      y = 242 + cos(clock * 2 + i) * 17 - 120 * (i % 2);
    stamp(mobs[1], x - 25, y, 52, 32);
  }
  glow(957, 565, 136, "#60ffec66");
  box(843, 559, 224, 10, ink);
  whale(975, 397, 414, false, clock);

  box(88, 111, 32, 6, mint);
  text("W H A L E   R U S H", 138, 114, 18, mint, "left", 700, true);
  c.save();
  c.translate(82, 224);
  c.transform(1, 0, -0.09, 1, 0, 0);
  for (let i = 0; i < 4; i++) {
    let s = "胖鲸破潮"[i];
    for (let j = 11; j >= 0; j -= 1)
      text(
        s,
        i * 125,
        j,
        124,
        j > 6 ? ink : j ? (i < 2 ? "#287d94" : "#a55239") : i < 2 ? white : yellow,
        "left",
        1000,
      );
  }
  c.restore();
  text("每升 5 级怪物变强，3 分钟后迎战巨兽。", 91, 340, 24, "#d4def6", "left", 600);
  btn(91, 408, 324, 76, "迎战怪潮", start);
  testButton();
  text(
    "最高击杀   " + record.kill + "      /      通关   " + record.wins + " 次",
    94,
    538,
    19,
    sub,
    "left",
  );
  panel(82, 613, 612, 57, "#111a37", "#34446a");
  text(
    touch
      ? "拖动移动     ·     右手冲刺     ·     自动攻击"
      : "WASD / 方向键移动     ·     空格冲刺     ·     自动攻击",
    388,
    641,
    touch ? 25 : 20,
    white,
  );
  tools();
}
