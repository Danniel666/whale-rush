"use strict";
// 不依赖浏览器，运行真实的战斗、选卡和战绩代码。
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const source = ["core", "records", "spacing", "combat", "enemies", "resonance", "input"]
  .map((name) => fs.readFileSync(require.resolve("../src/" + name + ".js"), "utf8"))
  .join("\n");

function game(stored = new Map()) {
  const app = new Function(
    "localStorage",
    "Math",
    `
    "use strict";
    const noop = () => {}, document = {getElementById: () => ({ getContext: noop }), addEventListener: noop};
    const window = {addEventListener: noop}, requestAnimationFrame = noop;
    const tone = noop, bg = {}, blocked = false, kings = Array(4).fill({name:"首领",hint:""});
    const seaColors = [], sound = noop, render = noop;
    let previewEnd = 0;
    ${source}
    muted = true;
    start();
    foes = [];
    spawn = Infinity;
    return (command) => eval(command);
  `,
  );
  let seed = 331;
  const rng = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  return app(
    { getItem: (k) => stored.get(k) ?? null, setItem: (k, v) => stored.set(k, v) },
    Object.assign(Object.create(Math), { random: rng }),
  );
}

test("同帧转向与冲刺、受伤无敌以及各帧率冲刺距离", () => {
  for (const hz of [60, 90, 120, 144, 240]) {
    const run = game();
    run("p.ifr=.65; keys.KeyW=true; dash(); keys={}");
    assert.deepEqual(run("[p.dx,p.dy,p.ifr]"), [0, -1, 0.65]);
    run("for(let i=0;i<" + hz + ";i++) tick(1/" + hz + ")");
    assert.ok(Math.abs(run("p.y") + 156.4) < 1e-6);
    assert.equal(run("p.x"), 0);
  }
});

test("满级装填在不同刷新率下 20 秒持续射击轮数一致", () => {
  const run = game();
  const shotsAt = run(`(hz => {
    start(); up[2]=10; spawn=Infinity; foes=[];
    const m=enemy(0,300,0); m.hp=1e9; m.v=0;
    let rounds=0;
    for(let i=0;i<20*hz;i++){
      const before=fire;
      tick(1/hz);
      if (fire > before) rounds++;
    }
    return rounds;
  })`);
  for (const hz of [60, 90, 120, 144, 240]) assert.equal(shotsAt(hz), 239);
});

test("引导目标、优先换新卡、缺卡时不越级、全满后补给", () => {
  const run = game();
  run("level=2; targetRecipe=3; roll()");
  assert.ok(run("choice.includes(7) && choice.some(i=>[0,4,5,6].includes(i))"));
  for (let i = 0; i < 3; i++) {
    const first = run("choice");
    run("reroll()");
    const second = run("choice");
    assert.equal(new Set(first.concat(second)).size, 6);
  }
  assert.equal(run("rolls"), 0);
  run("up=skills.map(s=>s[3]); up[1]--; roll()");
  assert.deepEqual(run("choice"), [1]);
  run("pick(0);p.hp=1;roll()");
  assert.ok(run("mode==='play' && p.hp===p.max && up.every((n,i)=>n===skills[i][3])"));
});

test("保留摇杆触点，自动选卡不消耗刷新，重开时清除共鸣", () => {
  const run = game();
  run("stick={dx:1,dy:0,id:9};level=2;roll();pick(0);tick(1/60)");
  assert.ok(run("stick.id===9 && p.x>0"));
  run("start(); autoPick=true;targetRecipe=1;level=2;roll()");
  assert.ok(run("mode==='play' && up[5]===1 && rolls===3"));
  run("up[5]=2;up[2]=1;activateResonance()");
  assert.ok(run("active[1] && targetRecipe===-1"));
  run("start()");
  assert.ok(run("active.every(v=>!v) && !vortex && !awakening && !recentPick"));
});

test("首击弹射不递归，落雷有范围，霜月轮清除范围内子弹", () => {
  const run = game();
  run(`up=[2,0,1,1,2,2,1,2,0,1,0]; activateResonance();
    for(const x of [200,280,600]){let m=enemy(0,x,0); m.hp=100; m.v=0}
    ricochet(foes[0])`);
  assert.deepEqual(run("foes.map(m=>m.hp)"), [100, 90, 100]);
  run("strikeStorm(foes[0])");
  assert.deepEqual(run("foes.map(m=>m.hp)"), [56, 46, 100]);
  run("red=[{x:70,y:0,t:1,vx:0,vy:0},{x:310,y:0,t:1,vx:0,vy:0}];tick(1/60)");
  assert.deepEqual(run("red.map(b=>b.x)"), [310]);
});
test("回澜鲸尾造成三次伤害，拉近晶体并消散", () => {
  const run = game();
  run(`up[7]=2;up[9]=1;activateResonance();fire=10;
    foes=[enemy(0,278,0)];foes[0].v=0;foes[0].hp=200;
    drops=[{x:520,y:0,k:0,n:1}];dash();
    for(let j=0;j<95;j++)tick(1/60)`);
  assert.equal(run("foes[0].hp"), 104);
  assert.equal(run("vortex"), null);
  assert.equal(run("xp"), 1.1);
});
test("胜利计数、无尽首领和旧版分难度战绩兼容", () => {
  const stored = new Map([["nightPelican1", JSON.stringify({ kill: 49, time: 60 })]]);
  const run = game(stored);
  assert.deepEqual(run("[record.kill,record.time]"), [49, 60]);
  run("time=180;tick(1/60);damage(boss,1e8);tick(1/60)");
  assert.ok(run("mode==='win' && record.wins===1"));
  run("mode='play';time=nextBoss;tick(1/60);damage(boss,1e8);tick(1/60)");
  assert.ok(run("mode==='play' && record.wins===1 && nextBoss>300"));
  const again = game(stored);
  assert.ok(again("record.wins===1 && record.time>=240 && record.kill===49 && bests[0].wins===0"));
});
