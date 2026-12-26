var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// levels.js
var require_levels = __commonJS({
  "levels.js"(exports, module) {
    var forms = [
      ["莲瓣盏", [42, 51, 63, 79, 86, 85, 74], 111],
      ["束腰杯", [47, 50, 45, 42, 49, 57, 61], 137],
      ["平肩瓶", [51, 60, 64, 65, 63, 35, 34], 154],
      ["石榴罐", [41, 61, 79, 83, 70, 46, 55], 142],
      ["敞口钵", [52, 61, 71, 83, 92, 99, 103], 108],
      ["细颈壶", [40, 59, 73, 67, 45, 29, 32], 169],
      ["折腹碗", [42, 52, 78, 91, 93, 95, 97], 119],
      ["橄榄瓶", [34, 47, 58, 67, 60, 43, 35], 163],
      ["花觚", [59, 54, 43, 39, 45, 61, 79], 158],
      ["梅瓶", [43, 47, 54, 67, 77, 53, 32], 158],
      ["鼓腹瓮", [54, 66, 85, 93, 90, 75, 64], 133],
      ["玉壶春", [42, 58, 68, 55, 36, 33, 45], 167],
      ["弦纹尊", [43, 49, 64, 76, 65, 54, 66], 149],
      ["斗笠盏", [36, 45, 57, 69, 83, 96, 105], 114],
      ["双曲瓶", [44, 58, 67, 56, 52, 64, 51], 157]
    ];
    var chapters = [
      ["识泥", 4, 0, 62, 6, "free", "在标点高度左右拖动，泥边贴近虚线即可。"],
      ["修足", 5, 0, 49, 5, "free", "定型圈固定不动，修整其余泥段。"],
      ["润泥", 5, 0.23, 46, 5, "free", "湿泥会带动相邻两段，可回头轻修。"],
      ["薄壁", 6, 0, 17, 4, "free", "薄壁单次行程短，抬手后可再推一次。"],
      ["接底", 6, 0.12, 38, 4, "up", "从足向口逐段修，合线的泥段自动定型。"],
      ["收颈", 6, 0.18, 32, 4, "down", "从口向足逐段收，先做亮点所在的泥段。"],
      ["制坯", 7, 0.3, 23, 4, "free", "软泥牵连相邻两段，定型圈隔开形变。"],
      ["起腹", 7, 0.24, 26, 3, "center", "从腰部向上下交替修，跟随亮点换段。"],
      ["合口", 7, 0.19, 19, 3, "ends", "足与口交替向内修，长距离要分次推压。"],
      ["窑藏", 7, 0.32, 17, 3, "mixed", "遵循本件定型顺序，留意湿泥联动与短行程。"]
    ];
    var clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    function seeded(id) {
      let state2 = 392974 + id * 1297 >>> 0;
      return (n) => {
        state2 = Math.imul(state2, 1664525) + 1013904223 >>> 0;
        return Math.floor(state2 / 4294967296 * n);
      };
    }
    function makeLevel(id) {
      const ch = Math.floor((id - 1) / 15), local = (id - 1) % 15;
      const [chapter, count, spread, travel, tolerance, mode, lesson] = chapters[ch];
      const [name, template, baseHeight] = forms[(local * 7 + ch * 4) % forms.length];
      const rand = seeded(id);
      const height = baseHeight + rand(13) - 6 + Math.min(9, ch);
      const indices = Array.from({ length: count }, (_, i) => i);
      const target = indices.map((i) => {
        const pos = 6 * i / (count - 1), j = Math.floor(pos);
        return Math.round(template[j] + (template[Math.min(6, j + 1)] - template[j]) * (pos - j)) + rand(9) - 4;
      });
      const fixed = indices.map(() => false);
      if ([1, 3, 6, 9].includes(ch)) fixed[(local + ch + 1) % count] = true;
      const gains = indices.map(() => (75 + rand(34) - Math.min(ch, 6)) / 100);
      const orderMode = mode === "mixed" ? ["up", "down", "center", "ends"][local % 4] : mode;
      const order = indices.filter((i) => !fixed[i]);
      if (orderMode === "down") order.reverse();
      if (orderMode === "center") order.sort((a, b) => Math.abs(a - (count - 1) / 2) - Math.abs(b - (count - 1) / 2) || a - b);
      if (orderMode === "ends") order.sort((a, b) => Math.min(a, count - 1 - a) - Math.min(b, count - 1 - b) || a - b);
      const initial = target.slice();
      const active = order.slice();
      for (let k = active.length - 1; k > 0; k--) {
        const j = rand(k + 1);
        [active[k], active[j]] = [active[j], active[k]];
      }
      const roughCount = ch === 0 ? local < 5 ? 2 : 3 : Math.min(active.length, 3 + Math.floor(ch / 2) + local % 2);
      active.slice(0, roughCount).forEach((i, j) => {
        const delta = 17 + rand(13 + Math.min(8, ch));
        const sign = (j + local) % 2 ? 1 : -1;
        initial[i] = clamp(target[i] + sign * delta, 23, 116);
        if (Math.abs(initial[i] - target[i]) < 10) initial[i] = clamp(target[i] - sign * delta, 23, 116);
      });
      // Reverse one shaping direction in each of two early forms. Keep the
      // same travel, tolerance and target so an unfinished pot still fits.
      if (id === 14 || id === 24) {
        const band = id === 14 ? 2 : 1;
        initial[band] = 2 * target[band] - initial[band];
      }
      if (id === 1) {
        target.splice(0, 4, 42, 66, 85, 74);
        initial.splice(0, 4, 42, 44, 85, 99);
        gains.fill(1);
      }
      const names = count === 4 ? ["圈足", "器腰", "鼓腹", "口沿"] : count === 5 ? ["圈足", "下腹", "器腰", "上肩", "口沿"] : count === 6 ? ["圈足", "下腹", "器腰", "鼓腹", "上肩", "口沿"] : ["圈足", "足墙", "下腹", "器腰", "鼓腹", "束颈", "口沿"];
      return {
        id,
        ch,
        chapter,
        local,
        name,
        lesson,
        height,
        target,
        initial,
        fixed,
        gains,
        names,
        spread,
        cap: travel - (ch ? local % 4 : 0),
        tolerance,
        orderMode,
        order
      };
    }
    var levels2 = Array.from({ length: 150 }, (_, i) => makeLevel(i + 1));
    module.exports = { levels: levels2, chapters, clamp };
  }
});

// wheel.js
var require_wheel = __commonJS({
  "wheel.js"(exports, module) {
    var { clamp } = require_levels();
    var LOWER2 = 21;
    var UPPER2 = 119;
    var rounded = (x) => Math.round(x * 100) / 100;
    var friction = (a, b) => Math.abs(a - b);
    function measure2(level, radii) {
      const diff = radii.map((r, i) => friction(r, level.target[i]));
      const mean = diff.reduce((sum, d) => sum + d, 0) / diff.length;
      const waist = Math.floor((radii.length - 1) / 2);
      function leverage(curve) {
        let volume = 0, moment = 0;
        for (let i = 1; i < curve.length; i++) {
          const area = (curve[i] ** 2 + curve[i] * curve[i - 1] + curve[i - 1] ** 2) / 3;
          const y = (i - 0.5) / (curve.length - 1) * level.height;
          moment += area * y;
          volume += area;
        }
        return moment / volume / curve[0];
      }
      const score = (error) => Math.round(clamp(100 - 1.45 * error, 0, 100));
      const stability = Math.round(clamp(100 - Math.max(0, leverage(radii) - leverage(level.target)) * 34, 0, 100));
      const pass = Math.max(...diff) <= level.tolerance && stability >= 82;
      return { profile: score(mean), rim: score(diff[diff.length - 1]), waist: score(diff[waist]), stability, pass };
    }
    function nextBand2(level, curve) {
      const open = level.order.filter((i) => Math.abs(curve[i] - level.target[i]) > level.tolerance);
      if (level.orderMode === "free") open.sort((a, b) => Math.abs(curve[b] - level.target[b]) - Math.abs(curve[a] - level.target[a]));
      if (open.length) return open[0];
      if (measure2(level, curve).stability < 82) {
        return level.order.reduce((best, i) => Math.abs(curve[i] - level.target[i]) > Math.abs(curve[best] - level.target[best]) ? i : best, level.order[0]);
      }
      return -1;
    }
    function canShape2(level, curve, i) {
      return !level.fixed[i] && (level.orderMode === "free" || i === nextBand2(level, curve));
    }
    function deform2(level, base, i, dx) {
      if (!canShape2(level, base, i)) return base.slice();
      const delta = clamp(dx * level.gains[i], -level.cap, level.cap);
      const result = base.slice();
      result[i] = rounded(clamp(base[i] + delta, LOWER2, UPPER2));
      const displacement = result[i] - base[i];
      for (const j of [i - 1, i + 1]) {
        if (j < 0 || j >= base.length || level.fixed[j]) continue;
        if (level.orderMode !== "free" && level.order.indexOf(j) < level.order.indexOf(i)) continue;
        result[j] = rounded(clamp(base[j] + displacement * level.spread, LOWER2, UPPER2));
      }
      return result;
    }
    function newWare2(level) {
      return { radii: level.initial.slice(), strokes: 0 };
    }
    module.exports = { measure: measure2, nextBand: nextBand2, canShape: canShape2, deform: deform2, newWare: newWare2, LOWER: LOWER2, UPPER: UPPER2 };
  }
});

// view.js
var require_view = __commonJS({
  "view.js"(exports, module) {
    var { levels: levels2, chapters } = require_levels();
    var { measure: measure2, nextBand: nextBand2 } = require_wheel();
    var W2 = 360;
    var H2 = 640;
    var CX2 = 180;
    var BASE = 405;
    var colors2 = { paper: "#f5eddf", ink: "#302e29", muted: "#6f6256", line: "#d5c6b1", brick: "#98452f", dark: "#403b33", pale: "#fff7e9", jade: "#b6e6cd" };
    var orderName = { free: "自由修形", up: "从足到口", down: "从口到足", center: "从腰向外", ends: "两端合拢" };
    var numerals = "一二三四五六七八九十";
    var pad = (n) => String(n).padStart(3, "0");
    var bandY2 = (level, i) => BASE - i * level.height / (level.target.length - 1);
    function makeView2(ctx2) {
      const c = colors2;
      function rect(x, y, w, h, r, fill, stroke) {
        ctx2.beginPath();
        ctx2.moveTo(x + r, y);
        ctx2.lineTo(x + w - r, y);
        ctx2.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx2.lineTo(x + w, y + h - r);
        ctx2.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx2.lineTo(x + r, y + h);
        ctx2.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx2.lineTo(x, y + r);
        ctx2.quadraticCurveTo(x, y, x + r, y);
        ctx2.closePath();
        if (fill) {
          ctx2.fillStyle = fill;
          ctx2.fill();
        }
        if (stroke) {
          ctx2.lineWidth = 1;
          ctx2.strokeStyle = stroke;
          ctx2.stroke();
        }
      }
      function text(s2, x, y, size, color, align = "left", weight = 400, serif = false) {
        ctx2.fillStyle = color;
        ctx2.font = weight + " " + size + "px " + (serif ? '"Songti SC","STSong",serif' : '"PingFang SC",sans-serif');
        ctx2.textAlign = align;
        ctx2.textBaseline = "middle";
        ctx2.fillText(String(s2), x, y);
      }
      function line(x, y, xx, yy, color, w = 1) {
        ctx2.beginPath();
        ctx2.moveTo(x, y);
        ctx2.lineTo(xx, yy);
        ctx2.lineWidth = w;
        ctx2.strokeStyle = color;
        ctx2.stroke();
      }
      function oval(x, y, rx, ry, fill, stroke, width = 1) {
        ctx2.save();
        ctx2.translate(x, y);
        ctx2.scale(rx, ry);
        ctx2.beginPath();
        ctx2.arc(0, 0, 1, 0, Math.PI * 2);
        ctx2.restore();
        if (fill) {
          ctx2.fillStyle = fill;
          ctx2.fill();
        }
        if (stroke) {
          ctx2.strokeStyle = stroke;
          ctx2.lineWidth = width;
          ctx2.stroke();
        }
      }
      function grad(x, y, X, Y, stops) {
        const g = ctx2.createLinearGradient(x, y, X, Y);
        stops.forEach(([n, color]) => g.addColorStop(n, color));
        return g;
      }
      function logo(x, y) {
        rect(x, y, 32, 32, 6, c.brick);
        for (let k = 0; k < 3; k++) {
          ctx2.beginPath();
          ctx2.moveTo(x + 6 + k * 2, y + 10 + k * 5);
          ctx2.quadraticCurveTo(x + 16, y + 16 + k * 4, x + 26 - k * 2, y + 10 + k * 5);
          ctx2.strokeStyle = "#ffe8be";
          ctx2.lineWidth = 1.5;
          ctx2.stroke();
        }
      }
      function button(x, y, w, h, label, primary = false) {
        rect(x, y, w, h, 11, primary ? c.brick : "#eee3d2", primary ? null : c.line);
        text(label, x + w / 2, y + h / 2, 16, primary ? "#fff6e7" : c.ink, "center", 650);
      }
      function curve(curve2, x, y, h, side, reverse, move2) {
        const points = curve2.map((r, i) => [x + side * r, y - i * h / (curve2.length - 1)]);
        if (reverse) points.reverse();
        const [sx, sy] = points[0];
        if (move2) ctx2.moveTo(sx, sy);
        else ctx2.lineTo(sx, sy);
        for (let j = 0; j < points.length - 1; j++) {
          const a = points[j], b = points[j + 1], p = points[Math.max(0, j - 1)], q = points[Math.min(points.length - 1, j + 2)];
          ctx2.bezierCurveTo(a[0] + (b[0] - p[0]) / 6, a[1] + (b[1] - a[1]) / 3, b[0] - (q[0] - a[0]) / 6, b[1] - (b[1] - a[1]) / 3, b[0], b[1]);
        }
      }
      function vessel(x, y, h, radii, fired, t) {
        const radius = Math.max(...radii), lip = radii[radii.length - 1], top = y - h;
        const body = grad(x - radius, 0, x + radius, 0, fired ? [[0, "#55716a"], [0.17, "#84a797"], [0.34, "#c9d9b8"], [0.53, "#9bb9a3"], [0.8, "#64887a"], [1, "#47665c"]] : [[0, "#965e49"], [0.14, "#bf8567"], [0.32, "#e3ad88"], [0.46, "#db9c77"], [0.7, "#bd7b5d"], [1, "#89513f"]]);
        ctx2.save();
        ctx2.beginPath();
        curve(radii, x, y, h, -1, false, true);
        curve(radii, x, y, h, 1, true, false);
        ctx2.bezierCurveTo(x + radii[0] * 0.6, y + 8, x - radii[0] * 0.6, y + 8, x - radii[0], y);
        ctx2.closePath();
        ctx2.fillStyle = body;
        ctx2.fill();
        ctx2.clip();
        for (let j = 0; j < h + 14; j += 4) {
          const yy = top + j;
          ctx2.beginPath();
          ctx2.moveTo(x - radius - 3, yy);
          ctx2.quadraticCurveTo(x + 6, yy + 8 + Math.sin(j * 0.6 + t) * 1.3, x + radius + 3, yy - 1);
          ctx2.strokeStyle = j % 12 === 0 ? "rgba(68,43,32,.15)" : "rgba(255,232,195,.22)";
          ctx2.lineWidth = j % 12 === 0 ? 1 : 0.65;
          ctx2.stroke();
        }
        for (let j = 0; j < 78; j++) {
          const f = (j * 47.312 + t * 2.5) % 187 / 187, z = j * 71 % 99 / 99;
          ctx2.fillStyle = j % 3 === 0 ? "rgba(255,238,200,.28)" : "rgba(68,46,39,.16)";
          ctx2.fillRect(x - radius + 2 * radius * f, top + h * z, 1 + j % 3, 0.8);
        }
        if (fired) {
          for (const yy of [top + h * 0.22, top + h * 0.25, y - 10]) {
            ctx2.beginPath();
            ctx2.moveTo(x - radius, yy);
            ctx2.quadraticCurveTo(x, yy + 10, x + radius, yy);
            ctx2.strokeStyle = "#d1c294";
            ctx2.lineWidth = 2;
            ctx2.stroke();
          }
        }
        ctx2.restore();
        oval(x, top, lip, Math.max(4, lip * 0.105), fired ? "#a3b39a" : "#dea988");
        oval(x, top - 0.5, Math.max(3, lip - 5), Math.max(2, lip * 0.081), grad(
          0,
          top - lip * 0.08,
          0,
          top + lip * 0.08,
          [[0, fired ? "#344a40" : "#663f35"], [1, fired ? "#789383" : "#aa7258"]]
        ));
      }
      function stage2(x, y, w, h, t) {
        rect(x, y, w, h, 16, grad(x, y, x + w, y + h, [[0, "#3d443c"], [0.45, "#343a34"], [1, "#252b29"]]));
        for (let k = 0; k < 9; k++) line(x + 18 + k * 37, y + 45, x + 18 + k * 37, y + h - 30, "rgba(233,220,188,.046)");
        for (let k = 0; k < 8; k++) line(x + 15, y + 47 + k * 28, x + w - 15, y + 47 + k * 28, "rgba(233,220,188,.046)");
        for (const s2 of [-1, 1]) {
          const xx = s2 === -1 ? x + 12 : x + w - 12;
          for (let i = 0; i < 7; i++) line(xx, y + 62 + i * 19, xx - s2 * (i % 3 === 0 ? 6 : 3), y + 62 + i * 19, "#798071", 0.7);
        }
      }
      function wheel(x, y, rx, t) {
        oval(x, y + 15, rx + 8, 15, "rgba(9,14,13,.30)");
        oval(x, y + 7, rx, 16, "#51433a");
        oval(x, y + 4, rx, 16, "#7b6a54");
        oval(x, y, rx, 16, grad(0, y - 16, 0, y + 16, [[0, "#9b8b73"], [0.46, "#b7a58b"], [1, "#8e7e64"]]));
        for (const k of [0.42, 0.63, 0.79, 0.94]) oval(x, y, rx * k, 15 * k, null, "rgba(81,70,54,.45)", 0.85);
        const ang = t * 0.85;
        oval(x + Math.cos(ang) * (rx - 7), y + Math.sin(ang) * 13, 3, 1.1, "#e7ceab");
      }
      function ghost(level) {
        ctx2.save();
        ctx2.setLineDash([4, 4]);
        ctx2.lineWidth = 1.7;
        ctx2.strokeStyle = c.jade;
        for (const s2 of [-1, 1]) {
          ctx2.beginPath();
          curve(level.target, CX2, BASE, level.height, s2, false, true);
          ctx2.stroke();
        }
        ctx2.restore();
      }
      function header(right) {
        logo(13, 5);
        text("指尖陶轮", 54, 16, 18, c.ink, "left", 650, true);
        text("手 作 陶 坊", 55, 34, 9, c.muted);
        rect(268, 5, 79, 34, 17, null, c.line);
        text(right, 307, 22, 13, c.ink, "center", 600);
      }
      function meter(metrics, y) {
        const cells = [["轮廓", "profile"], ["口径", "rim"], ["腰身", "waist"], ["稳定", "stability"]];
        cells.forEach(([title, key2], i) => {
          const x = 17 + i * 85;
          text(title, x, y, 12, c.muted);
          text(metrics[key2], x, y + 22, 20, c.ink, "left", 600);
          line(x, y + 39, x + 66, y + 39, "#d7c7b1", 3);
          line(x, y + 39, x + 66 * metrics[key2] / 100, y + 39, metrics[key2] >= 92 ? "#638875" : "#b97851", 3);
        });
      }
      function home(s2, t) {
        logo(15, 6);
        text("山房陶作", 56, 22, 14, c.ink, "left", 600, true);
        text("器谱  " + Object.keys(s2.best).length + " / 150", 344, 22, 12, c.muted, "right");
        text("指尖陶轮", 15, 90, 48, c.ink, "left", 700, true);
        text("在转动的泥土上，亲手拉出一件器物。", 17, 136, 15, c.muted);
        stage2(12, 169, 336, 311, t);
        text("器 样", 30, 195, 11, "#d3d5ba");
        text("梅  瓶", 328, 195, 13, "#e7dfc7", "right", 550, true);
        wheel(CX2, 419, 119, t);
        vessel(CX2, 412, 173, [44, 49, 59, 76, 70, 44, 34], true, t);
        text("十章器谱  ·  一百五十件", CX2, 456, 12, "#dbd9c3", "center");
        text(s2.started ? "上次停在  " + pad(s2.level.id) + "  " + s2.level.name : "第一件  ·  莲瓣盏", 18, 514, 15, c.ink, "left", 600, true);
        button(12, 545, 336, 50, s2.started ? "继续拉坯" : "开始拉坯", true);
        text("打开器谱选关", 180, 621, 15, c.brick, "center", 650);
      }
      function play(s2, t) {
        const l = s2.level, r = s2.ware.radii, next = nextBand2(l, r), metrics = measure2(l, r);
        const selected = s2.drag ? s2.drag.band : next;
        header("器谱选关");
        text("第" + numerals[l.ch] + "章    " + l.chapter, 15, 68, 13, c.brick, "left", 650);
        text(pad(l.id) + " / 150", 345, 68, 14, c.muted, "right");
        text(l.name, 14, 102, 31, c.ink, "left", 700, true);
        text(l.lesson, 15, 132, 13, c.muted);
        stage2(12, 153, 336, 303, t);
        text("转轮中", 29, 176, 12, "#f3dfc4", "left", 650);
        line(218, 176, 233, 176, "#cb9273", 3);
        text("泥边", 239, 176, 10, "#f4e6cf");
        ctx2.save();
        ctx2.setLineDash([3, 2]);
        line(274, 176, 289, 176, c.jade, 1.5);
        ctx2.restore();
        text("目标", 295, 176, 10, c.jade);
        wheel(CX2, BASE + 6, 125, t);
        vessel(CX2, BASE, l.height, r, false, t);
        ghost(l);
        r.forEach((v, i) => {
          const yy = bandY2(l, i), xx = CX2 + v, targetX = CX2 + l.target[i], on = i === selected;
          if (on) {
            line(Math.min(xx, targetX), yy, Math.max(xx, targetX), yy, "#ffdd90", 2.2);
            oval(targetX, yy, 5, 5, null, "#fbe4a1", 1.5);
            oval(xx, yy, 8, 8, "rgba(251,222,147,.18)", "#f5db9d", 1);
          }
          oval(xx, yy, on ? 3.5 : 2.5, on ? 3.5 : 2.5, l.fixed[i] ? "#6e6758" : on ? "#ffedc0" : "#f4ceb1");
          if (l.fixed[i]) line(xx - 4, yy - 2, xx + 4, yy - 2, "#403e32", 2);
        });
        text(orderName[l.orderMode] + "   ·   " + s2.ware.strokes + " 次推压", CX2, 440, 11, "#dfd7be", "center");
        meter(metrics, 479);
        const hint = next < 0 ? "器形已对齐，可以入窑了" : l.names[next] + "  ·  " + (r[next] > l.target[next] ? "向左推窄" : "向右拉宽");
        text(s2.notice || hint, 16, 547, 16, c.ink, "left", 650);
        text("按住右侧泥边圆点，水平拖向同高度的虚线。", 16, 570, 13, c.muted);
        button(12, 591, 109, 45, "重新拉坯");
        button(130, 591, 218, 45, "入窑烧制", true);
      }
      function result(s2, t) {
        const l = s2.level, m = measure2(l, s2.ware.radii), ok = m.pass, final = ok && l.id === 150;
        header("器谱选关");
        text("第 " + pad(l.id) + " 件   /   " + l.name, 15, 73, 13, c.brick, "left", 650);
        text(final ? "终章落款" : ok ? "成器入藏" : "修形再试", 14, 111, 35, c.ink, "left", 700, true);
        text(final ? "第一百五十件已烧成，作品收录入谱。" : ok ? "泥坯经窑火定型，已记入你的器谱。" : "此件尚未合样，可以回轮台继续修整。", 16, 148, 14, c.muted);
        stage2(12, 172, 336, 260, t);
        text(ok ? "窑 藏" : "试 烧", 29, 195, 12, "#e4d6b8");
        text(l.name, 328, 195, 13, "#e6d8bd", "right", 550, true);
        const h = Math.min(153, l.height);
        wheel(CX2, 387, 110, t);
        vessel(CX2, 381, h, s2.ware.radii, ok, t);
        meter(m, 461);
        text(ok ? "本次推压 " + s2.ware.strokes + " 次   ·   已烧成 " + Object.keys(s2.best).length + " / 150 件" : "先修" + l.names[nextBand2(l, s2.ware.radii)] + "，使轮廓与目标虚线贴合。", 16, 545, 15, c.ink);
        button(12, 591, 111, 45, "再做本件");
        button(132, 591, 216, 45, final ? "回到器谱" : ok ? "下一件" : "继续修形", true);
      }
      function atlas2(s2) {
        header("返回轮台");
        text("器谱", 14, 88, 34, c.ink, "left", 700, true);
        text("已烧成 " + Object.keys(s2.best).length + " / 150 件", 345, 92, 14, c.muted, "right");
        for (let i = 0; i < 10; i++) {
          const x = 12 + i % 5 * 68, y = 125 + Math.floor(i / 5) * 42;
          rect(x, y, 63, 35, 8, i === s2.page ? c.dark : "#eee3d3");
          text(chapters[i][0], x + 31.5, y + 17.5, 14, i === s2.page ? c.pale : c.ink, "center", 550);
        }
        text("第" + numerals[s2.page] + "章   " + chapters[s2.page][0], 15, 236, 20, c.ink, "left", 650, true);
        text("任选一件开始", 344, 237, 12, c.muted, "right");
        for (let j = 0; j < 15; j++) {
          const l = levels2[s2.page * 15 + j], x = 12 + j % 3 * 114, y = 261 + Math.floor(j / 3) * 65, done = Boolean(s2.best[l.id]);
          rect(x, y, 108, 57, 8, done ? "#e3e8d9" : "#f9f3e9", l.id === s2.level.id ? c.brick : c.line);
          text(pad(l.id), x + 10, y + 14, 11, c.brick, "left", 650);
          if (done) text("已藏", x + 98, y + 14, 10, "#547360", "right");
          text(l.name, x + 10, y + 37, 16, c.ink, "left", 600, true);
        }
        text("已烧成的器物可以随时重做。", 15, 614, 13, c.muted);
      }
      return (s2, t) => {
        ctx2.fillStyle = c.paper;
        ctx2.fillRect(0, 0, W2, H2);
        if (s2.screen === "home") home(s2, t);
        else if (s2.screen === "play") play(s2, t);
        else if (s2.screen === "atlas") atlas2(s2);
        else result(s2, t);
      };
    }
    module.exports = { makeView: makeView2, W: W2, H: H2, CX: CX2, BASE, bandY: bandY2, colors: colors2 };
  }
});

// game.js
var { levels } = require_levels();
var { measure, nextBand, canShape, deform, newWare, LOWER, UPPER } = require_wheel();
var { makeView, W, H, CX, bandY, colors } = require_view();
var api = tt;
var canvas = api.createCanvas();
var ctx = canvas.getContext("2d");
var paint = makeView(ctx);
var key = "zhijian-taolun-v1";
var s = {
  screen: "home",
  returnTo: "home",
  page: 0,
  level: levels[0],
  ware: newWare(levels[0]),
  started: false,
  result: false,
  best: {},
  notice: "",
  drag: null
};
var stage;
var press = null;
var dirty = true;
var seq = 0;
var visible = true;
var timer = null;
function load() {
  try {
    const value = JSON.parse(api.getStorageSync(key) || "null");
    if (!value || value.version !== 1) return;
    const level = levels.find((l) => l.id === value.id);
    if (value.best && typeof value.best === "object") {
      levels.forEach((l) => {
        const n = value.best[l.id];
        if (Number.isInteger(n) && n > 0 && n <= 100) s.best[l.id] = n;
      });
    }
    if (!level) return;
    const ware = value.ware;
    s.level = level;
    s.started = true;
    if (ware && Array.isArray(ware.radii) && ware.radii.length === level.target.length && ware.radii.every((v, i) => Number.isFinite(v) && v >= LOWER && v <= UPPER && (!level.fixed[i] || v === level.target[i])) && Number.isSafeInteger(ware.strokes) && ware.strokes >= 0) {
      s.ware = { radii: ware.radii.slice(), strokes: ware.strokes };
      s.result = value.result === true;
    } else {
      s.ware = newWare(level);
    }
  } catch (e) {
  }
}
function save() {
  if (!s.started) return;
  try {
    api.setStorageSync(key, JSON.stringify({ version: 1, id: s.level.id, best: s.best, ware: s.ware, result: s.result }));
  } catch (e) {
    s.notice = "本机暂时无法保存进度";
  }
}
function viewport() {
  const info = api.getWindowInfo ? api.getWindowInfo() : api.getSystemInfoSync();
  const w = info.windowWidth || info.screenWidth, h = info.windowHeight || info.screenHeight;
  const safe = info.safeArea || {}, capsule = api.getMenuButtonBoundingClientRect ? api.getMenuButtonBoundingClientRect() : null;
  const top = Math.max(5, safe.top || 0, capsule && capsule.bottom || 0) + 5, bottom = Math.min(h - 5, safe.bottom || h) - 4;
  const left = Math.max(0, safe.left || 0), right = Math.min(w, safe.right || w);
  const scale = Math.min((right - left) / W, (bottom - top) / H), ratio = Math.max(1, Math.min(3, info.pixelRatio || 1));
  stage = { w, h, ratio, scale, x: left + (right - left - W * scale) / 2, y: top + (bottom - top - H * scale) * 0.48 };
  canvas.width = Math.round(w * ratio);
  canvas.height = Math.round(h * ratio);
  dirty = true;
}
function draw() {
  const a = stage;
  ctx.setTransform(a.ratio, 0, 0, a.ratio, 0, 0);
  ctx.fillStyle = colors.paper;
  ctx.fillRect(0, 0, a.w, a.h);
  ctx.setTransform(a.scale * a.ratio, 0, 0, a.scale * a.ratio, a.x * a.ratio, a.y * a.ratio);
  paint(s, Date.now() % 36e5 / 1e3);
  dirty = false;
}
function tick() {
  timer = null;
  if (!visible) return;
  if (dirty || s.screen !== "atlas") draw();
  timer = setTimeout(tick, s.screen === "atlas" ? 300 : 100);
}
function state() {
  return {
    seq,
    screen: s.screen,
    level: s.level.id,
    chapter: s.page + 1,
    name: s.level.name,
    strokes: s.ware.strokes,
    radii: s.ware.radii.slice(),
    target: s.level.target.slice(),
    next: nextBand(s.level, s.ware.radii),
    metrics: measure(s.level, s.ware.radii),
    collected: Object.keys(s.best).length,
    notice: s.notice,
    viewport: { width: stage.w, height: stage.h, x: stage.x, y: stage.y, scale: stage.scale }
  };
}
function log(event) {
  seq++;
  console.info("[29-pottery] " + JSON.stringify(Object.assign({ event }, state())));
  dirty = true;
}
function select(id) {
  tt.startStage(id);
  s.level = levels[id - 1];
  s.ware = newWare(s.level);
  s.page = s.level.ch;
  s.started = true;
  s.result = false;
  s.screen = "play";
  s.notice = "";
  save();
}
function fire() {
  const m = measure(s.level, s.ware.radii);
  if (m.pass) s.best[s.level.id] = Math.max(s.best[s.level.id] || 0, Math.round((m.profile + m.rim + m.waist + m.stability) / 4));
  s.result = true;
  tt.finishStage(m.pass, s.level.id);
  s.screen = "result";
  save();
  log(m.pass ? "fired" : "refine");
}
function atlas() {
  s.returnTo = s.screen;
  s.screen = "atlas";
  s.page = s.level.ch;
  log("atlas");
}
function inside(p, x, y, w, h) {
  return p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;
}
function tap(p) {
  if (s.screen === "home") {
    if (inside(p, 12, 543, 336, 55)) {
      s.started = true;
      s.screen = s.result ? "result" : "play";
      save();
      log("continue");
    } else if (inside(p, 15, 601, 330, 38)) atlas();
  } else if (s.screen === "atlas") {
    if (inside(p, 261, 0, 87, 46)) {
      s.screen = s.returnTo;
      log("back");
      return;
    }
    for (let i = 0; i < 10; i++) if (inside(p, 12 + i % 5 * 68, 125 + Math.floor(i / 5) * 42, 63, 35)) {
      s.page = i;
      log("chapter");
      return;
    }
    for (let i = 0; i < 15; i++) if (inside(p, 12 + i % 3 * 114, 261 + Math.floor(i / 3) * 65, 108, 57)) {
      const id = s.page * 15 + i + 1;
      if (id === s.level.id && s.started && !s.result) {
        s.screen = "play";
        s.notice = "";
      } else select(id);
      log("select");
      return;
    }
  } else if (inside(p, 261, 0, 87, 46)) {
    atlas();
  } else if (inside(p, 12, 587, 111, 52)) {
    select(s.level.id);
    log("restart");
  } else if (inside(p, 130, 587, 218, 52)) {
    if (s.screen === "play") {
      fire();
      return;
    }
    if (measure(s.level, s.ware.radii).pass) {
      if (s.level.id === 150) atlas();
      else {
        select(s.level.id + 1);
        log("next");
      }
    } else {
      s.screen = "play";
      s.result = false;
      s.notice = "";
      save();
      tt.startStage(s.level.id);
      log("resume");
    }
  }
}
function point(touch) {
  if (!touch) return null;
  const x = touch.clientX ?? touch.pageX ?? touch.x ?? touch.screenX, y = touch.clientY ?? touch.pageY ?? touch.y ?? touch.screenY;
  return Number.isFinite(x) && Number.isFinite(y) ? { x: (x - stage.x) / stage.scale, y: (y - stage.y) / stage.scale, id: touch.identifier ?? 0 } : null;
}
function touches(e, onlyChanged) {
  const a = e.changedTouches || [], b = e.touches || [];
  return Array.from(onlyChanged ? a : a.length ? a : b);
}
function current(e, onlyChanged) {
  return touches(e, onlyChanged).map(point).find((p) => p && p.id === press.id);
}
function start(e) {
  if (press) return;
  const p = point(touches(e, false)[0]);
  if (!p) return;
  press = p;
  s.notice = "";
  if (s.screen !== "play") return;
  const l = s.level, r = s.ware.radii;
  let i = 0;
  for (let k = 1; k < r.length; k++) if (Math.abs(p.y - bandY(l, k)) < Math.abs(p.y - bandY(l, i))) i = k;
  const reach = Math.min(21, l.height / (r.length - 1) / 2 + 1);
  if (Math.abs(p.y - bandY(l, i)) > reach || Math.abs(p.x - CX - r[i]) > 30) return;
  if (!canShape(l, r, i)) {
    press.blockedBand = i;
    return;
  }
  s.drag = { band: i, base: r.slice() };
  dirty = true;
}
function move(e) {
  if (!press || !s.drag) return;
  const p = current(e, false);
  if (!p) return;
  s.ware.radii = deform(s.level, s.drag.base, s.drag.band, p.x - press.x);
  dirty = true;
}
function end(e) {
  if (!press) return;
  const p = current(e, true);
  if (!p) return;
  if (s.drag) {
    const d = s.drag;
    s.ware.radii = deform(s.level, d.base, d.band, p.x - press.x);
    if (Math.abs(s.ware.radii[d.band] - d.base[d.band]) > 0.35) {
      s.ware.strokes++;
      s.drag = null;
      save();
      log("shape");
    } else {
      s.ware.radii = d.base;
      s.drag = null;
    }
  } else if (press.blockedBand !== void 0) {
    if (Math.abs(p.x - press.x) > 3 && nextBand(s.level, s.ware.radii) !== -1) {
      s.notice = s.level.fixed[press.blockedBand] ? "这里有定型圈，请修其余泥段" : "这段尚未轮到，请先修亮点";
      log("guard");
    }
  } else if (Math.hypot(p.x - press.x, p.y - press.y) < 14) tap(p);
  press = null;
  dirty = true;
  if (visible) draw();
}
function cancel() {
  if (s.drag) s.ware.radii = s.drag.base;
  press = null;
  s.drag = null;
  dirty = true;
}
load();
if (s.level.id !== tt.stage || s.result || !s.started) select(tt.stage);
else {
  tt.startStage(s.level.id);
  s.screen = "play";
}
s.page = s.level.ch;
viewport();
api.onTouchStart(start);
api.onTouchMove(move);
api.onTouchEnd(end);
if (api.onTouchCancel) api.onTouchCancel((e) => {
  if (!e || !e.changedTouches || !e.changedTouches.length || press && current(e, true)) cancel();
});
if (api.onWindowResize) api.onWindowResize(() => {
  cancel();
  viewport();
  draw();
});
if (api.onHide) api.onHide(() => {
  cancel();
  save();
  visible = false;
  if (timer !== null) clearTimeout(timer);
  timer = null;
});
if (api.onShow) api.onShow(() => {
  visible = true;
  viewport();
  if (timer === null) tick();
});
log("ready");
tick();
