"use strict";
// 仍按出生顺序解算推挤，首领可以推开小怪，自己不被推走。
function repelFoes(a, b) {
  const x = a.x - b.x,
    y = a.y - b.y,
    r = (a.r + b.r) * 0.82;
  if (Math.abs(x) > r || Math.abs(y) > r) return false;
  const d = Math.hypot(x, y) || 1;
  if (d >= r) return false;
  const f = ((r - d) * 0.45) / d;
  if (a.k !== 4) {
    a.x += x * f;
    a.y += y * f;
  }
  if (b.k !== 4) {
    b.x -= x * f;
    b.y -= y * f;
  }
  return true;
}

// 每轴 64 个格子，每格 8 个 32 位掩码，最多表示 256 个敌人。
// 坐标取模只会多检查远处的敌人。小规模战斗直接遍历更便宜。
const foeCols = new Uint32Array(64 * 8),
  foeRows = new Uint32Array(64 * 8);
function foeBin(pos, size) {
  return (Math.floor(pos / size) & 63) << 3;
}
function markFoe(m, j, size) {
  const word = j >>> 5,
    bit = 0x80000000 >>> (j & 31);
  const x = foeBin(m.x, size) + word,
    y = foeBin(m.y, size) + word;
  foeCols[(x - 8) & 511] |= bit;
  foeCols[x] |= bit;
  foeCols[(x + 8) & 511] |= bit;
  foeRows[(y - 8) & 511] |= bit;
  foeRows[y] |= bit;
  foeRows[(y + 8) & 511] |= bit;
}
function separateFoes(foes) {
  const n = foes.length;
  if (n < 96 || n > 256) {
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) repelFoes(foes[i], foes[j]);
    return;
  }
  // 格宽大于本帧任意一对的推挤距离，登记本格和相邻两格即可。
  let biggest = 0,
    second = 0;
  for (const m of foes) {
    if (m.r > biggest) {
      second = biggest;
      biggest = m.r;
    } else if (m.r > second) second = m.r;
  }
  const size = Math.floor((biggest + second) * 0.82) + 1;
  foeCols.fill(0);
  foeRows.fill(0);
  for (let i = 1; i < n; i++) markFoe(foes[i], i, size);
  for (let i = 0; i < n - 1; i++) {
    const a = foes[i];
    let x = foeBin(a.x, size),
      y = foeBin(a.y, size);
    for (let j = i + 1; j < n; ) {
      const word = j >>> 5;
      // 每组 32 个敌人从高位到低位存放。跳过已处理的编号，按原顺序检查。
      const nearby = foeCols[x + word] & foeRows[y + word] & (-1 >>> (j & 31));
      if (!nearby) {
        j = (word + 1) << 5;
        continue;
      }
      j = (word << 5) + Math.clz32(nearby);
      if (repelFoes(a, foes[j])) {
        // 推挤可能跨格。立即更新位置，旧标记会在下一帧清空。
        markFoe(foes[j], j, size);
        x = foeBin(a.x, size);
        y = foeBin(a.y, size);
      }
      j++;
    }
  }
}
