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
  resetResonance();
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
function msg(s) {
  alert = s;
  alertTime = 2.1;
}
function readDirection() {
  const x = stick
    ? stick.dx
    : Number(!!(keys.KeyD || keys.ArrowRight)) - Number(!!(keys.KeyA || keys.ArrowLeft));
  const y = stick
    ? stick.dy
    : Number(!!(keys.KeyS || keys.ArrowDown)) - Number(!!(keys.KeyW || keys.ArrowUp));
  const length = hypot(x, y);
  if (length <= 0.15) return false;
  dir = [x / length, y / length];
  return true;
}
function dash() {
  if (mode !== "play" || p.cd > 0) return;
  readDirection();
  p.cd = 2.3 - 0.2 * up[7];
  p.dash = 0.17;
  p.dashParticles = 0;
  p.ifr = max(p.ifr, 0.32);
  p.dx = dir[0];
  p.dy = dir[1];
  tone(600, 0.2, "sawtooth", 0.045, 60);
}
function pause() {
  if (mode === "play") {
    save(true);
    mode = "paused";
    keys = {};
    stick = null;
  } else if (mode === "paused") mode = "play";
}
function roll(refresh = false) {
  const bag = availableSkills();
  if (!bag.length) {
    p.hp = p.max;
    msg("技能已满级  ·  生命回满");
    return;
  }
  choice = drawSkills(bag, refresh ? choice : []);
  mode = "choose";
  if (autoPick && !refresh) {
    const j = autoChoice();
    recentPick = { time, i: choice[j] };
    pick(j);
    return;
  }
  tone(640, 0.32, "triangle", 0.14, 1300);
}
function reroll() {
  if (mode !== "choose" || !rolls || availableSkills().length <= 3) return;
  rolls--;
  roll(true);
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
  activateResonance();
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
    particle(m.x, m.y, seaColors[m.k], m.k == 4 ? 64 : 6);
    let item = random(),
      k =
        m.k === 4
          ? 3
          : item < 0.005
            ? 2
            : item < (selected === 0 ? 0.035 : tier() < 3 ? 0.022 : 0.019)
              ? 1
              : 0;
    drops.push({ x: m.x, y: m.y, n: m.k === 2 || m.k === 8 ? 3 : m.k === 3 ? 2 : 1, k });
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
  return floor(level / current().step);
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
  const noise = seed(193);
  for (let i = 0; i < data.length; i++)
    data[i] = (noise() * 2 - 1) * (1 - i / data.length) ** 3 * 0.32;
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
  let loss = min(ceil(p.hp), round(n * (selected === 0 ? 0.72 : 1) * (1 + 0.09 * tier())));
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
  const dashTime = min(dt, p.dash);
  p.dash -= dashTime;
  p.hp = min(p.max, p.hp + dt * up[10]);
  if (blocked && bg.paused && !muted) {
    music -= dt;
    if (music <= 0) {
      music = 0.25;
      tone([440, 659, 523, 392, 494, 392, 330, 392][floor(time * 4) % 8], 0.21, "triangle", 0.045);
    }
  }
  p.moving = readDirection();
  if (dashTime > 0) {
    p.x += dashTime * p.dx * 920;
    p.y += dashTime * p.dy * 920;
    p.dashParticles += dashTime * 180;
    const count = floor(p.dashParticles);
    p.dashParticles -= count;
    particle(p.x, p.y, mint, count);
    if (p.dash <= 0 && active[3]) startVortex();
  }
  if (p.moving && dt > dashTime) {
    const distance = (dt - dashTime) * 201 * (1 + 0.12 * up[7]);
    p.x += dir[0] * distance;
    p.y += dir[1] * distance;
  }
  spawn -= dt;
  if (time >= nextBoss && !boss) {
    boss = enemy(-0.32, 378, 4);
    msg(kings[boss.kind].name + "  ·  " + kings[boss.kind].hint);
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
    let k = species(time, u);
    if (foes.length < 210) enemy(a, min(680 / abs(cos(a)), 410 / abs(sin(a))), k);
  }
  for (const m of foes) swim(m, dt);
  separateFoes(foes);
  if (vortex) tickVortex();
  fire = max(0, fire) - dt;
  bolt = up[5] ? max(0, bolt) - dt : 0;
  wave = up[6] ? max(0, wave) - dt : 0;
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
      fire += 0.285 / (1 + 0.24 * up[2]);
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
      if (active[1]) strikeStorm(seen[0]);
      bolt += 1.5;
      tone(1100, 0.18, "sawtooth", 0.025, 160);
    }
  }
  if (up[6] && wave <= 0) {
    let r = 142 + up[6] * 23;
    wave += 2.8 - up[6] * 0.16;
    fx.push({ x: p.x, y: p.y, r, t: 0.38 });
    if (active[2]) breakBarrage(r);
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
        if (active[2] && m.k !== 4) m.chill = time + 1.4;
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
        if (active[0] && !b.hit.length) ricochet(m);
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
  let pickupTone = 0;
  const pickupRange = (110 + up[9] * 60) ** 2;
  for (let d of drops) {
    const distanceSquared = d2(d, p);
    if (distanceSquared < 24 ** 2) {
      d.used = true;
      xp += d.n * (1 + up[9] * 0.1);
      if (d.k === 1) {
        const before = ceil(p.hp);
        p.hp = min(p.max, p.hp + 25);
        if (ceil(p.hp) > before) msg("生命恢复 +" + (ceil(p.hp) - before));
      }
      if (d.k === 2) {
        for (let e of drops) e.pull = true;
        msg("全场吸取");
      }
      pickupTone = d.k ? 840 : pickupTone || 1150;
    } else if (d.pull || distanceSquared < pickupRange) {
      d.pull = true;
      const l = sqrt(distanceSquared);
      let f = min(1, (dt * max(550, l * 3)) / l);
      d.x += (p.x - d.x) * f;
      d.y += (p.y - d.y) * f;
    }
  }
  if (pickupTone) {
    tone(pickupTone, 0.06, "sine", 0.018, 1450);
    drops = drops.filter((d) => !d.used);
  }
  if (drops.length > 1300) drops.splice(0, drops.length - 1300);
  if (p.hp <= 0) {
    mode = "dead";
    stick = null;
    save(true);
    tone(250, 0.8, "triangle", 0.22, 48);
  } else if (bonus) {
    bonus = 0;
    if (!conquered) {
      conquered = true;
      record.wins++;
      save(true);
      mode = "win";
      stick = null;
      tone(290, 0.8, "triangle", 0.25, 1200);
    } else {
      msg("巨兽倒下 · 生命回满");
      p.hp = p.max;
      save(true);
    }
  } else if (xp >= need) {
    xp -= need;
    level++;
    if (level % current().step === 0) strengthen();
    need = 4 + floor(level * 3.25);
    roll();
  }
  // 连续击杀期间按秒合并战绩写入，切页、暂停和结算仍立即保存。
  if (mode === "choose" || floor(time) !== floor(time - dt)) save(mode === "choose");
}
