var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// kitchen.js
var require_kitchen = __commonJS({
  "kitchen.js"(exports, module) {
    "use strict";
    var recipes2 = {
      tofu: { name: "香煎豆腐", cook: 2, hold: 2, color: "#ffca7b" },
      noodles: { name: "葱油拌面", cook: 3, hold: 2, color: "#a7e1ad" },
      dumplings: { name: "金边锅贴", cook: 4, hold: 3, color: "#ff9a83" },
      stew: { name: "番茄炖菜", cook: 5, hold: 2, color: "#f3a0c1" }
    };
    var shifts2 = [
      {
        name: "桥下开张",
        goal: 5,
        limit: 16,
        tickets: [["dumplings", 7], ["tofu", 6], ["noodles", 9], ["tofu", 11], ["dumplings", 14], ["noodles", 15]]
      },
      {
        name: "剧场散场",
        goal: 6,
        limit: 20,
        tickets: [["stew", 9], ["noodles", 7], ["tofu", 6], ["dumplings", 12], ["noodles", 14], ["tofu", 15], ["stew", 21]]
      },
      {
        name: "末班夜市",
        goal: 7,
        limit: 21,
        tickets: [["noodles", 5], ["stew", 9], ["tofu", 8], ["dumplings", 12], ["tofu", 12], ["noodles", 16], ["dumplings", 18], ["stew", 22]]
      }
    ];
    var lossLabels2 = { burned: "焦糊", late: "超时", closed: "收摊" };
    function openShift2(index) {
      const shift = shifts2[index];
      return {
        shift,
        index,
        beat: 0,
        served: 0,
        lost: 0,
        finished: false,
        pots: [null, null, null],
        orders: shift.tickets.map(([recipe, due], n) => ({
          id: n + 1,
          recipe,
          due,
          status: "queued",
          readyAt: null,
          burnAt: null
        }))
      };
    }
    function queuedOrders2(state2) {
      return state2.orders.filter((order) => order.status === "queued");
    }
    function serviceEnd2(state2, order) {
      return Math.min(order.due, order.burnAt, state2.shift.limit);
    }
    function readyOrders2(state2) {
      return state2.pots.filter((order) => order && order.readyAt <= state2.beat).sort((a, b) => serviceEnd2(state2, a) - serviceEnd2(state2, b) || a.id - b.id);
    }
    function act2(state2, target) {
      if (state2.finished) return { accepted: false, reason: "shift-ended" };
      const wait2 = target === "wait";
      if (!wait2 && (!Number.isInteger(target) || target < 0 || target >= state2.pots.length)) {
        return { accepted: false, reason: "invalid-target" };
      }
      const events = [];
      if (wait2) {
        events.push({ type: "wait" });
      } else {
        const order = state2.pots[target];
        if (order) {
          if (state2.beat < order.readyAt) return { accepted: false, reason: "cooking", order };
          state2.pots[target] = null;
          order.status = "served";
          state2.served++;
          events.push({ type: "served", order, pot: target });
        } else {
          const next = state2.orders.find((ticket) => ticket.status === "queued");
          if (!next) return { accepted: false, reason: "empty-queue" };
          const recipe = recipes2[next.recipe];
          next.status = "cooking";
          next.readyAt = state2.beat + recipe.cook;
          next.burnAt = next.readyAt + recipe.hold;
          state2.pots[target] = next;
          events.push({ type: "loaded", order: next, pot: target });
        }
      }
      state2.beat++;
      for (const order of state2.orders) {
        if (order.status !== "queued" && order.status !== "cooking") continue;
        const pot = state2.pots.indexOf(order);
        let loss = "";
        if (pot !== -1 && state2.beat >= order.burnAt) loss = "burned";
        else if (state2.beat >= order.due) loss = "late";
        else if (state2.beat >= state2.shift.limit) loss = "closed";
        if (loss) {
          order.status = loss;
          if (pot !== -1) state2.pots[pot] = null;
          state2.lost++;
          events.push({ type: loss, order, pot });
        } else if (pot !== -1 && state2.beat === order.readyAt) {
          events.push({ type: "ready", order, pot });
        }
      }
      state2.finished = state2.served + state2.lost === state2.orders.length;
      return { accepted: true, events };
    }
    module.exports = { recipes: recipes2, shifts: shifts2, lossLabels: lossLabels2, openShift: openShift2, queuedOrders: queuedOrders2, readyOrders: readyOrders2, serviceEnd: serviceEnd2, act: act2 };
  }
});

// art.js
var require_art = __commonJS({
  "art.js"(exports, module) {
    "use strict";
    var C2 = {
      ink: "#12272b",
      night: "#0b1e25",
      panel: "#163339",
      rim: "#32545a",
      text: "#fff3db",
      dim: "#abc6c5",
      mint: "#a4ebcc",
      deep: "#214c43",
      gold: "#ffc275",
      copper: "#b55743",
      coral: "#ff9e89",
      paper: "#ffe9bf"
    };
    function createArt2(ctx2) {
      function rect2(x, y, w, h, radius, fill, stroke) {
        const r = Math.min(radius, w / 2, h / 2);
        ctx2.beginPath();
        ctx2.moveTo(x + r, y);
        ctx2.arcTo(x + w, y, x + w, y + h, r);
        ctx2.arcTo(x + w, y + h, x, y + h, r);
        ctx2.arcTo(x, y + h, x, y, r);
        ctx2.arcTo(x, y, x + w, y, r);
        ctx2.closePath();
        if (fill) {
          ctx2.fillStyle = fill;
          ctx2.fill();
        }
        if (stroke) {
          ctx2.strokeStyle = stroke;
          ctx2.lineWidth = 1;
          ctx2.stroke();
        }
      }
      function line2(points, color, width = 1) {
        ctx2.beginPath();
        ctx2.moveTo(points[0][0], points[0][1]);
        for (const [x, y] of points.slice(1)) ctx2.lineTo(x, y);
        ctx2.strokeStyle = color;
        ctx2.lineWidth = width;
        ctx2.lineCap = "round";
        ctx2.lineJoin = "round";
        ctx2.stroke();
      }
      function polygon2(points, fill) {
        ctx2.beginPath();
        ctx2.moveTo(points[0][0], points[0][1]);
        for (const [x, y] of points.slice(1)) ctx2.lineTo(x, y);
        ctx2.closePath();
        ctx2.fillStyle = fill;
        ctx2.fill();
      }
      function oval2(x, y, rx, ry, fill) {
        ctx2.save();
        ctx2.translate(x, y);
        ctx2.scale(rx, ry);
        ctx2.beginPath();
        ctx2.arc(0, 0, 1, 0, Math.PI * 2);
        ctx2.fillStyle = fill;
        ctx2.fill();
        ctx2.restore();
      }
      function label2(value, x, y, size, fill = C2.text, weight = 600, align = "left") {
        ctx2.fillStyle = fill;
        ctx2.font = `${weight} ${size}px sans-serif`;
        ctx2.textAlign = align;
        ctx2.textBaseline = "middle";
        ctx2.fillText(String(value), x, y);
      }
      function steam(x, y, color, sway) {
        ctx2.beginPath();
        ctx2.moveTo(x, y);
        ctx2.bezierCurveTo(x - 9, y - 6, x + 10 + sway, y - 12, x + sway, y - 21);
        ctx2.strokeStyle = color;
        ctx2.lineWidth = 2;
        ctx2.lineCap = "round";
        ctx2.stroke();
      }
      function ingredients(recipe, x, y) {
        if (recipe === "dumplings") {
          for (const [dx, dy] of [[-14, 0], [0, -3], [13, 0]]) {
            oval2(x + dx, y + dy, 7, 3.8, "#ffd392");
            line2([[x + dx - 4, y + dy], [x + dx, y + dy - 2], [x + dx + 3, y + dy]], "#a9583a");
          }
        } else if (recipe === "noodles") {
          for (const dy of [-3, 0, 3]) {
            line2([[x - 15, y + dy], [x - 7, y + dy - 3], [x + 3, y + dy + 2], [x + 13, y + dy]], "#ffcc73", 1.8);
          }
          line2([[x + 2, y - 3], [x + 8, y - 5]], C2.mint, 2);
        } else if (recipe === "tofu") {
          for (const [dx, dy] of [[-13, 0], [0, -3], [12, 0]]) {
            rect2(x + dx - 4, y + dy - 3, 8, 6, 1, C2.gold);
            line2([[x + dx - 2, y + dy + 1], [x + dx + 2, y + dy + 1]], "#ad5837");
          }
        } else if (recipe === "stew") {
          oval2(x, y, 19, 5, "#a64041");
          for (const [dx, dy] of [[-11, 0], [-1, -3], [11, 1]]) oval2(x + dx, y + dy, 4, 2.6, "#ff8a64");
          line2([[x + 3, y], [x + 7, y - 4]], C2.mint, 2);
        }
      }
      function pan2(x, y, scale, recipe, ready, beat = 0) {
        ctx2.save();
        ctx2.translate(x, y);
        ctx2.scale(scale, scale);
        oval2(0, 26, 29, 6, "#0b2025");
        if (recipe) {
          const flicker = beat % 2;
          for (const dx of [-13, 0, 13]) {
            polygon2([[dx - 5, 23], [dx - 2, 17], [dx + 1, 13 - flicker], [dx + 5, 23]], "#e77049");
            polygon2([[dx - 2, 23], [dx + 1, 16 - flicker], [dx + 3, 23]], C2.gold);
          }
          steam(-12, -11, ready ? "#a4ebcc" : "#74999a", -1 + flicker);
          steam(10, -11, ready ? "#d9fff0" : "#9eb6ae", 4 - flicker);
        }
        rect2(-32, -3, 15, 6, 3, "#18282a", "#81918b");
        rect2(17, -3, 16, 6, 3, "#18282a", "#81918b");
        ctx2.beginPath();
        ctx2.moveTo(-23, 0);
        ctx2.quadraticCurveTo(-21, 16, -12, 18);
        ctx2.lineTo(12, 18);
        ctx2.quadraticCurveTo(21, 16, 23, 0);
        ctx2.closePath();
        ctx2.fillStyle = recipe ? "#d16f4d" : "#5b7877";
        ctx2.fill();
        line2([[-15, 10], [-11, 14], [4, 14]], recipe ? "#ffac72" : "#90a8a0", 2);
        oval2(0, 0, 24, 8, recipe ? "#ffc089" : "#a5b7a5");
        oval2(0, 0, 21, 6, "#22373a");
        if (recipe) ingredients(recipe, 0, 0);
        else line2([[-12, 1], [-5, 3], [7, 3]], "#597475");
        ctx2.restore();
      }
      function awning(x, y, width, height, count) {
        const band = width / count;
        for (let i = 0; i < count; i++) {
          const left = x + i * band;
          const fill = i % 2 ? "#fae1a7" : "#ba5944";
          polygon2([[left + 6, y], [left + band + 6, y], [left + band, y + height], [left, y + height]], fill);
          rect2(left, y + height - 2, band + 0.4, 9, 3, i % 2 ? "#e1b982" : "#954339");
        }
      }
      function foodTruck2() {
        rect2(19, 118, 352, 238, 22, "#112e34", C2.rim);
        oval2(290, 162, 17, 17, "#5d7770");
        oval2(296, 157, 16, 16, "#112e34");
        for (const [x, y] of [[51, 168], [69, 147], [240, 147], [314, 181], [333, 151]]) {
          line2([[x - 3, y], [x + 3, y]], "#b4aa7c");
          line2([[x, y - 3], [x, y + 3]], "#b4aa7c");
        }
        for (const [x, y, w] of [[31, 208, 26], [60, 192, 36], [303, 207, 33], [339, 192, 17]]) {
          rect2(x, y, w, 312 - y, 3, "#193a40");
          for (let r = y + 10; r < 260; r += 12) rect2(x + 6, r, 4, 4, 1, "#52716b");
        }
        oval2(194, 328, 154, 10, "#0a2026");
        rect2(54, 185, 223, 128, 12, "#b95745", "#dd8e62");
        rect2(260, 211, 75, 102, 15, "#b95745", "#dd8e62");
        rect2(275, 222, 53, 40, 8, "#254b54", "#e4b080");
        line2([[284, 249], [302, 229], [311, 229]], "#7da7a8", 2);
        rect2(67, 198, 196, 79, 5, "#0e272d", "#78483c");
        pan2(100, 249, 0.75, "tofu", true);
        pan2(164, 250, 0.82, "noodles", true, 1);
        pan2(230, 249, 0.75, "dumplings", true);
        awning(64, 187, 199, 23, 11);
        rect2(119, 159, 93, 27, 6, C2.paper, "#dd8e62");
        label2("夜 市 餐 车", 165.5, 172.5, 12, "#653a30", 800, "center");
        rect2(58, 270, 211, 8, 2, "#ffd097");
        rect2(54, 282, 280, 5, 1, "#e58b63");
        rect2(166, 290, 61, 12, 3, "#963e38");
        line2([[177, 296], [216, 296]], "#d47758", 2);
        rect2(325, 281, 10, 12, 3, C2.gold);
        for (const x of [101, 290]) {
          oval2(x, 313, 15, 15, "#0b1e25");
          oval2(x, 313, 9, 9, "#466068");
          oval2(x, 313, 4, 4, C2.paper);
        }
        line2([[42, 335], [87, 335]], "#3b6766", 2);
        line2([[302, 335], [347, 335]], "#3b6766", 2);
      }
      return { rect: rect2, line: line2, polygon: polygon2, oval: oval2, label: label2, pan: pan2, awning, foodTruck: foodTruck2 };
    }
    module.exports = { C: C2, createArt: createArt2 };
  }
});

// game.js
var { recipes, shifts, lossLabels, openShift, queuedOrders, readyOrders, serviceEnd, act } = require_kitchen();
var portfolioLevel = globalThis.__PORTFOLIO_LEVEL_CONFIG || { level: 1, layout: [] };
var { C, createArt } = require_art();
var canvas = tt.createCanvas();
var ctx = canvas.getContext("2d");
var { rect, line, polygon, oval, label, pan, foodTruck } = createArt(ctx);
var WIDTH = 390;
var MIN_HEIGHT = 638;
var potNames = ["左锅", "中锅", "右锅"];
var wait = "wait";
var layout;
var hits = [];
var press = null;
var phase = "intro";
var state = null;
var deliveries = [];
var feedback = null;
var round = 0;
var lastSize = "";
function log(event, data) {
  console.info("[19-kitchen] " + event + " " + JSON.stringify(data));
}
function resize() {
  const info = typeof tt.getWindowInfo === "function" ? tt.getWindowInfo() : tt.getSystemInfoSync();
  const w = info.windowWidth || info.screenWidth;
  const h = info.windowHeight || info.screenHeight;
  const capsule = tt.getMenuButtonBoundingClientRect?.();
  const top = Math.max(10, info.safeArea?.top || 0, capsule?.bottom || 0) + 6;
  const bottom = Math.max(10, (info.screenHeight || h) - (info.safeArea?.bottom || h)) + 7;
  const usable = Math.max(1, h - top - bottom);
  const scale = Math.min(w / WIDTH, usable / MIN_HEIGHT);
  const dpr = Math.min(3, Math.max(1, info.pixelRatio || 1));
  layout = { w, h, dpr, scale, left: (w - WIDTH * scale) / 2, top, height: usable / scale };
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  press = null;
  const size = JSON.stringify(layout);
  if (size !== lastSize) {
    lastSize = size;
    log("layout", { ...layout, phase });
  }
  draw();
}
function start(index, from) {
  const directedIndex = (index + portfolioLevel.level + (portfolioLevel.layout?.[4] || 0)) % shifts.length;
  state = openShift(directedIndex);
  deliveries = [];
  feedback = { headline: "点空锅下第一单", detail: "下锅、出锅或点「下一拍」，炉火都会走一拍。", color: C.gold };
  phase = "play";
  log("open", { round: ++round, from, shift: directedIndex + 1, beat: state.beat, goal: state.shift.goal });
}
function orderLabel(order) {
  return "#" + order.id;
}
function play(target) {
  const result = act(state, target);
  if (!result.accepted) {
    if (result.reason === "cooking") {
      const remaining = result.order.readyAt - state.beat;
      feedback = { headline: potNames[target] + "还差 " + remaining + " 拍", detail: "等熟再点。可以照看别的锅，或点「下一拍」。", color: C.gold };
    } else if (result.reason === "empty-queue") {
      feedback = { headline: "待下锅的订单已排完", detail: "照看锅里的菜，熟了就出锅。", color: C.gold };
    }
    log("blocked", { round, target, beat: state.beat, reason: result.reason });
    return;
  }
  const { events } = result;
  const first = events[0];
  if (first.type === "served") deliveries.push(first.order.id);
  const losses = events.filter((event) => Object.prototype.hasOwnProperty.call(lossLabels, event.type));
  const ready = events.filter((event) => event.type === "ready");
  if (losses.length) {
    feedback = {
      headline: losses.map(({ order, type }) => orderLabel(order) + " " + lossLabels[type]).join("  ·  "),
      detail: ready.length ? "还有 " + ready.length + " 口锅已熟，优先看交付顺序。" : "掉单 " + losses.length + " 份，继续照看其他订单。",
      color: C.coral
    };
    if (losses.length > 3) feedback.headline = "本拍掉单 " + losses.length + " 份";
  } else if (first.type === "served") {
    feedback = {
      headline: orderLabel(first.order) + " 已交付",
      detail: ready.length ? "还有菜刚熟，看看交付顺序。" : "已交 " + state.served + " 份，目标 " + state.shift.goal + " 份。",
      color: C.mint
    };
  } else if (ready.length) {
    feedback = { headline: ready.map((event) => potNames[event.pot]).join("、") + "熟了", detail: "点亮起的锅出菜，优先交付剩余拍数最少的。", color: C.mint };
  } else if (first.type === "loaded") {
    feedback = { headline: orderLabel(first.order) + " 已下" + potNames[first.pot], detail: "下锅已走一拍，锅位显示还需几拍。", color: C.gold };
  } else {
    feedback = { headline: "炉火向前一拍", detail: "再看一眼各锅火候和订单时限。", color: C.dim };
  }
  log("action", {
    round,
    beat: state.beat,
    target,
    served: state.served,
    lost: state.lost,
    events: events.map(({ type, order, pot }) => [type, order?.id ?? null, pot ?? null]),
    ready: readyOrders(state).map((order) => order.id)
  });
  if (state.finished) {
    phase = "result";
    log("settle", {
      round,
      shift: state.index + 1,
      beat: state.beat,
      served: state.served,
      lost: state.lost,
      passed: state.served >= state.shift.goal,
      deliveries
    });
  }
}
function control(id, x, y, w, h, run) {
  hits.push({ id, x, y, w, h, run });
  return press?.id === id;
}
function button(id, title, x, y, w, h, run, secondary = false) {
  const held = control(id, x, y, w, h, run);
  const offset = held ? 2 : 0;
  rect(x, y + 4, w, h, 13, secondary ? "#0b2125" : "#9c553e");
  rect(x, y + offset, w, h, 13, secondary ? C.panel : C.gold, secondary ? C.rim : void 0);
  label(title, x + w / 2, y + h / 2 + offset, 18, secondary ? C.text : C.ink, 800, "center");
  if (!secondary) {
    const cx = x + w - 25;
    const cy = y + h / 2 + offset;
    line([[cx - 10, cy], [cx + 3, cy]], C.ink, 2);
    line([[cx - 2, cy - 5], [cx + 3, cy], [cx - 2, cy + 5]], C.ink, 2);
  }
}
function drawIntro(h) {
  label("餐车三口锅", 20, 49, 49, C.paper, 900);
  label("三口锅一起开，趁热把订单送出去。", 22, 96, 16, C.dim);
  foodTruck();
  const guide = [
    ["下锅", "点空锅，按单号接下一单。"],
    ["出锅", "锅变绿就能点，剩余拍数越少越急。"],
    ["走拍", "下锅、出锅和「下一拍」都会推进炉火。"]
  ];
  const spacing = Math.min(56, 47 + (h - MIN_HEIGHT) / 8);
  const y0 = 372 + Math.min(25, (h - MIN_HEIGHT) / 8);
  guide.forEach(([title, detail], index) => {
    const y = y0 + spacing * index;
    rect(21, y, 50, 29, 7, index === 1 ? C.deep : C.panel, C.rim);
    label(title, 46, y + 15, 14, index === 1 ? C.mint : C.gold, 800, "center");
    label(detail, 84, y + 15, 14, C.text);
  });
  const hintY = Math.min(h - 98, y0 + spacing * 3 + 8);
  label("首场交付 5 单过关 · 焦糊或超时会掉单", 22, hintY, 14, C.dim);
  button("start", "点火开张", 20, h - 65, 350, 55, () => start(0, "intro"));
}
function drawStats() {
  label("第 " + (state.index + 1) + " / " + shifts.length + " 场", 21, 17, 13, C.gold, 800);
  label(state.shift.name, 20, 49, 34, C.paper, 900);
  label("餐车三口锅", 370, 49, 14, C.dim, 650, "right");
  rect(20, 76, 350, 59, 11, C.panel, C.rim);
  const fields = [
    ["收摊倒计时", state.shift.limit - state.beat + " 拍", C.gold],
    ["已交 / 目标", state.served + " / " + state.shift.goal, C.mint],
    ["掉单", state.lost + " 单", state.lost ? C.coral : C.text]
  ];
  fields.forEach(([caption, value, color], i) => {
    const x = 78 + i * 117;
    if (i) line([[x - 58, 89], [x - 58, 122]], C.rim);
    label(caption, x, 92, 12, C.dim, 600, "center");
    label(value, x, 115, 21, color, 800, "center");
  });
}
function drawTickets(queue, y) {
  label("待下锅", 21, y, 17, C.text, 800);
  label(queue.length ? "从最左一单开始 · 共 " + queue.length + " 单" : "排单已空", 370, y, 13, C.dim, 600, "right");
  for (let i = 0; i < 3; i++) {
    const x = 20 + i * 119;
    const ticket = queue[i];
    if (!ticket) {
      rect(x, y + 19, 112, 82, 10, "#112b30", C.rim);
      line([[x + 49, y + 60], [x + 62, y + 60]], C.rim, 2);
      continue;
    }
    const recipe = recipes[ticket.recipe];
    const remaining = Math.min(ticket.due, state.shift.limit) - state.beat;
    rect(x, y + 21, 112, 82, 9, "#0a2025");
    rect(x, y + 19, 112, 80, 9, i === 0 ? C.paper : "#ead3aa");
    rect(x + 10, y + 27, 29, 18, 4, i === 0 ? "#ad503e" : "#315457");
    label(orderLabel(ticket), x + 24.5, y + 36, 12, "#ffedd0", 800, "center");
    label("煮 " + recipe.cook + " 拍", x + 102, y + 36, 12, "#61483b", 750, "right");
    label(recipe.name, x + 10, y + 59, 16, "#303633", 800);
    line([[x + 10, y + 71], [x + 102, y + 71]], "#bd9b78");
    label("时限 " + remaining + " 拍", x + 10, y + 85, 12, remaining <= 3 ? "#a02e2c" : "#675044", 800);
  }
}
function drawDelivery(ready, y) {
  label("交付顺序", 21, y, 17, C.text, 800);
  label("熟锅按剩余可出锅拍数排列", 370, y, 13, C.dim, 600, "right");
  rect(20, y + 18, 350, 39, 9, "#10292e", C.rim);
  if (!ready.length) {
    const last = deliveries[deliveries.length - 1];
    label(last ? "已送出 #" + last + " · 等下一锅出炉" : "熟了会在这里提示先出哪一锅", 33, y + 38, 13, C.dim);
    return;
  }
  ready.forEach((order, i) => {
    const x = 26 + i * 114;
    rect(x, y + 23, 104, 29, 6, i === 0 ? C.mint : C.deep);
    label(
      i + 1 + "  " + orderLabel(order) + " " + potNames[state.pots.indexOf(order)],
      x + 52,
      y + 38,
      14,
      i === 0 ? C.ink : C.mint,
      800,
      "center"
    );
  });
}
function drawPots(queue, ready, y) {
  rect(15, y - 4, 360, 183, 15, "#4e3b37", "#805143");
  rect(15, y + 161, 360, 18, 5, "#774938");
  state.pots.forEach((order, i) => {
    const x = 21 + i * 119;
    const center = x + 55;
    const priority = ready.indexOf(order);
    const cooked = priority !== -1;
    const held = control("pot-" + i, x, y + 2, 110, 169, () => play(i));
    const recipe = order ? recipes[order.recipe] : null;
    const plates = cooked ? serviceEnd(state, order) - state.beat : 0;
    const edge = cooked ? C.mint : "#536c69";
    rect(x, y + 2, 110, 165, 10, held ? "#335d54" : C.ink, edge);
    label(potNames[i], x + 10, y + 19, 13, C.dim, 800);
    if (order) label(orderLabel(order), x + 101, y + 19, 13, recipe.color, 800, "right");
    pan(center, y + 57, 1.26, order?.recipe, cooked, state.beat);
    label(recipe ? recipe.name : "空锅", center, y + 103, recipe ? 15 : 16, recipe?.color || C.dim, 800, "center");
    const lowered = held ? 2 : 0;
    const status = cooked ? "出锅 · 剩 " + plates + " 拍" : order ? "还需 " + (order.readyAt - state.beat) + " 拍" : queue.length ? "点此下锅" : "等待订单";
    const fill = cooked ? C.mint : order ? "#6f493a" : "#274e50";
    rect(x + 6, y + 120 + lowered, 98, 39, 8, fill);
    label(status, center, y + 140 + lowered, 15, cooked ? C.ink : C.text, 800, "center");
  });
}
function drawPlay(h) {
  const extra = Math.min(32, (h - MIN_HEIGHT) / 4);
  const queue = queuedOrders(state);
  const ready = readyOrders(state);
  drawStats();
  drawTickets(queue, 161 + extra);
  drawDelivery(ready, 285 + extra * 2);
  drawPots(queue, ready, 355 + extra * 3);
  const y = h - 97;
  oval(24, y, 3, 3, feedback.color);
  label(feedback.headline, 35, y, 15, feedback.color, 800);
  label(feedback.detail, 35, y + 21, 13, C.dim);
  button(wait, "下一拍", 20, h - 58, 350, 48, () => play(wait));
}
function drawResult(h) {
  const passed = state.served >= state.shift.goal;
  const perfect = state.lost === 0;
  const final = state.index === shifts.length - 1;
  label(state.shift.name + " · 收摊", 21, 22, 15, C.gold, 800);
  label(perfect ? "今晚全数上桌" : passed ? "交付达标" : "订单未达标", 20, 62, 37, C.paper, 900);
  rect(20, 101, 350, 350, 13, "#ffe9bf");
  for (let x = 32; x < 370; x += 16) oval(x, 451, 5, 5, C.night);
  label("交付单数", 195, 133, 16, "#765044", 800, "center");
  label(state.served + " / " + state.orders.length, 195, 184, 60, "#193633", 900, "center");
  label("过关目标 " + state.shift.goal + " 单 · 用时 " + state.beat + " 拍", 195, 230, 14, "#765044", 700, "center");
  line([[43, 253], [347, 253]], "#c7a785");
  label("实际交付顺序", 42, 278, 15, "#423c31", 800);
  if (!deliveries.length) label("本场没有交付", 42, 318, 17, "#765044");
  deliveries.forEach((id, i) => {
    const x = 42 + i % 4 * 77;
    const y = 298 + Math.floor(i / 4) * 32;
    rect(x, y, 65, 25, 6, "#dce2bb");
    label(i + 1 + " · #" + id, x + 32.5, y + 12.5, 13, C.ink, 800, "center");
  });
  line([[43, 378], [347, 378]], "#c7a785");
  const losses = Object.entries(lossLabels).map(([key, title]) => title + " " + state.orders.filter((order) => order.status === key).length);
  label(losses.join("   /   "), 42, 410, 15, "#765044", 750);
  if (!passed) {
    label("再试一次，优先交付快到时限的熟锅。", 22, h - 147, 15, C.dim);
    button("home", "回到餐车", 20, h - 124, 350, 45, () => {
      phase = "intro";
      log("intro", { from: "result", round });
    }, true);
    button("retry", "重开本场", 20, h - 66, 350, 53, () => start(state.index, "retry"));
  } else {
    label(final ? "三个场次全部达标" : "下一场 · " + shifts[state.index + 1].name, 22, h - 147, 15, C.dim);
    button("retry", "重开本场", 20, h - 124, 350, 45, () => start(state.index, "retry"), true);
    button(
      "next",
      final ? "再来一轮" : "下一场",
      20,
      h - 66,
      350,
      53,
      () => start(final ? 0 : state.index + 1, final ? "new-night" : "next-shift")
    );
  }
}
function draw() {
  const { w, h, dpr, scale, left, top, height } = layout;
  hits = [];
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.fillStyle = C.night;
  ctx.fillRect(0, 0, w, h);
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, left * dpr, top * dpr);
  const background = ctx.createLinearGradient(0, 0, WIDTH, height);
  background.addColorStop(0, "#183a40");
  background.addColorStop(0.54, "#122d33");
  background.addColorStop(1, C.night);
  rect(0, -top / scale, WIDTH, height + top / scale + 4, 0, background);
  line([[20, 0], [370, 0]], "#567873");
  polygon([[358, 18], [362, 11], [366, 18], [362, 25]], C.gold);
  if (phase === "intro") drawIntro(height);
  else if (phase === "play") drawPlay(height);
  else drawResult(height);
}
function point(touch) {
  if (!touch) return null;
  const x = touch.clientX ?? touch.x ?? touch.pageX;
  const y = touch.clientY ?? touch.y ?? touch.pageY;
  return { x: (x - layout.left) / layout.scale, y: (y - layout.top) / layout.scale };
}
function findHit(p) {
  return p && hits.find(({ x, y, w, h }) => p.x >= x && p.x < x + w && p.y >= y && p.y < y + h);
}
function cancel() {
  if (!press) return;
  press = null;
  draw();
}
tt.onTouchStart((event) => {
  if (press) return;
  const touch = event.changedTouches?.[0] ?? event.touches?.[0];
  const hit = findHit(point(touch));
  if (!hit) return;
  press = { id: hit.id, finger: touch.identifier };
  draw();
});
tt.onTouchEnd((event) => {
  if (!press) return;
  const changed = event.changedTouches || [];
  const touch = Array.from(changed).find((item) => press.finger === void 0 || item.identifier === press.finger);
  if (!touch) return;
  const hit = findHit(point(touch));
  const accepted = hit?.id === press.id;
  press = null;
  if (accepted) hit.run();
  draw();
});
tt.onTouchCancel(cancel);
tt.onHide?.(cancel);
tt.onWindowResize?.(resize);
tt.onShow?.(resize);
log("boot", { phase, shifts: shifts.length });
resize();
