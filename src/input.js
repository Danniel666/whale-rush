"use strict";
// 键盘和触屏输入、游戏主循环
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    keys = {};
    stick = null;
    if (mode === "play") pause();
  }
});
cv.oncontextmenu = (e) => e.preventDefault();
function pt(e) {
  let r = cv.getBoundingClientRect();
  if (portrait.matches)
    return {
      x: ((e.clientY - r.top) * 1280) / r.height,
      y: ((r.right - e.clientX) * 720) / r.width,
    };
  return { x: ((e.clientX - r.left) * 1280) / r.width, y: ((e.clientY - r.top) * 720) / r.height };
}
cv.onpointerdown = (e) => {
  if (e.button > 0) return;
  sound();
  mouse = pt(e);
  let b = buttons.find((b) => hit(b.x, b.y, b.w, b.h));
  if (b) {
    b.f();
    render();
    return;
  }
  if (mode === "play" && !stick && !guideOpen) {
    cv.setPointerCapture(e.pointerId);
    let anchor = touch && hypot(mouse.x - 158, mouse.y - 528) < 88 ? { x: 158, y: 528 } : mouse;
    stick = { ...anchor, id: e.pointerId, dx: 0, dy: 0 };
    cv.onpointermove(e);
  }
};
cv.onpointermove = (e) => {
  mouse = pt(e);
  redrawUI = true;
  if (stick && stick.id === e.pointerId) {
    let x = mouse.x - stick.x,
      y = mouse.y - stick.y,
      k = max(48, hypot(x, y));
    stick.dx = x / k;
    stick.dy = y / k;
  }
};
cv.onlostpointercapture =
  cv.onpointerup =
  cv.onpointercancel =
    (e) => {
      if (stick?.id === e.pointerId) stick = null;
    };
window.onkeydown = (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  let k = e.code;
  keys[k] = true;
  if (["Space", "ArrowDown", "ArrowUp", "Enter"].includes(k)) e.preventDefault();
  if (e.repeat) return;
  sound();
  if (guideOpen) {
    if (["KeyG", "Escape", "Enter", "KeyP"].includes(k)) toggleGuide();
    else if (/^(Digit|Numpad)[1234]$/.test(k)) trackRecipe(+k.slice(-1) - 1);
    else if (k === "KeyM") toggleSound();
  } else if (mode === "scores" && (k === "Escape" || k === "Enter")) mode = "menu";
  else if (mode === "menu" && /^(Digit|Numpad)[123]$/.test(k)) selectMode(+k.slice(-1) - 1);
  else if (k === "Escape" || k === "KeyP") pause();
  else if (k === "Enter") resume();
  else if (k === "Space") dash();
  else if (k === "KeyM") toggleSound();
  else if (k === "KeyG") toggleGuide();
  else if (k === "KeyR") reroll();
  else if (mode === "choose" && /^(Digit|Numpad)[123]$/.test(k)) pick(+k.slice(-1) - 1);
  else return;
  render();
};
window.onkeyup = (e) => {
  keys[e.code] = false;
};
window.onblur = () => {
  keys = {};
  stick = null;
  if (mode === "play") pause();
};
// 静止的暂停、图鉴和选卡页不必每帧重画海底和所有敌人。
let last = 0,
  drawnMode,
  redrawUI = true;
document.addEventListener("fullscreenchange", () => {
  redrawUI = true;
});
function frame(now) {
  syncAudio();
  let dt = min(0.075, (now - last) / 1000);
  last = now;
  clock += dt;
  while (dt > 0 && mode === "play") {
    let t = min(dt, 1 / 60);
    tick(t);
    dt -= t;
  }
  if (redrawUI || drawnMode !== mode || (!guideOpen && ["play", "menu", "scores"].includes(mode))) {
    render();
    drawnMode = mode;
    redrawUI = false;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
