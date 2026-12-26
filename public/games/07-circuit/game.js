import { circuit } from "../stages/puzzles.js";
// game.js
(function() {
  "use strict";
  const api = tt;
  const canvas = api.createCanvas();
  const ctx = canvas.getContext("2d");
  const WIDTH = 390;
  const HEIGHT = 654;
  const SIZE = 5;
  const CELL = 64;
  const BOARD_X = 35;
  const BOARD_Y = 258;
  const { solved: SOLVED, scramble, counterclockwise, moveLimit: MAX_MOVES } = circuit(tt.stage);
  const RESTART = { x: 62, y: 442, width: 266, height: 52 };
  const N = 1;
  const E = 2;
  const S = 4;
  const W = 8;
  const DIRECTIONS = [
    { port: N, opposite: S, dx: 0, dy: -1 },
    { port: E, opposite: W, dx: 1, dy: 0 },
    { port: S, opposite: N, dx: 0, dy: 1 },
    { port: W, opposite: E, dx: -1, dy: 0 }
  ];
  const SOURCE = 22;
  const SIGNS = [
    { index: 0, name: "串串", color: "#ff8d98", dark: "#5e343e", symbol: "skewer" },
    { index: 2, name: "煎饼", color: "#ffd078", dark: "#624c34", symbol: "pancake" },
    { index: 4, name: "果茶", color: "#78edce", dark: "#2f564d", symbol: "tea" }
  ];
  const COLOR = {
    text: "#fcf3df",
    soft: "#b9b8ce",
    amber: "#ffcd6f",
    live: "#ffc467",
    core: "#fff0b9",
    cold: "#546486",
    steel: "#7b8cac",
    border: "#434663",
    plate: "#20243b",
    rim: "#111427",
    surface: "#15182c",
    ink: "#302033"
  };
  let state;
  let view;
  let pressed = null;
  let animation = null;
  let drawQueued = false;
  function rotate(mask, turns = 1) {
    return (mask << turns | mask >>> 4 - turns) & 15;
  }
  function findPower(tiles) {
    const powered = /* @__PURE__ */ new Set();
    if (!(tiles[SOURCE] & S)) return powered;
    const queue = [SOURCE];
    powered.add(SOURCE);
    for (let head = 0; head < queue.length; head++) {
      const index = queue[head];
      const col = index % SIZE;
      const row = Math.floor(index / SIZE);
      for (const { port, opposite, dx, dy } of DIRECTIONS) {
        const x = col + dx;
        const y = row + dy;
        if (!(tiles[index] & port) || x < 0 || x >= SIZE || y < 0 || y >= SIZE) continue;
        const next = y * SIZE + x;
        if (!(tiles[next] & opposite) || powered.has(next)) continue;
        powered.add(next);
        queue.push(next);
      }
    }
    return powered;
  }
  function updatePower() {
    state.powered = findPower(state.tiles);
    state.litSigns = SIGNS.filter(({ index }) => state.powered.has(index) && state.tiles[index] & N);
  }
  function startRound(round) {
    tt.startStage();
    state = {
      phase: "playing",
      round,
      moves: 0,
      tiles: SOLVED.map((mask, index) => rotate(mask, counterclockwise.includes(index) ? scramble[index] : (4 - scramble[index]) % 4))
    };
    animation = null;
    updatePower();
    requestDraw();
    reportState(round === 1 ? "start" : "restart");
  }
  function turnTile(index) {
    const now = Date.now();
    const priorAngle = animation && animation.index === index ? animationAngle(now) : 0;
    const reverse = counterclockwise.includes(index);
    state.tiles[index] = rotate(state.tiles[index], reverse ? 3 : 1);
    state.moves++;
    updatePower();
    if (state.litSigns.length === SIGNS.length) state.phase = "won";
    else if (state.moves === MAX_MOVES) state.phase = "lost";
    if (state.phase !== "playing") tt.finishStage(state.phase === "won");
    animation = { index, start: now, angle: priorAngle + (reverse ? 1 : -1) * Math.PI / 2 };
    requestDraw();
    reportState("turn", index);
  }
  function centerX(index) {
    return BOARD_X + (index % SIZE + 0.5) * CELL;
  }
  function centerY(index) {
    return BOARD_Y + (Math.floor(index / SIZE) + 0.5) * CELL;
  }
  function animationAngle(now) {
    const remaining = Math.max(0, 1 - (now - animation.start) / 145);
    return animation.angle * remaining * remaining;
  }
  function resize() {
    const info = typeof api.getWindowInfo === "function" ? api.getWindowInfo() : api.getSystemInfoSync();
    const width = info.windowWidth || info.screenWidth;
    const height = info.windowHeight || info.screenHeight;
    const capsule = typeof api.getMenuButtonBoundingClientRect === "function" ? api.getMenuButtonBoundingClientRect() : null;
    const safeTop = info.safeArea && info.safeArea.top || 0;
    const safeBottom = info.safeArea && info.safeArea.bottom || height;
    const top = Math.max(15, safeTop + 8, (capsule && capsule.bottom || 0) + 8);
    const bottom = Math.max(12, height - safeBottom + 8);
    const room = Math.max(1, height - top - bottom);
    const scale = Math.min(width / WIDTH, room / HEIGHT);
    view = { width, height, scale, x: (width - WIDTH * scale) / 2, y: top + (room - HEIGHT * scale) * 0.4 };
    const density = Math.min(3, Math.max(1, info.pixelRatio || 1));
    canvas.width = Math.round(width * density);
    canvas.height = Math.round(height * density);
    pressed = null;
    requestDraw();
  }
  function requestDraw() {
    if (drawQueued) return;
    drawQueued = true;
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(draw);
    else setTimeout(draw, 16);
  }
  function rect(x, y, width, height, radius, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  function line(points, color, width) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function dot(x, y, radius, color) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function text(value, x, y, size, color, weight = 600, align = "left") {
    ctx.font = weight + " " + size + "px sans-serif";
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(value, x, y);
  }
  function lightning(x, y, fill) {
    ctx.beginPath();
    ctx.moveTo(x + 1, y - 11);
    ctx.lineTo(x - 8, y + 1);
    ctx.lineTo(x - 1, y + 1);
    ctx.lineTo(x - 3, y + 11);
    ctx.lineTo(x + 8, y - 2);
    ctx.lineTo(x + 1, y - 2);
    ctx.lineTo(x + 3, y - 11);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function backdrop() {
    const sky = ctx.createLinearGradient(0, 0, 0, view.height);
    sky.addColorStop(0, "#171830");
    sky.addColorStop(0.44, "#2e2242");
    sky.addColorStop(1, "#151527");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, view.width, view.height);
  }
  function header() {
    rect(26, 8, 44, 44, 13, "#3b304c", "#634663");
    lightning(48, 30, COLOR.amber);
    text("给夜市送电", 83, 31, 36, COLOR.text, 850);
    const tip = counterclockwise.length ? "蓝格逆时针，其他格顺时针转 90°" : "点线路格转 90°，给三块招牌送电";
    text(tip, 27, 77, 18, COLOR.soft);
    rect(26, 103, 338, 57, 13, "#211c35", "#4a3c57");
    line([[201, 115], [201, 148]], "#544761", 1);
    text("招牌通电", 43, 122, 14, COLOR.soft);
    text("剩余步数", 221, 122, 14, COLOR.soft);
    SIGNS.forEach((sign, index) => {
      const lit = state.litSigns.includes(sign);
      dot(49 + index * 15, 142, 4.5, lit ? sign.color : sign.dark);
    });
    text(state.litSigns.length + " / " + SIGNS.length, 181, 133, 24, COLOR.text, 800, "right");
    const left = MAX_MOVES - state.moves;
    text(String(left), 343, 133, 27, left <= 4 ? "#ff929b" : COLOR.amber, 800, "right");
  }
  function street() {
    const buildings = [
      [0, 211, 41],
      [40, 201, 49],
      [88, 217, 29],
      [116, 210, 40],
      [155, 221, 61],
      [213, 214, 64],
      [275, 219, 47],
      [321, 206, 35],
      [354, 195, 36]
    ];
    for (const [x, y, width] of buildings) {
      ctx.fillStyle = "#211a32";
      ctx.fillRect(x, y, width, BOARD_Y - y + 4);
      ctx.fillStyle = "#3c2e45";
      ctx.fillRect(x + 6, y + 8, 4, 7);
      ctx.fillRect(x + width - 11, y + 8, 4, 7);
    }
    const stringY = (x) => 168 + 11 * Math.sin(x / WIDTH * Math.PI);
    ctx.beginPath();
    ctx.moveTo(0, stringY(0));
    ctx.quadraticCurveTo(195, 190, WIDTH, stringY(WIDTH));
    ctx.strokeStyle = "#6e5269";
    ctx.lineWidth = 1;
    ctx.stroke();
    for (let x = 20; x < WIDTH; x += 25) {
      const y = stringY(x) + 4;
      line([[x, y - 3], [x, y + 1]], "#78637b", 1);
      dot(x, y + 3, 2.4, state.phase === "won" ? COLOR.amber : "#81677a");
    }
  }
  function signSymbol(symbol, color) {
    if (symbol === "skewer") {
      line([[-9, 10], [9, -10]], color, 2);
      for (let i = -1; i <= 1; i++) dot(i * 5, -i * 5, 3.8, color);
    } else if (symbol === "pancake") {
      line([[-10, -5], [10, -5], [1, 9], [-10, -5]], color, 1.7);
      line([[-5, -1], [5, -1]], color, 1.6);
      dot(0, 2, 1.1, color);
    } else {
      line([[-8, -4], [8, -4], [6, 9], [-6, 9], [-8, -4]], color, 1.7);
      line([[0, -4], [3, -10], [8, -10]], color, 1.7);
      dot(-2, 4, 1.5, color);
      dot(3, 5, 1.5, color);
    }
  }
  function connector(x, y1, y2, powered) {
    line([[x, y1], [x, y2]], "#111426", 17);
    line([[x, y1], [x, y2]], powered ? COLOR.live : COLOR.cold, 9);
    line([[x, y1], [x, y2]], powered ? COLOR.core : COLOR.steel, 2);
  }
  function drawSign(sign) {
    const x = centerX(sign.index);
    const lit = state.litSigns.includes(sign);
    connector(x, 235, BOARD_Y, lit);
    rect(x - 48, 192, 96, 53, 9, "#131426", "#49394e");
    if (lit) {
      ctx.save();
      ctx.shadowBlur = 15;
      ctx.shadowColor = sign.color;
      rect(x - 44, 195, 88, 43, 6, "#252237", sign.color);
      ctx.restore();
    } else {
      rect(x - 44, 195, 88, 43, 6, "#262137", sign.dark);
    }
    const color = lit ? sign.color : "#bcb0c6";
    ctx.save();
    ctx.translate(x - 28, 217);
    signSymbol(sign.symbol, color);
    ctx.restore();
    text(sign.name, x - 11, 217, 20, color, 750);
    dot(x + 36, 202, 2, lit ? sign.color : sign.dark);
    for (let i = 0; i < 8; i++) {
      rect(x - 45 + i * 11.5, 239, 10.5, 6, 2, i % 2 === 0 ? sign.dark : "#463750");
    }
  }
  function drawTile(index, now) {
    const x = centerX(index);
    const y = centerY(index);
    const mask = state.tiles[index];
    const powered = state.powered.has(index);
    const turning = animation && animation.index === index;
    const reverse = counterclockwise.includes(index);
    rect(
      x - 30,
      y - 30,
      60,
      60,
      8,
      reverse ? "#18476c" : mask ? COLOR.plate : COLOR.surface,
      turning ? COLOR.amber : reverse ? "#75d7ff" : mask ? COLOR.border : "#2b2f49"
    );
    if (!mask) {
      line([[x - 3, y], [x + 3, y]], "#343955", 1.5);
      return;
    }
    if (reverse) {
      const ink = "#b6eeff";
      ctx.beginPath();
      ctx.arc(x - 18, y - 18, 6, Math.PI * 0.75, -Math.PI * 0.9, true);
      ctx.lineWidth = 2;
      ctx.strokeStyle = ink;
      ctx.stroke();
      line([[x - 25, y - 24], [x - 24, y - 19], [x - 19, y - 20]], ink, 2);
    } else dot(x - 23, y - 23, 1.8, "#5a5b79");
    dot(x + 23, y + 23, 1.8, "#5a5b79");
    ctx.save();
    ctx.translate(x, y);
    if (turning) ctx.rotate(animationAngle(now));
    for (const { port, dx, dy } of DIRECTIONS) {
      if (!(mask & port)) continue;
      line([[0, 0], [dx * 29, dy * 29]], "#111627", 17);
      line([[0, 0], [dx * 28, dy * 28]], powered ? COLOR.live : COLOR.cold, 10);
      line([[0, 0], [dx * 30, dy * 30]], powered ? COLOR.core : COLOR.steel, 2.5);
      line(
        [[dx * 28 - dy * 6, dy * 28 + dx * 6], [dx * 28 + dy * 6, dy * 28 - dx * 6]],
        powered ? COLOR.core : "#8895b2",
        3
      );
    }
    dot(0, 0, 9, powered ? "#9d5e35" : "#34445f");
    dot(0, 0, 5.5, powered ? COLOR.core : "#9ba9c2");
    ctx.restore();
  }
  function drawJoins() {
    const turning = animation ? animation.index : -1;
    for (const [index, mask] of state.tiles.entries()) {
      if (index === turning) continue;
      const x = centerX(index);
      const y = centerY(index);
      const color = state.powered.has(index) ? COLOR.core : COLOR.steel;
      if (mask & E && index % SIZE < SIZE - 1 && index + 1 !== turning && state.tiles[index + 1] & W) {
        line([[x + 29, y], [x + 35, y]], color, 3);
      }
      if (mask & S && index < SIZE * (SIZE - 1) && index + SIZE !== turning && state.tiles[index + SIZE] & N) {
        line([[x, y + 29], [x, y + 35]], color, 3);
      }
    }
  }
  function panel(now) {
    rect(24, 249, 342, 340, 16, COLOR.rim, "#52435d");
    for (const [index] of state.tiles.entries()) drawTile(index, now);
    drawJoins();
    SIGNS.forEach(drawSign);
    connector(centerX(SOURCE), BOARD_Y + CELL * SIZE, 607, state.powered.has(SOURCE));
    rect(135, 595, 120, 45, 12, "#34273e", "#805967");
    dot(159, 617, 13, COLOR.amber);
    ctx.save();
    ctx.translate(159, 617);
    ctx.scale(0.75, 0.75);
    lightning(0, 0, COLOR.ink);
    ctx.restore();
    text("电源", 181, 617, 19, COLOR.text, 750);
    dot(239, 617, 3.5, COLOR.amber);
  }
  function result() {
    const won = state.phase === "won";
    rect(26, 260, 338, 317, 11, "rgba(13, 14, 28, 0.67)");
    rect(44, 319, 302, 194, 19, "#25203a", won ? "#bd8f53" : "#7a596f");
    text(won ? "夜市亮起来了" : "送电未完成", 195, 366, 32, COLOR.text, 850, "center");
    text(state.litSigns.length + " / " + SIGNS.length + " 块招牌通电", 195, 405, 19, COLOR.soft, 650, "center");
    rect(RESTART.x, RESTART.y, RESTART.width, RESTART.height, 12, COLOR.amber);
    text("再来一局", 195, 468, 22, COLOR.ink, 800, "center");
  }
  function draw() {
    drawQueued = false;
    if (!state || !view) return;
    const now = Date.now();
    if (animation && animationAngle(now) === 0) animation = null;
    const px = canvas.width / view.width;
    const py = canvas.height / view.height;
    ctx.setTransform(px, 0, 0, py, 0, 0);
    backdrop();
    ctx.translate(view.x, view.y);
    ctx.scale(view.scale, view.scale);
    header();
    street();
    panel(now);
    if (state.phase !== "playing") result();
    if (animation) requestDraw();
  }
  function coordinates(touch) {
    const x = [touch.clientX, touch.pageX, touch.x, touch.screenX].find(Number.isFinite);
    const y = [touch.clientY, touch.pageY, touch.y, touch.screenY].find(Number.isFinite);
    return { x: (x - view.x) / view.scale, y: (y - view.y) / view.scale };
  }
  function target(point) {
    if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) return null;
    if (state.phase !== "playing") {
      if (point.x >= RESTART.x && point.x < RESTART.x + RESTART.width && point.y >= RESTART.y && point.y < RESTART.y + RESTART.height) return "restart";
      return null;
    }
    const column = Math.floor((point.x - BOARD_X) / CELL);
    const row = Math.floor((point.y - BOARD_Y) / CELL);
    if (column < 0 || column >= SIZE || row < 0 || row >= SIZE) return null;
    const index = row * SIZE + column;
    return state.tiles[index] ? index : null;
  }
  api.onTouchStart((event) => {
    pressed = null;
    const touches = event.touches || event.changedTouches;
    if (!touches || touches.length !== 1) return;
    const touch = touches[0];
    const point = coordinates(touch);
    const hit = target(point);
    if (hit !== null) pressed = { id: touch.identifier, point, hit };
  });
  api.onTouchEnd((event) => {
    if (!pressed) return;
    const press = pressed;
    pressed = null;
    const touch = Array.from(event.changedTouches || []).find((item) => item.identifier === press.id);
    if (!touch || event.touches && event.touches.length) return;
    const point = coordinates(touch);
    if (target(point) !== press.hit || Math.hypot(point.x - press.point.x, point.y - press.point.y) > 22) return;
    if (press.hit === "restart") startRound(state.round + 1);
    else turnTile(press.hit);
  });
  if (typeof api.onTouchCancel === "function") api.onTouchCancel(() => {
    pressed = null;
  });
  if (typeof api.onWindowResize === "function") api.onWindowResize(resize);
  if (typeof api.onShow === "function") api.onShow(resize);
  function touchRect(x, y, width, height) {
    return { x: view.x + x * view.scale, y: view.y + y * view.scale, width: width * view.scale, height: height * view.scale };
  }
  const probe = Object.freeze({
    getState() {
      return {
        phase: state.phase,
        round: state.round,
        score: state.litSigns.length,
        total: SIGNS.length,
        moves: state.moves,
        movesLeft: MAX_MOVES - state.moves,
        litSigns: state.litSigns.map((sign) => sign.name),
        viewport: { width: view.width, height: view.height },
        board: touchRect(BOARD_X, BOARD_Y, SIZE * CELL, SIZE * CELL),
        restart: state.phase === "playing" ? null : touchRect(RESTART.x, RESTART.y, RESTART.width, RESTART.height)
      };
    }
  });
  function reportState(event, tile) {
    const cell = tile === void 0 ? null : { row: Math.floor(tile / SIZE) + 1, col: tile % SIZE + 1 };
    console.info("[circuit-state] " + JSON.stringify({ event, cell, ...probe.getState() }));
  }
  resize();
  startRound(1);
  if (typeof GameGlobal !== "undefined") GameGlobal.__gameAutomation__ = probe;
  if (typeof globalThis !== "undefined") globalThis.__gameAutomation__ = probe;
})();
