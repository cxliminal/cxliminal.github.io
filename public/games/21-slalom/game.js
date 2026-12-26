var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// race.js
var require_race = __commonJS({
  "race.js"(exports, module) {
    var FRAMES2 = 24;
    function startRace2() {
      return {
        x: 0,
        vx: 0,
        distance: 0,
        sector: 0,
        frame: 0,
        edge: 0,
        time: 0,
        passed: 0,
        precision: 0,
        status: "ready",
        reason: "",
        trace: [[0, 0]],
        inputs: [],
        crossings: []
      };
    }
    function setEdge2(run, edge) {
      if (run.status !== "ready" || ![-1, 0, 1].includes(edge)) return false;
      run.edge = edge;
      run.inputs.push(edge);
      run.status = "moving";
      return true;
    }
    function tick2(run, course) {
      if (run.status !== "moving") return;
      const part = course.sectors[run.sector];
      const ice = part.ice;
      const grip = ice ? 0.979 : 0.925;
      const thrust = ice ? 1.17 : 2.85;
      // A gust builds and then fades before the next decision point.
      const wind = part.wind * (part.gust ? 2 * Math.sin(Math.PI * run.frame / FRAMES2) : 1);
      run.vx = Math.max(-42, Math.min(42, grip * run.vx + thrust * run.edge + wind * 0.082));
      run.x += run.vx * part.length / (FRAMES2 * 40);
      run.distance += part.length / FRAMES2;
      run.time += part.length / (ice ? 59 : 52) / FRAMES2 * (1 + 0.16 * Math.abs(run.edge) + 18e-4 * Math.abs(run.vx));
      run.frame++;
      if (run.frame % 4 === 0) run.trace.push([run.x, run.distance]);
      if (Math.abs(run.x) > 101) {
        run.status = "lost";
        run.reason = "滑出雪道边线";
        return;
      }
      if (run.frame < FRAMES2) return;
      if (part.gate) {
        const gate = part.gate;
        const offset = Math.abs(run.x - gate.x);
        const correctEdge = gate.dir * run.vx >= 1.5;
        const inside = offset <= gate.half;
        run.crossings.push({ x: run.x, vx: run.vx, offset, inside, correctEdge });
        if (!inside || !correctEdge) {
          run.status = "lost";
          run.reason = !inside ? "错过旗门开口" : "入门方向相反";
          return;
        }
        run.precision += Math.max(0, 1 - offset / gate.half);
        run.passed++;
      }
      run.frame = 0;
      run.sector++;
      run.status = run.sector === course.sectors.length ? "won" : "ready";
    }
    function runEdge2(run, course, edge) {
      if (!setEdge2(run, edge)) return false;
      while (run.status === "moving") tick2(run, course);
      return true;
    }
    module.exports = { FRAMES: FRAMES2, startRace: startRace2, setEdge: setEdge2, tick: tick2, runEdge: runEdge2 };
  }
});

// courses.js
var require_courses = __commonJS({
  "courses.js"(exports, module) {
    var { startRace: startRace2, runEdge: runEdge2 } = require_race();
    var chapters = [
      ["初雪练习坡", "看箭头压弯，遇到同向双门可以连续压刃。"],
      ["白桦折线", "同向双门后立刻换刃。"],
      ["长影山脊", "长短弯混排，留意门前读线点。"],
      ["冰川入口", "浅蓝冰面留速更久，换刃要早。"],
      ["双峰回环", "紧接门组夹着空段，预留回转距离。"],
      ["风口横切", "侧风推动雪板，逆风时多压一段。"],
      ["蓝冰峡谷", "连续冰段会把入弯惯性带进下一门。"],
      ["针叶窄道", "门口收窄，直滑可减少横向增速。"],
      ["暴风垭口", "变向侧风与冰雪交替，要盯住下一门。"],
      ["峰顶总决赛", "窄门、侧风和长冰段在同一条线上相遇。"]
    ];
    var motifs = ["反切", "长弧", "双折", "梳齿", "斜贯", "燕尾", "折返", "三连", "弦月", "交叉", "双翼", "蛇行", "回钩", "飞梭", "越岭"];
    function randomFrom(seed) {
      let state2 = seed >>> 0;
      return (n) => {
        state2 = Math.imul(state2, 1664525) + 1013904223 >>> 0;
        return Math.floor(state2 / 4294967296 * n);
      };
    }
    var cache = {};
    // One-based gate numbers where the line holds the previous edge. Keep
    // these pairs independent of the seed that sets distances and widths.
    const pairedGates = {
      3: [5], 4: [2], 5: [2], 6: [2, 5], 7: [2, 7], 8: [3, 6],
      28: [2, 4], 39: [2, 5], 43: [2, 6], 58: [3, 6], 59: [4, 7], 106: [2, 5, 7]
    };
    function getCourse2(id) {
      if (!Number.isInteger(id) || id < 1 || id > 150) throw Error("关卡编号越界");
      if (cache[id]) return cache[id];
      const chapter = Math.floor((id - 1) / 15);
      const local = (id - 1) % 15;
      const rnd = randomFrom(334352 + Math.imul(id, 7334147));
      const course = {
        id,
        chapter,
        name: id === 1 ? "第一次换刃" : id === 150 ? "最后的山脊" : motifs[local] + "线",
        sectors: [],
        length: 0,
        gates: 0
      };
      const guide = startRace2();
      const count = id === 1 ? 3 : 5 + Math.floor(chapter / 2) + local % 4;
      let sign = rnd(2) ? 1 : -1;
      for (let g = 0; g < count; g++) {
        let gap = 1;
        if (id !== 1 && (chapter >= 2 && (g + local) % (3 + local % 2) === 1 || chapter >= 4 && rnd(5) === 0 || chapter >= 1 && g === 2)) gap++;
        if (chapter === 0 && local >= 11 && g === 3) gap++;
        if (chapter >= 7 && g % 5 === 3 && local % 3 === 2) gap++;
        if (id === 1) sign = g % 2 ? -1 : 1;
        else {
          const doubleGate = pairedGates[id]?.includes(g + 1) ?? (chapter === 0
            ? local >= 8 && (g === 1 + local % 3 || local >= 12 && g === 5)
            : (g + local) % (3 + local % 3) === 1);
          if (g > 0 && !doubleGate) sign *= -1;
        }
        const iceGate = chapter >= 3 && ((g + local) % (chapter >= 6 ? 3 : 4) === 0 || chapter >= 6 && (g + local) % 3 === 1);
        for (let s = 0; s < gap; s++) {
          const length = id === 1 ? 40 : 28 + rnd(18) + (chapter === 2 ? g % 2 * 11 : 0);
          const part = {
            length,
            ice: iceGate && (chapter >= 6 || s === 0),
            wind: chapter >= 5 ? chapter >= 8 ? rnd(13) - 6 : (local % 2 ? -1 : 1) * (2 + local % 3) : 0,
            gust: chapter >= 6 && (local + g + s) % 3 !== 0,
            end: course.length + length,
            gate: null
          };
          course.sectors.push(part);
          course.length = part.end;
          let edge = s === gap - 1 ? sign : rnd(3) ? sign : 0;
          if ((guide.x + guide.vx * 0.8) * edge > 48 || Math.abs(guide.x + guide.vx) > 63)
            edge = guide.x + guide.vx > 0 ? -1 : 1;
          guide.status = "ready";
          runEdge2(guide, course, edge);
          if (guide.status === "lost") throw Error("测线越界 " + id);
          if (s === gap - 1) {
            if (Math.abs(guide.vx) < 3) {
              gap++;
              continue;
            }
            const half = id === 1 ? 22 : 22 - chapter + rnd(5) - local % 3;
            part.gate = {
              x: Math.round(guide.x) + (id === 1 ? 0 : rnd(9) - 4),
              dir: Math.sign(guide.vx),
              half
            };
            course.gates++;
          }
        }
      }
      course.sectors.push({ length: 22, end: course.length + 22, ice: false, wind: 0, gate: null });
      course.length += 22;
      cache[id] = course;
      return course;
    }
    module.exports = { chapters, getCourse: getCourse2 };
  }
});

// view.js
var require_view = __commonJS({
  "view.js"(exports, module) {
    var { chapters } = require_courses();
    var W2 = 360;
    var H2 = 650;
    var C = {
      ink: "#153e48",
      blue: "#10747f",
      dark: "#0b4b54",
      muted: "#4b6b70",
      edge: "#b3cbd0",
      snow: "#f0f6ef",
      paper: "#fffcf0",
      ice: "#a0dcee",
      orange: "#ba4226",
      sun: "#ffad5f",
      light: "#d8ecdf"
    };
    var pad = (n) => String(n).padStart(2, "0");
    function draw2(ctx2, m2) {
      const targets2 = [];
      const c = ctx2;
      const { course, run, page } = m2;
      const rect = (x, y, w, h, color) => {
        c.fillStyle = color;
        c.fillRect(x, y, w, h);
      };
      function line(points, color, width2 = 1) {
        c.beginPath();
        points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
        c.strokeStyle = color;
        c.lineWidth = width2;
        c.stroke();
      }
      function shape(points, color) {
        c.beginPath();
        points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
        c.closePath();
        c.fillStyle = color;
        c.fill();
      }
      function circle(x, y, r, color) {
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        c.fillStyle = color;
        c.fill();
      }
      function txt(str, x, y, size, color = C.ink, bold = false, align = "left") {
        c.font = (bold ? "bold " : "") + size + "px sans-serif";
        c.textAlign = align;
        c.textBaseline = "middle";
        c.fillStyle = color;
        c.fillText(String(str), x, y);
      }
      const hit = (id, x, y, w, h) => targets2.push({ id, x, y, w, h });
      function button(id, x, y, w, h, title, primary = false) {
        rect(x, y, w, h, primary ? C.orange : C.paper);
        if (!primary) {
          line([[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]], C.edge, 1);
        }
        txt(title, x + w / 2, y + h / 2, 16, primary ? C.paper : C.ink, true, "center");
        hit(id, x, y, w, h);
      }
      function crest(x, y, f = 1, light = false) {
        const color = light ? C.paper : C.dark;
        shape([[x, y + 12 * f], [x + 8 * f, y], [x + 12 * f, y + 6 * f], [x + 15 * f, y + 3 * f], [x + 21 * f, y + 12 * f]], color);
        line([[x + 4 * f, y + 9 * f], [x + 8 * f, y + 3 * f], [x + 10 * f, y + 6 * f]], light ? C.dark : C.paper, 1.3);
      }
      function head(label, info) {
        crest(18, 16, 1);
        txt(label, 48, 23, 14, C.ink, true);
        txt(info, 342, 23, 12, C.muted, false, "right");
        line([[18, 43], [342, 43]], C.edge);
      }
      function arrow(x, y, sign, color, size) {
        line([[x - sign * size, y], [x + sign * size, y]], color, 2);
        line([[x + sign * size * 0.22, y - size * 0.7], [x + sign * size, y], [x + sign * size * 0.22, y + size * 0.7]], color, 2);
      }
      function flag(x, y, dir, size, num) {
        const color = dir > 0 ? C.orange : C.dark;
        line([[x + size * 0.25, y + 2], [x + size * 0.85, y + 3]], "#81adb1", 1.2);
        line([[x, y], [x, y - size * 2.2]], C.ink, Math.max(1, size * 0.14));
        shape([[x, y - size * 2.2], [x + dir * size * 1.85, y - size * 1.91], [x + dir * size * 1.5, y - size * 1.16], [x, y - size * 1.35]], color);
        if (num && size > 7) txt(num, x + dir * size * 0.76, y - size * 1.66, Math.max(7, size * 0.6), C.paper, true, "center");
      }
      function peaks(x, y, w, h) {
        c.save();
        c.translate(x, y);
        c.scale(w / 360, h / 155);
        rect(0, 0, 360, 155, "#a8d1ca");
        c.save();
        c.translate(278, 32);
        c.scale(1, w / 360 / (h / 155));
        circle(0, 0, 22, "#ffbc7e");
        c.restore();
        const far = [[0, 92], [36, 65], [55, 73], [91, 38], [127, 72], [166, 30], [199, 62], [239, 16], [277, 65], [300, 48], [360, 91], [360, 155], [0, 155]];
        shape(far, "#739e9d");
        shape([[135, 68], [166, 30], [180, 43], [166, 40], [155, 53], [153, 49]], "#e0e9d9");
        shape([[202, 55], [239, 16], [260, 41], [242, 31], [235, 36], [230, 31]], "#f2ecd5");
        shape([[0, 105], [56, 61], [84, 77], [128, 25], [189, 95], [214, 72], [244, 92], [274, 64], [333, 107], [360, 81], [360, 155], [0, 155]], "#427b7d");
        shape([[80, 83], [128, 25], [155, 56], [138, 49], [131, 52], [124, 42], [113, 58], [105, 57]], "#e6efdf");
        const faces = [[[128, 25], [142, 67], [156, 83]], [[121, 48], [96, 82], [89, 87]], [[114, 68], [89, 104]], [[56, 61], [62, 76], [79, 97]], [[274, 64], [287, 84], [300, 92]]];
        faces.forEach((p) => line(p, "#99bcb1", 1.3));
        shape([[0, 113], [45, 95], [95, 111], [150, 88], [198, 104], [254, 91], [316, 103], [360, 96], [360, 155], [0, 155]], "#b4d3ca");
        shape([[0, 129], [76, 105], [124, 119], [177, 103], [213, 117], [285, 103], [360, 116], [360, 155], [0, 155]], "#e0e9d8");
        for (let i = 0; i < 23; i++) {
          let tx = i * 79 % 368, ty = 115 + i * 17 % 18;
          const sz = 3 + i % 4;
          shape([[tx - sz * 0.45, ty], [tx, ty - sz * 1.8], [tx + sz * 0.45, ty]], "#739f95");
        }
        c.restore();
      }
      function ski(x, y, lean = 0, s = 1) {
        c.save();
        c.translate(x, y);
        c.scale(s, s);
        c.rotate(lean * 0.14);
        line([[-5, -1], [-6, 10], [-5, 15]], C.dark, 3);
        line([[5, -1], [5, 10], [6, 14]], C.dark, 3);
        line([[-4, 7], [-3, 0], [0, -4], [4, 2], [5, 7]], "#234451", 3.5);
        line([[-13, 9], [-9, -5]], "#638288", 1.1);
        line([[8, -5], [14, 9]], "#638288", 1.1);
        line([[-9, -4], [-6, -8], [0, -6], [7, -8], [9, -5]], C.orange, 3);
        shape([[-6, -9], [1, -12], [6, -8], [4, -1], [-3, 1]], "#e36637");
        circle(0, -13, 4.7, C.dark);
        line([[-3, -14], [2, -15]], "#ffce86", 2);
        c.restore();
      }
      rect(0, 0, W2, H2, C.snow);
      if (page === "home") {
        head("北坡滑雪场", "高山回转  /  赛季手册");
        txt("雪岭旗门", 17, 102, 48, C.ink, true);
        txt("雪板竞速   /   10 章 · 150 条赛道", 20, 147, 15, C.muted);
        rect(18, 181, 324, 270, C.dark);
        c.save();
        c.beginPath();
        c.rect(18, 181, 324, 270);
        c.clip();
        peaks(18, 181, 324, 228);
        shape([[18, 380], [105, 344], [181, 337], [270, 326], [342, 340], [342, 451], [18, 451]], "#e9efdd");
        for (let i = 0; i < 6; i++) line([[18, 397 + i * 16], [91, 371 + i * 12], [159, 359 + i * 13], [239, 347 + i * 12], [342, 354 + i * 9]], "#c6d9cb", 1);
        const trail = [[244, 334], [223, 342], [182, 347], [157, 354], [168, 364], [201, 374], [201, 386], [175, 397], [111, 405], [78, 420], [91, 434], [134, 452]];
        line(trail, "#719f9d", 2);
        line(trail.map(([a, b]) => [a + 3, b]), "#a6c3b9");
        flag(204, 345, -1, 5);
        flag(159, 360, 1, 6);
        flag(200, 381, -1, 7);
        flag(87, 414, 1, 9);
        ski(110, 407, -0.8, 0.72);
        c.restore();
        rect(18, 181, 93, 25, C.dark);
        txt("雪 道 指 南", 64, 194, 11, C.paper, true, "center");
        txt("下一条赛道", 19, 484, 13, C.muted);
        txt(pad(m2.saved.current) + "  /  " + chapters[course.chapter][0], 19, 510, 22, C.ink, true);
        txt("已过 " + m2.doneCount + " / 150", 340, 486, 12, C.muted, false, "right");
        button("continue", 18, 542, 324, 50, m2.doneCount || course.id !== 1 ? "继续滑行  →" : "进入第一条雪道  →", true);
        button("select", 18, 603, 324, 36, "赛道目录");
      } else if (page === "select") {
        head("赛道目录", "已过 " + m2.doneCount + " / 150");
        txt("山系索引", 18, 83, 32, C.ink, true);
        txt("选择章节，再点雪道编号", 18, 119, 14, C.muted);
        for (let i = 0; i < 10; i++) {
          const x = 18 + i % 5 * 66, y = 151 + Math.floor(i / 5) * 45;
          rect(x, y, 59, 37, i === m2.chapter ? C.dark : "#dceae1");
          txt(pad(i + 1), x + 29, y + 19, 15, i === m2.chapter ? C.paper : C.ink, true, "center");
          hit("chapter" + i, x, y, 59, 37);
        }
        line([[18, 256], [342, 256]], C.edge);
        txt("第 " + (m2.chapter + 1) + " 章", 18, 286, 13, C.orange, true);
        txt(chapters[m2.chapter][0], 18, 321, 28, C.ink, true);
        txt(chapters[m2.chapter][1], 18, 355, 13, C.muted);
        for (let k = 0; k < 15; k++) {
          const id = m2.chapter * 15 + k + 1, x = 18 + k % 5 * 66, y = 391 + Math.floor(k / 5) * 57;
          rect(x, y, 59, 47, m2.saved.best[id] ? "#c0dfd2" : C.paper);
          txt(id, x + 29, y + 23, 18, C.ink, true, "center");
          if (m2.saved.best[id]) rect(x + 8, y + 39, 43, 2, C.blue);
          hit("level" + id, x, y, 59, 47);
        }
        button("home", 18, 599, 324, 40, "返回雪场");
      } else if (page === "brief") {
        head("出发登记", "第 " + (course.chapter + 1) + " 章 / " + chapters[course.chapter][0]);
        txt("雪道 " + String(course.id).padStart(3, "0"), 18, 91, 17, C.orange, true);
        txt(course.name, 18, 143, 40, C.ink, true);
        rect(18, 191, 324, 115, C.dark);
        txt("路线俯瞰", 31, 207, 10, "#c6e1d9");
        const route = [[35, 253]];
        for (const seg of course.sectors) if (seg.gate) route.push([35 + seg.end / course.length * 287, 252 - seg.gate.x * 0.53]);
        route.push([322, 251]);
        line(route, "#a1d5c7", 2);
        route.slice(1, -1).forEach(([x, y]) => circle(x, y, 3.2, C.sun));
        txt(course.gates + " 道旗门", 19, 341, 20, C.ink, true);
        txt(course.length + " 米", 340, 341, 20, C.ink, true, "right");
        line([[18, 365], [342, 365]], C.edge);
        txt("压弯方法", 18, 395, 18, C.ink, true);
        txt("点左 / 右压弯，点直滑保留惯性。", 18, 427, 15, C.ink);
        txt("每次滑一段，长按可连续。穿过两杆之间，", 18, 454, 14, C.muted);
        txt("过门瞬间，雪板横移方向须与箭头一致。", 18, 480, 14, C.muted);
        txt(chapters[course.chapter][1], 18, 512, 13, C.blue, true);
        button("start", 18, 542, 324, 50, "出发  →", true);
        if (m2.saved.best[course.id]) {
          button("select", 18, 603, 154, 36, "赛道目录");
          button("best", 184, 603, 158, 36, "复演最佳滑行");
        } else button("select", 18, 603, 324, 36, "赛道目录");
      } else if (page === "race" || page === "replay") {
        let project2 = function(x, d) {
          const t = Math.max(-0.23, Math.min(1.2, 1 - d / 150));
          const size = 0.11 + 0.89 * Math.pow(Math.max(0, t), 1.25);
          return [180 + x * 1.42 * size, hillY + (base - hillY) * t, size];
        }, strip2 = function(d1, d2, x1, x2, col) {
          shape([project2(x1, d1), project2(x2, d1), project2(x2, d2), project2(x1, d2)], col);
        };
        var project = project2, strip = strip2;
        const replay = page === "replay";
        head(replay ? "轨迹复演" : "雪岭旗门", "雪道 " + String(course.id).padStart(3, "0") + "  /  " + course.name);
        txt(run.passed + " / " + course.gates, 18, 81, 26, C.ink, true);
        txt("已过旗门", 19, 108, 12, C.muted);
        txt(run.time.toFixed(2) + " 秒", 342, 80, 21, C.ink, true, "right");
        txt(Math.round(run.distance) + " / " + course.length + " 米", 342, 108, 12, C.muted, false, "right");
        const part = course.sectors[Math.min(run.sector, course.sectors.length - 1)];
        const gatePart = course.sectors.slice(run.sector).find((p) => p.gate);
        const nowIce = part.ice;
        const hillY = 218, base = 452;
        c.save();
        c.beginPath();
        c.rect(12, 131, 336, 372);
        c.clip();
        peaks(12, 131, 336, 111);
        rect(12, hillY, 336, 285, "#c9dfd2");
        strip2(-31, 151, -101, 101, "#f7f8ed");
        let start = 0;
        for (const s of course.sectors) {
          const a = Math.max(start - run.distance, -31), b = Math.min(s.end - run.distance, 150);
          if (b > a) {
            if (s.ice) {
              strip2(a, b, -101, 101, "#c6e9ee");
              for (let lane = -84; lane < 95; lane += 35) line([project2(lane, a), project2(lane - 3, (a + b) / 2)], "#a6d5df", 1.2);
            }
            if (s.end - run.distance > 0 && s.end - run.distance < 145 && !s.gate)
              line([project2(-96, b), project2(96, b)], "#b7d1c7", 1);
          }
          start = s.end;
        }
        for (let side of [-1, 1]) {
          line([project2(side * 101, -31), project2(side * 101, 150)], "#6faaa0", 2);
          for (let n = 0; n < 14; n++) {
            const d = n * 15 + ((side === 1 ? 6 : 0) - run.distance) % 15;
            if (d < -26 || d > 145) continue;
            const [x, y, z] = project2(side * (112 + n % 3 * 3), d);
            if (n % 3 === 0) {
              shape([[x - z * 6, y], [x, y - z * 24], [x + z * 6, y]], "#779d92");
            } else line([[x, y], [x, y - 8 * z]], "#719d94", 1.2);
          }
        }
        const old = run.trace.filter((p) => p[1] > run.distance - 36).map((p) => project2(p[0], p[1] - run.distance));
        if (old.length > 1) {
          line(old.map((p) => [p[0] - 4 * p[2], p[1]]), "#8eb8b3", 2);
          line(old.map((p) => [p[0] + 4 * p[2], p[1]]), "#8eb8b3", 2);
        }
        const finish2 = course.length - run.distance;
        if (finish2 < 150) {
          const [a, y, z] = project2(-99, finish2), b = project2(99, finish2)[0], w = (b - a) / 16;
          for (let n = 0; n < 16; n++) for (let j = 0; j < 2; j++) rect(a + n * w, y + j * 3 * z, w + 0.4, 3 * z + 0.4, (n + j) % 2 ? C.ink : C.paper);
        }
        let gateNum = course.gates;
        for (let i = course.sectors.length - 1; i >= 0; i--) {
          const s = course.sectors[i];
          if (!s.gate) continue;
          const num = gateNum--;
          const d = s.end - run.distance;
          if (d < -26 || d > 148) continue;
          const g = s.gate, [a, y, z] = project2(g.x - g.half, d), b = project2(g.x + g.half, d)[0];
          const muted = i < run.sector;
          line([[a, y], [b, y]], muted ? "#b2caba" : "#dfaf81", 2 * z);
          flag(a, y, 1, 11 * z, num);
          flag(b, y, -1, 11 * z, num);
          if (!muted) arrow((a + b) / 2, y - 2 * z, g.dir, C.dark, Math.max(2.5, 6 * z));
        }
        ski(project2(run.x, 0)[0], base, run.vx / 33, 1.13);
        c.restore();
        rect(12, 132, 116, 25, nowIce ? "#b3e2ef" : C.dark);
        txt((nowIce ? "蓝冰面" : "压实雪") + (part.wind ? (part.gust ? "  阵风" : "  风") + (part.wind > 0 ? "向右" : "向左") : "  ·  无风"), 70, 145, 11, nowIce ? C.ink : C.paper, true, "center");
        const instruction = gatePart ? "第 " + (run.passed + 1) + " 门  ·  向" + (gatePart.gate.dir > 0 ? "右" : "左") + "切入" : "终点在前方  ·  冲线";
        txt(instruction, 18, 532, 20, C.ink, true);
        let extra = gatePart ? "距门 " + Math.max(0, Math.round(gatePart.end - run.distance)) + " 米" : "保持在雪道内";
        txt(extra, 342, 534, 12, C.muted, false, "right");
        if (replay) {
          const end = run.status === "won" || run.status === "lost" || run.inputs.length === m2.replayInputs.length && run.status === "ready";
          button("play", 18, 562, 100, 45, m2.playing ? "暂停" : end ? "重播" : "播放");
          button("step", 130, 562, 100, 45, "单段");
          button("take", 242, 562, 100, 45, "接管", true);
          txt("已复演 " + run.inputs.length + " / " + m2.replayInputs.length + " 段", 18, 626, 13, C.muted);
          txt("返回", 339, 626, 14, C.ink, true, "right");
          hit("backReplay", 278, 608, 67, 36);
        } else {
          for (let i = 0; i < 3; i++) {
            const x = 18 + i * 111;
            const active2 = run.status === "moving" && run.edge === i - 1;
            rect(x, 562, 102, 48, active2 ? C.orange : i === 1 ? "#d6e7dd" : C.dark);
            txt(["← 左压", "直滑", "右压 →"][i], x + 51, 586, 17, active2 || i !== 1 ? C.paper : C.ink, true, "center");
            hit("edge" + (i - 1), x, 562, 102, 48);
          }
          txt(run.status === "ready" ? "读线点 · 点按滑一段，长按连滑" : "滑行中 · 可提前点按下一段", 18, 630, 12, C.muted);
          txt("选关", 272, 630, 13, C.ink, true, "right");
          hit("select", 226, 613, 54, 36);
          txt("重开", 339, 630, 13, C.ink, true, "right");
          hit("restart", 285, 613, 60, 36);
        }
      } else if (page === "result") {
        const won = run.status === "won", last = course.id === 150 && won;
        head("终点记录", "雪道 " + String(course.id).padStart(3, "0"));
        rect(18, 72, 324, 189, won ? C.dark : "#594a48");
        for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) rect(18 + i * 20.25, 72 + j * 8, 20.5, 8, (i + j) % 2 ? C.ink : C.paper);
        crest(37, 107, 1.4, true);
        txt(last ? "峰顶抵达" : won ? "顺利完赛" : "滑行中断", 36, 173, 38, C.paper, true);
        txt(last ? "第 150 条雪道已完成" : won ? course.name + "  /  全部门序通过" : run.reason, 38, 221, 15, won ? "#bde3d4" : "#ffd1bb");
        txt("滑行时间", 20, 304, 14, C.muted);
        txt(run.time.toFixed(2) + " 秒", 340, 305, 24, C.ink, true, "right");
        txt("通过旗门", 20, 357, 14, C.muted);
        txt(run.passed + " / " + course.gates, 340, 357, 19, C.ink, true, "right");
        txt("过门准度", 20, 404, 14, C.muted);
        txt(run.passed ? Math.round(run.precision / run.passed * 100) + "%" : "—", 340, 404, 19, C.ink, true, "right");
        [330, 381, 430].forEach((y) => line([[18, y], [342, y]], C.edge));
        txt(last ? "雪季手册 · 已完赛 " + m2.doneCount + " / 150" : won ? "成绩已收录，可复演并随时接管。" : "查看轨迹，找出错过旗门的位置。", 19, 466, 14, C.muted);
        button(won ? last ? "select" : "next" : "restart", 18, 499, 324, 50, won ? last ? "返回赛道目录" : "下一条雪道  →" : "再滑一次  →", true);
        button("replay", 18, 563, 154, 42, "轨迹复演");
        button(won ? "restart" : "select", 184, 563, 158, 42, won ? "本关重滑" : "赛道目录");
        if (won) {
          txt("返回雪场", 180, 632, 14, C.muted, true, "center");
          hit("home", 110, 612, 140, 37);
        }
      }
      return targets2;
    }
    module.exports = { W: W2, H: H2, draw: draw2 };
  }
});

// game.js
var { getCourse } = require_courses();
var { FRAMES, startRace, setEdge, tick, runEdge } = require_race();
var { W, H, draw } = require_view();
var api = tt;
var canvas = api.createCanvas();
var ctx = canvas.getContext("2d");
var key = "xueling-slalom-local-v1";
function load() {
  let obj;
  try {
    const raw = api.getStorageSync(key);
    obj = typeof raw === "string" ? JSON.parse(raw) : raw;
  } catch (_) {
  }
  const data = { current: 1, best: {} };
  if (!obj || typeof obj !== "object") return data;
  if (Number.isInteger(obj.current) && obj.current >= 1 && obj.current <= 150) data.current = obj.current;
  Object.keys(obj.best || {}).forEach((id) => {
    const score = obj.best[id];
    if (!Number.isInteger(+id) || +id < 1 || +id > 150 || !Array.isArray(score?.inputs)) return;
    const course = getCourse(+id);
    if (score.inputs.length !== course.sectors.length) return;
    // A saved best from a previous course layout is only meaningful if its
    // inputs still clear this course. Campaign completion is stored separately.
    const run = startRace();
    for (const edge of score.inputs) if (!runEdge(run, course, edge)) return;
    if (run.status === "won") data.best[id] = { time: run.time, precision: run.precision, inputs: run.inputs };
  });
  return data;
}
var saved = load();
saved.current = tt.stage;
var m = {
  saved,
  course: getCourse(saved.current),
  run: startRace(),
  page: "home",
  chapter: 0,
  doneCount: Object.keys(saved.best).length,
  replayInputs: [],
  playing: false
};
var targets = [];
var scale = 1;
var ratio = 1;
var ox = 0;
var oy = 0;
var width = 360;
var height = 650;
var timer = null;
var lastTime = 0;
var credit = 0;
var pointer = null;
var pressedMenu = null;
var held = null;
var buffer = null;
var replayBack = "result";
var prior = null;
var oneStep = false;
var hidden = false;
var storageOK = true;
var lastNavigation = null;
function persist() {
  try {
    api.setStorageSync(key, JSON.stringify(saved));
    storageOK = true;
  } catch (_) {
    storageOK = false;
  }
}
function state() {
  const r = m.run;
  return {
    page: m.page,
    id: m.course.id,
    chapter: m.chapter + 1,
    sector: r.sector,
    status: r.status,
    passed: r.passed,
    x: +r.x.toFixed(2),
    vx: +r.vx.toFixed(2),
    distance: +r.distance.toFixed(1),
    inputs: r.inputs.slice(),
    replayLength: m.replayInputs.length,
    playing: m.playing,
    reason: r.reason,
    done: m.doneCount,
    current: saved.current,
    storageOK
  };
}
function log(event) {
  console.log("[雪岭旗门] " + event + " " + JSON.stringify(state()));
}
if (typeof GameGlobal !== "undefined") GameGlobal.slalomState = state;
if (typeof globalThis !== "undefined") globalThis.slalomState = state;
function paint() {
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.fillStyle = "#f0f6ef";
  ctx.fillRect(0, 0, width, height);
  ctx.setTransform(scale * ratio, 0, 0, scale * ratio, ox * ratio, oy * ratio);
  targets = draw(ctx, m);
}
function resize() {
  const info = api.getWindowInfo ? api.getWindowInfo() : api.getSystemInfoSync();
  width = info.windowWidth || info.screenWidth;
  height = info.windowHeight || info.screenHeight;
  const safe = info.safeArea || {};
  const cap = api.getMenuButtonBoundingClientRect ? api.getMenuButtonBoundingClientRect() : null;
  const top = Math.max(safe.top || 0, cap && cap.bottom || 0) + 4;
  const bottom = Math.min(height, safe.bottom || height) - 4;
  const left = safe.left || 0, right = Math.min(width, safe.right || width);
  scale = Math.min((right - left) / W, (bottom - top) / H);
  ox = left + (right - left - W * scale) / 2;
  oy = top + (bottom - top - H * scale) / 2;
  ratio = Math.max(1, Math.min(3, info.pixelRatio || 1));
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  paint();
}
function clearInput() {
  held = null;
  buffer = null;
  pointer = null;
  pressedMenu = null;
}
function openCourse(id) {
  tt.startStage(id);
  m.course = getCourse(id);
  m.chapter = m.course.chapter;
  saved.current = id;
  persist();
  m.run = startRace();
  m.page = "brief";
}
function restart() {
  tt.startStage(m.course.id);
  m.run = startRace();
  m.page = "race";
  m.playing = false;
  credit = 0;
  clearInput();
}
function finish() {
  const r = m.run;
  clearInput();
  m.page = "result";
  tt.finishStage(r.status === "won", m.course.id);
  if (r.status === "won") {
    const id = m.course.id, old = saved.best[id];
    if (!old || r.time < old.time || r.time === old.time && r.precision > old.precision)
      saved.best[id] = { time: r.time, precision: r.precision, inputs: r.inputs.slice() };
    saved.current = Math.min(150, id + 1);
    m.doneCount = Object.keys(saved.best).length;
    persist();
  }
  log("结算");
}
function openReplay(inputs) {
  replayBack = m.page;
  prior = m.run;
  m.replayInputs = inputs.slice();
  m.run = startRace();
  m.playing = false;
  oneStep = false;
  m.page = "replay";
  credit = 0;
  clearInput();
}
function replayEnd() {
  return m.run.status === "won" || m.run.status === "lost" || m.run.status === "ready" && m.run.inputs.length >= m.replayInputs.length;
}
function startReplayMove() {
  if (m.run.status === "ready" && m.run.inputs.length < m.replayInputs.length)
    setEdge(m.run, m.replayInputs[m.run.inputs.length]);
}
function doAction(id) {
  if (id === "continue") openCourse(saved.current);
  else if (id === "home") {
    m.course = getCourse(saved.current);
    m.page = "home";
  } else if (id === "select") {
    m.chapter = m.course.chapter;
    m.page = "select";
  } else if (id.startsWith("chapter")) m.chapter = Number(id.slice(7));
  else if (id.startsWith("level")) openCourse(Number(id.slice(5)));
  else if (id === "start" || id === "restart") restart();
  else if (id === "next") openCourse(Math.min(150, m.course.id + 1));
  else if (id === "replay") openReplay(m.run.inputs);
  else if (id === "best") openReplay(saved.best[m.course.id].inputs);
  else if (id === "backReplay") {
    m.run = prior;
    m.playing = false;
    m.page = replayBack;
  } else if (id === "take") {
    tt.startStage(m.course.id);
    if (replayEnd()) {
      const count = Math.max(0, m.run.inputs.length - 1);
      m.run = startRace();
      for (let i = 0; i < count; i++) runEdge(m.run, m.course, m.replayInputs[i]);
    }
    m.page = "race";
    m.playing = false;
    clearInput();
  } else if (id === "play" || id === "step") {
    if (replayEnd()) m.run = startRace();
    if (id === "play") {
      m.playing = !m.playing;
      oneStep = false;
    } else {
      m.playing = true;
      oneStep = true;
    }
    if (m.playing) startReplayMove();
  }
  paint();
  log(id);
  schedule();
}
function followSegment() {
  if (m.page === "replay") {
    if (oneStep || replayEnd()) {
      m.playing = false;
      oneStep = false;
    } else if (m.playing) startReplayMove();
  } else if (m.run.status === "won" || m.run.status === "lost") {
    finish();
  } else if (buffer !== null || held !== null) {
    const next = buffer !== null ? buffer : held;
    buffer = null;
    setEdge(m.run, next);
  }
}
function active() {
  return !hidden && (m.page === "race" || m.page === "replay" && m.playing) && m.run.status === "moving";
}
var requestFrame = typeof requestAnimationFrame === "function" ? requestAnimationFrame : (cb) => setTimeout(() => cb(Date.now()), 16);
function schedule() {
  if (!active() || timer !== null) return;
  lastTime = null;
  timer = requestFrame(animate);
}
function animate(now) {
  timer = null;
  if (!active()) return;
  if (!Number.isFinite(now)) now = Date.now();
  const elapsed = lastTime === null ? 0 : Math.max(0, Math.min(80, now - lastTime));
  lastTime = now;
  credit += elapsed;
  while (active()) {
    const part = m.course.sectors[m.run.sector];
    const ms = 1e3 * part.length / (part.ice ? 59 : 52) / FRAMES * (1 + 0.16 * Math.abs(m.run.edge) + 18e-4 * Math.abs(m.run.vx));
    if (credit < ms) break;
    credit -= ms;
    tick(m.run, m.course);
    if (m.run.status !== "moving") {
      followSegment();
      log("读线点");
    }
  }
  paint();
  if (active()) timer = requestFrame(animate);
  else credit = 0;
}
function point(t) {
  return [(Number(t.clientX == null ? t.pageX : t.clientX) - ox) / scale, (Number(t.clientY == null ? t.pageY : t.clientY) - oy) / scale];
}
function locate(t) {
  const [x, y] = point(t);
  return targets.find((a) => x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h);
}
function pressEdge(edge) {
  held = edge;
  if (m.run.status === "ready") {
    setEdge(m.run, edge);
    credit = 0;
  } else if (m.run.status === "moving") buffer = edge;
  log("压刃");
  paint();
  schedule();
}
api.onTouchStart((e) => {
  if (pointer !== null) return;
  const t = (e.changedTouches || e.touches || [])[0];
  if (!t) return;
  const area = locate(t);
  if (!area) return;
  if (lastNavigation && Date.now() - lastNavigation.at < 220) {
    const [x, y] = point(t);
    if (Math.hypot(x - lastNavigation.x, y - lastNavigation.y) < 8) return;
  }
  pointer = t.identifier == null ? 0 : t.identifier;
  if (area.id.startsWith("edge")) pressEdge(Number(area.id.slice(4)));
  else pressedMenu = area.id;
});
if (api.onTouchMove) api.onTouchMove((e) => {
  if (pointer === null || pressedMenu !== null || m.page !== "race") return;
  const t = Array.from(e.changedTouches || e.touches || []).find((v) => (v.identifier == null ? 0 : v.identifier) === pointer);
  if (!t) return;
  const a = locate(t);
  if (a && a.id.startsWith("edge")) {
    const edge = Number(a.id.slice(4));
    if (edge !== held) pressEdge(edge);
  } else held = null;
});
function release(e) {
  if (pointer === null) return;
  const touches = Array.from(e.changedTouches || []);
  const t = touches.find((v) => (v.identifier == null ? 0 : v.identifier) === pointer);
  if (touches.length && !t) return;
  const action = pressedMenu;
  pointer = null;
  held = null;
  pressedMenu = null;
  if (action && t) {
    const area = locate(t);
    if (area && area.id === action) {
      const before = m.page;
      doAction(action);
      if (m.page !== before) {
        const [x, y] = point(t);
        lastNavigation = { x, y, at: Date.now() };
      }
    }
  }
}
api.onTouchEnd(release);
if (api.onTouchCancel) api.onTouchCancel(() => clearInput());
if (api.onHide) api.onHide(() => {
  hidden = true;
  clearInput();
});
if (api.onShow) api.onShow(() => {
  hidden = false;
  lastTime = null;
  resize();
  schedule();
});
if (api.onWindowResize) api.onWindowResize(resize);
resize();
log("雪场开放");
