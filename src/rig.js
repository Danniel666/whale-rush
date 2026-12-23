"use strict";
// 每个角度使用原画的像素坐标系。身体根节点在肩颈之间，衣摆挂在腰线，
// 发梢从耳下分缕。手和武器继续共用原来的瞄准投影。
function createTideRig(atlas) {
  const dirs = [
    {
      // 右侧
      cut: "M0 393 L123 398 L132 428 Q138 448 164 448 L178 455 L153 472 L150 498 L194 506 Q188 521 178 526 Q216 539 246 519 L258 528 L297 542 L322 575 L130 600 L0 533Z",
      root: [306, 501, -1, 1.03],
      hips: [391, 431],
      foot: [546, 347],
      tuft: [366, 85, "M252 1H404V84L378 102L362 72H322L263 92Z"],
      hair: [
        [
          249,
          305,
          "M62 274 L221 268 Q211 331 263 366 Q293 412 258 447 Q245 468 271 462 Q267 476 257 481 L239 489 L245 507 L240 533 L141 553 L68 454Z",
        ],
        [
          289,
          314,
          "M250 299 Q281 362 349 361 L356 378 L337 396 L313 422 L299 441 L278 448 L242 391Z",
        ],
      ],
    },
    {
      // 右前
      cut: "M28 382 L130 403 L157 440 L184 449 L172 476 L165 504 L202 498 Q198 522 175 522 Q201 534 239 515 L247 504 Q266 530 308 542 L288 577 L94 574Z",
      root: [317, 504, -1, 1],
      hips: [391, 432],
      foot: [544, 365],
      tuft: [371, 86, "M249 10H395L397 77L380 102L367 75L327 62L258 81Z"],
      hair: [
        [
          222,
          294,
          "M89 300L177 278L255 266Q230 350 293 373L267 454L239 492L246 513L240 539L120 540L94 407Z",
        ],
        [281, 324, "M245 299 Q281 353 320 358 Q340 390 309 415 L301 449 L266 445 L248 380Z"],
        [475, 302, "M494 286L562 325L534 516L507 514L454 458L476 418L463 346Z"],
      ],
    },
    {
      // 正面
      cut: "M660 588 L810 589 L806 894 L515 882 L511 832 Q565 805 578 771 L598 766 Q619 805 657 807 Q630 819 614 794 L629 772 Q659 776 677 735 L663 720 L681 694Z",
      root: [510, 778, 1, 1.29],
      hips: [385, 692],
      foot: [856, 393],
      tuft: [344, 231, "M201 146H360L360 220L342 247L319 208L224 249Z"],
      hair: [
        [200, 523, "M46 532L189 516L256 528Q221 571 257 631L245 712L201 764L219 851L56 847Z"],
        [561, 529, "M709 526L584 513L527 545Q563 593 507 665L526 705L585 769L600 832L706 817Z"],
      ],
    },
    {
      // 右后
      cut: "M45 441L170 434L190 475L209 482L222 524Q252 544 310 510L321 503L337 532L302 573L190 604L62 572Z",
      root: [338, 507, -1, 1],
      hips: [367, 431],
      foot: [550, 354],
      tuft: [331, 81, "M299 4H450V84L383 61L346 74L336 93L312 87Z"],
      hair: [
        [243, 300, "M134 303L250 285L301 385L283 480L254 505L216 501L188 477L135 475Z"],
        [343, 311, "M248 302L422 296L460 399L423 425L386 456L370 501L325 531L269 500L225 485Z"],
        [421, 300, "M403 283L476 316L499 386L446 404L423 449L387 450L385 357Z"],
      ],
    },
    {
      // 正后
      cut: "M48 431L154 430L174 465L201 456L207 490L199 518L239 540Q289 546 317 504L328 508L319 545L274 585L160 590L43 558Z",
      root: [323, 503, -1, 0.97],
      hips: [316, 433],
      foot: [550, 318],
      tuft: [319, 80, "M281 5H434V88L366 63L324 73L312 94L288 80Z"],
      hair: [
        [206, 296, "M72 295L237 280L300 429L295 505L209 500L195 466L163 483L82 477Z"],
        [328, 310, "M207 299L417 302L412 455L403 499L315 519L297 504L241 492L217 456Z"],
        [421, 287, "M385 286L486 299L561 324L532 478L451 516L411 500L374 465L358 402Z"],
      ],
    },
  ];
  // 以发箍下方同一段轮廓为基准，在游戏坐标中记录头部中心偏差和宽度。
  // 镜像前先做校准，正面与侧面使用相同的肩线和腰线。
  const profiles = [
    { center: -2.56, width: 32.64, target: 32.6 },
    { center: -1.86, width: 34.81, target: 33 },
    { center: 1.05, width: 40.36, target: 34.1 },
    { center: 0.52, width: 33.74, target: 32.8 },
    { center: -0.32, width: 34.21, target: 33.4 },
  ];
  // 每层只在初始化时切一次。关节处两层重合，转动时不露出背景。
  function prepare(frame, index) {
    const d = dirs[index],
      w = frame.pic.width,
      h = frame.pic.height;
    const base = document.createElement("canvas");
    base.width = w;
    base.height = h;
    const g = base.getContext("2d");
    g.drawImage(frame.pic, 0, 0);
    g.globalCompositeOperation = "destination-out";
    g.fill(new Path2D(d.cut));
    g.globalCompositeOperation = "source-over";
    function layer(source, x, y, W, H) {
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const context = canvas.getContext("2d");
      context.drawImage(source, -x, -y);
      return { canvas, context, x, y };
    }
    function piece([x, y, path], trim) {
      const q = new Path2D(path);
      const a = layer(base, 0, 0, w, h);
      a.context.globalCompositeOperation = "destination-in";
      a.context.fill(q);
      a.context.globalCompositeOperation = "source-over";
      const radius = trim || 7;
      // 用圆角的遮罩保留接缝余量。
      g.save();
      g.globalCompositeOperation = "destination-out";
      g.fill(q);
      g.restore();
      g.save();
      g.clip(q);
      g.lineWidth = radius;
      g.lineJoin = "round";
      g.lineCap = "round";
      g.globalCompositeOperation = "source-over";
      const pattern = g.createPattern(a.canvas, "no-repeat");
      g.strokeStyle = pattern;
      g.stroke(q);
      g.restore();
      return { ...a, cx: x, cy: y };
    }
    const tuft = piece(d.tuft, 5);
    const hair = d.hair.map((p) => piece(p, 17));
    const [hx, hy] = d.hips,
      [fy, fx] = d.foot;
    const [left, right] = [
      [-1, 0, fx],
      [1, fx, w],
    ].map(([sign, x1, x2]) => {
      const a = layer(base, x1, fy, x2 - x1, h - fy);
      // 背面图的鞋跟有一部分在原图中被尾柄遮住，补完脚跟和袜口。
      if (index >= 3) {
        const pen = a.context,
          mid = fx - x1 + sign * 30;
        pen.clearRect(0, 0, a.canvas.width, a.canvas.height);
        pen.fillStyle = "#211e34";
        pen.beginPath();
        pen.ellipse(mid, 13, 31, 18, 0, 0, Math.PI * 2);
        pen.fill();
        pen.fillStyle = "#383852";
        pen.beginPath();
        pen.ellipse(mid, 12, 28, 16, 0, 0, Math.PI * 2);
        pen.fill();
        pen.fillStyle = "#1c203a";
        pen.fillRect(mid - 22, 3, 44, 6);
        pen.fillStyle = "#f9f2ff";
        pen.fillRect(mid - 22, -2, 44, 7);
      }
      return { ...a, cx: fx + sign * 33, cy: fy + 1 };
    });
    g.clearRect(0, fy + 4, w, h - fy);
    const skirt = layer(base, 0, hy - 8, w, fy - hy + 12);
    g.clearRect(0, hy + 9, w, h - hy);
    // 收紧透明区域并为战斗生成小贴图，避免每帧采样整张原画。
    function cache(a) {
      let W = a.canvas.width,
        H = a.canvas.height;
      const data = a.context.getImageData(0, 0, W, H).data;
      let x0 = W,
        y0 = H,
        x1 = 0,
        y1 = 0;
      for (let j = 0; j < H; j++)
        for (let i = 0; i < W; i++) {
          if (data[(j * W + i) * 4 + 3] > 0) {
            x0 = Math.min(x0, i);
            y0 = Math.min(y0, j);
            x1 = Math.max(x1, i);
            y1 = Math.max(y1, j);
          }
        }
      W = Math.max(1, x1 - x0 + 1);
      H = Math.max(1, y1 - y0 + 1);
      const pic = document.createElement("canvas");
      pic.width = W;
      pic.height = H;
      pic.getContext("2d").drawImage(a.canvas, -x0, -y0);
      const small = document.createElement("canvas");
      const pixels = Math.ceil(frame.w * 3);
      small.width = Math.ceil((W * pixels) / w);
      small.height = Math.ceil((H * pixels) / w);
      const ctx = small.getContext("2d");
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(pic, 0, 0, small.width, small.height);
      return { pic, small, x: a.x + x0, y: a.y + y0, w: W, h: H, cx: a.cx || 0, cy: a.cy || 0 };
    }
    return {
      w,
      h,
      tuft: cache(tuft),
      hair: hair.map(cache),
      skirt: cache({ ...skirt, cx: hx, cy: hy }),
      feet: [cache(left), cache(right)],
      body: cache({ canvas: base, context: g, x: 0, y: 0 }),
    };
  }
  const parts = atlas.map(prepare);
  const drawHead = createHeadTurn(atlas, profiles);
  // 二阶阻尼弹簧。输入为玩家的世界方向，镜像转身时保留先前的速度。
  function spring() {
    return { q: 0, v: 0 };
  }
  // 按顺序控制发根、发梢、裙摆、尾根、尾柄、尾鳍、头顶发束和移动强度。
  const joints = Array.from({ length: 8 }, spring);
  let lastAimAngle = 0,
    hasAim = false,
    turn = 0,
    impulse = 0;
  function reset() {
    for (const s of joints) s.v = s.q = 0;
    lastAimAngle = turn = impulse = 0;
    hasAim = false;
  }
  function advance(dt, angle, running, firing) {
    const delta = Math.atan2(Math.sin(angle - lastAimAngle), Math.cos(angle - lastAimAngle));
    lastAimAngle = angle;
    if (hasAim) turn = Math.max(-1, Math.min(1, turn + delta * 0.59));
    hasAim = true;
    if (firing) impulse = Math.max(-1, Math.min(1, impulse + 0.58 * Math.cos(angle)));
    const speed = p.dash > 0 ? 1.65 : running ? 0.62 : 0;
    const vx = (p.dash > 0 ? p.dx : dir[0]) * speed,
      vy = (p.dash > 0 ? p.dy : dir[1]) * speed;
    const drive = vx + turn * 0.65 + impulse * 0.36;
    const step = (s, goal, w, z) => {
      s.v += dt * (w * w * (goal - s.q) - 2 * z * w * s.v);
      s.q += dt * s.v;
    };
    step(joints[0], drive, 18, 0.68);
    step(joints[1], joints[0].q, 13, 0.62);
    step(joints[2], vx * 0.9 + turn * 0.39, 23, 0.76);
    step(joints[3], vy * 0.72 + impulse * 0.2, 16, 0.6);
    step(joints[4], joints[3].q + turn * 0.64, 13, 0.59);
    step(joints[5], joints[4].q, 10, 0.63);
    step(joints[6], drive * 0.8, 21, 0.57);
    step(joints[7], Math.abs(speed), 12, 0.68);
    turn *= Math.exp(-dt * 11);
    impulse *= Math.exp(-dt * 18);
  }
  const tip = new Path2D(
    "M-11 9 Q-21 2 -33 -5 C-62 -18 -70 -48 -71 -69 Q-44 -73 -21 -59 Q-5 -50 1 -30 Q16 -48 49 -45 C43 -19 28 -9 14 4 L11 13",
  );
  const finHighlight = new Path2D(
    "M-65 -64 Q-37 -69 -22 -55 Q-41 -60 -65 -64 M7 -28 Q23 -44 43 -41 Q19 -34 7 -28",
  );
  // 尾柄由四段骨骼依次变换，用两侧法线生成连续的轮廓。
  function drawTail(g, root, t, sway, drag, fin, move) {
    g.save();
    g.translate(root[0], root[1]);
    const reach = Math.abs(root[2]);
    g.scale(root[2] > 0 ? -root[3] : root[3], root[3]);
    const x = [0],
      y = [0],
      r = [34, 29, 23, 17, 13];
    const phase = t * 3.35;
    let a = 0;
    for (let i = 0; i < 4; i++) {
      const base = [0.49, 0.05, -0.41, -1.02][i],
        len = [65, 57, 49, 42][i];
      const lag = [sway, sway, drag, fin][i];
      a = base + (0.093 + 0.034 * i + 0.044 * move) * Math.sin(phase - i * 0.72) - lag * 0.27;
      x.push(x[i] - Math.cos(a) * len * reach);
      // 身后看向镜头时，尾柄缩短而尾鳍保持宽度。
      y.push(y[i] + len * (Math.sin(a) * reach + 0.43 * (1 - reach)));
    }
    const upper = [],
      lower = [];
    for (let i = 0; i < 5; i++) {
      const left = Math.max(i - 1, 0),
        right = Math.min(i + 1, 4);
      const dx = x[right] - x[left],
        dy = y[right] - y[left],
        d = Math.hypot(dx, dy);
      upper.push([x[i] - (dy * r[i]) / d, y[i] + (dx * r[i]) / d]);
      lower.push([x[i] + (dy * r[i]) / d, y[i] - (dx * r[i]) / d]);
    }
    function contour(pts) {
      g.lineTo(...pts[0]);
      for (let i = 1; i < pts.length - 1; i++) {
        const b = pts[i],
          c = pts[i + 1];
        g.quadraticCurveTo(...b, (b[0] + c[0]) * 0.5, (b[1] + c[1]) * 0.5);
      }
      g.lineTo(...pts[pts.length - 1]);
    }
    const shade = g.createLinearGradient(0, -70, 0, 58);
    shade.addColorStop(0, "#303457");
    shade.addColorStop(0.74, "#495381");
    shade.addColorStop(1, "#808dbb");
    g.strokeStyle = "#13152c";
    g.lineWidth = 4.6;
    g.lineJoin = "round";
    g.fillStyle = shade;
    g.beginPath();
    g.moveTo(...upper[0]);
    contour(upper);
    contour(lower.slice().reverse());
    g.closePath();
    g.fill();
    g.stroke();
    g.beginPath();
    g.strokeStyle = "#a2b3de";
    g.lineWidth = 3.2;
    g.moveTo(...lower[0]);
    contour(lower.map((q) => [q[0] + 1, q[1] - 5]));
    g.stroke();
    g.translate(x[4], y[4]);
    g.rotate(-a - 1.03 + 0.16 * Math.sin(phase - 3.2) + fin * 0.15);

    g.scale(0.72 + 0.28 * reach, 0.52 + 0.48 * reach);
    g.fillStyle = "#414970";
    g.strokeStyle = "#101229";
    g.fill(tip);
    g.stroke(tip);
    g.fillStyle = "#6979a8";
    g.fill(finHighlight);
    g.restore();
  }
  const buffers = [280, 816].map((n) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = n;
    return { canvas, pen: canvas.getContext("2d") };
  });
  function layer(
    g,
    { view, side, yaw },
    angle,
    t,
    menu,
    phase,
    stride,
    hurt,
    weight = 1,
    leading = true,
  ) {
    const frame = atlas[view],
      part = parts[view],
      d = dirs[view];
    const { canvas, pen: a } = buffers[menu ? 1 : 0];
    const world = frame.w / part.w;
    const gain = canvas.width / (part.w * 1.26),
      pad = 0.13 * part.w;
    a.setTransform(1, 0, 0, 1, 0, 0);
    a.clearRect(0, 0, canvas.width, canvas.height);
    a.setTransform(gain, 0, 0, gain, pad * gain, canvas.height / 2 - (part.h * gain) / 2);
    a.imageSmoothingEnabled = true;
    a.imageSmoothingQuality = menu ? "high" : "low";
    const v = (i) => (menu ? 0 : joints[i].q);
    const k = menu ? 1 : 0.83,
      step = menu ? 0 : stride * Math.sin(phase),
      flow = t * 2.55;
    const kick = hurt ? 0.026 : 0;
    function joint(pic, angle, dx = 0, dy = 0) {
      a.save();
      a.translate(pic.cx + dx, pic.cy + dy);
      a.rotate(angle);
      a.drawImage(menu ? pic.pic : pic.small, pic.x - pic.cx, pic.y - pic.cy, pic.w, pic.h);
      a.restore();
    }
    // 鲸尾朝游动方向的反侧弯曲，经过正面和背面时沿纵深收起。
    const tail = () => {
      if (menu) return drawTail(a, d.root, t, 0, 0, 0, 0);
      const reach =
        Math.tanh(Math.cos(angle) * 2.65 - Math.sin(angle) * (0.53 + 0.14 * Math.sin(t * 2.1))) *
        side;
      const scale = (0.118 * part.w) / frame.w;
      const root = [(-frame.dx * part.w) / frame.w - 53 * reach * scale, d.root[1], -reach, scale];
      drawTail(a, root, t, v(3), v(4), v(5), v(7));
    };
    const toRear = view >= 3;
    if (!toRear) tail();
    // 两只脚交替抬起，脚根始终藏在围裙后面。
    for (let i = 0; i < 2; i++) {
      const foot = part.feet[i],
        s = view === 0 ? Math.abs(step) * 0.58 : (i ? 1 : -1) * step;
      joint(foot, s * 0.105, s * (view === 0 ? 12 : 5), -Math.max(0, s) * 10 - 2);
    }
    // 腰带固定，摆角取决于上一拍的速度。衬裙始终压在鞋子上方。
    const roll = 0.024 * Math.sin(flow - 0.8) + 0.069 * v(2) * side + step * 0.022 + kick;
    a.save();
    a.translate(d.hips[0], d.hips[1]);
    a.rotate(roll * 0.75);
    a.fillStyle = "#33344a";
    a.beginPath();
    a.ellipse(
      0,
      (d.foot[0] - d.hips[1]) * 0.52,
      view === 0 ? 56 : 80,
      (d.foot[0] - d.hips[1]) * 0.55,
      0,
      0,
      Math.PI * 2,
    );
    a.fill();
    a.restore();
    joint(part.skirt, roll + yaw * 0.026, 0, -1.6 * Math.sin(flow) ** 2);
    if (toRear) tail();
    // 头饰、脸和发束共用同一个变换，瞄准时不再单独拉伸头部。
    // 腰线高度固定，水平重心随身体实际角度连续变化，切换原画不重置。
    const shape = profiles[view];
    const sx = shape.target / shape.width;
    const waist = frame.dy + d.hips[1] * world;
    const shift = (menu ? 0.35 : Math.cos(angle) * side * 0.42) - shape.center * sx;
    const skew = (-shift * 0.38) / (waist + 15.7);
    a.save();
    a.translate(-frame.dx / world, d.hips[1]);
    a.transform(sx, 0, skew, 0.95, (shift * 0.62) / world, 0);
    a.translate(frame.dx / world, -d.hips[1]);
    joint(part.body, 0);
    for (let i = 0; i < part.hair.length; i++) {
      const strand = part.hair[i],
        wave = flow - 0.95 * i;
      const bend = (0.6 * v(0) + 0.4 * v(1)) * side;
      joint(
        strand,
        k * (0.039 * Math.sin(wave) + 0.012 * Math.sin(wave * 1.77)) +
          bend * (i === 1 ? 0.074 : 0.103) +
          kick,
        0,
        -3 * v(3) - 1.9 * Math.sin(wave - 0.55),
      );
    }
    joint(part.tuft, 0.068 * Math.sin(flow + 0.42) + v(6) * side * 0.145 + kick);
    a.restore();
    g.save();
    // 保持头部轮廓不透明，只有裙摆与脚步在两个方向之间渐变。
    if (weight < 1) {
      a.save();
      const fade = a.createLinearGradient(0, d.hips[1] - 16, 0, d.hips[1] + 20);
      fade.addColorStop(0, leading ? "transparent" : "black");
      fade.addColorStop(1, "rgba(0,0,0," + (1 - weight) + ")");
      a.globalCompositeOperation = "destination-out";
      a.fillStyle = fade;
      a.fillRect(-part.w, -part.h, part.w * 3, part.h * 3);
      a.restore();
    }
    g.scale(side, 1);
    g.drawImage(
      canvas,
      frame.dx - pad * world,
      frame.dy - ((canvas.height / gain - part.h) * world) / 2,
      (canvas.width / gain) * world,
      (canvas.height / gain) * world,
    );
    g.restore();
  }
  // 换原画时只混合身体，枪和两只手始终只绘制一次。
  const blend = document.createElement("canvas");
  blend.width = blend.height = 288;
  const b = blend.getContext("2d");
  b.setTransform(3, 0, 0, 3, 144, 144);
  const mask = b.createLinearGradient(0, 4.4, 0, 8.6);
  mask.addColorStop(0, "black");
  mask.addColorStop(1, "transparent");
  function paint(g, state, t, menu, phase, stride, hurt) {
    if (menu) return layer(g, { view: 1, side: 1, yaw: 0 }, 0, t, true, phase, stride, hurt);
    const draw = (target, frame, weight, leading) =>
      layer(
        target,
        state.orientation(frame, state.body),
        state.body,
        t,
        false,
        phase,
        stride,
        hurt,
        weight,
        leading,
      );

    b.clearRect(-48, -48, 96, 96);
    b.save();
    const f = state.mix * state.mix * (3 - 2 * state.mix);
    if (f < 1) draw(b, state.from, 1 - f, f < 0.5);
    b.globalCompositeOperation = "lighter";
    draw(b, state.frame, f, f >= 0.5);
    b.globalCompositeOperation = "destination-out";
    b.fillStyle = mask;
    b.fillRect(-48, -48, 96, 60);
    b.globalCompositeOperation = "lighter";
    drawHead(b, state.head, 0.05 * Math.sin(t * 2.55 + 0.42) + joints[6].q * 0.1);

    b.restore();
    g.drawImage(blend, -48, -48, 96, 96);
  }
  return { paint, advance, reset };
}
