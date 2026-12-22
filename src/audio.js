"use strict";
// 循环音乐与实时合成的射击、受击等音效
const bg = new Audio("assets/tide.mp3");
bg.loop = true;
bg.volume = 0.66;
bg.preload = "auto";
let bus,
  previewEnd = 0,
  waiting = false,
  blocked = false,
  retryAt = 0;
function previewing() {
  return mode === "menu" && performance.now() < previewEnd;
}
function wantMusic() {
  return !muted && !document.hidden && (mode === "play" || mode === "choose" || previewing());
}
function syncAudio(gesture = false) {
  if (!wantMusic()) {
    if (!bg.paused) bg.pause();
    return;
  }
  if (!bg.paused || waiting || (!gesture && performance.now() < retryAt)) return;
  waiting = true;
  retryAt = performance.now() + 1600;
  try {
    Promise.resolve(bg.play())
      .then(() => {
        blocked = false;
      })
      .catch(() => {
        blocked = true;
      })
      .finally(() => {
        waiting = false;
      });
  } catch {
    waiting = false;
    blocked = true;
  }
}
function sound() {
  try {
    if (!ac || ac.state === "closed") {
      ac = new (window.AudioContext || window.webkitAudioContext)();
      let comp = ac.createDynamicsCompressor();
      comp.threshold.value = -12;
      comp.knee.value = 9;
      comp.ratio.value = 5;
      comp.attack.value = 0.004;
      comp.release.value = 0.14;
      bus = ac.createGain();
      bus.gain.value = muted ? 0 : 1;
      bus.connect(comp);
      comp.connect(ac.destination);
    }
    if (ac.state !== "running") ac.resume().catch(() => {});
  } catch {}
}
function tone(freq, len = 0.08, type = "sine", gain = 0.04, to = freq, delay = 0) {
  if (!ac || ac.state === "closed" || !bus || muted || document.hidden) return;
  const t = ac.currentTime + delay,
    d = Math.max(0.095, len),
    peak = Math.min(0.36, gain * 3.6);
  const o = ac.createOscillator(),
    g = ac.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + 0.006);
  g.gain.linearRampToValueAtTime(peak * 0.63, t + d * 0.45);
  g.gain.linearRampToValueAtTime(0, t + d);
  o.connect(g);
  g.connect(bus);
  o.start(t);
  o.stop(t + d + 0.01);
}
function chime() {
  [523, 659, 784].forEach((f, i) => tone(f, 0.25, "sine", 0.072, f, i * 0.14));
}
function toggleSound() {
  muted = !muted;
  bg.muted = muted;
  if (bus) bus.gain.value = muted ? 0 : 1;
  if (!muted) {
    sound();
    chime();
    if (mode === "menu") previewEnd = performance.now() + 4200;
  }
  syncAudio(true);
}
function testSound() {
  muted = false;
  bg.muted = false;
  sound();
  if (bus) bus.gain.value = 1;
  previewEnd = performance.now() + 5000;
  bg.currentTime = 0;
  chime();
  syncAudio(true);
}
function unlock() {
  if (!muted) {
    sound();
    syncAudio(true);
  }
}
for (let name of ["click", "pointerup", "touchend"])
  cv.addEventListener(name, unlock, { passive: true });
document.addEventListener("visibilitychange", () => {
  if (document.hidden) previewEnd = 0;
  syncAudio();
});
function testButton() {
  let active = previewing(),
    hot = button(440, 408, 200, 76, testSound);
  panel(440, 413, 200, 76, ink);
  panel(440, 408, 200, 76, hot ? "#23425b" : "#101e3d", mint);
  text(
    active ? (blocked && ac?.state !== "running" ? "重试声音" : "正在试听") : "试听声音",
    540,
    446,
    26,
    mint,
  );
  if (active) box(449, 478, (182 * (previewEnd - performance.now())) / 5000, 4, mint);
}
