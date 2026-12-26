var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// charts.js
var require_charts = __commonJS({
  "charts.js"(exports, module) {
    "use strict";
    module.exports = [
      {
        name: "双帆座",
        tone: "#85ebff",
        start: 0,
        stars: [[300, 40], [286, 425], [20, 695], [281, 887], [654, 640], [681, 178], [980, 454], [916, 985]],
        edges: [[0, 1], [1, 2], [2, 3], [3, 1], [1, 4], [4, 5], [5, 6], [6, 4], [4, 7]]
      },
      {
        name: "潮鳐座",
        tone: "#91eacd",
        start: 0,
        stars: [
          [0, 442],
          [227, 110],
          [500, 288],
          [773, 110],
          [1e3, 442],
          [757, 717],
          [500, 934],
          [243, 717],
          [500, 576]
        ],
        edges: [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 4],
          [4, 5],
          [5, 6],
          [6, 7],
          [7, 0],
          [0, 2],
          [2, 4],
          [4, 6],
          [6, 0],
          [0, 8],
          [8, 4]
        ]
      },
      {
        name: "旅鹤座",
        tone: "#d1b8ff",
        start: 0,
        stars: [
          [10, 289],
          [235, 451],
          [381, 154],
          [556, 16],
          [653, 334],
          [990, 201],
          [803, 582],
          [657, 961],
          [401, 731],
          [198, 835],
          [470, 486]
        ],
        edges: [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 4],
          [4, 5],
          [5, 6],
          [6, 7],
          [7, 8],
          [8, 9],
          [9, 0],
          [1, 10],
          [10, 8],
          [8, 1],
          [4, 10],
          [10, 6],
          [6, 4]
        ]
      },
      {
        name: "环塔座",
        tone: "#ffc7a1",
        start: 0,
        stars: [
          [500, 5],
          [817, 100],
          [995, 336],
          [991, 662],
          [810, 886],
          [500, 995],
          [190, 886],
          [9, 662],
          [5, 336],
          [183, 100],
          [500, 310],
          [727, 443],
          [643, 673],
          [357, 673],
          [273, 443]
        ],
        edges: [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 4],
          [4, 5],
          [5, 6],
          [6, 7],
          [7, 8],
          [8, 9],
          [9, 0],
          [10, 11],
          [11, 12],
          [12, 13],
          [13, 14],
          [14, 10],
          [0, 10],
          [10, 2],
          [2, 0],
          [2, 11],
          [11, 4],
          [4, 2],
          [4, 12],
          [12, 6],
          [6, 4],
          [6, 13],
          [13, 8],
          [8, 6],
          [8, 14],
          [14, 0],
          [0, 8]
        ]
      }
    ];
  }
});

// trail.js
var require_trail = __commonJS({
  "trail.js"(exports, module) {
    "use strict";
    var Trail2 = class {
      constructor(chart) {
        this.chart = chart;
        this.adjacency = chart.stars.map(() => /* @__PURE__ */ new Map());
        chart.edges.forEach(([a, b], edge) => {
          this.adjacency[a].set(b, edge);
          this.adjacency[b].set(a, edge);
        });
        this.reset();
      }
      reset() {
        this.path = [];
        this.edges = [];
        this.lit = /* @__PURE__ */ new Set();
      }
      get current() {
        return this.path.length ? this.path[this.path.length - 1] : null;
      }
      get available() {
        if (this.current === null) return [];
        return [...this.adjacency[this.current]].filter(([, edge]) => !this.lit.has(edge)).map(([star]) => star);
      }
      get phase() {
        if (this.current === null) return "ready";
        if (this.lit.size === this.chart.edges.length) return "win";
        return this.available.length ? "tracing" : "stuck";
      }
      visit(star) {
        if (!this.adjacency[star] || star === this.current || this.phase === "win") return "ignored";
        if (this.current === null) {
          this.path.push(star);
          return "start";
        }
        const edge = this.adjacency[this.current].get(star);
        if (edge === void 0) return "unlinked";
        if (this.lit.has(edge)) return "used";
        this.path.push(star);
        this.edges.push(edge);
        this.lit.add(edge);
        return "step";
      }
      undo() {
        if (!this.path.length) return false;
        this.path.pop();
        if (this.edges.length) this.lit.delete(this.edges.pop());
        return true;
      }
    };
    function firstHit2(points, candidates, from, to, radius, after = 0) {
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const lengthSquared = dx * dx + dy * dy;
      if (!lengthSquared) return null;
      let first = null;
      for (const star of candidates) {
        const ox = points[star].x - from.x;
        const oy = points[star].y - from.y;
        const center = (ox * dx + oy * dy) / lengthSquared;
        const cross = ox * dy - oy * dx;
        const remaining = radius * radius - cross * cross / lengthSquared;
        if (remaining < 0) continue;
        const half = Math.sqrt(remaining / lengthSquared);
        const time = Math.max(after, center - half);
        if (time <= Math.min(1, center + half) && (!first || time < first.time)) {
          first = { star, time };
        }
      }
      return first;
    }
    module.exports = { Trail: Trail2, firstHit: firstHit2 };
  }
});

// atlas.js
var require_atlas = __commonJS({
  "atlas.js"(exports, module) {
    "use strict";
    var charts2 = require_charts();
    var ink = "#f0eddf";
    var cool = "#9ab1c3";
    var gold = "#ffd997";
    var rose = "#ffb097";
    function layout2(height, top, bottom, chart) {
      const panel = { x: 20, y: top + 119, w: 350, h: height - bottom - top - 244 };
      const map = { x: 52, y: panel.y + 72, w: 286, h: panel.h - 132 };
      const stars = chart.stars.map(([x, y]) => ({ x: map.x + x * map.w / 1e3, y: map.y + y * map.h / 1e3 }));
      return { height, top, panel, map, stars, controls: height - bottom - 53 };
    }
    function buttons(scene, phase2, trail2) {
      const y = scene.controls;
      if (phase2 === "intro") return [{ id: "start", x: 20, y, w: 350, h: 53, title: "开始描星", primary: true }];
      if (phase2 === "win") {
        const last = trail2.chart === charts2[charts2.length - 1];
        return [{ id: "next", x: 20, y, w: 350, h: 53, title: last ? "再玩一轮" : "下一张星图", primary: true }];
      }
      return [
        { id: "retry", x: 20, y, w: 127, h: 53, title: "重描本关" },
        { id: "undo", x: 157, y, w: 213, h: 53, title: "撤一步", disabled: trail2.current === null }
      ];
    }
    function createAtlas2(ctx) {
      let seed = 601041;
      const random = () => {
        seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
        return seed / 4294967296;
      };
      const sky = Array.from({ length: 230 }, () => [random(), random(), random(), random()]);
      function type(value, x, y, size, color, opts = {}) {
        ctx.font = (opts.weight || 400) + " " + size + "px " + (opts.face || "sans-serif");
        ctx.textAlign = opts.align || "left";
        ctx.textBaseline = "middle";
        ctx.fillStyle = color;
        ctx.fillText(value, x, y);
      }
      function box({ x, y, w, h }, radius, fill, stroke) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.arcTo(x + w, y, x + w, y + h, radius);
        ctx.arcTo(x + w, y + h, x, y + h, radius);
        ctx.arcTo(x, y + h, x, y, radius);
        ctx.arcTo(x, y, x + w, y, radius);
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
      function disk(x, y, radius, fill, stroke) {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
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
      function segment(a, b, color, width = 1) {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      function spark(x, y, radius, color) {
        ctx.beginPath();
        ctx.moveTo(x, y - radius);
        ctx.quadraticCurveTo(x + 1, y - 1, x + radius, y);
        ctx.quadraticCurveTo(x + 1, y + 1, x, y + radius);
        ctx.quadraticCurveTo(x - 1, y + 1, x - radius, y);
        ctx.quadraticCurveTo(x - 1, y - 1, x, y - radius);
        ctx.fillStyle = color;
        ctx.fill();
      }
      function background(scene, tone) {
        const dark = ctx.createLinearGradient(24, 0, 305, scene.height);
        dark.addColorStop(0, "#172841");
        dark.addColorStop(0.48, "#09192d");
        dark.addColorStop(1, "#0c1426");
        ctx.fillStyle = dark;
        ctx.fillRect(-scene.offset / scene.scale - 1, 0, 392 + scene.offset * 2 / scene.scale, scene.height);
        const nebula = ctx.createRadialGradient(267, scene.height * 0.46, 15, 257, scene.height * 0.46, 270);
        nebula.addColorStop(0, tone + "25");
        nebula.addColorStop(0.56, "#4a559320");
        nebula.addColorStop(1, "#13172a00");
        ctx.fillStyle = nebula;
        ctx.fillRect(0, 0, 390, scene.height);
        for (const [x, y, size, opacity] of sky) {
          ctx.globalAlpha = 0.07 + 0.38 * opacity;
          if (size > 0.978) spark(x * 390, y * scene.height, 3 + 2 * opacity, "#c4e8ff");
          else disk(x * 390, y * scene.height, 0.24 + size * 0.64, "#b7d5eb");
        }
        ctx.globalAlpha = 1;
      }
      function header(scene, state) {
        const { top } = scene;
        const intro = state.phase === "intro";
        type("一笔星图", 20, top + 27, 44, ink, { weight: 700, face: "serif" });
        if (!intro) {
          const at = state.chapter;
          const label = String(at + 1).padStart(2, "0") + " / " + String(charts2.length).padStart(2, "0");
          type(label, 370, top + 17, 15, ink, { align: "right", face: "monospace" });
          charts2.forEach(({ tone }, index) => {
            const x = 302 + index * 20;
            disk(x, top + 40, index === at ? 5 : 2.5, index <= at ? tone : "#39556a");
          });
        }
        type("让每条星线恰好亮一次", 22, top + 80, 20, ink, { weight: 600 });
        type("按住星星拖划，或点相邻的星", 23, top + 105, 14, cool);
      }
      function chartBackground(scene, tone) {
        const { panel, map } = scene;
        const deck = ctx.createLinearGradient(panel.x, panel.y, panel.x + panel.w, panel.y + panel.h);
        deck.addColorStop(0, "#101e34");
        deck.addColorStop(0.52, "#122941");
        deck.addColorStop(1, "#0a1629");
        box(panel, 21, deck, "#425872");
        const cx = map.x + map.w / 2;
        const cy = map.y + map.h / 2;
        const radiusLimit = Math.min(135, map.h / 2 + 20);
        const radii = [0.38, 0.7, 1].map((fraction) => radiusLimit * fraction);
        for (const radius of radii) disk(cx, cy, radius, null, "#24405a");
        disk(cx, cy, 4, null, "#3b5b73");
        const lineStart = panel.x + 15;
        const lineEnd = panel.x + panel.w - 15;
        segment({ x: lineStart, y: cy }, { x: lineEnd, y: cy }, "#2b475d");
        segment({ x: cx, y: map.y - 15 }, { x: cx, y: map.y + map.h + 15 }, "#2b475d");
        for (let tick = 0; tick <= 14; tick++) {
          const x = 44 + tick * 21.5;
          const h = tick % 3 === 0 ? 6 : 3;
          segment({ x, y: panel.y + 48 }, { x, y: panel.y + 48 + h }, "#3b5870");
        }
        const cloud = ctx.createRadialGradient(cx, cy, 5, cx, cy, 154);
        cloud.addColorStop(0, tone + "13");
        cloud.addColorStop(1, "#08172c00");
        ctx.fillStyle = cloud;
        ctx.fillRect(panel.x + 8, map.y - 12, panel.w - 16, map.h + 24);
        for (const [x, y, size, opacity] of sky.slice(0, 82)) {
          ctx.globalAlpha = 0.13 + opacity * 0.29;
          const starX = panel.x + 12 + x * (panel.w - 24);
          const starY = map.y - 9 + y * (map.h + 19);
          if (size > 0.965) spark(starX, starY, 3, "#b2d9f8");
          else disk(starX, starY, 0.34 + size * 0.57, "#bbdef5");
        }
        ctx.globalAlpha = 1;
      }
      function constellation(scene, state) {
        const { trail: trail2, phase: phase2, gesture: gesture2, notice: notice2 } = state;
        const { chart } = trail2;
        const { panel, stars } = scene;
        const tone = phase2 === "win" ? gold : chart.tone;
        const demo = phase2 === "intro";
        chartBackground(scene, tone);
        type(chart.name, 38, panel.y + 25, 20, ink, { weight: 700, face: "serif" });
        type("星线", 282, panel.y + 26, 13, cool, { align: "right" });
        type(trail2.lit.size + " / " + chart.edges.length, 352, panel.y + 26, 15, tone, { align: "right", face: "monospace" });
        ctx.lineCap = "round";
        chart.edges.forEach(([a, b], index) => {
          if (!trail2.lit.has(index)) segment(stars[a], stars[b], demo ? "#5a809a" : "#567185", 1.6);
        });
        const cursor = stars[trail2.current];
        if (cursor && gesture2?.pointer && phase2 === "tracing") segment(cursor, gesture2.pointer, tone + "66", 2);
        for (const index of trail2.lit) {
          const [a, b] = chart.edges[index];
          segment(stars[a], stars[b], tone + "29", 10);
          segment(stars[a], stars[b], tone, 3);
        }
        const visited = new Set(trail2.path);
        stars.forEach(({ x, y }, index) => {
          const current = trail2.current === index;
          const marked = (demo || phase2 === "ready") && index === chart.start;
          const lit = visited.has(index);
          const blocked = current && phase2 === "stuck";
          if (current || marked) {
            const hue = blocked ? rose : marked ? gold : tone;
            disk(x, y, 23, hue + "15");
            disk(x, y, 16, null, hue + "96");
            disk(x, y, 11, null, hue + "43");
            spark(x, y, 9, hue);
          } else if (lit) {
            disk(x, y, 11, tone + "27");
            spark(x, y, 7, tone);
          } else {
            disk(x, y, 7, "#12283b", "#839ead");
            disk(x, y, 2.6, "#d3e9ec");
          }
          if (notice2?.star === index) disk(x, y, 13, null, rose);
        });
        const base = panel.y + panel.h - 26;
        const strip = { x: 38, y: base, w: 314, h: 4 };
        box(strip, 2, "#30485d");
        if (trail2.lit.size) box({ ...strip, w: strip.w * trail2.lit.size / chart.edges.length }, 2, tone);
      }
      function footer(scene, state) {
        const { phase: phase2, trail: trail2, notice: notice2 } = state;
        const last = state.chapter === charts2.length - 1;
        const hints = {
          intro: "从带光环的星星开始，点亮双帆座",
          ready: "点任意一颗星起笔，光环标出推荐起点",
          tracing: "沿暗线前进，亮过的线不能再走",
          stuck: "前面没有路了，撤一步换条星线",
          win: last ? "全部四张星图已点亮" : trail2.chart.name + " · 星线已全部点亮"
        };
        let hint = hints[phase2];
        if (notice2 && phase2 === "tracing") hint = notice2.outcome === "used" ? "这条星线已经亮了" : "两颗星之间没有星线";
        const tone = phase2 === "stuck" || notice2 ? rose : phase2 === "win" ? gold : ink;
        type(hint, 195, scene.controls - 31, 15, tone, { align: "center", weight: 600 });
        for (const button of buttons(scene, phase2, trail2)) {
          const { x, y, w, h, primary, disabled, title } = button;
          const pressed = state.gesture?.button === button.id;
          if (primary) {
            const brass = ctx.createLinearGradient(x, y, x + w, y + h);
            brass.addColorStop(0, pressed ? "#edc48d" : "#ffdfaa");
            brass.addColorStop(1, pressed ? "#d8ab71" : "#e7bd84");
            box(button, 12, brass, "#ffe4b3");
          } else {
            box(button, 12, pressed ? "#28445a" : "#162b40", disabled ? "#243b50" : "#567389");
          }
          type(title, x + w / 2, y + h / 2, 17, primary ? "#1d242d" : disabled ? "#738699" : ink, { align: "center", weight: 700 });
          if (primary) {
            const mid = y + h / 2;
            segment({ x: x + w - 39, y: mid }, { x: x + w - 22, y: mid }, "#675032", 1.6);
            segment({ x: x + w - 28, y: mid - 5 }, { x: x + w - 22, y: mid }, "#675032", 1.6);
            segment({ x: x + w - 22, y: mid }, { x: x + w - 28, y: mid + 5 }, "#675032", 1.6);
          }
        }
      }
      function draw(scene, state) {
        background(scene, state.trail.chart.tone);
        header(scene, state);
        constellation(scene, state);
        footer(scene, state);
      }
      return { layout: layout2, buttons, draw };
    }
    module.exports = createAtlas2;
  }
});

// game.js
var charts = require_charts();
var { Trail, firstHit } = require_trail();
var starsLevel = globalThis.__PORTFOLIO_LEVEL_CONFIG || { level: 1, layout: [] };
var baseStarCharts = charts.slice();
for (var starIndex = charts.length; starIndex < 120; starIndex += 1) {
  var starBase = baseStarCharts[starIndex % baseStarCharts.length];
  var starShift = (starsLevel.layout?.[starIndex % (starsLevel.layout?.length || 1)] || starIndex) % 70 - 35;
  var starStars = starBase.stars.map(([x, y], index) => [Math.max(0, Math.min(1000, x + starShift + (index % 3) * (starIndex % 5))), Math.max(0, Math.min(1000, y + ((starIndex * 11 + index * 7) % 61) - 30))]);
  charts.push({ ...starBase, name: `独立星图 ${String(starIndex + 1).padStart(3, "0")}`, stars: starStars, edges: starBase.edges.map(([a, b]) => [a, b]) });
}
var createAtlas = require_atlas();
var canvas = tt.createCanvas();
var context = canvas.getContext("2d");
var atlas = createAtlas(context);
var layout;
var chapter = Math.min(charts.length - 1, Math.max(0, (globalThis.__PORTFOLIO_LEVEL || starsLevel.level || 1) - 1));
var trail = new Trail(charts[chapter]);
var view = "intro";
var turn = 0;
var sequence = 0;
var gesture = null;
var notice = null;
function phase() {
  return view === "intro" ? "intro" : trail.phase;
}
function record(event, extra) {
  console.info("[15-stars] " + JSON.stringify({
    seq: ++sequence,
    event,
    turn,
    chapter: chapter + 1,
    phase: phase(),
    current: trail.current,
    lit: trail.lit.size,
    total: trail.chart.edges.length,
    ...extra
  }));
}
function paint() {
  atlas.draw(layout, { chapter, trail, phase: phase(), notice, gesture });
}
function resize() {
  const info = typeof tt.getWindowInfo === "function" ? tt.getWindowInfo() : tt.getSystemInfoSync();
  const capsule = typeof tt.getMenuButtonBoundingClientRect === "function" ? tt.getMenuButtonBoundingClientRect() : null;
  const width = info.windowWidth;
  const height = info.windowHeight;
  const ratio = Math.min(3, info.pixelRatio || 1);
  const scale = Math.min(width / 390, height / 610);
  const offset = (width - 390 * scale) / 2;
  const safe = info.safeArea || {};
  const top = Math.max(22, (Math.max(safe.top || 0, capsule?.bottom || 0) + 12) / scale);
  const bottom = Math.max(14, (height - (safe.bottom || height)) / scale + 8);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  context.setTransform(ratio * scale, 0, 0, ratio * scale, ratio * offset, 0);
  layout = { ...atlas.layout(height / scale, top, bottom, trail.chart), scale, offset };
  gesture = null;
  paint();
}
function openChart(index, event) {
  chapter = index;
  trail = new Trail(charts[chapter]);
  view = "chart";
  turn++;
  notice = null;
  resize();
  record(event);
}
function pick(star, input) {
  const previous = trail.current;
  const outcome = trail.visit(star);
  if (outcome === "ignored") return;
  notice = null;
  if (outcome === "used" || outcome === "unlinked") {
    notice = { outcome, star };
    record("reject", { input, from: previous, to: star, reason: outcome });
    return;
  }
  record(outcome, { input, from: previous, to: star });
  if (trail.phase === "stuck" || trail.phase === "win") record(trail.phase);
}
function activate(button) {
  if (button === "start") openChart(chapter, "begin");
  if (button === "retry") openChart(chapter, "restart");
  if (button === "next") {
    const last = chapter === charts.length - 1;
    openChart(last ? 0 : chapter + 1, last ? "replay" : "next");
  }
  if (button === "undo" && trail.undo()) {
    notice = null;
    record("undo");
  }
}
function touchPoint(touch) {
  const x = touch.clientX ?? touch.x ?? touch.pageX;
  const y = touch.clientY ?? touch.y ?? touch.pageY;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return { x: (x - layout.offset) / layout.scale, y: y / layout.scale };
}
function nearest(point) {
  let choice = null;
  let distance = 23 * 23;
  layout.stars.forEach((star, index) => {
    const delta = (star.x - point.x) ** 2 + (star.y - point.y) ** 2;
    if (delta < distance) {
      distance = delta;
      choice = index;
    }
  });
  return choice;
}
function buttonAt(point) {
  return atlas.buttons(layout, phase(), trail).find(({ x, y, w, h }) => point.x >= x && point.x <= x + w && point.y >= y && point.y <= y + h)?.id;
}
function startTouch(event) {
  if (gesture) return;
  const touch = (event.changedTouches || event.touches || [])[0];
  if (!touch) return;
  const point = touchPoint(touch);
  if (!point) return;
  const button = buttonAt(point);
  const id = touch.identifier;
  if (button) {
    gesture = { id, button };
  } else if (phase() === "ready" || phase() === "tracing" || phase() === "stuck") {
    const star = nearest(point);
    if (star !== null) {
      pick(star, "touch");
      if (trail.current === star) gesture = { id, previous: point, pointer: point };
    }
  }
  paint();
}
function follow(point) {
  let after = 0;
  while (trail.phase === "tracing") {
    const hit = firstHit(layout.stars, trail.available, gesture.previous, point, 20, after);
    if (!hit) break;
    pick(hit.star, "drag");
    after = hit.time;
  }
  gesture.previous = point;
  gesture.pointer = point;
}
function changedTouch(event) {
  return Array.from(event.changedTouches || event.touches || []).find((touch) => touch.identifier === gesture.id);
}
function moveTouch(event) {
  if (!gesture || gesture.button) return;
  const touch = changedTouch(event);
  const point = touch && touchPoint(touch);
  if (point) {
    follow(point);
    paint();
  }
}
function endTouch(event) {
  if (!gesture) return;
  const touch = changedTouch(event);
  if (!touch) return;
  const point = touchPoint(touch);
  const button = gesture.button;
  if (point && !button) follow(point);
  gesture = null;
  if (point && button && button === buttonAt(point)) activate(button);
  paint();
}
tt.onTouchStart(startTouch);
tt.onTouchMove(moveTouch);
tt.onTouchEnd(endTouch);
if (typeof tt.onTouchCancel === "function") {
  tt.onTouchCancel(() => {
    gesture = null;
    paint();
  });
}
if (typeof tt.onWindowResize === "function") tt.onWindowResize(resize);
resize();
record("boot");
