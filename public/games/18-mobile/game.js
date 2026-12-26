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
    var ARMS2 = [-3, -2, -1, 1, 2, 3];
    var CHARM_NAMES2 = { moon: "月牙", drop: "雨滴", shell: "扇贝", bell: "铜铃" };
    var ORDERS2 = [
      { name: "潮汐小径", weights: { moon: 4, drop: 2, shell: 1 }, closed: [] },
      { name: "风过堤岸", weights: { moon: 3, drop: 2, bell: 2 }, closed: [3] },
      { name: "海沫晨光", weights: { moon: 4, drop: 3, shell: 1, bell: 2 }, closed: [-3] },
      { name: "暮色归帆", weights: { moon: 5, drop: 3, shell: 1, bell: 2 }, closed: [-1, 2] }
    ];
    function createRound2(index) {
      const order = ORDERS2[index];
      return {
        index,
        order,
        selected: null,
        placements: {}
      };
    }
    function armLabel2(arm) {
      return (arm < 0 ? "左" : "右") + Math.abs(arm);
    }
    function measure2(round2) {
      let left = 0;
      let right = 0;
      for (const [charm, arm] of Object.entries(round2.placements)) {
        const torque = round2.order.weights[charm] * Math.abs(arm);
        if (arm < 0) left += torque;
        else right += torque;
      }
      return { left, right, count: Object.keys(round2.placements).length };
    }
    function isLegal(order, placements) {
      const occupied = /* @__PURE__ */ new Set();
      for (const [charm, arm] of Object.entries(placements)) {
        if (!Object.prototype.hasOwnProperty.call(order.weights, charm)) return false;
        if (!ARMS2.includes(arm) || order.closed.includes(arm) || occupied.has(arm)) return false;
        occupied.add(arm);
      }
      return true;
    }
    function select2(round2, charm) {
      if (!Object.prototype.hasOwnProperty.call(round2.order.weights, charm)) return null;
      round2.selected = round2.selected === charm ? null : charm;
      return round2.selected === null ? "deselect" : "select";
    }
    function useHook2(round2, arm) {
      if (!ARMS2.includes(arm) || round2.order.closed.includes(arm)) return "closed";
      const occupant = Object.keys(round2.placements).find((charm2) => round2.placements[charm2] === arm);
      const charm = round2.selected;
      if (!charm) {
        if (!occupant) return "choose";
        delete round2.placements[occupant];
        return "remove";
      }
      if (occupant === charm) return "same";
      if (occupant) return "occupied";
      const action = round2.placements[charm] ? "move" : "hang";
      round2.placements[charm] = arm;
      round2.selected = null;
      return action;
    }
    function evaluate2(round2) {
      if (!isLegal(round2.order, round2.placements)) return "illegal";
      const { left, right, count } = measure2(round2);
      if (count !== Object.keys(round2.order.weights).length) return "incomplete";
      return left === right ? "balanced" : "uneven";
    }
    module.exports = { ARMS: ARMS2, CHARM_NAMES: CHARM_NAMES2, ORDERS: ORDERS2, createRound: createRound2, armLabel: armLabel2, measure: measure2, isLegal, select: select2, useHook: useHook2, evaluate: evaluate2 };
  }
});

// game.js
var { ARMS, CHARM_NAMES, ORDERS, createRound, armLabel, measure, select, useHook, evaluate } = require_rules();
var mobileLevel = globalThis.__PORTFOLIO_LEVEL_CONFIG || { level: 1, layout: [] };
var baseMobileOrders = ORDERS.slice();
for (var mobileIndex = ORDERS.length; mobileIndex < 120; mobileIndex += 1) {
  var mobileSeed = mobileLevel.layout?.[mobileIndex % (mobileLevel.layout?.length || 1)] || mobileIndex;
  var weights = {
    moon: 2 + ((mobileIndex + mobileSeed) % 5),
    drop: 1 + ((mobileIndex * 2 + mobileSeed) % 5),
    shell: 1 + ((mobileIndex * 3 + mobileSeed) % 4),
  };
  if (mobileIndex % 3 !== 0) weights.bell = 1 + ((mobileIndex + 2) % 5);
  ORDERS.push({ name: `独立风铃 ${String(mobileIndex + 1).padStart(3, "0")}`, weights, closed: [ARMS[(mobileIndex + mobileSeed) % ARMS.length], mobileIndex % 4 === 0 ? ARMS[(mobileIndex + 3) % ARMS.length] : 99].filter((arm) => arm !== 99) });
}
var api = tt;
var canvas = api.createCanvas();
var ctx = canvas.getContext("2d");
var WIDTH = 390;
var HEIGHT = 688;
var PIVOT = { x: 195, y: 265 };
var ARM_SPACING = 47;
var palette = {
  ink: "#0d1827",
  text: "#faf0d7",
  muted: "#b7c8ce",
  teal: "#9ae3d6",
  tealDark: "#245457",
  brass: "#f5cd8d",
  line: "#405563",
  steel: "#162b3c",
  amber: "#ffc384"
};
var charmColors = {
  moon: ["#ffe5a8", "#b76a44", "#fff4c9"],
  drop: ["#a7f4ee", "#268692", "#defcff"],
  shell: ["#ffd2ca", "#a35e74", "#ffe9dc"],
  bell: ["#ffe3a0", "#aa7642", "#fff2bc"]
};
var viewport;
var round;
var roundNumber = 0;
var won = false;
var message = "";
var difficultyMessage = false;
var tilt = 0;
var goalTilt = 0;
var previousFrame = 0;
var queued = false;
var hotspots = [];
var finger = null;
var logSequence = 0;
function report(event, fields) {
  console.info("[风铃18] " + JSON.stringify({ seq: ++logSequence, event, ...fields }));
}
function progress() {
  return { round: roundNumber, order: round.order.name, ...measure(round), placements: { ...round.placements } };
}
function startRound(index) {
  round = createRound(index);
  roundNumber++;
  won = false;
  message = "";
  difficultyMessage = false;
  tilt = 0;
  goalTilt = 0;
  report("round_start", { ...progress(), index, weights: round.order.weights, closed: round.order.closed });
  requestDraw();
}
function resize() {
  const info = typeof api.getWindowInfo === "function" ? api.getWindowInfo() : api.getSystemInfoSync();
  const width = info.windowWidth || info.screenWidth;
  const height = info.windowHeight || info.screenHeight;
  const ratio = Math.min(3, Math.max(1, info.pixelRatio || 1));
  const menu = typeof api.getMenuButtonBoundingClientRect === "function" ? api.getMenuButtonBoundingClientRect() : null;
  const safe = info.safeArea || {};
  const usableLeft = Math.max(0, safe.left || 0);
  const usableRight = Math.min(width, safe.right || width);
  const menuBottom = menu && menu.bottom > 0 && menu.bottom < height / 3 ? menu.bottom : 0;
  const usableTop = Math.max(12, safe.top || 0, menuBottom) + 7;
  const usableBottom = Math.min(height, safe.bottom || height) - 8;
  const scale = Math.min((usableRight - usableLeft) / WIDTH, (usableBottom - usableTop) / HEIGHT);
  const x = usableLeft + (usableRight - usableLeft - WIDTH * scale) / 2;
  const y = usableTop + (usableBottom - usableTop - HEIGHT * scale) / 2;
  if (viewport && Object.entries({ width, height, ratio, scale, x, y }).every(([key, value]) => viewport[key] === value)) return;
  viewport = { width, height, ratio, scale, x, y };
  finger = null;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  report("layout", { ...viewport, safe: [usableLeft, usableTop, usableRight, usableBottom] });
  requestDraw();
}
function path(points, color, width = 1) {
  ctx.beginPath();
  ctx.moveTo(...points[0]);
  for (const point of points.slice(1)) ctx.lineTo(...point);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}
function panel(x, y, w, h, r, fill, stroke) {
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
function circle(x, y, r, fill, stroke, width = 1) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }
}
function label(value, x, y, size, color = palette.text, align = "left", weight = 500, family = "sans-serif") {
  ctx.font = weight + " " + size + "px " + family;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(String(value), x, y);
}
function verticalGradient(y0, y1, a, b) {
  const gradient = ctx.createLinearGradient(0, y0, 0, y1);
  gradient.addColorStop(0, a);
  gradient.addColorStop(1, b);
  return gradient;
}
function star(x, y, radius, color) {
  ctx.beginPath();
  ctx.moveTo(x, y - radius);
  ctx.quadraticCurveTo(x + 1, y - 1, x + radius, y);
  ctx.quadraticCurveTo(x + 1, y + 1, x, y + radius);
  ctx.quadraticCurveTo(x - 1, y + 1, x - radius, y);
  ctx.quadraticCurveTo(x - 1, y - 1, x, y - radius);
  ctx.fillStyle = color;
  ctx.fill();
}
function drawCharm(id, x, y, scale) {
  const [light, shade, gleam] = charmColors[id];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.shadowColor = "#06111a";
  ctx.shadowBlur = 6;
  ctx.shadowOffsetY = 3;
  circle(0, -17, 3, null, palette.brass, 1.5);
  ctx.beginPath();
  if (id === "moon") {
    ctx.moveTo(3, -15);
    ctx.bezierCurveTo(-17, -17, -23, 4, -8, 13);
    ctx.bezierCurveTo(0, 18, 12, 14, 15, 6);
    ctx.bezierCurveTo(3, 12, -9, -1, 3, -15);
  } else if (id === "drop") {
    ctx.moveTo(0, -15);
    ctx.bezierCurveTo(5, -7, 13, -1, 13, 6);
    ctx.bezierCurveTo(13, 20, -13, 20, -13, 6);
    ctx.bezierCurveTo(-13, 0, -5, -7, 0, -15);
  } else if (id === "shell") {
    ctx.moveTo(0, 15);
    ctx.bezierCurveTo(-7, 12, -24, 3, -14, -5);
    ctx.quadraticCurveTo(-15, -14, -6, -12);
    ctx.quadraticCurveTo(0, -18, 6, -12);
    ctx.quadraticCurveTo(15, -14, 14, -5);
    ctx.bezierCurveTo(24, 3, 7, 12, 0, 15);
  } else {
    ctx.moveTo(0, -14);
    ctx.bezierCurveTo(-11, -14, -10, -1, -12, 4);
    ctx.quadraticCurveTo(-14, 9, -16, 10);
    ctx.quadraticCurveTo(0, 17, 16, 10);
    ctx.quadraticCurveTo(13, 9, 12, 4);
    ctx.bezierCurveTo(10, -1, 11, -14, 0, -14);
  }
  ctx.closePath();
  ctx.fillStyle = verticalGradient(-15, 16, light, shade);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.strokeStyle = gleam;
  ctx.lineWidth = 0.9;
  ctx.stroke();
  if (id === "moon") {
    star(-3, 7, 3.5, gleam);
    circle(-10, 1, 1, gleam);
  } else if (id === "drop") {
    path([[-3, -5], [-7, 2], [-7, 6]], gleam, 1.7);
    circle(-5, 10, 1.4, gleam);
  } else if (id === "shell") {
    for (const end of [[-12, -4], [-6, -9], [0, -12], [6, -9], [12, -4]]) {
      path([[0, 12], end], "#fff1dd", 0.8);
    }
  } else {
    circle(0, 14, 3, light);
    path([[-11, 8], [-5, 10], [5, 10], [11, 8]], gleam);
    path([[-5, -8], [-7, 2]], gleam, 1.5);
  }
  ctx.restore();
}
function drawHeader(count, total) {
  label("风铃平衡师", 21, 28, 34, palette.text, "left", 700, "serif");
  star(207, 22, 6, palette.brass);
  star(219, 13, 3, "#8eb9b3");
  const tabX = 288;
  for (let i = 0; i < ORDERS.length; i++) {
    const active = i === round.index;
    panel(tabX + 21 * i, 23, active ? 15 : 12, 5, 2, active ? palette.brass : "#455866");
  }
  panel(18, 58, 354, 81, 17, "#192b3b", "#3a4f5a");
  panel(31, 74, 4, 17, 2, palette.brass);
  label(round.order.name, 43, 82, 20, palette.text, "left", 700);
  label("已挂 " + count + "/" + total, 356, 82, 14, count === total ? palette.teal : palette.muted, "right", 700);
  label("挂齐订单吊坠，让两侧力矩相等。", 33, 115, 15, palette.muted);
}
function drawStageBackdrop() {
  panel(18, 151, 354, 284, 20, verticalGradient(151, 435, "#162439", "#162f3c"), "#536877");
  ctx.save();
  ctx.clip();
  const glow = ctx.createRadialGradient(195, 274, 10, 195, 274, 154);
  glow.addColorStop(0, "rgba(117,187,179,0.20)");
  glow.addColorStop(1, "rgba(117,187,179,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(18, 151, 354, 284);
  for (const radius of [49, 76, 112, 145]) circle(195, PIVOT.y, radius, null, "rgba(183,213,211,0.11)");
  path([[33, PIVOT.y], [357, PIVOT.y]], "rgba(183,213,211,0.21)");
  for (const arm of ARMS) {
    const x = PIVOT.x + arm * ARM_SPACING;
    path([[x, 238], [x, 366]], "rgba(183,213,211,0.10)");
  }
  for (const [x, y, size] of [[41, 222, 3], [103, 231, 2], [151, 187, 3], [240, 210, 3], [348, 226, 4], [37, 352, 3], [125, 379, 3], [260, 379, 3], [353, 345, 2]]) {
    star(x, y, size, "rgba(239,224,174,0.52)");
  }
  for (let i = 0; i < 6; i++) {
    const y = 389 + 9 * i;
    ctx.beginPath();
    ctx.moveTo(4, y + 10);
    ctx.bezierCurveTo(92, y - 23, 117, y + 7, 169, y + 6);
    ctx.bezierCurveTo(242, y + 3, 277, y - 23, 395, y + 4);
    ctx.strokeStyle = "rgba(136,195,183,0.17)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }
  ctx.restore();
}
function drawMeter(x, title, amount, lower) {
  panel(x - 44, 162, 88, 41, 11, "#101e2e", lower ? "#a97d50" : "#485d68");
  label(title, x, 173, 11, palette.muted, "center");
  label(amount, x, 190, 22, lower ? palette.amber : palette.teal, "center", 700);
}
function hookPoint(arm) {
  const distance = arm * ARM_SPACING;
  return { x: PIVOT.x + distance * Math.cos(tilt), y: PIVOT.y + distance * Math.sin(tilt) };
}
function drawBeam(left, right) {
  drawStageBackdrop();
  drawMeter(85, "左侧力矩", left, left > right);
  drawMeter(305, "右侧力矩", right, right > left);
  path([[195, 165], [195, PIVOT.y - 8]], "#c1946b", 1.6);
  circle(195, 165, 5, "#152636", "#f4c58e");
  for (const y of [181, 190, 199]) circle(195, y, 2.5, "#c9a274");
  ctx.save();
  ctx.translate(PIVOT.x, PIVOT.y);
  ctx.rotate(tilt);
  panel(-155, -5, 310, 10, 5, verticalGradient(-5, 5, "#fae1a6", "#946044"), "#f1c995");
  path([[-149, -2], [149, -2]], "#fff0c0");
  ctx.restore();
  for (const arm of ARMS) drawHook(arm);
  circle(195, PIVOT.y, 12, "#916848", "#f5cd8d", 2);
  circle(195, PIVOT.y, 7, "#172737", "#f5cd8d");
  star(195, PIVOT.y, 4, "#fff0ca");
  panel(108, 397, 174, 26, 13, "#101f2e", "#405965");
  label("力矩 = 重量 × 距离", 195, 410, 13, palette.muted, "center", 600);
}
function drawHook(arm) {
  const { x, y } = hookPoint(arm);
  const closed = round.order.closed.includes(arm);
  const id = Object.keys(round.placements).find((charm) => round.placements[charm] === arm);
  const available = round.selected && !id && !closed;
  const highlight = id && round.selected === id;
  const color = closed ? "#82939b" : available || highlight ? palette.teal : "#f3cf95";
  panel(x - 18, y - 31, 36, 20, 8, "#132335", closed ? "#586872" : "#62747b");
  label(armLabel(arm), x, y - 21, 11, closed ? "#a1b1b9" : palette.text, "center", 650);
  path([[x, y + 4], [x, y + 13]], color, 1.5);
  if (available || highlight) circle(x, y + 20, 14, "#264b52", "#6cb9b0");
  circle(x, y + 20, 7, closed ? "#303b48" : "#152b39", color, 1.7);
  if (closed) {
    path([[x - 3, y + 17], [x + 3, y + 23]], color, 1.4);
    path([[x + 3, y + 17], [x - 3, y + 23]], color, 1.4);
  }
  if (id) {
    const length = 61 + Math.abs(arm) % 2 * 10;
    path([[x, y + 27], [x, y + length - 14]], color, 1.4);
    drawCharm(id, x, y + length, 0.93);
    panel(x - 12, y + length + 19, 24, 19, 7, "#10212d", "#607e7c");
    label(round.order.weights[id], x, y + length + 28, 12, palette.teal, "center", 700);
  }
  if (!won) hotspot(x - 21.5, y - 32, 43, id ? 140 : 68, "hook", arm);
}
function drawTray(charms) {
  label("订单吊坠", 19, 461, 17, palette.text, "left", 700);
  label("数字为重量", 372, 461, 13, palette.muted, "right");
  const gap = 8;
  const width = (354 - (charms.length - 1) * gap) / charms.length;
  charms.forEach((id, index) => {
    const x = 18 + index * (width + gap);
    const center = x + width / 2;
    const selected = round.selected === id;
    const arm = round.placements[id];
    panel(x, 482, width, 93, 13, selected ? "#294b53" : "#1b2e40", selected ? palette.teal : "#526573");
    panel(x + 8, 491, 22, 19, 7, "#0f2030");
    label(round.order.weights[id], x + 19, 500, 12, palette.brass, "center", 700);
    if (arm) label(armLabel(arm), x + width - 9, 500, 11, palette.teal, "right", 650);
    ctx.save();
    ctx.globalAlpha = arm && !selected ? 0.65 : 1;
    drawCharm(id, center, 526, 0.88);
    ctx.restore();
    label(CHARM_NAMES[id], center, 557, 14, selected ? palette.teal : palette.text, "center", 650);
    hotspot(x, 482, width, 93, "charm", id);
  });
}
function drawButton(title, action) {
  panel(18, 625, 354, 50, 15, verticalGradient(625, 675, "#f9dca5", "#e8b97c"), "#ffe9bc");
  label(title, 195, 650, 19, "#291f20", "center", 750);
  hotspot(18, 625, 354, 50, action, null);
}
function drawWin(left) {
  panel(18, 451, 354, 154, 19, "#1d3945", "#6db7ad");
  star(92, 508, 11, palette.brass);
  star(298, 508, 9, palette.brass);
  star(113, 487, 4, palette.teal);
  star(282, 534, 4, palette.teal);
  label("风铃平衡了", 195, 496, 28, palette.text, "center", 750, "serif");
  label("左 " + left + " ＝ 右 " + left, 195, 538, 23, palette.teal, "center", 750);
  label("吊坠和挂点都已验收", 195, 577, 15, palette.muted, "center");
  drawButton("再来一局", "replay");
}
function hotspot(x, y, w, h, action, value) {
  hotspots.push({ x, y, w, h, action, value });
}
function drawFrame() {
  queued = false;
  if (!viewport || !round) return;
  const now = Date.now();
  const elapsed = Math.min(48, Math.max(10, now - previousFrame));
  previousFrame = now;
  tilt += (goalTilt - tilt) * (1 - Math.exp(-elapsed / 65));
  if (Math.abs(tilt - goalTilt) < 1e-3) tilt = goalTilt;
  const { width, height, ratio, scale, x, y } = viewport;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.fillStyle = verticalGradient(0, height, "#131d2a", "#0b1625");
  ctx.fillRect(0, 0, width, height);
  ctx.setTransform(ratio * scale, 0, 0, ratio * scale, x * ratio, y * ratio);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  hotspots = [];
  const { left, right, count } = measure(round);
  const charms = Object.keys(round.order.weights);
  drawHeader(count, charms.length);
  drawBeam(left, right);
  if (won) {
    drawWin(left);
  } else {
    drawTray(charms);
    label(message || "先点吊坠，再点挂点", 195, 600, 15, difficultyMessage ? palette.amber : palette.muted, "center", 600);
    drawButton("验收风铃", "submit");
  }
  if (tilt !== goalTilt) requestDraw();
}
function requestDraw() {
  if (queued) return;
  queued = true;
  if (typeof requestAnimationFrame === "function") requestAnimationFrame(drawFrame);
  else setTimeout(drawFrame, 16);
}
function applyTouch(hit) {
  if (hit.action === "replay") {
    startRound((round.index + 1) % ORDERS.length);
    return;
  }
  difficultyMessage = false;
  if (hit.action === "charm") {
    const id = hit.value;
    const result = select(round, id);
    message = round.selected ? "已选" + CHARM_NAMES[id] + "，点空钩" : "先点吊坠，再点挂点";
    report("select", { round: roundNumber, id, result, selected: round.selected });
  } else if (hit.action === "hook") {
    const arm = hit.value;
    const id = round.selected || Object.keys(round.placements).find((charm) => round.placements[charm] === arm) || null;
    const result = useHook(round, arm);
    const messages = {
      hang: "挂上了。点已挂钩可取回",
      move: "已换挂点。点已挂钩可取回",
      remove: "已取回" + (id ? CHARM_NAMES[id] : "") + "，可重新选择",
      choose: "先点下方的吊坠",
      closed: "这个挂点封闭，请换一个",
      same: "它已经挂在这里，请点别的空钩",
      occupied: "这个挂点已有吊坠，请点空钩"
    };
    message = messages[result];
    difficultyMessage = ["closed", "occupied", "same"].includes(result);
    report("hook", { ...progress(), arm, id, result });
    const { left, right } = measure(round);
    goalTilt = Math.max(-0.2, Math.min(0.2, (right - left) * 0.016));
  } else if (hit.action === "submit") {
    const result = evaluate(round);
    won = result === "balanced";
    difficultyMessage = !won;
    const { left, right } = measure(round);
    const lower = left > right ? "左" : "右";
    message = result === "uneven" ? lower + "侧多 " + Math.abs(left - right) + " 力矩，试着换挂点" : result === "incomplete" ? "还没挂齐订单吊坠" : result === "illegal" ? "请调整挂点后再验收" : "";
    report("settlement", { ...progress(), result, phase: won ? "won" : "playing" });
  }
  requestDraw();
}
function touchPoint(touch) {
  const x = touch.clientX == null ? touch.x : touch.clientX;
  const y = touch.clientY == null ? touch.y : touch.clientY;
  return { x: (x - viewport.x) / viewport.scale, y: (y - viewport.y) / viewport.scale };
}
function targetAt(point) {
  return hotspots.find(({ x, y, w, h }) => point.x >= x && point.x <= x + w && point.y >= y && point.y <= y + h);
}
function touchStart(event) {
  if (finger || !viewport) return;
  const touch = event.changedTouches && event.changedTouches[0] || event.touches && event.touches[0];
  if (!touch) return;
  const point = touchPoint(touch);
  const hit = targetAt(point);
  if (hit) finger = { identifier: touch.identifier, point, hit };
}
function touchEnd(event) {
  if (!finger) return;
  const touch = Array.from(event.changedTouches || []).find((item) => item.identifier === finger.identifier);
  if (!touch) return;
  const { point, hit } = finger;
  finger = null;
  const end = touchPoint(touch);
  const release = targetAt(end);
  if (release && release.action === hit.action && release.value === hit.value && Math.hypot(end.x - point.x, end.y - point.y) < 14) applyTouch(hit);
}
api.onTouchStart(touchStart);
api.onTouchEnd(touchEnd);
api.onTouchCancel(() => {
  finger = null;
});
if (typeof api.onWindowResize === "function") api.onWindowResize(resize);
if (typeof api.onShow === "function") api.onShow(resize);
if (typeof api.onHide === "function") api.onHide(() => {
  finger = null;
});
report("boot", { phase: "loading" });
resize();
startRound(Math.min(ORDERS.length - 1, Math.max(0, (globalThis.__PORTFOLIO_LEVEL || mobileLevel.level || 1) - 1)));
