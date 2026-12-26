var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// market.js
var require_market = __commonJS({
  "market.js"(exports, module) {
    var STEP2 = 2;
    var ORDER_BONUS2 = 12;
    var goods2 = {
      fish: { name: "银鳞鱼", short: "鱼", note: "天刚亮，渔船就卸了这一篮。" },
      lamp: { name: "玻璃风灯", short: "灯", note: "灯罩很厚，外海的风吹不灭。" },
      rope: { name: "棕榈绳", short: "绳", note: "晒干的棕榈纤维，结实耐磨。" },
      fruit: { name: "海岛蜜橘", short: "橘", note: "果皮薄，能在船舱放好几天。" },
      wood: { name: "盐松木板", short: "木", note: "老木匠选的料，正好能补甲板。" },
      cloth: { name: "靛蓝帆布", short: "布", note: "织得紧密，可以补帆或遮雨。" }
    };
    var rivals2 = {
      cook: { name: "阿岚", trade: "餐船船长" },
      smith: { name: "老栎", trade: "码头木匠" }
    };
    var routes = [
      {
        title: "晨潮码头",
        customer: "巡岛船订单",
        budget: 24,
        order: ["fish", "rope", "wood"],
        lots: [
          ["fish", "cook", 3, 7, 13],
          ["lamp", "smith", 4, 10, 15],
          ["rope", "smith", 2, 4, 7],
          ["fish", "cook", 2, 6, 12],
          ["fruit", "cook", 3, 5, 10],
          ["wood", "smith", 4, 8, 14]
        ]
      },
      {
        title: "晚霞渡口",
        customer: "夜航船订单",
        budget: 25,
        order: ["lamp", "fruit", "cloth"],
        lots: [
          ["cloth", "smith", 3, 9, 14],
          ["fruit", "cook", 2, 6, 12],
          ["fish", "cook", 3, 7, 12],
          ["lamp", "smith", 4, 6, 11],
          ["rope", "smith", 3, 5, 9],
          ["cloth", "smith", 2, 4, 8]
        ]
      },
      {
        title: "风起北岸",
        customer: "补帆船订单",
        budget: 22,
        order: ["cloth", "rope", "lamp"],
        lots: [
          ["wood", "smith", 2, 6, 12],
          ["rope", "smith", 3, 7, 14],
          ["cloth", "smith", 2, 4, 8],
          ["fruit", "cook", 4, 8, 15],
          ["lamp", "smith", 3, 7, 13],
          ["rope", "cook", 2, 4, 7]
        ]
      }
    ].map((route) => ({
      ...route,
      lots: route.lots.map(([good, rival, opening, cap, value]) => ({ good, rival, opening, cap, value }))
    }));
    var baseRoutes2 = routes.slice();
    for (var routeIndex2 = routes.length; routeIndex2 < 120; routeIndex2 += 1) {
      var sourceRoute2 = baseRoutes2[routeIndex2 % baseRoutes2.length];
      var routeShift2 = (routeIndex2 * 7) % 11 - 5;
      var lotShift2 = routeIndex2 % sourceRoute2.lots.length;
      var rotatedOrder2 = sourceRoute2.order.slice(lotShift2 % sourceRoute2.order.length).concat(sourceRoute2.order.slice(0, lotShift2 % sourceRoute2.order.length));
      routes.push({
        ...sourceRoute2,
        title: `独立竞拍航线 ${String(routeIndex2 + 1).padStart(3, "0")}`,
        customer: `第 ${routeIndex2 + 1} 站补给订单`,
        budget: Math.max(18, sourceRoute2.budget + (routeIndex2 % 9) - 4),
        order: rotatedOrder2,
        lots: sourceRoute2.lots.map((lot, lotIndex2) => ({
          ...lot,
          opening: Math.max(1, lot.opening + routeShift2 + (lotIndex2 % 3)),
          cap: Math.max(4, lot.cap + routeShift2 + (routeIndex2 + lotIndex2) % 5),
          value: Math.max(5, lot.value + (routeIndex2 % 13) - 6),
          rival: ["cook", "smith"][((routeIndex2 + lotIndex2) % 2)]
        }))
      });
    }
    function createMarket2(startIndex = 0) {
      let routeIndex = startIndex - 1;
      let route = routes[0];
      let phase = "intro";
      let round = 0;
      let money = route.budget;
      let price = route.lots[0].opening;
      let receipts = [];
      let countered = false;
      function start() {
        if (phase !== "intro" && phase !== "end") return false;
        routeIndex = (routeIndex + 1) % routes.length;
        route = routes[routeIndex];
        phase = "bid";
        round = 0;
        money = route.budget;
        price = route.lots[0].opening;
        receipts = [];
        countered = false;
        return true;
      }
      function closeLot(won) {
        if (won) money -= price;
        const lot = route.lots[round];
        receipts.push({ good: lot.good, owner: won ? "player" : lot.rival, price, value: lot.value });
        phase = "receipt";
      }
      function bid() {
        if (phase !== "bid" || price + STEP2 > money) return false;
        price += STEP2;
        if (price + STEP2 <= route.lots[round].cap) {
          price += STEP2;
          countered = true;
        } else {
          closeLot(true);
        }
        return true;
      }
      function pass() {
        if (phase !== "bid") return false;
        closeLot(false);
        return true;
      }
      function next() {
        if (phase !== "receipt") return false;
        if (round + 1 === route.lots.length) {
          phase = "end";
        } else {
          round += 1;
          price = route.lots[round].opening;
          countered = false;
          phase = "bid";
        }
        return true;
      }
      function view() {
        const bought = receipts.filter((receipt) => receipt.owner === "player");
        const missing = route.order.filter((good) => !bought.some((receipt) => receipt.good === good));
        const cargo = bought.reduce((sum, receipt) => sum + receipt.value, 0);
        const bonus = missing.length === 0 ? ORDER_BONUS2 : 0;
        return {
          routeIndex: Math.max(0, routeIndex),
          route,
          phase,
          round,
          money,
          price,
          countered,
          lot: route.lots[round],
          offer: price + STEP2,
          canBid: phase === "bid" && price + STEP2 <= money,
          receipts: receipts.slice(),
          missing,
          cargo,
          bonus,
          score: cargo + bonus + money
        };
      }
      return { start, bid, pass, next, view };
    }
    module.exports = { createMarket: createMarket2, goods: goods2, rivals: rivals2, STEP: STEP2, ORDER_BONUS: ORDER_BONUS2 };
  }
});

// game.js
var { createMarket, goods, rivals, STEP, ORDER_BONUS } = require_market();
var api = tt;
var canvas = api.createCanvas();
var ctx = canvas.getContext("2d");
var auctionLevel = globalThis.__PORTFOLIO_LEVEL_CONFIG || { level: 1, layout: [] };
var market = createMarket(Math.max(1, Math.min(120, globalThis.__PORTFOLIO_LEVEL || auctionLevel.level || 1)) - 1);
var W = 390;
var H = 740;
var C = {
  paper: "#f7edd2",
  ivory: "#fffae9",
  ink: "#183d3d",
  muted: "#446060",
  teal: "#225a54",
  pale: "#d8e7d3",
  yellow: "#f5c66f",
  tan: "#e5d7b8",
  rust: "#9e4d3b",
  ocean: "#719f99"
};
var controls = [];
var press = null;
var viewport;
function box(x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}
function text(value, x, y, size = 16, color = C.ink, weight = 500, align = "left") {
  ctx.font = weight + " " + size + "px sans-serif";
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(String(value), x, y);
}
function path(points, color, width = 1, fill) {
  ctx.beginPath();
  points.forEach(([x, y], i) => {
    if (i) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  });
  if (fill) {
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  }
}
function oval(x, y, rx, ry, color, edge) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  if (edge) {
    ctx.strokeStyle = edge;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}
function shell(x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 32, s / 32);
  oval(0, -1, 15, 13, C.yellow, C.ink);
  path([[-7, 9], [-5, 14], [5, 14], [7, 9]], C.ink, 1.3, C.yellow);
  for (const a of [-10, -5, 0, 5, 10]) path([[a, -9 + Math.abs(a) / 3], [0, 10]], C.ink, 1);
  ctx.restore();
}
var lotColors = {
  fish: "#b3d8ca",
  lamp: "#efd69c",
  rope: "#ead2a4",
  fruit: "#f2d29e",
  wood: "#e4c3a8",
  cloth: "#c9d4df"
};
function cargoArt(good, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  oval(0, 33, 43, 6, "rgba(24,61,61,.17)");
  if (good === "fish") {
    ctx.rotate(-0.2);
    path([[20, 0], [43, -17], [38, 0], [43, 17]], C.ink, 2, "#7ea99f");
    oval(-7, 0, 35, 18, "#e3f0d9", C.ink);
    path([[-16, -15], [-2, -24], [16, -14]], C.ink, 2, "#8db6a6");
    oval(-29, -3, 3, 3, C.ink);
    path([[-19, -12], [-15, -3], [-17, 10]], "#58877b", 1.8);
    path([[-8, -6], [3, -4], [15, 0], [26, 0]], "#58877b", 1.8);
  } else if (good === "lamp") {
    oval(0, -21, 12, 17, "#e4b06c", C.ink);
    path([[-23, -22], [22, -22], [16, 24], [-17, 24]], C.ink, 2, "#fff3b2");
    path([[-9, 22], [3, -9], [11, 12], [7, 22]], null, 1, "#e98b4f");
    path([[-21, -20], [16, 22]], "#8e5746", 3);
    path([[21, -20], [-16, 22]], "#8e5746", 3);
    box(-26, -27, 52, 9, 4, "#a85e44", C.ink);
    box(-21, 23, 42, 10, 4, "#a85e44", C.ink);
  } else if (good === "rope") {
    for (let i = 17; i >= -11; i -= 7) oval(0, i, 34, 15, "#daa467", C.ink);
    oval(0, -11, 15, 5, C.ink);
    const rope = [[0, -5], [16, 3], [22, 16], [17, 28], [39, 27]];
    path(rope, "#764d34", 7);
    path(rope, "#f6d69c", 3);
  } else if (good === "fruit") {
    oval(-18, -1, 19, 21, "#e49549", C.ink);
    oval(19, 1, 20, 20, "#e48d3d", C.ink);
    oval(-1, 10, 22, 23, "#f1ac50", C.ink);
    path([[-2, -9], [3, -23], [25, -25], [12, -13]], C.ink, 1.5, "#5e8d5d");
    for (const [a, b] of [[6, 19], [9, 15], [3, 24], [-24, 3], [-25, 9], [27, 8]]) {
      oval(a, b, 1.3, 1.3, "#8e5436");
    }
  } else if (good === "wood") {
    ctx.rotate(-0.29);
    for (const y2 of [-17, 0, 17]) {
      box(-42, y2 - 7, 84, 14, 2, y2 === 0 ? "#e9b97f" : "#c2875b", C.ink);
      path([[-32, y2], [-8, y2 - 1], [10, y2 + 2], [31, y2]], "#8d573e", 1.3);
      oval(y2 === 0 ? 1 : -27, y2, 2, 1.8, C.ink);
    }
  } else if (good === "cloth") {
    path([[-37, -28], [24, -23], [40, -8], [23, 29], [-32, 19]], C.ink, 2, "#a1b5d7");
    path([[-37, -28], [20, -18], [11, 21], [-32, 19]], C.ink, 2, "#566f9c");
    path([[-28, -18], [9, -11], [5, 13], [-24, 13], [-28, -18]], "#e3e8e8", 1.5);
    path([[27, -13], [33, -7], [24, 18]], "#657da0", 1.6);
  }
  ctx.restore();
}
function harbor() {
  ctx.save();
  ctx.translate(22, 141);
  box(0, 0, 346, 230, 20, "#accbb7");
  ctx.clip();
  oval(250, 59, 40, 40, C.yellow);
  path([[0, 119], [43, 91], [68, 96], [106, 117], [165, 124], [206, 112], [281, 116], [346, 91], [346, 230], [0, 230]], null, 1, "#78958a");
  ctx.fillStyle = C.ocean;
  ctx.fillRect(0, 130, 346, 100);
  for (const [x, y, length] of [[12, 143, 56], [71, 152, 58], [188, 147, 43], [257, 138, 68], [224, 163, 70], [31, 170, 45], [195, 191, 65], [265, 201, 75], [132, 209, 44], [288, 177, 34]]) {
    path([[x, y], [x + length, y]], "#bcd3bb", 1.1);
  }
  for (const [x, y, s] of [[72, 56, 12], [94, 72, 8], [291, 49, 11]]) {
    path([[x - s, y], [x - s / 2, y - 3], [x, y], [x + s / 2, y - 3], [x + s, y]], C.ink, 1.4);
  }
  path([[150, 84], [150, 169]], C.ink, 2);
  path([[146, 86], [108, 155], [146, 155]], C.ink, 1.5, C.ivory);
  path([[155, 99], [188, 151], [155, 151]], C.ink, 1.5, "#edab72");
  path([[97, 159], [199, 159], [184, 177], [117, 177]], C.ink, 2, "#ad654d");
  path([[108, 164], [189, 164]], C.paper, 1.5);
  path([[0, 204], [83, 192], [145, 230], [0, 230]], C.ink, 2, "#aa7758");
  for (const x of [6, 24, 42, 60, 78, 96]) path([[x, 203], [x + 24, 230]], "#744b3b", 1);
  box(14, 161, 8, 54, 3, "#aa7758", C.ink);
  box(78, 172, 8, 36, 3, "#aa7758", C.ink);
  path([[18, 169], [38, 180], [57, 183], [82, 178]], C.ivory, 3);
  path([[0, 28], [29, 42], [58, 44], [77, 61], [45, 53], [30, 58], [0, 48]], null, 1, "#4f7866");
  path([[346, 17], [326, 26], [314, 43], [335, 35], [346, 36]], null, 1, "#4f7866");
  ctx.restore();
}
function button(id, label, x = 22, w = 346, tone = "primary") {
  const y = 657;
  const h = 58;
  const active = press && press.id === id;
  if (tone !== "disabled") controls.push({ id, x, y, w, h });
  const fill = { primary: C.teal, neutral: C.ivory, disabled: C.tan }[tone];
  if (!active && tone !== "disabled") box(x, y + 4, w, h, 14, tone === "primary" ? C.ink : "#cfbd9a");
  box(x, y + (active ? 3 : 0), w, h, 14, fill, tone === "neutral" ? "#baa885" : null);
  text(label, x + w / 2, y + h / 2 + (active ? 3 : 0), 19, tone === "primary" ? C.ivory : C.ink, 750, "center");
}
function intro(s) {
  text("巡岛船的第一份采购单", 24, 25, 14, C.muted, 700);
  text("小岛拍卖日", 22, 77, 51, C.ink, 900);
  text("带上 " + s.money + " 枚贝币，六轮内备齐订单。", 24, 119, 17, C.muted);
  harbor();
  box(22, 397, 346, 231, 18, C.ivory, C.tan);
  const lines = [
    ["先看订单", "留意每轮货物，给后面的必需品留钱。"],
    ["每次加 " + STEP + " 枚", "对手在上限内回价，拍到才扣贝币。"],
    ["落槌后记账", "余币与货值计分，集齐订单加 " + ORDER_BONUS + " 分。"]
  ];
  lines.forEach(([title, body], i) => {
    const y = 425 + 72 * i;
    shell(49, y + 12, 22);
    text(title, 72, y, 19, C.ink, 750);
    text(body, 72, y + 24, 15, C.muted);
    if (i < lines.length - 1) path([[44, y + 46], [346, y + 46]], C.tan);
  });
  button("start", "进码头  →");
}
function orderCard(s, y) {
  box(22, y, 346, 113, 14, C.ivory, C.tan);
  text(s.route.customer, 37, y + 24, 19, C.ink, 750);
  text(3 - s.missing.length + "/3  ·  齐单 +" + ORDER_BONUS, 352, y + 24, 14, C.muted, 650, "right");
  s.route.order.forEach((good, i) => {
    const x = 36 + i * 108;
    const found = !s.missing.includes(good);
    box(x, y + 48, 101, 49, 9, found ? C.pale : C.paper);
    text(goods[good].name, x + 50.5, y + 61, 14, C.ink, 650, "center");
    text(found ? "已备齐" : "待采购", x + 50.5, y + 81, 12, found ? C.teal : C.muted, 650, "center");
  });
}
function ownerName(owner) {
  return owner === "player" ? "你" : rivals[owner].name;
}
function roundView(s) {
  text("小岛拍卖日", 22, 29, 30, C.ink, 900);
  text(s.route.title + "  ·  第 " + (s.round + 1) + " / 6 轮", 24, 65, 15, C.muted, 600);
  box(264, 9, 104, 56, 12, C.yellow);
  shell(285, 36, 21);
  text(s.money, 306, 31, 24, C.ink, 850);
  text("贝币", 307, 51, 11, C.ink, 650);
  orderCard(s, 87);
  text("拍卖顺序", 24, 221, 13, C.muted, 700);
  s.route.lots.forEach((lot, i) => {
    const x = 22 + i * 59;
    const current = i === s.round;
    const won = i < s.round && s.receipts[i].owner === "player";
    box(x, 239, 51, 46, 9, current ? C.teal : won ? C.pale : C.ivory, !current ? C.tan : null);
    text(i + 1 + " " + goods[lot.good].short, x + 25.5, 262, 16, current ? C.ivory : C.ink, 750, "center");
  });
  const rival = rivals[s.lot.rival];
  const isReceipt = s.phase === "receipt";
  const receipt = isReceipt ? s.receipts[s.round] : null;
  box(22, 306, 346, 233, 16, C.ivory, C.tan);
  box(35, 319, 320, 114, 12, lotColors[s.lot.good]);
  cargoArt(s.lot.good, 94, 371, 1.13);
  text(goods[s.lot.good].name, 158, 355, 24, C.ink, 850);
  text("货值 " + s.lot.value + " 分", 160, 386, 15, C.ink, 650);
  const cargoStatus = receipt && receipt.owner === "player" ? "已收入货舱" : s.missing.includes(s.lot.good) ? "订单需要" : "可作额外货值";
  text(cargoStatus, 160, 408, 13, C.muted, 650);
  text(isReceipt ? "成交价" : "当前叫价", 42, 461, 14, C.muted, 650);
  text(s.price, 41, 503, 34, C.ink, 850);
  text("贝币", 96, 505, 13, C.muted, 650);
  path([[145, 453], [145, 520]], C.tan, 1.2);
  if (receipt) {
    text("货物归属", 163, 461, 14, C.muted, 650);
    text(ownerName(receipt.owner) + " 拍得", 163, 503, 26, receipt.owner === "player" ? C.teal : C.rust, 850);
  } else {
    text(rival.name + " · " + rival.trade, 163, 462, 15, C.ink, 700);
    text("对手最多出 " + s.lot.cap + " 枚", 163, 498, 19, C.ink, 750);
  }
  const next = s.route.lots[s.round + 1];
  const status = receipt ? receipt.owner === "player" ? "成交，扣除 " + receipt.price + " 枚贝币。" : "你已放弃，保留手里的贝币。" : !s.canBid ? "余额不足，请放弃本轮。" : s.countered ? rival.name + " 加价到 " + s.price + " 枚。可以跟价或放弃。" : rival.name + " 已出开价。每次加 " + STEP + " 枚，成交才扣款。";
  box(22, 553, 346, 84, 12, receipt && receipt.owner === "player" ? C.pale : C.tan);
  text(status, 37, 578, 15, C.ink, 700);
  text(
    next ? "下一轮  " + goods[next.good].name + "  ·  " + next.opening + " 枚起" : "本轮结束后，查看整局账单。",
    37,
    610,
    14,
    C.muted
  );
  if (isReceipt) button("next", next ? "下一轮  →" : "看终局账单  →");
  else {
    button("pass", "放弃本轮", 22, 141, "neutral");
    button("bid", s.canBid ? "叫价 " + s.offer + " 枚" : "贝币不足", 175, 193, s.canBid ? "primary" : "disabled");
  }
}
function finish(s) {
  text(s.route.title + "  ·  终局账单", 22, 25, 15, C.muted, 700);
  text(s.missing.length ? "订单未集齐" : "订单已备齐", 22, 68, 40, s.missing.length ? C.rust : C.ink, 900);
  box(22, 105, 346, 104, 17, C.teal);
  text("总得分", 40, 130, 14, C.ivory, 700);
  text(s.score, 40, 174, 46, C.yellow, 850);
  text("货值 " + s.cargo + "  +  余币 " + s.money, 145, 142, 17, C.ivory, 650);
  text("订单奖励 +" + s.bonus, 145, 175, 17, C.ivory, 650);
  orderCard(s, 225);
  text("六轮成交账", 23, 363, 18, C.ink, 800);
  box(22, 382, 346, 242, 14, C.ivory, C.tan);
  s.receipts.forEach((receipt, i) => {
    const y = 404 + i * 39;
    const won = receipt.owner === "player";
    if (won) box(28, y - 17, 334, 34, 6, C.pale);
    text(i + 1, 41, y, 13, C.muted, 700);
    text(goods[receipt.good].name, 70, y, 16, C.ink, 650);
    text(ownerName(receipt.owner), 257, y, 15, won ? C.teal : C.muted, 700, "right");
    text(receipt.price + " 贝币", 346, y, 15, C.ink, 700, "right");
  });
  button("start", "再来一局  →");
}
function draw() {
  const { width, height, ratio, scale, x, y } = viewport;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.fillStyle = C.paper;
  ctx.fillRect(0, 0, width, height);
  ctx.setTransform(ratio * scale, 0, 0, ratio * scale, x * ratio, y * ratio);
  controls = [];
  const state = market.view();
  if (state.phase === "intro") intro(state);
  else if (state.phase === "end") finish(state);
  else roundView(state);
}
function resize() {
  const info = typeof api.getWindowInfo === "function" ? api.getWindowInfo() : api.getSystemInfoSync();
  const width = info.windowWidth || info.screenWidth;
  const height = info.windowHeight || info.screenHeight;
  const ratio = Math.min(3, Math.max(1, info.pixelRatio || 1));
  const safe = info.safeArea || {};
  const capsule = api.getMenuButtonBoundingClientRect ? api.getMenuButtonBoundingClientRect() : {};
  const left = Math.max(0, safe.left || 0);
  const right = Math.min(width, safe.right || width);
  const reportedTop = Math.max(0, safe.top || 0, capsule && capsule.bottom || 0);
  const top = Math.min(height / 5, Math.max(reportedTop + 6, Math.ceil(height / 8)));
  const bottom = Math.min(height, safe.bottom || height) - 4;
  const scale = Math.min((right - left) / W, (bottom - top) / H);
  viewport = {
    width,
    height,
    ratio,
    scale,
    x: left + (right - left - W * scale) / 2,
    y: top + (bottom - top - H * scale) / 2
  };
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  press = null;
  draw();
}
function report(action, before) {
  const s = market.view();
  const receipt = s.phase === "receipt" ? s.receipts[s.round] : null;
  const data = { action, route: s.routeIndex + 1, phase: s.phase, round: s.round + 1, money: s.money, price: s.price, matched: 3 - s.missing.length };
  if (action === "boot") data.viewport = viewport;
  if (action === "bid") data.offer = before.offer;
  if (receipt) data.owner = receipt.owner;
  if (s.phase === "end") Object.assign(data, { score: s.score, cargo: s.cargo, bonus: s.bonus });
  console.info("[ISLAND-AUCTION-20] " + JSON.stringify(data));
}
function controlAt(touch) {
  if (!touch) return null;
  const tx = touch.clientX === void 0 ? touch.x : touch.clientX;
  const ty = touch.clientY === void 0 ? touch.y : touch.clientY;
  const x = (tx - viewport.x) / viewport.scale;
  const y = (ty - viewport.y) / viewport.scale;
  return controls.find((control) => x >= control.x && x <= control.x + control.w && y >= control.y && y <= control.y + control.h);
}
api.onTouchStart((event) => {
  if (press) return;
  const touch = (event.changedTouches || event.touches || [])[0];
  const control = controlAt(touch);
  if (!control) return;
  press = { id: control.id, finger: touch.identifier };
  draw();
});
api.onTouchEnd((event) => {
  if (!press) return;
  const touch = Array.from(event.changedTouches || []).find((item) => item.identifier === press.finger);
  if (!touch) return;
  const id = press.id;
  const target = controlAt(touch);
  const before = market.view();
  press = null;
  if (target && target.id === id && market[id]()) report(id, before);
  draw();
});
api.onTouchCancel(() => {
  press = null;
  draw();
});
if (api.onHide) api.onHide(() => {
  press = null;
  draw();
});
if (api.onWindowResize) api.onWindowResize(resize);
resize();
report("boot");
