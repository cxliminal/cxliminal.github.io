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
    var CHAPTERS = [
      ["贝壳浅滩", "先用捞网回收浮瓶，再升级", 2, 0, 0, 0],
      ["灯塔岬角", "用磁吊回收铁罐，捞网收浮瓶", 3, 1, 0, 0],
      ["海草长廊", "薄袋聚团时用涡轮群吸", 3, 2, 0, 0],
      ["白沙分汊", "南北两股支流", 3, 2, 1, 0],
      ["旧船锚地", "木箱需要连续命中", 3, 3, 1, 0],
      ["风帆海峡", "急流缩短拦截时间", 3, 3, 1, 1],
      ["月牙礁群", "长短交替的四汛", 4, 3, 1, 0],
      ["南湾潮门", "两股流速不一", 4, 3, 1, 2],
      ["外堡暗礁", "重载漂浮物与小额补给", 4, 3, 1, 1],
      ["珊瑚保护区", "汇合潮与严格净化目标", 4, 3, 1, 2]
    ];
    var DEBRIS = [
      { name: "浮瓶", hp: 3, speed: 39, color: "#b8e6d5" },
      { name: "铁罐", hp: 5, speed: 31, color: "#f5b776" },
      { name: "薄袋", hp: 2, speed: 51, color: "#efe6af" },
      { name: "木箱", hp: 8, speed: 30, color: "#dc9364" }
    ];
    var TOOLS = [
      { name: "捞网", cost: 4, range: 63, gap: 11, hits: [4, 0, 0, 2], clue: "浮瓶・快捞", color: "#72cfc6" },
      { name: "磁吊", cost: 5, range: 76, gap: 14, hits: [0, 7, 0, 5], clue: "铁罐・远吊", color: "#f7b863" },
      { name: "涡轮", cost: 6, range: 63, gap: 13, hits: [0, 0, 5, 3], clue: "薄袋・群吸", color: "#ef8d78" }
    ];
    // First introduce one material, then combine both in the same tide.
    // Three of each exceed the leakage allowance even on the easier charts.
    const materialPairs = [[0, 1], [1, 2], [2, 0], [0, 2], [1, 0], [2, 1]];
    function random(seed) {
      return () => {
        seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
        return seed / 4294967296;
      };
    }
    var round = Math.round;
    function sampleRoute(nodes) {
      const result = [];
      for (let i = 0; i < nodes.length - 1; i++) {
        const p0 = nodes[Math.max(0, i - 1)], p1 = nodes[i], p2 = nodes[i + 1], p3 = nodes[Math.min(i + 2, nodes.length - 1)];
        for (let j = 0; j < 7; j++) {
          const t = j / 7;
          const point2 = [0, 1].map((k) => round(0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t * t * t)));
          result.push(point2);
        }
      }
      result.push(nodes[nodes.length - 1]);
      return result;
    }
    function makeLevel(id) {
      if (!Number.isInteger(id) || id < 1 || id > 150) throw new RangeError("海图编号超出范围");
      const chapter = Math.floor((id - 1) / 15), stage = (id - 1) % 15, spec = CHAPTERS[chapter];
      const rand = random(714037 + Math.imul(id, 196613)), integer = (n) => Math.floor(rand() * n);
      const phase = integer(90) / 90 * Math.PI * 2, amp = 21 + integer(31);
      const xs = [0, 54 + integer(13), 118 + integer(14), 194 + integer(10), 260 + integer(15), 330];
      const base = xs.map((x, i) => [x, round(106 + amp * Math.sin(phase + i * (1.17 + stage % 3 * 0.23)) + integer(13) - 6)]);
      const split = spec[4], channelNodes = split ? [-1, 1].map((side) => base.map(([x, y], i) => [x, y + (i === 0 || i === 5 ? 0 : side * (18 + integer(14)))])) : [base];
      const routes = channelNodes.map(sampleRoute);
      const pads = [];
      for (let col = 0; col < 3; col++) {
        const x = 42 + col * 105 + integer(19);
        const nearest = routes.map((r) => r.reduce((a, b) => Math.abs(b[0] - x) < Math.abs(a[0] - x) ? b : a));
        pads.push([x, Math.max(25, Math.min(...nearest.map((p) => p[1])) - 27 - integer(9))]);
        pads.push([x + integer(9) - 4, Math.min(191, Math.max(...nearest.map((p) => p[1])) + 27 + integer(9))]);
      }
      if (split) pads.push([159, base[2][1] + round((base[3][1] - base[2][1]) * 0.48)]);
      // Protected reefs rotate between the bank and the middle channel.
      const sites = pads.map((_, i) => i);
      const closed = [];
      const blocked = chapter < 1 ? 0 : chapter < 4 ? 1 : chapter < 7 ? 2 : 3;
      for (let i = 0; i < blocked; i++) {
        const j = (id * 11 + stage * (7 + i) + i * 29 + chapter) % sites.length;
        closed.push(sites.splice(j, 1)[0]);
      }
      const waveCount = id === 1 ? 2 : spec[2] + (chapter === 0 && stage > 8 ? 1 : 0);
      const types = spec[3] + 1, waves = [];
      const pair = chapter === 1 ? (stage % 2 ? [1, 0] : [0, 1]) : materialPairs[(stage + chapter) % 6];
      for (let w = 0; w < waveCount; w++) {
        const wave = [], leader = (w + stage) % types;
        const first = pair[w < 2 ? w : (w + stage) % 2];
        const second = pair[0] === first ? pair[1] : pair[0];
        const finalMix = chapter >= 6 && !pair.includes(0) && w === waveCount - 1;
        const count = 4 + w * 2 + Math.floor(chapter * 0.7) + stage % 4 + (id === 150 ? 3 : 0);
        let at = 0;
        for (let i = 0; i < count; i++) {
          const sample = integer(100) < 52 ? leader : integer(types);
          let type = sample;
          if (chapter > 0) {
            if (i < 3) type = first;
            else if (w > 0 && i < 6) type = second;
            else if (finalMix && i < 9) type = 0;
            else if (sample !== 3) type = !w || sample === leader ? first : second;
          }
          const lane = split ? i % 3 === 0 ? (w + stage) % 2 : integer(2) : 0;
          const speed = DEBRIS[type].speed + (spec[5] === 2 ? lane ? 12 : 0 : spec[5] * 8) + stage % 4 + integer(4);
          const hp = DEBRIS[type].hp + (id === 1 && w === 1 ? 1 : 0) + Math.floor(chapter / 3) + (chapter >= 5 && i % 4 === 0 ? 2 : 0) + (w === waveCount - 1 && chapter >= 8 ? 1 : 0);
          if (chapter === 0 && w > 0 && id >= 4) {
            // The practice shoal progresses from single bottles to dense clusters.
            const gap = id >= 10 ? 4 + stage % 3 : 8;
            wave.push({ at: gap * i + i % 2, type, lane, speed, hp: id >= 10 ? 7 : 5 + stage % 2 });
          } else wave.push({ at, type, lane, speed, hp });
          at += id === 1 && w === 1 ? 11 : Math.max(6, 19 - chapter + integer(9) - (i % 4 === 1 ? 5 : 0));
        }
        waves.push(wave);
      }
      return {
        id,
        chapter,
        stage,
        routes,
        pads,
        closed,
        waves,
        budget: id === 1 ? 7 : (chapter === 0 ? 8 : 10 + Math.ceil(chapter / 2)) + stage % 4,
        grants: waves.slice(1).map((_, w) => (chapter === 0 ? 5 : w === 0 ? 10 : 4) + (stage + w) % 3),
        allowance: chapter === 9 ? 1 : chapter < 3 ? 1 : 2
      };
    }
    module.exports = { CHAPTERS, DEBRIS, TOOLS, makeLevel };
  }
});

// rules.js
var require_rules = __commonJS({
  "rules.js"(exports, module) {
    var { TOOLS, makeLevel } = require_levels();
    var TICKS = 20;
    function measure(route) {
      const marks = [0];
      for (let i = 1; i < route.length; i++) marks.push(marks[i - 1] + Math.hypot(route[i][0] - route[i - 1][0], route[i][1] - route[i - 1][1]));
      return { route, marks, length: marks[marks.length - 1] };
    }
    function locate(path, distance) {
      let lo = 0, hi = path.marks.length - 1;
      while (hi - lo > 1) {
        const mid = hi + lo >> 1;
        if (path.marks[mid] <= distance) lo = mid;
        else hi = mid;
      }
      const a = path.route[lo], b = path.route[hi], t = Math.min(1, (distance - path.marks[lo]) / (path.marks[hi] - path.marks[lo] || 1));
      return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    }
    function start(id) {
      const level = makeLevel(id);
      return {
        level,
        paths: level.routes.map(measure),
        phase: "prep",
        wave: 0,
        cash: level.budget,
        towers: level.pads.map(() => null),
        tick: 0,
        spawn: 0,
        objects: [],
        caught: 0,
        missed: 0,
        shots: [],
        shotCount: 0
      };
    }
    var upgradeCost = (rank) => rank === 1 ? 3 : 5;
    var range = (t) => TOOLS[t.type].range + (t.rank - 1) * 8;
    function refund(tower) {
      let coins = TOOLS[tower.type].cost;
      for (let rank = 1; rank < tower.rank; rank++) coins += upgradeCost(rank);
      return coins;
    }
    function order(s, slot, type) {
      if (s.phase !== "prep" || !Number.isInteger(slot) || slot < 0 || slot >= s.towers.length) return false;
      if (s.level.closed.includes(slot)) return false;
      const tower = s.towers[slot];
      if (type === "remove") {
        if (!tower) return false;
        s.cash += refund(tower);
        s.towers[slot] = null;
      } else if (type === "up") {
        if (!tower || tower.rank >= 3 || s.cash < upgradeCost(tower.rank)) return false;
        s.cash -= upgradeCost(tower.rank);
        tower.rank++;
      } else {
        if (tower || !Number.isInteger(type) || !TOOLS[type] || s.cash < TOOLS[type].cost) return false;
        s.cash -= TOOLS[type].cost;
        s.towers[slot] = { type, rank: 1, ready: 0 };
      }
      return true;
    }
    function launch(s) {
      if (s.phase !== "prep") return false;
      s.phase = "flow";
      s.tick = 0;
      s.spawn = 0;
      s.objects = [];
      s.shots = [];
      for (const t of s.towers) if (t) t.ready = 0;
      return true;
    }
    function step(s) {
      if (s.phase !== "flow") return;
      const wave = s.level.waves[s.wave];
      while (s.spawn < wave.length && wave[s.spawn].at <= s.tick) {
        const e = wave[s.spawn++];
        s.objects.push({ type: e.type, lane: e.lane, speed: e.speed, hp: e.hp, maxHp: e.hp, dist: 0, pos: s.paths[e.lane].route[0], slow: 0 });
      }
      s.shots = s.shots.filter((b) => s.tick - b.at < 5);
      s.towers.forEach((tower, slot) => {
        if (!tower || tower.ready > s.tick) return;
        const home = s.level.pads[slot], r = range(tower);
        let target2 = null, remaining = Infinity;
        for (const o of s.objects) {
          const rest = s.paths[o.lane].length - o.dist;
          if (o.hp > 0 && TOOLS[tower.type].hits[o.type] && rest < remaining && (o.pos[0] - home[0]) ** 2 + (o.pos[1] - home[1]) ** 2 <= r * r) {
            target2 = o;
            remaining = rest;
          }
        }
        if (!target2) return;
        const tool = TOOLS[tower.type];
        tower.ready = s.tick + Math.max(6, tool.gap - (tower.rank - 1) * 3);
        const hit = (o) => {
          // An upgrade or a turbine's splash never changes which materials it can collect.
          if (!tool.hits[o.type]) return;
          o.hp -= tool.hits[o.type] + tower.rank - 1;
          if (tower.type === 2) o.slow = 13;
        };
        hit(target2);
        if (tower.type === 2) {
          for (const o of s.objects)
            if (o !== target2 && o.hp > 0 && Math.hypot(o.pos[0] - target2.pos[0], o.pos[1] - target2.pos[1]) <= 27) hit(o);
        }
        s.shots.push({ slot, to: target2.pos, at: s.tick });
        s.shotCount++;
      });
      const alive = [];
      for (const o of s.objects) {
        if (o.hp <= 0) {
          s.caught++;
          continue;
        }
        o.dist += o.speed / TICKS * (o.slow > 0 ? 0.67 : 1);
        if (o.slow > 0) o.slow--;
        if (o.dist >= s.paths[o.lane].length) {
          s.missed++;
          continue;
        }
        o.pos = locate(s.paths[o.lane], o.dist);
        alive.push(o);
      }
      s.objects = alive;
      s.tick++;
      if (s.missed > s.level.allowance) {
        s.phase = "lost";
        return;
      }
      if (s.spawn === wave.length && !alive.length) {
        if (s.wave === s.level.waves.length - 1) s.phase = "won";
        else {
          s.cash += s.level.grants[s.wave];
          s.wave++;
          s.phase = "prep";
          s.shots = [];
        }
      }
    }
    function pack(s) {
      const { level, paths, ...state } = s;
      return JSON.parse(JSON.stringify({ id: level.id, layout: 2, ...state }));
    }
    function restore(data) {
      if (!data || !Number.isInteger(data.id) || data.id < 1 || data.id > 150 ||
          !["flow", "prep", "lost", "won"].includes(data.phase)) return null;
      const s = start(data.id);
      if (!Array.isArray(data.towers) || data.towers.length !== s.towers.length ||
          !Number.isInteger(data.wave) || !s.level.waves[data.wave]) return null;
      // Old active tides used different tools. Keep prior tides and restart
      // this one in preparation with the full earned budget for redeployment.
      if (data.layout !== 2) {
        s.wave = data.wave;
        s.cash += s.level.grants.slice(0, s.wave).reduce((sum, coins) => sum + coins, 0);
        const total = s.level.waves.slice(0, s.wave).reduce((sum, wave) => sum + wave.length, 0);
        s.missed = Math.min(total, s.level.allowance, Math.max(0, Math.floor(data.missed) || 0));
        s.caught = total - s.missed;
        return s;
      }
      if (data.towers.some(t => t && (!Number.isInteger(t.type) || !TOOLS[t.type] ||
          !Number.isInteger(t.rank) || t.rank < 1 || t.rank > 3))) return null;
      for (const key of Object.keys(s)) if (key !== "level" && key !== "paths" && key in data) s[key] = data[key];
      // Older saves can contain equipment on a newly protected site. Return its full cost.
      for (const slot of s.level.closed) {
        const tower = s.towers[slot];
        if (!tower) continue;
        s.cash += refund(tower);
        s.towers[slot] = null;
      }
      return s;
    }
    module.exports = { TICKS, order, upgradeCost, refund, range, launch, step, start, pack, restore };
  }
});

// art.js
var require_art = __commonJS({
  "art.js"(exports, module) {
    var P = {
      ink: "#143e40",
      deep: "#104c50",
      sea: "#197c7a",
      aqua: "#77c9b6",
      mint: "#b6ddc5",
      cream: "#f7efd9",
      paper: "#efe3c6",
      sand: "#d8c99e",
      coral: "#dc7053",
      sun: "#ffc483",
      line: "#c7bfa5",
      muted: "#506e65",
      white: "#fff8e7",
      dark: "#123e42"
    };
    function painter(c) {
      function line(points, color, width = 1, close = false) {
        c.beginPath();
        c.moveTo(...points[0]);
        for (let i = 1; i < points.length; i++) c.lineTo(...points[i]);
        if (close) c.closePath();
        c.strokeStyle = color;
        c.lineWidth = width;
        c.lineJoin = "round";
        c.lineCap = "round";
        c.stroke();
      }
      function poly(points, color) {
        c.beginPath();
        c.moveTo(...points[0]);
        for (let i = 1; i < points.length; i++) c.lineTo(...points[i]);
        c.closePath();
        c.fillStyle = color;
        c.fill();
      }
      function rect(x, y, w, h, fill) {
        c.fillStyle = fill;
        c.fillRect(x, y, w, h);
      }
      function box(x, y, w, h, r, fill, stroke) {
        c.beginPath();
        c.moveTo(x + r, y);
        c.lineTo(x + w - r, y);
        c.quadraticCurveTo(x + w, y, x + w, y + r);
        c.lineTo(x + w, y + h - r);
        c.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        c.lineTo(x + r, y + h);
        c.quadraticCurveTo(x, y + h, x, y + h - r);
        c.lineTo(x, y + r);
        c.quadraticCurveTo(x, y, x + r, y);
        c.closePath();
        if (fill) {
          c.fillStyle = fill;
          c.fill();
        }
        if (stroke) {
          c.strokeStyle = stroke;
          c.lineWidth = 1;
          c.stroke();
        }
      }
      function ring(x, y, r, fill, stroke, width = 1) {
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        if (fill) {
          c.fillStyle = fill;
          c.fill();
        }
        if (stroke) {
          c.lineWidth = width;
          c.strokeStyle = stroke;
          c.stroke();
        }
      }
      function txt(str, x, y, size, color = P.ink, weight = "normal", align = "left", font = "sans-serif") {
        c.font = weight + " " + size + "px " + font;
        c.fillStyle = color;
        c.textAlign = align;
        c.textBaseline = "middle";
        c.fillText(String(str), x, y);
      }
      const number = (str, x, y, size, color = P.ink, align = "left") => txt(str, x, y, size, color, "bold", align, "monospace");
      function place(x, y, scale, fn) {
        c.save();
        c.translate(x, y);
        c.scale(scale, scale);
        fn();
        c.restore();
      }
      function coral(x, y, scale, color, flipped = false) {
        place(x, y, scale, () => {
          if (flipped) c.scale(-1, 1);
          line([[0, 4], [0, -18], [-3, -35], [-2, -54]], color, 5);
          line([[0, -15], [-13, -24], [-16, -36]], color, 4);
          line([[-13, -24], [-23, -29], [-25, -38]], color, 3);
          line([[-1, -22], [10, -32], [12, -47]], color, 4);
          line([[10, -32], [22, -38], [25, -49]], color, 3);
          line([[-3, -35], [-10, -43], [-11, -54]], color, 3);
          line([[-3, -43], [4, -51], [5, -61]], color, 3);
        });
      }
      function bird(x, y, k) {
        line([[x - 10 * k, y - 2 * k], [x - 4 * k, y - 2 * k], [x, y + 2 * k], [x + 4 * k, y - 3 * k], [x + 9 * k, y - 5 * k]], P.ink, 1.4 * k);
      }
      function buoy(x, y, k) {
        place(x, y, k, () => {
          ring(2, 9, 24, "#307d78");
          poly([[-38, 0], [37, 0], [29, 11], [-28, 11]], P.deep);
          poly([[-30, -10], [28, -10], [39, -1], [-39, -1]], P.sun);
          poly([[-18, -56], [17, -56], [26, -11], [-25, -11]], P.coral);
          poly([[-20, -43], [20, -43], [22, -32], [-22, -32]], P.white);
          rect(-21, -61, 42, 6, P.ink);
          line([[-17, -62], [-11, -84], [12, -84], [17, -62]], P.ink, 3);
          rect(-9, -82, 18, 18, P.sun);
          line([[-15, -85], [15, -85], [8, -91], [-8, -91], [-15, -85]], P.ink, 3);
          line([[0, -93], [0, -115]], P.ink, 2);
          poly([[1, -115], [25, -111], [1, -106]], P.coral);
          line([[-23, -14], [-24, -28]], P.ink, 2);
          line([[0, -16], [0, -26]], P.cream, 2);
          line([[-42, 4], [-30, 5], [-21, 4]], P.mint, 2);
          line([[18, 12], [31, 12], [40, 9]], P.mint, 2);
        });
      }
      function hero(x, y, w, h) {
        c.save();
        c.translate(x, y);
        c.scale(w / 326, h / 235);
        c.beginPath();
        c.rect(0, 0, 326, 235);
        c.clip();
        rect(0, 0, 326, 235, "#efd9aa");
        ring(234, 57, 28, "#ed9772");
        for (let i = 0; i < 6; i++) line([[202, 65 + i * 4], [270, 65 + i * 4]], "#efd9aa", 1.6);
        poly([[0, 85], [37, 74], [67, 78], [90, 69], [104, 78], [129, 84], [160, 91], [0, 99]], "#8ba99a");
        poly([[0, 93], [52, 84], [74, 87], [93, 79], [128, 92], [187, 97], [0, 109]], "#558e85");
        rect(0, 96, 326, 139, "#70b3a1");
        poly([[0, 115], [41, 112], [83, 118], [142, 103], [203, 110], [258, 102], [326, 108], [326, 235], [0, 235]], "#448f84");
        poly([[0, 143], [58, 134], [133, 140], [198, 122], [263, 128], [326, 118], [326, 235], [0, 235]], "#287a75");
        poly([[0, 175], [56, 158], [109, 165], [180, 150], [239, 156], [326, 138], [326, 235], [0, 235]], "#226967");
        for (let i = 0; i < 88; i++) {
          const xx = (i * 97 + 14) % 336 - 5, yy = 101 + i * 43 % 131, len = 5 + i * 13 % 23;
          line([[xx, yy], [xx + len * 0.6, yy - 1], [xx + len, yy]], i % 3 ? "#86bfaa" : "#d3d5af", i % 5 === 0 ? 1.6 : 0.7);
        }
        for (let i = 0; i < 5; i++) bird(50 + i * 27, 45 + i * 13 % 21, 0.56 + i % 2 * 0.24);
        buoy(185, 152, 0.91);
        poly([[0, 190], [20, 183], [48, 189], [72, 207], [113, 216], [135, 235], [0, 235]], "#154f51");
        poly([[202, 235], [236, 217], [279, 213], [299, 197], [326, 191], [326, 235]], "#174f50");
        coral(35, 222, 0.9, "#e69072");
        coral(65, 230, 0.64, "#c87358", true);
        coral(291, 232, 0.67, "#ced3aa", true);
        for (let i = 0; i < 80; i++) {
          const xx = i * 83 % 327, yy = i * 57 % 235;
          rect(xx, yy, i % 3 + 1, 1, "rgba(255,249,219,0.17)");
        }
        c.restore();
      }
      function icon(type, x, y, k = 1) {
        place(x, y, k, () => {
          if (type === 0) {
            line([[-8, 8], [3, -5]], P.ink, 2.6);
            poly([[-2, -7], [5, -11], [10, -4], [6, 1], [1, 2]], "#9cd7bb");
            line([[-2, -7], [5, -11], [10, -4], [6, 1], [1, 2], [-2, -7]], P.ink, 1.6);
            line([[1, -7], [7, -2]], P.ink, 1);
            line([[4, -8], [8, -4]], P.ink, 1);
            line([[1, -2], [6, -8]], P.ink, 1);
          } else if (type === 1) {
            line([[-7, -6], [-7, 2], [-4, 6], [3, 6], [7, 2], [7, -6]], P.ink, 5);
            line([[-7, -8], [-7, -5]], P.coral, 5);
            line([[7, -8], [7, -5]], P.coral, 5);
          } else {
            for (let i = 0; i < 3; i++) {
              c.save();
              c.rotate(i * 2 * Math.PI / 3);
              poly([[0, 0], [2, -6], [8, -8], [9, -4], [4, 1]], P.ink);
              c.restore();
            }
            ring(0, 0, 2.4, P.cream);
          }
        });
      }
      function debris(type, x, y, k = 1) {
        place(x, y, k, () => {
          c.rotate(type === 0 ? 0.36 : -0.17);
          if (type === 0) {
            box(-3, -4, 6, 11, 1.5, "#d9efca", P.ink);
            rect(-2, -7, 4, 4, "#d9efca");
            rect(-2.5, -8, 5, 2, P.ink);
            rect(-2, 0, 4, 3, "#79b5a5");
          }
          if (type === 1) {
            box(-5, -6, 10, 12, 2, "#e5a36c", P.ink);
            line([[-4, -3], [4, -3]], P.cream, 1);
            line([[-4, 4], [4, 4]], P.ink, 1);
          }
          if (type === 2) {
            poly([[-7, -5], [-4, -8], [-3, -3], [2, -3], [3, -8], [6, -6], [6, 5], [1, 8], [-5, 5]], "#fff2b5");
            line([[-7, -5], [-5, 5], [1, 8], [6, 5], [6, -6]], P.ink, 1);
          }
          if (type === 3) {
            box(-7, -6, 14, 13, 1, "#cd8a63", P.ink);
            line([[-5, -4], [5, 5]], P.ink, 1.4);
            line([[-5, 5], [5, -4]], P.ink, 1.4);
          }
        });
      }
      function compass(x, y) {
        ring(x, y, 10, null, "#bad9bc", 0.7);
        poly([[x, y - 12], [x - 3, y + 2], [x, y]], P.cream);
        poly([[x, y - 12], [x + 3, y + 2], [x, y]], P.deep);
        number("N", x, y - 17, 7, P.cream, "center");
      }
      return { line, poly, rect, box, ring, txt, number, hero, coral, buoy, icon, debris, compass };
    }
    module.exports = { P, painter };
  }
});

// screen.js
var require_screen = __commonJS({
  "screen.js"(exports, module) {
    var { P, painter } = require_art();
    var { CHAPTERS, TOOLS, DEBRIS } = require_levels();
    var { range, upgradeCost, refund } = require_rules();
    var W2 = 360;
    var H2 = 622;
    var chartX = 15;
    var chartY = 119;
    var digits = (n) => String(n).padStart(3, "0");
    var letter = (i) => String.fromCharCode(65 + i);
    function screen2(c, model2) {
      const g = painter(c), { line, poly, rect, box, ring, txt, number } = g;
      const hits = [], s = model2.run, chapter = model2.chapter;
      const missing = s?.phase === "prep" ? TOOLS.filter((tool, type) =>
        !s.towers.some(tower => tower?.type === type) && s.level.waves[s.wave].some(item => item.type === type)
      ) : [];
      const preview = missing[0] ?? TOOLS[0];
      function hit(key, x, y, w, h) {
        hits.push({ key, x, y, w, h });
      }
      function button(key, label, x, y, w, h, kind = "pale", enabled = true) {
        const dark = kind === "dark", coral = kind === "coral";
        const fill = !enabled ? "#dfdbc7" : dark ? P.deep : coral ? P.coral : P.white;
        box(x, y, w, h, 7, fill, dark || coral ? null : P.line);
        txt(label, x + w / 2, y + h / 2 + 1, kind === "quiet" ? 12 : 15, !enabled ? "#737d70" : dark ? P.cream : P.ink, "bold", "center");
        if (enabled) hit(key, x, y, w, h);
      }
      function heading(tag, title, sub) {
        number(tag, 17, 19, 11, P.sea);
        txt(title, 16, 57, 31, P.ink, "bold");
        txt(sub, 18, 91, 13, P.muted);
      }
      function paper() {
        rect(0, 0, W2, H2, P.cream);
        for (let i = 0; i < 146; i++) {
          const x = i * 89 % W2, y = i * 53 % H2;
          rect(x, y, 1 + i % 3, 1, "rgba(103,97,65,0.08)");
        }
        line([[17, 610], [343, 610]], P.line, 0.7);
      }
      function resumeLabel() {
        const n = model2.resumeLevel;
        if (model2.save.active) return "继续第 " + digits(n) + " 关";
        return model2.save.done.length ? "前往第 " + digits(n) + " 关" : "开始清理";
      }
      function home() {
        txt("近岸海域保护计划", 17, 21, 12, P.sea, "bold");
        txt("10 片海域", 343, 21, 12, P.muted, "bold", "right");
        line([[17, 36], [343, 36]], P.line);
        txt("珊瑚湾清洁站", 15, 73, 39, P.ink, "bold");
        txt("沿岸布防  /  潮汐回收行动", 18, 110, 14, P.muted);
        g.hero(17, 133, 326, 238);
        rect(17, 350, 326, 29, P.deep);
        txt("珊瑚湾沿岸", 28, 365, 12, P.cream, "bold");
        txt("近岸航标浮筒", 331, 365, 10, P.mint, "normal", "right");
        txt("值守日志", 18, 414, 21, P.ink, "bold");
        number(digits(model2.save.done.length) + " / 150", 342, 414, 17, P.sea, "right");
        box(18, 436, 324, 6, 2, "#dbd4b9");
        if (model2.save.done.length) box(18, 436, Math.max(4, 324 * model2.save.done.length / 150), 6, 2, P.sea);
        txt("选泊位、造装置，在漂浮物出湾前回收。", 18, 468, 14, P.muted);
        button("continue", resumeLabel(), 17, 500, 326, 49, "dark");
        button("atlas", "海图选关", 17, 560, 326, 40);
      }
      function atlas() {
        heading("ATLAS  /  CHAPTERS", "海域图册", "十片海域均可独立出航，圆点记录已净化海图。");
        for (let i = 0; i < 10; i++) {
          const x = 17 + i % 2 * 168, y = 120 + Math.floor(i / 2) * 82;
          box(x, y, 158, 70, 6, i === chapter ? "#d5e3cb" : P.white, P.line);
          number(String(i + 1).padStart(2, "0"), x + 10, y + 16, 11, P.sea);
          txt(CHAPTERS[i][0], x + 10, y + 38, 18, P.ink, "bold");
          for (let k = 0; k < 15; k++) ring(x + 12 + k * 8, y + 57, 2, model2.save.done.includes(i * 15 + k + 1) ? P.sea : "#d7d0b7");
          hit("chapter:" + i, x, y, 158, 70);
        }
        button("home", "返回清洁站", 17, 558, 326, 43);
      }
      function select() {
        heading("ATLAS  /  " + String(chapter + 1).padStart(2, "0"), CHAPTERS[chapter][0], CHAPTERS[chapter][1] + "。点击海图编号出航。");
        for (let i = 0; i < 15; i++) {
          const n = chapter * 15 + i + 1, x = 17 + i % 3 * 112, y = 125 + Math.floor(i / 3) * 77;
          const done = model2.save.done.includes(n);
          box(x, y, 102, 63, 6, done ? "#cbe0c9" : P.white, P.line);
          number(digits(n), x + 9, y + 23, 23, P.deep);
          txt(done ? "已净化" : "待值守", x + 9, y + 47, 11, done ? P.sea : P.muted);
          if (done) {
            ring(x + 82, y + 22, 8, P.sea);
            line([[x + 78, y + 22], [x + 81, y + 25], [x + 86, y + 19]], P.white, 1.7);
          }
          hit("level:" + n, x, y, 102, 63);
        }
        button("atlas", "返回海域图册", 17, 556, 326, 45);
      }
      function chart() {
        const level = s.level;
        c.save();
        c.translate(chartX, chartY);
        c.beginPath();
        c.rect(0, 0, 330, 215);
        c.clip();
        rect(0, 0, 330, 215, "#85bdab");
        for (let i = 0; i < 21; i++) {
          const x = (i * 83 + level.stage * 6) % 342 - 8, y = (i * 31 + level.chapter * 3) % 231 - 8;
          ring(x, y, 15 + i % 4 * 5, null, "rgba(245,237,198,.30)", 0.8);
          ring(x + 2, y, 20 + i % 4 * 5, null, "rgba(245,237,198,.26)", 0.7);
        }
        const channels = level.routes;
        for (const r of channels) line(r, "#c0d1a9", 39);
        for (const r of channels) line(r, "#4f9d92", 33);
        for (const r of channels) line(r, "#337e7a", 22);
        for (const r of channels) {
          for (let j = 2; j < r.length - 1; j += 5) {
            const a = r[j - 1], b = r[j + 1];
            c.save();
            c.translate(...r[j]);
            c.rotate(Math.atan2(b[1] - a[1], b[0] - a[0]));
            line([[-3, -3], [2, 0], [-3, 3]], "#b0d5bc", 1.3);
            c.restore();
          }
        }
        const tag = (x, y, text) => {
          box(x, y, 23, 14, 2, P.deep);
          txt(text, x + 11.5, y + 7.5, 9, P.white, "bold", "center");
        };
        tag(1, Math.max(0, channels[0][0][1] - 24), "入湾");
        tag(306, Math.min(195, channels[0][channels[0].length - 1][1] + 12), "出湾");
        g.compass(310, 27);
        g.coral(12, 215, 0.37, "#619d88");
        if (model2.slot >= 0 && s.phase === "prep") {
          const pos = level.pads[model2.slot], tower = s.towers[model2.slot];
          ring(...pos, tower ? range(tower) : preview.range, "rgba(252,245,203,.17)", P.cream, 1);
        }
        level.pads.forEach(([x, y], i) => {
          if (level.closed.includes(i)) {
            ring(x, y, 14, "#346e6c", P.cream, 1);
            g.coral(x, y + 10, 0.36, "#f4ac82");
            return;
          }
          const tower = s.towers[i], chosen = model2.slot === i;
          poly([[x - 17, y + 10], [x - 20, y + 3], [x - 14, y - 7], [x + 4, y - 12], [x + 17, y - 5], [x + 20, y + 4], [x + 13, y + 11]], "#c5c39d");
          ring(x, y, 12, tower ? TOOLS[tower.type].color : "#ecdfb7", chosen ? P.coral : P.deep, chosen ? 3 : 1.5);
          if (tower) {
            g.icon(tower.type, x, y, 0.78);
            for (let j = 0; j < tower.rank; j++) ring(x + (j - (tower.rank - 1) / 2) * 4, y + 9, 1.3, P.ink);
          } else number("+", x, y, 17, P.deep, "center");
          box(x - 7, y + 12, 14, 11, 2, P.deep);
          number(letter(i), x, y + 18, 9, P.cream, "center");
          if (s.phase === "prep") hit("pad:" + i, chartX + x - 20, chartY + y - 20, 40, 42);
        });
        for (const shot of s.shots) {
          const a = level.pads[shot.slot];
          line([a, shot.to], P.sun, 2.4);
          ring(...shot.to, 4, null, P.cream, 1.3);
        }
        for (const o of s.objects) {
          g.debris(o.type, ...o.pos, 1.04);
          if (o.maxHp > 3) {
            rect(o.pos[0] - 6, o.pos[1] - 12, 12, 2, P.deep);
            rect(o.pos[0] - 6, o.pos[1] - 12, 12 * o.hp / o.maxHp, 2, P.sun);
          }
        }
        c.restore();
      }
      function meter(x, title, value) {
        txt(title, x, 77, 12, P.muted);
        number(value, x, 99, 19, P.deep);
      }
      function waveLine() {
        const list = s.level.waves[s.wave];
        const counts = DEBRIS.map((_, k) => list.filter((o) => o.type === k).length);
        let x = 16;
        counts.forEach((n, k) => {
          if (!n) return;
          g.debris(k, x + 8, 366, 0.79);
          txt(DEBRIS[k].name + " " + n, x + 20, 366, 12, P.ink);
          x += 80;
        });
      }
      function toolPanel() {
        const t = s.towers[model2.slot], prep = s.phase === "prep";
        if (!prep) {
          txt("回收装置自动拦截", 17, 414, 20, P.ink, "bold");
          txt("退潮后可升级或拆回装置，贝币全退。", 17, 442, 14, P.muted);
          const seq = s.level.waves[s.wave];
          box(17, 468, 326, 8, 4, "#d6d2b9");
          if (s.spawn) box(17, 468, 326 * s.spawn / seq.length, 8, 4, P.sea);
          txt("已入湾 " + s.spawn + " / " + seq.length, 17, 493, 13, P.muted);
          return;
        }
        if (model2.slot < 0) {
          txt(s.wave ? "补给已抵达，准备下一汛" : "先选海图上的 ＋ 泊位", 17, 408, 20, P.ink, "bold");
          const crates = s.level.waves[s.wave].some(item => item.type === 3);
          const tip = crates ? "木箱可由三种装置合力回收。" : s.level.chapter === 0 && s.wave
            ? "瓶群密集，升级捞网或增设第二张网。"
            : "点现有装置可升级或拆回，贝币全退。";
          txt(tip, 17, 438, 14, P.muted);
          TOOLS.forEach((tool, i) => {
            const x = 18 + i * 109;
            g.icon(i, x + 9, 480, 0.93);
            txt(tool.name, x + 25, 475, 14, P.ink, "bold");
            txt(tool.clue, x + 25, 495, 11, P.muted);
          });
        } else if (t) {
          g.icon(t.type, 29, 412, 1);
          txt(letter(model2.slot) + " 泊位 · " + TOOLS[t.type].name, 49, 412, 19, P.ink, "bold");
          number("Lv." + t.rank, 341, 412, 15, P.sea, "right");
          txt(TOOLS[t.type].clue + "　射程 " + range(t) + " 格　拆回全额退币", 17, 441, 13, P.muted);
          button("up", t.rank < 3 ? "升级  ·  " + upgradeCost(t.rank) + " 枚" : "已满级", 17, 461, 158, 46, "pale", t.rank < 3 && s.cash >= upgradeCost(t.rank));
          button("remove", "拆回  ·  退 " + refund(t) + " 枚", 185, 461, 158, 46, "pale");
        } else {
          txt(letter(model2.slot) + " 泊位 · 建造装置", 17, 405, 19, P.ink, "bold");
          const short = missing.length && s.cash < preview.cost;
          txt(short ? "贝币不足，点现有装置拆回即可退币。" :
            "浅色圈是" + preview.name + "射程，尽量覆盖更长的水路。", 17, 431, 13, P.muted);
          TOOLS.forEach((tool, i) => {
            const x = 17 + 111 * i, afford = s.cash >= tool.cost;
            box(x, 450, 104, 62, 6, afford ? P.white : "#e2deca", P.line);
            g.icon(i, x + 14, 468, 0.82);
            txt(tool.name, x + 28, 468, 14, P.ink, "bold");
            number(tool.cost + "枚", x + 96, 469, 12, P.sea, "right");
            txt(tool.clue + " / " + tool.range, x + 7, 497, 10, P.muted);
            if (afford) hit("build:" + i, x, 450, 104, 62);
          });
        }
      }
      function play() {
        txt("海图 " + digits(s.level.id) + " / 150", 16, 15, 12, P.sea, "bold");
        txt(CHAPTERS[s.level.chapter][0], 15, 42, 24, P.ink, "bold");
        button("menu", "航站", 284, 15, 60, 32, "quiet");
        line([[16, 62], [344, 62]], P.line);
        meter(16, "可用贝币", s.cash);
        meter(111, "已回收", s.caught);
        meter(201, "已漏出", s.missed + " / " + s.level.allowance);
        chart();
        box(15, 335, 330, 15, 0, P.deep);
        number("CHART  " + digits(s.level.id), 22, 343, 9, P.mint);
        txt("水流方向  →", 338, 343, 10, P.cream, "normal", "right");
        waveLine();
        line([[17, 387], [343, 387]], P.line);
        toolPanel();
        const current = s.wave + 1, max = s.level.waves.length;
        txt("第 " + current + " / " + max + " 汛", 18, 541, 15, P.ink, "bold");
        const needs = missing.length ? "还需" + missing.map(tool => tool.name).join("、") : "已配齐，可调整泊位";
        txt(s.phase === "prep" ? needs : "涨潮中", 342, 541, 13, missing.length ? P.deep : P.sea, "bold", "right");
        button("launch", s.phase === "prep" ? "放行第 " + current + " 汛" : "水流通过中", 17, 558, 226, 44, "dark", s.phase === "prep");
        button("speed", model2.speed + " 倍速", 254, 558, 89, 44, "pale");
      }
      function result() {
        const win = s.phase === "won", final = win && s.level.id === 150;
        number("FIELD LOG  /  " + digits(s.level.id), 18, 25, 12, P.sea);
        txt(final ? "保护区复航" : win ? "本湾已净化" : "防线失守", 17, 75, 33, P.ink, "bold");
        txt(final ? "最终海图已净化，潮水再次穿过珊瑚保护区。" : win ? "这一汛的回收记录已归入值守日志。" : "漏出数量超限。试试改变泊位或装置搭配。", 18, 112, 13, P.muted);
        g.hero(17, 140, 326, 162);
        box(17, 318, 326, 97, 6, P.white, P.line);
        const cols = [["海图", digits(s.level.id)], ["回收", s.caught], ["漏出", s.missed]];
        cols.forEach(([label, v], i) => {
          const x = 31 + i * 108;
          txt(label, x, 343, 13, P.muted);
          number(v, x, 380, 27, P.deep);
        });
        txt(final ? "值守日志已收录 " + model2.save.done.length + " / 150 张海图。" : win ? "回到海图图册，可随时重访本关。" : "浮瓶用捞网，铁罐用磁吊，薄袋用涡轮。", 18, 451, 13, P.muted);
        button(win ? final ? "atlas" : "next" : "retry", win ? final ? "查看海域图册" : "前往下一关" : "重新布防", 17, 495, 326, 49, "dark");
        button(win ? "retry" : "atlas", win ? "重试本关" : "海图选关", 17, 557, 157, 43);
        button("home", "返回清洁站", 185, 557, 158, 43);
      }
      function menu() {
        rect(0, 0, W2, H2, "rgba(10,48,48,.62)");
        box(32, 173, 296, 268, 9, P.cream);
        number("STATION  /  " + digits(s.level.id), 51, 197, 11, P.sea);
        txt("航站休整", 50, 232, 25, P.ink, "bold");
        txt("潮汐已暂停，进度已保存。", 51, 264, 14, P.muted);
        button("back", "继续值守", 50, 289, 260, 41, "dark");
        button("retry", "重新布防", 50, 343, 122, 40);
        button("atlas", "海图选关", 187, 343, 123, 40);
        button("home", "返回清洁站", 50, 394, 260, 34, "quiet");
      }
      paper();
      if (model2.page === "home") home();
      if (model2.page === "atlas") atlas();
      if (model2.page === "select") select();
      if (model2.page === "play" || model2.page === "menu") play();
      if (model2.page === "menu") {
        hits.length = 0;
        menu();
      }
      if (model2.page === "result") result();
      return hits;
    }
    module.exports = { W: W2, H: H2, screen: screen2 };
  }
});

// game.js
var rules = require_rules();
var { W, H, screen } = require_screen();
var KEY = "reef-station-v1";
var api = tt;
var canvas = api.createCanvas();
var ctx = canvas.getContext("2d");
var view;
var targets = [];
var dirty = true;
var hidden = false;
var press = null;
var previous = null;
var debt = 0;
function readSave() {
  try {
    const raw = api.getStorageSync(KEY);
    if (!raw) return { done: [], active: null };
    const data = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (data && Array.isArray(data.done)) {
      const done = Array.from(new Set(data.done.filter((n) => Number.isInteger(n) && n >= 1 && n <= 150)));
      const active = data.active ? rules.restore(data.active) : null;
      return { done, active: active && ["prep", "flow"].includes(active.phase) ? rules.pack(active) : null };
    }
  } catch (e) {
    console.warn("珊瑚湾存档读取失败");
  }
  return { done: [], active: null };
}
var model = {
  page: "home",
  chapter: 0,
  slot: -1,
  speed: 1,
  save: readSave(),
  run: null,
  get resumeLevel() { return tt.stage; }
};
if (model.save.active?.id !== tt.stage) model.save.active = null;
function save() {
  const s = model.run;
  if (s && (s.phase === "prep" || s.phase === "flow")) model.save.active = rules.pack(s);
  try {
    api.setStorageSync(KEY, JSON.stringify(model.save));
  } catch (e) {
    console.warn("珊瑚湾存档写入失败");
  }
}
function resize() {
  const info = api.getWindowInfo ? api.getWindowInfo() : api.getSystemInfoSync();
  const width = info.windowWidth || info.screenWidth, height = info.windowHeight || info.screenHeight;
  const safe = info.safeArea || {}, capsule = api.getMenuButtonBoundingClientRect ? api.getMenuButtonBoundingClientRect() : {};
  const upper = Math.max(0, safe.top || 0, capsule && capsule.bottom || 0) + 4;
  const lower = Math.min(height, safe.bottom || height) - 4;
  const left = Math.max(0, safe.left || 0), right = Math.min(width, safe.right || width);
  const scale = Math.min((right - left) / W, (lower - upper) / H);
  const ratio = Math.min(3, Math.max(1, info.pixelRatio || 1));
  view = { width, height, scale, ratio, x: left + (right - left - W * scale) / 2, y: upper + (lower - upper - H * scale) / 2 };
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  dirty = true;
}
function draw() {
  const v = view;
  ctx.setTransform(v.ratio, 0, 0, v.ratio, 0, 0);
  ctx.fillStyle = "#f7efd9";
  ctx.fillRect(0, 0, v.width, v.height);
  ctx.translate(v.x, v.y);
  ctx.scale(v.scale, v.scale);
  targets = screen(ctx, model);
  dirty = false;
}
function brief() {
  const s = model.run;
  return {
    page: model.page,
    chapter: model.chapter + 1,
    level: s ? s.level.id : 0,
    phase: s ? s.phase : null,
    wave: s ? s.wave + 1 : 0,
    waves: s ? s.level.waves.length : 0,
    cash: s ? s.cash : 0,
    caught: s ? s.caught : 0,
    missed: s ? s.missed : 0,
    shots: s ? s.shotCount : 0,
    tick: s ? s.tick : 0,
    slot: model.slot,
    speed: model.speed,
    towers: s ? s.towers.map((t) => t ? [t.type, t.rank] : null) : [],
    done: model.save.done.length,
    resume: model.resumeLevel
  };
}
function probe() {
  return { ...brief(), view: { ...view }, targets: targets.map((t) => ({ ...t })) };
}
var host = typeof GameGlobal !== "undefined" ? GameGlobal : globalThis;
host.reefRead = probe;
if (typeof globalThis !== "undefined") globalThis.reefRead = probe;
function log(event) {
  console.log("[REEF]", JSON.stringify({ event, ...brief() }));
}
function begin(id, saved) {
  tt.startStage(id);
  model.run = saved || rules.start(id);
  model.chapter = model.run.level.chapter;
  model.slot = -1;
  model.speed = 1;
  model.page = "play";
  previous = null;
  debt = 0;
  save();
}
function phaseChanged() {
  const s = model.run;
  if (s.phase === "won" || s.phase === "lost") {
    model.page = "result";
    tt.finishStage(s.phase === "won", s.level.id);
    if (s.phase === "won" && !model.save.done.includes(s.level.id)) model.save.done.push(s.level.id);
    model.save.active = null;
  }
  model.slot = -1;
  save();
  log(s.phase);
}
function act(key) {
  const s = model.run;
  if (key === "continue") {
    const active = model.save.active;
    begin(model.resumeLevel, active ? rules.restore(active) : null);
  } else if (key === "atlas" || key === "home") {
    save();
    model.page = key;
    model.run = null;
    model.slot = -1;
  } else if (key.startsWith("chapter:")) {
    model.chapter = Number(key.slice(8));
    model.page = "select";
  } else if (key.startsWith("level:")) begin(Number(key.slice(6)));
  else if (key === "next") begin(s.level.id + 1);
  else if (key === "retry") begin(s.level.id);
  else if (key === "menu") {
    model.page = "menu";
    save();
  } else if (key === "back") {
    model.page = "play";
    previous = null;
  } else if (key.startsWith("pad:")) {
    model.slot = Number(key.slice(4));
  } else if (key.startsWith("build:")) {
    rules.order(s, model.slot, Number(key.slice(6)));
    save();
  } else if (key === "up" || key === "remove") {
    rules.order(s, model.slot, key);
    save();
  } else if (key === "launch") {
    rules.launch(s);
    model.slot = -1;
    debt = 0;
    previous = null;
    save();
  } else if (key === "speed") {
    model.speed = model.speed === 1 ? 3 : 1;
  }
  dirty = true;
  draw();
  log(key);
}
function point(e) {
  const p = e.changedTouches && e.changedTouches[0] || e.touches && e.touches[0];
  if (!p) return null;
  return { x: ((p.clientX == null ? p.x : p.clientX) - view.x) / view.scale, y: ((p.clientY == null ? p.y : p.clientY) - view.y) / view.scale };
}
function target(p) {
  return p && targets.find((t) => p.x >= t.x && p.x <= t.x + t.w && p.y >= t.y && p.y <= t.y + t.h);
}
api.onTouchStart((e) => {
  const h = target(point(e));
  press = h ? h.key : null;
});
api.onTouchEnd((e) => {
  const h = target(point(e));
  if (h && press === h.key) act(h.key);
  press = null;
});
if (api.onTouchCancel) api.onTouchCancel(() => {
  press = null;
});
if (api.onHide) api.onHide(() => {
  hidden = true;
  press = null;
  save();
});
if (api.onShow) api.onShow(() => {
  hidden = false;
  previous = null;
  resize();
  draw();
});
if (api.onWindowResize) api.onWindowResize(() => {
  resize();
  draw();
});
var raf = typeof requestAnimationFrame === "function" ? requestAnimationFrame : (fn) => setTimeout(() => fn(Date.now()), 33);
function frame(stamp) {
  const now = Number.isFinite(stamp) ? stamp : Date.now();
  const dt = previous == null ? 0 : Math.max(0, Math.min(0.25, (now - previous) / 1e3));
  previous = now;
  const s = model.run;
  if (!hidden && model.page === "play" && s.phase === "flow") {
    debt += dt * model.speed;
    while (debt >= 1 / rules.TICKS && s.phase === "flow") {
      rules.step(s);
      debt -= 1 / rules.TICKS;
      dirty = true;
    }
    if (s.phase !== "flow") {
      debt = 0;
      phaseChanged();
      dirty = true;
    }
  }
  if (!hidden && dirty) draw();
  raf(frame);
}
resize();
draw();
log("boot");
raf(frame);
