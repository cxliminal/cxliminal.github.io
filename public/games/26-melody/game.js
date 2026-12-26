var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// score.js
var require_score = __commonJS({
  "score.js"(exports, module) {
    var chapters2 = [
      ["溪口", "单音入门", "听出一个音的高低", 3, 1, 1, "single", false],
      ["竹桥", "双音辨位", "分别校准两个音", 4, 2, 2, "single", false],
      ["雾松坡", "切分短句", "在长短错落的节拍中辨音", 5, 3, 2, "single", false],
      ["回声壁", "移调听辨", "以首音为锚，对齐相邻音程", 4, 2, 2, "single", true],
      ["双瀑", "同向连音", "调一个音，邻音也会同向移动", 5, 3, 2, "parallel", false],
      ["折石径", "反向连音", "区分一升一降的相邻声部", 5, 3, 2, "opposed", false],
      ["月牙湖", "移调连音", "把移调与同向连音合在一起", 5, 3, 3, "parallel", true],
      ["风铃塔", "交错声部", "依次解开同向和反向连音", 6, 4, 2, "alternating", false],
      ["镜岩", "隔音呼应", "旋钮同时改变隔一个位置的音", 6, 4, 3, "skip", true],
      ["云顶", "山脊合奏", "同时运用移调、邻音和隔音", 6, 5, 3, "summit", true]
    ];
    var scales = [[0, 2, 4, 7, 9], [0, 2, 3, 5, 7, 10], [0, 2, 4, 5, 7, 9, 11], [0, 3, 5, 7, 10], [0, 2, 5, 7, 9]];
    function random(seed) {
      return function(max) {
        seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
        return Math.floor(seed / 4294967296 * max);
      };
    }
    // Keep one active control in the introduction. A position and its mirror
    // need different distances when the direction of the correction agrees.
    var distances = [1, 1, 1, 1, 2, 2, 3, 3, 3, 3, 4, 4, 5, 5, 5];
    // Only the initial tuning errors change. Reference, timing, available
    // controls and the pitch values in any saved draft remain valid.
    var tuningErrors = {
      28: [1, 1], 30: [1, 2], 49: [-1, -2], 53: [2, -2],
      55: [1, -1], 59: [1, 1], 60: [1, 2], 79: [1, 2, 1]
    };
    function makeLevel2(id) {
      if (!Number.isInteger(id) || id < 1 || id > 150) throw Error("乐谱编号超出范围");
      const chapter = Math.floor((id - 1) / 15);
      const part = (id - 1) % 15;
      const [, , , base, active, range, style, relative] = chapters2[chapter];
      const pick = random(10949534 + 47467 * id);
      const length = base + (part >= 6 && part % 3 !== 1 ? 1 : 0);
      const scale = scales[(chapter + part) % scales.length];
      const tonic = 57 + pick(9);
      let degree = pick(scale.length);
      const target = [], beats = [];
      for (let i = 0; i < length; i++) {
        if (i) {
          let stride = 1 + pick(chapter < 2 ? 2 : 3);
          if (pick(2) === 0) stride *= -1;
          degree += stride;
          if (degree < -2) degree += 2 * -stride;
          if (degree > scale.length + 2) degree -= 2 * stride;
        }
        const octave = Math.floor(degree / scale.length);
        target.push(tonic + scale[(degree % scale.length + scale.length) % scale.length] + 12 * octave);
        beats.push((chapter < 2 ? [2, 2, 3, 4] : [1, 2, 2, 3, 4])[pick(chapter < 2 ? 4 : 5)]);
      }
      if (id === 14) target[length - 1] += 12;
      beats[length - 1] = 4;
      const shift = relative ? [-5, -3, 2, 4, 5][pick(5)] : 0;
      const knobs = Array.from({ length }, () => null);
      const candidates = Array.from({ length: length - (relative ? 1 : 0) }, (_, i) => i + (relative ? 1 : 0));
      for (let i = candidates.length - 1; i > 0; i--) {
        const j = pick(i + 1);
        [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
      }
      // Introduce both directions at each position before increasing the distance.
      const positions = chapter === 0 ? [[1, 0, 2][Math.floor(part / 2) % 3]] :
        candidates.slice(0, active).sort((a, b) => a - b);
      const answer = target.map((n) => n + shift);
      const initial = answer.slice();
      const offsets = target.map(() => 0);
      positions.forEach((index, k) => {
        let d = 1, direction = 1;
        if (style === "opposed") direction = -1;
        if (style === "alternating") direction = k % 2 === 0 ? 1 : -1;
        if (style === "skip") {
          d = 2;
          direction = part % 2 ? 1 : -1;
        }
        if (style === "summit") {
          d = 1 + (k + part) % 2;
          direction = (k + part) % 3 ? -1 : 1;
        }
        const other = index + d;
        knobs[index] = style !== "single" && other < length ? [other, direction] : [];
        offsets[index] = chapter === 0 ? (part % 2 ? 1 : -1) * distances[part] :
          (pick(2) ? 1 : -1) * (1 + pick(range));
        if (tuningErrors[id]) offsets[index] = tuningErrors[id][k];
        if (style === "alternating" && part >= 7 && k === 0) offsets[index] += 2 * Math.sign(offsets[index]);
      });
      if (id === 1) {
        return {
          id,
          chapter,
          target: [60, 64, 62],
          initial: [60, 63, 62],
          beats: [2, 2, 4],
          tick: 175,
          shift: 0,
          relative: false,
          knobs: [null, [], null]
        };
      }
      positions.forEach((i) => {
        initial[i] += offsets[i];
        const link = knobs[i];
        if (link.length) initial[link[0]] += offsets[i] * link[1];
      });
      return { id, chapter, target, initial, beats, tick: 125 + 5 * pick(12), shift, relative, knobs };
    }
    function residual2(level, current) {
      return current.map((pitch, i) => level.relative ? pitch - current[0] - (level.target[i] - level.target[0]) : pitch - level.target[i]);
    }
    function nudge2(level, pitches, i, direction) {
      if (!Number.isInteger(i) || !level.knobs[i] || Math.abs(direction) !== 1) return false;
      const link = level.knobs[i];
      const next = pitches[i] + direction;
      const neighbor = link.length && pitches[link[0]] + direction * link[1];
      if (next < 30 || next > 100 || link.length && (neighbor < 30 || neighbor > 100)) return false;
      pitches[i] = next;
      if (link.length) pitches[link[0]] = neighbor;
      return true;
    }
    module.exports = { chapters: chapters2, makeLevel: makeLevel2, residual: residual2, nudge: nudge2 };
  }
});

// sound.js
var require_sound = __commonJS({
  "sound.js"(exports, module) {
    var RATE = 22050;
    function synthesize(notes, beats, tick) {
      const onsets = [0];
      beats.forEach((beat) => onsets.push(onsets[onsets.length - 1] + beat * tick));
      const samples = new Float32Array(Math.ceil(RATE * onsets[onsets.length - 1] / 1e3));
      notes.forEach((note, i) => {
        const start = Math.round(onsets[i] * RATE / 1e3);
        const duration = beats[i] * tick * 9e-4;
        const omega = 2 * Math.PI * 440 * Math.pow(2, (note - 69) / 12);
        const length = Math.floor(duration * RATE);
        for (let k = 0; k < length; k++) {
          const t = k / RATE, phase = t * omega;
          const env = Math.min(1, t / 9e-3, (duration - t) / 0.045) * Math.exp(-2.8 * t);
          samples[start + k] = env * (0.49 * Math.sin(phase) + 0.13 * Math.exp(-7 * t) * Math.sin(phase * 2) + 0.055 * Math.exp(-12 * t) * Math.sin(phase * 3));
        }
      });
      return { samples, onsets };
    }
    function createVoice2(api2) {
      let context, source, generation = 0;
      const state2 = { track: "", count: 0, ended: 0, started: 0, onsets: [], error: "" };
      function stop() {
        generation++;
        if (source) {
          try {
            source.stop();
          } catch (_) {
          }
          if (source.disconnect) try {
            source.disconnect();
          } catch (_) {
          }
          source = null;
        }
        state2.track = "";
      }
      function play2(track, notes, beats, tick) {
        stop();
        const token = generation;
        try {
          context = context || api2.getAudioContext();
          if (context.resume) context.resume();
          const wave = synthesize(notes, beats, tick);
          const buffer = context.createBuffer(1, wave.samples.length, RATE);
          buffer.getChannelData(0).set(wave.samples);
          source = context.createBufferSource();
          source.buffer = buffer;
          source.connect(context.destination);
          source.onended = () => {
            if (generation === token) {
              state2.ended++;
              state2.track = "";
            }
          };
          Object.assign(state2, { track, started: Date.now(), onsets: wave.onsets, error: "" });
          source.start();
          state2.count++;
          return true;
        } catch (e) {
          stop();
          state2.error = String(e.message || e);
          return false;
        }
      }
      return { play: play2, stop, state: state2 };
    }
    module.exports = { RATE, synthesize, createVoice: createVoice2 };
  }
});

// view.js
var require_view = __commonJS({
  "view.js"(exports, module) {
    var { chapters: chapters2, residual: residual2 } = require_score();
    var P = {
      paper: "#f6f1df",
      ink: "#172e30",
      muted: "#516663",
      line: "#c6c9b5",
      dark: "#163438",
      deep: "#10282d",
      green: "#487169",
      pale: "#e0e5cc",
      gold: "#ffce7e",
      copper: "#b35432",
      light: "#f8ecd0",
      mint: "#9ac4a4"
    };
    var width = 360;
    var series = ["一", "二", "三", "四", "五", "六", "七", "八", "九", "十"];
    var number = (n, d = 3) => String(n).padStart(d, "0");
    function createView2(api2, s, onAction) {
      const canvas = api2.createCanvas(), c = canvas.getContext("2d");
      let h = 620, scale = 1, left = 0, top = 0, ratio = 1, sw = 360, sh = 750;
      let hits = [], held = null, timer = null;
      function txt(str, x, y, size, color = P.ink, weight = 500, align = "left", family = "sans-serif") {
        c.textAlign = align;
        c.textBaseline = "middle";
        c.font = weight + " " + size + "px " + family;
        c.fillStyle = color;
        c.fillText(String(str), x, y);
      }
      function box(x, y, w, b, fill, stroke, r = 0) {
        c.beginPath();
        c.moveTo(x + r, y);
        c.lineTo(x + w - r, y);
        c.quadraticCurveTo(x + w, y, x + w, y + r);
        c.lineTo(x + w, y + b - r);
        c.quadraticCurveTo(x + w, y + b, x + w - r, y + b);
        c.lineTo(x + r, y + b);
        c.quadraticCurveTo(x, y + b, x, y + b - r);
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
      function line(points, color, thick = 1) {
        c.lineWidth = thick;
        c.strokeStyle = color;
        c.lineJoin = "round";
        c.lineCap = "round";
        c.beginPath();
        points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
        c.stroke();
      }
      function poly(points, color) {
        c.fillStyle = color;
        c.beginPath();
        points.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
        c.closePath();
        c.fill();
      }
      function dot(x, y, r, fill, stroke, thick = 1) {
        c.beginPath();
        c.arc(x, y, r, 0, Math.PI * 2);
        if (fill) {
          c.fillStyle = fill;
          c.fill();
        }
        if (stroke) {
          c.strokeStyle = stroke;
          c.lineWidth = thick;
          c.stroke();
        }
      }
      function area(id, x, y, w, b) {
        hits.push({ id, x, y, w, h: b });
      }
      function button(id, label, x, y, w, b, fill = P.dark, ink = P.paper, stroke = null) {
        box(x, y, w, b, fill, stroke, 9);
        txt(label, x + w / 2, y + b / 2, 15, ink, 650, "center");
        area(id, x, y, w, b);
      }
      function fork(x, y, color, size = 1) {
        c.save();
        c.translate(x, y);
        c.scale(size, size);
        line([[0, 0], [0, 12], [3, 16], [7, 18], [11, 16], [14, 12], [14, 0]], color, 2);
        line([[7, 18], [7, 28]], color, 2);
        c.restore();
      }
      function mast(x, y, k) {
        c.save();
        c.translate(x, y);
        c.scale(k, k);
        poly([[-18, 0], [0, -75], [18, 0], [13, 0], [0, -57], [-13, 0]], P.deep);
        line([[-13, -7], [11, -20], [-6, -38], [5, -44], [0, -54]], P.deep, 2);
        line([[-13, -26], [13, -26]], P.deep, 3);
        line([[0, -71], [0, -94]], P.deep, 2);
        dot(0, -94, 3, P.gold);
        c.restore();
      }
      function forest(x, y, k, col) {
        poly([[x, y - 23 * k], [x - 5 * k, y - 12 * k], [x - 2 * k, y - 13 * k], [x - 9 * k, y - 3 * k], [x - 5 * k, y - 4 * k], [x - 11 * k, y + 3 * k], [x + 11 * k, y + 3 * k], [x + 5 * k, y - 4 * k], [x + 9 * k, y - 3 * k], [x + 2 * k, y - 13 * k], [x + 5 * k, y - 12 * k]], col);
      }
      function landscape(y, b, seed) {
        c.save();
        c.beginPath();
        c.rect(0, y, width, b);
        c.clip();
        c.translate(0, y);
        c.scale(1, b / 245);
        box(0, 0, width, 245, "#bbcfb6");
        dot(252, 66, 42, "#f5cd87");
        dot(252, 66, 48, null, "#c1b989");
        dot(252, 66, 55, null, "#b7bb99");
        const points = [
          [[0, 127], [32, 109], [52, 114], [98, 71], [126, 91], [170, 49], [225, 111], [274, 82], [308, 104], [360, 60]],
          [[0, 177], [40, 143], [76, 148], [114, 112], [148, 133], [206, 85], [244, 124], [269, 139], [325, 91], [360, 106]],
          [[0, 150], [40, 127], [71, 145], [112, 153], [144, 177], [185, 164], [213, 168], [265, 130], [304, 147], [360, 116]],
          [[0, 178], [36, 162], [66, 182], [99, 180], [140, 204], [188, 201], [226, 182], [275, 192], [313, 162], [360, 151]],
          [[0, 219], [31, 200], [74, 204], [121, 226], [174, 212], [207, 216], [254, 197], [295, 202], [332, 182], [360, 177]]
        ];
        points.forEach((row, j) => {
          const edge = row.map(([x, v], i) => [x, v + (seed ? Math.sin(i * 3 + seed + j) * 4 : 0)]);
          poly([...edge, [360, 246], [0, 246]], ["#98b7a1", "#779d8e", "#527e75", "#365e59", P.dark][j]);
          if (j === 1 || j === 2) for (let k = 1; k <= 3; k++) line(edge.map(([x, v]) => [x + 1.6 * k, v + 6 * k]), j === 1 ? "#87a89a" : "#628a7c", 0.7);
        });
        mast(284, 185, 0.89);
        for (const [x, v, k] of [[4, 209, 1.4], [21, 209, 0.85], [60, 215, 1], [71, 218, 0.62], [322, 193, 0.86], [337, 190, 1.25], [352, 185, 1.1]]) forest(x, v, k, P.dark);
        c.restore();
      }
      function header(leftText, rightText, dark = false) {
        const col = dark ? P.light : P.ink;
        fork(18, 4, col, 0.67);
        txt(leftText, 39, 14, 12, col, 650);
        txt(rightText, 342, 14, 11, dark ? P.mint : P.muted, 500, "right");
        line([[18, 34], [342, 34]], dark ? "#58736c" : P.line);
      }
      function home() {
        const total = Object.keys(s.save.best).length;
        header("山野声音档案", "声音采集站  /  26", true);
        txt("山谷调音师", 17, 85, 49, P.paper, 800, "left", "serif");
        txt("循着原声，修好山谷里的每一道回音。", 20, 133, 15, P.mint);
        const artTop = 163, artBottom = h - 220;
        landscape(artTop, artBottom - artTop, 0);
        txt("山谷电台", 21, artTop + 21, 12, P.ink, 650);
        line([[20, artBottom + 2], [340, artBottom + 2]], "#53716b");
        const resume = s.save.draft || total;
        txt(resume ? "接收记录" : "首段待接收", 20, h - 186, 13, P.mint);
        txt(number(s.save.id) + "  /  " + chapters2[Math.floor((s.save.id - 1) / 15)][0], 20, h - 153, 26, P.paper, 650);
        txt(total + " / 150 已校准", 339, h - 152, 13, P.mint, 600, "right");
        button("continue", resume ? "继续调音  →" : "进入山谷  →", 18, h - 120, 324, 52, P.gold, P.deep);
        button("atlas", "打开曲谱册", 18, h - 56, 324, 48, null, P.paper, "#608078");
      }
      function atlas() {
        header("山野声音档案", "曲谱册");
        txt("山谷路线", 18, 70, 34, P.ink, 750, "left", "serif");
        txt("选一个采集站，翻开它的十五段旋律。", 18, 105, 14, P.muted);
        const b = Math.min(81, (h - 208) / 5 - 7);
        chapters2.forEach((ch, i) => {
          const x = 18 + i % 2 * 166, y = 139 + Math.floor(i / 2) * (b + 8);
          const done = Object.keys(s.save.best).filter((n) => Math.floor((Number(n) - 1) / 15) === i).length;
          box(x, y, 158, b, i === s.chapter ? P.dark : "#e9e8d4", null, 6);
          const ink = i === s.chapter ? P.light : P.ink, sub = i === s.chapter ? P.mint : P.muted;
          txt(number(i + 1, 2) + "  /  " + ch[0], x + 10, y + b * 0.34, 17, ink, 680);
          txt(ch[1] + " · " + done + "/15", x + 10, y + b * 0.73, 12, sub);
          area("chapter-" + i, x, y, 158, b);
        });
        button("home", "返回电台", 18, h - 54, 324, 47, P.pale, P.ink);
      }
      function list() {
        const n = s.chapter, ch = chapters2[n];
        header("曲谱册", "第" + series[n] + "章");
        txt(ch[0], 18, 76, 40, P.ink, 750, "left", "serif");
        txt(ch[2], 19, 119, 15, P.muted);
        landscape(142, Math.min(122, h * 0.17), n + 1);
        const y0 = 151 + Math.min(122, h * 0.17), b = (h - y0 - 83) / 5 - 6;
        for (let i = 0; i < 15; i++) {
          const id = n * 15 + i + 1, x = 18 + i % 3 * 110, y = y0 + Math.floor(i / 3) * (b + 7);
          const done = s.save.best[id], current = s.save.id === id;
          box(x, y, 103, b, current ? P.dark : done ? P.pale : "#ecebd9", current ? null : P.line, 6);
          txt(number(id), x + 51.5, y + b / 2, 18, current ? P.paper : P.ink, 700, "center");
          if (done) dot(x + 89, y + 10, 3, current ? P.gold : P.green);
          area("level-" + id, x, y, 103, b);
        }
        button("atlas", "返回路线", 18, h - 53, 324, 46, P.pale, P.ink);
      }
      function graph(y, b) {
        const l = s.level, n = l.target.length, points = l.target.map((v) => v + l.shift), selected = s.selected;
        box(18, y, 324, b, P.dark, null, 11);
        txt("音高图", 31, y + 21, 14, P.light, 700);
        txt(s.save.assisted ? l.relative ? "空圈 移调参照  /  实点 回声" : "空圈 原声  /  实点 回声" : "听辨模式", 31, y + 43, 11, P.mint);
        box(232, y + 9, 98, 31, s.save.assisted ? "#345b54" : "#28494a", null, 6);
        txt(s.save.assisted ? "隐藏辅助  ◉" : "显示辅助  ○", 281, y + 25, 12, P.light, 650, "center");
        area("assist", 227, y + 4, 110, 43);
        const low = Math.min(...points, ...s.notes) - 2, high = Math.max(...points, ...s.notes) + 2;
        const axisTop = y + 62, axisBottom = y + b - 43;
        const dx = 286 / n, xx = (i) => 37 + dx * (i + 0.5);
        const yy = (v) => axisBottom - (v - low) * (axisBottom - axisTop) / (high - low);
        const active = s.voice.track;
        const time = Date.now() - s.voice.started;
        const pi = active === "reference" || active === "echo" ? s.voice.onsets.findIndex((v, i, a) => i < a.length - 1 && time >= v && time < a[i + 1]) : -1;
        for (let k = 0; k < 4; k++) {
          const a = axisTop + (axisBottom - axisTop) * k / 3;
          line([[31, a], [329, a]], "#355451");
        }
        if (s.save.assisted) {
          line(points.map((v, i) => [xx(i), yy(v)]), "#b6ccaf", 1);
          line(s.notes.map((v, i) => [xx(i), yy(v)]), P.gold, 2);
        }
        for (let i = 0; i < n; i++) {
          const x = xx(i), np = s.save.assisted ? yy(s.notes[i]) : (axisTop + axisBottom) / 2;
          if (i === selected) line([[x, y + 54], [x, y + b - 32]], "#699185");
          if (s.save.assisted) dot(x, yy(points[i]), 7, null, "#e5f4da", 2);
          if (i === pi) dot(x, np, 12, null, P.gold, 2);
          dot(x, np, s.save.assisted ? 3.5 : 4, s.save.assisted ? P.gold : P.mint);
          const labelY = y + b - 20;
          if (l.knobs[i] !== null) {
            box(x - 12, labelY - 12, 24, 24, i === selected ? P.gold : "#365d55", null, 6);
            txt(i + 1, x, labelY, 13, i === selected ? P.deep : P.light, 700, "center");
          } else txt(i + 1, x, labelY, 12, P.mint, 500, "center");
          area("note-" + i, x - dx / 2, y + 51, dx, b - 54);
        }
      }
      function playScreen() {
        const l = s.level, ch = chapters2[l.chapter], extra = h - 600;
        header("第" + series[l.chapter] + "章  /  " + ch[0], number(l.id) + "  /  150");
        txt(ch[1], 18, 69, 32, P.ink, 750, "left", "serif");
        txt("玩法 ?", 338, 68, 14, P.green, 650, "right");
        area("guide", 272, 43, 72, 47);
        txt(l.relative ? "首音为锚，让相邻音程一致。" : "比较两段旋律，让每个音高一致。", 18, 107, 14, P.muted);
        const by = 131 + Math.min(18, extra * 0.12);
        button("reference", s.voice.track === "reference" ? "♪  正在播原声" : s.heard.reference ? "▷  重听原声" : "▷  听原声", 18, by, 157, 47, P.pale, P.ink);
        button("echo", s.voice.track === "echo" ? "♪  正在播回声" : s.heard.echo ? "▷  重听回声" : "▷  听回声", 184, by, 158, 47, "#edd9b7", P.ink);
        const gy = by + 59, gb = h - gy - 252;
        graph(gy, gb);
        const t = h - 239, link = l.knobs[s.selected];
        const info = link.length ? "第 " + (link[0] + 1) + " 音" + (link[1] > 0 ? "同向" : "反向") + "联动" : "单音调节";
        txt("音位 " + number(s.selected + 1, 2), 20, t + 12, 20, P.ink, 700);
        txt(info, 340, t + 13, 14, P.muted, 500, "right");
        button("down", "−   降半音", 18, t + 38, 157, 51, "#ebe8d6", P.ink, P.line);
        button("up", "＋   升半音", 184, t + 38, 158, 51, "#ebe8d6", P.ink, P.line);
        const delta = residual2(l, s.notes)[s.selected];
        let status = "点图中带底色的编号，选音调高低。";
        if (s.save.assisted) status = delta === 0 ? "所选音位已对齐，可查看其他音位。" : "所选音位偏" + (delta > 0 ? "高" : "低") + " " + Math.abs(delta) + " 个半音。";
        txt(s.saveError ? "本机存档暂不可用。" : s.message || status, 20, t + 110, 13, s.message ? P.copper : P.muted, 550);
        button("check", "校对旋律  →", 18, t + 133, 324, 48, P.dark, P.light);
        button("restart", "重新调音", 18, h - 46, 153, 40, null, P.muted);
        button("atlas", "打开曲谱册", 189, h - 46, 153, 40, null, P.muted);
      }
      function guide() {
        const l = s.level;
        header("调音手册", number(l.id) + "  /  150");
        txt("怎么调音", 18, 79, 36, P.ink, 750, "left", "serif");
        const lines = [
          ["01  聆听", "点「听原声」和「听回声」，可以重复播放。"],
          ["02  选音", "点音高图里带底色的编号，试听这个回声音。"],
          ["03  调音", "低了升半音，高了降半音。留意联动音位。"],
          ["04  辅助", "打开音高图，让实点靠近空圈。"],
          ["05  校对", l.relative ? "本章允许整体移调，比较音与音之间的距离。" : "所有音高一致后，点「校对旋律」完成。"]
        ];
        lines.forEach(([a, b], i) => {
          const y = 142 + i * 73;
          txt(a, 20, y, 18, P.ink, 680);
          txt(b, 20, y + 30, 14, P.muted);
          line([[20, y + 51], [340, y + 51]], P.line);
        });
        button("back", "回到乐谱", 18, h - 64, 324, 52);
      }
      function result() {
        const l = s.level, last = l.id === 150, total = Object.keys(s.save.best).length;
        header("山野声音档案", "已收录  /  " + number(l.id), true);
        txt(last ? "云顶回信" : "回声已对齐", 18, 87, 39, P.paper, 750, "left", "serif");
        txt(last ? total === 150 ? "150 段旋律全部归档，山谷合奏完成。" : "已录下终曲，可回曲谱册补齐沿途旋律。" : "第" + series[l.chapter] + "章 · " + chapters2[l.chapter][0] + "的第 " + number(l.id) + " 段旋律已归档。", 19, 136, 14, P.mint);
        const y = 164, b = h - 387;
        landscape(y, b, l.id);
        txt("本次调节", 20, h - 199, 12, P.mint);
        txt("个人最少", 146, h - 199, 12, P.mint);
        txt("已校准", 267, h - 199, 12, P.mint);
        txt(s.moves + " 步", 20, h - 166, 24, P.light, 700);
        txt(s.save.best[l.id] + " 步", 146, h - 166, 24, P.light, 700);
        txt(total + "/150", 267, h - 166, 19, P.light, 700);
        button(last ? "atlas" : "next", last ? "翻阅曲谱册  →" : "接收下一段  →", 18, h - 123, 324, 52, P.gold, P.deep);
        button("restart", "再调一次", 18, h - 56, 156, 47, null, P.light, "#607e77");
        button(last ? "home" : "atlas", last ? "回到电台" : "曲谱册", 184, h - 56, 158, 47, null, P.light, "#607e77");
      }
      function draw() {
        if (timer !== null) {
          clearTimeout(timer);
          timer = null;
        }
        hits = [];
        const dark = s.screen === "home" || s.screen === "result";
        c.setTransform(ratio, 0, 0, ratio, 0, 0);
        c.fillStyle = dark ? P.dark : P.paper;
        c.fillRect(0, 0, sw, sh);
        c.translate(left, top);
        c.scale(scale, scale);
        if (s.screen === "home") home();
        else if (s.screen === "atlas") atlas();
        else if (s.screen === "list") list();
        else if (s.screen === "guide") guide();
        else if (s.screen === "result") result();
        else playScreen();
        if (s.screen === "play" && s.voice.track && Date.now() - s.voice.started < s.voice.onsets[s.voice.onsets.length - 1] + 180) {
          timer = setTimeout(draw, 90);
        }
      }
      function resize() {
        const a = api2.getWindowInfo ? api2.getWindowInfo() : api2.getSystemInfoSync();
        sw = a.windowWidth || a.screenWidth;
        sh = a.windowHeight || a.screenHeight;
        const safe = a.safeArea || {}, menu = api2.getMenuButtonBoundingClientRect ? api2.getMenuButtonBoundingClientRect() : null;
        const safeTop = Math.max(8, safe.top || 0, menu && menu.bottom || 0) + 7, safeBottom = Math.min(sh, safe.bottom || sh) - 7;
        const safeLeft = Math.max(0, safe.left || 0), safeRight = Math.min(sw, safe.right || sw);
        scale = Math.min((safeRight - safeLeft) / width, (safeBottom - safeTop) / 600);
        h = Math.min(800, (safeBottom - safeTop) / scale);
        left = safeLeft + (safeRight - safeLeft - width * scale) / 2;
        top = safeTop + (safeBottom - safeTop - h * scale) / 2;
        ratio = Math.min(3, a.pixelRatio || 1);
        canvas.width = Math.round(sw * ratio);
        canvas.height = Math.round(sh * ratio);
        draw();
      }
      function point(e) {
        const t = e.changedTouches && e.changedTouches[0] || e.touches && e.touches[0];
        if (!t) return null;
        return { x: ((t.clientX == null ? t.x : t.clientX) - left) / scale, y: ((t.clientY == null ? t.y : t.clientY) - top) / scale };
      }
      function at(p) {
        return p && hits.find((a) => p.x >= a.x && p.x < a.x + a.w && p.y >= a.y && p.y < a.y + a.h);
      }
      function start(e) {
        const hit = at(point(e));
        held = hit && hit.id;
      }
      function end(e) {
        const hit = at(point(e)), id = held;
        held = null;
        if (hit && id === hit.id) onAction(id);
      }
      function areas() {
        return hits.map((a) => ({ id: a.id, x: Math.round(left + (a.x + a.w / 2) * scale), y: Math.round(top + (a.y + a.h / 2) * scale) }));
      }
      return { resize, draw, start, end, cancel: () => {
        held = null;
      }, areas };
    }
    module.exports = { createView: createView2 };
  }
});

// game.js
var { chapters, makeLevel, residual, nudge } = require_score();
var { createVoice } = require_sound();
var { createView } = require_view();
var api = tt;
var key = "valley-tuner-26-progress-v1";
var voice = createVoice(api);
function readSave() {
  let data = {};
  try {
    data = JSON.parse(api.getStorageSync(key) || "{}") || {};
  } catch (_) {
  }
  const valid = (n) => Number.isInteger(n) && n >= 1 && n <= 150;
  const best = {};
  for (const id of Object.keys(data.best || {})) {
    if (valid(Number(id)) && Number.isInteger(data.best[id]) && data.best[id] > 0) best[id] = data.best[id];
  }
  return { id: valid(data.id) ? data.id : 1, draft: data.draft || null, best, assisted: data.assisted !== false };
}
var save = readSave();
var portfolioMelodyLevel = tt.stage;
if (save.id !== portfolioMelodyLevel) {
  save.id = portfolioMelodyLevel;
  save.draft = null;
}
var state = {
  screen: "home",
  level: makeLevel(save.id),
  selected: 0,
  notes: [],
  moves: 0,
  chapter: Math.floor((save.id - 1) / 15),
  message: "",
  heard: {},
  events: 0,
  last: "启动",
  saveError: false,
  save,
  voice: voice.state
};
function persist() {
  try {
    api.setStorageSync(key, JSON.stringify(save));
    state.saveError = false;
  } catch (_) {
    state.saveError = true;
  }
}
function draft() {
  save.id = state.level.id;
  save.draft = { id: save.id, notes: state.notes.slice(), moves: state.moves, selected: state.selected };
  persist();
}
function enter(id, resume) {
  tt.startStage(id);
  const level = makeLevel(id), cached = resume && save.draft;
  const valid = cached && cached.id === id && Array.isArray(cached.notes) && cached.notes.length === level.target.length && cached.notes.every((p) => Number.isInteger(p) && p >= 30 && p <= 100) && Number.isInteger(cached.moves) && cached.moves >= 0 && Number.isInteger(cached.selected) && level.knobs[cached.selected] != null;
  Object.assign(state, {
    screen: "play",
    level,
    chapter: level.chapter,
    notes: valid ? cached.notes.slice() : level.initial.slice(),
    selected: valid ? cached.selected : level.knobs.findIndex((k) => k !== null),
    moves: valid ? cached.moves : 0,
    message: "",
    heard: {}
  });
  voice.stop();
  draft();
}
function play(track) {
  const l = state.level;
  const one = track === "note";
  const notes = one ? [state.notes[state.selected]] : track === "reference" ? l.target : state.notes;
  const success = voice.play(track, notes, one ? [2] : l.beats, one ? 160 : l.tick);
  if (success) state.heard[track] = true;
  else state.message = "声音暂时不可用，可打开音高图继续。";
}
function action(id) {
  state.last = id;
  state.events++;
  const l = state.level;
  if (id === "continue") enter(save.id, true);
  else if (id === "atlas") {
    voice.stop();
    state.screen = "atlas";
    state.chapter = Math.floor((save.id - 1) / 15);
  } else if (id === "home") {
    voice.stop();
    state.screen = "home";
  } else if (id.startsWith("chapter-")) {
    state.chapter = Number(id.slice(8));
    state.screen = "list";
  } else if (id.startsWith("level-")) {
    const n = Number(id.slice(6));
    enter(n, n === save.id);
  } else if (id === "restart") enter(l.id, false);
  else if (id === "next") enter(Math.min(150, l.id + 1), false);
  else if (id === "guide") {
    state.screen = "guide";
    voice.stop();
  } else if (id === "back") state.screen = "play";
  else if (id === "reference" || id === "echo") {
    state.message = "";
    play(id);
  } else if (id === "assist") {
    save.assisted = !save.assisted;
    persist();
  } else if (id.startsWith("note-")) {
    const i = Number(id.slice(5));
    if (l.knobs[i] === null) {
      state.message = "这是参照音位，请选择带旋钮的音位。";
    } else {
      state.selected = i;
      state.message = "";
      draft();
      play("note");
    }
  } else if (id === "up" || id === "down") {
    if (nudge(l, state.notes, state.selected, id === "up" ? 1 : -1)) {
      state.moves++;
      state.message = "";
      draft();
      play("note");
    } else state.message = "已到音域边界，请向另一侧调音。";
  } else if (id === "check") {
    const off = residual(l, state.notes).filter((n) => n !== 0).length;
    if (off) state.message = "还有 " + off + " 个音位偏离，再听听回声。";
    else {
      voice.stop();
      state.screen = "result";
      tt.finishStage(true, l.id);
      save.best[l.id] = Math.min(save.best[l.id] || Infinity, state.moves);
      const next = l.id < 150 ? l.id + 1 : Array.from({ length: 150 }, (_, i) => i + 1).find((n) => !save.best[n]) || 150;
      save.id = next;
      save.draft = null;
      persist();
    }
  }
  view.draw();
  logEvent();
}
var view = createView(api, state, action);
function probe() {
  return {
    screen: state.screen,
    level: state.level.id,
    chapter: state.chapter + 1,
    selected: state.selected + 1,
    notes: state.notes.slice(),
    moves: state.moves,
    completed: Object.keys(save.best).length,
    resume: save.id,
    message: state.message,
    assisted: save.assisted,
    saveError: state.saveError,
    playCalls: voice.state.count,
    audioEnded: voice.state.ended,
    audioError: voice.state.error,
    last: state.last,
    events: state.events,
    hitAreas: view.areas()
  };
}
function logEvent() {
  const data = probe();
  delete data.hitAreas;
  console.info("[山谷调音] " + JSON.stringify(data));
}
if (typeof GameGlobal !== "undefined") GameGlobal.valleyState = probe;
if (typeof globalThis !== "undefined") globalThis.valleyState = probe;
api.onTouchStart(view.start);
api.onTouchEnd(view.end);
if (api.onTouchCancel) api.onTouchCancel(view.cancel);
if (api.onWindowResize) api.onWindowResize(view.resize);
if (api.onHide) api.onHide(() => {
  voice.stop();
  if (state.screen === "play") draft();
});
if (api.onShow) api.onShow(view.resize);
view.resize();
logEvent();
