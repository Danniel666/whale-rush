"use strict";
// 4 保留给首领，其余按图集编号。每行是生命、半径、移速、碰撞伤害。
const fauna = [
  [12, 17, 51, 12], // 水母
  [8, 13, 109, 10], // 蝠鲼
  [44, 24, 37, 20], // 甲蟹
  [20, 17, 51, 12], // 灯笼鱼
  [7800, 56, 59, 26],
  [12, 17, 51, 12], // 礁鲨
  [12, 17, 51, 12], // 河豚
  [8, 13, 109, 10], // 乌贼
  [44, 24, 37, 20], // 海胆
];
let nextKing = floor(random() * kings.length);
try {
  const old = readStore("whaleRush.lastBoss");
  if (Number.isInteger(old) && kings[old]) nextKing = (old + 1) % kings.length;
} catch {}
function species(t, u) {
  // 新物种替换部分原来的生成位置，保持普通档的刷怪节奏。
  if (t > 62 && u < 0.12) return 3;
  if (t > 34 && u < 0.28) return t > 75 && u > 0.227 ? 8 : 2;
  if (t > 15 && u < 0.49) return t > 42 && u > 0.36 ? 7 : 1;
  if (t > 24 && u > 0.925) return 5;
  if (t > 53 && u > 0.857) return 6;
  return 0;
}
function enemy(a, r, k) {
  const [base, radius, v] = fauna[k],
    big = k === 4;
  const hp =
    base *
    (selected === 0 ? 0.86 : 1) *
    hpRate(tier(), big) *
    (big ? 1 + max(0, nextBoss - 180) / 55 : 1 + time / 84 + max(0, time - 180) / 20);
  const m = {
    x: p.x + cos(a) * r,
    y: p.y + sin(a) * r,
    k,
    r: radius,
    hp,
    max: hp,
    v: v * (0.88 + random() * 0.24) * (1 + min(0.83, time / 340)) * pace(tier()),
    flash: 0,
    id: uid++,
    cd: 1 + random() * 1.2,
    attack: 0,
    lock: null,
    rush: 0,
  };
  if (big) {
    m.kind = nextKing;
    nextKing = (nextKing + 1) % kings.length;
    try {
      localStorage.setItem("whaleRush.lastBoss", String(m.kind));
    } catch {}
  }
  foes.push(m);
  return m;
}
function launch(m, a, v, t = 5) {
  v *= 1 + min(0.3, tier() * 0.03);
  red.push({ x: m.x, y: m.y, vx: cos(a) * v, vy: sin(a) * v, t });
}
function pattern(m, a) {
  let rage = m.hp < m.max * 0.5,
    angles = [];
  if (m.k === 3) {
    let n = tier() >= 3 ? 3 : 1;
    for (let i = 0; i < n; i++) angles.push(a + (i - (n - 1) / 2) * 0.36);
  } else if (m.k === 8) {
    for (let i = 0; i < 6; i++) angles.push(a + (i * T) / 6);
  } else if (m.kind === 0) {
    let n = rage ? 15 : 11;
    for (let i = 0; i < n; i++) angles.push(a + (i * T) / n);
  } else if (m.kind === 1) {
    for (let side of [-1, 1])
      for (let j = 0; j < (rage ? 6 : 4); j++)
        angles.push(a + side * (0.13 + 0.16 * j) + 0.11 * sin(m.attack * 1.6));
  } else if (m.kind === 3) {
    for (let i = 0; i < (rage ? 5 : 4); i++)
      angles.push(m.attack * 0.32 + (T * i) / (rage ? 5 : 4));
  }
  return angles;
}
function swim(m, dt) {
  m.flash -= dt;
  m.cd -= dt;
  let dx = p.x - m.x,
    dy = p.y - m.y,
    l = hypot(dx, dy) || 1,
    a = atan2(dy, dx);
  let big = m.k === 4,
    shark = m.k === 5 || m.kind === 2,
    rage = m.hp < m.max * 0.5;
  if (l > 1070 && !big) {
    m.x = p.x - 720 * cos(a);
    m.y = p.y - 720 * sin(a);
    m.lock = null;
    m.rush = 0;
    return;
  }
  let v = big ? (l > 240 ? 148 : 88) * pace(tier()) : m.v;
  if (m.k === 1) a += 0.42 * sin(time * 5 + m.id);
  if (m.k === 7) {
    a += 0.76 * cos(time * 3 + m.id);
    v *= 1 + 0.44 * sin(time * 5 + m.id);
  }
  if (m.k === 3 && l < 284) v = 0;
  if (m.k === 6) {
    m.r = l < 118 ? 25 : 19;
    if (l < 118) v *= 1.14;
  }
  if (m.kind === 1 && l < 320) a += 0.88 * sin(time * 1.8);
  if (m.kind === 3 && l < 245) v *= 0.38;
  if (shark) {
    if (m.rush > 0) {
      m.rush -= dt;
      v = big ? 610 : 349;
      a = m.heading;
    } else if (m.cd < 0.65 && l < (big ? 575 : 365)) {
      if (m.lock === null) {
        m.lock = a;
        m.cd = 0.61;
      }
      v = 0;
      if (m.cd <= 0) {
        m.heading = m.lock;
        m.lock = null;
        m.rush = big ? 0.71 : 0.54;
        m.cd = big ? 2.9 : 3.2;
        if (big) {
          for (let i = 0; i < (rage ? 12 : 8); i++) launch(m, (i * T) / (rage ? 12 : 8), 158);
        }
      }
    } else m.lock = null;
  } else if ((big || m.k === 3 || m.k === 8) && m.cd <= 0 && l < (m.k === 8 ? 280 : 650)) {
    const speed = m.kind === 1 ? 218 : big ? 175 : m.k === 8 ? 128 : 149;
    for (const b of pattern(m, a)) launch(m, b, speed, m.k === 8 ? 1.94 : 5);
    m.attack++;
    m.cd = m.kind === 3 ? 0.61 : m.kind === 1 ? 1.72 : big ? 1.52 : m.k === 8 ? 5.1 : 3.2;
  }
  if (m.chill > time && m.rush <= 0) v *= 0.48;
  m.x += cos(a) * v * dt;
  m.y += sin(a) * v * dt;
  if (hypot(m.x - p.x, m.y - p.y) < m.r + 14) hurt(fauna[m.k][3]);
}
function drawFoe(m) {
  let { x, y, k, r } = m,
    big = k === 4;
  if (big) pointer(m, kings[m.kind].color);
  if (abs(x - p.x) > 750 || abs(y - p.y) > 470) return;
  const f = floor(time * 3 + m.id) % 2;
  y += sin(time * 6 + m.id) * 3;
  if (m.lock !== null) {
    const len = big ? 430 : 189;
    c.save();
    c.translate(x, y);
    c.rotate(m.lock);
    box(0, -r, len, 2 * r, "#ff5a742f");
    box(0, -r, len, 2, "#ff8ca4");
    box(0, r, len, 2, "#ff8ca4");
    box(0, -2, len * min(1, 1 - m.cd / 0.61), 4, pink);
    c.restore();
  } else if (m.cd < 0.48 && (k === 3 || k === 8 || (big && m.kind !== 2))) {
    ring(x, y, r + 6, pink);
    for (let a of pattern(m, atan2(p.y - m.y, p.x - m.x))) {
      line(
        x + cos(a) * (r + 6),
        y + sin(a) * (r + 6),
        x + cos(a) * (r + 32),
        y + sin(a) * (r + 32),
        "#ffa0ab",
        3,
      );
    }
  }
  if (big) {
    glow(x, y, r * 1.85, kings[m.kind].color + "66");
    ring(x, y, r + 8, kings[m.kind].color + "99", 2);
  }
  if (m.chill > time) {
    ring(x, y, r + 4, "#74eaffaa", 2);
    star(x - r, y - r + 3, "#dcfaff", 2);
  }
  c.globalAlpha = m.flash > 0 ? 0.55 : 1;
  const w = r * (big ? 3.1 : 2.94);
  stamp(big ? monarchs[m.kind][f] : animated[k][f], x - w / 2, y - w * 0.42, w, w * 0.84);
  c.globalAlpha = 1;
}
