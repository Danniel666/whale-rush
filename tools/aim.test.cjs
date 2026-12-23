// node --test tools/aim.test.cjs
const test = require("node:test");
const assert = require("node:assert/strict");
const vm = require("node:vm");
const fs = require("node:fs");
const src = fs.readFileSync(require.resolve("../src/aim.js"), "utf8");
const { tidePose, createTideAim } = vm.runInNewContext(src + "\n;({tidePose,createTideAim})");
const arc = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
const tau = Math.PI * 2;

test("32 个持枪支点不同，两侧过中线时枪口和肩线连续", () => {
  const poses = new Set();
  for (let i = 0; i < 32; i++) {
    const q = tidePose((i * tau) / 32);
    poses.add([q.side * q.x, q.y].join(","));
  }
  assert.equal(poses.size, 32);
  function anchors(a) {
    const { x, y, side, left, right, height } = tidePose(a);
    return [x * side, y, side > 0 ? left : -right, side > 0 ? right : -left, height];
  }
  let last = anchors(0);
  for (let i = 1; i <= 7200; i++) {
    const q = anchors((i * tau) / 7200);
    for (let j = 0; j < q.length; j++) assert.ok(Math.abs(q[j] - last[j]) < 0.06);
    last = q;
  }
});

test("连续绕圈跨过 ±π，开火时对准目标，低帧率也沿最短弧转身", () => {
  for (const fps of [30, 60, 90, 120]) {
    const aim = createTideAim(),
      m = {};
    let last = 0;
    for (let i = 0; i < fps * 6; i++) {
      const goal = arc((i * tau) / (3 * fps), 0);
      const shot = i % 8 === 0;
      aim.advance(1 / fps, goal, m, shot, (8 - (i % 8)) / fps);
      if (shot) assert.ok(Math.abs(arc(aim.gun, goal)) < 1e-8);
      assert.ok(Math.abs(arc(aim.gun, last)) < 4 / fps);
      assert.ok(Math.abs(arc(aim.body, aim.gun)) < 0.14);
      last = aim.gun;
    }
  }
});
test("扇区边缘抖动不反复换图，换目标不继承预测速度，重开清空姿态", () => {
  const a = createTideAim(),
    m = {};
  a.advance(1 / 60, 0.38, m, true, 0.2);
  for (let i = 0; i < 120; i++) {
    a.advance(1 / 60, Math.PI / 8 + 0.015 * Math.sin(i), m, false, 0.18);
    assert.equal(a.frame, 0);
  }
  a.advance(1 / 60, -2.7, {}, false, 0.25);
  assert.ok(a.gun < 0.38);
  for (let i = 0; i < 22; i++) a.advance(1 / 60, -2.7, null, false, 0);
  assert.ok(Math.abs(arc(a.body, -2.7)) < 0.02);
  a.reset();
  assert.equal(a.gun, 0);
  assert.equal(a.frame, 0);
  assert.equal(a.mix, 1);
});
test("头部可以在同一身体朝向内转动，快速换向和跨越 ±π 时不跳帧", () => {
  for (const fps of [30, 60, 90, 120]) {
    const a = createTideAim(),
      target = {};
    a.advance(1 / fps, 0, target, true, 0.2);
    let previous = a.head;
    for (let i = 0; i < fps * 3; i++) {
      const goal = i < fps ? 0.3 : i < fps * 2 ? Math.PI - 0.04 : -Math.PI + 0.04;
      a.advance(1 / fps, goal, target, i % 6 === 0, 0.18);
      assert.ok(Math.abs(arc(a.head, previous)) <= 17 / fps + 1e-8);
      if (i === fps - 1) {
        assert.equal(a.frame, 0);
        assert.ok(Math.abs(a.head - 0.3) < 0.001);
      }
      if (i >= fps * 2) assert.ok(Math.abs(arc(a.head, Math.PI)) < 0.06);
      previous = a.head;
    }
    a.reset();
    assert.equal(a.head, 0);
  }
});
test("首个目标出现在身后、掉头和连续换边时头肩夹角不超过 5 度", () => {
  for (const fps of [30, 60, 90, 120]) {
    const a = createTideAim();
    const maxNeck = Math.PI / 36;
    for (let i = 0; i < fps * 4; i++) {
      const goal =
        i < fps
          ? Math.PI
          : i < fps * 2
            ? 0
            : i < fps * 3
              ? (i * 5) / fps
              : i % 2
                ? Math.PI - 0.01
                : -0.01;
      const before = a.body;
      a.advance(1 / fps, goal, {}, true, 0.18);
      assert.ok(Math.abs(arc(a.gun, goal)) < 1e-8);
      assert.ok(Math.abs(arc(a.body, a.head)) <= maxNeck + 1e-8);
      assert.ok(Math.abs(arc(a.body, before)) <= 17 / fps + 1e-8);
      assert.ok(Math.abs(arc(a.body, (a.frame * Math.PI) / 4)) <= (Math.PI / 4) * 0.55 + 1e-8);
      if (i === fps - 1 || i === fps * 2 - 1) assert.ok(Math.abs(arc(a.body, goal)) < 0.001);
    }
  }
});
