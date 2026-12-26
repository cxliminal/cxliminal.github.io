import { shells as shellStage, splits, matches } from "../stages/shells.js";
var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};

// round.js
var require_round = __commonJS({
  "round.js"(exports, module) {
    function roundAt(index) { return shellStage(index + 1); }
    var Round2 = class {
      constructor(index) {
        const { shells, heavy, light, firstLoad, clues } = roundAt(index);
        this.clues = clues;
        this.openings = [...splits(shells.length)].filter(plan => clues.every(clue => matches(clue, plan)));
        this.suspects = shells.slice();
        this.light = light;
        this.firstLoad = firstLoad;
        this.index = index;
        this.shells = shells;
        this.heavy = heavy;
        this.limit = 2;
        this.phase = "placing";
        this.pans = { left: [], right: [] };
        this.side = "left";
        this.history = [];
        this.guessing = false;
        this.guess = null;
      }
      get remaining() {
        return this.limit - this.history.length;
      }
      get calibrated() {
        if (this.history.length) return true;
        return this.clues.every(clue => matches(clue, this.groups));
      }
      get groups() {
        return Object.fromEntries(this.shells.map(id => [id, this.panOf(id) || "outside"]));
      }
      get full() {
        return this.pans.left.length === this.firstLoad && this.pans.right.length === this.firstLoad;
      }
      get nextHint() {
        if (this.history.length) return "把两枚候选贝壳分别放上左盘和右盘。";
        const placed = this.shells.filter(id => this.panOf(id));
        const compatible = this.openings.find(plan => placed.every(id => plan[id] === this.panOf(id)));
        if (!compatible) {
          let best = null, fewest = Infinity;
          for (const plan of this.openings) {
            const remove = placed.filter(id => plan[id] !== this.panOf(id));
            if (remove.length < fewest) { best = remove[0]; fewest = remove.length; }
          }
          return "这条路走不通。请先取回 " + best + " 号贝壳。";
        }
        const next = this.shells.find(id => !this.panOf(id) && compatible[id] !== "outside");
        return next ? "试试把 " + next + " 号贝壳放入" + (compatible[next] === "left" ? "左盘。" : "右盘。") : "全部条件都满足了，可以称量。";
      }
      get canWeigh() {
        return this.phase === "placing" && !this.guessing && this.remaining > 0 && this.pans.left.length > 0 && this.pans.left.length === this.pans.right.length &&
          this.calibrated && (!this.firstLoad || this.history.length > 0 || this.pans.left.length === this.firstLoad);
      }
      get result() {
        return this.phase === "weighed" ? this.history[this.history.length - 1] : null;
      }
      panOf(id) {
        if (this.pans.left.includes(id)) return "left";
        if (this.pans.right.includes(id)) return "right";
        return null;
      }
      focus(side) {
        if (this.phase !== "placing" || this.guessing || !["left", "right"].includes(side)) return false;
        this.side = side;
        return true;
      }
      place(id) {
        if (this.phase !== "placing" || this.guessing || !this.shells.includes(id)) return null;
        const current = this.panOf(id);
        const target = this.pans[this.side];
        if (current === this.side) {
          target.splice(target.indexOf(id), 1);
          return "removed";
        }
        if (target.length >= (this.history.length ? Math.floor(this.shells.length / 2) : this.firstLoad)) return "full";
        if (current) this.pans[current].splice(this.pans[current].indexOf(id), 1);
        target.push(id);
        return "placed";
      }
      weigh() {
        if (!this.canWeigh) return null;
        const { left, right } = this.pans;
        const side = this.panOf(this.heavy);
        const heavier = !side ? "balanced" : !this.light ? side : side === "left" ? "right" : "left";
        const record = { left: left.slice().sort(), right: right.slice().sort(), heavier };
        this.suspects = this.suspects.filter(id => {
          const pan = this.panOf(id);
          if (heavier === "balanced") return !pan;
          return pan && ((heavier === pan) !== this.light);
        });
        this.history.push(record);
        this.phase = "weighed";
        return record;
      }
      prepareNext() {
        if (this.phase !== "weighed" || this.guessing || !this.remaining) return false;
        this.phase = "placing";
        this.pans = { left: [], right: [] };
        this.side = "left";
        return true;
      }
      beginGuess() {
        if (this.guessing || !this.history.length || !["placing", "weighed"].includes(this.phase)) return false;
        this.guessing = true;
        return true;
      }
      choose(id) {
        if (!this.guessing || !this.shells.includes(id)) return false;
        this.guess = id;
        return true;
      }
      cancelGuess() {
        if (!this.guessing) return false;
        this.guessing = false;
        this.guess = null;
        return true;
      }
      confirm() {
        if (!this.guessing || !this.guess) return null;
        this.guessing = false;
        this.phase = this.guess === this.heavy ? "won" : "lost";
        return this.phase;
      }
    };
    module.exports = { Round: Round2, roundAt };
  }
});

// art.js
var require_art = __commonJS({
  "art.js"(exports, module) {
    function makeArt2(ctx2) {
      function rect2(x, y, width2, height2, radius, fill, stroke) {
        const r = Math.min(radius, width2 / 2, height2 / 2);
        ctx2.beginPath();
        ctx2.moveTo(x + r, y);
        ctx2.arcTo(x + width2, y, x + width2, y + height2, r);
        ctx2.arcTo(x + width2, y + height2, x, y + height2, r);
        ctx2.arcTo(x, y + height2, x, y, r);
        ctx2.arcTo(x, y, x + width2, y, r);
        ctx2.closePath();
        if (fill) {
          ctx2.fillStyle = fill;
          ctx2.fill();
        }
        if (stroke) {
          ctx2.strokeStyle = stroke;
          ctx2.lineWidth = 1;
          ctx2.stroke();
        }
      }
      function label2(value, x, y, size, color, options = {}) {
        const { weight = 600, align = "left", serif = false, maxWidth } = options;
        ctx2.font = weight + " " + size + "px " + (serif ? "serif" : "sans-serif");
        ctx2.textAlign = align;
        ctx2.textBaseline = "middle";
        ctx2.fillStyle = color;
        if (maxWidth) ctx2.fillText(value, x, y, maxWidth);
        else ctx2.fillText(value, x, y);
      }
      function line2(x, y, endX, endY, color, width2 = 1) {
        ctx2.beginPath();
        ctx2.moveTo(x, y);
        ctx2.lineTo(endX, endY);
        ctx2.strokeStyle = color;
        ctx2.lineWidth = width2;
        ctx2.stroke();
      }
      function circle2(x, y, radius, fill, stroke) {
        ctx2.beginPath();
        ctx2.arc(x, y, radius, 0, Math.PI * 2);
        if (fill) {
          ctx2.fillStyle = fill;
          ctx2.fill();
        }
        if (stroke) {
          ctx2.strokeStyle = stroke;
          ctx2.lineWidth = 1;
          ctx2.stroke();
        }
      }
      function gradient2(y, height2, top, bottom) {
        const fill = ctx2.createLinearGradient(0, y, 0, y + height2);
        fill.addColorStop(0, top);
        fill.addColorStop(1, bottom);
        return fill;
      }
      function shell2(x, y, size, rotation = 0) {
        ctx2.save();
        ctx2.translate(x, y);
        ctx2.scale(size / 60, size / 60);
        ctx2.rotate(rotation);
        ctx2.lineJoin = "round";
        ctx2.beginPath();
        ctx2.moveTo(-7, 21);
        ctx2.bezierCurveTo(-12, 16, -25, 11, -29, 1);
        ctx2.bezierCurveTo(-32, -7, -28, -13, -22, -15);
        ctx2.bezierCurveTo(-20, -22, -12, -25, -6, -23);
        ctx2.bezierCurveTo(-2, -27, 4, -27, 8, -23);
        ctx2.bezierCurveTo(14, -25, 21, -20, 23, -15);
        ctx2.bezierCurveTo(31, -13, 33, -5, 29, 2);
        ctx2.bezierCurveTo(24, 12, 12, 16, 7, 21);
        ctx2.quadraticCurveTo(0, 26, -7, 21);
        ctx2.fillStyle = gradient2(-26, 51, "#fff0c8", "#de9c74");
        ctx2.fill();
        ctx2.strokeStyle = "#a55645";
        ctx2.lineWidth = 1.15;
        ctx2.stroke();
        const ribs = [[-24, -7], [-17, -17], [-9, -20], [0, -23], [9, -20], [17, -17], [24, -7]];
        for (const [endX, endY] of ribs) {
          ctx2.beginPath();
          ctx2.moveTo(endX * 0.16, 18);
          ctx2.quadraticCurveTo(endX * 0.83 - 2, 3, endX, endY);
          ctx2.strokeStyle = "#b4715e";
          ctx2.lineWidth = 1.1;
          ctx2.stroke();
          ctx2.beginPath();
          ctx2.moveTo(endX * 0.17 + 2, 16);
          ctx2.quadraticCurveTo(endX * 0.79 + 1, 1, endX + 2, endY + 3);
          ctx2.strokeStyle = "#fff6d4";
          ctx2.lineWidth = 0.8;
          ctx2.stroke();
        }
        ctx2.beginPath();
        ctx2.ellipse(0, 19, 7, 3.4, 0, 0, Math.PI * 2);
        ctx2.fillStyle = "#ab6450";
        ctx2.fill();
        ctx2.restore();
      }
      function balance2(x, y, zoom, tilt, pans = { left: [], right: [] }, showLabels = true) {
        ctx2.save();
        ctx2.translate(x, y);
        ctx2.scale(zoom, zoom);
        const brass = "#e9ba74";
        const light = "#ffe3a3";
        const bronze = "#9b6843";
        const lift = Math.sin(tilt) * 99;
        const arm = Math.cos(tilt) * 99;
        ctx2.beginPath();
        ctx2.ellipse(0, 94, 66, 6, 0, 0, 2 * Math.PI);
        ctx2.fillStyle = "#0b2c37";
        ctx2.fill();
        rect2(-5, -4, 10, 86, 4, gradient2(-4, 86, light, bronze));
        line2(0, 9, 0, 75, "#ffdc97", 1);
        rect2(-36, 76, 72, 8, 4, brass);
        rect2(-54, 83, 108, 9, 4, bronze);
        line2(-46, 84, 46, 84, light, 1);
        line2(-arm, -lift, arm, lift, bronze, 8);
        line2(-arm, -lift - 1, arm, lift - 1, brass, 4);
        for (const [side, px, py] of [["left", -arm, -lift], ["right", arm, lift]]) {
          line2(px, py + 2, px - 46, py + 61, light);
          line2(px, py + 2, px + 46, py + 61, light);
          circle2(px, py, 4, light, bronze);
          const items = pans[side];
          items.forEach((id, i) => {
            const itemX = px + (i - (items.length - 1) / 2) * 19;
            shell2(itemX, py + 49, 21);
            if (showLabels) {
              circle2(itemX, py + 45, 6.7, "#fbedcd");
              label2(id, itemX, py + 45, 8, "#272e29", { align: "center", weight: 800 });
            }
          });
          ctx2.beginPath();
          ctx2.moveTo(px - 50, py + 61);
          ctx2.quadraticCurveTo(px - 45, py + 79, px, py + 79);
          ctx2.quadraticCurveTo(px + 45, py + 79, px + 50, py + 61);
          ctx2.closePath();
          ctx2.fillStyle = gradient2(py + 61, 18, brass, bronze);
          ctx2.fill();
          line2(px - 51, py + 61, px + 51, py + 61, light, 2);
        }
        circle2(0, 0, 10, brass, bronze);
        circle2(0, 0, 3.8, "#143845", light);
        ctx2.restore();
      }
      function harbor2(x, y, width2, height2) {
        ctx2.save();
        rect2(x, y, width2, height2, 19, gradient2(y, height2, "#173a4a", "#236b70"));
        ctx2.clip();
        ctx2.translate(x, y);
        circle2(263, 91, 56, "#f3ba79");
        circle2(263, 91, 66, null, "#a58269");
        for (let row = 0; row < 5; row++) {
          const waveY = 154 + row * 9;
          line2(180 + row * 8, waveY, 329 - row * 5, waveY, "#98b2a0");
        }
        ctx2.beginPath();
        ctx2.moveTo(0, 180);
        ctx2.bezierCurveTo(49, 135, 77, 191, 126, 155);
        ctx2.quadraticCurveTo(168, 138, 208, 170);
        ctx2.quadraticCurveTo(282, 202, width2, 154);
        ctx2.lineTo(width2, height2);
        ctx2.lineTo(0, height2);
        ctx2.closePath();
        ctx2.fillStyle = "#18545e";
        ctx2.fill();
        ctx2.beginPath();
        ctx2.moveTo(0, 265);
        ctx2.bezierCurveTo(108, 226, 182, 293, width2, 218);
        ctx2.lineTo(width2, height2);
        ctx2.lineTo(0, height2);
        ctx2.closePath();
        ctx2.fillStyle = "#123d48";
        ctx2.fill();
        for (let i = 0; i < 58; i++) {
          const dotX = (i * 67 + 9) % width2;
          const dotY = height2 - 7 - i * 29 % 40;
          circle2(dotX, dotY, i % 4 === 0 ? 1.5 : 0.7, i % 3 === 0 ? "#779381" : "#456570");
        }
        shell2(53, height2 - 36, 48, -0.44);
        shell2(295, height2 - 29, 55, 0.37);
        ctx2.restore();
      }
      return { rect: rect2, label: label2, line: line2, circle: circle2, gradient: gradient2, shell: shell2, balance: balance2, harbor: harbor2 };
    }
    module.exports = { makeArt: makeArt2 };
  }
});

// game.js
var { Round } = require_round();
var { makeArt } = require_art();
var api = tt;
var canvas = api.createCanvas();
var ctx = canvas.getContext("2d");
var { rect, label, line, circle, gradient, shell, balance, harbor } = makeArt(ctx);
var colors = {
  panel: "#fff8e8",
  edge: "#d9cbb3",
  ink: "#173843",
  muted: "#496162",
  dark: "#173e4b",
  sea: "#086064",
  seaLight: "#d7e9dd",
  gold: "#edbd76",
  clay: "#8d432f",
  clayLight: "#f6dfc7"
};
var width = 390;
var height = 704;
var places = ["潮间带", "礁石湾", "外海滩"];
var outcomes = {
  balanced: { title: "两盘平衡" },
  left: { title: "左盘偏重" },
  right: { title: "右盘偏重" }
};
var viewport = null;
var hotspots = [];
var shellLevel = tt.stage;
var trait = shellStage(shellLevel).light ? "偏轻" : "偏重";
var round = null;
var notice = "";
var press = null;
function log(event, data = {}) {
  console.info("[SHELL-13] " + JSON.stringify({ event, ...round ? { round: round.index + 1 } : {}, ...data }));
}
function resize() {
  const info = typeof api.getWindowInfo === "function" ? api.getWindowInfo() : api.getSystemInfoSync();
  const w = info.windowWidth || info.screenWidth;
  const h = info.windowHeight || info.screenHeight;
  const capsule = api.getMenuButtonBoundingClientRect ? api.getMenuButtonBoundingClientRect() : null;
  const safe = info.safeArea || {};
  const top = Math.max(10, safe.top || 0, capsule && capsule.bottom || 0) + 8;
  const bottom = Math.max(8, h - (safe.bottom || h)) + 8;
  const left = Math.max(0, safe.left || 0);
  const right = Math.min(w, safe.right || w);
  const usable = h - top - bottom;
  const scale = Math.min((right - left) / width, usable / height);
  const ratio = Math.min(3, Math.max(1, info.pixelRatio || 1));
  const x = left + (right - left - width * scale) / 2;
  const y = top + (usable - height * scale) / 2;
  if (!viewport || [w, h, ratio, x, y, scale].some((value, i) => value !== viewport.key[i])) {
    viewport = { w, h, ratio, x, y, scale, key: [w, h, ratio, x, y, scale] };
    press = null;
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
    log("viewport", { width: w, height: h, ratio, x, y, scale, top, bottom });
  }
  draw();
}
function hotspot(x, y, w, h, run) {
  hotspots.push({ x, y, w, h, run });
}
function button(title, x, y, w, h, run, tone = "primary") {
  const fill = tone === "primary" ? colors.sea : tone === "quiet" ? colors.panel : "#e9deca";
  const edge = tone === "primary" ? "#084c53" : colors.edge;
  const ink = tone === "primary" ? "#fff9e5" : colors.muted;
  rect(x, y + 3, w, h, 12, tone === "primary" ? "#0e4650" : "#dfd0b6");
  rect(x, y, w, h, 12, fill, edge);
  label(title, x + w / 2, y + h / 2, 17, ink, { weight: 800, align: "center", maxWidth: w - 16 });
  hotspot(x, y, w, h + 3, run);
}
function background() {
  const { w, h, ratio, scale, x, y } = viewport;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.fillStyle = gradient(0, h, "#fbf2de", "#eee2c9");
  ctx.fillRect(0, 0, w, h);
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  for (let i = 0; i < 220; i++) {
    const px = (i * 101 + 25) % width;
    const py = (i * 199 + 5) % height;
    circle(px, py, i % 5 ? 0.55 : 0.9, "#dfd0b3");
  }
}
function masthead(section) {
  label("贝壳称量所", 24, 20, 15, colors.sea, { weight: 800 });
  label(section, 366, 20, 12, colors.muted, { align: "right" });
  line(24, 37, 366, 37, "#b6bca7");
}
function intro() {
  masthead("海岸调查站");
  label("哪枚贝壳" + trait + "？", 22, 70, 36, colors.ink, { weight: 800, serif: true });
  label("相同的外壳里，只有一枚重量不同。", 24, 107, 15, colors.muted);
  harbor(22, 130, 346, 334);
  line(43, 175, 97, 175, "#89aaa1");
  line(43, 180, 75, 180, "#89aaa1");
  balance(195, 274, 0.94, -0.12, { left: ["A", "B"], right: ["C", "D"] }, false);
  const instructions = [
    ["分组", "左盘、右盘、盘外算三组。读下方线索。"],
    ["称量", "选盘再点贝壳。两盘等量，最多称两次。"],
    ["指认", "根据平衡或倾斜，找出" + trait + "的一枚。"]
  ];
  instructions.forEach(([title, detail], i) => {
    const y = 494 + i * 45;
    circle(38, y, 13, colors.seaLight);
    label(String(i + 1), 38, y, 13, colors.sea, { weight: 800, align: "center" });
    label(title, 60, y, 15, colors.ink, { weight: 800 });
    label(detail, 104, y, 14, colors.muted, { maxWidth: 260 });
    line(24, y + 22, 366, y + 22, colors.edge);
  });
  button("开始称量", 22, 645, 346, 51, startRound);
}
function startRound() {
  round = new Round(shellLevel - 1);
  tt.startStage(shellLevel);
  notice = "";
  log("round_started", { location: places[round.index % places.length], shells: round.shells.length, remaining: round.remaining });
  draw();
}
function panControl(side, x) {
  const active = round.phase === "placing" && !round.guessing && round.side === side;
  const result = round.result;
  const heavy = result && result.heavier === side;
  const fill = active ? "#bce0cb" : heavy ? colors.gold : "#265360";
  const ink = active || heavy ? "#173d40" : "#edf3e4";
  rect(x, 286, 148, 43, 11, fill, active ? "#e0f2cc" : "#53747a");
  label(side === "left" ? "左盘" : "右盘", x + 13, 308, 14, ink, { weight: 800 });
  label(round.pans[side].length + (round.history.length ? " 枚" : " / " + round.firstLoad + " 枚"), x + 134, 308, 13, ink, { align: "right" });
  if (round.phase === "placing" && !round.guessing) {
    hotspot(x, 280, 148, 53, () => {
      if (round.focus(side)) {
        notice = "";
        log("pan_focused", { side });
      }
    });
  }
}
function scalePanel() {
  rect(22, 118, 346, 224, 19, gradient(118, 224, "#173e4d", "#20545e"), "#133945");
  rect(29, 125, 332, 210, 15, null, "#547883");
  const measured = round.history.length;
  label("黄铜天平", 43, 145, 13, "#d5e8dd", { weight: 800 });
  label("剩余 " + round.remaining + " 次", 349, 145, 13, "#f5d99b", { align: "right", weight: 800 });
  for (let i = 0; i < round.limit; i++) {
    circle(260 + i * 12, 145, 3, i < measured ? "#416976" : colors.gold, "#e2bb81");
  }
  for (let i = 0; i < 21; i++) {
    const tickX = 45 + i * 15;
    line(tickX, 177, tickX, i % 5 === 0 ? 183 : 180, "#729394");
  }
  const result = round.result;
  const tilt = result ? { left: -0.17, balanced: 0, right: 0.17 }[result.heavier] : 0;
  balance(195, 193, 0.86, tilt, round.pans);
  panControl("left", 38);
  panControl("right", 204);
}
function statusLine() {
  const result = round.result;
  if (round.guessing) return ["点选你认定的贝壳，再确认。", colors.sea];
  if (notice) return [notice, colors.clay];
  if (result) {
    const location = result.heavier === "balanced" ? "盘外"
      : (result.heavier === "left") === round.light ? "右盘" : "左盘";
    return [outcomes[result.heavier].title + " · " + trait + "的贝壳在" + location + "。", colors.sea];
  }
  if (!round.history.length && round.full) {
    if (round.canWeigh) return ["三组都符合线索，开始称量吧。", colors.sea];
    return ["还有线索不满足。检查橙色标签或点「提示」。", colors.clay];
  }
  if (round.history.length) return ["候选 · " + round.suspects.join("、") + "　任选两枚各放一盘。", colors.sea];
  if (!round.history.length && round.index === 0 && !round.pans.left.length && !round.pans.right.length) {
    return ["首局提示 · 可先两枚对两枚，留两枚在盘外。", colors.muted];
  }
  const side = round.side === "left" ? "左盘" : "右盘";
  return ["已选" + side + " · 点贝壳放入，再点同一枚取回。", colors.muted];
}
function tray() {
  rect(22, 377, 346, 180, 16, colors.panel, colors.edge);
  label(round.guessing ? "选出" + trait + "的贝壳" : (round.history.length ? "候选 · " + round.suspects.join("、") : "待检贝壳"), 39, 398, 15, colors.ink, { weight: 800 });
  if (!round.history.length) {
    label("未放入的留在盘外", 351, 398, 13, colors.muted, { align: "right" });
  } else {
    label(round.suspects.length + " 枚待核对", 351, 398, 13, colors.muted, { align: "right" });
  }
  const rows = round.shells.length > 6 ? 3 : 2;
  const step = rows === 3 ? 43 : 62;
  const cellHeight = rows === 3 ? 40 : 54;
  round.shells.forEach((id, i) => {
    const x = 38 + i % 3 * 106;
    const y = 419 + Math.floor(i / 3) * step;
    const side = round.panOf(id);
    const chosen = round.guessing && round.guess === id;
    const ruledOut = !round.suspects.includes(id);
    const fill = chosen ? colors.clayLight : side && !round.guessing ? colors.seaLight : "#f3e8d1";
    const edge = chosen ? "#a2553b" : side && !round.guessing ? "#86b0a6" : colors.edge;
    ctx.save();
    if (ruledOut && !chosen && !side) ctx.globalAlpha = 0.48;
    rect(x, y, 102, cellHeight, 9, fill, edge);
    shell(x + 24, y + cellHeight / 2 + 1, 30);
    label(id, x + 49, y + cellHeight / 2, 17, colors.ink, { weight: 800, align: "center", serif: true });
    if (chosen || side && !round.guessing) {
      label(chosen ? "选中" : side === "left" ? "左盘" : "右盘", x + 93, y + cellHeight / 2, 12, chosen ? colors.clay : colors.sea, { align: "right" });
    }
    ctx.restore();
    if (round.guessing || round.phase === "placing") hotspot(x, y, 102, cellHeight, () => toggleShell(id));
  });
}
function toggleShell(id) {
  if (round.guessing) {
    if (round.choose(id)) log("guess_selected", { shell: id });
    return;
  }
  const previous = round.panOf(id);
  const action = round.place(id);
  if (!action) return;
  notice = action === "full" ? "这个盘已满。请先取回一枚或切换另一盘。" : "";
  log("shell_touched", { shell: id, action, previous, side: round.side, left: round.pans.left, right: round.pans.right });
}
function showClues() {
  if (!round.clues.length) {
    label("第一称找出范围，第二称锁定答案。", 195, 586, 15, colors.sea, { align: "center", weight: 800 });
    label("左盘、右盘各两枚，剩下两枚留在盘外。", 195, 614, 14, colors.muted, { align: "center" });
    return;
  }
  const groups = round.groups;
  round.clues.forEach((clue, i) => {
    const [id, op, other] = clue;
    const caption = op === ":" ? id + {L:" 放左盘",R:" 放右盘",O:" 留盘外"}[other]
      : id + other + (op === "=" ? " 同组" : " 分开");
    const done = round.full || (round.panOf(id) && (op === ":" || round.panOf(other)));
    const ok = matches(clue, groups);
    const ink = !done ? colors.ink : ok ? colors.sea : colors.clay;
    const x = 22 + (i%4)*88, y = (round.clues.length <= 4 ? 581 : 566) + Math.floor(i/4)*35;
    rect(x,y,82,30,8,!done ? colors.panel : ok ? colors.seaLight : colors.clayLight,!done ? colors.edge : ink);
    label(caption,x+41,y+15,14,ink,{align:"center",weight:800,maxWidth:76});
  });
}
function history() {
  label("称量记录", 24, 574, 13, colors.muted, { weight: 800 });
  for (let i = 0; i < round.limit; i++) {
    const item = round.history[i];
    const y = 595 + i * 22;
    label("0" + (i + 1), 24, y, 11, colors.muted);
    const detail = item ? item.left.join(" ") + "   /   " + item.right.join(" ") : "待称量";
    label(detail, 57, y, 13, item ? colors.ink : colors.muted, { weight: item ? 800 : 500 });
    if (item) {
      const outcome = outcomes[item.heavier];
      label(outcome.title, 363, y, 13, colors.sea, { align: "right", weight: 800 });
    }
    line(24, y + 10, 366, y + 10, colors.edge);
  }
}
function weigh() {
  const record = round.weigh();
  if (record) {
    notice = "";
    log("weighed", { ...record, remaining: round.remaining });
  } else {
    notice = !round.history.length ? round.nextHint : "两盘各放同样多的贝壳，才能称量。";
    log("weigh_rejected", { left: round.pans.left, right: round.pans.right, remaining: round.remaining });
  }
}
function beginGuess() {
  if (round.beginGuess()) {
    notice = "";
    log("guess_opened", { remaining: round.remaining });
  } else {
    notice = "先称一次，再指认" + trait + "的贝壳。";
  }
}
function nextWeighing() {
  if (round.prepareNext()) {
    notice = "";
    log("scale_emptied", { remaining: round.remaining });
  }
}
function confirmGuess() {
  const phase = round.confirm();
  if (!phase) return;
  tt.finishStage(phase === "won");
  log("settled", { outcome: phase, guess: round.guess, heavy: round.heavy, used: round.history.length });
}
function controls() {
  if (round.guessing) {
    button("返回", 22, 645, 118, 51, () => {
      if (round.cancelGuess()) log("guess_canceled");
    }, "quiet");
    button("确认指认", 150, 645, 218, 51, confirmGuess, round.guess ? "primary" : "unavailable");
    return;
  }
  if (!round.remaining) {
    button("指认" + trait + "贝壳", 22, 645, 346, 51, beginGuess);
    return;
  }
  if (round.phase === "weighed") button("清盘，再称一次", 22, 645, 202, 51, nextWeighing);
  else button("称量", 22, 645, 202, 51, weigh, round.canWeigh ? "primary" : "unavailable");
  if (!round.history.length) button("提示", 234, 645, 134, 51, () => { notice = round.nextHint; }, "quiet");
  else button("指认", 234, 645, 134, 51, beginGuess, "quiet");
}
function play() {
  masthead("第 " + (round.index + 1) + " 局  /  " + places[round.index % places.length]);
  label("找出" + trait + "的一枚", 22, 66, 29, colors.ink, { serif: true, weight: 800 });
  const rule = "首称 · 左右盘各 " + round.firstLoad + " 枚，盘外 " + (round.shells.length - 2*round.firstLoad) + " 枚。三组满足下方线索。";
  label(!round.history.length ? rule : "两盘同样多，天平才能比较分量。", 24, 97, 14, colors.muted, {maxWidth:342});
  scalePanel();
  const [status, ink] = statusLine();
  label(status, 24, 360, 13, ink, { weight: 700, maxWidth: 342 });
  tray();
  if (!round.history.length) showClues(); else history();
  controls();
}
function settlement() {
  const won = round.phase === "won";
  const tint = won ? colors.sea : colors.clay;
  masthead("第 " + (round.index + 1) + " 局  /  检验结果");
  label(won ? "找到了！" : "这次看走眼了", 22, 75, 36, colors.ink, { serif: true, weight: 800 });
  label(won ? "你的指认与天平记录吻合。" : "看一眼真正" + trait + "的那枚，再来一局。", 24, 108, 15, colors.muted);
  rect(22, 138, 346, 386, 19, colors.panel, colors.edge);
  rect(31, 147, 328, 368, 14, null, colors.edge);
  circle(195, 286, 105, won ? "#e3ece0" : "#f2e2ce");
  circle(195, 286, 91, null, won ? "#9dbeb2" : "#c8a68c");
  circle(195, 286, 81, null, won ? "#b4cec0" : "#debea0");
  for (let i = 0; i < 24; i++) {
    const angle = Math.PI * i / 12;
    const from = i % 6 === 0 ? 93 : 97;
    line(
      195 + Math.cos(angle) * from,
      286 + Math.sin(angle) * from,
      195 + Math.cos(angle) * 101,
      286 + Math.sin(angle) * 101,
      "#9cab9c",
      1
    );
  }
  shell(195, 283, 130);
  circle(195, 384, 24, tint, colors.panel);
  label(round.heavy, 195, 385, 24, "#fff0cd", { align: "center", serif: true, weight: 800 });
  label("实际" + trait + "  " + round.heavy + " 号贝壳", 195, 435, 20, tint, { align: "center", weight: 800 });
  label("你的选择  " + round.guess + " 号  ·  用了 " + round.history.length + " 次称量", 195, 471, 15, colors.muted, { align: "center" });
  history();
  button("再来一局", 22, 645, 346, 51, startRound);
}
function draw() {
  hotspots = [];
  background();
  if (!round) intro();
  else if (round.phase === "won" || round.phase === "lost") settlement();
  else play();
}
function targetAt(touch) {
  const { x, y, scale } = viewport;
  const tx = (touch.clientX == null ? touch.x : touch.clientX) - x;
  const ty = (touch.clientY == null ? touch.y : touch.clientY) - y;
  const px = tx / scale;
  const py = ty / scale;
  return hotspots.find((box) => px >= box.x && px < box.x + box.w && py >= box.y && py < box.y + box.h);
}
api.onTouchStart((event) => {
  if (event.touches.length !== 1) {
    press = null;
    return;
  }
  const touch = event.touches[0];
  press = { id: touch.identifier, target: targetAt(touch) };
});
api.onTouchEnd((event) => {
  const down = press;
  press = null;
  if (!down || !down.target) return;
  const touch = Array.prototype.find.call(event.changedTouches, (item) => item.identifier === down.id);
  if (!touch || targetAt(touch) !== down.target) return;
  down.target.run();
  draw();
});
if (api.onTouchCancel) api.onTouchCancel(() => {
  press = null;
});
if (api.onWindowResize) api.onWindowResize(resize);
resize();
log("ready", { phase: "intro" });
