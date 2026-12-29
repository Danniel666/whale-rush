// node --test tools/spacing.test.cjs
// node tools/spacing.test.cjs --bench
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const source = fs.readFileSync(require.resolve("../src/spacing.js"), "utf8");
const separateFoes = new Function(source + "\nreturn separateFoes;")();

// 原来的全量两两检测，用来验证每一帧的坐标完全相同。
function reference(foes) {
  for (let i = 0; i < foes.length; i++)
    for (let j = i + 1; j < foes.length; j++) {
      const a = foes[i],
        b = foes[j];
      const x = a.x - b.x,
        y = a.y - b.y,
        r = (a.r + b.r) * 0.82;
      if (Math.abs(x) > r || Math.abs(y) > r) continue;
      const d = Math.hypot(x, y) || 1;
      if (d < r) {
        const f = ((r - d) * 0.45) / d;
        if (a.k !== 4) {
          a.x += x * f;
          a.y += y * f;
        }
        if (b.k !== 4) {
          b.x -= x * f;
          b.y -= y * f;
        }
      }
    }
}
function swarm(n, radius, hasBoss = true) {
  let s = 42;
  const rnd = () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;
  const radii = [17, 13, 24, 17, 56, 17, 25, 13, 24];
  return Array.from({ length: n }, (_, i) => {
    const angle = rnd() * 2 * Math.PI,
      range = radius * rnd();
    const k = i === Math.floor(n / 2) && hasBoss ? 4 : [0, 1, 2, 3, 5, 6, 7, 8][i % 8];
    return { x: Math.sin(angle) * range, y: Math.cos(angle) * range, r: radii[k], k };
  });
}
test("小怪推挤与逐对检测逐帧一致，首领位置固定", () => {
  for (const n of [0, 1, 32, 95, 96, 97, 127, 128, 150, 210, 256, 257])
    for (const radius of [32, 200, 740, 6500]) {
      const actual = swarm(n, radius),
        expected = structuredClone(actual);
      const boss = structuredClone(actual.find((m) => m.k === 4));
      for (let i = 0; i < 6; i++) {
        separateFoes(actual);
        reference(expected);
        assert.deepEqual(actual, expected);
        assert.deepEqual(
          actual.find((m) => m.k === 4),
          boss,
        );
      }
    }
});
test("无首领时坐标跨格、负坐标、重叠和数组删减均不漏检", () => {
  const actual = swarm(210, 80, false);
  for (let i = 0; i < 70; i++) {
    actual[i].x = 42 * ((i % 5) - 3);
    actual[i].y = 42 * ((i % 7) - 5);
  }
  const expected = structuredClone(actual);
  for (let i = 0; i < 50; i++) {
    for (const foes of [actual, expected]) {
      foes.splice(i, 3);
      for (let j = 0; j < foes.length; j++) {
        foes[j].x += Math.sin(j + i) * 7;
        foes[j].y -= Math.cos(j - i) * 3;
      }
    }
    separateFoes(actual);
    reference(expected);
    assert.deepEqual(actual, expected);
  }
});
if (process.argv.includes("--bench")) {
  for (const n of [96, 150, 210]) {
    for (const radius of [200, 740]) {
      const foes = swarm(n, radius);
      function measure(fn) {
        const sample = structuredClone(foes);
        let total = 0;
        for (let k = 0; k < 500; k++) {
          for (let j = 0; j < n; j++) {
            sample[j].x = foes[j].x;
            sample[j].y = foes[j].y;
          }
          const start = performance.now();
          fn(sample);
          if (k >= 100) total += performance.now() - start;
        }
        return (total * 1000) / 400;
      }
      const old = measure(reference),
        now = measure(separateFoes);
      console.log(
        n,
        radius,
        old.toFixed(1),
        "→",
        now.toFixed(1),
        "μs",
        (old / now).toFixed(2),
        "x",
      );
    }
  }
}
