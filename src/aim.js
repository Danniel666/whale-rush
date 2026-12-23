"use strict";
// 右半圈从正上到正下，每隔 11.25° 定一个姿势。左半圈镜像，共 32 个。
// 各列为持枪支点 x、y，两肩横坐标和肩高，单位与武器模型一致。
const tidePose = (() => {
  const keys = [
    [0, -18.4, -7.8, 7.8, 4.4],
    [9.7, -16.4, -3.8, 8.4, 4.5],
    [15.4, -9.2, 0, 9.0, 5.0],
    [17, -1.6, 1.5, 9.7, 5.5],
    [15.7, 3.2, 2, 10, 6.2],
    [13.3, 5.8, 1.5, 9.6, 6.7],
    [10.2, 7.4, 0.5, 8.7, 7.2],
    [7.4, 8.4, -0.4, 7.5, 7.4],
    [5.4, 9.1, -1.4, 6.7, 7.5],
    [5.1, 9.4, -2.2, 7.1, 7.6],
    [4.7, 9.6, -3.2, 7.8, 7.7],
    [4.3, 9.8, -4.1, 8.4, 7.7],
    [3.8, 10, -5, 8.8, 7.6],
    [3, 10.2, -6, 9, 7.6],
    [2.1, 10.3, -6.9, 9.1, 7.5],
    [1.1, 10.38, -7.9, 9, 7.5],
    [0, 10.4, -8.8, 8.8, 7.5],
  ];
  // 跨过正上、正下时延拓镜像数据，保持枪口的速度连续。
  function key(i) {
    if (i >= 0 && i <= 16) return keys[i];
    const [x, y, l, r, h] = keys[i < 0 ? 1 : 15];
    return [-x, y, -r, -l, h];
  }
  return function sample(angle) {
    const side = Math.cos(angle) < 0 ? -1 : 1;
    const u = 8 + (Math.atan2(Math.sin(angle), Math.abs(Math.cos(angle))) * 16) / Math.PI;
    const i = Math.min(15, Math.floor(u)),
      t = u - i;
    const a = key(i - 1),
      b = key(i),
      c = key(i + 1),
      d = key(i + 2);
    function mix(j) {
      const v = c[j] - b[j],
        s = (c[j] - a[j]) * 0.5,
        e = (d[j] - b[j]) * 0.5;
      return b[j] + t * (s + t * (3 * v - 2 * s - e + t * (s + e - 2 * v)));
    }
    return { side, x: mix(0), y: mix(1), left: mix(2), right: mix(3), height: mix(4) };
  };
})();

function createTideAim() {
  const step = Math.PI / 4;
  const delta = (to, from) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
  const limit = (x, cap) => Math.max(-cap, Math.min(cap, x));
  const normalize = (a) => delta(a, 0);
  const sector = (a) => (Math.round(a / step) + 8) % 8;
  const views = [0, 1, 2, 1, 0, 3, 4, 3];
  const state = { reset, advance };
  let ready, previous, velocity, frame, headSpeed;
  function reset() {
    ready = false;
    headSpeed = 0;
    previous = null;
    velocity = 0;
    frame = 0;
    state.gun = state.body = state.head = state.bank = 0;
    state.frame = state.from = 0;
    state.mix = 1;
  }
  function advance(dt, goal, focus, shooting, cooldown) {
    if (goal === null) goal = state.gun;
    // 只预测同一目标的短时角速度，换目标时沿最短弧转动。
    const moving = focus != null && previous?.focus === focus && dt > 0;
    const speed = moving ? limit(delta(goal, previous.angle) / dt, 10) : 0;
    velocity = moving ? velocity + (speed - velocity) * (1 - Math.exp(-dt * 42)) : 0;
    previous = { focus, angle: goal };
    const error = delta(goal, state.gun);
    const rate = focus ? 26 : 18;
    const decay = Math.exp(-rate * dt);
    const lead = dt > 0 && decay < 1 ? (velocity * dt * decay) / (1 - decay) : 0;
    const catchup = focus ? Math.max(0, 1 - cooldown / 0.065) : 0;
    const turn = error * (1 - decay + decay * catchup) + lead * (1 - decay) * (1 - catchup);
    const cap = dt * (focus ? Math.max(26, Math.abs(error) / Math.max(0.035, cooldown)) : 19);
    const snap = shooting && !ready;
    state.gun = shooting ? normalize(goal) : normalize(state.gun + limit(turn, cap));
    if (shooting) ready = true;
    const gap = delta(state.gun, state.body);
    state.body = snap
      ? state.gun
      : normalize(state.body + limit(gap * (1 - Math.exp(-dt * 28)), dt * 24));
    // 眼睛跟随实际瞄准方向，大角度换目标时保持转头速度连续。
    const gaze = delta(state.gun, state.head);
    // 解析阻尼，快速调头时限制角速度。越过 ±π 不会反向绕圈。
    const damping = 36,
      decayHead = Math.exp(-damping * dt);
    const spring = headSpeed - damping * gaze;
    const move = gaze + (-gaze + spring * dt) * decayHead;
    headSpeed = limit((headSpeed - spring * damping * dt) * decayHead, 17);
    state.head = normalize(state.head + limit(move, dt * 17));
    state.bank += ((snap ? 0 : limit(gap * 0.115, 0.069)) - state.bank) * (1 - Math.exp(-dt * 22));
    state.mix = Math.min(1, state.mix + dt / 0.058);
    // 身体仅在跨过边界后换原画，避免目标在边界附近移动时反复闪动。
    const next = sector(state.body);
    if (snap || (next !== frame && Math.abs(delta(state.body, frame * step)) > step * 0.55)) {
      state.from = snap ? next : frame;
      state.frame = frame = next;
      state.mix = snap || dt === 0 ? 1 : 0;
    }
  }
  function orientation(frame, body) {
    const side = frame >= 3 && frame <= 5 ? -1 : 1;
    const yaw = limit(delta(body, frame * step), 0.51) * side;
    return { view: views[frame], side, yaw };
  }
  state.orientation = orientation;
  reset();
  return state;
}
