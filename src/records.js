"use strict";
// 战绩按难度隔离。旧版只有普通难度，迁移时按字段保留最高值。
const difficulties = [
  { name: "简单", step: 10, color: "#62f5d7" },
  { name: "普通", step: 5, color: "#ffdd72" },
  { name: "困难", step: 3, color: "#ff889c" },
];
const bests = difficulties.map(() => ({ kill: 0, time: 0, wins: 0, level: 0 }));
const scoreKey = "whaleRush.scores.v2";
let selected = 1,
  localOK = false,
  db = null,
  dbOK = false,
  lastWritten = "",
  notice = "",
  noticeUntil = 0;
const current = () => difficulties[selected];
function combine(target, source) {
  if (!source) return;
  for (let k of Object.keys(target)) {
    const n = source[k];
    if (Number.isSafeInteger(n) && n >= 0 && n <= 999999999) target[k] = max(target[k], n);
  }
}
function mergeScores(data) {
  if (!data || !Array.isArray(data.scores)) return;
  bests.forEach((r, i) => combine(r, data.scores[i]));
}
function readStore(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}
function loadLocal() {
  combine(bests[1], readStore("nightPelican1"));
  mergeScores(readStore(scoreKey));
}
loadLocal();
const previous = readStore("whaleRush.mode");
if ([0, 1, 2].includes(previous)) selected = previous;
record = bests[selected];
function selectMode(i) {
  if (mode !== "menu") return;
  selected = i;
  record = bests[i];
  try {
    localStorage.setItem("whaleRush.mode", String(i));
  } catch {}
  tone(392 + 110 * i, 0.12, "triangle", 0.08);
}
function packed() {
  return JSON.stringify({ version: 2, scores: bests });
}
let nextMirror = 0;
function flushScores(force = false) {
  if (!force && packed() === lastWritten) return;
  loadLocal();
  const serialized = packed();
  try {
    localStorage.setItem(scoreKey, serialized);
    localOK = true;
  } catch {
    localOK = false;
  }
  if (db && (force || !localOK || performance.now() >= nextMirror))
    try {
      nextMirror = performance.now() + 1000;
      const tx = db.transaction("scores", "readwrite");
      tx.objectStore("scores").put(JSON.parse(serialized), "best");
      tx.oncomplete = () => {
        dbOK = true;
      };
      tx.onabort = () => {
        dbOK = false;
        lastWritten = "";
      };
    } catch {
      dbOK = false;
    }
  lastWritten = localOK || db ? serialized : "";
}
flushScores(true);
try {
  const open = indexedDB.open("whaleRush", 1);
  open.onupgradeneeded = () => open.result.createObjectStore("scores");
  open.onsuccess = () => {
    const handle = open.result;
    handle.onversionchange = () => {
      handle.close();
      db = null;
      dbOK = false;
    };
    const lookup = handle.transaction("scores").objectStore("scores").get("best");
    lookup.onsuccess = () => {
      mergeScores(lookup.result);
      db = handle;
      flushScores(true);
    };
  };
} catch {}
window.addEventListener("storage", (e) => {
  if (e.key === scoreKey || e.key === "nightPelican1") loadLocal();
});
function save(force = false) {
  if (mode === "menu" || mode === "scores" || !p) return;
  combine(record, { kill: kills, time: floor(time), level });
  flushScores(force === true);
}
window.addEventListener("pagehide", () => save(true));
window.addEventListener("blur", () => save(true));
document.addEventListener("visibilitychange", () => {
  if (document.hidden) save(true);
});
function report(s) {
  notice = s;
  noticeUntil = clock + 4;
}
function exportScores() {
  const link = document.createElement("a");
  link.download = "WhaleRush-scores.json";
  link.href = URL.createObjectURL(new Blob([packed()], { type: "application/json" }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 20000);
}
function importScores() {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json,application/json";
  input.onchange = async () => {
    const f = input.files[0];
    if (!f) return;
    try {
      if (f.size > 24000) throw Error();
      const data = JSON.parse(await f.text());
      if (
        data.version !== 2 ||
        !Array.isArray(data.scores) ||
        data.scores.length !== 3 ||
        !data.scores.every(
          (row) =>
            row &&
            Object.keys(bests[0]).every(
              (k) => Number.isSafeInteger(row[k]) && row[k] >= 0 && row[k] <= 999999999,
            ),
        )
      )
        throw Error();
      mergeScores(data);
      flushScores(true);
      report("已导入，保留每项最高成绩");
    } catch {
      report("无法读取，请使用游戏导出的战绩文件");
    }
  };
  input.click();
}
function scoreBoard() {
  stamp(sky, 0, 0, 1280, 720);
  panel(190, 63, 900, 598, "#071832", "#5687a0", 14);
  text("潮汐战绩", 640, 126, 42);
  const cols = [325, 478, 628, 777, 947];
  ["难度", "最高击杀", "最高等级", "通关次数", "最长生存"].forEach((s, i) =>
    text(s, cols[i], 208, 22, sub),
  );
  bests.forEach((r, i) => {
    let y = 270 + i * 69;
    panel(233, y - 29, 814, 58, i === selected ? "#193952" : "#102747");
    [difficulties[i].name, r.kill, r.level || "—", r.wins, timer(r.time)].forEach((s, j) =>
      text(s, cols[j], y, 26, j ? white : difficulties[i].color),
    );
  });
  text(
    clock < noticeUntil
      ? notice
      : localOK || dbOK
        ? "战绩保存在本浏览器，换设备前请导出备份"
        : "存储不可用，请在关闭页面前导出战绩",
    640,
    480,
    22,
    localOK || dbOK ? sub : pink,
  );
  btn(248, 540, 234, 68, "导出战绩", exportScores, false);
  btn(522, 540, 234, 68, "导入战绩", importScores, false);
  btn(796, 540, 234, 68, "返回", () => (mode = "menu"));
}
