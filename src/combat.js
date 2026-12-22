"use strict";
// 技能、刷怪和战斗。时间单位为秒，距离单位为画布像素。
const skills = [
  ["双管齐射", "齐射子弹 +1", "扇形弹道，近距离可集中命中", 5, yellow, "II"],
  ["增压弹头", "伤害 +35%", "提升所有武器的基础伤害", 12, pink, "✦"],
  ["极速装填", "射速 +24%", "潮汐炮开火更快", 10, yellow, "»"],
  ["穿甲弹", "穿透 +1", "每发子弹可多击中一个目标", 6, mint, "➤"],
  ["月轮飞刃", "环绕飞刃 +1", "自动切割靠近你的敌人", 7, mint, "✧"],
  ["连锁闪电", "电弧跳跃 +2", "每 1.5 秒电击附近的敌人", 8, lilac, "ϟ"],
  ["潮汐脉冲", "震荡波强化", "周期性击退并伤害周围怪物", 8, "#67d2ff", "◎"],
  ["鲸尾加速", "移速 +12%", "同时缩短冲刺冷却 0.2 秒", 5, mint, "↑"],
  ["海港补给", "生命上限 +25", "立即恢复 50 点生命值", 10, pink, "+"],
  ["磁力背包", "吸取半径 +60", "同时提升 10% 经验收益", 5, lilac, "◆"],
  ["鲸脂修复", "每秒恢复 1 点", "生命值不足时自动恢复", 5, pink, "♥"],
];
let p,
  time,
  kills,
  level,
  xp,
  need,
  up,
  foes,
  drops,
  shots,
  red,
  fx,
  spawn,
  fire,
  bolt,
  wave,
  boss,
  nextBoss,
  choice,
  rolls,
  shake,
  alert,
  alertTime,
  music,
  conquered,
  uid,
  dir,
  lastAim,
  bonus;
const d2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
function start() {
  previewEnd = 0;
  bg.currentTime = 0;
  p = {
    x: 0,
    y: 0,
    ouch: 0,
    loss: 0,
    hp: 100,
    max: 100,
    ifr: 0,
    cd: 0,
    dash: 0,
    face: 1,
    moving: false,
  };
  time =
    kills =
    xp =
    spawn =
    fire =
    bolt =
    wave =
    shake =
    alertTime =
    music =
    uid =
    lastAim =
    bonus =
      0;
  level = 1;
  need = 5;
  rolls = 3;
  up = skills.map(() => 0);
  foes = [];
  drops = [];
  shots = [];
  red = [];
  fx = [];
  boss = null;
  nextBoss = 180;
  conquered = false;
  mode = "play";
  keys = {};
  stick = null;
  dir = [1, 0];
  tone(220, 0.3, "triangle", 0.15, 880);
  for (let i = 0; i < 8; i++) enemy((i * T) / 8, 300 + random() * 130, 0);
}
function enemy(a, r, k) {
  let scale = 1 + time / 84 + max(0, time - 180) / 20,
    hp = k === 4 ? 7800 * (1 + (nextBoss - 180) / 55) : [12, 8, 44, 20][k] * scale;
  hp *= hpRate(tier(), k === 4);
  let m = {
    x: p.x + cos(a) * r,
    y: p.y + sin(a) * r,
    k,
    r: [17, 13, 24, 17, 56][k],
    hp,
    max: hp,
    v:
      [51, 109, 37, 51, 59][k] *
      (0.88 + random() * 0.24) *
      (1 + min(0.83, time / 340)) *
      pace(tier()),
    flash: 0,
    id: uid++,
    cd: 1 + random() * 1.2,
  };
  foes.push(m);
  return m;
}
function msg(s) {
  alert = s;
  alertTime = 2.1;
}
function dash() {
  if (mode !== "play" || p.cd > 0) return;
  if (stick) {
    let d = hypot(stick.dx, stick.dy);
    if (d > 0.15) dir = [stick.dx / d, stick.dy / d];
  }
  p.cd = 2.3 - 0.2 * up[7];
  p.dash = 0.17;
  p.ifr = 0.32;
  p.dx = dir[0];
  p.dy = dir[1];
  tone(600, 0.2, "sawtooth", 0.045, 60);
}
function pause() {
  if (mode === "play") {
    mode = "paused";
    keys = {};
    stick = null;
  } else if (mode === "paused") mode = "play";
}
function save() {
  record.kill = max(kills, record.kill);
  record.time = max(floor(time), record.time);
  try {
    localStorage.nightPelican1 = JSON.stringify(record);
  } catch {}
}
function roll() {
  let bag = skills.map((_, i) => i).filter((i) => up[i] < skills[i][3]);
  if (bag.length < 3) {
    for (let j of [1, 8, 10]) if (!bag.includes(j) && bag.length < 3) bag.push(j);
  }
  choice = [];
  while (choice.length < 3 && bag.length)
    choice.push(bag.splice(floor(random() * bag.length), 1)[0]);
  if (level <= 3 && !choice.some((i) => [0, 4, 5, 6].includes(i)))
    choice[0] = [0, 4, 5, 6][floor(random() * 4)];
  mode = "choose";
  stick = null;
  tone(640, 0.32, "triangle", 0.14, 1300);
}
function pick(j) {
  if (mode !== "choose" || choice[j] == null) return;
  let i = choice[j];
  up[i]++;
  if (i === 8) {
    p.max += 25;
    p.hp = min(p.max, p.hp + 50);
  }
  if (i === 5) bolt = 0;
  if (i === 6) wave = 0;
  mode = "play";
  tone(770, 0.12, "triangle", 0.1, 1200);
}
function particle(x, y, col, num = 7) {
  for (let i = 0; i < num; i++) {
    let a = random() * T,
      v = 40 + random() * 190;
    fx.push({ x, y, col, vx: cos(a) * v, vy: sin(a) * v, t: 0.15 + random() * 0.24 });
  }
}
function damage(m, n) {
  if (m.hp <= 0) return;
  m.hp -= n * (1 + 0.35 * up[1]);
  m.flash = 0.075;
  if (m.hp <= 0) {
    kills++;
    particle(m.x, m.y, [pink, lilac, yellow, mint, pink][m.k], m.k == 4 ? 64 : 6);
    let item = random(),
      k = m.k === 4 ? 3 : item < 0.005 ? 2 : item < (tier() < 3 ? 0.022 : 0.019) ? 1 : 0;
    drops.push({ x: m.x, y: m.y, n: m.k === 2 ? 3 : m.k === 3 ? 2 : 1, k });
    if (m.k === 4) {
      boss = null;
      red = [];
      nextBoss = time + 60;
      shake = 14;
      bonus = 1;
      for (let d of drops) d.pull = true;
    }
  }
}
function tier() {
  return floor(level / 5);
}
function hpRate(n, big) {
  return 1 + n * (big ? 0.12 : 0.18);
}
function pace(n) {
  return 1 + min(0.4, n * 0.04);
}
function strengthen() {
  const n = tier();
  for (let m of foes) {
    let h = hpRate(n, m.k === 4) / hpRate(n - 1, m.k === 4);
    m.hp *= h;
    m.max *= h;
    m.v *= pace(n) / pace(n - 1);
  }
  msg(n === 3 ? "涨潮 3  ·  留意扇形弹道预警" : "涨潮 " + n + "  ·  怪物生命、移速和伤害提升");
}
function hitSound() {
  if (!ac || !bus || muted || document.hidden || ac.state !== "running") return;
  const t = ac.currentTime,
    b = ac.createBuffer(1, floor(ac.sampleRate * 0.095), ac.sampleRate),
    data = b.getChannelData(0);
  for (let i = 0; i < data.length; i++)
    data[i] = (random() * 2 - 1) * (1 - i / data.length) ** 3 * 0.32;
  let src = ac.createBufferSource(),
    filter = ac.createBiquadFilter();
  src.buffer = b;
  filter.type = "lowpass";
  filter.frequency.value = 2100;
  src.connect(filter);
  filter.connect(bus);
  src.start(t);
  tone(225, 0.19, "triangle", 0.11, 52);
  for (let h of [1, 2]) {
    let note = ac.createOscillator(),
      g = ac.createGain();
    note.type = "sine";
    note.frequency.setValueAtTime(390 * h, t + 0.025);
    note.frequency.exponentialRampToValueAtTime(680 * h, t + 0.087);
    note.frequency.exponentialRampToValueAtTime(225 * h, t + 0.31);
    g.gain.setValueAtTime(0, t + 0.025);
    g.gain.linearRampToValueAtTime(h === 1 ? 0.27 : 0.063, t + 0.066);
    g.gain.linearRampToValueAtTime(0, t + 0.32);
    note.connect(g);
    g.connect(bus);
    note.start(t + 0.025);
    note.stop(t + 0.33);
  }
}
function hurt(n) {
  if (p.ifr > 0 || p.hp <= 0) return;
  let loss = min(ceil(p.hp), round(n * (1 + 0.09 * tier())));
  p.hp = max(0, p.hp - loss);
  p.ifr = 0.65;
  p.ouch = 0.54;
  p.loss = loss;
  shake = 9;
  hitSound();
  particle(p.x, p.y, pink, 11);
}

function nearest(x, y, range = 820, avoid = []) {
  let best = null,
    d = range * range;
  for (let m of foes) {
    if (m.hp <= 0) continue;
    let n = (x - m.x) ** 2 + (y - m.y) ** 2;
    if (n < d && !avoid.includes(m)) {
      d = n;
      best = m;
    }
  }
  return best;
}
function blades(j) {
  let a = time * 3.8 + (T * j) / up[4];
  return { x: p.x + cos(a) * 100, y: p.y + sin(a) * 100 };
}
function tick(dt) {
  time += dt;
  p.ouch = max(0, p.ouch - dt);
  alertTime -= dt;
  shake = max(0, shake - dt * 44);
  p.cd -= dt;
  p.ifr -= dt;
  p.dash -= dt;
  p.hp = min(p.max, p.hp + dt * up[10]);
  if (blocked && bg.paused && !muted) {
    music -= dt;
    if (music <= 0) {
      music = 0.25;
      tone([440, 659, 523, 392, 494, 392, 330, 392][floor(time * 4) % 8], 0.21, "triangle", 0.045);
    }
  }
  let x = Number(!!(keys.KeyD || keys.ArrowRight)) - Number(!!(keys.KeyA || keys.ArrowLeft)),
    y = Number(!!(keys.KeyS || keys.ArrowDown)) - Number(!!(keys.KeyW || keys.ArrowUp));
  if (stick) {
    x = stick.dx;
    y = stick.dy;
  }
  let l = hypot(x, y);
  p.moving = l > 0.15;
  if (p.moving) dir = [x / l, y / l];
  if (p.moving || p.dash > 0) {
    let v = p.dash > 0 ? 920 : 201 * (1 + 0.12 * up[7]);
    p.x += dt * (p.dash > 0 ? p.dx : dir[0]) * v;
    p.y += dt * (p.dash > 0 ? p.dy : dir[1]) * v;
    if (p.dash > 0) particle(p.x, p.y, mint, 3);
  }
  spawn -= dt;
  if (time >= nextBoss && !boss) {
    boss = enemy(-0.32, 378, 4);
    msg("深海巨兽出现！");
    tone(135, 0.75, "sawtooth", 0.1, 40);
  }
  if (floor((time - dt) / 24) < floor(time / 24) && !boss && foes.length < 145) {
    let count = 12 + min(44, floor(time / 6) + tier() * 2),
      a = random() * T;
    for (let j = 0; j < count; j++) {
      let b = a + (j * T) / count;
      let m = enemy(b, 390 + random() * 75, j % 4 == 0 ? 1 : 0);
      m.v *= 1.5;
    }
    msg("警报  ·  怪潮包围！");
  }
  if (spawn <= 0) {
    spawn += max(0.062, 0.465 / (1 + time * 0.032)) * (boss ? 1.7 : 1);
    let u = random(),
      a = random() * T;
    let k = time > 62 && u < 0.12 ? 3 : time > 34 && u < 0.28 ? 2 : time > 15 && u < 0.49 ? 1 : 0;
    if (foes.length < 210) enemy(a, min(680 / abs(cos(a)), 410 / abs(sin(a))), k);
  }
  for (let m of foes) {
    m.flash -= dt;
    m.cd -= dt;
    let dx = p.x - m.x,
      dy = p.y - m.y,
      l = hypot(dx, dy) || 1,
      a = atan2(dy, dx);
    if (l > 1070 && m.k !== 4) {
      m.x = p.x - 720 * cos(a);
      m.y = p.y - 720 * sin(a);
      continue;
    }
    let speed = m.k === 4 ? (l > 240 ? 148 : 88) * pace(tier()) : m.k === 3 && l < 284 ? 0 : m.v;
    if (m.k === 1) a += 0.42 * sin(time * 5 + m.id);
    m.x += cos(a) * speed * dt;
    m.y += sin(a) * speed * dt;
    if ((m.k === 3 || m.k === 4) && m.cd <= 0 && l < 650) {
      let count = m.k === 4 ? (m.hp < m.max * 0.5 ? 15 : 11) : tier() >= 3 ? 3 : 1;
      for (let i = 0; i < count; i++) {
        let b = m.k === 4 ? a + (i * T) / count : a + (i - (count - 1) / 2) * 0.36,
          v = (m.k === 4 ? 175 : 149) * (1 + min(0.3, tier() * 0.03));
        red.push({ x: m.x, y: m.y, vx: cos(b) * v, vy: sin(b) * v, t: 5 });
      }
      m.cd = m.k === 4 ? 1.52 : 3.2;
    }
    if (l < m.r + 14) hurt([12, 10, 20, 12, 26][m.k]);
  }
  for (let i = 0; i < foes.length; i++)
    for (let j = i + 1; j < foes.length; j++) {
      let a = foes[i],
        b = foes[j],
        x = a.x - b.x,
        y = a.y - b.y,
        r = (a.r + b.r) * 0.82;
      if (abs(x) > r || abs(y) > r) continue;
      let d = hypot(x, y) || 1;
      if (d < r) {
        let f = ((r - d) * 0.45) / d;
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
  fire -= dt;
  bolt -= dt;
  wave -= dt;
  if (fire <= 0) {
    let m = nearest(p.x, p.y);
    if (m) {
      let a = atan2(m.y - p.y, m.x - p.x);
      lastAim = a;
      p.face = cos(a) < 0 ? -1 : 1;
      for (let j = 0; j <= up[0]; j++) {
        let b = a + (j - up[0] / 2) * 0.082;
        shots.push({ x: p.x, y: p.y + 3, vx: cos(b) * 745, vy: sin(b) * 745, t: 1.16, hit: [] });
      }
      fire = 0.285 / (1 + 0.24 * up[2]);
      tone(490, 0.07, "triangle", 0.045, 95);
    }
  }
  if (up[5] && bolt <= 0) {
    let a = p,
      seen = [];
    for (let j = 0; j < up[5] * 2; j++) {
      let m = nearest(a.x, a.y, 410, seen);
      if (!m) break;
      seen.push(m);
      fx.push({ x: a.x, y: a.y, X: m.x, Y: m.y, t: 0.2, line: true });
      damage(m, 25 + up[5] * 4);
      a = m;
    }
    if (seen.length) {
      bolt = 1.5;
      tone(1100, 0.18, "sawtooth", 0.025, 160);
    }
  }
  if (up[6] && wave <= 0) {
    let r = 142 + up[6] * 23;
    wave = 2.8 - up[6] * 0.16;
    fx.push({ x: p.x, y: p.y, r, t: 0.38 });
    for (let m of foes)
      if (d2(m, p) < r * r) {
        damage(m, 22 + up[6] * 9);
        if (m.k !== 4) {
          m.x += (m.x - p.x) * 0.5;
          m.y += (m.y - p.y) * 0.5;
        }
      }
    tone(180, 0.33, "sine", 0.13, 45);
  }
  for (let j = 0; j < up[4]; j++) {
    let b = blades(j);
    for (let m of foes)
      if ((m.last || 0) < time && d2(m, b) < (m.r + 16) ** 2) {
        damage(m, 23 + up[4] * 3);
        m.last = time + 0.18;
      }
  }
  for (let b of shots) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.t -= dt;
    for (let m of foes)
      if (m.hp > 0 && d2(b, m) < (m.r + 7) ** 2 && !b.hit.includes(m)) {
        damage(m, 17);
        b.hit.push(m);
        if (b.hit.length > up[3]) {
          b.t = 0;
          break;
        }
      }
  }
  for (let b of red) {
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.t -= dt;
    if (d2(b, p) < 400) {
      hurt(11);
      b.t = 0;
    }
  }
  red = red.filter((b) => b.t > 0);
  shots = shots.filter((b) => b.t > 0);
  foes = foes.filter((m) => m.hp > 0);
  for (let b of fx) {
    b.t -= dt;
    if (b.vx != null) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
    }
  }
  fx = fx.filter((b) => b.t > 0).slice(-500);
  for (let d of drops) {
    let l = sqrt(d2(d, p));
    if (l < 24) {
      d.used = true;
      xp += d.n * (1 + up[9] * 0.1);
      if (d.k === 1) {
        p.hp = min(p.max, p.hp + 25);
        msg("生命恢复 +25");
      }
      if (d.k === 2) {
        for (let e of drops) e.pull = true;
        msg("全场吸取");
      }
      tone(d.k ? 840 : 1150, 0.06, "sine", 0.018, 1450);
    } else if (d.pull || l < 110 + up[9] * 60) {
      d.pull = true;
      let f = min(1, (dt * max(550, l * 3)) / l);
      d.x += (p.x - d.x) * f;
      d.y += (p.y - d.y) * f;
    }
  }
  drops = drops.filter((d) => !d.used).slice(-1300);
  if (p.hp <= 0) {
    mode = "dead";
    save();
    tone(250, 0.8, "triangle", 0.22, 48);
  } else if (bonus) {
    bonus = 0;
    if (!conquered) {
      conquered = true;
      record.wins++;
      save();
      mode = "win";
      tone(290, 0.8, "triangle", 0.25, 1200);
    } else {
      msg("巨兽倒下 · 生命回满");
      p.hp = p.max;
      save();
    }
  } else if (xp >= need) {
    xp -= need;
    level++;
    if (level % 5 === 0) strengthen();
    need = 4 + floor(level * 3.25);
    roll();
  }
}
