import { fieldStage } from "../stages/workshop.js";
// game.js
(() => {
  "use strict";
  const canvas = tt.createCanvas();
  const ctx = canvas.getContext("2d");
  const WIDTH = 390;
  const MAP_W = 352;
  const MAP_H = 430;
  const CHANCES = Math.max(1, 3 - Math.floor(tt.stage / 45));
  const paper = "#f5efdf";
  const dark = "#203c33";
  const muted = "#506255";
  const lineColor = "#c8c8aa";
  const rust = "#9a4d35";
  const leaf = "#315b48";
  const night = "#193e37";
  const species = {
    egret: { name: "白鹭", clue: ["浅水里有一只长腿鸟，", "白羽，尖嘴，脖子弯成 S 形。"], note: "长腿涉浅水，细长的脖子弯成 S 形。" },
    kingfisher: { name: "翠鸟", clue: ["找停在水边枝头的鸟，", "蓝绿背，橙色胸，嘴又长又尖。"], note: "停在临水枝上，尖长的嘴朝向水面。" },
    dragonfly: { name: "蜻蜓", clue: ["水面上方，有个细长身影，", "四片透明翅膀向两侧平展。"], note: "细长腹部，两对翅沿身体两侧展开。" },
    frog: { name: "青蛙", clue: ["找趴在圆叶上的小家伙，", "头顶凸出两只眼睛，后腿折着。"], note: "两眼鼓起，粗壮的后腿折在身侧。" },
    strider: { name: "水黾", clue: ["水面有个小小的深色身影，", "细长腿撑开，脚边有小水纹。"], note: "细长的腿分开撑在水面，脚边有水纹。" },
    mallard: { name: "绿头鸭", clue: ["有只鸟浮在水上，", "绿头、白颈环，嘴扁又宽。"], note: "这只雄鸟有绿头、白颈环和扁嘴。" },
    turtle: { name: "水龟", clue: ["半沉的枯木上趴着一只，", "背壳是扁椭圆，壳上有多边形纹。"], note: "扁椭圆的背甲上有一块块甲片。" },
    snail: { name: "蜗牛", clue: ["看贴近水岸的宽叶，", "叶上有个卷成螺旋的壳，壳前有触角。"], note: "背着螺旋壳，伸出一对长触角。" },
    moorhen: { name: "黑水鸡" },
    fish: { name: "小鱼" }
  };
  const routes = [
    {
      name: "柳影浅汊",
      theme: 0,
      flip: false,
      targets: ["egret", "dragonfly", "frog", "strider", "kingfisher"],
      places: { egret: [110, 141], kingfisher: [286, 120], dragonfly: [151, 190], frog: [270, 235], strider: [182, 288], mallard: [229, 166], turtle: [74, 314], snail: [107, 388], moorhen: [69, 242], fish: [268, 357] }
    },
    {
      name: "芦湾回水",
      theme: 1,
      flip: true,
      targets: ["mallard", "turtle", "snail", "dragonfly", "egret"],
      places: { egret: [102, 147], kingfisher: [268, 113], dragonfly: [194, 227], frog: [268, 273], strider: [160, 326], mallard: [218, 155], turtle: [62, 287], snail: [119, 380], moorhen: [87, 221], fish: [256, 355] }
    },
    {
      name: "苔岸深潭",
      theme: 2,
      flip: false,
      targets: ["kingfisher", "strider", "mallard", "frog", "snail"],
      places: { egret: [144, 138], kingfisher: [295, 103], dragonfly: [262, 273], frog: [193, 214], strider: [249, 327], mallard: [254, 166], turtle: [81, 253], snail: [132, 366], moorhen: [68, 194], fish: [172, 300] }
    }
  ];
  const palettes = [
    { sky: "#ecdb9d", hill: "#879762", canopy: "#567c59", trees: "#37634d", water: "#60968a", deep: "#306857", bank: "#7b8950", grass: "#496643", glint: "#d8d9a5" },
    { sky: "#ead5a4", hill: "#899d83", canopy: "#5e8262", trees: "#355b4c", water: "#7aab9a", deep: "#42756c", bank: "#94925c", grass: "#546d49", glint: "#e1deb0" },
    { sky: "#e8c794", hill: "#829365", canopy: "#52725a", trees: "#35534c", water: "#7d9a83", deep: "#3c6e63", bank: "#8f8653", grass: "#4c694b", glint: "#ddd3a5" }
  ];
  const selectedRoute = fieldStage(tt.stage, routes);
  let state = { phase: "intro", round: 1, route: selectedRoute, found: [], remaining: CHANCES, feedback: null };
  let viewport;
  let touchStart;
  function oval(x, y, rx, ry, fill, stroke, width = 1, rotation = 0) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, rotation, 0, 2 * Math.PI);
    paint(fill, stroke, width);
  }
  function paint(fill, stroke, width) {
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.stroke();
    }
  }
  const verbs = { M: ["moveTo", 2], L: ["lineTo", 2], Q: ["quadraticCurveTo", 4], C: ["bezierCurveTo", 6], Z: ["closePath", 0] };
  function shape(path, fill, stroke, width = 1) {
    const tokens = path.trim().split(/\s+/);
    ctx.beginPath();
    for (let index = 0; index < tokens.length; ) {
      const [method, count] = verbs[tokens[index++]];
      const values = tokens.slice(index, index + count).map(Number);
      ctx[method](...values);
      index += count;
    }
    paint(fill, stroke, width);
  }
  function box(x, y, w, h, radius, fill, stroke, width = 1) {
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
    paint(fill, stroke, width);
  }
  function label(value, x, y, size, color = dark, options = {}) {
    ctx.font = `${options.weight || 400} ${size}px ${options.serif ? "serif" : "sans-serif"}`;
    ctx.textAlign = options.align || "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.fillText(value, x, y);
  }
  function gradient(start, end, colors) {
    const shade = ctx.createLinearGradient(0, start, 0, end);
    for (let i = 0; i < colors.length; i += 1) shade.addColorStop(i / (colors.length - 1), colors[i]);
    return shade;
  }
  function randomFrom(seed) {
    let value = seed;
    return () => {
      value = Math.imul(1664525, value) + 1013904223 >>> 0;
      return value / 4294967296;
    };
  }
  function grasses(x, y, stretch, tint, seed, cattails = false) {
    const random = randomFrom(seed);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(stretch, stretch);
    for (let i = 0; i < 12; i += 1) {
      const angle = Math.round((random() - 0.5) * 68);
      const height = Math.round(14 + random() * 64);
      const root = Math.round((random() - 0.5) * 31);
      const bow = Math.round(angle * 0.48);
      shape(`M ${root} 0 Q ${bow} ${-height * 0.68} ${angle} ${-height} Q ${bow + 6} ${-height * 0.75} ${root + 2} 0 Z`, i % 4 === 0 ? "#b1a469" : tint);
      if (cattails && i % 4 === 1) oval(angle - 1, -height, 2.8, 8, "#674e36", null, 1, angle > 0 ? 0.25 : -0.25);
    }
    ctx.restore();
  }
  function lily(x, y, size, flower = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    oval(1, 3, 23, 9, "#274f46");
    shape("M 1 -1 L 21 -4 C 19 -14 -9 -16 -22 -6 C -31 3 -15 11 2 10 C 16 9 26 4 22 -2 Z", "#81944b", "#365739", 1);
    shape("M 1 -1 L -12 -7 M 1 -1 L -14 5 M 1 -1 L 3 7", null, "#a8aa63", 0.8);
    if (flower) {
      for (let i = -2; i <= 2; i += 1) oval(i * 3, -13 + Math.abs(i) * 1.6, 3.5, 7, i % 2 ? "#e8a58e" : "#f4cdb0", null, 1, i * 0.34);
      oval(0, -10, 4, 2.5, "#dca362");
    }
    ctx.restore();
  }
  function drawLandscape(route) {
    const tint = palettes[route.theme];
    const random = randomFrom(311 + route.theme * 571);
    ctx.fillStyle = gradient(0, 190, [tint.sky, "#d0c792"]);
    ctx.fillRect(0, 0, MAP_W, MAP_H);
    oval(260 - route.theme * 17, 44, 70, 48, "#eddfa9");
    oval(260 - route.theme * 17, 44, 24, 24, "#f4eab7");
    shape("M 0 78 C 34 46 57 53 89 69 C 119 88 154 80 183 68 C 241 44 302 37 352 66 L 352 150 L 0 150 Z", tint.hill);
    shape("M 0 88 C 44 76 68 76 117 93 C 154 106 193 75 225 80 C 275 85 299 90 352 60 L 352 170 L 0 170 Z", tint.canopy);
    for (let i = 0; i < 52; i += 1) {
      const x = random() * MAP_W;
      const height = 14 + random() * 49;
      const y = 99 + random() * 20 + Math.sin(x * 0.018) * 7;
      const half = height * (0.14 + random() * 0.13);
      shape(`M ${x} ${y - height} Q ${x - half * 0.7} ${y - height * 0.52} ${x - half} ${y} L ${x + half} ${y} Q ${x + half * 0.69} ${y - height * 0.5} ${x} ${y - height} Z`, i % 3 ? tint.trees : tint.canopy);
    }
    shape("M 0 116 C 66 119 122 108 175 111 C 237 111 270 122 352 111 L 352 430 L 0 430 Z", gradient(110, 430, ["#a0b590", tint.water, tint.deep]));
    for (let i = 0; i < 190; i += 1) {
      const x = random() * 360 - 8;
      const y = 118 + random() * 298;
      const w = 2 + random() * (4 + (y - 110) / 11);
      ctx.globalAlpha = 0.1 + random() * 0.31;
      shape(`M ${x} ${y} Q ${x + w * 0.54} ${y - 1.5} ${x + w} ${y - 0.4}`, null, i % 3 ? tint.glint : night, i % 5 ? 0.85 : 1.6);
    }
    ctx.globalAlpha = 1;
    const shores = [
      "M 0 111 C 27 115 57 123 99 143 C 114 155 104 164 76 177 C 30 201 50 222 30 251 C 10 275 48 299 37 332 C 28 355 97 365 107 430 L 0 430 Z",
      "M 0 107 C 23 113 43 120 83 145 C 113 164 64 176 61 199 C 52 231 31 228 20 247 C 0 277 51 301 49 331 C 50 366 109 346 145 430 L 0 430 Z",
      "M 0 108 C 48 107 61 126 109 128 C 147 134 142 152 109 159 C 66 164 62 175 46 205 C 21 249 51 263 38 291 C 11 346 104 351 138 430 L 0 430 Z"
    ];
    shape(shores[route.theme], tint.bank, "#aeb091", 3);
    shape("M 345 184 Q 323 217 338 242 Q 366 272 335 309 Q 316 332 352 351 L 352 184 Z", tint.bank, "#aeb091", 2.4);
    shape("M 0 389 Q 43 402 71 420 Q 137 433 179 416 Q 220 393 267 413 Q 313 398 352 382 L 352 430 L 0 430 Z", tint.grass);
    shape("M 0 397 Q 56 419 116 424 Q 159 434 185 421 Q 221 408 252 424 Q 290 426 352 400 L 352 430 L 0 430 Z", "#335742");
    for (let i = 0; i < 31; i += 1) {
      const x = random() * 29;
      const y = 149 + random() * 267;
      oval(x, y, 2 + random() * 7, 0.8 + random() * 1.4, i % 2 ? "#a6a16b" : tint.grass, null, 1, -0.18);
    }
    grasses(24, 161, 0.6, tint.grass, 15, true);
    grasses(14, 215, 0.82, tint.grass, 94, true);
    grasses(36, 276, 0.66, tint.grass, 25);
    grasses(22, 357, 0.98, tint.grass, 35, true);
    grasses(343, 243, 0.72, tint.grass, 188);
    grasses(340, 318, 0.95, tint.grass, 112, true);
    grasses(329, 420, 1.35, "#b7a768", 97, true);
    grasses(37, 429, 1.16, "#a4a262", 63);
    grasses(299, 437, 0.54, "#87a061", 466);
    grasses(205, 433, 0.56, "#748752", 446);
    shape("M 0 0 L 14 0 Q 15 62 31 112 Q 26 122 18 130 Q 8 93 0 77 Z", "#365542");
    shape("M 5 0 Q 13 61 21 80 Q 26 51 49 22 L 62 14 Q 38 52 32 81 L 26 100 Z", "#426048");
    shape("M 290 0 L 352 0 L 352 73 Q 322 66 311 42 Q 293 46 274 28 Q 249 39 225 25 Q 204 26 193 0 Z", "#4b6b4c");
    shape("M 0 0 L 111 0 Q 118 20 83 29 Q 65 46 47 30 Q 25 45 0 34 Z", "#456748");
    for (let i = 0; i < 100; i += 1) {
      const right = i % 2 === 0;
      const x = right ? 200 + random() * 157 : random() * 97;
      const y = random() * (right ? 23 + (x - 200) * 0.21 : 29);
      oval(x, y, 3 + random() * 9, 1 + random() * 4, i % 5 ? tint.canopy : "#9da46b", null, 1, random() - 0.5);
    }
    lily(137, 245, 0.56, true);
    lily(123, 283, 0.62);
    lily(301, 315, 0.66, true);
    lily(278, 389, 0.78);
    lily(218, 373, 0.5);
    lily(146, 409, 0.72);
    lily(309, 197, 0.52);
  }
  const ink = "#203732";
  const cream = "#fff1cd";
  const illustrations = {
    egret() {
      shape("M -5 7 L -3 24 L -10 34 M 5 7 L 6 25 L 0 35 M -10 34 L -15 34 M 0 35 L 6 35", null, "#423e29", 2.3);
      shape("M 15 -22 L 36 -17 L 15 -16 Z", "#df9c4e", ink, 1);
      shape("M -19 0 Q -7 -11 5 -6 C 14 -1 15 -8 8 -13 C -1 -19 8 -28 17 -25 Q 23 -23 20 -18 C 9 -19 10 -17 15 -13 C 30 1 15 13 -1 11 Q -13 11 -25 7 Z", "#fcf3d6", ink, 1.6);
      shape("M -19 2 Q -3 -5 3 1 Q -3 8 -17 7 M 4 -6 Q 13 2 10 5", null, "#d6cfac", 1.5);
      oval(16, -21, 1.45, 1.45, ink);
    },
    kingfisher() {
      shape("M 11 -14 L 38 -11 L 13 -6 Z", "#3b3c32", ink, 1);
      shape("M -9 1 L -26 16 L -10 11 L -6 14 L -2 8 Z", "#296478", ink, 1.4);
      oval(-1, 2, 14, 12, "#d97a42", ink, 1.5, -0.33);
      shape("M -14 -4 Q -7 -16 1 -15 Q 10 -23 19 -16 Q 25 -9 14 -6 L 6 -8 Q 2 0 -7 4 Q -13 5 -14 -4 Z", "#36888c", ink, 1.5);
      shape("M -11 -5 Q -6 -9 1 -10 M 2 -16 Q 11 -19 16 -16", null, "#7cc2bc", 1.6);
      shape("M 8 -6 L 12 -7 L 12 -3 L 6 -1 Z", cream);
      shape("M -1 11 L 0 16 L 5 16 M 6 10 L 7 15 L 10 15", null, "#b25638", 1.7);
      oval(16, -13, 2, 2, ink);
      oval(16.5, -13.7, 0.6, 0.6, cream);
    },
    dragonfly() {
      const wing = "M 0 -1 C -20 -22 -43 -22 -39 -14 C -36 -8 -17 -3 0 1 C -17 -3 -38 0 -34 6 C -31 12 -11 6 0 2 Z";
      ctx.save();
      for (let side = 0; side < 2; side += 1) {
        shape(wing, "rgba(245,243,194,0.75)", "#48675c", 1.2);
        shape("M -36 -14 L -7 -2 M -31 6 L -8 2 M -23 -14 L -20 -8 M -27 5 L -21 2", null, "#d4e4bf", 0.9);
        ctx.scale(-1, 1);
      }
      ctx.restore();
      shape("M -3 -5 Q -6 6 -2 14 L -1 29 Q 1 33 3 28 L 4 11 Q 6 5 3 -6 Z", "#3b7b74", ink, 1.2);
      shape("M 0 9 L 0 28 M -3 14 L 3 14 M -2 19 L 3 19 M -1 24 L 3 24", null, "#a3c480", 1);
      oval(0, -6, 5, 4.6, "#457766", ink, 1);
      oval(-2, -7, 1.5, 1.8, "#152925");
      oval(2, -7, 1.5, 1.8, "#152925");
    },
    frog() {
      oval(-12, 6, 14, 8, "#54753c", ink, 1.5, 0.4);
      oval(12, 6, 14, 8, "#54753c", ink, 1.5, -0.4);
      oval(0, 2, 15, 13, "#9fa958", ink, 1.7);
      oval(0, 5, 11, 7, "#c9c47a");
      oval(-8, -11, 6, 6, "#a8ae59", ink, 1.4);
      oval(8, -11, 6, 6, "#a8ae59", ink, 1.4);
      oval(-8, -11, 2.7, 1.9, "#25342c");
      oval(8, -11, 2.7, 1.9, "#25342c");
      shape("M -8 -3 Q 0 2 8 -3 M -15 3 Q -10 6 -13 12 L -19 14 M 15 3 Q 10 6 13 12 L 19 14", null, "#4d6040", 1.6);
      oval(-4, -5, 0.9, 0.9, ink);
      oval(4, -5, 0.9, 0.9, ink);
    },
    strider() {
      shape("M -2 -5 L -25 -14 L -30 -13 M 2 -5 L 25 -14 L 30 -13 M -2 -1 L -32 2 L -34 7 M 2 -1 L 32 2 L 34 7 M -2 3 L -23 17 L -24 19 M 2 3 L 23 17 L 24 19", null, "#2c3d32", 2);
      oval(0, 1, 3.2, 9.4, "#4d4935", ink, 1);
      oval(0, -8, 2.7, 2.8, ink);
      shape("M -1 -9 L -5 -15 M 1 -9 L 4 -15", null, ink, 1);
    },
    mallard() {
      shape("M -27 1 Q -20 4 -13 -3 Q 2 -10 12 -3 Q 23 -3 27 5 Q 23 14 7 14 L -9 13 Q -21 10 -27 1 Z", "#c8b59a", ink, 1.6);
      shape("M -18 6 Q -7 1 7 3 Q 10 6 7 9 L -12 11 Z", "#908577", "#70675b", 1);
      shape("M -13 6 L -2 6 L -4 9 L -14 9 Z", "#546689");
      oval(14, 1, 8, 10, "#7b5649", null, 1, -0.32);
      shape("M 8 -9 L 20 -9 L 23 -4 Q 17 -2 11 -4 Z", "#f5e9c6", ink, 1);
      oval(16, -13, 10, 10.5, "#39765d", ink, 1.5, 0.2);
      shape("M 23 -14 Q 30 -14 37 -11 Q 38 -8 34 -8 L 23 -9 Z", "#e2b457", ink, 1.2);
      shape("M 9 -15 Q 10 -20 17 -21", null, "#6fa480", 1.5);
      oval(19.5, -15.5, 1.6, 1.6, ink);
    },
    turtle() {
      oval(-14, 6, 7, 4, "#626b44", ink, 1.3, -0.3);
      oval(16, 7, 8, 4, "#626b44", ink, 1.3, 0.27);
      shape("M -16 2 L -32 6 L -18 7 Z M 16 -3 Q 28 -12 33 -7 Q 38 -4 32 0 L 19 4 Z", "#879151", ink, 1.5);
      oval(0, 0, 24, 12, "#707843", ink, 1.6, -0.12);
      shape("M -7 -10 L 9 -11 L 16 -3 L 10 6 L -4 8 L -14 0 Z", "#a0a062", "#505638", 1.3);
      shape("M -14 0 L -23 1 M -7 -10 L -10 -12 M 16 -3 L 23 -4 M 10 6 L 14 9 M -4 8 L -4 12", null, "#515838", 1.1);
      oval(30, -5, 1.4, 1.4, ink);
    },
    snail() {
      shape("M -25 6 Q -15 0 4 4 Q 13 1 16 -7 L 24 -9 Q 29 -4 26 4 L 21 10 L -23 10 Z", "#cfb873", ink, 1.4);
      shape("M 21 -8 L 19 -18 M 25 -8 L 32 -17", null, "#504731", 1.6);
      oval(19, -18, 1.7, 1.7, ink);
      oval(32, -17, 1.7, 1.7, ink);
      oval(-5, -5, 15, 14, "#b66c48", ink, 1.5, -0.25);
      shape("M -14 3 C -23 -7 -12 -18 -2 -15 C 10 -12 8 0 2 3 C -5 7 -12 -1 -9 -6 Q -6 -11 -1 -7 Q 2 -4 -2 -2", null, "#ead096", 1.9);
    },
    moorhen() {
      shape("M -27 -2 L -20 0 Q -2 -9 11 -2 Q 23 0 23 9 Q 17 14 1 13 Q -16 12 -24 7 Z", "#414c42", ink, 1.6);
      shape("M -16 7 L -9 8 L 2 8", null, "#e3dbb6", 1.5);
      oval(14, -8, 8, 10.5, "#35463e", ink, 1.4, 0.28);
      shape("M 18 -14 Q 22 -15 25 -10 L 31 -6 L 22 -4 L 18 -7 Z", "#be6947", ink, 1);
      shape("M 27 -8 L 32 -6 L 27 -5 Z", "#dcba68");
      oval(18, -10, 1.3, 1.3, "#e0c99b");
    },
    fish() {
      shape("M -15 0 L -26 -9 L -24 8 Z", "#83907a", "#46675d", 1.5);
      shape("M -18 1 Q -1 -13 14 -7 Q 24 -4 24 2 Q 14 12 0 10 Q -12 7 -18 1 Z", "#9ca98b", "#46675d", 1.5);
      shape("M -7 -6 L 2 -14 L 10 -7 M -3 2 L 5 6 L 6 1", "#a7b093", "#5d7a67", 1.1);
      shape("M 12 -5 Q 9 0 12 6", null, "#637d68", 1.4);
      oval(17, -1, 1.5, 1.5, "#3b594f");
    }
  };
  function ripple(x, y, width) {
    oval(x, y, width, width * 0.21, null, "rgba(226,233,188,0.58)", 1.3);
  }
  function drawHabitat(id, x, y) {
    if (id === "kingfisher") {
      shape(`M ${x - 26} ${y + 22} Q ${x + 16} ${y + 11} 352 ${y + 21} L 352 ${y + 34} Q ${x + 13} ${y + 16} ${x - 26} ${y + 24} Z`, "#655846", "#3a5947", 1.4);
      shape(`M ${x + 24} ${y + 20} L ${x + 13} ${y + 6}`, null, "#655846", 2.4);
    } else if (id === "turtle") {
      ripple(x + 5, y + 17, 39);
      ctx.save();
      ctx.translate(x, y);
      shape("M -38 17 Q -43 11 -37 7 L 31 0 Q 41 3 39 13 L -31 23 Z", "#726249", "#465946", 1.8);
      shape("M -35 10 L 35 4 M -31 16 L 14 11 M 18 15 L 34 12", null, "#baa277", 1.5);
      ctx.restore();
    } else if (id === "snail") {
      ctx.save();
      ctx.translate(x, y);
      shape("M -39 25 Q -28 -12 10 -14 Q 35 -16 48 -8 Q 36 21 -8 24 Q -31 21 -39 25 Z", "#859451", "#365c41", 1.7);
      shape("M -44 28 Q -13 16 42 -7 M -21 18 L -17 3 M 4 11 L 14 -7 M 4 11 L 24 14", null, "#afad6d", 1.1);
      ctx.restore();
    } else if (id === "frog") {
      lily(x, y + 10, 1.48);
    } else if (id === "strider") {
      for (const point of [[-30, -13], [30, -13], [-34, 7], [34, 7], [-24, 19], [24, 19]]) {
        ripple(x + point[0], y + point[1], 6);
      }
    } else if (id === "egret") {
      ripple(x - 5, y + 35, 22);
    } else if (id === "mallard" || id === "moorhen") {
      ripple(x - 2, y + 11, 36);
      ripple(x - 14, y + 18, 29);
    } else if (id === "fish") {
      ripple(x - 10, y - 17, 16);
    }
  }
  const MAP_X = 19;
  const MAP_Y = 104;
  const CONTENT_H = 719;
  const START_BUTTON = { x: 19, y: 650, w: 352, h: 54 };
  const BOOK_BUTTON = { x: 19, y: 644, w: 352, h: 54 };
  const HIT_RADIUS = {
    egret: [36, 37],
    kingfisher: [40, 25],
    dragonfly: [43, 32],
    frog: [28, 25],
    strider: [36, 22],
    mallard: [39, 24],
    turtle: [38, 22],
    snail: [34, 22],
    moorhen: [34, 23],
    fish: [27, 22]
  };
  function drawRing(x, y, color, kind) {
    const fill = kind === "found" ? leaf : rust;
    oval(x, y, 26, 26, null, "#244138", 3.6);
    oval(x, y, 26, 26, null, color, 2.1);
    oval(x + 20, y - 18, 10, 10, fill, color, 1.2);
    ctx.save();
    ctx.translate(x + 20, y - 18);
    const mark = kind === "found" ? "M -4 0 L -1 3 L 5 -3" : "M -3 -3 L 3 3 M -3 3 L 3 -3";
    shape(mark, null, "#fff3d7", 1.6);
    ctx.restore();
  }
  function drawMap() {
    const route = state.route;
    box(MAP_X - 1, MAP_Y - 1, MAP_W + 2, MAP_H + 2, 12, "#d0c6a5", "#667c57");
    ctx.save();
    box(MAP_X, MAP_Y, MAP_W, MAP_H, 11);
    ctx.clip();
    ctx.translate(MAP_X, MAP_Y);
    if (route.flip) {
      ctx.translate(MAP_W, 0);
      ctx.scale(-1, 1);
    }
    drawLandscape(route);
    const entries = Object.entries(route.places).sort((a, b) => a[1][1] - b[1][1]);
    for (const [id, [x, y]] of entries) drawHabitat(id, x, y);
    for (const [id, [x, y]] of entries) {
      ctx.save();
      ctx.translate(x, y);
      illustrations[id]();
      ctx.restore();
    }
    if (state.phase === "play") {
      for (const id of state.found) drawRing(...route.places[id], "#e0dbab", "found");
      if (state.feedback?.kind === "miss") drawRing(...route.places[state.feedback.id], "#ffceb0", "miss");
    }
    ctx.restore();
  }
  function fieldPaper() {
    ctx.fillStyle = gradient(0, CONTENT_H, ["#f7efdc", paper, "#ede3ca"]);
    ctx.fillRect(0, 0, WIDTH, CONTENT_H);
    const random = randomFrom(563);
    for (let i = 0; i < 630; i += 1) {
      const x = random() * WIDTH;
      const y = random() * CONTENT_H;
      ctx.fillStyle = i % 3 ? "rgba(84,70,36,0.09)" : "rgba(255,255,255,0.44)";
      ctx.fillRect(x, y, 0.5 + random() * 2.8, 0.7);
    }
  }
  function button(area, copy) {
    box(area.x, area.y + 3, area.w, area.h, 10, "#b3ad8f");
    box(area.x, area.y, area.w, area.h, 10, leaf);
    box(area.x + 4, area.y + 4, area.w - 8, area.h - 8, 7, null, "#7e9471");
    label(copy, area.x + area.w / 2, area.y + area.h / 2, 19, "#fff1cd", { weight: 700, align: "center" });
    ctx.save();
    ctx.translate(area.x + area.w - 27, area.y + area.h / 2);
    shape("M -8 0 L 7 0 M 2 -5 L 7 0 L 2 5", null, "#e9d5a1", 1.7);
    ctx.restore();
  }
  function routeLabel() {
    return `${state.route.name}  /  ${tt.stage} 站`;
  }
  function drawMasthead() {
    label("林间观察簿", 19, 34, 33, dark, { weight: 700, serif: true });
    label(routeLabel(), 20, 68, 15, muted, { weight: 600 });
    shape("M 20 87 L 370 87", null, lineColor, 1);
  }
  function drawIntro() {
    drawMasthead();
    drawMap();
    label("循线索寻找湿地里的生物", 20, 571, 21, dark, { weight: 700 });
    label("点选画中的生物，完成 " + state.route.targets.length + " 项观察。", 20, 602, 16, muted);
    label("找错 " + CHANCES + " 次即结算，可以重新观察。", 20, 625, 16, muted);
    button(START_BUTTON, "开始观察");
  }
  function drawPlay() {
    drawMasthead();
    label(`已记录 ${state.found.length} / ${state.route.targets.length}`, 369, 40, 15, leaf, { weight: 700, align: "right" });
    label(`余 ${state.remaining} 次机会`, 369, 67, 14, state.remaining === 1 ? rust : muted, { align: "right" });
    drawMap();
    const target = state.route.targets[state.found.length];
    box(19, 552, 352, 111, 11, "#fbf4e1", lineColor);
    box(32, 567, 4, 75, 2, "#849464");
    label(`观察线索  ${state.found.length + 1} / ${state.route.targets.length}`, 44, 580, 13, leaf, { weight: 700 });
    species[target].clue.forEach((copy, i) => label(copy, 44, 609 + i * 25, 17, dark, { weight: 600 }));
    const hint = state.feedback || { text: "在画面中，点一下符合线索的生物。", kind: "tip" };
    const hintColor = hint.kind === "miss" ? rust : leaf;
    label(hint.text, 20, 686, 15, hintColor, { weight: hint.kind === "tip" ? 400 : 700 });
  }
  function drawBook() {
    const won = state.phase === "success";
    label(routeLabel(), 20, 24, 14, muted, { weight: 700 });
    label(won ? "图鉴完成" : "本次观察结束", 19, 63, 34, dark, { weight: 700, serif: true });
    label(`已记录 ${state.found.length} / ${state.route.targets.length} 项观察`, 20, 101, 16, muted);
    shape("M 20 120 L 370 120", null, lineColor, 1);
    state.route.targets.forEach((id, index) => {
      const y = 142 + index * 83;
      const seen = state.found.includes(id);
      box(19, y, 352, 71, 10, seen ? "#fbf4e1" : "#ece6d2", lineColor);
      box(27, y + 7, 70, 57, 8, seen ? "#d9dfbf" : "#e1dfc8");
      if (seen) {
        ctx.save();
        ctx.translate(62, y + 34);
        ctx.scale(0.69, 0.69);
        illustrations[id]();
        ctx.restore();
        label(species[id].name, 108, y + 24, 19, dark, { weight: 700 });
        label(species[id].note, 108, y + 49, 13, muted);
      } else {
        oval(62, y + 35, 15, 15, null, "#a0a28a", 1);
        label("?", 62, y + 36, 19, muted, { weight: 700, align: "center" });
        label("尚未记录", 108, y + 24, 18, muted, { weight: 600 });
        label(species[id].clue[0].replace(/[，。]$/, ""), 108, y + 49, 13, muted);
      }
    });
    label(won ? "所有观察已记入本页图鉴。" : "机会用完了，再看看没找到的线索吧。", 20, 592, 15, won ? leaf : rust);
    button(BOOK_BUTTON, "再观察一次");
  }
  function render() {
    ctx.setTransform(viewport.dpr, 0, 0, viewport.dpr, 0, 0);
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, viewport.width, viewport.height);
    ctx.save();
    ctx.translate(viewport.x, viewport.y);
    ctx.scale(viewport.scale, viewport.scale);
    fieldPaper();
    if (state.phase === "intro") drawIntro();
    else if (state.phase === "play") drawPlay();
    else drawBook();
    ctx.restore();
  }
  function log(event, detail = {}) {
    console.info(`[17-field] ${JSON.stringify({
      event,
      phase: state.phase,
      round: state.round,
      route: state.route.name,
      found: state.found.length,
      remaining: state.remaining,
      ...detail
    })}`);
  }
  function resize() {
    const info = tt.getWindowInfo?.() || tt.getSystemInfoSync();
    const { safeArea } = info;
    const width = info.windowWidth || info.screenWidth;
    const height = info.windowHeight || info.screenHeight;
    const dpr = Math.min(3, Math.max(1, info.pixelRatio || 1));
    const menu = tt.getMenuButtonBoundingClientRect?.();
    const left = Math.max(0, safeArea?.left || 0);
    const right = Math.min(width, safeArea?.right || width);
    const top = Math.max(10, safeArea?.top || 0, menu?.bottom || 0) + 6;
    const bottom = Math.min(height, safeArea?.bottom || height) - 8;
    const scale = Math.min((right - left) / WIDTH, (bottom - top) / CONTENT_H);
    const x = left + (right - left - WIDTH * scale) / 2;
    const y = top + (bottom - top - CONTENT_H * scale) / 2;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    viewport = { x, y, scale, width, height, dpr };
    touchStart = null;
    render();
    log("viewport", { width, height, dpr, safeContent: [left, top, right, bottom] });
  }
  function within(point, area) {
    return point.x >= area.x && point.x <= area.x + area.w && point.y >= area.y && point.y <= area.y + area.h;
  }
  function findOrganism(point) {
    const sceneX = point.x - MAP_X;
    const sceneY = point.y - MAP_Y;
    const x = state.route.flip ? MAP_W - sceneX : sceneX;
    let choice = null;
    let bestDistance = 1;
    for (const [id, [cx, cy]] of Object.entries(state.route.places)) {
      const [rx, ry] = HIT_RADIUS[id];
      const distance = Math.hypot((x - cx) / rx, (sceneY - cy) / ry);
      if (distance < bestDistance) {
        choice = id;
        bestDistance = distance;
      }
    }
    return choice;
  }
  function begin(round) {
    tt.startStage();
    state = {
      phase: "play",
      round,
      route: selectedRoute,
      found: [],
      remaining: CHANCES,
      feedback: null
    };
    log(round === 1 ? "start" : "restart");
  }
  function choose(id) {
    if (!id) {
      state.feedback = { kind: "tip", text: "点在生物身上试试，空处不扣机会。" };
      log("blank");
      return;
    }
    if (state.found.includes(id)) {
      state.feedback = { kind: "tip", text: `已记录${species[id].name}，请找下一项。` };
      log("already-found", { id });
      return;
    }
    const target = state.route.targets[state.found.length];
    if (id === target) {
      state.found.push(id);
      state.feedback = { kind: "hit", text: `已记录${species[id].name}。继续观察下一项。` };
      log("hit", { id });
    } else {
      state.remaining -= 1;
      state.feedback = { kind: "miss", id, text: `再对照线索，剩余 ${state.remaining} 次机会。` };
      log("miss", { id });
    }
    if (state.found.length === state.route.targets.length) state.phase = "success";
    else if (state.remaining === 0) state.phase = "failure";
    else return;
    tt.finishStage(state.phase === "success");
    log("settled", { recorded: state.found.slice() });
  }
  function applyTap(point) {
    if (state.phase === "intro") {
      if (within(point, START_BUTTON)) begin(state.round);
    } else if (state.phase === "play") {
      if (within(point, { x: MAP_X, y: MAP_Y, w: MAP_W, h: MAP_H })) choose(findOrganism(point));
    } else if (within(point, BOOK_BUTTON)) {
      begin(state.round + 1);
    }
    render();
  }
  function touchPoint(touch) {
    if (!touch) return null;
    const x = touch.clientX ?? touch.x ?? touch.pageX;
    const y = touch.clientY ?? touch.y ?? touch.pageY;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    return { x: (x - viewport.x) / viewport.scale, y: (y - viewport.y) / viewport.scale };
  }
  tt.onTouchStart(({ touches, changedTouches }) => {
    if (touches?.length > 1) {
      touchStart = null;
      return;
    }
    if (touchStart) return;
    const touch = (touches || changedTouches)?.[0];
    const point = touchPoint(touch);
    if (point) touchStart = { ...point, id: touch.identifier };
  });
  tt.onTouchMove?.(({ touches, changedTouches }) => {
    if (!touchStart) return;
    const touch = Array.from(touches || changedTouches || []).find((item) => item.identifier === touchStart.id);
    const point = touchPoint(touch);
    if (point && Math.hypot(point.x - touchStart.x, point.y - touchStart.y) > 14) touchStart = null;
  });
  tt.onTouchEnd(({ changedTouches }) => {
    if (!touchStart) return;
    const touch = Array.from(changedTouches || []).find((item) => item.identifier === touchStart.id);
    const point = touchPoint(touch);
    if (!point) return;
    const previous = touchStart;
    touchStart = null;
    if (Math.hypot(point.x - previous.x, point.y - previous.y) <= 14) applyTap(point);
  });
  tt.onTouchCancel?.(() => {
    touchStart = null;
  });
  tt.onHide?.(() => {
    touchStart = null;
  });
  tt.onWindowResize?.(resize);
  resize();
  log("ready");
})();
