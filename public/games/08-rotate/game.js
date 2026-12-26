import { rotate as rotateStage } from "../stages/puzzles.js";
// game.js
(() => {
  "use strict";
  const api = tt;
  const canvas = api.createCanvas();
  const ctx = canvas.getContext("2d");
  const WIDTH = 390;
  const HEIGHT = 642;
  const ART_SIZE = 360;
  const ROWS = 3;
  const { moveLimit: MOVE_LIMIT, angles: initialAngles, links } = rotateStage(tt.stage);
  const coupled = links.filter(index => index >= 0).length;
  const BOARD = { x: 24, y: 220, size: 342, gap: 5 };
  const TILE_SIZE = (BOARD.size - BOARD.gap * (ROWS - 1)) / ROWS;
  const START = { x: 24, y: 552, w: 342, h: 61 };
  const REPLAY = { x: 24, y: 580, w: 342, h: 52 };
  const COLOR = {
    cream: "#f8edcf",
    soft: "#bdceca",
    aqua: "#a9e0ca",
    gold: "#f7cb80",
    ink: "#132c33",
    panel: "#192f37",
    edge: "#3c555a"
  };
  const tiles = initialAngles.map((_, index) => ({
    x: BOARD.x + index % ROWS * (TILE_SIZE + BOARD.gap),
    y: BOARD.y + Math.floor(index / ROWS) * (TILE_SIZE + BOARD.gap),
    w: TILE_SIZE,
    h: TILE_SIZE
  }));
  let phase = "ready";
  let round = 0;
  let angles = [];
  let moves = 0;
  let press = null;
  let layout;
  function correctTiles() {
    return angles.filter((angle) => angle === 0).length;
  }
  function getState() {
    return {
      phase,
      round,
      correctTiles: correctTiles(),
      totalTiles: tiles.length,
      moves,
      movesLeft: MOVE_LIMIT - moves
    };
  }
  function reportState(event, tile) {
    console.info("[rotate-state] " + JSON.stringify({ event, tile, ...getState() }));
  }
  function startRound() {
    tt.startStage();
    angles = initialAngles.slice();
    round += 1;
    moves = 0;
    phase = "playing";
  }
  function rotateTile(index) {
    angles[index] = (angles[index] + 1) % 4;
    if (links[index] >= 0) angles[links[index]] = (angles[links[index]] + 1) % 4;
    moves += 1;
    if (correctTiles() === tiles.length) phase = "won";
    else if (moves === MOVE_LIMIT) phase = "lost";
    if (phase !== "playing") tt.finishStage(phase === "won");
  }
  function roundedPath(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
  function box(x, y, w, h, r, fill, stroke2, lineWidth = 1) {
    roundedPath(x, y, w, h, r);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke2) {
      ctx.strokeStyle = stroke2;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }
  function label(value, x, y, size, fill, weight = 500, align = "left") {
    ctx.font = `${weight} ${size}px sans-serif`;
    ctx.fillStyle = fill;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(value, x, y);
  }
  function circle(x, y, r, fill) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function polygon(fill, points) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function stroke(fill, width, points) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
    ctx.strokeStyle = fill;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  }
  function gradient(x1, y1, x2, y2, first, last) {
    const paint = ctx.createLinearGradient(x1, y1, x2, y2);
    paint.addColorStop(0, first);
    paint.addColorStop(1, last);
    return paint;
  }
  function cloud(x, y, w, h, fill) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + w * 0.17, y - h, x + w * 0.31, y - h * 0.39, x + w * 0.44, y - h * 0.62);
    ctx.bezierCurveTo(x + w * 0.63, y - h * 1.34, x + w * 0.69, y - h * 0.46, x + w, y);
    ctx.bezierCurveTo(x + w * 0.71, y + h * 0.29, x + w * 0.24, y + h * 0.2, x, y);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function wave(x, y, width, lift, fill, thickness) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.bezierCurveTo(x + width * 0.31, y + lift, x + width * 0.58, y - lift, x + width, y - lift * 0.3);
    ctx.strokeStyle = fill;
    ctx.lineWidth = thickness;
    ctx.lineCap = "round";
    ctx.stroke();
  }
  function bird(x, y, size) {
    ctx.beginPath();
    ctx.moveTo(x - size, y);
    ctx.quadraticCurveTo(x - size * 0.36, y - size * 0.47, x, y + size * 0.2);
    ctx.quadraticCurveTo(x + size * 0.65, y - size * 0.55, x + size, y - size * 0.24);
    ctx.strokeStyle = "#173d49";
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }
  function drawArtwork() {
    ctx.fillStyle = gradient(20, 0, 230, 214, "#2a4f68", "#83a4a1");
    ctx.fillRect(0, 0, ART_SIZE, ART_SIZE);
    circle(80, 77, 50, "#8da9a2");
    circle(80, 77, 42, "#f8d692");
    cloud(6, 112, 177, 22, "#547e88");
    cloud(-22, 129, 185, 12, "#e7bda2");
    cloud(124, 60, 116, 10, "#85a4a1");
    cloud(246, 75, 135, 9, "#739694");
    cloud(250, 200, 134, 18, "#dfbb9d");
    cloud(-31, 204, 159, 14, "#bfd0b7");
    polygon(gradient(220, 151, 360, 106, "#fee5a8", "rgba(243, 205, 141, .14)"), [
      [216, 146],
      [360, 90],
      [360, 157],
      [216, 154]
    ]);
    polygon("rgba(255, 240, 189, .45)", [[217, 148], [360, 112], [360, 126], [217, 151]]);
    bird(37, 168, 12);
    bird(63, 156, 8);
    bird(317, 177, 12);
    bird(337, 167, 8);
    polygon("#6c8586", [[0, 235], [28, 217], [51, 222], [77, 210], [112, 223], [145, 237], [0, 247]]);
    polygon("#4f7580", [[190, 238], [233, 228], [263, 212], [285, 226], [322, 213], [360, 223], [360, 246]]);
    ctx.fillStyle = gradient(0, 229, 97, 360, "#417e86", "#204e64");
    ctx.fillRect(0, 231, ART_SIZE, 129);
    wave(8, 252, 163, 7, "#b7cfb5", 2);
    wave(96, 275, 109, 9, "#eba981", 3);
    wave(-31, 309, 180, 19, "#78afac", 6);
    wave(18, 321, 138, 17, "#d8d6ae", 2.4);
    wave(57, 347, 136, 19, "#78a3a7", 4);
    wave(2, 359, 183, 16, "#d7d5af", 2);
    polygon("#173a45", [
      [131, 360],
      [151, 333],
      [179, 320],
      [174, 307],
      [211, 296],
      [230, 275],
      [269, 264],
      [299, 245],
      [321, 242],
      [360, 210],
      [360, 360]
    ]);
    polygon("#315960", [
      [140, 348],
      [179, 320],
      [216, 312],
      [233, 291],
      [271, 276],
      [296, 260],
      [332, 253],
      [360, 230],
      [360, 258],
      [323, 278],
      [298, 275],
      [264, 300],
      [234, 307],
      [207, 331]
    ]);
    polygon("#527570", [
      [169, 322],
      [174, 307],
      [211, 296],
      [230, 275],
      [269, 264],
      [299, 245],
      [321, 242],
      [360, 210],
      [360, 232],
      [326, 257],
      [294, 260],
      [265, 278],
      [233, 288],
      [210, 309]
    ]);
    polygon("#d69d70", [[156, 299], [174, 284], [234, 280], [256, 294], [230, 303], [176, 304]]);
    polygon("#243d46", [[168, 297], [180, 166], [219, 166], [234, 292], [223, 300]]);
    polygon("#f7d8a6", [[172, 294], [184, 170], [216, 170], [229, 292], [215, 297]]);
    polygon("#db8a69", [[179, 222], [220, 212], [224, 242], [176, 253]]);
    polygon("#bc6e5a", [[207, 171], [216, 170], [229, 292], [215, 297]]);
    polygon("#244754", [[195, 291], [195, 271], [205, 268], [213, 272], [214, 295], [205, 296]]);
    box(197, 187, 9, 17, 2, "#274952");
    box(176, 136, 48, 32, 4, "#264652");
    box(182, 139, 36, 21, 3, "#ffda8f");
    box(194, 139, 3, 21, 1, "#be775c");
    box(206, 139, 3, 21, 1, "#be775c");
    polygon("#9d534c", [[167, 139], [200, 111], [232, 130], [235, 139]]);
    polygon("#e59270", [[169, 135], [200, 111], [224, 128], [196, 124]]);
    stroke("#f1bd82", 2, [[200, 112], [200, 105]]);
    circle(200, 105, 2.6, "#f7d8a3");
    box(168, 163, 65, 9, 3, "#193947");
    box(170, 163, 61, 2, 1, "#e3a778");
    stroke("#a7a884", 2.6, [[260, 337], [274, 324], [302, 317], [322, 298], [360, 285]]);
    stroke("#416e6d", 2, [[277, 352], [295, 343], [322, 344], [343, 332], [361, 328]]);
    for (const [x, y, h] of [[280, 281, 12], [303, 268, 10], [332, 268, 15], [347, 251, 11], [265, 284, 9]]) {
      stroke("#abc09b", 1.4, [[x - 5, y - h + 4], [x, y], [x + 1, y - h], [x, y], [x + 6, y - h + 5]]);
    }
    ctx.beginPath();
    for (let index = 1; index <= 390; index += 1) {
      const x = (index * index * 83 + index * 13) % 359;
      const y = (index * 233 + index % 17 * 47) % 359;
      ctx.rect(x, y, index % 7 === 0 ? 2 : 1, 1);
    }
    ctx.fillStyle = "rgba(255, 241, 198, .18)";
    ctx.fill();
  }
  function artworkAt(x, y, size) {
    ctx.save();
    roundedPath(x, y, size, size, 9);
    ctx.clip();
    ctx.translate(x, y);
    ctx.scale(size / ART_SIZE, size / ART_SIZE);
    drawArtwork();
    ctx.restore();
  }
  function drawBackdrop() {
    ctx.beginPath();
    ctx.arc(371, 25, 71, 0, Math.PI * 2);
    ctx.moveTo(460, 25);
    ctx.arc(371, 25, 89, 0, Math.PI * 2);
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(255, 255, 255, .08)";
    ctx.stroke();
    for (const [x, y] of [[339, 14], [350, 38], [367, 24], [377, 54], [304, 21]]) {
      circle(x, y, 1.5, "rgba(247, 203, 128, .47)");
    }
  }
  function drawAction(area, value, kind) {
    const { x, y, w, h } = area;
    const held = press && press.target === kind;
    box(x, y + 4, w, h, 14, "#96683c");
    box(x, y + (held ? 3 : 0), w, h, 14, held ? "#eebd70" : COLOR.gold);
    label(value, x + w / 2, y + h / 2 + (held ? 3 : 0), 21, COLOR.ink, 800, "center");
    const iconY = y + h / 2 + (held ? 3 : 0);
    stroke(COLOR.ink, 2, [[x + w - 43, iconY], [x + w - 25, iconY]]);
    stroke(COLOR.ink, 2, [[x + w - 32, iconY - 6], [x + w - 25, iconY], [x + w - 32, iconY + 6]]);
  }
  function drawHome() {
    label("旋转拼图", 24, 44, 43, COLOR.cream, 800);
    label("点一下转 90°，在 " + MOVE_LIMIT + " 步内复原图案", 26, 84, 17, COLOR.soft, 600);
    box(24, 114, 342, 411, 16, "#f3e7cb");
    artworkAt(34, 124, 322);
    label("月湾灯塔", 40, 484, 27, "#203940", 800);
    label(coupled ? coupled + " 个联动块" : "9 块拼图", 348, 487, 16, "#45615f", 700, "right");
    drawAction(START, "开始拼图", "start");
  }
  function drawProgress() {
    const count = correctTiles();
    box(24, 60, 342, 128, 15, COLOR.panel, COLOR.edge);
    artworkAt(250, 70, 98);
    label("目标图案", 299, 178, 14, COLOR.cream, 700, "center");
    if (phase === "playing") {
      label("已转正", 41, 82, 15, COLOR.soft, 700);
      label(`${count} / ${tiles.length}`, 41, 111, 31, COLOR.cream, 800);
      box(41, 134, 176, 5, 2.5, "#354d50");
      if (count > 0) box(41, 134, 176 * count / tiles.length, 5, 2.5, COLOR.aqua);
      const remaining = MOVE_LIMIT - moves;
      label(`剩余 ${remaining} 步`, 41, 164, 18, remaining <= 5 ? COLOR.gold : COLOR.soft, 700);
    } else {
      const won = phase === "won";
      label(won ? "拼图完成！" : "步数用完了", 41, 100, 26, won ? COLOR.aqua : COLOR.gold, 800);
      label(`转正 ${count} / ${tiles.length} 块`, 41, 136, 17, COLOR.cream, 700);
      label(`用了 ${moves} 步`, 41, 163, 16, COLOR.soft, 700);
    }
  }
  function drawTile(tile, index) {
    const { x, y, w } = tile;
    const sourceSize = ART_SIZE / ROWS;
    const correct = angles[index] === 0;
    ctx.save();
    roundedPath(x, y, w, w, 7);
    ctx.clip();
    ctx.translate(x + w / 2, y + w / 2);
    ctx.rotate(angles[index] * Math.PI / 2);
    ctx.scale(w / sourceSize, w / sourceSize);
    ctx.translate(-(index % ROWS + 0.5) * sourceSize, -(Math.floor(index / ROWS) + 0.5) * sourceSize);
    drawArtwork();
    ctx.restore();
    if (links[index] >= 0) {
      box(x + 6, y + 6, 26, 26, 7, COLOR.ink, COLOR.gold);
      label(links[index] === index + 1 ? "→" : "↓", x + 19, y + 19, 20, COLOR.gold, 850, "center");
    }
    const held = press && press.target === index;
    if (held || correct) box(x + 1, y + 1, w - 2, w - 2, 7, null, held ? COLOR.gold : COLOR.aqua, 2);
    if (correct) {
      const cx = x + w - 15;
      const cy = y + w - 15;
      circle(cx, cy, 10, COLOR.aqua);
      stroke(COLOR.ink, 2.2, [[cx - 4, cy], [cx - 1, cy + 3], [cx + 5, cy - 4]]);
    }
  }
  function drawGame() {
    label("旋转拼图", 24, 28, 30, COLOR.cream, 800);
    box(279, 12, 87, 31, 15, "#172e37", COLOR.edge);
    label(coupled ? `联动 ${coupled} 块` : "单块旋转", 322.5, 28, 15, COLOR.cream, 700, "center");
    drawProgress();
    label(phase === "playing" ? (coupled ? "箭头所指的邻块会跟着转 90°" : "点一块，顺时针转 90°") : "月湾灯塔", 24, 204, 16, COLOR.cream, 700);
    box(BOARD.x - 5, BOARD.y - 5, BOARD.size + 10, BOARD.size + 10, 12, "#0c2029", COLOR.edge);
    if (phase === "won") artworkAt(BOARD.x, BOARD.y, BOARD.size);
    else tiles.forEach(drawTile);
    if (phase === "playing") {
      circle(122, 606, 9, COLOR.aqua);
      stroke(COLOR.ink, 2, [[118, 606], [121, 609], [126, 602]]);
      label("图块转正会亮起勾标", 139, 606, 15, COLOR.soft, 600);
    } else {
      drawAction(REPLAY, "再来一局", "replay");
    }
  }
  function draw() {
    const { x, y, scale, width, height } = layout;
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    ctx.fillStyle = gradient(0, 0, width * 0.8, height, "#25414b", "#0b1d28");
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    drawBackdrop();
    if (phase === "ready") drawHome();
    else drawGame();
    ctx.restore();
  }
  function resize() {
    const info = typeof api.getWindowInfo === "function" ? api.getWindowInfo() : api.getSystemInfoSync();
    const width = info.windowWidth || info.screenWidth;
    const height = info.windowHeight || info.screenHeight;
    const ratio = Math.min(3, Math.max(1, info.pixelRatio || 1));
    const menu = typeof api.getMenuButtonBoundingClientRect === "function" ? api.getMenuButtonBoundingClientRect() : null;
    const safe = info.safeArea || {};
    const top = Math.max(8, safe.top || 0, menu && menu.bottom || 0) + 6;
    const bottom = Math.min(height - 8, safe.bottom || height);
    const side = safe.left || 0;
    const right = safe.right || width;
    const availableHeight = Math.max(1, bottom - top);
    const availableWidth = Math.max(1, right - side);
    const scale = Math.min(availableWidth / WIDTH, availableHeight / HEIGHT);
    layout = {
      width,
      height,
      scale,
      x: side + (availableWidth - WIDTH * scale) / 2,
      y: top + (availableHeight - HEIGHT * scale) * 0.42
    };
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    press = null;
    draw();
  }
  function touchPoint(touch) {
    const x = [touch.clientX, touch.screenX, touch.pageX, touch.x].find(Number.isFinite);
    const y = [touch.clientY, touch.screenY, touch.pageY, touch.y].find(Number.isFinite);
    return { x: (x - layout.x) / layout.scale, y: (y - layout.y) / layout.scale };
  }
  function inside(point, area) {
    return point.x >= area.x && point.x < area.x + area.w && point.y >= area.y && point.y < area.y + area.h;
  }
  function targetAt(point) {
    if (phase === "ready") return inside(point, START) ? "start" : null;
    if (phase !== "playing") return inside(point, REPLAY) ? "replay" : null;
    const index = tiles.findIndex((tile) => inside(point, tile));
    return index === -1 ? null : index;
  }
  api.onTouchStart((event) => {
    if (press) return;
    const touches = event.touches || event.changedTouches;
    if (!touches || touches.length !== 1) return;
    const touch = touches[0];
    const point = touchPoint(touch);
    const target = targetAt(point);
    if (target === null) return;
    press = { target, point, id: touch.identifier };
    draw();
  });
  api.onTouchEnd((event) => {
    if (!press) return;
    const touch = Array.from(event.changedTouches || []).find((item) => press.id == null || item.identifier === press.id);
    if (!touch) return;
    const point = touchPoint(touch);
    const { target, point: start } = press;
    press = null;
    if (targetAt(point) === target && Math.hypot(point.x - start.x, point.y - start.y) < 26) {
      if (typeof target === "number") rotateTile(target);
      else startRound();
      reportState(typeof target === "number" ? "rotate" : target, typeof target === "number" ? target : void 0);
    }
    draw();
  });
  if (typeof api.onTouchCancel === "function") api.onTouchCancel(() => {
    press = null;
    draw();
  });
  if (typeof api.onHide === "function") api.onHide(() => {
    press = null;
  });
  if (typeof api.onShow === "function") api.onShow(resize);
  if (typeof api.onWindowResize === "function") api.onWindowResize(resize);
  const runtime = typeof globalThis === "object" ? globalThis : GameGlobal;
  runtime.__gameAutomation__ = Object.freeze({ getState });
  resize();
  reportState("ready");
})();
