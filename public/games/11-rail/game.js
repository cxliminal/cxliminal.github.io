var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// rail.js
var require_rail = __commonJS({
  "rail.js"(exports, module) {
    var MODES2 = ["hold", "main", "siding"];
    var LEVELS2 = [
      {
        name: "雾岚初班",
        last: 6,
        gates: [2, 4],
        length: 2,
        starts: [0, 6],
        limit: 9,
        eastHold: 0,
        briefing: "试试让橙车走侧线，蓝车走主线。"
      },
      {
        name: "西口压车",
        last: 7,
        gates: [1, 4],
        length: 3,
        starts: [2, 7],
        limit: 8,
        eastHold: 0,
        briefing: "橙车已过西岔口，谁还能绕行？"
      },
      {
        name: "松谷折返",
        last: 8,
        gates: [2, 6],
        length: 3,
        starts: [1, 7],
        limit: 8,
        eastHold: 0,
        briefing: "支线较短，留意两车出岔口的时机。"
      },
      {
        name: "暮色封锁",
        last: 8,
        gates: [3, 6],
        length: 4,
        starts: [0, 8],
        limit: 10,
        eastHold: 2,
        briefing: "东站红灯，蓝车到第 3 拍才能开出。"
      }
    ];
    function goal2(level, train) {
      return train === 0 ? level.last : 0;
    }
    function newRound2(level) {
      return {
        beat: 0,
        positions: [...level.starts],
        orders: ["main", "main"],
        phase: "running",
        reason: ""
      };
    }
    function plan2(level, state2) {
      const positions = state2.positions.slice();
      const held = [false, false];
      for (let train = 0; train < positions.length; train++) {
        const from = state2.positions[train];
        const order2 = state2.orders[train];
        if (from === goal2(level, train) || order2 === "hold") continue;
        if (train === 1 && from === level.last && state2.beat < level.eastHold) {
          held[train] = true;
          continue;
        }
        const direction = train === 0 ? 1 : -1;
        const firstSiding = level.last + 1;
        const lastSiding = level.last + level.length;
        if (from > level.last) {
          if (train === 0 && from === lastSiding) positions[train] = level.gates[1];
          else if (train === 1 && from === firstSiding) positions[train] = level.gates[0];
          else positions[train] += direction;
        } else if (from === level.gates[train] && order2 === "siding") {
          positions[train] = train === 0 ? firstSiding : lastSiding;
        } else {
          positions[train] += direction;
        }
      }
      const same = positions[0] === positions[1];
      const swap = positions[0] === state2.positions[1] && positions[1] === state2.positions[0];
      return { positions, held, conflict: same ? "same" : swap ? "swap" : "" };
    }
    function advance2(level, state2) {
      if (state2.phase !== "running") return state2;
      const next = plan2(level, state2);
      const beat = state2.beat + 1;
      if (next.conflict) {
        return { ...state2, beat, phase: "failed", reason: next.conflict, blocked: next.positions };
      }
      const arrived = next.positions.every((position, train) => position === goal2(level, train));
      const phase = arrived ? "won" : beat >= level.limit ? "failed" : "running";
      return { ...state2, beat, positions: next.positions, phase, reason: phase === "failed" ? "timeout" : "" };
    }
    function nodeName2(level, position) {
      if (position === 0) return "西站";
      if (position === level.last) return "东站";
      if (position > level.last) return "侧" + (position - level.last);
      return "主" + position;
    }
    module.exports = { MODES: MODES2, LEVELS: LEVELS2, goal: goal2, newRound: newRound2, plan: plan2, advance: advance2, nodeName: nodeName2 };
  }
});

// game.js
var { MODES, LEVELS, goal, newRound, plan, advance, nodeName } = require_rail();
var portfolioLevel = globalThis.__PORTFOLIO_LEVEL_CONFIG || { level: 1, layout: [] };
var baseRailLevels = LEVELS.slice();
for (var railIndex = LEVELS.length; railIndex < 120; railIndex += 1) {
  var railSeed = portfolioLevel.layout?.[railIndex % (portfolioLevel.layout?.length || 1)] || railIndex;
  var railLast = 6 + (railIndex % 8);
  var railGateA = 1 + ((railSeed + railIndex) % Math.max(2, railLast - 2));
  var railGateB = Math.min(railLast - 1, railGateA + 2 + ((railIndex + railSeed) % 3));
  LEVELS.push({
    name: `独立调度 ${String(railIndex + 1).padStart(3, "0")}`,
    last: railLast,
    gates: [railGateA, railGateB],
    length: 2 + (railIndex % 4),
    starts: [railIndex % 3, railLast - (railIndex % 3)],
    limit: 8 + (railIndex % 7),
    eastHold: railIndex % 5,
    briefing: `第 ${railIndex + 1} 关：侧线与主线的时序重新编排。`
  });
}
var canvas = tt.createCanvas();
var ctx = canvas.getContext("2d");
var WIDTH = 390;
var HEIGHT = 665;
var C = {
  bg: "#102d28",
  panel: "#183c33",
  edge: "#356057",
  cream: "#fff2d6",
  muted: "#adc6b5",
  orange: "#ffc07e",
  blue: "#9ee3f3",
  alert: "#ff9f8e"
};
var trains = [
  { name: "橙车", color: C.orange, icon: "→" },
  { name: "蓝车", color: C.blue, icon: "←" }
];
var labels = { hold: "停车", main: "走主线", siding: "进侧线" };
var reasons = {
  same: ["同格阻塞", "两辆车的下一拍都要占用同一格。"],
  swap: ["迎面阻塞", "同一段轨道不能同时相向通过。"],
  timeout: ["调度超时", "拍数已用完，还有列车未到终点。"]
};
var levelIndex = Math.min(LEVELS.length - 1, Math.max(0, (globalThis.__PORTFOLIO_LEVEL || portfolioLevel.level || 1) - 1));
var state = newRound(LEVELS[levelIndex]);
var intro = true;
var round = 0;
var view;
var hits = [];
function report(event, fields) {
  console.info("[11-rail] " + JSON.stringify({ event, level: levelIndex + 1, round, ...fields }));
}
function resize() {
  const info = typeof tt.getWindowInfo === "function" ? tt.getWindowInfo() : tt.getSystemInfoSync();
  const width = info.windowWidth || info.screenWidth;
  const height = info.windowHeight || info.screenHeight;
  const safe = info.safeArea || {};
  const capsule = tt.getMenuButtonBoundingClientRect?.();
  const upper = Math.max(0, safe.top || 0, capsule?.bottom || 0) + 6;
  const lower = Math.min(height, safe.bottom || height) - 6;
  const left = Math.max(0, safe.left || 0);
  const right = Math.min(width, safe.right || width);
  const scale = Math.min((right - left) / WIDTH, (lower - upper) / HEIGHT);
  const dpr = Math.min(3, Math.max(1, info.pixelRatio || 1));
  view = {
    width,
    height,
    scale,
    dpr,
    x: left + (right - left - WIDTH * scale) / 2,
    y: upper + (lower - upper - HEIGHT * scale) / 2
  };
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  render();
}
function roundPath(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function box(x, y, w, h, r, fill, stroke) {
  roundPath(x, y, w, h, r);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.lineWidth = 1;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}
function type(words, x, y, size, color = C.cream, weight = 500, align = "left") {
  ctx.fillStyle = color;
  ctx.font = weight + " " + size + "px sans-serif";
  ctx.textBaseline = "middle";
  ctx.textAlign = align;
  ctx.fillText(words, x, y);
}
function path(points, fill, stroke, width = 1) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
  if (fill) {
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}
function circle(x, y, radius, fill, stroke, width = 1) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.lineWidth = width;
    ctx.strokeStyle = stroke;
    ctx.stroke();
  }
}
function button(words, x, y, w, h, run, selected = false, color = C.cream, size = 15, enabled = true) {
  box(x, y, w, h, 11, !enabled ? "#1a3832" : selected ? color : C.panel, selected ? null : C.edge);
  type(words, x + w / 2, y + h / 2, size, !enabled ? "#9db7a9" : selected ? C.bg : color, 750, "center");
  if (enabled) hits.push({ x, y, w, h, run });
}
function paintTree(x, y, s, color) {
  path([[x - 1, y + s * 0.2], [x + 1, y + s * 0.2], [x + 1, y - s * 0.7], [x - 1, y - s * 0.7]], color);
  path([
    [x, y - s],
    [x - s * 0.28, y - s * 0.45],
    [x - s * 0.13, y - s * 0.46],
    [x - s * 0.36, y],
    [x + s * 0.36, y],
    [x + s * 0.13, y - s * 0.46],
    [x + s * 0.28, y - s * 0.45]
  ], color);
}
function paintStation(x, y) {
  box(x - 15, y - 10, 30, 16, 1, "#cec39b");
  path([[x - 19, y - 10], [x, y - 24], [x + 19, y - 10]], "#894e3e");
  box(x - 9, y - 6, 6, 6, 1, "#345847");
  box(x + 3, y - 6, 6, 12, 1, "#345847");
  path([[x - 20, y + 6], [x + 20, y + 6]], null, "#253e34", 3);
}
function paintLandscape(variant) {
  const sky = ctx.createLinearGradient(0, 134, 0, 376);
  sky.addColorStop(0, variant === 3 ? "#e7ad88" : "#e6c78f");
  sky.addColorStop(0.45, "#9caf86");
  sky.addColorStop(1, "#376657");
  ctx.fillStyle = sky;
  ctx.fillRect(18, 134, 354, 245);
  circle(297 - variant * 11, 175 + variant * 5, 25, "#f8e3ab");
  path([
    [18, 214],
    [48, 190],
    [77, 196],
    [113, 159],
    [127, 168],
    [147, 160],
    [185, 207],
    [221, 187],
    [248, 202],
    [305, 161],
    [321, 181],
    [337, 174],
    [372, 209],
    [372, 378],
    [18, 378]
  ], "#86a085");
  path([
    [18, 236],
    [53, 221],
    [82, 213],
    [105, 222],
    [151, 189],
    [175, 199],
    [214, 178],
    [250, 219],
    [278, 231],
    [322, 204],
    [352, 209],
    [372, 226],
    [372, 378],
    [18, 378]
  ], "#608a72");
  path([
    [18, 255],
    [79, 238],
    [119, 249],
    [160, 254],
    [218, 229],
    [271, 239],
    [312, 224],
    [372, 241],
    [372, 378],
    [18, 378]
  ], "#497563");
  path([
    [18, 314],
    [79, 300],
    [122, 304],
    [167, 320],
    [212, 354],
    [257, 363],
    [314, 354],
    [372, 355],
    [372, 378],
    [265, 378],
    [176, 355],
    [123, 326],
    [68, 321],
    [18, 339]
  ], "#568b84");
  path([[20, 319], [70, 309], [119, 313], [173, 335], [202, 353], [239, 362]], "#7fa392");
  for (let i = 0; i < 32; i++) {
    const x = 21 + i * 11;
    const y = 242 + i * 7 % 15 - Math.sin(i * 0.24) * 10;
    paintTree(x, y, 9 + i * 17 % 15, i % 3 ? "#365d50" : "#3e6a56");
  }
  for (let i = 0; i < 16; i++) {
    const x = 23 + i * 23;
    paintTree(x, 341 + i * 11 % 22, 6 + i * 7 % 13, i % 2 ? "#396356" : "#467463");
  }
}
function coordinates(level) {
  const nodes = Array.from({ length: level.last + 1 }, (_, i) => [46 + i * 298 / level.last, 270]);
  const x1 = nodes[level.gates[0]][0];
  const x2 = nodes[level.gates[1]][0];
  for (let i = 0; i < level.length; i++) {
    nodes.push([x1 + (i + 1) * (x2 - x1) / (level.length + 1), 325]);
  }
  return nodes;
}
function track(points, bed, rail) {
  path(points, null, bed, 13);
  for (let i = 1; i < points.length; i++) {
    const [x, y] = points[i - 1];
    const dx = points[i][0] - x;
    const dy = points[i][1] - y;
    const length = Math.hypot(dx, dy);
    for (let d = 5; d < length; d += 9) {
      const tx = x + dx * d / length;
      const ty = y + dy * d / length;
      const acrossX = 6 * dy / length;
      const acrossY = 6 * dx / length;
      path([[tx - acrossX, ty + acrossY], [tx + acrossX, ty - acrossY]], null, "#85725b", 1.5);
    }
  }
  for (const offset of [-2.6, 2.6]) {
    path(points.map(([x, y]) => [x, y + offset]), null, rail, 1.4);
  }
}
function paintTrain(x, y, train) {
  const { color } = trains[train];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(train === 0 ? 1 : -1, 1);
  box(-15, -10, 29, 12, 3, "#142a26");
  circle(-8, 0, 3, "#142a26");
  circle(8, 0, 3, "#142a26");
  path([[-15, -3], [-15, -14], [-12, -17], [5, -17], [9, -13], [15, -11], [16, -4]], color);
  box(-11, -14, 6, 5, 1, "#31483f");
  box(-2, -14, 7, 5, 1, "#31483f");
  box(10, -9, 4, 3, 1, "#fff1c4");
  ctx.restore();
}
function ghost(x, y, color) {
  path([[x, y - 19], [x + 8, y - 10], [x, y - 1], [x - 8, y - 10]], "#18372e", color, 2);
}
function paintMap(level, next) {
  const nodes = coordinates(level);
  const branches = [nodes[level.gates[0]], ...nodes.slice(level.last + 1), nodes[level.gates[1]]];
  ctx.save();
  roundPath(18, 134, 354, 245, 16);
  ctx.clip();
  paintLandscape(levelIndex);
  box(29, 146, 64, 24, 5, "#284b3c");
  type("行车图", 61, 158, 12, C.cream, 750, "center");
  track(branches, "#5d5642", "#ecd098");
  track(nodes.slice(0, level.last + 1), "#3e4538", "#f5e0b5");
  paintStation(46, 247);
  paintStation(344, 247);
  box(29, 203, 34, 20, 5, "#284b3c");
  box(327, 203, 34, 20, 5, "#284b3c");
  type("西站", 46, 213, 10, C.cream, 700, "center");
  type("东站", 344, 213, 10, C.cream, 700, "center");
  for (let i = 0; i < nodes.length; i++) {
    const [x, y] = nodes[i];
    const junction = level.gates.includes(i);
    circle(x, y, junction ? 5 : 3.5, junction ? "#ffdda0" : "#e7e1c3", "#314d41", 1.5);
    const label = i === 0 || i === level.last ? "" : nodeName(level, i);
    if (label) type(label, x, y + 15, 10, "#f6ebce", junction ? 800 : 600, "center");
  }
  for (let i = 0; i < state.positions.length; i++) {
    const [x, y] = nodes[state.positions[i]];
    if (state.positions[i] === goal(level, i)) {
      circle(x, y - 12, 10, "#204538", trains[i].color, 1.8);
      type("✓", x, y - 12, 13, trains[i].color, 800, "center");
    } else paintTrain(x, y, i);
  }
  if (next) {
    for (let i = 0; i < next.positions.length; i++) {
      const to = next.positions[i];
      if (to === state.positions[i]) continue;
      const [x, y] = nodes[to];
      const shift = next.conflict === "same" ? i === 0 ? -7 : 7 : 0;
      ghost(x + shift, y - 18, trains[i].color);
    }
  }
  if (state.blocked) {
    for (const location of new Set(state.blocked)) {
      const [x, y] = nodes[location];
      circle(x, y - 27, 11, "#862f31");
      type("×", x, y - 28, 19, "#fff1dc", 800, "center");
    }
  }
  box(24, 352, 342, 21, 6, "#244d42");
  type("◇ 下一拍落点", 34, 362, 11, C.cream, 700);
  type("主线", 277, 362, 11, C.cream, 650);
  type("侧线", 333, 362, 11, C.cream, 650);
  path([[262, 362], [272, 362]], null, "#f5e0b5", 1.8);
  path([[318, 362], [328, 362]], null, "#dcb67e", 1.8);
  ctx.restore();
  box(18, 134, 354, 245, 16, null, "#5d7e64");
}
function launch(index, via) {
  levelIndex = index;
  state = newRound(LEVELS[index]);
  intro = false;
  round++;
  report("new-round", { via, beat: 0, positions: state.positions, limit: LEVELS[index].limit });
}
function order(train, mode) {
  if (state.orders[train] === mode) return;
  const orders = state.orders.slice();
  orders[train] = mode;
  state = { ...state, orders };
  const next = plan(LEVELS[levelIndex], state);
  report("order", { train, mode, beat: state.beat, next: next.positions, conflict: next.conflict });
}
function step() {
  const level = LEVELS[levelIndex];
  state = advance(level, state);
  report("step", {
    beat: state.beat,
    positions: state.positions,
    phase: state.phase,
    reason: state.reason,
    ...state.blocked ? { blocked: state.blocked } : {}
  });
}
function drawIntro() {
  box(18, 404, 354, 167, 13, C.panel, C.edge);
  type("先发指令，再推进一拍", 33, 431, 20, C.cream, 800);
  type("① 给两辆车设停车、走主线或进侧线。", 33, 467, 14, C.muted);
  type("② 看空心落点。遇到红色预警，先改指令。", 33, 500, 14, C.muted);
  type("③ 两车安全到站，本关通过。", 33, 533, 14, C.muted);
  button("开始调度  →", 18, 588, 354, 58, () => launch(0, "start"), true, C.cream, 20);
}
function drawControls(level, next) {
  const alert = Boolean(next.conflict);
  type(alert ? "下一拍有阻塞风险" : "下一拍 · 设置行车指令", 20, 401, 16, alert ? C.alert : C.cream, 750);
  if (alert) type(next.conflict === "same" ? "两车同格" : "两车对穿", 370, 401, 13, C.alert, 700, "right");
  trains.forEach(({ name, color, icon }, i) => {
    const y = 418 + i * 59;
    const arrived = state.positions[i] === goal(level, i);
    box(18, y, 354, 52, 11, "#142f2a");
    type(name + " " + icon, 28, y + 15, 15, color, 800);
    const to = next.positions[i];
    const outcome = arrived ? "已到" + nodeName(level, to) : next.held[i] ? "红灯 · 留在东站" : (state.positions[i] === to ? "停在 " : "去 ") + nodeName(level, to);
    type(outcome, 28, y + 35, 12, arrived ? color : C.muted, 600);
    MODES.forEach((mode, j) => {
      button(
        labels[mode],
        126 + j * 80,
        y + 3,
        74,
        46,
        () => order(i, mode),
        state.orders[i] === mode && !arrived,
        color,
        13,
        !arrived
      );
    });
  });
  type("指令会保留，进侧线仅在入口岔格生效。", 20, 551, 13, C.muted);
  const hints = ["同一格或同一段轨道一次只容一辆车。", "先让能进侧线的车腾开主线。", "侧线和主线共用两个岔口。", "红灯只限制蓝车从东站开出。"];
  type(hints[levelIndex % hints.length], 20, 571, 13, C.muted);
  button("重开", 18, 588, 95, 58, () => launch(levelIndex, "restart"), false, C.cream, 16);
  button("推进一拍  →", 125, 588, 247, 58, step, true, alert ? C.alert : C.cream, 19);
}
function drawResult(level) {
  const won = state.phase === "won";
  const last = levelIndex === LEVELS.length - 1;
  const color = won ? C.orange : C.alert;
  const [title, detail] = won ? [last ? "全线通车" : "安全会车", "橙车抵达东站，蓝车抵达西站。"] : reasons[state.reason];
  box(18, 404, 354, 167, 13, C.panel, color);
  type(title, 33, 439, 28, color, 800);
  type(detail, 33, 480, 15, C.cream, 650);
  const progress = won ? "本关用时 " + state.beat + " / " + level.limit + " 拍" : "第 " + state.beat + " 拍发生" + (state.reason === "timeout" ? "超时" : "阻塞") + "，可重新调度。";
  type(progress, 33, 528, 14, C.muted);
  if (won) {
    button("重玩本关", 18, 588, 111, 58, () => launch(levelIndex, "replay"), false, C.cream, 15);
    button(
      last ? "从首班再来  →" : "下一关  →",
      141,
      588,
      231,
      58,
      () => launch(last ? 0 : levelIndex + 1, last ? "campaign-replay" : "next"),
      true,
      C.cream,
      19
    );
  } else {
    button("重新调度  →", 18, 588, 354, 58, () => launch(levelIndex, "retry"), true, C.cream, 19);
  }
}
function render() {
  const { dpr, width, height, scale, x, y } = view;
  hits = [];
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, width, height);
  ctx.setTransform(scale * dpr, 0, 0, scale * dpr, x * dpr, y * dpr);
  const level = LEVELS[levelIndex];
  const next = !intro && state.phase === "running" ? plan(level, state) : null;
  type("第 " + (levelIndex + 1) + " / " + LEVELS.length + " 关 · " + level.name, 20, 22, 14, C.orange, 750);
  type("山城错车站", 18, 56, 35, C.cream, 800);
  box(273, 38, 99, 38, 9, C.panel, C.edge);
  type(state.beat + " / " + level.limit + " 拍", 323, 57, 15, C.cream, 800, "center");
  type("橙车 → 东站    蓝车 → 西站", 20, 92, 15, C.cream, 700);
  type(level.briefing, 20, 115, 14, C.muted);
  paintMap(level, next);
  if (intro) drawIntro();
  else if (state.phase === "running") drawControls(level, next);
  else drawResult(level);
}
function handleTouch(event) {
  const points = event.changedTouches || event.touches;
  if (!points?.length || !view) return;
  const point = points[0];
  const x = ((point.clientX ?? point.x ?? point.pageX) - view.x) / view.scale;
  const y = ((point.clientY ?? point.y ?? point.pageY) - view.y) / view.scale;
  const hit = hits.find((rect) => x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h);
  if (!hit) return;
  hit.run();
  render();
}
resize();
tt.onTouchEnd(handleTouch);
if (tt.onWindowResize) tt.onWindowResize(resize);
if (tt.onShow) tt.onShow(resize);
report("ready", { width: view.width, height: view.height, x: view.x, y: view.y, scale: view.scale, dpr: view.dpr });
