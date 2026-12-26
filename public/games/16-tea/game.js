var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// rules.js
var require_rules = __commonJS({
  "rules.js"(exports, module) {
    "use strict";
    var recipes2 = [
      { tea: "桂花乌龙", capacity: [8, 5, 3], target: 4, limit: 7 },
      { tea: "陈皮红茶", capacity: [10, 6, 4], target: 2, limit: 3 },
      { tea: "蜜香水仙", capacity: [10, 7, 3], target: 5, limit: 9 },
      { tea: "炭焙铁观音", capacity: [13, 9, 5], target: 7, limit: 8 }
    ];
    function createRound2(number, recipeIndex) {
      const recipe = recipes2[recipeIndex % recipes2.length];
      return { number, recipeIndex: recipeIndex % recipes2.length, recipe, volumes: [recipe.capacity[0], 0, 0], moves: 0, winner: -1, phase: "pouring" };
    }
    function transfer(volumes, capacity, source2, destination) {
      if (source2 === destination || volumes[source2] === 0 || volumes[destination] === capacity[destination]) return null;
      const amount = Math.min(volumes[source2], capacity[destination] - volumes[destination]);
      const next = volumes.slice();
      next[source2] -= amount;
      next[destination] += amount;
      return { amount, volumes: next };
    }
    function pour2(round2, source2, destination) {
      if (round2.phase !== "pouring") return null;
      const move = transfer(round2.volumes, round2.recipe.capacity, source2, destination);
      if (!move) return null;
      const moves = round2.moves + 1;
      const winner = move.volumes.indexOf(round2.recipe.target);
      return {
        amount: move.amount,
        round: {
          ...round2,
          volumes: move.volumes,
          moves,
          winner,
          phase: winner >= 0 ? "won" : moves >= round2.recipe.limit ? "lost" : "pouring"
        }
      };
    }
    function solution2(round2, source2 = null) {
      if (round2.phase !== "pouring") return null;
      const queue = [{ round: round2, path: [] }];
      const visited = /* @__PURE__ */ new Set();
      for (let index = 0; index < queue.length; index++) {
        const node = queue[index];
        if (node.round.phase === "won") return node.path;
        if (node.round.phase === "lost") continue;
        const key = node.round.volumes.join(",");
        if (index !== 0 || source2 === null) {
          if (visited.has(key)) continue;
          visited.add(key);
        }
        for (let from = 0; from < node.round.volumes.length; from++) {
          if (index === 0 && source2 !== null && source2 !== from) continue;
          for (let to = 0; to < node.round.volumes.length; to++) {
            const next = pour2(node.round, from, to);
            if (next) queue.push({ round: next.round, path: node.path.concat([[from, to]]) });
          }
        }
      }
      return null;
    }
    module.exports = { createRound: createRound2, pour: pour2, recipes: recipes2, solution: solution2 };
  }
});

// game.js
var { createRound, pour, recipes, solution } = require_rules();
var teaLevel = globalThis.__PORTFOLIO_LEVEL_CONFIG || { level: 1, layout: [] };
var baseTeaRecipes = recipes.slice();
for (var teaIndex = recipes.length; teaIndex < 120; teaIndex += 1) {
  var teaBase = baseTeaRecipes[teaIndex % baseTeaRecipes.length];
  var teaDelta = ((teaLevel.layout?.[teaIndex % (teaLevel.layout?.length || 1)] || teaIndex) % 5) - 2;
  var teaCapacity = teaBase.capacity.map((value, index) => Math.max(2, value + teaDelta + (index === 0 ? 0 : teaIndex % 3)));
  recipes.push({ ...teaBase, tea: `独立茶席 ${String(teaIndex + 1).padStart(3, "0")}`, capacity: teaCapacity, target: Math.max(1, Math.min(teaCapacity[2] - 1, teaBase.target + (teaIndex % 3) - 1)), limit: Math.max(3, teaBase.limit - (teaIndex % 4) + 2) });
}
var canvas = tt.createCanvas();
var ctx = canvas.getContext("2d");
var width = 390;
var height = 706;
var vesselNames = ["大壶", "中壶", "小壶"];
var vesselCenters = [80, 195, 310];
var vesselWidths = [72, 62, 54];
var tray = { x: 18, y: 270, w: 354, h: 282 };
var button = { x: 18, y: 642, w: 354, h: 53 };
var retry = { x: 18, y: 642, w: 170, h: 53 };
var nextOrder = { x: 202, y: 642, w: 170, h: 53 };
var baseY = 494;
var colors = {
  background: "#112d2a",
  outline: "#52776c",
  ivory: "#fff3d8",
  paper: "#f7e6bf",
  paperInk: "#302c20",
  pale: "#d1e6d6",
  quiet: "#a5c2b3",
  gold: "#f5c475",
  action: "#f8ce83",
  red: "#efb09b",
  green: "#bfecd5"
};
var round = createRound(1, Math.min(recipes.length - 1, Math.max(0, (globalThis.__PORTFOLIO_LEVEL || teaLevel.level || 1) - 1)));
var screen = "ready";
var source = null;
var suggested = null;
var motion = null;
var notice = "";
var pressing = null;
var view;
var framePending = false;
var serial = 0;
function log(event, detail = {}) {
  console.info("[TEA16] " + JSON.stringify({
    seq: ++serial,
    event,
    screen,
    round: round.number,
    tea: round.recipe.tea,
    selected: source,
    volumes: round.volumes.map((volume) => volume * 100),
    target: round.recipe.target * 100,
    used: round.moves,
    limit: round.recipe.limit,
    ...detail
  }));
}
function resize() {
  const info = typeof tt.getWindowInfo === "function" ? tt.getWindowInfo() : tt.getSystemInfoSync();
  const w = info.windowWidth || info.screenWidth;
  const h = info.windowHeight || info.screenHeight;
  const safe = info.safeArea || {};
  const capsule = typeof tt.getMenuButtonBoundingClientRect === "function" ? tt.getMenuButtonBoundingClientRect() : null;
  const top = Math.min(h / 4, Math.max(8, (safe.top || 0) + 6, (capsule?.bottom || 0) + 7));
  const bottom = Math.min(h / 4, Math.max(8, h - (safe.bottom || h) + 6));
  const left = Math.min(w / 4, safe.left || 0);
  const right = Math.min(w / 4, w - (safe.right || w));
  const scale = Math.min((w - left - right) / width, (h - top - bottom) / height);
  const ratio = Math.min(3, Math.max(1, info.pixelRatio || 1));
  view = {
    scale,
    ratio,
    w,
    h,
    x: left + (w - left - right - width * scale) / 2,
    y: top + (h - top - bottom - height * scale) / 2
  };
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  pressing = null;
  redraw();
}
function redraw() {
  if (framePending) return;
  framePending = true;
  requestAnimationFrame(() => {
    framePending = false;
    const now = Date.now();
    if (motion && now >= motion.start + motion.duration) {
      round = motion.next;
      const result = motion;
      motion = null;
      notice = vesselNames[result.from] + "倒给" + vesselNames[result.to] + " " + result.amount * 100 + " mL";
      log("pour_complete", { from: result.from, to: result.to, amount: result.amount * 100 });
      if (round.phase !== "pouring") {
        screen = round.phase;
        log("settled", { result: screen, winner: round.winner });
      }
    }
    render(now);
    if (motion) redraw();
  });
}
function label(text, x, y, size, color, align = "left", face = "sans-serif", weight = 500) {
  ctx.font = weight + " " + size + "px " + face;
  ctx.textBaseline = "middle";
  ctx.textAlign = align;
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
}
function rounded(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function block(x, y, w, h, r, fill, stroke) {
  rounded(x, y, w, h, r);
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
function line(x1, y1, x2, y2, color, weight = 1) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = weight;
  ctx.stroke();
}
function ellipse(x, y, rx, ry, fill, stroke) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, 2 * Math.PI);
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
function leaf(x, y, rotation, size, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  ctx.moveTo(-size, 0);
  ctx.quadraticCurveTo(0, -size * 0.85, size, 0);
  ctx.quadraticCurveTo(0, size * 0.85, -size, 0);
  ctx.fillStyle = color;
  ctx.fill();
  line(-size * 0.75, 0, size * 0.65, 0, "rgba(255,238,191,.45)");
  ctx.restore();
}
function renderHeader() {
  label("茶坊量杯", 20, 36, 37, colors.ivory, "left", "serif", 700);
  label("第 " + String(round.number).padStart(2, "0") + " 单", 324, 43, 15, colors.gold, "right");
  leaf(348, 35, -0.82, 11, "#b88b53");
  leaf(362, 28, -0.55, 9, "#dbb270");
  line(20, 68, 370, 68, colors.outline);
  line(20, 68, 84, 68, colors.gold, 2);
}
function renderTicket() {
  block(18, 90, 354, 132, 16, "#0b221e");
  const paper = ctx.createLinearGradient(20, 90, 350, 214);
  paper.addColorStop(0, "#fff0cc");
  paper.addColorStop(1, "#e9ca95");
  block(18, 85, 354, 132, 16, paper);
  block(25, 92, 340, 118, 12, null, "#ba9354");
  label("本单茶水", 38, 116, 13, "#65462e", "left", "sans-serif", 700);
  label(round.recipe.tea, 38, 154, 24, colors.paperInk, "left", "serif", 700);
  label("任一壶刚好达到订单量", 38, 188, 12, "#65462e");
  for (let y = 101; y < 204; y += 7) line(217, y, 217, y + 3, "#b88d58");
  ellipse(217, 86, 6, 6, colors.background);
  ellipse(217, 217, 6, 6, "#0b221e");
  label(round.recipe.target * 100, 281, 148, 53, "#5c3921", "center", "serif", 700);
  label("mL", 281, 189, 14, "#68472e", "center");
  leaf(339, 112, -1, 11, "#b68750");
  leaf(346, 127, -0.55, 9, "#c3975b");
}
function renderProgress() {
  const remaining = round.recipe.limit - round.moves;
  label("剩余 " + remaining + " 次倒水", 20, 244, 15, remaining === 0 ? colors.red : colors.pale, "left", "sans-serif", 700);
  for (let i = 0; i < round.recipe.limit; i++) {
    const x = 368 - (round.recipe.limit - i) * 16;
    block(x, 240, 12, 8, 3, i < round.moves ? "#355650" : colors.gold);
  }
}
function drawVessel(index, volume, now) {
  const x = vesselCenters[index];
  const cap = round.recipe.capacity[index];
  const w = vesselWidths[index];
  const top = baseY - (51 + cap * 8.5);
  const isWinner = screen === "won" && round.winner === index;
  const selected = index === source || motion?.from === index;
  const available = source !== null && index !== source && round.volumes[index] < cap;
  const hinted = suggested === index;
  const color = selected ? colors.gold : available || isWinner || hinted ? colors.green : "#709387";
  if (selected || isWinner || hinted || available) {
    block(x - 52, 304, 104, 236, 13, selected ? "#3a4433" : hinted || isWinner ? "#346354" : "#294b41", color);
  }
  const state = selected ? "来源" : isWinner ? "已达标" : hinted ? "提示" : available ? "可接茶" : vesselNames[index];
  label(state, x, 319, 13, selected || isWinner || hinted || available ? color : colors.pale, "center");
  ellipse(x, baseY + 3, w * 0.6, 9, "rgba(5,23,19,.45)");
  ctx.beginPath();
  ctx.moveTo(x - w * 0.44, top + 15);
  ctx.bezierCurveTo(x - w * 0.88, top + 7, x - w * 0.75, top + 52, x - w * 0.42, top + 50);
  ctx.strokeStyle = "#6f9382";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = "#aec6b3";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x - w / 2, top);
  ctx.bezierCurveTo(x - w * 0.51, top + 25, x - w * 0.41, baseY - 17, x - w * 0.36, baseY - 8);
  ctx.quadraticCurveTo(x, baseY + 3, x + w * 0.36, baseY - 8);
  ctx.bezierCurveTo(x + w * 0.42, baseY - 20, x + w * 0.5, top + 19, x + w / 2, top);
  ctx.closePath();
  const glass = ctx.createLinearGradient(x - w * 0.5, 0, x + w * 0.5, 0);
  glass.addColorStop(0, "#34554b");
  glass.addColorStop(0.55, "#4f7363");
  glass.addColorStop(1, "#263e36");
  ctx.fillStyle = glass;
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.clip();
  const bottom = baseY - 9;
  const level = bottom - (bottom - top - 3) * volume / cap;
  if (volume > 1e-3) {
    const liquid = ctx.createLinearGradient(0, level, 0, baseY);
    liquid.addColorStop(0, "#e6a342");
    liquid.addColorStop(1, "#9a4e29");
    const ripple = motion ? Math.sin(now / 43 + index) * 2.2 : 0;
    ctx.fillStyle = liquid;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.6, level);
    ctx.quadraticCurveTo(x - w * 0.24, level - 7 - ripple, x, level);
    ctx.quadraticCurveTo(x + w * 0.27, level + 7 + ripple, x + w * 0.6, level - 1);
    ctx.lineTo(x + w * 0.6, baseY + 3);
    ctx.lineTo(x - w * 0.6, baseY + 3);
    ctx.closePath();
    ctx.fill();
    ellipse(x, level + 1, w * 0.38, 3, "rgba(255,200,112,.50)");
    ellipse(x - w * 0.18, Math.min(baseY - 6, level + 16), 2.2, 2.2, "rgba(255,218,150,.45)");
    ellipse(x + w * 0.12, Math.min(baseY - 5, level + 27), 1.5, 1.5, "rgba(255,218,150,.4)");
  }
  line(x - w * 0.29, top + 9, x - w * 0.22, baseY - 12, "rgba(231,245,219,.23)", 3);
  for (let mark = 1; mark <= cap; mark++) {
    const y = bottom - (bottom - top - 3) * mark / cap + 0.5;
    line(x + w * (mark % 2 === 0 ? 0.14 : 0.25), y, x + w * 0.42, y, "rgba(255,245,219,.7)");
  }
  ctx.restore();
  ellipse(x, top, w / 2, 6, "#36574b", color);
  if (volume >= cap) ellipse(x, top + 1, w * 0.39, 3.3, "#d39a4b");
  ctx.beginPath();
  ctx.moveTo(x + w * 0.31, top - 3);
  ctx.lineTo(x + w * 0.64, top - 7);
  ctx.quadraticCurveTo(x + w * 0.54, top + 1, x + w * 0.47, top + 6);
  ctx.fillStyle = "#456657";
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  const shown = motion ? Math.round(volume * 10) * 10 : volume * 100;
  label(shown + " / " + cap * 100, x, 521, 15, colors.ivory, "center", "sans-serif", 700);
  return { x, y: top + 1, lipX: x + w * 0.64, lipY: top - 7 };
}
function renderStream(points, progress) {
  const from = points[motion.from];
  const to = points[motion.to];
  if (progress <= 0.07 || progress >= 0.94) return;
  const alpha = Math.min(1, (progress - 0.07) * 9, (0.94 - progress) * 10);
  ctx.save();
  ctx.globalAlpha = alpha;
  const controlY = Math.min(from.y, to.y) - 45;
  ctx.beginPath();
  ctx.moveTo(from.lipX, from.lipY);
  ctx.quadraticCurveTo((from.lipX + to.x) / 2, controlY, to.x, to.y + 3);
  ctx.lineCap = "round";
  ctx.strokeStyle = "#e9a848";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.strokeStyle = "#ffe2a1";
  ctx.lineWidth = 1.4;
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const t = (progress * 2.2 + i / 4) % 1;
    const x = from.lipX + (to.x - from.lipX) * t;
    const y = (1 - t) ** 2 * from.lipY + 2 * t * (1 - t) * controlY + t ** 2 * (to.y + 3);
    ellipse(x, y - 5, 2, 2, "#ffe1a6");
  }
  ctx.restore();
}
function renderBoard(now) {
  const grain = ctx.createLinearGradient(0, tray.y, 0, tray.y + tray.h);
  grain.addColorStop(0, "#2a4a3f");
  grain.addColorStop(1, "#1a362e");
  block(tray.x, tray.y, tray.w, tray.h, 18, grain, "#5b7a66");
  block(24, 276, 342, 270, 13, null, "#3d6151");
  label("量壶托盘", 34, 291, 13, colors.pale);
  label("当前量 / 容量  ·  mL", 356, 291, 12, colors.quiet, "right");
  for (let i = 0; i < 9; i++) line(29, 344 + i * 21, 361, 344 + i * 21, "#335247");
  const progress = motion ? Math.max(0, Math.min(1, (now - motion.start) / motion.duration)) : 0;
  const eased = progress * progress * (3 - 2 * progress);
  const points = round.volumes.map((volume, index) => {
    const final = motion ? motion.next.volumes[index] : volume;
    return drawVessel(index, volume + (final - volume) * eased, now);
  });
  if (motion) renderStream(points, progress);
}
function renderButton(bounds, caption, primary) {
  const { x, y, w, h } = bounds;
  const pressed = pressing && inside(pressing, bounds);
  block(x, y + 4, w, h, 13, "#071e19");
  block(x, y, w, h, 13, primary ? pressed ? "#dfa855" : colors.action : pressed ? "#3d5947" : "#234339", primary ? "#ffe4a8" : "#739385");
  label(caption, x + w / 2, y + h / 2, 17, primary ? "#372719" : colors.ivory, "center", "sans-serif", 700);
}
function renderFooter() {
  if (screen === "ready") {
    label("先点出茶壶，再点接茶壶", 20, 578, 18, colors.ivory, "left", "sans-serif", 700);
    label("接茶壶满或出茶壶空，一次倒水就结束。", 20, 608, 14, colors.pale);
    renderButton(button, "开始量茶", true);
  } else if (screen === "won") {
    label("上茶成功", 20, 578, 26, colors.green, "left", "serif", 700);
    label(vesselNames[round.winner] + "刚好 " + round.recipe.target * 100 + " mL  ·  用了 " + round.moves + " 次倒水", 20, 610, 14, colors.pale);
    renderButton(button, "接下一单", true);
  } else if (screen === "lost") {
    label("倒水次数用完", 20, 578, 24, colors.red, "left", "serif", 700);
    label("这单需要一壶刚好 " + round.recipe.target * 100 + " mL。", 20, 610, 14, colors.pale);
    renderButton(retry, "重做这单", true);
    renderButton(nextOrder, "换一单", false);
  } else {
    const instruction = motion ? "茶水正在倒入" + vesselNames[motion.to] : source === null ? "先点一只有茶的壶" : "已选" + vesselNames[source] + "，再点接茶壶";
    label(instruction, 20, 578, 17, colors.ivory, "left", "sans-serif", 700);
    label(notice || "倒至接茶壶满，或出茶壶空。", 20, 608, 14, colors.pale);
    renderButton(button, "看一步提示", false);
  }
}
function render(now) {
  ctx.setTransform(view.ratio, 0, 0, view.ratio, 0, 0);
  ctx.fillStyle = colors.background;
  ctx.fillRect(0, 0, view.w, view.h);
  ctx.translate(view.x, view.y);
  ctx.scale(view.scale, view.scale);
  renderHeader();
  renderTicket();
  renderProgress();
  renderBoard(now);
  renderFooter();
}
function begin(nextRecipe, event) {
  if (event !== "start") round = createRound(round.number + 1, nextRecipe);
  screen = "active";
  source = null;
  suggested = null;
  notice = "";
  log(event, { recipe: round.recipeIndex + 1 });
}
function hint() {
  const route = solution(round, source);
  if (route) {
    const [from, to] = route[0];
    suggested = source === null ? from : to;
    notice = "提示 · " + vesselNames[from] + "倒给" + vesselNames[to];
  } else {
    suggested = null;
    notice = source !== null ? "这只壶暂时倒不出解，点它取消。" : "剩余步数无法达标，可以尝试其他单。";
    if (!solution(round)) notice = "剩余步数无法达标，倒完后可重做。";
  }
  log("hint", { suggested });
}
function pick(vessel) {
  suggested = null;
  if (source === null) {
    if (round.volumes[vessel] === 0) {
      notice = vesselNames[vessel] + "是空的，请选有茶的壶。";
      log("invalid", { vessel, reason: "empty" });
      return;
    }
    source = vessel;
    notice = "再点一次" + vesselNames[vessel] + "可取消选择。";
    log("selected", { vessel });
    return;
  }
  if (source === vessel) {
    source = null;
    notice = "已取消选壶。";
    log("deselected", { vessel });
    return;
  }
  const move = pour(round, source, vessel);
  if (!move) {
    notice = vesselNames[vessel] + "已经满了，请换一只。";
    log("invalid", { vessel, reason: "full" });
    return;
  }
  motion = { from: source, to: vessel, next: move.round, amount: move.amount, start: Date.now(), duration: 640 };
  source = null;
  notice = "转移 " + move.amount * 100 + " mL";
  log("pour_start", { from: motion.from, to: vessel, amount: move.amount * 100 });
}
function inside(point, bounds) {
  return point.x >= bounds.x && point.x < bounds.x + bounds.w && point.y >= bounds.y && point.y < bounds.y + bounds.h;
}
function activate(point) {
  if (motion) return;
  if (screen === "lost") {
    if (inside(point, retry)) begin(round.recipeIndex, "retry");
    if (inside(point, nextOrder)) begin((round.recipeIndex + 1) % recipes.length, "replay");
  } else if (inside(point, button)) {
    if (screen === "ready") begin(0, "start");
    else if (screen === "won") begin((round.recipeIndex + 1) % recipes.length, "replay");
    else hint();
  } else if (screen === "active") {
    const vessel = vesselCenters.findIndex((x) => inside(point, { x: x - 52, y: 301, w: 104, h: 238 }));
    if (vessel !== -1) pick(vessel);
  }
}
function local(touch) {
  return { x: ((touch.clientX ?? touch.x) - view.x) / view.scale, y: ((touch.clientY ?? touch.y) - view.y) / view.scale };
}
tt.onTouchStart((event) => {
  if (event.touches.length !== 1) {
    pressing = null;
  } else {
    pressing = local(event.touches[0]);
  }
  redraw();
});
tt.onTouchEnd((event) => {
  const start = pressing;
  pressing = null;
  if (start && event.changedTouches.length === 1) {
    const end = local(event.changedTouches[0]);
    if (Math.hypot(end.x - start.x, end.y - start.y) < 28) activate(end);
  }
  redraw();
});
tt.onTouchCancel(() => {
  pressing = null;
  redraw();
});
if (typeof tt.onWindowResize === "function") tt.onWindowResize(resize);
resize();
log("ready", {
  width: view.w,
  height: view.h,
  scale: view.scale,
  left: view.x,
  top: view.y,
  capacity: round.recipe.capacity.map((value) => value * 100)
});
