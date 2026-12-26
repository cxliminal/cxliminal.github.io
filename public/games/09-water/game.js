import { water, shareLeft } from "../stages/puzzles.js";
// game.js
(() => {
  "use strict";
  const api = tt;
  const canvas = api.createCanvas();
  const ctx = canvas.getContext("2d");
  const W = 390;
  const H = 716;
  const { supply: SUPPLY, target, initial, limit, ratios, reserve } = water(tt.stage);
  const MODES = ["left", "right", "split"];
  const MODE_NAMES = { left: "左流", right: "右流", split: "双流" };
  const PHASE_TIME = [0, 360, 880, 1440, 1650, 2150];
  const FINISH_TIME = 2360;
  const gates = [
    { id: "gate1", name: "一号闸", x: 195, y: 282, initial: "split" },
    { id: "gate2", name: "二号闸", x: 104, y: 360, initial: "left" },
    { id: "gate3", name: "三号闸", x: 286, y: 360, initial: "right" },
    { id: "gate4", name: "四号闸", x: 195, y: 443, initial: "split" }
  ];
  const pools = [
    { id: "reed", name: "芦池", x: 63 },
    { id: "jade", name: "青池", x: 151 },
    { id: "lotus", name: "荷池", x: 239 },
    { id: "sand", name: "沙池", x: 327 }
  ];
  gates.forEach((gate, i) => { gate.initial = initial[i]; });
  const reaches = [
    { from: "source", to: "gate1", tier: 0, points: [[195, 229], [195, 282]] },
    { from: "gate1", to: "gate2", tier: 1, side: "left", points: [[195, 282], [195, 302], [181, 320], [119, 320], [104, 336], [104, 360]] },
    { from: "gate1", to: "gate3", tier: 1, side: "right", points: [[195, 282], [195, 302], [209, 320], [271, 320], [286, 336], [286, 360]] },
    { from: "gate2", to: "reed", tier: 2, side: "left", points: [[104, 360], [104, 380], [90, 396], [74, 396], [63, 411], [63, 507]] },
    { from: "gate2", to: "join", tier: 2, side: "right", points: [[104, 360], [104, 380], [120, 398], [168, 398], [195, 421]] },
    { from: "gate3", to: "join", tier: 2, side: "left", points: [[286, 360], [286, 380], [270, 398], [222, 398], [195, 421]] },
    { from: "gate3", to: "sand", tier: 2, side: "right", points: [[286, 360], [286, 380], [300, 396], [316, 396], [327, 411], [327, 507]] },
    { from: "join", to: "gate4", tier: 3, points: [[195, 421], [195, 443]] },
    { from: "gate4", to: "jade", tier: 4, side: "left", points: [[195, 443], [195, 461], [181, 474], [162, 474], [151, 486], [151, 507]] },
    { from: "gate4", to: "lotus", tier: 4, side: "right", points: [[195, 443], [195, 461], [209, 474], [228, 474], [239, 486], [239, 507]] }
  ].map((reach) => {
    const lengths = reach.points.slice(1).map(([x, y], i) => {
      const [previousX, previousY] = reach.points[i];
      return Math.hypot(x - previousX, y - previousY);
    });
    return { ...reach, lengths, length: lengths.reduce((total, length) => total + length, 0) };
  });
  const mainButton = { x: 18, y: 648, w: 354, h: 53 };
  const gateButtons = gates.map((gate) => ({ id: gate.id, x: gate.x - 32, y: gate.y - 32, w: 64, h: 64 }));
  const colors = {
    paper: "#edf1e1",
    ink: "#193e37",
    muted: "#4a675a",
    forest: "#142f2e",
    edge: "#485f53",
    channel: "#1c3c39",
    hot: "#ffe29b",
    water: "#6ce3d8"
  };
  function keyed(items, value) {
    const result = {};
    for (const item of items) result[item.id] = value(item);
    return result;
  }
  function newRound(round) {
    return {
      phase: "planning",
      round,
      turns: 0,
      time: 0,
      lastGate: null,
      flow: [],
      modes: keyed(gates, (gate) => gate.initial),
      received: { ...reserve }
    };
  }
  let state = newRound(1);
  let viewport;
  let press = null;
  let queued = false;
  let flowStarted = 0;
  let reaction = null;
  function routeWater(modes) {
    const at = { source: SUPPLY };
    return reaches.map((reach) => {
      const incoming = at[reach.from] || 0;
      const mode = modes[reach.from];
      let amount = incoming;
      if (reach.side) {
        if (mode === "split") {
          const left = shareLeft(incoming, ratios[Number(reach.from.slice(-1)) - 1]);
          amount = reach.side === "left" ? left : incoming - left;
        } else if (mode !== reach.side) {
          amount = 0;
        }
      }
      at[reach.to] = (at[reach.to] || 0) + amount;
      return amount;
    });
  }
  function advanceFlow(time) {
    state.time = Math.min(time, FINISH_TIME);
    for (const pool of pools) {
      const reachIndex = reaches.findIndex((reach) => reach.to === pool.id);
      const arrival = PHASE_TIME[reaches[reachIndex].tier + 1];
      const fill = Math.max(0, Math.min(1, (time - arrival) / 170));
      state.received[pool.id] = reserve[pool.id] + Math.floor(state.flow[reachIndex] * fill);
    }
    if (state.time === FINISH_TIME) {
      state.phase = pools.every(p => state.received[p.id] === target[p.id]) ? "won" : "lost";
      tt.finishStage(state.phase === "won");
      reportState("settled");
    }
  }
  function turnGate(id) {
    state.turns++;
    state.modes[id] = MODES[(MODES.indexOf(state.modes[id]) + 1) % MODES.length];
    state.lastGate = id;
    reaction = { id, until: Date.now() + 300 };
  }
  function activate(id) {
    tt.startStage();
    if (state.phase === "won" || state.phase === "lost") {
      state = newRound(state.round + 1);
      tt.startStage();
      reportState("replay");
    } else if (id === "main") {
      state.flow = routeWater(state.modes);
      state.phase = "flowing";
      flowStarted = Date.now();
      reportState("release");
    } else if (state.turns < limit) {
      turnGate(id);
      reportState(id);
    }
  }
  function resize() {
    const info = typeof api.getWindowInfo === "function" ? api.getWindowInfo() : api.getSystemInfoSync();
    const width = info.windowWidth || info.screenWidth;
    const height = info.windowHeight || info.screenHeight;
    const area = info.safeArea || {};
    const capsule = api.getMenuButtonBoundingClientRect ? api.getMenuButtonBoundingClientRect() : null;
    const top = Math.max(12, (area.top || 0) + 8, (capsule && capsule.bottom || 0) + 8);
    const bottom = Math.max(12, height - (area.bottom || height) + 8);
    const available = height - top - bottom;
    const scale = Math.min(width / W, available / H);
    const ratio = Math.min(3, Math.max(1, info.pixelRatio || 1));
    viewport = { width, height, scale, ratio, x: (width - W * scale) / 2, y: top + (available - H * scale) / 2 };
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    press = null;
    requestDraw();
  }
  function write(label, x, y, size, color = colors.ink, weight = 600, align = "left") {
    ctx.fillStyle = color;
    ctx.font = weight + " " + size + "px sans-serif";
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(label, x, y);
  }
  function rect(x, y, w, h, r, fill) {
    const radius = Math.min(r, w / 2, h / 2);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.fill();
  }
  function circle(x, y, radius, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  function stroke(points, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
    ctx.stroke();
  }
  function drop(x, y, size, fill) {
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.bezierCurveTo(x - size * 0.45, y - size * 0.25, x - size * 0.95, y, x - size * 0.68, y + size * 0.57);
    ctx.bezierCurveTo(x - size * 0.4, y + size * 1.15, x + size * 0.4, y + size * 1.15, x + size * 0.68, y + size * 0.57);
    ctx.bezierCurveTo(x + size * 0.95, y, x + size * 0.45, y - size * 0.25, x, y - size);
    ctx.fill();
  }
  function drawHeader() {
    write("目标 · " + Object.values(target).filter(Boolean).length + " 座水池", 19, 12, 14, colors.muted, 700);
    write("水源 " + SUPPLY + " 份", 371, 12, 14, colors.muted, 700, "right");
    write("分水引流", 17, 50, 40, colors.ink, 800);
    const tip = tt.stage < 4 ? "点闸门改变流向，让每池水量达到目标" :
      Object.values(reserve).some(Boolean) ? "绕开已满的池子，双流余数归左侧" : "双流按闸旁比例分水，余数归左侧";
    write(tip, 19, 88, 17);
    rect(18, 111, 354, 54, 16, "#d4e5cb");
    circle(46, 138, 15, "#286b57");
    drop(46, 137, 8, "#c5f1d9");
    write("实收 / 目标", 69, 138, 17, "#235541", 750);
    write("剩余 " + (limit - state.turns) + " 次调闸", 348, 138, 19, colors.ink, 800, "right");
  }
  function drawTerrain() {
    rect(18, 182, 354, 403, 22, "#c8d2bd");
    rect(18, 177, 354, 403, 22, colors.forest);
    for (let i = 0; i < 4; i++) {
      const inset = i * 10;
      const left = [[35, 226 + inset], [53, 238 + inset], [78 + inset, 238 + inset], [119 + inset, 269 + inset], [156, 269 + inset]];
      stroke(left, i === 0 ? "#36584b" : "#2a4940", i === 0 ? 1.5 : 1);
      stroke(left.map(([x, y]) => [390 - x, y]), i === 0 ? "#36584b" : "#2a4940", i === 0 ? 1.5 : 1);
    }
    for (const [x, y] of [[58, 326], [142, 360], [248, 359], [330, 326], [112, 466], [278, 465], [42, 452], [348, 452]]) {
      stroke([[x - 4, y + 5], [x - 7, y - 3]], "#3d6050", 1.4);
      stroke([[x, y + 5], [x + 1, y - 7]], "#53705c", 1.4);
      stroke([[x + 3, y + 5], [x + 7, y - 1]], "#3d6050", 1.4);
    }
    write("分流渠", 36, 201, 14, "#d4dfc5", 700);
    circle(337, 201, 4, colors.hot);
    write("开向", 326, 201, 12, "#d4dfc5", 600, "right");
  }
  function drawReach(reach, amount) {
    if (!amount) return;
    const start = PHASE_TIME[reach.tier];
    const duration = PHASE_TIME[reach.tier + 1] - start;
    const fraction = Math.max(0, Math.min(1, (state.time - start) / duration));
    if (fraction === 0) return;
    const trace = [reach.points[0]];
    let remaining = reach.length * fraction;
    for (let i = 0; i < reach.lengths.length && remaining > 0; i++) {
      const [x, y] = reach.points[i];
      const [nextX, nextY] = reach.points[i + 1];
      const ratio = Math.min(1, remaining / reach.lengths[i]);
      trace.push([x + (nextX - x) * ratio, y + (nextY - y) * ratio]);
      remaining -= reach.lengths[i];
    }
    const width = 4 + amount * 0.55;
    stroke(trace, "#2b8981", width + 4);
    stroke(trace, colors.water, width);
    if (fraction < 1) {
      const [tipX, tipY] = trace[trace.length - 1];
      circle(tipX, tipY, width * 0.55, "#c5fbeb");
    }
  }
  function drawPool(pool, isTarget) {
    const x = pool.x - 38;
    const count = state.received[pool.id];
    rect(x, 500, 76, 64, 13, isTarget ? "#d9f299" : "#546e62");
    rect(x + 2, 502, 72, 60, 11, isTarget ? "#365b41" : "#274943");
    if (count) {
      const rise = 56 * count / (SUPPLY + reserve[pool.id]);
      rect(x + 4, 560 - rise, 68, rise, 8, "#358979");
      const rippleY = 560 - rise + 3;
      stroke([[x + 12, rippleY], [x + 27, rippleY], [x + 31, rippleY + 2], [x + 46, rippleY + 2], [x + 52, rippleY], [x + 64, rippleY]], "#7ed6b9", 1.2);
    }
    write(pool.name, pool.x, 518, 15, isTarget ? "#f0ffbd" : "#e2e9da", 750, "center");
    write(count + "/" + target[pool.id], pool.x, 543, 19, "#ffffff", 800, "center");
  }
  function drawArrow(x, y, side, active) {
    const offset = side === "left" ? -1 : 1;
    const tipX = x + offset * 15;
    const color = active ? colors.hot : "#8da096";
    stroke([[x + offset * 3, y], [tipX, y + 8]], color, active ? 2.7 : 1.7);
    stroke([[tipX - offset * 1, y + 2], [tipX, y + 8], [tipX - offset * 6, y + 9]], color, active ? 2.7 : 1.7);
  }
  function drawGate(gate, index, now) {
    const { x, y, id } = gate;
    const mode = state.modes[id];
    const tapped = reaction && reaction.id === id && reaction.until > now;
    const pressed = press && press.id === id;
    if (tapped) {
      const ripple = 1 - (reaction.until - now) / 300;
      ctx.globalAlpha = 0.26 * (1 - ripple);
      circle(x, y, 27 + 13 * ripple, colors.hot);
      ctx.globalAlpha = 1;
    }
    circle(x, y + 2, 25, "#102a28");
    circle(x, y, 23, tapped || pressed ? colors.hot : "#aa8e60");
    circle(x, y, 20, pressed ? "#785b33" : "#264743");
    write(String(index + 1), x, y - 5, 17, "#fbf4dc", 800, "center");
    drawArrow(x, y + 5, "left", mode !== "right");
    drawArrow(x, y + 5, "right", mode !== "left");
    const labelX = x + (index === 1 ? -48 : 48);
    rect(labelX - 18, y - 11, 36, 22, 6, "#153431");
    write(ratios[index].join("∶"), labelX, y, 13, "#ffedbc", 750, "center");
  }
  function drawBoard(now) {
    drawTerrain();
    for (const reach of reaches) stroke(reach.points, colors.edge, 18);
    for (const reach of reaches) stroke(reach.points, colors.channel, 12);
    for (let i = 0; i < reaches.length; i++) drawReach(reaches[i], state.flow[i]);
    circle(195, 225, 21, "#547c69");
    circle(195, 225, 18, "#275b51");
    drop(195, 224, 11, colors.water);
    write("水源", 225, 225, 13, "#c4dcc8");
    for (const item of pools) drawPool(item, target[item.id] > 0);
    gates.forEach((gate, index) => drawGate(gate, index, now));
  }
  function drawFooter() {
    const { phase, lastGate } = state;
    const complete = phase === "won" || phase === "lost";
    const flow = phase === "flowing";
    let label = "开闸试水";
    if (complete) {
      const won = phase === "won";
      write(won ? "引流成功" : "各池水量未对齐", 20, 603, 25, won ? colors.ink : "#795019", 800);
      write(won ? "水源按计划全部送达。" : "对照池边的实收量和目标量，再试一次。", 21, 630, 16, colors.muted);
      label = "再来一局";
    } else if (flow) {
      write("水流正在通过支渠", 195, 616, 17, colors.ink, 700, "center");
      label = "放水中";
    } else {
      const selected = gates.find((gate) => gate.id === lastGate);
      const guide = tt.stage === 1 ? "先把二号闸切到左流，再开闸试水" : "点闸切换 · 左流 → 右流 → 双流";
      const hint = state.turns >= limit ? "调整次数已用完，开闸查看结果" : selected ? selected.name + "已切换为" + MODE_NAMES[state.modes[selected.id]] : guide;
      write(hint, 195, 616, 17, colors.muted, 700, "center");
    }
    const { x, y, w, h } = mainButton;
    const pressed = press && press.id === "main";
    rect(x, y + 4, w, h, 16, "#b5c8b1");
    rect(x, y, w, h, 16, flow || pressed ? "#3b6658" : "#215849");
    if (flow) rect(x, y, w * state.time / FINISH_TIME, h, 16, "#2a7663");
    write(label, 195, y + h / 2, 23, "#f8ffe8", 800, "center");
  }
  function draw(now) {
    const { x, y, scale, ratio } = viewport;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = colors.paper;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(scale * ratio, 0, 0, scale * ratio, x * ratio, y * ratio);
    drawHeader();
    drawBoard(now);
    drawFooter();
  }
  function frame() {
    queued = false;
    const now = Date.now();
    if (state.phase === "flowing") advanceFlow(now - flowStarted);
    draw(now);
    if (state.phase === "flowing" || reaction && now < reaction.until) requestDraw();
  }
  function requestDraw() {
    if (queued) return;
    queued = true;
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(frame);
    else setTimeout(frame, 16);
  }
  function touchPoint(touch) {
    if (!touch) return null;
    const x = [touch.clientX, touch.screenX, touch.pageX, touch.x].find(Number.isFinite);
    const y = [touch.clientY, touch.screenY, touch.pageY, touch.y].find(Number.isFinite);
    if (x === void 0 || y === void 0) return null;
    return { x: (x - viewport.x) / viewport.scale, y: (y - viewport.y) / viewport.scale };
  }
  function actionAt(point) {
    if (!point || state.phase === "flowing") return null;
    const contains = (box) => point.x >= box.x && point.x <= box.x + box.w && point.y >= box.y && point.y <= box.y + box.h;
    if (contains(mainButton)) return "main";
    if (state.phase !== "planning") return null;
    const gate = gateButtons.find(contains);
    return gate ? gate.id : null;
  }
  function touchStart(event) {
    if (press) return;
    const touch = event.changedTouches && event.changedTouches[0] || event.touches && event.touches[0];
    const id = actionAt(touchPoint(touch));
    if (!id) return;
    press = { id, finger: touch.identifier };
    requestDraw();
  }
  function touchEnd(event) {
    if (!press) return;
    const touch = Array.from(event.changedTouches || []).find((item) => item.identifier === press.finger);
    if (!touch) return;
    const id = press.id;
    press = null;
    if (actionAt(touchPoint(touch)) === id) activate(id);
    requestDraw();
  }
  function clearPress() {
    press = null;
    requestDraw();
  }
  function probe() {
    const { x, y, scale, width, height } = viewport;
    const pointAt = (logicalX, logicalY) => ({
      x: Math.round(x + logicalX * scale),
      y: Math.round(y + logicalY * scale)
    });
    const controls = keyed(gates, (gate) => pointAt(gate.x, gate.y));
    controls.main = pointAt(mainButton.x + mainButton.w / 2, mainButton.y + mainButton.h / 2);
    return {
      phase: state.phase,
      round: state.round,
      score: pools.filter(p => state.received[p.id] === target[p.id]).length,
      progress: { target, limit, turns: state.turns, supply: SUPPLY },
      pools: { ...state.received },
      gates: { ...state.modes },
      viewport: { width, height, x, y, scale },
      controls
    };
  }
  function reportState(event) {
    console.info("[water-state] " + JSON.stringify({ event, ...probe() }));
  }
  api.onTouchStart(touchStart);
  api.onTouchEnd(touchEnd);
  if (api.onTouchCancel) api.onTouchCancel(clearPress);
  if (api.onHide) api.onHide(clearPress);
  if (api.onShow) api.onShow(resize);
  if (api.onWindowResize) api.onWindowResize(resize);
  resize();
  const runtime = typeof GameGlobal === "object" ? GameGlobal : globalThis;
  Object.defineProperty(runtime, "__waterProbe", { value: probe, configurable: true });
  reportState("launch");
})();
