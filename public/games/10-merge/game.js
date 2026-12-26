import { merge as mergeStage } from "../stages/puzzles.js";
// game.js
(() => {
  const api = tt;
  const canvas = api.createCanvas();
  const ctx = canvas.getContext("2d");
  const width = 390;
  const height = 704;
  const columns = 4;
  const cellSize = 72;
  const cellPitch = 82;
  const cellX = 36;
  const cellY = 232;
  const action = { x: 24, y: 646, w: 342, h: 52 };
  const { moveLimit, goal, puzzle, extras } = mergeStage(tt.stage);
  const colors = {
    ink: "#f3f4ec",
    muted: "#abbdc0",
    accent: "#b6f3d1",
    dark: "#122525",
    panel: "#192c34",
    rim: "#3a5158",
    empty: "#14242d",
    emptyLine: "#283c45",
    warning: "#ffcca3"
  };
  const crystal = [
    null,
    ["#8de8d6", "#39ad9c", "#25847f", "#c4f6e9", "#092d31"],
    ["#f7d989", "#ce9a47", "#a77836", "#fff0bd", "#352714"],
    ["#ffb196", "#dc776d", "#a95150", "#ffdbbe", "#432725"],
    ["#eef1ff", "#94a8f6", "#6276cb", "#ffffff", "#263662"],
    ["#f6e9ff", "#d298ff", "#995adc", "#ffffff", "#432354"]
  ];
  const state = {
    phase: "ready",
    round: 0,
    moves: moveLimit,
    highest: Math.max(...puzzle),
    board: puzzle.slice(),
    selected: null,
    reason: null,
    message: ""
  };
  const view = { width, height, x: 0, y: 0, scale: 1, ratio: 1 };
  let press = null;
  let pulse = null;
  let drawQueued = false;
  let logSequence = 0;
  function beginRound() {
    tt.startStage();
    state.phase = "playing";
    state.round += 1;
    state.moves = moveLimit;
    state.highest = Math.max(...puzzle);
    state.board = puzzle.slice();
    state.selected = null;
    state.reason = null;
    state.message = "";
    pulse = null;
  }
  function adjacent(first, second) {
    const rows = Math.abs(Math.floor(first / columns) - Math.floor(second / columns));
    const cols = Math.abs(first % columns - second % columns);
    return rows + cols === 1;
  }
  function canMerge(first, second) {
    const value = state.board[first];
    return value > 0 && value === state.board[second] && adjacent(first, second);
  }
  function hasMerge() {
    return state.board.some((level, index) => level > 0 && (canMerge(index, index + 1) || canMerge(index, index + columns)));
  }
  function tapCell(index) {
    if (!state.board[index]) {
      state.message = "点有数字的方块";
      return;
    }
    const selected = state.selected;
    if (selected === null || selected === index) {
      state.selected = selected === index ? null : index;
      state.message = "";
      return;
    }
    if (!canMerge(selected, index)) {
      state.selected = index;
      state.message = adjacent(selected, index) ? "阶数不同，已换选" : "两块需相邻，已换选";
      return;
    }
    state.board[selected] = 0;
    state.board[index] += 1;
    state.moves -= 1;
    state.highest = Math.max(state.highest, state.board[index]);
    state.selected = null;
    state.message = "合成 " + state.board[index] + " 阶晶体";
    pulse = { index, at: Date.now() };
    if (state.highest === goal) {
      state.phase = "won";
      state.reason = "goal";
    } else if (state.moves === 0 || !hasMerge()) {
      state.phase = "lost";
      state.reason = state.moves === 0 ? "moves" : "stuck";
    }
    if (state.phase !== "playing") tt.finishStage(state.phase === "won");
  }
  function resize() {
    press = null;
    const info = typeof api.getWindowInfo === "function" ? api.getWindowInfo() : api.getSystemInfoSync();
    view.width = info.windowWidth || info.screenWidth;
    view.height = info.windowHeight || info.screenHeight;
    view.ratio = Math.max(1, Math.min(3, info.pixelRatio || 1));
    const safe = info.safeArea || {};
    const menu = typeof api.getMenuButtonBoundingClientRect === "function" ? api.getMenuButtonBoundingClientRect() : null;
    const left = Math.max(0, safe.left || 0);
    const right = Math.min(view.width, safe.right || view.width);
    const top = Math.max(8, safe.top || 0, menu && menu.bottom ? menu.bottom + 8 : 0);
    const bottom = Math.min(view.height - 8, safe.bottom || view.height);
    const availableWidth = Math.max(1, right - left);
    const availableHeight = Math.max(1, bottom - top);
    view.scale = Math.min(availableWidth / width, availableHeight / height);
    view.x = left + (availableWidth - width * view.scale) / 2;
    view.y = top + (availableHeight - height * view.scale) / 2;
    canvas.width = Math.round(view.width * view.ratio);
    canvas.height = Math.round(view.height * view.ratio);
    requestDraw();
  }
  function roundRect(x, y, w, h, radius, fill, stroke) {
    const r = Math.min(radius, w / 2, h / 2);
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
  function polygon(points, color) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  function label(value, x, y, size, options = {}) {
    const { color = colors.ink, weight = 600, align = "left", maxWidth = 340 } = options;
    ctx.font = weight + " " + size + "px sans-serif";
    ctx.fillStyle = color;
    ctx.textBaseline = "middle";
    ctx.textAlign = align;
    ctx.fillText(value, x, y, maxWidth);
  }
  function drawCrystal(level, x, y, size) {
    const [face, side, shadow, light, ink] = crystal[level];
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 72, size / 72);
    polygon([[12, 3], [60, 3], [69, 12], [69, 61], [59, 70], [13, 70], [3, 60], [3, 13]], shadow);
    polygon([[12, 3], [60, 3], [69, 12], [60, 21], [13, 21], [3, 13]], light);
    polygon([[69, 12], [69, 61], [59, 70], [55, 60], [55, 20]], side);
    polygon([[12, 8], [59, 8], [63, 15], [63, 53], [54, 62], [14, 62], [8, 55], [8, 15]], face);
    polygon([[13, 11], [45, 11], [25, 17], [11, 35], [11, 15]], light);
    polygon([[63, 38], [63, 53], [54, 62], [37, 62]], side);
    label(String(level), 36, 37, 37, { color: ink, weight: 800, align: "center", maxWidth: 54 });
    ctx.restore();
  }
  function drawBackground() {
    ctx.setTransform(view.ratio, 0, 0, view.ratio, 0, 0);
    const tint = ctx.createLinearGradient(0, 0, view.width, view.height);
    tint.addColorStop(0, "#253b40");
    tint.addColorStop(0.52, "#13232e");
    tint.addColorStop(1, "#16292c");
    ctx.fillStyle = tint;
    ctx.fillRect(0, 0, view.width, view.height);
    const unit = view.scale * view.ratio;
    ctx.setTransform(unit, 0, 0, unit, view.x * view.ratio, view.y * view.ratio);
    label("限步合成", 24, 38, 45, { weight: 800 });
    label("相邻同阶，合成高一阶", 26, 77, 17, { color: colors.muted });
    polygon([[328, 21], [355, 21], [367, 33], [340, 33]], "#527b78");
    polygon([[317, 39], [351, 39], [364, 51], [330, 51]], colors.accent);
    polygon([[326, 57], [347, 57], [355, 65], [334, 65]], "#527b78");
  }
  function drawStatus() {
    roundRect(24, 108, 164, 90, 15, colors.panel, colors.rim);
    roundRect(200, 108, 166, 90, 15, colors.panel, colors.rim);
    drawCrystal(goal, 37, 125, 55);
    label("合成目标", 102, 139, 14, { color: colors.muted });
    label(goal + " 阶晶体", 102, 164, 20, { weight: 800 });
    label("剩余步数", 216, 131, 14, { color: colors.muted });
    const stepColor = state.phase !== "won" && state.moves <= 1 ? colors.warning : colors.accent;
    label(String(state.moves), 216, 157, 29, { color: stepColor, weight: 800 });
    label("/ " + moveLimit, 239, 160, 15, { color: colors.muted });
    for (let step = 0; step < moveLimit; step++) {
      roundRect(216 + step * 132 / moveLimit, 180, 132 / moveLimit - 3, 5, 2, step < state.moves ? stepColor : colors.rim);
    }
  }
  function cellPosition(index) {
    return { x: cellX + index % columns * cellPitch, y: cellY + Math.floor(index / columns) * cellPitch };
  }
  function drawBoard() {
    roundRect(24, 223, 342, 342, 18, "#0e1b24");
    roundRect(24, 220, 342, 342, 18, colors.panel, colors.rim);
    for (let index = 0; index < state.board.length; index++) {
      const { x, y } = cellPosition(index);
      const level = state.board[index];
      roundRect(x, y, cellSize, cellSize, 11, colors.empty, colors.emptyLine);
      if (level === 0) {
        roundRect(x + 34, y + 34, 4, 4, 2, colors.rim);
        continue;
      }
      drawCrystal(level, x + 1, y + 1, cellSize - 2);
      const selected = state.selected === index;
      const match = state.selected !== null && canMerge(state.selected, index);
      if (selected || match || level === goal) {
        roundRect(x - 2, y - 2, cellSize + 4, cellSize + 4, 12, null, selected ? colors.ink : colors.accent);
        if (selected || level === goal) {
          roundRect(x - 4, y - 4, cellSize + 8, cellSize + 8, 14, null, colors.accent);
        }
      }
    }
  }
  function drawPulse() {
    if (!pulse) return;
    const progress = Math.min(1, (Date.now() - pulse.at) / 320);
    if (progress >= 1) {
      pulse = null;
      return;
    }
    const { x, y } = cellPosition(pulse.index);
    const spread = 3 + 10 * progress;
    ctx.save();
    ctx.globalAlpha = 1 - progress;
    roundRect(x - spread, y - spread, cellSize + 2 * spread, cellSize + 2 * spread, 15, null, colors.ink);
    ctx.restore();
    requestDraw();
  }
  function drawFooter() {
    let title;
    let detail;
    let button;
    let tone = colors.ink;
    switch (state.phase) {
      case "ready":
        title = moveLimit + " 步内合出 " + goal + " 阶晶体";
        detail = extras ? "有 " + extras + " 颗多余晶体，选好保留的位置" : "先点一块，再点上下左右相邻的同阶方块";
        button = "开始挑战";
        break;
      case "won":
        title = "合成成功";
        detail = "已获得 " + goal + " 阶晶体 · 用了 " + (moveLimit - state.moves) + " 步";
        button = "再来一局";
        tone = colors.accent;
        break;
      case "lost":
        title = state.reason === "moves" ? "步数用完" : "没有可合成的方块";
        detail = "本局最高 " + state.highest + " 阶 · 目标 " + goal + " 阶";
        button = "再来一局";
        tone = colors.warning;
        break;
      default:
        title = state.message || (state.selected === null ? "先点一块晶体" : "再点相邻的同阶晶体");
        detail = state.selected === null ? (extras ? "留出 " + extras + " 颗不用，其余合成目标" : "只扣成功合成的步数") : "新晶体留在第二次点击的位置";
    }
    label(title, width / 2, 594, 24, { color: tone, weight: 800, align: "center" });
    label(detail, width / 2, 622, 15, { color: colors.muted, align: "center" });
    if (button) {
      roundRect(action.x, action.y, action.w, action.h, 13, colors.accent);
      label(button, width / 2, action.y + action.h / 2, 22, { color: colors.dark, align: "center", weight: 800 });
    }
  }
  function draw() {
    drawQueued = false;
    drawBackground();
    drawStatus();
    drawBoard();
    drawPulse();
    drawFooter();
  }
  function requestDraw() {
    if (drawQueued) return;
    drawQueued = true;
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(draw);
    else setTimeout(draw, 16);
  }
  function nativePoint(touch) {
    if (!touch) return null;
    const x = [touch.clientX, touch.screenX, touch.pageX, touch.x].find(Number.isFinite);
    const y = [touch.clientY, touch.screenY, touch.pageY, touch.y].find(Number.isFinite);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    return { x: (x - view.x) / view.scale, y: (y - view.y) / view.scale };
  }
  function hit(point) {
    if (state.phase !== "playing") {
      return point.x >= action.x && point.x <= action.x + action.w && point.y >= action.y && point.y <= action.y + action.h ? "action" : null;
    }
    const x = point.x - cellX;
    const y = point.y - cellY;
    const col = Math.floor(x / cellPitch);
    const row = Math.floor(y / cellPitch);
    if (row < 0 || col < 0 || row >= columns || col >= columns || x % cellPitch >= cellSize || y % cellPitch >= cellSize) return null;
    return row * columns + col;
  }
  function touches(event, ended) {
    return Array.from(ended ? event.changedTouches || [] : event.touches || event.changedTouches || []);
  }
  api.onTouchStart((event) => {
    if (press) return;
    const touch = touches(event, false)[0];
    const point = nativePoint(touch);
    const target = point ? hit(point) : null;
    if (target !== null) press = { id: touch.identifier, point, target, moved: false };
  });
  if (typeof api.onTouchMove === "function") {
    api.onTouchMove((event) => {
      if (!press) return;
      const touch = touches(event, false).find((item) => item.identifier === press.id);
      const point = nativePoint(touch);
      if (point && Math.hypot(point.x - press.point.x, point.y - press.point.y) > 15) press.moved = true;
    });
  }
  api.onTouchEnd((event) => {
    if (!press) return;
    const touch = touches(event, true).find((item) => item.identifier === press.id);
    if (!touch) return;
    const previous = press;
    press = null;
    const point = nativePoint(touch);
    if (!point || previous.moved || hit(point) !== previous.target || Math.hypot(point.x - previous.point.x, point.y - previous.point.y) > 15) return;
    if (previous.target === "action") {
      const event2 = state.phase === "ready" ? "start" : "restart";
      beginRound();
      logState(event2);
    } else {
      tapCell(previous.target);
      logState("tap", previous.target);
    }
    requestDraw();
  });
  api.onTouchCancel(() => {
    press = null;
  });
  if (typeof api.onHide === "function") api.onHide(() => {
    press = null;
  });
  if (typeof api.onShow === "function") api.onShow(resize);
  if (typeof api.onWindowResize === "function") api.onWindowResize(resize);
  function probe() {
    return Object.freeze({
      phase: state.phase,
      round: state.round,
      goal,
      highest: state.highest,
      movesLeft: state.moves,
      reason: state.reason,
      selected: state.selected,
      board: Object.freeze(state.board.slice()),
      viewport: Object.freeze({ width: view.width, height: view.height }),
      layout: Object.freeze({ offsetX: view.x, offsetY: view.y, scale: view.scale })
    });
  }
  function logState(event, target) {
    if (typeof console === "undefined" || typeof console.info !== "function") return;
    console.info("[merge-state] " + JSON.stringify({ seq: ++logSequence, event, target, ...probe() }));
  }
  const runtime = typeof globalThis === "object" ? globalThis : GameGlobal;
  Object.defineProperty(runtime, "__mergeProbe", { value: probe, configurable: true });
  if (typeof GameGlobal === "object" && GameGlobal !== runtime) {
    Object.defineProperty(GameGlobal, "__mergeProbe", { value: probe, configurable: true });
  }
  resize();
  logState("launch");
})();
