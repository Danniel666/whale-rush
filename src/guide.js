"use strict";
// 共鸣图鉴可以从主界面、暂停和选卡打开。打开时保留原来的模式与选项。
function toggleGuide() {
  if (mode === "play") pause();
  if (["menu", "paused", "choose"].includes(mode)) guideOpen = !guideOpen;
}
function trackRecipe(i) {
  if (!recipes[i] || (mode !== "menu" && active[i])) return;
  targetRecipe = targetRecipe === i ? -1 : i;
  tone(targetRecipe < 0 ? 320 : 610, 0.11, "triangle", 0.06);
}
function switchButton(x, y, w, name, on, click) {
  const hot = button(x, y, w, 56, click);
  panel(x, y, w, 56, hot ? "#263f5e" : "#11243f", on ? mint : "#496482");
  text(name, x + 19, y + 28, 21, on ? white : sub, "left");
  panel(x + w - 73, y + 15, 53, 26, on ? "#12857e" : "#385272", null, 4);
  panel(x + w - (on ? 43 : 70), y + 18, 20, 20, on ? mint : sub, null, 3);
}
function guide() {
  stamp(sky, 0, 0, 1280, 720);
  box(0, 0, 1280, 720, "#050e25bd");
  text("共鸣图鉴", 76, 75, 43, white, "left");
  text("两项技能达到指定等级后自动激活，本局可集齐四组。", 78, 132, 22, sub, "left");
  btn(1012, 49, 190, 63, touch ? "返回" : "返回   ESC", toggleGuide, false);
  recipes.forEach((r, i) => {
    const x = 78 + (i % 2) * 572,
      y = 176 + floor(i / 2) * 194;
    const done = mode !== "menu" && active[i],
      pinned = targetRecipe === i;
    const hover = !done && button(x, y, 552, 172, () => trackRecipe(i));
    const col = r.color;
    panel(x, y + 6, 552, 172, ink);
    panel(
      x,
      y,
      552,
      172,
      pinned ? "#243d56" : hover ? "#1c3451" : "#101e3a",
      pinned || done ? col : hover ? "#8ab2d8" : "#415c80",
      10,
    );
    box(x + 11, y, 530, 4, col);
    glow(x + 66, y + 65, 76, col + "30");
    skillIcon(11 + i, x + 65, y + 64, 82);
    text(r.name, x + 128, y + 40, 28, col, "left");
    const label = done ? "已激活" : pinned ? "追踪中" : "追踪";
    panel(x + 420, y + 19, 111, 42, done || pinned ? col : "#223756", null, 5);
    text(label, x + 475, y + 40, 19, done || pinned ? ink : white);
    [r.main, r.side].forEach((j, k) => {
      const need = 2 - k,
        own = mode === "menu" ? 0 : min(up[j], need);
      const sx = x + 141 + k * 216;
      skillIcon(j, sx, y + 88, 34);
      text(skills[j][0], sx + 23, y + 88, 19, white, "left");
      text(
        mode === "menu" ? "Lv." + need : own + "/" + need,
        sx + 159,
        y + 88,
        19,
        own === need ? mint : sub,
        "right",
        800,
        true,
      );
    });
    text("+", x + 328, y + 88, 20, "#7895b9");
    box(x + 24, y + 115, 504, 1, "#304667");
    text(r.effect, x + 27, y + 143, 21, "#d0e5fa", "left", 600);
  });
  const complete = mode !== "menu" && active.every(Boolean);
  const hint = complete
    ? "四组共鸣均已激活"
    : targetRecipe < 0
      ? "点选卡片追踪一组共鸣"
      : "追踪中  ·  " + recipes[targetRecipe].name;
  text(hint, 78, 595, 24, mint, "left");
  text(
    complete ? "继续强化已有技能，提升战斗力。" : "升至 2 级和刷新时，优先给出追踪目标缺少的技能。",
    78,
    637,
    20,
    sub,
    "left",
  );
  switchButton(718, 568, 218, "自动选卡", autoPick, () => {
    autoPick = !autoPick;
  });
  text(
    autoPick ? "下次升级自动选择，优先保命和追踪目标" : "开启后自动选择强化，不消耗刷新次数",
    718,
    653,
    20,
    sub,
    "left",
  );
}

function statLine(j) {
  const n = up[j],
    a = n + 1;
  switch (j) {
    case 0:
      return "齐射   " + a + " → " + (a + 1) + " 发";
    case 1:
      return "总伤害   " + (100 + 35 * n) + "% → " + (100 + 35 * a) + "%";
    case 2:
      return (
        "每秒齐射   " +
        ((1 + 0.24 * n) / 0.285).toFixed(1) +
        " → " +
        ((1 + 0.24 * a) / 0.285).toFixed(1)
      );
    case 3:
      return "穿透   " + n + " → " + a + " 次";
    case 4:
      return "飞刃   " + n + " → " + a + " 枚";
    case 5:
      return "电击   " + n * 2 + " → " + a * 2 + " 个目标";
    case 6:
      return "脉冲半径   " + (n ? 142 + n * 23 : 0) + " → " + (142 + a * 23);
    case 7:
      return "移速   " + (100 + n * 12) + "% → " + (100 + a * 12) + "%";
    case 8:
      return "生命上限   " + p.max + " → " + (p.max + 25);
    case 9:
      return "拾取半径   " + (110 + n * 60) + " → " + (110 + a * 60);
    case 10:
      return "每秒恢复   " + n + " → " + a + " 点";
  }
}
function drawChoices() {
  const rising = level % current().step === 0;
  text("选择强化", 640, 79, 42);
  text(
    "LV. " +
      level +
      "    /    " +
      (rising
        ? "第 " + tier() + " 次涨潮，怪物强化"
        : "下次涨潮 LV. " + (tier() + 1) * current().step),
    640,
    133,
    22,
    rising ? yellow : mint,
  );
  const plans = neededSkills();
  choice.forEach((j, i) => {
    const [name, , detail, limit, col] = skills[j];
    const x = 640 - choice.length * 190 + i * 380 + 12;
    const over = button(x, 182, 356, 360, () => pick(i));
    const y = 182 - (over ? 6 : 0);
    const ri = recipes.findIndex((r) => r.main === j || r.side === j);
    const recipe = recipes[ri];
    const gain = recipe && progressOf(recipe, j) > progressOf(recipe);
    const ready = gain && progressOf(recipe, j) === 3;
    const tint = ready ? recipe.color : col;
    panel(x, y + 7, 356, 360, ink);
    panel(x, y, 356, 360, over ? "#203654" : "#121f3b", over || ready ? tint : "#465f85", 10);
    box(x + 10, y, 336, 5, tint);
    panel(x + 18, y + 20, 38, 34, "#253b5d", null, 4);
    text(i + 1, x + 37, y + 37, 21, white, "center", 800, true);
    text(up[j] ? "Lv." + (up[j] + 1) + " / " + limit : "新技能", x + 332, y + 37, 19, col, "right");
    glow(x + 178, y + 88, 97, col + "35");
    skillIcon(j, x + 178, y + 85, 100);
    text(name, x + 178, y + 163, 30);
    text(statLine(j), x + 178, y + 211, 23, col);
    text(detail, x + 178, y + 250, 20, sub, "center", 600);
    const bx = x + 19,
      by = y + 287;
    panel(bx, by, 318, 54, ready ? tint : "#0b162d");
    if (gain) {
      skillIcon(11 + ri, x + 52, by + 27, 40);
      text(
        (ready ? "激活 " : plans.includes(j) ? "追踪 " : "") + recipe.name,
        x + 81,
        by + 27,
        20,
        ready ? ink : recipe.color,
        "left",
      );
      for (let k = 0; k < 3; k++) {
        box(
          x + 250 + k * 23,
          by + 21,
          17,
          12,
          ready
            ? ink
            : k < progressOf(recipe)
              ? recipe.color
              : k < progressOf(recipe, j)
                ? white
                : "#2a4263",
        );
      }
    } else {
      const extra =
        recipe && active[ri]
          ? recipe.name + "   ·   已激活"
          : recipe
            ? "还需 " + skills[recipe.main === j ? recipe.side : recipe.main][0]
            : j === 1
              ? "强化全部武器"
              : j === 8
                ? "即时治疗"
                : "持续治疗";
      text(extra, x + 178, by + 27, 19, recipe && active[ri] ? recipe.color : sub);
    }
  });
  btn(347, 577, 256, 63, touch ? "共鸣图鉴" : "共鸣图鉴    G", toggleGuide, false);
  const canRefresh = rolls && availableSkills().length > 3;
  if (canRefresh)
    btn(
      629,
      577,
      304,
      63,
      (touch ? "刷新" : "刷新    R") + "   ·   " + rolls + " 次",
      reroll,
      false,
    );
  else text(rolls ? "已列出全部可选技能" : "本局刷新已用完", 781, 609, 20, sub);
  text(touch ? "轻触卡片选择强化" : "点击卡片或按数字键 1 / 2 / 3", 640, 684, 20, sub);
}
