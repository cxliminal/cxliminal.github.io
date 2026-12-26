var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// voyage.js
var require_voyage = __commonJS({
  "voyage.js"(exports, module) {
    var MAX_HULL2 = 3;
    var LEFT_BANK = 7;
    var RIGHT_BANK = 93;
    var RAFT_RADIUS = 3;
    var PADDLE = 24;
    var SAIL_MS2 = 1120;
    var REACHES2 = [
      { name: "芦苇入口", flow: 12, gate: [62, 10], shoals: [[34, 11, 0.47, 0.73]] },
      { name: "白鹭浅湾", flow: 17, gate: [55, 9], shoals: [[78, 11, 0.5, 0.78], [33, 8, 0.36, 0.65]] },
      { name: "石脊折流", flow: -12, gate: [67, 9], shoals: [[43, 10, 0.41, 0.75]] },
      { name: "长苇回弯", flow: -20, gate: [47, 8], shoals: [[74, 9, 0.49, 0.74], [24, 8, 0.63, 0.84]] },
      { name: "落日沙洲", flow: 7, gate: [78, 9], shoals: [[44, 8, 0.36, 0.63], [25, 10, 0.62, 0.84]] },
      { name: "双沙夹道", flow: -15, gate: [39, 8], shoals: [[79, 9, 0.44, 0.73], [25, 9, 0.49, 0.79]] },
      { name: "芦花滩", flow: 19, gate: [58, 8], shoals: [[29, 9, 0.35, 0.62], [77, 9, 0.52, 0.81]] },
      { name: "归湾渡口", flow: -9, gate: [49, 9], shoals: [[66, 9, 0.47, 0.78], [24, 7, 0.61, 0.83]] }
    ];
    function clamp2(value, low, high) {
      return Math.min(high, Math.max(low, value));
    }
    function positionAt2(from, delta, t) {
      return clamp2(from + delta * t, LEFT_BANK, RIGHT_BANK);
    }
    function planReach2(reach, from, paddle) {
      const delta = reach.flow + paddle * PADDLE;
      const to = positionAt2(from, delta, 1);
      const [gate, opening] = reach.gate;
      const rawEnd = from + delta;
      let impact = null;
      if (rawEnd < LEFT_BANK || rawEnd > RIGHT_BANK) {
        impact = { kind: "bank", t: (to - from) / delta };
      }
      for (const [x, radius, near, far] of reach.shoals) {
        const min = x - radius - RAFT_RADIUS;
        const max = x + radius + RAFT_RADIUS;
        const atNear = positionAt2(from, delta, near);
        const atFar = positionAt2(from, delta, far);
        if (Math.min(atNear, atFar) > max || Math.max(atNear, atFar) < min) continue;
        let t = near;
        if (atNear < min) t = (min - from) / delta;
        if (atNear > max) t = (max - from) / delta;
        if (!impact || t < impact.t) impact = { kind: "shoal", t };
      }
      return { from, delta, to, impact, gate: Math.abs(to - gate) <= opening };
    }
    function newVoyage2(round) {
      return { round, phase: "ready", reach: 0, x: 50, hull: MAX_HULL2, flags: 0, passage: null, latest: null };
    }
    function castOff2(voyage2, paddle) {
      if (voyage2.phase !== "ready" || ![-1, 0, 1].includes(paddle)) return false;
      const plan = planReach2(REACHES2[voyage2.reach], voyage2.x, paddle);
      const sinks = !!plan.impact && voyage2.hull === 1;
      voyage2.passage = { ...plan, paddle, end: sinks ? plan.impact.t : 1 };
      voyage2.phase = "sailing";
      return true;
    }
    function arrive2(voyage2) {
      if (voyage2.phase !== "sailing") return false;
      const passage = voyage2.passage;
      if (passage.impact) voyage2.hull -= 1;
      const gate = voyage2.hull > 0 && passage.gate;
      if (gate) voyage2.flags += 1;
      voyage2.x = positionAt2(passage.from, passage.delta, passage.end);
      voyage2.latest = { gate, damage: passage.impact?.kind || null };
      voyage2.passage = null;
      if (voyage2.hull === 0) {
        voyage2.phase = "wrecked";
        return true;
      }
      voyage2.reach += 1;
      voyage2.phase = voyage2.reach === REACHES2.length ? "finished" : "ready";
      return true;
    }
    function scoreOf2(voyage2) {
      return voyage2.flags * 100 + voyage2.hull * 40;
    }
    module.exports = { MAX_HULL: MAX_HULL2, REACHES: REACHES2, SAIL_MS: SAIL_MS2, clamp: clamp2, positionAt: positionAt2, planReach: planReach2, newVoyage: newVoyage2, castOff: castOff2, arrive: arrive2, scoreOf: scoreOf2 };
  }
});

// river-art.js
var require_river_art = __commonJS({
  "river-art.js"(exports, module) {
    var { clamp: clamp2, positionAt: positionAt2 } = require_voyage();
    function rounded(ctx2, x, y, w, h, r) {
      ctx2.beginPath();
      ctx2.moveTo(x + r, y);
      ctx2.arcTo(x + w, y, x + w, y + h, r);
      ctx2.arcTo(x + w, y + h, x, y + h, r);
      ctx2.arcTo(x, y + h, x, y, r);
      ctx2.arcTo(x, y, x + w, y, r);
      ctx2.closePath();
    }
    function panel2(ctx2, x, y, w, h, r, color, outline) {
      rounded(ctx2, x, y, w, h, r);
      ctx2.fillStyle = color;
      ctx2.fill();
      if (outline) {
        ctx2.strokeStyle = outline;
        ctx2.lineWidth = 1;
        ctx2.stroke();
      }
    }
    function oval2(ctx2, x, y, rx, ry, color) {
      ctx2.beginPath();
      ctx2.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx2.fillStyle = color;
      ctx2.fill();
    }
    function segment2(ctx2, x, y, toX, toY, color, width = 1) {
      ctx2.beginPath();
      ctx2.moveTo(x, y);
      ctx2.lineTo(toX, toY);
      ctx2.lineWidth = width;
      ctx2.strokeStyle = color;
      ctx2.stroke();
    }
    function arrow2(ctx2, x, y, dx, dy, color, size = 10) {
      ctx2.save();
      ctx2.translate(x, y);
      ctx2.rotate(Math.atan2(dy, dx));
      ctx2.lineCap = "round";
      segment2(ctx2, -size / 2, 0, size / 2, 0, color, 1.7);
      ctx2.beginPath();
      ctx2.moveTo(size / 2 - 4, -3.5);
      ctx2.lineTo(size / 2, 0);
      ctx2.lineTo(size / 2 - 4, 3.5);
      ctx2.stroke();
      ctx2.restore();
    }
    function reed(ctx2, x, y, height, lean, color) {
      ctx2.strokeStyle = color;
      ctx2.lineWidth = 1.45;
      ctx2.beginPath();
      ctx2.moveTo(x, y);
      ctx2.quadraticCurveTo(x - lean * 0.15, y - height * 0.48, x + lean, y - height);
      ctx2.moveTo(x - lean * 0.05, y - height * 0.28);
      ctx2.quadraticCurveTo(x - 5, y - height * 0.61, x - 10, y - height * 0.64);
      ctx2.moveTo(x + lean * 0.19, y - height * 0.48);
      ctx2.quadraticCurveTo(x + 7, y - height * 0.72, x + 11, y - height * 0.74);
      ctx2.stroke();
      ctx2.save();
      ctx2.translate(x + lean, y - height);
      ctx2.rotate(lean * 0.045);
      oval2(ctx2, 0, -2.8, 1.7, 4.5, "#cdab65");
      ctx2.restore();
    }
    function makeScenery2(seed) {
      let value = seed + 7429;
      function random() {
        value = Math.imul(1664525, value) + 1013904223 >>> 0;
        return value / 4294967296;
      }
      return {
        reeds: Array.from({ length: 74 }, (_, i) => [
          i % 2,
          random(),
          random(),
          8 + random() * 19,
          (random() - 0.5) * 16,
          random()
        ]).sort((a, b) => a[1] - b[1]),
        ripples: Array.from({ length: 100 }, () => [random(), random(), 5 + random() * 25, random()]),
        specks: Array.from({ length: 90 }, () => [random(), random(), random()])
      };
    }
    function bird(ctx2, x, y, size) {
      ctx2.beginPath();
      ctx2.moveTo(x - size, y - 2);
      ctx2.quadraticCurveTo(x - size * 0.45, y - 6, x, y + 1);
      ctx2.quadraticCurveTo(x + size * 0.4, y - 4, x + size, y - 1);
      ctx2.strokeStyle = "#f7e8c7";
      ctx2.lineWidth = 1.45;
      ctx2.stroke();
    }
    function raft(ctx2, x, y, angle, progress, wrecked = false) {
      ctx2.save();
      ctx2.translate(x, y);
      ctx2.rotate(angle);
      if (wrecked) ctx2.globalAlpha = 0.52;
      const wake = ["rgba(214,239,214,.46)", "rgba(209,238,206,.26)", "rgba(208,237,202,.15)"];
      for (let i = 0; i < 3; i += 1) {
        const d = (progress * 7 + i * 8) % 24;
        ctx2.beginPath();
        ctx2.moveTo(-8 - d * 0.32, 15 + d);
        ctx2.quadraticCurveTo(0, 12 + d, 8 + d * 0.32, 15 + d);
        ctx2.lineWidth = 1.65;
        ctx2.strokeStyle = wake[i];
        ctx2.stroke();
      }
      oval2(ctx2, 2, 4, 16, 20, "#154a4e");
      const planks = ["#a96843", "#d6975b", "#e7ac6c", "#cc8951", "#aa6a40"];
      for (let i = 0; i < planks.length; i += 1) {
        const x0 = -13 + i * 5.2;
        const bevel = Math.abs(i - 2) * 1.6;
        panel2(ctx2, x0, -18 + bevel, 5.5, 35 - bevel, 2.2, planks[i], "#835639");
        segment2(ctx2, x0 + 2.7, -12 + bevel, x0 + 2.7, 11, "#85563770", 0.75);
      }
      for (const y0 of [-11, 10]) {
        segment2(ctx2, -12, y0, 13, y0 + 1, "#664833", 2.7);
        segment2(ctx2, -11, y0 - 1, 12, y0, "#e9be80", 1.2);
      }
      segment2(ctx2, -13, 13, 15, -7, "#efd19a", 2);
      panel2(ctx2, -19, 11, 9, 5, 1.5, "#edd89d", "#9b6846");
      oval2(ctx2, 0, 1, 7, 7.5, "#b14e37");
      oval2(ctx2, 0, -5, 6.5, 5.5, "#f6d698");
      oval2(ctx2, 0, -6, 3.8, 3.1, "#ce9b5c");
      ctx2.restore();
    }
    function gate(ctx2, x, y, width, finish) {
      const banner = finish ? "#f0c27d" : "#ef9c62";
      segment2(ctx2, x, y, x + width, y, "#ffe3a4", 2.5);
      for (let i = 0; i < 7; i += 1) {
        const offset = x + width * (i + 0.35) / 7;
        segment2(ctx2, offset, y + 3, offset + 3, y + 3, "#fce5ad", 1.6);
      }
      for (const side of [-1, 1]) {
        const px = side < 0 ? x : x + width;
        oval2(ctx2, px, y + 4, 5.8, 3, "#21474c");
        segment2(ctx2, px, y + 4, px, y - 25, "#ffe0a0", 2.3);
        ctx2.beginPath();
        ctx2.moveTo(px, y - 24);
        ctx2.lineTo(px + side * 15, y - 25);
        ctx2.lineTo(px + side * 12, y - 19);
        ctx2.lineTo(px + side * 15, y - 14);
        ctx2.lineTo(px, y - 13);
        ctx2.closePath();
        ctx2.fillStyle = banner;
        ctx2.fill();
      }
    }
    function shoal(ctx2, x, y, width, height) {
      panel2(ctx2, x - 3, y - 3, width + 6, height + 6, 14, "#c2cc854a");
      panel2(ctx2, x, y, width, height, 12, "#d9b77a", "#eee0a784");
      ctx2.save();
      rounded(ctx2, x, y, width, height, 12);
      ctx2.clip();
      for (let dy = 4; dy < height + width * 0.5; dy += 8) {
        segment2(ctx2, x - 2, y + dy, x + width + 1, y + dy - width * 0.45, "#715d4340", 1.5);
      }
      oval2(ctx2, x + width * 0.31, y + height * 0.38, 4, 2.8, "#8c7754");
      oval2(ctx2, x + width * 0.64, y + height * 0.61, 5.2, 3.8, "#a68d5c");
      ctx2.restore();
    }
    function river2(ctx2, frame2, scene, reach, options) {
      const { x, y, w, h } = frame2;
      const riverX = (n) => x + w * n / 100;
      const riverY = (t) => y + h * (0.86 - t * 0.69);
      ctx2.save();
      rounded(ctx2, x, y, w, h, 23);
      ctx2.clip();
      const water = ctx2.createLinearGradient(x, y, x + w * 0.4, y + h);
      water.addColorStop(0, "#639887");
      water.addColorStop(0.47, "#397778");
      water.addColorStop(1, "#1d4e55");
      ctx2.fillStyle = water;
      ctx2.fillRect(x, y, w, h);
      const glow = ctx2.createRadialGradient(x + w * 0.51, y + 30, 3, x + w * 0.51, y + 42, w * 0.53);
      glow.addColorStop(0, "#edcd886e");
      glow.addColorStop(1, "#edcd8800");
      ctx2.fillStyle = glow;
      ctx2.fillRect(x, y, w, h);
      for (const [a, b, len, opacity] of scene.ripples) {
        const move = options.progress * reach.flow * 0.18;
        const px = x + (a * w + move + w) % w;
        const py = y + b * h;
        ctx2.beginPath();
        ctx2.moveTo(px, py);
        ctx2.quadraticCurveTo(px + len * 0.5, py + 1.9, px + len, py - 0.7);
        ctx2.strokeStyle = opacity > 0.74 ? "#eed9a651" : "#c1d9ac29";
        ctx2.lineWidth = opacity > 0.83 ? 1.4 : 0.8;
        ctx2.stroke();
      }
      for (const side of [-1, 1]) {
        const edge = side < 0 ? x : x + w;
        for (const [depth, color] of [[0.064, "#b5ad5d"], [0.043, "#7d884c"], [0.023, "#516844"]]) {
          const inside = edge - side * w * depth;
          ctx2.beginPath();
          ctx2.moveTo(edge, y);
          ctx2.lineTo(inside, y);
          ctx2.bezierCurveTo(inside + side * 15, y + h * 0.23, inside - side * 9, y + h * 0.45, inside, y + h * 0.64);
          ctx2.bezierCurveTo(inside + side * 12, y + h * 0.78, inside - side * 9, y + h * 0.91, inside + side * 1, y + h);
          ctx2.lineTo(edge, y + h);
          ctx2.closePath();
          ctx2.fillStyle = color;
          ctx2.fill();
        }
      }
      for (const [edge, b, a, height, lean, tint] of scene.reeds) {
        const px = edge ? riverX(99.7 - a * 4.9) : riverX(0.3 + a * 4.9);
        reed(ctx2, px, y + b * h, height, lean, tint > 0.45 ? "#d0bb72" : "#5c7547");
      }
      for (const [a, b, tone] of scene.specks) {
        if (tone < 0.58) continue;
        oval2(ctx2, x + a * w, y + b * h, 0.7 + tone * 0.6, 0.6, "#f7e0a641");
      }
      if (options.cover) {
        bird(ctx2, riverX(26), y + h * 0.29, 16);
        bird(ctx2, riverX(33), y + h * 0.24, 10);
        bird(ctx2, riverX(22), y + h * 0.22, 8);
      }
      for (const [center2, radius, near, far] of reach.shoals) {
        shoal(ctx2, riverX(center2 - radius), riverY(far), w * radius / 50, riverY(near) - riverY(far));
      }
      const [center, opening] = reach.gate;
      if (options.plans.length) {
        const colors = ["#e0d9a8", "#fff5c5", "#e0d9a8"];
        options.plans.forEach((plan, i) => {
          ctx2.beginPath();
          ctx2.moveTo(riverX(plan.from), riverY(0));
          for (let n = 1; n <= 20; n += 1) {
            const t = n / 20;
            ctx2.lineTo(riverX(positionAt2(plan.from, plan.delta, t)), riverY(t));
          }
          ctx2.strokeStyle = colors[i];
          ctx2.lineWidth = options.plans.length === 1 ? 2.7 : 1.55;
          ctx2.globalAlpha = options.plans.length === 1 ? 0.92 : 0.66;
          ctx2.setLineDash([4, 6]);
          ctx2.stroke();
          ctx2.setLineDash([]);
          ctx2.globalAlpha = 1;
          oval2(ctx2, riverX(plan.to), riverY(1) + 8, 3, 3, "#fff1bd");
        });
      }
      gate(ctx2, riverX(center - opening), riverY(1), w * opening / 50, options.finish);
      if (options.x != null) {
        const px = riverX(options.x);
        const py = riverY(options.progress);
        const angle = (options.passage?.delta || 0) * 8e-3;
        const impact = options.passage?.impact;
        if (impact && options.progress >= impact.t) {
          const fade = clamp2(1 - (options.progress - impact.t) * 3, 0.2, 1);
          ctx2.globalAlpha = fade;
          oval2(ctx2, px, py, 24, 21, "#fff1bc53");
          ctx2.globalAlpha = 1;
        }
        raft(ctx2, px, py, angle, options.progress, options.wrecked);
      }
      ctx2.restore();
    }
    module.exports = { panel: panel2, oval: oval2, segment: segment2, arrow: arrow2, makeScenery: makeScenery2, river: river2 };
  }
});

// game.js
var {
  MAX_HULL,
  REACHES,
  SAIL_MS,
  clamp,
  positionAt,
  planReach,
  newVoyage,
  castOff,
  arrive,
  scoreOf
} = require_voyage();
var portfolioRiverLevel = globalThis.__PORTFOLIO_LEVEL_CONFIG || { level: 1, layout: [] };
var baseRiverReaches = REACHES.slice();
for (var riverIndex = REACHES.length; riverIndex < 120; riverIndex += 1) {
  var riverSeed = portfolioRiverLevel.layout?.[riverIndex % (portfolioRiverLevel.layout?.length || 1)] || riverIndex;
  var riverBase = baseRiverReaches[riverIndex % baseRiverReaches.length];
  REACHES.push({
    ...riverBase,
    name: `独立河段 ${String(riverIndex + 1).padStart(3, "0")}`,
    flow: Math.max(-24, Math.min(24, riverBase.flow + (riverSeed % 9) - 4)),
    gate: [Math.max(18, Math.min(82, riverBase.gate[0] + (riverSeed % 11) - 5)), Math.max(6, riverBase.gate[1] - (riverIndex % 3))],
    shoals: riverBase.shoals.map(([center, radius, near, far], index) => [Math.max(12, Math.min(88, center + ((riverSeed + index * 7) % 13) - 6)), Math.max(6, radius - (riverIndex % 3)), Math.max(0.2, near - (riverIndex % 4) / 100), Math.min(0.9, far + (riverIndex % 4) / 100)])
  });
}
var { panel, oval, segment, arrow, makeScenery, river } = require_river_art();
var canvas = tt.createCanvas();
var ctx = canvas.getContext("2d");
var W = 390;
var H = 700;
var INK = "#21463e";
var MUTED = "#526961";
var IVORY = "#f5ecd5";
var GREEN = "#184e49";
var PALE = "#f9edcf";
var TERRA = "#a34e34";
var PADDLES = ["向左划", "随水漂", "向右划"];
var board = { x: 16, y: 112, w: 358, h: 416 };
var cover = { x: 16, y: 139, w: 358, h: 377 };
var scenes = REACHES.map((_, index) => makeScenery(index * 431));
var voyage = null;
var layout;
var hits = [];
var press = null;
var sailingSince = 0;
var raf = null;
var pausedAt = null;
var passageAtEnd = null;
var journal = [];
var eventId = 0;
var frame = typeof requestAnimationFrame === "function" ? requestAnimationFrame : (callback) => setTimeout(callback, 16);
function log(event, details) {
  console.info("[RIVER14] " + JSON.stringify({ id: ++eventId, event, ...details }));
}
function resize() {
  const info = tt.getWindowInfo?.() || tt.getSystemInfoSync();
  const w = info.windowWidth || info.screenWidth;
  const h = info.windowHeight || info.screenHeight;
  const safe = info.safeArea || {};
  const menu = tt.getMenuButtonBoundingClientRect?.() || {};
  const capsuleBottom = menu.bottom > 0 && menu.bottom < h * 0.24 ? menu.bottom : 0;
  const top = Math.max(safe.top || 0, capsuleBottom) + 5;
  const bottom = Math.min(h, safe.bottom || h) - 7;
  const left = Math.max(0, safe.left || 0);
  const right = Math.min(w, safe.right || w);
  const scale = Math.min((right - left) / W, (bottom - top) / H);
  const dpr = clamp(info.pixelRatio || 1, 1, 3);
  layout = {
    w,
    h,
    dpr,
    scale,
    left: left + (right - left - W * scale) / 2,
    top: top + (bottom - top - H * scale) / 2
  };
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  press = null;
  render();
}
function text(value, x, y, size, color = INK, align = "left", weight = 400, family = "sans-serif") {
  ctx.font = weight + " " + size + "px " + family;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillText(value, x, y);
}
function button(id, x, y, w, h, title) {
  const down = press?.id === id;
  panel(ctx, x, y + 5, w, h, 16, "#b9ad8c");
  panel(ctx, x, y + (down ? 3 : 0), w, h, 16, down ? "#2f6458" : GREEN);
  text(title, x + w / 2, y + h / 2, 21, PALE, "center", 700);
  arrow(ctx, x + w - 29, y + h / 2, 1, 0, PALE, 19);
  hits.push({ id, x, y, w, h });
}
function coverScreen() {
  text("芦苇湾漂流", 194, 52, 51, INK, "center", 700, "serif");
  text("八段河道 · 穿旗门 · 保船况", 194, 103, 17, MUTED, "center", 600);
  river(ctx, cover, scenes[0], REACHES[0], { cover: true, plans: [], x: 52, progress: 0.19 });
  const lines = ["每段点一次桨向，木筏就会出发", "横向水流会推船，沿虚线看落点", "穿金色旗门得分，绕开黄沙浅滩"];
  lines.forEach((line, index) => {
    const y = 544 + index * 27;
    oval(ctx, 32, y, 3.4, 3.4, index === 2 ? "#bb7442" : "#688778");
    text(line, 46, y, 16, INK);
  });
  button("start", 16, 634, 358, 52, "出发");
}
function drawHull(x, y, hull) {
  for (let i = 0; i < MAX_HULL; i += 1) {
    panel(ctx, x + i * 13, y - 4.5, 9, 9, 2, i < hull ? "#75ab87" : "#aebc9d", i < hull ? "#285943" : "#758a70");
  }
}
function drawProgress(y, current, marks) {
  const start = 27;
  const gap = 48;
  segment(ctx, start, y, start + gap * 7, y, "#c0baa1", 1);
  for (let i = 0; i < REACHES.length; i += 1) {
    const x = start + i * gap;
    const mark = marks[i];
    if (mark?.gate) oval(ctx, x, y, 5, 5, "#ad613b");
    else if (mark) oval(ctx, x, y, 4.4, 4.4, "#648d7d");
    else oval(ctx, x, y, 3.5, 3.5, "#bdb69a");
    if (i === current) {
      oval(ctx, x, y, 8, 8, GREEN);
      oval(ctx, x, y, 3, 3, PALE);
    }
  }
}
function drawPaddle(index, shift, active, selected) {
  const x = 16 + index * 122;
  const y = 582;
  const id = index - 1;
  const down = press?.id === id;
  const bg = active ? down ? "#28645a" : GREEN : selected ? "#33635a" : "#e3dfc8";
  const fg = active || selected ? PALE : "#48665b";
  if (active) panel(ctx, x, y + 4, 114, 68, 14, "#b4a986");
  panel(ctx, x, y + (down ? 3 : 0), 114, 68, 14, bg);
  if (id) arrow(ctx, x + 22, y + 24, id, 0, fg, 14);
  else {
    arrow(ctx, x + 22, y + 23, 0, -1, fg, 13);
  }
  text(PADDLES[index], x + 34, y + 24, 17, fg, "left", 700);
  const displacement = shift === 0 ? "直行" : (shift < 0 ? "左移 " : "右移 ") + Math.abs(shift);
  text(displacement, x + 57, y + 48, 13, fg, "center");
  if (active) hits.push({ id, x, y, w: 114, h: 68 });
}
function drawFeedback() {
  if (voyage.phase === "sailing") {
    const hit = voyage.passage.impact;
    const progress = passageProgress();
    const message = hit && progress >= hit.t ? (hit.kind === "shoal" ? "擦到浅滩" : "撞上河岸") + "，船况 −1" : "木筏顺流航行中…";
    text(message, 195, 675, 16, hit && progress >= hit.t ? TERRA : MUTED, "center", 600);
    return;
  }
  if (!voyage.latest) {
    text("金线是旗门 · 黄沙纹是浅滩", 195, 675, 15, MUTED, "center");
    return;
  }
  const { gate, damage } = voyage.latest;
  const flagText = gate ? "穿门 +100" : "错过旗门";
  const damageText = damage ? (damage === "shoal" ? "擦到浅滩" : "撞上河岸") + " −1" : "船况完好";
  text(flagText + " · " + damageText, 195, 675, 16, damage ? TERRA : MUTED, "center", 600);
}
function passageProgress() {
  const end = voyage.passage.end;
  const elapsed = (pausedAt ?? Date.now()) - sailingSince;
  return end * clamp(elapsed / Math.max(510, end * SAIL_MS), 0, 1);
}
function playScreen() {
  const reach = REACHES[voyage.reach];
  text(reach.name, 16, 25, 29, INK, "left", 700, "serif");
  text("河段 " + (voyage.reach + 1) + " / " + REACHES.length, 374, 25, 14, MUTED, "right", 600);
  drawProgress(57, voyage.reach, journal);
  panel(ctx, 16, 75, 358, 27, 11, "#e8e4cc", "#d3cbb1");
  text("旗门 " + voyage.flags + " / " + REACHES.length, 30, 89, 14, INK, "left", 600);
  text("船况", 366 - 76, 89, 14, INK, "left", 600);
  drawHull(324, 89, voyage.hull);
  const sailing = voyage.phase === "sailing";
  const plans = [-1, 0, 1].map((paddle) => planReach(reach, voyage.x, paddle));
  const progress = sailing ? passageProgress() : 0;
  const passage = voyage.passage;
  const x = sailing ? positionAt(passage.from, passage.delta, progress) : voyage.x;
  river(ctx, board, scenes[voyage.reach], reach, {
    x,
    progress,
    passage,
    plans: passage ? [passage] : plans,
    finish: voyage.reach === REACHES.length - 1
  });
  const direction = Math.sign(reach.flow);
  panel(ctx, 29, 122, 126, 29, 12, "#163f3be6");
  arrow(ctx, 45, 137, direction, 0, "#f1cf89", 15);
  text("水流向" + (direction > 0 ? "右 " : "左 ") + Math.abs(reach.flow), 58, 137, 13, PALE, "left", 600);
  if (voyage.reach === REACHES.length - 1) text("终点旗门", 195, 143, 18, "#fff0c1", "center", 700);
  text(sailing ? "本段航线已选定" : "选桨向 · 净移已计入水流", 195, 552, 17, INK, "center", 700);
  plans.forEach((plan, index) => drawPaddle(index, plan.to - plan.from, !sailing, passage?.paddle === index - 1));
  drawFeedback();
}
function resultScreen() {
  const finished = voyage.phase === "finished";
  const index = finished ? REACHES.length - 1 : voyage.reach;
  text(finished ? "抵达归湾" : "木筏搁浅", 195, 48, 46, INK, "center", 700, "serif");
  const resultLine = finished ? "八段河道全部走完" : "船况用尽 · 止步第 " + (index + 1) + " 段";
  text(resultLine, 195, 92, 17, finished ? MUTED : TERRA, "center", 600);
  river(ctx, { x: 16, y: 120, w: 358, h: 247 }, scenes[index], REACHES[index], {
    x: voyage.x,
    progress: finished ? 1 : passageAtEnd.end,
    passage: passageAtEnd,
    plans: [],
    cover: finished,
    finish: finished,
    wrecked: !finished
  });
  drawProgress(391, -1, journal);
  panel(ctx, 16, 415, 358, 183, 18, "#e9e1c6", "#d3c6a7");
  text("航程总分", 195, 438, 15, MUTED, "center", 600);
  text(String(scoreOf(voyage)), 195, 487, 62, INK, "center", 700, "serif");
  segment(ctx, 41, 529, 349, 529, "#cfc5a8");
  text("旗门 " + voyage.flags + " / " + REACHES.length, 102, 551, 16, INK, "center", 700);
  text("船况 " + voyage.hull + " / " + MAX_HULL, 287, 551, 16, INK, "center", 700);
  text("每门 100 分", 102, 575, 13, MUTED, "center");
  text("每格 40 分", 287, 575, 13, MUTED, "center");
  button("restart", 16, 634, 358, 52, "再漂一局");
}
function render() {
  hits = [];
  const { dpr, scale, left, top } = layout;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = IVORY;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale * dpr, 0, 0, scale * dpr, left * dpr, top * dpr);
  if (!voyage) coverScreen();
  else if (voyage.phase === "ready" || voyage.phase === "sailing") playScreen();
  else resultScreen();
}
function tick() {
  raf = null;
  if (pausedAt !== null || voyage?.phase !== "sailing") return;
  if (passageProgress() >= voyage.passage.end && Date.now() - sailingSince >= 510) {
    passageAtEnd = voyage.passage;
    const reach = voyage.reach + 1;
    arrive(voyage);
    journal.push(voyage.latest);
    log("arrive", {
      round: voyage.round,
      reach,
      x: voyage.x,
      scored: voyage.latest.gate,
      impact: voyage.latest.damage,
      flags: voyage.flags,
      hull: voyage.hull,
      phase: voyage.phase
    });
    if (voyage.phase !== "ready") {
      log("result", {
        round: voyage.round,
        phase: voyage.phase,
        completed: voyage.reach,
        flags: voyage.flags,
        hull: voyage.hull,
        score: scoreOf(voyage)
      });
    }
  }
  render();
  if (voyage.phase === "sailing") raf = frame(tick);
}
function activate(id) {
  if (id === "start" || id === "restart") {
    voyage = newVoyage((voyage?.round ?? 0) + 1);
    voyage.reach = Math.min(REACHES.length - 1, Math.max(0, (globalThis.__PORTFOLIO_LEVEL || portfolioRiverLevel.level || 1) - 1));
    voyage.x = 50 + ((portfolioRiverLevel.layout?.[0] || 0) % 7) - 3;
    journal = [];
    passageAtEnd = null;
    log(id, { round: voyage.round, phase: voyage.phase, reach: 1, x: voyage.x, flags: voyage.flags, hull: voyage.hull });
  } else if (voyage && castOff(voyage, id)) {
    sailingSince = Date.now();
    log("paddle", {
      round: voyage.round,
      reach: voyage.reach + 1,
      paddle: id,
      flow: REACHES[voyage.reach].flow,
      delta: voyage.passage.delta,
      from: voyage.x,
      target: voyage.passage.to
    });
    if (raf === null) raf = frame(tick);
  }
  render();
}
function target(event) {
  const touch = event.changedTouches?.[0] || event.touches?.[0];
  if (!touch) return null;
  const x = ((touch.clientX ?? touch.x) - layout.left) / layout.scale;
  const y = ((touch.clientY ?? touch.y) - layout.top) / layout.scale;
  const hit = hits.find((area) => x >= area.x && x <= area.x + area.w && y >= area.y && y <= area.y + area.h);
  return hit ? { id: hit.id, finger: touch.identifier } : null;
}
tt.onTouchStart((event) => {
  if (press) return;
  press = target(event);
  if (press) render();
});
tt.onTouchEnd((event) => {
  const previous = press;
  const next = target(event);
  if (!previous) return;
  if (next && previous.finger !== void 0 && next.finger !== previous.finger) return;
  press = null;
  if (next && next.id === previous.id) activate(next.id);
  else render();
});
tt.onTouchCancel(() => {
  press = null;
  render();
});
tt.onHide?.(() => {
  pausedAt = Date.now();
  press = null;
});
tt.onShow?.(() => {
  if (pausedAt !== null && voyage?.phase === "sailing") {
    sailingSince += Date.now() - pausedAt;
    if (raf === null) raf = frame(tick);
  }
  pausedAt = null;
  resize();
});
tt.onWindowResize?.(resize);
resize();
log("intro", {
  phase: "intro",
  width: layout.w,
  height: layout.h,
  scale: layout.scale,
  top: layout.top,
  left: layout.left
});
