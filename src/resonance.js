"use strict";
// 左侧技能 2 级，右侧技能 1 级。共鸣不消耗技能，不占强化次数。
const recipes = [
  {
    name: "裂光弹",
    main: 0,
    side: 3,
    color: yellow,
    effect: "每发子弹首次命中时，弹射至附近另一目标",
  },
  {
    name: "雷暴云",
    main: 5,
    side: 2,
    color: lilac,
    effect: "连锁闪电在首个目标处落雷，造成范围伤害",
  },
  {
    name: "霜月轮",
    main: 4,
    side: 6,
    color: "#79deff",
    effect: "飞刃减缓小怪游速，脉冲击碎范围内的敌弹",
  },
  {
    name: "回澜鲸尾",
    main: 7,
    side: 9,
    color: mint,
    effect: "冲刺落点卷起漩涡，打击三次并吸取晶体",
  },
];
let active = [],
  targetRecipe = -1,
  guideOpen = false,
  vortex,
  awakening;
let autoPick = false,
  recentPick;
function resetResonance() {
  active = recipes.map(() => false);
  vortex = awakening = null;
  recentPick = null;
  guideOpen = false;
}
function progressOf(recipe, plus = -1) {
  const n = (j) => (mode === "menu" ? 0 : up[j]) + Number(plus === j);
  return min(2, n(recipe.main)) + min(1, n(recipe.side));
}
function activateResonance() {
  recipes.forEach((recipe, i) => {
    if (active[i] || progressOf(recipe) !== 3) return;
    active[i] = true;
    awakening = { i, time };
    if (i === targetRecipe) targetRecipe = -1;
    particle(p.x, p.y, recipe.color, 18);
    tone(460, 0.27, "triangle", 0.08, 1230);
  });
}
function availableSkills() {
  return skills.map((_, i) => i).filter((i) => up[i] < skills[i][3]);
}
function neededSkills() {
  const plan = recipes[targetRecipe];
  if (!plan) return [];
  return [plan.main, plan.side].filter((i) => up[i] < (i === plan.main ? 2 : 1));
}
function drawSkills(bag, previous) {
  // 刷新时优先换掉三张旧卡，池子快空时才允许重复。
  const picks = [];
  const pickFrom = (candidates) => {
    if (!candidates.length) return;
    const i = candidates[floor(random() * candidates.length)];
    picks.push(i);
    bag.splice(bag.indexOf(i), 1);
  };
  const fresh = () => bag.filter((i) => !previous.includes(i));
  const plan = neededSkills();
  if (plan.length && (previous.length || level === 2)) {
    const missing = fresh().filter((i) => plan.includes(i));
    // 若仅缺的那张就在旧牌中，刷新仍尊重换掉旧牌的意图。
    if (level === 2 && !previous.length) pickFrom([plan[0]]);
    else pickFrom(missing);
  }
  const offense = [0, 4, 5, 6];
  if (level <= 3 && !picks.some((i) => offense.includes(i))) {
    pickFrom(fresh().filter((i) => offense.includes(i)));
  }
  while (picks.length < 3 && bag.length) {
    const others = fresh();
    pickFrom(others.length ? others : bag);
  }
  return picks;
}

// 只从当前三选一中选，不替玩家刷新。残血时优先补给，再考虑追踪、共鸣和主炮。
function autoChoice() {
  const wants = neededSkills();
  const weight = (i) => {
    if (p.hp < p.max * 0.35 && i === 8) return 100;
    if (wants.includes(i)) return 90;
    if (recipes.some((r, k) => !active[k] && progressOf(r, i) === 3)) return 80;
    if (p.hp < p.max * 0.5 && i === 10 && up[i] < 2) return 70;
    const priority = [16, 14, 11, 13, 9, 11, 8, 7, 6, 15, 7];
    return priority[i] / (1 + up[i] * 0.46);
  };
  return choice.reduce((best, i, j) => (weight(i) > weight(choice[best]) ? j : best), 0);
}

function ricochet(m) {
  const other = nearest(m.x, m.y, 235, [m]);
  if (!other) return;
  damage(other, 10);
  fx.push({ x: m.x, y: m.y, X: other.x, Y: other.y, t: 0.14, ricochet: true });
}
function strikeStorm(at) {
  const { x, y } = at;
  fx.push({ x, y, t: 0.34, storm: true });
  for (const m of foes) if (d2(at, m) < (112 + m.r) ** 2) damage(m, 34 + up[5] * 5);
}
function breakBarrage(radius) {
  for (const ball of red) {
    if (d2(p, ball) > radius ** 2) continue;
    ball.t = 0;
    particle(ball.x, ball.y, "#9ef5ff", 3);
  }
  red = red.filter((b) => b.t > 0);
}
function startVortex() {
  vortex = { x: p.x, y: p.y, born: time, pulses: 0 };
  tone(180, 0.3, "triangle", 0.048, 520);
}
function tickVortex() {
  const age = time - vortex.born;
  if (age >= 1.2) {
    vortex = null;
    return;
  }
  if (vortex.pulses === 3 || age < vortex.pulses * 0.4) return;
  vortex.pulses++;
  for (const m of foes) if (d2(vortex, m) < (158 + m.r) ** 2) damage(m, 24 + up[7] * 4);
  for (const d of drops) if (d2(vortex, d) < 460 ** 2) d.pull = true;
}
