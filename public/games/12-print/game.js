var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// press.js
var require_press = __commonJS({
  "press.js"(exports, module) {
    "use strict";
    var side2 = 16;
    var cellCount = side2 * side2;
    var inks2 = [
      { name: "朱红", texture: "斜纹", color: "#b63e33", mark: "#f6a48b" },
      { name: "藤黄", texture: "圆点", color: "#edb553", mark: "#87561d" },
      { name: "松蓝", texture: "横纹", color: "#226a68", mark: "#9ec3ad" }
    ];
    function oval(x, y, cx, cy, rx, ry = rx) {
      return ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
    }
    function polygon(points, x, y) {
      let inside = false;
      for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
        const [ax, ay] = points[i];
        const [bx, by] = points[j];
        if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) {
          inside = !inside;
        }
      }
      return inside;
    }
    function plate(name, stencil) {
      const cells = [];
      for (let i = 0; i < cellCount; i += 1) {
        if (stencil(i % side2 + 0.5, Math.floor(i / side2) + 0.5)) cells.push(i);
      }
      return { name, cells };
    }
    function blank() {
      return Array(cellCount).fill(-1);
    }
    function composite2(order2, history2) {
      const colors = blank();
      for (const impression of history2) {
        for (const cell of order2.plates[impression.plate].cells) {
          colors[cell] = impression.ink;
        }
      }
      return colors;
    }
    function order(name, plates, reference) {
      const data = { name, plates, limit: reference.length };
      data.target = composite2(data, reference.map(([plate2, ink]) => ({ plate: plate2, ink })));
      return data;
    }
    function surf(x, y) {
      if (x < 1 || x > 15 || y > 15 || y < 10 + Math.sin(x * 0.58) * 1.1) return false;
      return !(y > 12 && y < 13 && x >= 2 && x <= 6) && !(y > 13 && y < 14 && x >= 8 && x <= 12);
    }
    var orders2 = [
      order("潮汐落日", [
        plate("日轮", (x, y) => oval(x, y, 8.6, 6.5, 5.2)),
        plate("浪线", surf)
      ], [[0, 1], [1, 2]]),
      order("松岭晨光", [
        plate("山脊", (x, y) => polygon([[0.8, 13], [5.8, 4.8], [9, 9.7], [11.4, 7], [15.3, 13.5], [15, 15], [1, 15]], x, y)),
        plate("晨光", (x, y) => oval(x, y, 10.1, 5.4, 4.1)),
        plate("松林", (x, y) => [3.4, 6.8, 11.5].some((tree, index) => {
          const top = [8.8, 10.1, 9.3][index];
          const offset = Math.abs(x - tree);
          return y >= top && y < 13.6 && offset < (y - top) * 0.39 || y >= 12 && y < 15.4 && offset < 0.55;
        }))
      ], [[1, 1], [0, 2], [2, 0]]),
      order("港口灯号", [
        plate("塔身", (x, y) => polygon([[6, 4], [8, 2.3], [10, 4], [9.3, 5.5], [10.6, 14.8], [5.3, 14.8], [6.7, 5.5]], x, y) && !(x > 7 && x < 9 && y > 7 && y < 8)),
        plate("海浪", surf),
        plate("灯号", (x, y) => oval(x, y, 8.7, 4.3, 3.8, 2.1) || x >= 12 && x <= 15 && y > 2 && y < 3),
        plate("云团", (x, y) => oval(x, y, 4, 4.8, 3.4, 1.7) || oval(x, y, 4.5, 3.9, 1.9))
      ], [[1, 2], [0, 0], [2, 1]]),
      order("温室花信", [
        plate("叶茎", (x, y) => x > 7 && x < 9 && y > 4 && y < 14.7 || polygon([[2, 7.8], [6, 8.7], [8.3, 12.5], [4, 11.5]], x, y) || polygon([[8, 11.5], [11, 8.2], [14.4, 7.2], [12.5, 11.2]], x, y)),
        plate("花冠", (x, y) => oval(x, y, 8, 5.1, 3.1) || [[5.1, 4.6], [6.8, 2.8], [9.3, 2.8], [10.9, 4.8], [8, 7.1]].some(([cx, cy]) => oval(x, y, cx, cy, 2))),
        plate("花瓶", (x, y) => polygon([[5.1, 11], [11, 11], [11, 12.4], [10, 15], [6.1, 15], [5.1, 12.4]], x, y)),
        plate("花心", (x, y) => oval(x, y, 8, 4.8, 1.7))
      ], [[0, 1], [1, 0], [2, 2], [3, 1]])
    ];
    function compare2(target, actual) {
      const result2 = { exact: 0, wrong: 0, missing: 0, extra: 0, differences: [] };
      for (let i = 0; i < cellCount; i += 1) {
        if (target[i] === actual[i]) {
          result2.exact += 1;
          continue;
        }
        result2.differences.push(i);
        if (actual[i] === -1) result2.missing += 1;
        else if (target[i] === -1) result2.extra += 1;
        else result2.wrong += 1;
      }
      return result2;
    }
    module.exports = { side: side2, cellCount, inks: inks2, orders: orders2, blank, composite: composite2, compare: compare2 };
  }
});

// game.js
var { side, inks, orders, composite, compare } = require_press();
var printLevel = globalThis.__PORTFOLIO_LEVEL_CONFIG || { level: 1, layout: [] };
var basePrintOrders = orders.slice();
function shiftPrintCell(cell, dx, dy) {
  var x = (cell % side + dx) % side;
  var y = (Math.floor(cell / side) + dy) % side;
  if (x < 0) x += side;
  if (y < 0) y += side;
  return y * side + x;
}
for (var printIndex = orders.length; printIndex < 120; printIndex += 1) {
  var printBase = basePrintOrders[printIndex % basePrintOrders.length];
  var printShiftX = (printIndex + (printLevel.layout?.[0] || 0)) % 5 - 2;
  var printShiftY = (Math.floor(printIndex / 5) + (printLevel.layout?.[1] || 0)) % 5 - 2;
  var printPlates = printBase.plates.map((plate) => ({ ...plate, cells: plate.cells.map((cell) => shiftPrintCell(cell, printShiftX, printShiftY)) }));
  var printTarget = printBase.target?.map((cell) => cell < 0 ? cell : shiftPrintCell(cell, printShiftX, printShiftY));
  orders.push({ ...printBase, name: `独立版画 ${String(printIndex + 1).padStart(3, "0")}`, plates: printPlates, target: printTarget });
}
var canvas = tt.createCanvas();
var ctx = canvas.getContext("2d");
var W = 390;
var H = 680;
var C = {
  desk: "#e7d8b7",
  cream: "#f7ecd2",
  paper: "#fff7df",
  card: "#eedfbe",
  line: "#bbab87",
  ink: "#273932",
  muted: "#5b5a46",
  pine: "#244941",
  pineDark: "#193c36",
  pineLight: "#d2dfc0",
  red: "#a02f2a",
  yellow: "#f1bc63"
};
var stage = "intro";
var number = Math.min(orders.length - 1, Math.max(0, (globalThis.__PORTFOLIO_LEVEL || printLevel.level || 1) - 1));
var history = [];
var currentPlate = 0;
var currentInk = 0;
var preview = false;
var result;
var feedback = "先选镂空版，再选油墨。";
var serial = 0;
var fit;
var controls = [];
var down;
function log(event, details = {}) {
  serial += 1;
  console.info("[12-print] " + JSON.stringify({ seq: serial, event, order: number + 1, ...details }));
}
function reset(index, event) {
  number = index;
  stage = "work";
  history = [];
  currentPlate = 0;
  currentInk = 0;
  preview = false;
  result = void 0;
  feedback = "纸已铺好，选版和油墨。";
  log(event, { title: orders[number].name, limit: orders[number].limit, stamps: 0 });
}
function selection(plate, ink) {
  currentPlate = plate;
  currentInk = ink;
  const order = orders[number];
  feedback = (preview ? "试印中 · " : "已选 · ") + order.plates[plate].name + " / " + inks[ink].name;
  log("select", { plate: order.plates[plate].name, ink: inks[ink].name, preview });
}
function review() {
  preview = !preview;
  const order = orders[number];
  feedback = preview ? "试纸已叠上，正式纸面保留不动。" : "已收起试纸，继续印制。";
  log("trial", { active: preview, stamps: history.length, plate: order.plates[currentPlate].name, ink: inks[currentInk].name });
}
function takeBack() {
  if (!history.length) return;
  stage = "work";
  const removed = history.pop();
  result = void 0;
  preview = false;
  feedback = "已揭去最后一层，可更换版或油墨。";
  log("undo", { stamps: history.length, plate: orders[number].plates[removed.plate].name, ink: inks[removed.ink].name });
}
function record() {
  const order = orders[number];
  history.push({ plate: currentPlate, ink: currentInk });
  preview = false;
  const actual = composite(order, history);
  const check = compare(order.target, actual);
  log("stamp", {
    layer: history.length,
    limit: order.limit,
    plate: order.plates[currentPlate].name,
    ink: inks[currentInk].name,
    different: check.differences.length
  });
  if (history.length < order.limit) {
    feedback = "第 " + history.length + " 层完成。新墨会盖住重叠处。";
    return;
  }
  result = check;
  stage = check.differences.length ? "failed" : "passed";
  log("settle", { status: stage, matched: check.exact, wrong: check.wrong, missing: check.missing, extra: check.extra });
}
function box(x, y, w, h, fill) {
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w, h);
}
function panel(x, y, w, h, r, fill, stroke) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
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
function line(x1, y1, x2, y2, fill, width = 1) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = width;
  ctx.strokeStyle = fill;
  ctx.stroke();
}
function dot(x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}
function text(value, x, y, size, fill = C.ink, options = {}) {
  const { weight = 500, align = "left", serif = false } = options;
  ctx.font = weight + " " + size + "px " + (serif ? '"Songti SC", "Noto Serif CJK SC", serif' : "sans-serif");
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = fill;
  ctx.fillText(value, x, y);
}
function middle(value, x, y, size, fill, weight = 650) {
  text(value, x, y, size, fill, { align: "center", weight });
}
function button(label, x, y, w, h, style, action) {
  const themes = {
    primary: [C.yellow, "#775029", C.ink],
    light: [C.cream, C.line, C.ink],
    dark: ["#31574a", "#799077", "#f6ecd5"],
    off: ["#304c42", "#607566", "#acb4a2"]
  };
  const [fill, stroke, color] = themes[style];
  panel(x, y + 2, w, h, 6, "#19372e");
  panel(x, y, w, h, 6, fill, stroke);
  middle(label, x + w / 2, y + h / 2 + 1, 16, color);
  if (action) controls.push({ x, y, w, h, action });
}
function wood(width, height) {
  box(0, 0, width, height, C.desk);
  const shade = ctx.createLinearGradient(0, 0, width, height);
  shade.addColorStop(0, "#fff0cd");
  shade.addColorStop(0.55, "#e9daba");
  shade.addColorStop(1, "#d3bd95");
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);
  for (let i = 0; i < 95; i += 1) {
    const x = i * 67 % width;
    const y = i * 47 % height;
    line(x, y, x + 13 + i % 7 * 4, y + (i % 3 - 1) * 1.2, "rgba(105,77,44,0.09)");
  }
}
function emblem(cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(0.16);
  panel(-19, -19, 38, 38, 3, "#faebc8", "#ae543f");
  panel(-15.5, -15.5, 31, 31, 1, null, "#c47b64");
  dot(-4, -4, 6.7, inks[0].color);
  dot(4, -1, 6.5, inks[1].color);
  dot(-1, 5, 6.4, inks[2].color);
  ctx.restore();
}
function header(order) {
  text("三色版画铺", 18, 29, 37, C.ink, { serif: true, weight: 800 });
  emblem(348, 27);
  line(19, 57, 371, 57, "#8d8062");
  text("工单 " + String(number + 1).padStart(2, "0") + " / " + String(orders.length).padStart(2, "0"), 20, 78, 12, C.muted, { weight: 700 });
  text(order.name, 370, 78, 17, C.ink, { align: "right", weight: 750 });
}
function markInk(ink, x, y, size) {
  if (ink === 0) {
    line(x + size * 0.28, y + size * 0.72, x + size * 0.72, y + size * 0.28, inks[ink].mark, size * 0.105);
  } else if (ink === 1) {
    dot(x + size / 2, y + size / 2, size * 0.113, inks[ink].mark);
  } else {
    line(x + size * 0.24, y + size * 0.51, x + size * 0.76, y + size * 0.51, inks[ink].mark, size * 0.1);
  }
}
function paletteChip(ink, x, y, size) {
  panel(x, y, size, size, 4, inks[ink].color, "#403e3580");
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      markInk(ink, x + 2 + col * (size - 4) / 3, y + 2 + row * (size - 4) / 3, (size - 4) / 3);
    }
  }
}
function registration(x, y) {
  line(x - 3, y, x + 3, y, "#9b8c6c", 0.8);
  line(x, y - 3, x, y + 3, "#9b8c6c", 0.8);
}
function printBoard(x, values, label, variation, differences = []) {
  const y = 105;
  const inside = 144;
  const cell = inside / side;
  const px = x + 13;
  const py = y + 25;
  box(x + 3, y + 4, 170, 185, "#89745655");
  box(x, y, 170, 185, C.paper);
  box(x, y + 184, 170, 1, "#aa9977");
  box(x + 58, y - 4, 54, 12, "#bba5687a");
  middle(label, x + 85, y + 15, 12, variation ? C.red : C.ink, 780);
  for (let i = 0; i < values.length; i += 1) {
    const col = i % side;
    const row = Math.floor(i / side);
    const xx = px + col * cell;
    const yy = py + row * cell;
    const ink = values[i];
    if (ink === -1) {
      if ((row + col) % 2 === 0) box(xx, yy, cell, cell, "#f6ead0");
      continue;
    }
    box(xx, yy, cell + 0.1, cell + 0.1, inks[ink].color);
    markInk(ink, xx, yy, cell);
  }
  for (const i of differences) {
    const xx = px + (i % side + 0.5) * cell;
    const yy = py + (Math.floor(i / side) + 0.5) * cell;
    dot(xx, yy, 2.35, C.paper);
    dot(xx, yy, 1.3, "#642c39");
  }
  registration(px - 5, py - 3);
  registration(px + inside + 5, py - 3);
  registration(px - 5, py + inside + 3);
  registration(px + inside + 5, py + inside + 3);
  line(x + 62, y + 177, x + 108, y + 177, variation ? "#a45546" : C.line);
}
function prints(order) {
  const planned = preview ? history.concat({ plate: currentPlate, ink: currentInk }) : history;
  printBoard(18, order.target, "目标海报", false);
  printBoard(202, composite(order, planned), preview ? "试印纸" : "我的印稿", preview, stage === "failed" ? result.differences : []);
}
function layers(order) {
  panel(18, 305, 354, 42, 5, "#efdfbe", "#b6a17a");
  text("叠印层", 30, 326, 13, C.muted, { weight: 700 });
  for (let i = 0; i < order.limit; i += 1) {
    const im = history[i];
    const x = 105 + i * 47;
    const pending = !im && i === history.length && preview;
    panel(x, 313, 28, 26, 3, C.cream, pending ? C.red : "#baa783");
    if (im || pending) paletteChip(im ? im.ink : currentInk, x + 3, 316, 22);
    else middle(String(i + 1), x + 14, 326, 11, "#75694f");
    if (i + 1 < order.limit) line(x + 33, 326, x + 42, 326, "#afa07b");
  }
  text(history.length + " / " + order.limit, 359, 326, 13, C.muted, { align: "right", weight: 750 });
}
function baseDrawer() {
  panel(8, 359, 374, 303, 12, C.pineDark);
  panel(8, 354, 374, 302, 12, C.pine);
  line(22, 365, 368, 365, "#628472", 1);
}
function rule(index, title, detail, y) {
  panel(27, y - 12, 25, 25, 3, "#315a4e", "#7b9884");
  middle(index, 39.5, y + 1, 12, C.yellow, 760);
  text(title, 64, y, 16, C.cream, { weight: 750 });
  text(detail, 64, y + 20, 12.5, C.pineLight);
}
function intro() {
  baseDrawer();
  text("复刻这张海报", 27, 391, 23, C.cream, { serif: true, weight: 750 });
  rule("1", "挑版、挑墨", "镂空处才会上色。每层都能换版和油墨。", 430);
  rule("2", "按顺序叠印", "后印的颜色会盖住重叠处。试印不消耗层数。", 481);
  rule("3", "核对实色", "印满后查验颜色和留白。可以撤回补印。", 532);
  button("开始印制", 26, 583, 338, 50, "primary", () => reset(0, "start"));
}
function plateCard(order, index, x, w) {
  const y = 400;
  const chosen = currentPlate === index;
  panel(x, y, w, 67, 6, chosen ? "#fff0cc" : "#dfd0ad", chosen ? "#edb45c" : "#8f9e80");
  const cell = 32 / side;
  const px = x + (w - 32) / 2;
  panel(px - 4, y + 5, 40, 38, 2, "#73634b");
  for (const i of order.plates[index].cells) {
    box(px + i % side * cell, y + 8 + Math.floor(i / side) * cell, cell + 0.1, cell + 0.1, "#fff5d3");
  }
  middle(order.plates[index].name, x + w / 2, y + 54, 13, C.ink);
  if (chosen) dot(x + w - 8, y + 8, 3, C.red);
  controls.push({ x, y, w, h: 67, action: () => selection(index, currentInk) });
}
function inkCard(index, x) {
  const chosen = currentInk === index;
  const y = 498;
  const w = 108;
  panel(x, y, w, 46, 6, chosen ? "#fff0cc" : "#dfd0ad", chosen ? "#edb45c" : "#8f9e80");
  paletteChip(index, x + 8, y + 9, 28);
  text(inks[index].name, x + 42, y + 16, 14, C.ink, { weight: 750 });
  text(inks[index].texture, x + 42, y + 32, 11.5, C.muted);
  if (chosen) dot(x + w - 8, y + 8, 3, C.red);
  controls.push({ x, y, w, h: 46, action: () => selection(currentPlate, index) });
}
function station(order) {
  baseDrawer();
  text("镂空版", 26, 384, 15, C.cream, { weight: 750 });
  const plateWidth = (338 - (order.plates.length - 1) * 7) / order.plates.length;
  order.plates.forEach((item, i) => plateCard(order, i, 26 + i * (plateWidth + 7), plateWidth));
  text("油墨", 26, 482, 15, C.cream, { weight: 750 });
  inks.forEach((item, i) => inkCard(i, 26 + i * 115));
  text(feedback, 26, 567, 13, C.pineLight);
  button("撤回", 26, 593, 76, 43, history.length ? "dark" : "off", history.length ? takeBack : null);
  button(preview ? "收试纸" : "试印", 111, 593, 84, 43, preview ? "light" : "dark", review);
  button("压印本层", 204, 593, 160, 43, "primary", record);
}
function grade() {
  baseDrawer();
  const pass = stage === "passed";
  const last = number === orders.length - 1;
  text(pass ? last ? "四张海报已交付" : "套印成功" : "还有几处没对上", 27, 403, 27, C.cream, { serif: true, weight: 800 });
  if (pass) {
    text("颜色和留白全部吻合。", 27, 447, 15, C.pineLight);
    panel(26, 474, 338, 68, 5, "#31594e", "#698b76");
    text("纸面核对", 40, 509, 14, C.cream, { weight: 700 });
    text("256 / 256", 350, 509, 21, C.yellow, { align: "right", weight: 750 });
    button("再印本张", 26, 580, 132, 53, "dark", () => reset(number, "reprint"));
    button(last ? "再来一局" : "下一张", 169, 580, 195, 53, "primary", () => reset(last ? 0 : number + 1, last ? "restart" : "next"));
  } else {
    text("印稿上的圆点标出差异。", 27, 445, 15, C.pineLight);
    const rows = [["颜色有误", result.wrong], ["还需上色", result.missing], ["多印了墨", result.extra]];
    rows.forEach(([label, value], i) => {
      const x = 26 + i * 115;
      panel(x, 475, 108, 68, 5, "#31594e", "#698b76");
      middle(String(value), x + 54, 498, 20, C.yellow);
      middle(label, x + 54, 525, 12, C.cream);
    });
    button("重印本张", 26, 580, 132, 53, "dark", () => reset(number, "reprint"));
    button("撤回补印", 169, 580, 195, 53, "primary", takeBack);
  }
}
function draw() {
  const { width, height, x, y, scale, dpr } = fit;
  controls = [];
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  wood(width, height);
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const order = orders[number];
  header(order);
  prints(order);
  layers(order);
  if (stage === "intro") intro();
  else if (stage === "work") station(order);
  else grade();
}
function resize() {
  const system = tt.getSystemInfoSync();
  const width = system.windowWidth;
  const height = system.windowHeight;
  const dpr = Math.min(3, system.pixelRatio || 1);
  const safe = system.safeArea || {};
  const menu = typeof tt.getMenuButtonBoundingClientRect === "function" ? tt.getMenuButtonBoundingClientRect() : null;
  const top = Math.max((safe.top || 0) + 10, menu && menu.bottom ? menu.bottom + 9 : 54);
  const safeBottom = Math.min(height, safe.bottom || height);
  const available = safeBottom - top - 7;
  const scale = Math.min(width / W, available / H, 1.3);
  fit = { width, height, dpr, scale, x: (width - W * scale) / 2, y: top + (available - H * scale) * 0.3 };
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  down = void 0;
  log("viewport", { width, height, dpr, x: fit.x, y: fit.y, scale, safeTop: safe.top || 0, safeBottom });
  draw();
}
function touchPosition(touch) {
  return {
    id: touch.identifier,
    x: touch.clientX ?? touch.x ?? touch.pageX,
    y: touch.clientY ?? touch.y ?? touch.pageY
  };
}
tt.onTouchStart((event) => {
  down = event.touches.length === 1 ? touchPosition(event.touches[0]) : void 0;
});
tt.onTouchEnd((event) => {
  if (!down) return;
  const start = down;
  down = void 0;
  const item = event.changedTouches[0];
  if (!item) return;
  const point = touchPosition(item);
  if (point.id !== start.id || Math.hypot(point.x - start.x, point.y - start.y) > 18) return;
  const x = (point.x - fit.x) / fit.scale;
  const y = (point.y - fit.y) / fit.scale;
  const match = controls.find((item2) => x >= item2.x && x <= item2.x + item2.w && y >= item2.y && y <= item2.y + item2.h);
  if (match) {
    match.action();
    draw();
  }
});
if (typeof tt.onTouchCancel === "function") tt.onTouchCancel(() => {
  down = void 0;
});
if (typeof tt.onWindowResize === "function") tt.onWindowResize(resize);
resize();
log("ready", { stage, title: orders[number].name, jobs: orders.length });
