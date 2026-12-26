var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// art.js
var require_art = __commonJS({
  "art.js"(exports, module) {
    var ink2 = "#092c32";
    var sea2 = "#123f47";
    var mint2 = "#a7e9d2";
    var paper2 = "#eef3df";
    var amber2 = "#ffba61";
    var orange2 = "#f77e4e";
    function tools2(ctx2) {
      function box2(x, y, w, h, c, r = 0, stroke) {
        r = Math.max(0, Math.min(r, w / 2, h / 2));
        ctx2.beginPath();
        ctx2.moveTo(x + r, y);
        ctx2.arcTo(x + w, y, x + w, y + h, r);
        ctx2.arcTo(x + w, y + h, x, y + h, r);
        ctx2.arcTo(x, y + h, x, y, r);
        ctx2.arcTo(x, y, x + w, y, r);
        ctx2.closePath();
        if (c) {
          ctx2.fillStyle = c;
          ctx2.fill();
        }
        if (stroke) {
          ctx2.strokeStyle = stroke;
          ctx2.lineWidth = 1;
          ctx2.stroke();
        }
      }
      function poly2(pts, c, stroke, width = 1) {
        ctx2.beginPath();
        ctx2.moveTo(pts[0][0], pts[0][1]);
        for (const p of pts.slice(1)) ctx2.lineTo(p[0], p[1]);
        if (c) {
          ctx2.closePath();
          ctx2.fillStyle = c;
          ctx2.fill();
        }
        if (stroke) {
          ctx2.strokeStyle = stroke;
          ctx2.lineWidth = width;
          ctx2.lineJoin = "round";
          ctx2.lineCap = "round";
          ctx2.stroke();
        }
      }
      function line2(x, y, xx, yy, c, w = 1) {
        poly2([[x, y], [xx, yy]], null, c, w);
      }
      function dot2(x, y, r, c) {
        ctx2.fillStyle = c;
        ctx2.beginPath();
        ctx2.arc(x, y, r, 0, Math.PI * 2);
        ctx2.fill();
      }
      function label2(str, x, y, size, c = paper2, weight = 500, align = "left") {
        ctx2.fillStyle = c;
        ctx2.textAlign = align;
        ctx2.textBaseline = "middle";
        ctx2.font = weight + " " + size + 'px "PingFang SC","Heiti SC",sans-serif';
        ctx2.fillText(String(str), x, y);
      }
      function wave2(x, y, s2, c) {
        poly2([[x, y], [x + s2 * 0.3, y], [x + s2 * 0.46, y - 1.8], [x + s2 * 0.62, y], [x + s2, y]], null, c, 1.3);
      }
      function bolt2(x, y, s2, c) {
        poly2([[x + 2 * s2, y - 6 * s2], [x - 3 * s2, y + s2], [x, y + s2], [x - 2 * s2, y + 6 * s2], [x + 4 * s2, y - s2], [x + s2, y - s2]], c);
      }
      function flag2(x, y, s2) {
        line2(x, y + 10 * s2, x, y - 11 * s2, paper2, 2 * s2);
        poly2([[x + s2, y - 11 * s2], [x + 11 * s2, y - 8 * s2], [x + s2, y - 4 * s2]], orange2);
        box2(x - 5 * s2, y + 8 * s2, 12 * s2, 3 * s2, mint2, 1);
      }
      function passenger2(x, y, s2, heavy) {
        dot2(x, y - 5 * s2, 3.8 * s2, "#79462f");
        dot2(x, y - 5.6 * s2, 2.7 * s2, "#ffdb99");
        box2(x - 4.5 * s2, y - 0.8 * s2, 9 * s2, 8 * s2, "#934b31", 2 * s2);
        box2(x - 3 * s2, y - 0.8 * s2, 6 * s2, 6 * s2, amber2, 1.5 * s2);
        if (heavy) {
          box2(x + 3 * s2, y + 2 * s2, 5 * s2, 5 * s2, orange2, 1 * s2);
          line2(x + 4 * s2, y + 1 * s2, x + 6 * s2, y + 1 * s2, ink2, 1 * s2);
        }
      }
      function rover2(x, y, s2, unit2) {
        ctx2.save();
        ctx2.translate(x, y);
        ctx2.scale(s2, s2);
        const hull = unit2 === 0 ? mint2 : amber2, shadow = unit2 === 0 ? "#488e88" : "#d38a45";
        box2(-12, -6, 24, 17, ink2, 6);
        box2(-10, 5, 6, 7, "#112e34", 2);
        box2(4, 5, 6, 7, "#112e34", 2);
        box2(-11, -6, 22, 14, shadow, 5);
        box2(-11, -8, 22, 13, hull, 5);
        box2(-7, -6, 14, 6, ink2, 2);
        dot2(-4, -3, 1.1, "#e6fcdf");
        dot2(4, -3, 1.1, "#e6fcdf");
        if (unit2 === 0) {
          box2(-4, 2, 8, 2, "#398481", 1);
          line2(-7, -9, -5, -12, ink2, 1.8);
          dot2(-5, -12, 1.6, orange2);
        } else {
          line2(4, 2, 8, -10, ink2, 2);
          line2(8, -10, 12, -7, ink2, 2);
          box2(-5, 2, 5, 2, "#a45c37", 1);
        }
        ctx2.restore();
      }
      function emblem2(x, y, s2 = 1) {
        ctx2.save();
        ctx2.translate(x, y);
        ctx2.scale(s2, s2);
        box2(-12, -12, 24, 24, mint2, 7);
        poly2([[-8, 4], [-3, 4], [0, -5], [3, 1], [8, 1]], null, ink2, 2.4);
        line2(2, 6, 8, 6, ink2, 2);
        ctx2.restore();
      }
      function harbor2(x, y, w, h) {
        ctx2.save();
        ctx2.translate(x, y);
        ctx2.scale(w / 320, h / 184);
        box2(0, 0, 320, 184, "#76c7bb", 15);
        ctx2.save();
        ctx2.clip();
        dot2(250, 38, 25, "#fee0a1");
        poly2([[0, 82], [47, 53], [79, 66], [124, 40], [173, 70], [219, 53], [278, 73], [320, 55], [320, 97], [0, 97]], "#589e9c");
        poly2([[0, 86], [52, 78], [87, 83], [139, 68], [186, 86], [222, 77], [277, 88], [320, 74], [320, 101], [0, 101]], "#337a80");
        box2(0, 93, 320, 97, "#34878a");
        box2(0, 100, 320, 2, "#aadbc4");
        for (let i = 0; i < 31; i++) wave2(i * 67 % 313, 105 + i * 13 % 76, 8 + i % 4 * 5, i % 2 ? "#71b6a9" : "#257579");
        poly2([[245, 105], [267, 96], [285, 98], [301, 93], [320, 99], [320, 112], [246, 112]], "#325e65");
        poly2([[274, 98], [279, 55], [290, 55], [296, 99]], "#f4e6bc");
        poly2([[277, 72], [280, 61], [291, 65], [293, 78]], "#e77853");
        box2(277, 49, 16, 8, ink2, 1);
        box2(280, 49, 10, 7, amber2, 1);
        poly2([[274, 48], [285, 39], [296, 48]], "#da744e");
        line2(285, 39, 285, 34, ink2, 1.6);
        poly2([[-8, 135], [169, 117], [246, 133], [58, 159], [-8, 153]], "#efdbac");
        poly2([[-8, 153], [58, 159], [246, 133], [246, 139], [55, 169], [-8, 162]], "#355459");
        for (const n of [24, 63, 102, 141, 180]) line2(n, 140 - (n - 24) * 0.12, n + 34, 151 - (n - 24) * 0.16, "#b49e7d", 1.3);
        for (const n of [25, 79, 139, 211]) {
          box2(n, 158 - (n - 25) * 0.149, 5, 16, ink2, 1);
        }
        ctx2.save();
        ctx2.translate(97, 101);
        ctx2.rotate(-0.07);
        box2(-53, 14, 109, 19, "#153a41", 9);
        for (const wx of [-35, 32]) {
          dot2(wx, 24, 14, ink2);
          dot2(wx, 24, 8, "#527477");
          dot2(wx, 24, 4, "#cde0c5");
        }
        box2(-58, -4, 119, 28, "#b76440", 11);
        box2(-59, -9, 118, 27, orange2, 11);
        box2(-48, -27, 91, 35, "#468c8c", 13);
        box2(-47, -33, 88, 36, "#b7e7cf", 13);
        box2(-39, -27, 61, 21, ink2, 9);
        box2(-35, -24, 53, 12, "#35626c", 6);
        box2(-29, -18, 10, 4, paper2, 2);
        box2(-3, -18, 10, 4, paper2, 2);
        box2(27, -21, 8, 13, "#73b5a8", 3);
        box2(-41, 6, 31, 4, "#773d32", 2);
        box2(34, 1, 14, 6, "#ffe5aa", 3);
        box2(-16, -38, 23, 7, "#e8b463", 3);
        box2(-11, -42, 12, 6, orange2, 3);
        line2(-33, -31, -36, -45, ink2, 2);
        dot2(-36, -46, 3, amber2);
        ctx2.restore();
        box2(12, 129, 7, 32, "#29555a", 2);
        box2(9, 129, 13, 5, "#e1c89e", 2);
        poly2([[16, 136], [34, 143], [46, 142], [61, 132]], null, ink2, 1.8);
        ctx2.restore();
        ctx2.restore();
      }
      return { box: box2, poly: poly2, line: line2, dot: dot2, label: label2, wave: wave2, bolt: bolt2, flag: flag2, passenger: passenger2, rover: rover2, emblem: emblem2, harbor: harbor2 };
    }
    module.exports = { tools: tools2, ink: ink2, sea: sea2, mint: mint2, paper: paper2, amber: amber2, orange: orange2 };
  }
});

// rules.js
var require_rules = __commonJS({
  "rules.js"(exports, module) {
    var chapters2 = [
      ["晨雾码头", "认识接驳车，沿栈道接人返港。"],
      ["双车交班", "重装客占两席，桥务车可分担一名轻装客。"],
      ["断栈外湾", "桥务车靠近桥位后，点虚线格架桥。"],
      ["潮汐船坞", "奇数回合低潮，偶数回合潮门禁止进入。"],
      ["双峡巡航", "两条水道共用一座桥，双车过岸再移桥。"],
      ["灯塔末航", "在潮门与双峡间，护送最后一批旅客。"]
    ];
    function initial2(level) {
      return {
        turn: 1,
        ap: level.ap,
        pos: level.starts.slice(),
        aboard: level.people.map(() => -1),
        bridge: -1,
        status: "play"
      };
    }
    function neighbors2(level, cell) {
      const x = cell % level.w, y = Math.floor(cell / level.w), ns = [];
      if (x > 0) ns.push(cell - 1);
      if (x + 1 < level.w) ns.push(cell + 1);
      if (y > 0) ns.push(cell - level.w);
      if (y + 1 < level.h) ns.push(cell + level.w);
      return ns;
    }
    function load2(level, s2, unit2) {
      return s2.aboard.reduce((v, role, i) => v + (role === unit2 ? level.people[i][1] : 0), 0);
    }
    function waiting2(level, s2, unit2) {
      return level.people.findIndex((p, i) => p[0] === s2.pos[unit2] && s2.aboard[i] === -1);
    }
    function passage(level, s2, to) {
      const c = level.map[to];
      return c === "." || c === "t" && s2.turn % 2 === 1 || c === "+" && s2.bridge === to;
    }
    function obstruction2(level, s2, a) {
      if (s2.status !== "play") return "这班调度已经结束";
      if (a.kind === "end") return "";
      if (!s2.ap) return "行动点用完了，点「交班」开启下一回合";
      const u = a.unit;
      if (!Number.isInteger(u) || !Number.isInteger(s2.pos[u])) return "请选择一台在岗车辆";
      if (a.kind === "board") {
        const i = waiting2(level, s2, u);
        if (i < 0) return "请先行驶到旅客所在格";
        return load2(level, s2, u) + level.people[i][1] > (u === 0 ? 2 : 1) ? "座位不足，请换接驳车或先回港" : "";
      }
      if (!neighbors2(level, s2.pos[u]).includes(a.to)) return "每次只能走到上下左右相邻的一格";
      if (a.kind === "bridge") {
        if (u !== 1 || level.map[a.to] !== "+") return "桥务车可在相邻虚线桥位架桥";
        if (s2.bridge === a.to) return "便桥已在此处";
        if (s2.pos.includes(s2.bridge)) return "先让桥上的车辆驶离，再移动便桥";
        return "";
      }
      if (a.kind !== "move") return "未知行动";
      if (level.map[a.to] === "t" && s2.turn % 2 === 0) return "潮门已关闭，交班到低潮时可以进入";
      if (level.map[a.to] === "+" && s2.bridge !== a.to) return "桥务车须先在这里架桥";
      return passage(level, s2, a.to) ? "" : "深水不能通行";
    }
    function apply2(level, s2, a) {
      if (obstruction2(level, s2, a)) return null;
      const n = { ...s2, pos: s2.pos.slice(), aboard: s2.aboard.slice() };
      if (a.kind === "end") {
        if (n.turn >= level.limit) n.status = "lost";
        else {
          n.turn++;
          n.ap = level.ap;
        }
        return n;
      }
      n.ap--;
      if (a.kind === "bridge") n.bridge = a.to;
      if (a.kind === "board") n.aboard[waiting2(level, s2, a.unit)] = a.unit;
      if (a.kind === "move") {
        n.pos[a.unit] = a.to;
        if (a.to === level.dock) n.aboard = n.aboard.map((v) => v === a.unit ? -2 : v);
      }
      if (n.aboard.every((v) => v === -2)) n.status = "won";
      else if (!n.ap && n.turn === level.limit) n.status = "lost";
      return n;
    }
    function restore2(level, actions) {
      let s2 = initial2(level);
      for (const action of actions) {
        if (!action || !(s2 = apply2(level, s2, action))) return null;
      }
      return s2;
    }
    module.exports = { chapters: chapters2, initial: initial2, neighbors: neighbors2, load: load2, waiting: waiting2, passage, obstruction: obstruction2, apply: apply2, restore: restore2 };
  }
});

// levels.js
var require_levels = __commonJS({
  "levels.js"(exports, module) {
    module.exports = [
      { "id": 1, "w": 5, "h": 4, "map": "~~~~~~...~~...~~~..~", "starts": [11], "dock": 8, "people": [[12, 1]], "ap": 3, "limit": 3 },
      { "id": 2, "w": 5, "h": 4, "ap": 3, "limit": 4, "starts": [2], "dock": 16, "people": [[12, 1]], "map": ".~..~.~~......~~...~" },
      { "id": 3, "w": 5, "h": 4, "ap": 3, "limit": 3, "starts": [15], "dock": 3, "people": [[16, 1]], "map": "....~..~~~.~.......~" },
      { "id": 4, "w": 5, "h": 5, "ap": 3, "limit": 5, "starts": [3], "dock": 20, "people": [[1, 1]], "map": ".......~.~.~...~~~......~" },
      { "id": 5, "w": 5, "h": 4, "ap": 3, "limit": 3, "starts": [13], "dock": 0, "people": [[2, 1]], "map": "....~..~....~.~.~..." },
      { "id": 6, "w": 5, "h": 5, "ap": 3, "limit": 4, "starts": [24], "dock": 0, "people": [[14, 1]], "map": ".~....~~~...~........~..." },
      { "id": 7, "w": 5, "h": 5, "ap": 4, "limit": 3, "starts": [11], "dock": 4, "people": [[8, 1]], "map": ".~........~...~~......~~." },
      { "id": 8, "w": 5, "h": 4, "ap": 4, "limit": 5, "starts": [2], "dock": 15, "people": [[14, 1]], "map": "~.......~..~~.....~." },
      { "id": 9, "w": 5, "h": 5, "ap": 5, "limit": 4, "starts": [8], "dock": 20, "people": [[18, 1], [23, 1]], "map": "..~.~~...~..~~..~........" },
      { "id": 10, "w": 5, "h": 4, "ap": 5, "limit": 3, "starts": [2], "dock": 15, "people": [[0, 1], [1, 1]], "map": "...~~..~.~..~.~....." },
      { "id": 11, "w": 5, "h": 4, "ap": 5, "limit": 3, "starts": [7], "dock": 15, "people": [[1, 1], [17, 1]], "map": "~.~..~....~.~.....~." },
      { "id": 12, "w": 5, "h": 5, "ap": 4, "limit": 3, "starts": [19], "dock": 1, "people": [[20, 1], [10, 1]], "map": "~....~.~.~..~.~......~~.." },
      { "id": 13, "w": 5, "h": 4, "ap": 4, "limit": 4, "starts": [16], "dock": 4, "people": [[3, 1], [9, 1]], "map": "~~~........~..~..~.~" },
      { "id": 14, "w": 5, "h": 5, "ap": 5, "limit": 4, "starts": [23], "dock": 0, "people": [[16, 1], [2, 1]], "map": "......~.~~~....~..~.~~~.." },
      { "id": 15, "w": 5, "h": 5, "ap": 5, "limit": 4, "starts": [10], "dock": 4, "people": [[22, 1], [3, 1]], "map": ".......~.~..~..~~......~." },
      { "id": 16, "w": 5, "h": 4, "ap": 5, "limit": 4, "starts": [2], "dock": 19, "people": [[8, 1], [11, 1]], "map": ".~..~..~.....~.~...." },
      { "id": 17, "w": 5, "h": 5, "ap": 4, "limit": 4, "starts": [4], "dock": 20, "people": [[8, 1], [7, 1]], "map": "~.....~..~.~.........~~~." },
      { "id": 18, "w": 5, "h": 4, "ap": 4, "limit": 3, "starts": [1], "dock": 14, "people": [[13, 1], [7, 1]], "map": "....~....~~....~..~~" },
      { "id": 19, "w": 5, "h": 5, "ap": 4, "limit": 4, "starts": [16], "dock": 4, "people": [[21, 1], [17, 1]], "map": "~....~~......~~.....~.~~." },
      { "id": 20, "w": 5, "h": 5, "ap": 5, "limit": 4, "starts": [0], "dock": 19, "people": [[21, 1], [10, 1]], "map": "..~..~........~~....~.~~~" },
      { "id": 21, "w": 5, "h": 4, "ap": 5, "limit": 4, "starts": [1], "dock": 19, "people": [[18, 1], [8, 1]], "map": "..~~~......~~~.~...." },
      { "id": 22, "w": 5, "h": 5, "ap": 4, "limit": 5, "starts": [12], "dock": 24, "people": [[2, 1], [19, 1]], "map": "~....~.~~~......~~...~~.." },
      { "id": 23, "w": 5, "h": 4, "ap": 4, "limit": 4, "starts": [15], "dock": 3, "people": [[18, 1], [17, 1]], "map": "..~.~.~~.~....~.~..~" },
      { "id": 24, "w": 5, "h": 4, "ap": 4, "limit": 3, "starts": [3], "dock": 15, "people": [[13, 1], [18, 1]], "map": "......~~~.~......~.." },
      { "id": 25, "w": 5, "h": 5, "ap": 5, "limit": 6, "starts": [1], "dock": 24, "people": [[15, 1], [3, 1]], "map": ".......~....~~...~.~~...." },
      { "id": 26, "w": 6, "h": 4, "ap": 5, "limit": 6, "starts": [14, 18], "dock": 5, "people": [[7, 2], [21, 1]], "map": "......~.~.~~~..~.......~" },
      { "id": 27, "w": 6, "h": 5, "ap": 4, "limit": 6, "starts": [5, 19], "dock": 24, "people": [[14, 2], [16, 1]], "map": "~..~~...~~~.~..........~..~..." },
      { "id": 28, "w": 6, "h": 5, "ap": 4, "limit": 6, "starts": [11, 13], "dock": 18, "people": [[25, 2], [14, 1]], "map": "..~~....~.......~~.~....~..~~." },
      { "id": 29, "w": 6, "h": 4, "ap": 4, "limit": 5, "starts": [14, 12], "dock": 5, "people": [[4, 2], [19, 1]], "map": "~.~~.....~.~.~...~...~.." },
      { "id": 30, "w": 6, "h": 5, "ap": 5, "limit": 4, "starts": [2, 12], "dock": 29, "people": [[3, 2], [20, 1]], "map": "....~~~..~.~......~...~.~..~~." },
      { "id": 31, "w": 6, "h": 4, "ap": 5, "limit": 6, "starts": [11, 5], "dock": 0, "people": [[4, 2], [3, 1]], "map": "..~...~.~~..~.....~~~.~." },
      { "id": 32, "w": 6, "h": 4, "ap": 5, "limit": 6, "starts": [23, 10], "dock": 0, "people": [[11, 2], [17, 1]], "map": ".~~....~.~...~.......~.." },
      { "id": 33, "w": 6, "h": 5, "ap": 4, "limit": 4, "starts": [25, 7], "dock": 4, "people": [[20, 2], [15, 1]], "map": ".....~~.~...~..........~....~~" },
      { "id": 34, "w": 6, "h": 4, "ap": 4, "limit": 6, "starts": [23, 20], "dock": 0, "people": [[6, 2], [16, 1]], "map": ".~.......~.~.~.......~~." },
      { "id": 35, "w": 6, "h": 5, "ap": 5, "limit": 4, "starts": [8, 12], "dock": 24, "people": [[13, 2], [20, 1]], "map": "~..~..~....~..~.~....~...~...~" },
      { "id": 36, "w": 6, "h": 5, "ap": 5, "limit": 5, "starts": [3, 29], "dock": 24, "people": [[27, 2], [8, 1]], "map": ".....~~.....~.~.~..~~.~.....~." },
      { "id": 37, "w": 6, "h": 4, "ap": 5, "limit": 5, "starts": [17, 9], "dock": 0, "people": [[14, 2], [11, 1]], "map": "...~........~..~..~~.~~~" },
      { "id": 38, "w": 6, "h": 5, "ap": 4, "limit": 6, "starts": [19, 11], "dock": 4, "people": [[29, 2], [3, 1]], "map": "..~..~..~.......~~..~...~~~.~." },
      { "id": 39, "w": 6, "h": 4, "ap": 4, "limit": 5, "starts": [4, 3], "dock": 18, "people": [[16, 2], [8, 1]], "map": "~~~..~....~~.~...~..~..." },
      { "id": 40, "w": 6, "h": 5, "ap": 4, "limit": 7, "starts": [4, 27], "dock": 24, "people": [[21, 2], [10, 1]], "map": "~.~~....~...~...~.~~~..~.....~" },
      { "id": 41, "w": 6, "h": 5, "ap": 5, "limit": 7, "starts": [18, 17], "dock": 5, "people": [[3, 2], [6, 1]], "map": ".~..~.....~..~..........~~...~" },
      { "id": 42, "w": 6, "h": 4, "ap": 5, "limit": 4, "starts": [11, 9], "dock": 18, "people": [[0, 2], [20, 1]], "map": ".~..........~.~.~....~~." },
      { "id": 43, "w": 6, "h": 5, "ap": 4, "limit": 7, "starts": [9, 11], "dock": 25, "people": [[10, 2], [6, 1]], "map": "~..~..........~~...~...~~....~" },
      { "id": 44, "w": 6, "h": 4, "ap": 4, "limit": 6, "starts": [17, 2], "dock": 0, "people": [[23, 2], [10, 1]], "map": ".....~.~....~..~~.~.~..." },
      { "id": 45, "w": 6, "h": 4, "ap": 4, "limit": 5, "starts": [3, 15], "dock": 18, "people": [[14, 2], [17, 1]], "map": "..~..~.~~~.~.~.........." },
      { "id": 46, "w": 6, "h": 5, "ap": 5, "limit": 6, "starts": [25, 20], "dock": 4, "people": [[23, 2], [26, 1]], "map": "..~..~....~~.~.....~.~~.~..~.." },
      { "id": 47, "w": 6, "h": 4, "ap": 5, "limit": 6, "starts": [21, 23], "dock": 0, "people": [[5, 2], [13, 1]], "map": "..~....~~..~....~.~~~..." },
      { "id": 48, "w": 6, "h": 5, "ap": 4, "limit": 7, "starts": [12, 6], "dock": 28, "people": [[2, 2], [26, 1]], "map": ".~...~...~....~~.~..~..~~~...~" },
      { "id": 49, "w": 6, "h": 5, "ap": 4, "limit": 8, "starts": [15, 23], "dock": 24, "people": [[6, 2], [0, 1]], "map": ".....~....~~~........~.....~.~" },
      { "id": 50, "w": 6, "h": 4, "ap": 4, "limit": 5, "starts": [23, 14], "dock": 0, "people": [[6, 2], [13, 1]], "map": "..~....~~~~....~........" },
      { "id": 51, "w": 7, "h": 5, "ap": 6, "limit": 7, "starts": [21, 30], "dock": 6, "people": [[34, 1], [25, 1], [33, 1]], "map": ".~.~......+.~~~.~~.~....~.~.~..~..." },
      { "id": 52, "w": 6, "h": 5, "ap": 5, "limit": 6, "starts": [2, 18], "dock": 28, "people": [[8, 2], [16, 1]], "map": "...+.~~..~.~.~.+.....~.~~~~~.~" },
      { "id": 53, "w": 6, "h": 5, "ap": 5, "limit": 6, "starts": [6, 19], "dock": 23, "people": [[12, 2], [8, 1]], "map": "..~~~~...+....~~~.~.~~..~..+.~" },
      { "id": 54, "w": 7, "h": 4, "ap": 5, "limit": 5, "starts": [15, 22], "dock": 6, "people": [[16, 1], [18, 1], [27, 1]], "map": "~.~~~~.~..~.~....+...~..~.~." },
      { "id": 55, "w": 6, "h": 4, "ap": 4, "limit": 5, "starts": [6, 14], "dock": 23, "people": [[16, 2], [10, 1]], "map": "~.~~.~...+.~...~.~.~.+.." },
      { "id": 56, "w": 7, "h": 5, "ap": 4, "limit": 7, "starts": [23, 8], "dock": 6, "people": [[18, 2], [15, 1]], "map": "~..+.....~~.~~...~.~~~..+...~..~.~~" },
      { "id": 57, "w": 7, "h": 5, "ap": 4, "limit": 7, "starts": [7, 14], "dock": 33, "people": [[29, 1], [1, 1], [26, 1]], "map": "...~.....~~......~~~.~.~~~..~..+..~" },
      { "id": 58, "w": 6, "h": 5, "ap": 6, "limit": 4, "starts": [20, 19], "dock": 5, "people": [[4, 2], [26, 1]], "map": "...+..~..~.~~~.~..~..+..~..~~~" },
      { "id": 59, "w": 7, "h": 4, "ap": 6, "limit": 5, "starts": [15, 8], "dock": 6, "people": [[12, 2], [22, 1]], "map": "..~~~..~..+..~~..~...~..+.~~" },
      { "id": 60, "w": 6, "h": 4, "ap": 6, "limit": 5, "starts": [0, 14], "dock": 17, "people": [[16, 1], [2, 1], [4, 1]], "map": "...+..~.~~~....~..~.~~~~" },
      { "id": 61, "w": 7, "h": 5, "ap": 5, "limit": 6, "starts": [9, 16], "dock": 34, "people": [[8, 2], [7, 1]], "map": "...~~~....~...~..+.~.~~.~~~.~..+..." },
      { "id": 62, "w": 7, "h": 5, "ap": 5, "limit": 6, "starts": [29, 23], "dock": 6, "people": [[25, 2], [30, 1]], "map": "~.~~~~....+...~..~....~.+.~....~.~." },
      { "id": 63, "w": 6, "h": 5, "ap": 5, "limit": 5, "starts": [12, 6], "dock": 29, "people": [[8, 1], [20, 1], [10, 1]], "map": ".~~~~~.~.~.....+...~.~.~.~~~.." },
      { "id": 64, "w": 7, "h": 4, "ap": 4, "limit": 9, "starts": [9, 7], "dock": 6, "people": [[22, 2], [19, 1]], "map": "~~.+....~.~~...~.+..~...~.~~" },
      { "id": 65, "w": 6, "h": 4, "ap": 4, "limit": 7, "starts": [8, 19], "dock": 22, "people": [[16, 2], [6, 1]], "map": "...~~..~.+....~~.~~..+.~" },
      { "id": 66, "w": 6, "h": 4, "ap": 4, "limit": 5, "starts": [19, 1], "dock": 11, "people": [[16, 1], [14, 1], [12, 1]], "map": "..~~~~~.~~~....+..~..~.." },
      { "id": 67, "w": 7, "h": 5, "ap": 6, "limit": 5, "starts": [16, 14], "dock": 6, "people": [[8, 2], [18, 1]], "map": "~..+.....~~.~....+..~...~...~~.~~~." },
      { "id": 68, "w": 6, "h": 5, "ap": 6, "limit": 4, "starts": [20, 0], "dock": 11, "people": [[8, 2], [6, 1]], "map": "...~~~.~.+...~.~~.~~.~~.~..+.." },
      { "id": 69, "w": 7, "h": 4, "ap": 6, "limit": 5, "starts": [2, 16], "dock": 26, "people": [[9, 1], [7, 1], [1, 1]], "map": "...+.~..~.~...~~.~..~~~.~..~" },
      { "id": 70, "w": 7, "h": 4, "ap": 5, "limit": 6, "starts": [8, 22], "dock": 26, "people": [[19, 2], [7, 1]], "map": "~~~~~~~...+....~.~...~..+..~" },
      { "id": 71, "w": 6, "h": 4, "ap": 5, "limit": 5, "starts": [19, 13], "dock": 4, "people": [[12, 2], [2, 1]], "map": "...+.~.~.~.~...+.~~.~~.." },
      { "id": 72, "w": 7, "h": 5, "ap": 5, "limit": 7, "starts": [16, 28], "dock": 34, "people": [[7, 1], [5, 1], [1, 1]], "map": "...~..~...+..~~~.~..~~~.~......~~~." },
      { "id": 73, "w": 6, "h": 5, "ap": 4, "limit": 7, "starts": [25, 2], "dock": 5, "people": [[12, 2], [7, 1]], "map": "~~.+.....~~..~.~~.~..+..~..~~." },
      { "id": 74, "w": 5, "h": 4, "ap": 4, "limit": 6, "starts": [10, 6], "dock": 19, "people": [[5, 2], [18, 1]], "map": "~~~~~..+...~~~...+.." },
      { "id": 75, "w": 6, "h": 4, "ap": 6, "limit": 5, "starts": [19, 7], "dock": 5, "people": [[12, 1], [1, 1], [13, 1]], "map": "~.~~~.~.~~~...+.~.~.~..." },
      { "id": 76, "w": 5, "h": 5, "ap": 6, "limit": 7, "starts": [11, 16], "dock": 24, "people": [[8, 2], [10, 1]], "map": "~.~~~~t+....~.t~.+.t~.~~." },
      { "id": 77, "w": 6, "h": 6, "ap": 6, "limit": 7, "starts": [0, 18], "dock": 35, "people": [[10, 2], [31, 1]], "map": "..+..t~.~~.~~.~..~..+.t~t~~.~~..~..." },
      { "id": 78, "w": 6, "h": 6, "ap": 5, "limit": 7, "starts": [31, 13], "dock": 5, "people": [[33, 1], [23, 1], [24, 1]], "map": "~~~~t.t.~~.t..~~~.t.~.....~.~~~.+..." },
      { "id": 79, "w": 5, "h": 6, "ap": 5, "limit": 5, "starts": [0, 16], "dock": 28, "people": [[11, 2], [6, 1]], "map": "..~..~.+.~~.~.~t.+t.t.~.~~~~.~" },
      { "id": 80, "w": 6, "h": 5, "ap": 5, "limit": 5, "starts": [25, 19], "dock": 11, "people": [[1, 2], [13, 1]], "map": "~.~.~~~.~.~.~.+...t.~~~t~.+..." },
      { "id": 81, "w": 5, "h": 5, "ap": 4, "limit": 5, "starts": [16, 1], "dock": 3, "people": [[21, 1], [13, 1], [0, 1]], "map": "..+.~~.~.~~t~.~~.~.~~.~tt" },
      { "id": 82, "w": 6, "h": 6, "ap": 4, "limit": 8, "starts": [0, 24], "dock": 35, "people": [[29, 2], [13, 1]], "map": ".~~t~~.~~..~..+.tt~.~~.t..~.....+.~." },
      { "id": 83, "w": 6, "h": 6, "ap": 4, "limit": 8, "starts": [12, 18], "dock": 35, "people": [[25, 2], [19, 1]], "map": "~.~~..~.~.~t..+.~...~.t...+.~t.~~t~." },
      { "id": 84, "w": 5, "h": 6, "ap": 6, "limit": 5, "starts": [0, 21], "dock": 29, "people": [[24, 1], [11, 1], [23, 1]], "map": "..~~~~.~t.~.+.~..~t~~.~....~~." },
      { "id": 85, "w": 6, "h": 5, "ap": 6, "limit": 6, "starts": [19, 13], "dock": 4, "people": [[7, 2], [29, 1]], "map": "tt~..~~.+.~~~.~.t...+.~.~~~~t." },
      { "id": 86, "w": 5, "h": 5, "ap": 6, "limit": 8, "starts": [15, 20], "dock": 3, "people": [[14, 2], [18, 1]], "map": "~~~.~.t+tt.~~~..~~....+t~" },
      { "id": 87, "w": 5, "h": 6, "ap": 5, "limit": 5, "starts": [1, 26], "dock": 24, "people": [[21, 1], [19, 1], [14, 1]], "map": "~.~.~..~.~~.~...t~~.~.+t.~.~~~" },
      { "id": 88, "w": 6, "h": 6, "ap": 5, "limit": 7, "starts": [19, 0], "dock": 4, "people": [[31, 2], [12, 1]], "map": ".t+..~t~~~.~..~.t.~.+...~.~.~...~.~." },
      { "id": 89, "w": 5, "h": 6, "ap": 5, "limit": 6, "starts": [5, 21], "dock": 29, "people": [[23, 2], [20, 1]], "map": "~.~t~..+...~~t~.~~.~..~.~~t+.." },
      { "id": 90, "w": 6, "h": 5, "ap": 4, "limit": 11, "starts": [12, 24], "dock": 29, "people": [[1, 1], [21, 1], [18, 1]], "map": "~.+..~..~~.~.~~~.~..~..t.~~t~." },
      { "id": 91, "w": 6, "h": 5, "ap": 4, "limit": 12, "starts": [7, 24], "dock": 23, "people": [[27, 2], [18, 1]], "map": "~~~...~.+t~tt.~.~..~~.~...+.~~" },
      { "id": 92, "w": 5, "h": 5, "ap": 4, "limit": 7, "starts": [15, 6], "dock": 3, "people": [[19, 2], [16, 1]], "map": "~t~.~~.~.~.t+....~..~.+.~" },
      { "id": 93, "w": 6, "h": 6, "ap": 6, "limit": 7, "starts": [31, 30], "dock": 11, "people": [[22, 1], [19, 1], [0, 1]], "map": ".~~..~t~~t....+.~.~.~~.t~.~.t...~~~." },
      { "id": 94, "w": 5, "h": 6, "ap": 6, "limit": 7, "starts": [1, 0], "dock": 24, "people": [[15, 2], [11, 1]], "map": "..+.~~.~.~~.~t..t~.~t.+..~~~t~" },
      { "id": 95, "w": 5, "h": 5, "ap": 6, "limit": 6, "starts": [10, 1], "dock": 4, "people": [[14, 2], [11, 1]], "map": "~.~~...~~...+t.~.~t~~.+.~" },
      { "id": 96, "w": 6, "h": 5, "ap": 5, "limit": 8, "starts": [6, 25], "dock": 29, "people": [[4, 1], [19, 1], [7, 1]], "map": "~t~.....~~~t~.~~..~.+.~t~.~..." },
      { "id": 97, "w": 5, "h": 5, "ap": 5, "limit": 5, "starts": [16, 6], "dock": 3, "people": [[1, 2], [0, 1]], "map": "..~.~~.+.~~.~.tt.+t.~~~.~" },
      { "id": 98, "w": 6, "h": 6, "ap": 4, "limit": 9, "starts": [25, 24], "dock": 11, "people": [[29, 2], [3, 1]], "map": "..+..~t~~....~~~..t.+.....~~t.~.~~t~" },
      { "id": 99, "w": 6, "h": 6, "ap": 4, "limit": 10, "starts": [30, 24], "dock": 5, "people": [[23, 1], [9, 1], [31, 1]], "map": "~~~.~.t.~....~~~~t..~....~~~t~..+.t~" },
      { "id": 100, "w": 5, "h": 5, "ap": 4, "limit": 10, "starts": [15, 0], "dock": 9, "people": [[5, 2], [20, 1]], "map": ".~~~~..+..~t~~..t+...~~.." },
      { "id": 101, "w": 8, "h": 5, "ap": 6, "limit": 7, "starts": [0, 33], "dock": 31, "people": [[20, 2], [14, 1], [22, 1]], "map": ".~~.~~.~..+.~~.~~.~..+..~.~.~~....+.~~.~" },
      { "id": 102, "w": 8, "h": 5, "ap": 4, "limit": 8, "starts": [33, 25], "dock": 7, "people": [[38, 1], [30, 1], [23, 1]], "map": "..~~~~~.~.~..+..~.+..~~.~.~.~~..~.~..+.~" },
      { "id": 103, "w": 8, "h": 5, "ap": 5, "limit": 9, "starts": [8, 24], "dock": 31, "people": [[20, 2], [12, 1], [6, 1]], "map": "..+..~.~..~~.+.~~.+..~.~..~~.~..~~~~.+.~" },
      { "id": 104, "w": 8, "h": 5, "ap": 6, "limit": 8, "starts": [24, 25], "dock": 7, "people": [[8, 2], [33, 1], [31, 1]], "map": "~.~.~~....+..~..~.~.~~~...+..+..~.~~.~~~" },
      { "id": 105, "w": 8, "h": 5, "ap": 4, "limit": 9, "starts": [33, 0], "dock": 15, "people": [[31, 1], [25, 1], [16, 1]], "map": "..~~.~~~.~~~.~....~..+..~.~~.~..~.+..+.~" },
      { "id": 106, "w": 8, "h": 5, "ap": 5, "limit": 8, "starts": [1, 9], "dock": 38, "people": [[4, 2], [23, 1], [14, 1]], "map": "~.+..~~...~~.+..~.+..~..~.~.~~.~~.~..+.~" },
      { "id": 107, "w": 8, "h": 5, "ap": 4, "limit": 10, "starts": [1, 8], "dock": 38, "people": [[27, 2], [30, 1], [22, 1]], "map": "~.~~.+.~..+..~...~~..~.~..+.~~.~~~~.~~.~" },
      { "id": 108, "w": 8, "h": 5, "ap": 5, "limit": 8, "starts": [33, 32], "dock": 7, "people": [[30, 1], [22, 1], [19, 1]], "map": "~~~..+....~~.~..~.+..~.~~.~~.+....~~~~~~" },
      { "id": 109, "w": 8, "h": 5, "ap": 6, "limit": 8, "starts": [24, 25], "dock": 7, "people": [[9, 2], [16, 1], [31, 1]], "map": "..+.~~~.~.~..~~...~~.+....+..~~.~~~~.+.." },
      { "id": 110, "w": 8, "h": 5, "ap": 4, "limit": 10, "starts": [25, 16], "dock": 7, "people": [[23, 2], [24, 1], [15, 1]], "map": "~.~~~~~.~.~..+....+..~~...~.~~..~.+.~~.~" },
      { "id": 111, "w": 8, "h": 5, "ap": 5, "limit": 8, "starts": [33, 9], "dock": 15, "people": [[38, 1], [17, 1], [24, 1]], "map": "~.+..~~~~.~~.+....~~.~~..~~..~~...~~.+.." },
      { "id": 112, "w": 8, "h": 5, "ap": 6, "limit": 9, "starts": [33, 32], "dock": 7, "people": [[11, 2], [12, 1], [22, 1]], "map": "~~~~.~~...+..~~.~.~~.+..~.~~.~~...+..+.." },
      { "id": 113, "w": 8, "h": 5, "ap": 5, "limit": 8, "starts": [0, 16], "dock": 23, "people": [[1, 2], [12, 1], [6, 1]], "map": "..+..~...~~..~....+..+..~.~.~~.~~~~~~~~~" },
      { "id": 114, "w": 8, "h": 5, "ap": 6, "limit": 6, "starts": [8, 16], "dock": 39, "people": [[15, 1], [36, 1], [24, 1]], "map": "~~~~~~~~.~~..~~...~..+....+..~...~~~.+.." },
      { "id": 115, "w": 8, "h": 5, "ap": 4, "limit": 11, "starts": [24, 33], "dock": 7, "people": [[15, 2], [25, 1], [22, 1]], "map": "~~~~.+....+..~...~~~.~.~..~~.+.~..+..~~~" },
      { "id": 116, "w": 8, "h": 5, "ap": 5, "limit": 10, "starts": [24, 1], "dock": 7, "people": [[30, 2], [16, 1], [15, 1]], "map": "..+.~~~...~.~~~...+..~~..~~~.~..~~~..+.~" },
      { "id": 117, "w": 8, "h": 5, "ap": 6, "limit": 4, "starts": [25, 1], "dock": 7, "people": [[9, 1], [8, 1], [6, 1]], "map": "~.~..+....+.~~~.~.~..~~...~~.+...~~~~~.~" },
      { "id": 118, "w": 8, "h": 5, "ap": 4, "limit": 11, "starts": [32, 25], "dock": 7, "people": [[6, 2], [8, 1], [30, 1]], "map": "~~~~.~...~~~.~.~..+..+.~~.~.~~.~..+..+.." },
      { "id": 119, "w": 8, "h": 5, "ap": 5, "limit": 11, "starts": [16, 9], "dock": 7, "people": [[32, 2], [30, 1], [31, 1]], "map": "~~~~.+..~.+..~.~..~..~.~~.+.~~....~~~~.~" },
      { "id": 120, "w": 8, "h": 5, "ap": 4, "limit": 9, "starts": [17, 16], "dock": 7, "people": [[28, 1], [31, 1], [35, 1]], "map": ".~~~~~~..~~..+....~..~~.~.~~.+....+..~~~" },
      { "id": 121, "w": 8, "h": 5, "ap": 5, "limit": 9, "starts": [8, 16], "dock": 38, "people": [[36, 2], [30, 1], [23, 1]], "map": "..+.~~~~.~~..+....~~.~~.~.+..+..~.~~.~.~" },
      { "id": 122, "w": 8, "h": 6, "ap": 6, "limit": 8, "starts": [17, 32], "dock": 47, "people": [[4, 2], [46, 1], [31, 1]], "map": "..~~.~.~~.+..~.~..~~.+..~.~~.~~...+..~~..~~..~.." },
      { "id": 123, "w": 8, "h": 6, "ap": 4, "limit": 7, "starts": [40, 9], "dock": 6, "people": [[19, 1], [11, 1], [41, 1]], "map": "..~~.~.~~.~..~....+..+.~~.~.~~.~~.~..+.~..~~~~.~" },
      { "id": 124, "w": 8, "h": 6, "ap": 5, "limit": 10, "starts": [16, 40], "dock": 7, "people": [[28, 2], [38, 1], [14, 1]], "map": ".~~~.~...~~~.+.~..~~.~..~.+..~.~..~.~~.~..+..+.~" },
      { "id": 125, "w": 8, "h": 6, "ap": 6, "limit": 7, "starts": [9, 33], "dock": 39, "people": [[7, 2], [35, 1], [30, 1]], "map": "~.+..~....~.~~.~.~~..~.~.~~.~~.~..+..+...~~~.~.~" },
      { "id": 126, "w": 8, "h": 6, "ap": 4, "limit": 11, "starts": [8, 9], "dock": 46, "people": [[3, 1], [17, 1], [28, 1]], "map": "~.+..+....~~t~.~~.~~.~t...~~.+.~~.~..~..~.~~~~.~" },
      { "id": 127, "w": 8, "h": 6, "ap": 6, "limit": 9, "starts": [1, 25], "dock": 47, "people": [[16, 2], [6, 1], [46, 1]], "map": "~.~~~~.t~t+..+t~..~..~t~~.~~.~..~.~~.~~...+..+.." },
      { "id": 128, "w": 8, "h": 6, "ap": 4, "limit": 10, "starts": [41, 1], "dock": 6, "people": [[3, 2], [33, 1], [15, 1]], "map": "..+..+.~.~~.~~....+.~~~.~.~.t~~...~..~~t~.~~.~~." },
      { "id": 129, "w": 8, "h": 6, "ap": 5, "limit": 8, "starts": [32, 16], "dock": 15, "people": [[35, 1], [24, 1], [3, 1]], "map": "t~~.~~.~t~~..~...~~~t+.~..+..~...~~..+...~~~.~.~" },
      { "id": 130, "w": 8, "h": 6, "ap": 6, "limit": 8, "starts": [8, 33], "dock": 46, "people": [[30, 2], [31, 1], [15, 1]], "map": "~~~~~~~~.t+..~....~~t~~...~~.+....+.t~.~.~~.t+.~" },
      { "id": 131, "w": 8, "h": 6, "ap": 4, "limit": 14, "starts": [17, 41], "dock": 47, "people": [[12, 2], [30, 1], [14, 1]], "map": "~~~~t~~...~~.+..t.+..~~.t.~..~.t~.~.~~~.~.+.~~t." },
      { "id": 132, "w": 8, "h": 6, "ap": 5, "limit": 9, "starts": [24, 33], "dock": 15, "people": [[30, 1], [4, 1], [12, 1]], "map": "..+t.~.~.~~~.~t.t.~..+.~..~~.~..~.~..+..~~~~.~~~" },
      { "id": 133, "w": 8, "h": 6, "ap": 6, "limit": 12, "starts": [40, 8], "dock": 6, "people": [[14, 2], [46, 1], [30, 1]], "map": ".~~..~.~..~.~~.~~.+.~~t~~.~t.+.t~.+.~~~..t~t.+.." },
      { "id": 134, "w": 8, "h": 6, "ap": 5, "limit": 9, "starts": [8, 41], "dock": 47, "people": [[15, 2], [16, 1], [23, 1]], "map": "t~~~.~.~..~t.~...~~.~~....+..+...~~t~~~.t.+.~~~." },
      { "id": 135, "w": 8, "h": 6, "ap": 6, "limit": 6, "starts": [33, 40], "dock": 7, "people": [[17, 1], [32, 1], [20, 1]], "map": "~~~~t+..~.~..~.~..~..~tt~.~~.+t~..+..~...~~~~~~~" },
      { "id": 136, "w": 8, "h": 6, "ap": 4, "limit": 14, "starts": [41, 33], "dock": 7, "people": [[8, 2], [32, 1], [22, 1]], "map": "~.~..+....~t~~.~~.~..~..~.+tt+.~..~.~~.t..+.~~~~" },
      { "id": 137, "w": 8, "h": 6, "ap": 5, "limit": 10, "starts": [9, 17], "dock": 46, "people": [[12, 2], [20, 1], [31, 1]], "map": "~.+tt~~.~.~~.~~.~.~~.~~...~~.~....+..~..t~~~.+.~" },
      { "id": 138, "w": 8, "h": 6, "ap": 6, "limit": 7, "starts": [33, 41], "dock": 7, "people": [[8, 1], [9, 1], [23, 1]], "map": "~.~~~~~...+t.+...~~..~~...~~.~....~t.+.~~.~~.~.~" },
      { "id": 139, "w": 8, "h": 6, "ap": 4, "limit": 14, "starts": [9, 33], "dock": 46, "people": [[7, 2], [14, 1], [6, 1]], "map": "..+..+..~.~~.~.~~.~~.+.~~.+..~t.~.~~.~t.~.~.t~.~" },
      { "id": 140, "w": 8, "h": 6, "ap": 5, "limit": 16, "starts": [41, 25], "dock": 7, "people": [[38, 2], [46, 1], [39, 1]], "map": ".t~~.~..~.+..+t~~.~.~~.~~.~.~~t~~.+.~~..~.~.~~.~" },
      { "id": 141, "w": 8, "h": 6, "ap": 4, "limit": 11, "starts": [41, 16], "dock": 7, "people": [[23, 1], [9, 1], [17, 1]], "map": "~.~~.+..~.~..~~...~~t+..~.~..~.~~.~.~~.~t.+t~~~~" },
      { "id": 142, "w": 8, "h": 6, "ap": 5, "limit": 13, "starts": [0, 9], "dock": 47, "people": [[3, 2], [30, 1], [15, 1]], "map": ".t+..~.~~.~~.+..~t+tt~~.~.~..~..~.~~.+t~..~~.~.." },
      { "id": 143, "w": 8, "h": 6, "ap": 6, "limit": 10, "starts": [33, 8], "dock": 6, "people": [[12, 2], [36, 1], [23, 1]], "map": ".~~~.~.~.t+..~t~.t~~t+..~.+..~~.~.~..~..~.~~.~.~" },
      { "id": 144, "w": 8, "h": 6, "ap": 4, "limit": 13, "starts": [41, 16], "dock": 7, "people": [[1, 1], [33, 1], [30, 1]], "map": "t.~~.+t..~~~.~.~..+..+...~~t~~....~..~~.~.~~.~~." },
      { "id": 145, "w": 8, "h": 6, "ap": 5, "limit": 11, "starts": [32, 40], "dock": 6, "people": [[39, 2], [24, 1], [14, 1]], "map": "~~~~.+.~~.+..~..~.~.~~.~.t+..~t..~~..+....~~.~~~" },
      { "id": 146, "w": 8, "h": 6, "ap": 6, "limit": 8, "starts": [8, 41], "dock": 39, "people": [[16, 2], [3, 1], [6, 1]], "map": "~~~.t~....~.~~~..~~.t~~..t+.~~~.~.~..+t.~.+.~~~~" },
      { "id": 147, "w": 8, "h": 6, "ap": 4, "limit": 14, "starts": [40, 25], "dock": 15, "people": [[43, 1], [4, 1], [35, 1]], "map": "~t+..+.~..~t~~...~~.~~.~..~t.+...~~.~~.~.~~.~~.." },
      { "id": 148, "w": 8, "h": 6, "ap": 6, "limit": 8, "starts": [9, 17], "dock": 39, "people": [[33, 2], [6, 1], [38, 1]], "map": "~.~t~~.~~.+..+....~~.~~t~t~..~....+.t+...~~.~~~~" },
      { "id": 149, "w": 8, "h": 6, "ap": 4, "limit": 12, "starts": [33, 17], "dock": 7, "people": [[28, 2], [1, 1], [14, 1]], "map": "..~.t+...~~.~~..t.+..~.~..~~.~t.~.~..~..~.+.~~~~" },
      { "id": 150, "w": 8, "h": 6, "ap": 5, "limit": 7, "starts": [17, 25], "dock": 46, "people": [[22, 1], [6, 1], [38, 1]], "map": "t.~.~~.~~.~..+..~.~t.~....+.~~.~~.~.t~.~.t~~.+.~" }
    ];
  }
});

// game.js
var { tools, ink, sea, mint, paper, amber, orange } = require_art();
var { chapters, initial, load, waiting, neighbors, obstruction, apply, restore } = require_rules();
var levels = require_levels();
var canvas = tt.createCanvas();
var ctx = canvas.getContext("2d");
var { box, poly, line, dot, label, wave, bolt, flag, passenger, rover, emblem, harbor } = tools(ctx);
var W = 360;
var H = 646;
var KEY = "yun-gang-rescue.v1";
var unitNames = ["接驳车", "桥务车"];
var subdued = "#a1c7bd";
var edge = "#37636a";
var panel = "#153d44";
var deep = "#0b3037";
var pad = (n) => String(n).padStart(3, "0");
function readSave() {
  try {
    let v = tt.getStorageSync(KEY);
    if (typeof v === "string") v = JSON.parse(v);
    if (v && v.version === 1) {
      const best = {};
      for (const l2 of levels) if (Number.isInteger(v.best && v.best[l2.id]) && v.best[l2.id] > 0) best[l2.id] = v.best[l2.id];
      const l = levels[Number(v.id) - 1];
      if (l && Array.isArray(v.actions) && v.actions.length <= 1e3 && restore(l, v.actions))
        return { version: 1, id: l.id, actions: v.actions, unit: v.unit === 1 && l.starts.length > 1 ? 1 : 0, best };
      return { version: 1, id: 1, actions: [], unit: 0, best };
    }
  } catch (e) {
  }
  return { version: 1, id: 1, actions: [], unit: 0, best: {} };
}
var save = readSave();
var portfolioRescueLevel = tt.stage;
if (save.id !== portfolioRescueLevel) {
  save.id = portfolioRescueLevel;
  save.actions = [];
  save.unit = 0;
}
var L = levels[save.id - 1];
var s = restore(L, save.actions);
var unit = save.unit;
var history = save.actions.slice();
var screen = "home";
var chapter = Math.floor((L.id - 1) / 25);
var back = "home";
var hint = "";
var replay = 0;
var auto = null;
var storageFailed = false;
var dw;
var dh;
var dpr;
var fullView, tripView;
var scale;
var ox;
var oy;
var buttons = [];
var press = null;
function persist() {
  save.id = L.id;
  save.unit = unit;
  save.actions = history.slice();
  try {
    tt.setStorageSync(KEY, save);
    storageFailed = false;
  } catch (e) {
    storageFailed = true;
  }
}
function brief() {
  return {
    screen,
    level: L.id,
    chapter: chapter + 1,
    turn: s.turn,
    ap: s.ap,
    pos: s.pos.slice(),
    aboard: s.aboard.slice(),
    bridge: s.bridge,
    status: s.status,
    unit,
    steps: history.length,
    replay,
    cleared: Object.keys(save.best).length,
    selectedChapter: chapter + 1,
    viewW: dw,
    viewH: dh,
    chart: { x: ox, y: oy, scale },
    buttons: buttons.map((b) => ({ id: b.id, x: +(ox + (b.x + b.w / 2) * scale).toFixed(2), y: +(oy + (b.y + b.h / 2) * scale).toFixed(2) }))
  };
}
var probe = Object.freeze({ read: () => brief() });
if (typeof GameGlobal !== "undefined") GameGlobal.__cloudPort = probe;
if (typeof globalThis !== "undefined") globalThis.__cloudPort = probe;
function signal() {
  const state = brief();
  delete state.buttons;
  console.log("[云港调度] " + JSON.stringify(state));
}
function resize() {
  const v = typeof tt.getWindowInfo === "function" ? tt.getWindowInfo() : tt.getSystemInfoSync();
  dw = v.windowWidth || v.screenWidth;
  dh = v.windowHeight || v.screenHeight;
  const safe = v.safeArea || {}, cap = typeof tt.getMenuButtonBoundingClientRect === "function" ? tt.getMenuButtonBoundingClientRect() : null;
  // The web player has already put its navigation above the canvas.
  const top = Math.max(safe.top || 0, v.statusBarHeight || 0, cap?.bottom || 0) + 5;
  const bottom = Math.min(dh, safe.bottom || dh) - 5;
  const left = safe.left || 0, right = Math.min(dw, safe.right || dw);
  function fit(firstRow) {
    const height = H - firstRow;
    const scale = Math.min((right - left) / W, (bottom - top) / height);
    const ox = left + (right - left - W * scale) / 2;
    const oy = top + (bottom - top - height * scale) / 2 - firstRow * scale;
    return { scale, ox, oy };
  }
  fullView = fit(0);
  // A single heading leaves more room for tapping cells on short screens.
  tripView = bottom - top < (right - left) * 1.7 ? fit(45) : fullView;
  dpr = Math.min(3, v.pixelRatio || 1);
  canvas.width = Math.round(dw * dpr);
  canvas.height = Math.round(dh * dpr);
  draw();
}
function hit(id, x, y, w, h, cb) {
  buttons.push({ id, x, y, w, h, cb });
}
function actionButton(id, x, y, w, h, title, cb, style = "sub") {
  const hot = style === "hot", flat = style === "flat";
  box(x, y, w, h, hot ? mint : flat ? deep : panel, 11, hot ? void 0 : edge);
  label(title, x + w / 2, y + h / 2, hot ? 17 : 16, hot ? ink : paper, hot ? 750 : 600, "center");
  hit(id, x, y, w, h, cb);
}
function upper(title, nav, fn, id = "back") {
  emblem(26, 24, 0.88);
  label(title, 45, 24, 15, subdued, 650);
  if (nav) actionButton(id, 258, 6, 86, 35, nav, fn, "flat");
}
function heading(a, b) {
  label(a, 16, 75, 31, paper, 800);
  label(b, 17, 105, 15, subdued, 480);
}
function stamp(x, y, title, value) {
  label(title, x, y, 14, subdued, 600);
  label(value, x, y + 22, 20, paper, 700);
}
function foot(text) {
  line(17, 621, 343, 621, edge);
  dot(21, 635, 3, storageFailed ? orange : mint);
  label(storageFailed ? "本机存储暂不可用" : text, 31, 635, 13, subdued, 500);
}
function home() {
  upper("云港港务局", "调度手册", () => help("home"), "help");
  label("云港救援队", 15, 93, 49, paper, 850);
  label("沿着栈道，把每一位旅客带回灯下。", 18, 136, 15, subdued);
  harbor(16, 165, 328, 184);
  const n = Object.keys(save.best).length;
  label("值班进度", 17, 379, 15, subdued, 600);
  label(n + " / 150 班", 342, 379, 15, paper, 650, "right");
  box(17, 398, 326, 7, "#294e53", 4);
  if (n) box(17, 398, 326 * n / 150, 7, mint, 4);
  box(16, 427, 328, 83, mint, 14);
  const c = Math.floor((L.id - 1) / 25);
  label("第 " + pad(L.id) + " 班  ·  " + chapters[c][0], 32, 452, 15, "#2f685f", 650);
  label(history.length || n ? "继续调度" : "开始救援", 32, 484, 25, ink, 800);
  dot(311, 468, 16, ink);
  poly([[306, 468], [316, 468], [312, 464]], null, mint, 2);
  line(316, 468, 312, 472, mint, 2);
  hit("continue", 16, 427, 328, 83, () => {
    if (s.status !== "play") return start(L.id);
    tt.startStage(L.id);
    screen = "play";
    hint = "";
  });
  actionButton("levels", 16, 527, 328, 56, "航区选关", () => openMap());
  foot("进度自动保存到本机");
}
function openMap() {
  chapter = Math.floor((L.id - 1) / 25);
  screen = "map";
}
function chart() {
  upper("航区地图", "返回首页", () => screen = "home");
  heading("选择航班", "每个航区 25 班，可自由选关。");
  chapters.forEach((v, i) => {
    const x = 16 + i % 3 * 112, y = 131 + Math.floor(i / 3) * 40, on = i === chapter;
    box(x, y, 104, 34, on ? mint : panel, 8, on ? void 0 : edge);
    label(v[0], x + 52, y + 17, 15, on ? ink : subdued, on ? 750 : 500, "center");
    hit("chapter" + (i + 1), x, y, 104, 34, () => chapter = i);
  });
  label(chapters[chapter][1], 17, 235, 15, subdued);
  const first = chapter * 25 + 1;
  for (let i = 0; i < 25; i++) {
    const id = first + i, x = 17 + i % 5 * 66, y = 259 + Math.floor(i / 5) * 61, done = !!save.best[id], current = L.id === id;
    box(x, y, 60, 52, current ? "#285c5e" : panel, 9, current ? mint : edge);
    label(pad(id), x + 30, y + 25, 19, done ? mint : paper, 650, "center");
    if (done) poly([[x + 44, y + 39], [x + 47, y + 42], [x + 53, y + 35]], null, mint, 1.8);
    hit("level" + id, x, y, 60, 52, () => {
      if (id === L.id && s.status === "play") {
        tt.startStage(id);
        screen = "play";
        hint = "";
      } else start(id);
    });
  }
  foot("带勾的航班已完成，可再次出勤");
}
function help(from) {
  back = from;
  screen = "help";
}
function manual() {
  upper("云港港务局", "返回", () => screen = back);
  heading("调度手册", "开进旗站，乘客自动下车。送齐旅客即胜。");
  const rows = [
    ["车", "选择车辆", "点下方车牌换车，不耗行动点。"],
    ["步", "沿栈道走", "点上下左右相邻格，每步耗 1 点。"],
    ["客", "接应旅客", "行驶到旅客格再点接应，重装客占两席。"],
    ["桥", "部署便桥", "桥务车点相邻虚线格架桥，耗 1 点。"],
    ["换", "移动便桥", "车辆全部离桥后，才能换桥位。"],
    ["潮", "注意交班", "全队共用行动点，奇数回合可进潮门。"],
    ["旗", "按时送达", "交班补满行动点，限时内送齐即胜。"]
  ];
  rows.forEach(([ic, a, b], i) => {
    const y = 143 + i * 61;
    box(17, y, 37, 37, i % 2 ? "#325a59" : "#284c52", 9);
    label(ic, 35, y + 18, 16, i % 2 ? amber : mint, 750, "center");
    label(a, 66, y + 6, 15, paper, 700);
    label(b, 66, y + 29, 14, subdued);
  });
  actionButton("understood", 16, 574, 328, 43, "明白了", () => screen = back, "hot");
}
function start(id) {
  tt.startStage(id);
  L = levels[id - 1];
  s = initial(L);
  unit = 0;
  history = [];
  screen = "play";
  hint = "";
  chapter = Math.floor((id - 1) / 25);
  persist();
}
function act(a) {
  const why = obstruction(L, s, a);
  if (why) {
    hint = why;
    return;
  }
  const n = apply(L, s, a);
  history.push(a);
  s = n;
  if (a.kind === "end") hint = "已交班，行动点补满";
  if (a.kind === "bridge") hint = "便桥已就位，两台车都可通过";
  if (a.kind === "move") hint = "";
  if (a.kind === "board") hint = "已接到旅客，请载客驶入旗站";
  if (n.status !== "play") {
    screen = "result";
    tt.finishStage(n.status === "won", L.id);
    if (n.status === "won") save.best[L.id] = Math.min(save.best[L.id] || Infinity, n.turn);
  }
  persist();
}
function fieldTap(cell) {
  if (cell === s.pos[unit] && waiting(L, s, unit) >= 0) {
    act({ kind: "board", unit });
    return;
  }
  const kind = unit === 1 && L.map[cell] === "+" && s.bridge !== cell ? "bridge" : "move";
  act({ kind, unit, to: cell });
}
function drawMap(v, replaying) {
  const x0 = 16, y0 = 159, w = 328, h = 251;
  box(x0, y0, w, h, "#164953", 13, edge);
  const size = Math.min((w - 16) / L.w, (h - 14) / L.h, 64);
  const x = x0 + (w - size * L.w) / 2, y = y0 + (h - size * L.h) / 2;
  for (let i = 0; i < 18; i++) {
    const wx = i * 67 % 309, wy = i * 37 % 234;
    wave(x0 + 5 + wx, y0 + 8 + wy, 8, "#24606a");
  }
  for (let i = 0; i < L.map.length; i++) {
    const xx = x + i % L.w * size, yy = y + Math.floor(i / L.w) * size, c = L.map[i], cx = xx + size / 2, cy = yy + size / 2, sz = size / 45;
    const land = c === "." || c === "t", bridge = c === "+" && v.bridge === i;
    if (land || bridge) {
      const tide = c === "t", closed = tide && v.turn % 2 === 0;
      box(xx + 1.2, yy + 3.5, size - 2.4, size - 4, "#16424a", 4);
      box(xx + 1.2, yy + 0.7, size - 2.4, size - 5, closed ? "#628a92" : bridge ? "#d09156" : tide ? "#a5d5c9" : "#c5d3bd", 4);
      if (bridge || tide) {
        for (let j = 1; j < 4; j++) line(xx + 5, yy + j * size / 4, xx + size - 5, yy + j * size / 4, bridge ? "#9c6544" : "#74a99f", 1.5);
        if (tide) {
          wave(xx + 4, yy + 6, size * 0.32, closed ? "#e8e4c7" : "#357f83");
          if (closed) line(xx + 6, yy + size - 10, xx + size - 8, yy + 6, ink, 2);
        }
      } else {
        dot(xx + 5, yy + 5, 1, "#92a997");
        dot(xx + size - 6, yy + size - 9, 1, "#92a997");
      }
    } else if (c === "+") {
      for (let j = 0; j < 3; j++) {
        line(xx + 4 + j * size * 0.27, yy + 5, xx + 8 + j * size * 0.27, yy + 5, amber, 1.4);
        line(xx + 4 + j * size * 0.27, yy + size - 7, xx + 8 + j * size * 0.27, yy + size - 7, amber, 1.4);
      }
      poly([[cx - 6, cy], [cx, cy - 5], [cx + 6, cy], [cx, cy + 5]], null, amber, 1.6);
      line(cx - 6, cy, cx, cy + 5, amber, 1.6);
    } else {
      wave(xx + size * 0.28, cy, size * 0.4, "#2c6570");
    }
    if (!replaying && v.ap && neighbors(L, v.pos[unit]).includes(i)) {
      const kind = unit === 1 && c === "+" && !bridge ? "bridge" : "move";
      if (!obstruction(L, v, { kind, unit, to: i })) {
        box(xx + size * 0.38, yy + size - 8, size * 0.24, 2.7, kind === "bridge" ? amber : "#368f79", 2);
      }
    }
    if (i === L.dock) {
      box(cx - 12 * sz, cy - 12 * sz, 24 * sz, 24 * sz, "#287c74", 5 * sz);
      flag(cx - 3 * sz, cy - 1 * sz, sz * 0.83);
    }
    const pi = L.people.findIndex((p, k) => p[0] === i && v.aboard[k] === -1);
    if (pi >= 0) {
      dot(cx, cy - 2, Math.min(size * 0.34, 15), "#f4db9b");
      passenger(cx, cy - 2, sz * 1.28, L.people[pi][1] === 2);
      if (L.people[pi][1] === 2) label("2", xx + size - 8, yy + 8, 10, ink, 800, "center");
    }
    const present = [];
    v.pos.forEach((p, u) => {
      if (p === i) present.push(u);
    });
    present.forEach((u, k) => {
      const off = present.length > 1 ? (k - 0.5) * size * 0.4 : 0, small = present.length > 1 || pi >= 0 || i === L.dock;
      const rx = small && present.length === 1 ? cx + size * 0.19 : cx + off, ry = small ? cy + size * 0.16 : cy;
      const r = Math.min(sz, 1.2) * (small ? 0.78 : 1.12);
      if (u === unit && !replaying) box(rx - 13 * r, ry - 12 * r, 26 * r, 26 * r, "#f2f1d4", 7 * r, "#258574");
      rover(rx, ry, r, u);
      if (v.aboard.includes(u)) dot(rx + 9 * r, ry - 7 * r, 3.2 * r, orange);
    });
    if (!replaying) hit("cell" + i, xx, yy, size, size, () => fieldTap(i));
  }
}
function tripNote() {
  if (!s.ap) return ["行动点已用完", "点「交班」，全队在下一回合重新行动。"];
  const idx = waiting(L, s, unit);
  if (idx >= 0) {
    const error = obstruction(L, s, { kind: "board", unit });
    if (error) return ["当前车辆座位不足", error];
    return ["旅客就在车旁", "点「接应」上车，或再点一次当前车格。"];
  }
  if (hint) return ["调度电台", hint];
  if (L.id === 1 && s.aboard[0] === -1) {
    const atStart = s.pos[0] === L.starts[0];
    return ["第一步 · 接近旅客", atStart ? "点接驳车右边的橙色旅客格，移动一步。" : "沿相邻栈道行驶，到橙色旅客格接人。"];
  }
  if (s.aboard.includes(unit)) return ["靠港送客", "驶入方形旗站，车上的旅客将自动下车。"];
  if (unit === 1 && L.map.includes("+")) return ["桥务车在岗", "点相邻虚线格架桥，再点桥面通行。"];
  return ["接驳指令", "点相邻栈道移动，停到旅客格接应。"];
}
function unitPanel(v, replaying) {
  L.starts.forEach((_, u) => {
    const x = 16 + u * 166, y = 444, on = unit === u && !replaying, w = L.starts.length === 1 ? 328 : 160;
    box(x, y, w, 52, on ? "#285751" : panel, 10, on ? mint : edge);
    rover(x + 22, y + 25, 1, u);
    label(unitNames[u], x + 43, y + 16, 15, paper, 700);
    label((u === 0 ? "双席" : "单席") + " · 已占 " + load(L, v, u) + " 席", x + 43, y + 36, 13, subdued);
    if (on) dot(x + w - 12, y + 12, 3.5, mint);
    if (!replaying) hit("unit" + u, x, y, w, 52, () => {
      unit = u;
      hint = "";
      persist();
    });
  });
}
function stats(v) {
  box(16, 93, 328, 56, panel, 10);
  stamp(28, 107, "当前回合", v.turn + " / " + L.limit);
  line(120, 105, 120, 136, edge);
  stamp(134, 107, "行动点", v.ap + " / " + L.ap);
  line(239, 105, 239, 136, edge);
  stamp(254, 107, "已送达", v.aboard.filter((k) => k === -2).length + " / " + L.people.length);
}
function trip(replaying) {
  const v = replaying ? restore(L, history.slice(0, replay)) : s;
  const leave = () => {
    stopAuto();
    if (replaying) screen = "result";
    else openMap();
  };
  const nav = replaying ? "返回结算" : "航区地图";
  const navId = replaying ? "leaveReplay" : "levels";
  const title = "第 " + pad(L.id) + " 班";
  const zone = chapters[Math.floor((L.id - 1) / 25)][0];
  if (tripView !== fullView) {
    label(title, 16, 66, 23, paper, 800);
    label(replaying ? "行动回放" : zone, 135, 66, 16, subdued, 650);
    actionButton(navId, 252, 47, 92, 39, nav, leave, "flat");
  } else {
    upper(replaying ? "调度档案 · 行动回放" : "救援指挥台", nav, leave, navId);
    label(title, 16, 66, 27, paper, 800);
    label(zone, 344, 66, 16, subdued, 650, "right");
  }
  stats(v);
  drawMap(v, replaying);
  passenger(23, 426, 0.82, false);
  label("旅客", 32, 426, 14, subdued);
  flag(84, 426, 0.57);
  label("旗站", 96, 426, 14, subdued);
  if (L.map.includes("+")) {
    label("◇  桥位", 154, 426, 14, amber, 650);
  }
  if (L.map.includes("t")) label(v.turn % 2 ? "低潮 · 潮门开" : "高潮 · 潮门闭", 343, 426, 14, v.turn % 2 ? mint : amber, 650, "right");
  unitPanel(v, replaying);
  if (replaying) {
    const a = history[replay - 1];
    const desc = !a ? "车辆就位" : a.kind === "end" ? "交班补给" : unitNames[a.unit] + { move: "移动一格", board: "接应旅客", bridge: "部署便桥" }[a.kind];
    label("第 " + replay + " / " + history.length + " 步", 17, 521, 17, paper, 650);
    label(desc, 18, 546, 15, subdued);
    actionButton("previous", 16, 566, 91, 45, "上一步", () => {
      stopAuto();
      replay = Math.max(0, replay - 1);
    });
    actionButton("auto", 114, 566, 132, 45, auto ? "暂停" : replay === history.length ? "从头播放" : "自动播放", toggleAuto, "hot");
    actionButton("forward", 253, 566, 91, 45, "下一步", () => {
      stopAuto();
      replay = Math.min(history.length, replay + 1);
    });
    foot("回放按原调度顺序展示");
    return;
  }
  const note = tripNote();
  label(note[0], 17, 521, 17, mint, 700);
  label(note[1], 17, 547, 15, paper, 500);
  actionButton("retry", 16, 565, 64, 46, "重开", () => {
    if (!history.length) start(L.id);
    else screen = "retry";
  });
  actionButton("help", 87, 565, 62, 46, "手册", () => help("play"));
  const have = !obstruction(L, s, { kind: "board", unit });
  actionButton("board", 156, 565, 83, 46, "接应", () => act({ kind: "board", unit }), have ? "hot" : "sub");
  actionButton("end", 246, 565, 98, 46, "交班", () => act({ kind: "end" }), s.ap === 0 ? "hot" : "sub");
  foot("移动、接应、架桥各消耗 1 点");
}
function result() {
  const won = s.status === "won", last = won && L.id === 150;
  upper("云港港务局 · 调度回执", "航区地图", openMap, "levels");
  label(last ? "终站归航" : won ? "救援完成" : "本班超时", 16, 91, 41, won ? paper : amber, 800);
  label(last ? "灯塔亮了，末班旅客已全部到港。" : won ? "船灯已亮，旅客平安抵达旗站。" : "旅客仍在等候，可回看路线重新调度。", 18, 130, 15, subdued);
  harbor(16, 157, 328, 159);
  box(16, 333, 328, 110, panel, 12, edge);
  label("第 " + pad(L.id) + " 班  /  " + chapters[Math.floor((L.id - 1) / 25)][0], 31, 354, 15, mint, 650);
  line(30, 373, 330, 373, edge);
  stamp(31, 392, "已送达", s.aboard.filter((v) => v === -2).length + " / " + L.people.length);
  stamp(144, 392, "用时", s.turn + " 回合");
  stamp(253, 392, "调度记录", history.length + " 步");
  actionButton("advance", 16, 463, 328, 54, won ? last ? "返回调度中心" : "下一关  ›" : "重新出勤", () => {
    if (last) screen = "home";
    else start(won ? L.id + 1 : L.id);
  }, "hot");
  actionButton("replay", 16, 530, 160, 48, "行动回放", () => {
    replay = 0;
    screen = "replay";
  });
  actionButton("retry", 184, 530, 160, 48, "重试本关", () => start(L.id));
  foot(last ? "航线到达终站  ·  已完成 " + Object.keys(save.best).length + " / 150 班" : "本机已记下本班调度");
}
function stopAuto() {
  if (auto !== null) clearTimeout(auto);
  auto = null;
}
function toggleAuto() {
  if (auto !== null) {
    stopAuto();
    return;
  }
  if (replay >= history.length) replay = 0;
  function tick() {
    auto = null;
    if (screen !== "replay") return;
    replay = Math.min(replay + 1, history.length);
    if (replay < history.length) auto = setTimeout(tick, 500);
    draw();
  }
  auto = setTimeout(tick, 500);
}
function retry() {
  upper("救援指挥台", "返回", () => screen = "play");
  rover(178, 189, 3.2, unit);
  label("重新出勤？", 180, 270, 32, paper, 750, "center");
  label("将从本班起点重新调度，已通关记录保留。", 180, 319, 14, subdued, 500, "center");
  actionButton("confirmRetry", 31, 390, 298, 52, "从起点重开", () => start(L.id), "hot");
  actionButton("cancelRetry", 31, 459, 298, 48, "继续当前班次", () => screen = "play");
}
function draw() {
  if (!fullView) return;
  ({ scale, ox, oy } = screen === "play" || screen === "replay" ? tripView : fullView);
  buttons = [];
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  box(0, 0, dw, dh, ink);
  ctx.translate(ox, oy);
  ctx.scale(scale, scale);
  if (screen === "home") home();
  else if (screen === "map") chart();
  else if (screen === "help") manual();
  else if (screen === "result") result();
  else if (screen === "retry") retry();
  else trip(screen === "replay");
}
function point(e) {
  const t = e.changedTouches && e.changedTouches[0] || e.touches && e.touches[0];
  if (!t) return null;
  const x = t.clientX !== void 0 ? t.clientX : t.pageX, y = t.clientY !== void 0 ? t.clientY : t.pageY;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return { x: (x - ox) / scale, y: (y - oy) / scale, id: t.identifier };
}
function target(p) {
  return p && buttons.find((b) => p.x >= b.x && p.x < b.x + b.w && p.y >= b.y && p.y < b.y + b.h);
}
tt.onTouchStart((e) => {
  const p = point(e);
  press = p && { p, b: target(p) };
});
tt.onTouchEnd((e) => {
  const p = point(e), b = target(p);
  if (press && p && b && press.b === b && press.p.id === p.id && Math.hypot(p.x - press.p.x, p.y - press.p.y) < 16) {
    b.cb();
    draw();
    signal();
  }
  press = null;
});
if (tt.onTouchCancel) tt.onTouchCancel(() => press = null);
if (tt.onWindowResize) tt.onWindowResize(resize);
if (tt.onHide) tt.onHide(() => {
  press = null;
  stopAuto();
  persist();
});
if (tt.onShow) tt.onShow(resize);
resize();
signal();
