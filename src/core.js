"use strict";
// 共享状态、存档和画布绘制工具

const cv = document.getElementById("game"),
  ctx = cv.getContext("2d", { alpha: false }),
  PI = Math.PI,
  T = PI * 2,
  { sin, cos, sqrt, abs, floor, ceil, min, max, random, hypot, round, atan2 } = Math;
let c = ctx,
  clock = 0,
  mode = "menu",
  buttons = [],
  mouse = { x: -10, y: -10 },
  keys = {},
  stick = null,
  muted = false,
  ac,
  record = { kill: 0, time: 0, wins: 0 };
try {
  Object.assign(record, JSON.parse(localStorage.nightPelican1 || "{}"));
} catch {}
const ink = "#0a0d26",
  mint = "#58ffda",
  yellow = "#ffdc58",
  pink = "#ff577b",
  white = "#f6faff",
  sub = "#abc1dc",
  lilac = "#c59eff";
function box(x, y, w, h, col) {
  c.fillStyle = col;
  c.fillRect(round(x), round(y), round(w), round(h));
}
function disk(x, y, r, col) {
  c.beginPath();
  c.arc(x, y, r, 0, T);
  c.fillStyle = col;
  c.fill();
}
function line(x, y, X, Y, col, w = 2) {
  c.strokeStyle = col;
  c.lineWidth = w;
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(X, Y);
  c.stroke();
}
function ring(x, y, r, col, w = 2, f = 1) {
  c.strokeStyle = col;
  c.lineWidth = w;
  c.beginPath();
  c.arc(x, y, r, -PI / 2, T * f - PI / 2);
  c.stroke();
}
function text(s, x, y, n, col = white, align = "center", weight = 800, mono = false) {
  c.fillStyle = col;
  c.font =
    weight +
    " " +
    n +
    "px " +
    (mono ? "Consolas, monospace" : '"Microsoft YaHei", "PingFang SC",sans-serif');
  c.textAlign = align;
  c.textBaseline = "middle";
  c.fillText(s, round(x), round(y));
}
function panel(x, y, w, h, col, border = null, r = 7) {
  if (border) panel(x - 2, y - 2, w + 4, h + 4, border, null, r + 1);
  box(x + r, y, w - 2 * r, h, col);
  box(x, y + r, r, h - 2 * r, col);
  box(x + w - r, y + r, r, h - 2 * r, col);
}
function image(w, h, draw) {
  let a = document.createElement("canvas"),
    old = c;
  a.width = w;
  a.height = h;
  c = a.getContext("2d");
  c.imageSmoothingEnabled = false;
  draw();
  c = old;
  return a;
}
function stamp(a, x, y, w = a.width, h = a.height) {
  c.drawImage(a, round(x), round(y), round(w), round(h));
}
function seed(n) {
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296;
}
function glow(x, y, r, col) {
  let g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, col);
  g.addColorStop(1, col.slice(0, 7) + "00");
  box(x - r, y - r, r * 2, r * 2, g);
}
function pxCircle(x, y, r, col) {
  for (let i = -r; i <= r; i++) {
    let a = round(sqrt(r * r - i * i));
    box(x - a, y + i, 2 * a + 1, 1, col);
  }
}
function star(x, y, col, s = 1) {
  box(x - s * 2, y, 5 * s, s, col);
  box(x, y - s * 2, s, 5 * s, col);
}
