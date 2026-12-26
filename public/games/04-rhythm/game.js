// game.js
(() => {
  "use strict";
  const api = tt;
  const canvas = api.createCanvas();
  const ctx = canvas.getContext("2d");
  const W = 390;
  const CENTER = W / 2;
  const levelConfig = globalThis.__PORTFOLIO_LEVEL_CONFIG || { level: 1, layout: [], intensity: 1 };
  const baseBeats = [3e3, 3760, 4520, 5280, 6420, 7180, 7560, 8320, 9460, 10220, 10600, 11360];
  const BEATS = baseBeats.map((beat, index) => Math.round(beat * (1 - Math.min(0.28, levelConfig.level / 480)) + ((levelConfig.layout?.[index % (levelConfig.layout?.length || 1)] || 0) * 11)));
  const TARGET = Math.min(BEATS.length, 8 + Math.floor(levelConfig.level / 18));
  const LOOKAHEAD = 1550;
  const PERFECT = 80;
  const WINDOW = Math.max(72, 175 - Math.floor(levelConfig.level / 3));
  const DUPLICATE_TOUCH_MS = 28;
  const END = BEATS[BEATS.length - 1] + 720;
  const C = {
    background: "#171820",
    panel: "#212330",
    edge: "#383b4d",
    track: "#292b3d",
    grid: "#44465f",
    light: "#f6f5ed",
    muted: "#b7b8cc",
    lime: "#e4fc88",
    lilac: "#c8b9ff",
    miss: "#ffadad",
    ink: "#242817"
  };
  const grades = {
    perfect: ["完美", C.lime],
    good: ["命中", C.lilac],
    miss: ["漏拍", C.miss],
    stray: ["空拍", C.muted]
  };
  let layout;
  let state = newRound(0, 0, "ready");
  let hiddenAt = null;
  let queued = false;
  let lastPadTouchAt = -Infinity;
  function now() {
    return typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now();
  }
  function newRound(round, start, phase = "playing") {
    return {
      phase,
      round,
      start,
      judgments: [],
      score: 0,
      combo: 0,
      bestCombo: 0,
      perfect: 0,
      good: 0,
      miss: 0,
      feedback: null
    };
  }
  function hitCount() {
    return state.perfect + state.good;
  }
  function elapsed(time = now()) {
    if (state.phase === "ready") return 0;
    if (state.phase === "result") return END;
    return Math.max(0, (hiddenAt === null ? time : hiddenAt) - state.start);
  }
  function judge(grade, at) {
    state.feedback = { grade, at };
    if (grade !== "stray") {
      state.judgments.push(grade);
      state[grade]++;
    }
    if (grade === "perfect" || grade === "good") {
      state.score += grade === "perfect" ? 100 : 60;
      state.combo++;
      state.bestCombo = Math.max(state.bestCombo, state.combo);
    } else {
      state.combo = 0;
    }
  }
  function advance(time) {
    let next = BEATS[state.judgments.length];
    while (next !== void 0 && time > next + WINDOW) {
      judge("miss", next + WINDOW);
      next = BEATS[state.judgments.length];
    }
    if (time >= END) {
      state.phase = "result";
      logState("result");
    }
  }
  function resize() {
    const info = typeof api.getWindowInfo === "function" ? api.getWindowInfo() : api.getSystemInfoSync();
    const width = info.windowWidth || info.screenWidth;
    const height = info.windowHeight || info.screenHeight;
    const ratio = Math.min(3, Math.max(1, info.pixelRatio || 1));
    const scale = Math.min(width / W, height / 700);
    const offsetX = (width - W * scale) / 2;
    const capsule = api.getMenuButtonBoundingClientRect && api.getMenuButtonBoundingClientRect();
    const top = Math.max(18, Math.max(info.safeArea && info.safeArea.top || 0, capsule && capsule.bottom || 0) / scale + 10);
    const bottom = Math.max(12, (height - (info.safeArea && info.safeArea.bottom || height)) / scale + 8);
    const H = height / scale;
    const pad = { x: 24, y: H - bottom - 105, w: 342, h: 76 };
    const panel = { x: 24, y: top + 148, w: 342, h: pad.y - 16 - (top + 148) };
    layout = { width, height, ratio, scale, offsetX, top, H, pad, panel };
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    requestDraw();
  }
  function onTouchStart(event) {
    if (hiddenAt !== null || !layout) return;
    const touch = (event.changedTouches || [])[0] || (event.touches || [])[0];
    if (!touch) return;
    const x = (coordinate(touch.clientX, touch.screenX, touch.pageX, touch.x) - layout.offsetX) / layout.scale;
    const y = coordinate(touch.clientY, touch.screenY, touch.pageY, touch.y) / layout.scale;
    const pad = layout.pad;
    if (!(x >= pad.x && x <= pad.x + pad.w && y >= pad.y && y <= pad.y + pad.h)) return;
    const at = now();
    if (at - lastPadTouchAt < DUPLICATE_TOUCH_MS) return;
    lastPadTouchAt = at;
    if (state.phase !== "playing") {
      state = newRound(state.round + 1, at);
      logState(state.round === 1 ? "start" : "replay");
      requestDraw();
      return;
    }
    const time = elapsed(at);
    advance(time);
    if (state.phase === "result" || time < BEATS[0] - WINDOW) return;
    const next = BEATS[state.judgments.length];
    if (next === void 0) return;
    const error = Math.abs(time - next);
    if (error <= WINDOW) {
      const grade = error <= PERFECT ? "perfect" : "good";
      judge(grade, time);
      logState("hit", { grade, offsetMs: Math.round(time - next) });
    } else {
      const previousCombo = state.combo;
      judge("stray", time);
      if (previousCombo) logState("stray", { offsetMs: Math.round(time - next) });
    }
  }
  function coordinate(...candidates) {
    return candidates.find(Number.isFinite);
  }
  function rounded(x, y, w, h, radius, fill, stroke) {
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
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  function line(x1, y1, x2, y2, color, width = 1) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function text(value, x, y, size, color, weight = 600, align = "left") {
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.font = weight + " " + size + "px sans-serif";
    ctx.fillText(String(value), x, y);
  }
  function disc(x, y, r, fill, stroke, width = 1) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }
  function waveform(x, y, color) {
    for (let i = 0; i < 3; i++) {
      const height = [9, 19, 13][i];
      rounded(x + i * 6, y - height / 2, 3, height, 1.5, color);
    }
  }
  function drawHeader() {
    const top = layout.top;
    rounded(24, top, 32, 32, 10, C.lime);
    waveform(32, top + 16, C.ink);
    text("节拍点按", 67, top + 16, 17, C.light, 700);
    text("全程可静音", 366, top + 16, 14, C.muted, 500, "right");
    line(24, top + 45, 366, top + 45, C.edge);
    if (state.phase === "ready") {
      text("跟上节拍", 24, top + 85, 39, C.light, 800);
      rounded(290, top + 66, 76, 34, 17, "#303343", C.edge);
      text("12 拍", 328, top + 83, 16, C.lilac, 700, "center");
      text("圆点到线时，点下方按键。", 24, top + 123, 20, C.muted, 500);
      return;
    }
    const stats = [
      ["得分", state.score, C.light],
      [state.phase === "result" ? "最高连击" : "连击", state.phase === "result" ? state.bestCombo : state.combo, C.lime],
      ["命中目标", hitCount() + " / " + TARGET, C.lilac]
    ];
    stats.forEach(([label, value, color], i) => {
      const x = 24 + i * 114;
      if (i) line(x - 12, top + 65, x - 12, top + 126, C.edge);
      text(label, x, top + 71, 14, C.muted, 500);
      text(value, x, top + 108, 32, color, 800);
    });
  }
  function drawProgress(panel) {
    const done = state.judgments.length;
    text("曲目进度", panel.x + 18, panel.y + 22, 13, C.muted);
    text(done + " / " + BEATS.length, panel.x + panel.w - 18, panel.y + 22, 14, C.light, 700, "right");
    const gap = 4;
    const width = (panel.w - 36 - gap * (BEATS.length - 1)) / BEATS.length;
    BEATS.forEach((_, i) => {
      const grade = state.judgments[i];
      const color = grade ? grades[grade][1] : "#3d4054";
      rounded(panel.x + 18 + i * (width + gap), panel.y + 39, width, 5, 2.5, color);
    });
  }
  function drawNote(y, travel, demo = false) {
    const radius = 8 + travel * 8;
    ctx.globalAlpha = (demo ? 0.84 : 1) * Math.min(1, travel * 3 + 0.18);
    disc(CENTER, y, radius + 5, null, "#626852", 1);
    disc(CENTER, y, radius, C.lime);
    disc(CENTER, y, radius * 0.3, C.ink);
    ctx.globalAlpha = 1;
  }
  function drawTrack(panel, time) {
    const ridge = panel.y + 65;
    const lineY = panel.y + panel.h - 61;
    const base = panel.y + panel.h - 13;
    const flash = state.feedback;
    const age = flash ? time - flash.at : Infinity;
    const color = age < 430 ? grades[flash.grade][1] : C.lime;
    ctx.beginPath();
    ctx.moveTo(CENTER - 43, ridge);
    ctx.lineTo(CENTER + 43, ridge);
    ctx.lineTo(CENTER + 148, base);
    ctx.lineTo(CENTER - 148, base);
    ctx.closePath();
    ctx.fillStyle = C.track;
    ctx.fill();
    line(CENTER - 43, ridge, CENTER - 148, base, C.grid);
    line(CENTER + 43, ridge, CENTER + 148, base, C.grid);
    line(CENTER, ridge, CENTER, base, "#3b3d54");
    for (let i = 0; i < 8; i++) {
      const p = ((i + 1) / 10) ** 1.6;
      const width = 43 + 105 * p;
      const y = ridge + (base - ridge) * p;
      line(CENTER - width, y, CENTER + width, y, "#3b3d54");
    }
    if (age < 290 && (flash.grade === "perfect" || flash.grade === "good")) {
      ctx.globalAlpha = 0.7 * (1 - age / 290);
      disc(CENTER, lineY, 20 + age / 8, null, color, 2);
      ctx.globalAlpha = 1;
    }
    line(47, lineY, 343, lineY, color, 2);
    disc(47, lineY, 3, color);
    disc(343, lineY, 3, color);
    disc(CENTER, lineY, 21, null, color, 2);
    rounded(257, lineY - 32, 76, 24, 12, "#343748");
    text("判定线", 295, lineY - 20, 13, C.light, 600, "center");
    if (state.phase === "ready") {
      [0.26, 0.61, 1].forEach((p) => drawNote(ridge + (lineY - ridge) * p, p, true));
      text("命中 8 拍即可过关", CENTER, lineY + 33, 16, C.lime, 700, "center");
      return;
    }
    for (let i = BEATS.length - 1; i >= state.judgments.length; i--) {
      const delta = BEATS[i] - time;
      if (delta > LOOKAHEAD || delta < -WINDOW) continue;
      const p = 1 - delta / LOOKAHEAD;
      drawNote(ridge + (lineY - ridge) * p, Math.min(1, p));
    }
    if (time < BEATS[0] - WINDOW) {
      text("预备  " + (3 - Math.floor(time / 1e3)), CENTER, lineY + 33, 20, C.lime, 800, "center");
    } else if (age < 480) {
      text(grades[flash.grade][0], CENTER, lineY + 33, 20, color, 800, "center");
    }
  }
  function drawResult(panel) {
    const passed = hitCount() >= TARGET;
    const titleY = panel.y + panel.h / 2 - 2;
    const cardY = titleY + 49;
    const accent = passed ? C.lime : C.lilac;
    rounded(CENTER - 21, titleY - 74, 42, 42, 13, passed ? "#383f2b" : "#39354e");
    waveform(CENTER - 7.5, titleY - 53, accent);
    text(passed ? "节拍达标" : "节拍未达标", CENTER, titleY, 35, accent, 800, "center");
    text("命中 " + hitCount() + " 拍  ·  目标 " + TARGET + " 拍", CENTER, titleY + 29, 16, C.muted, 600, "center");
    const width = 96;
    const counts = [["perfect", "完美"], ["good", "普通命中"], ["miss", "漏拍"]];
    counts.forEach(([grade, label], i) => {
      const x = panel.x + 18 + i * 105;
      rounded(x, cardY, width, 77, 15, "#2b2e3e", C.edge);
      text(state[grade], x + width / 2, cardY + 27, 28, grades[grade][1], 800, "center");
      text(label, x + width / 2, cardY + 57, 14, C.light, 600, "center");
    });
  }
  function drawPad(time) {
    const pad = layout.pad;
    const live = state.phase === "playing";
    const flash = state.feedback;
    const lightUp = live && flash && time - flash.at < 150;
    const color = lightUp ? grades[flash.grade][1] : C.lime;
    rounded(pad.x, pad.y + 5, pad.w, pad.h, 23, "#68753e");
    rounded(pad.x, pad.y, pad.w, pad.h, 23, color);
    const label = live ? "点按" : state.phase === "ready" ? "开始一局" : "再来一局";
    waveform(pad.x + 23, pad.y + 38, C.ink);
    text(label, CENTER, pad.y + 38, 29, C.ink, 800, "center");
    line(331, pad.y + 34, 336, pad.y + 38, C.ink, 2);
    line(336, pad.y + 38, 331, pad.y + 42, C.ink, 2);
    if (state.phase !== "result") {
      const tip = live ? "圆点到线时点按" : "连续命中可累积连击";
      text(tip, CENTER, pad.y + pad.h + 23, 14, C.muted, 500, "center");
    }
  }
  function draw() {
    queued = false;
    if (hiddenAt !== null) return;
    const time = elapsed();
    if (state.phase === "playing") advance(time);
    const { width, height, ratio, scale, offsetX, panel } = layout;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = C.background;
    ctx.fillRect(0, 0, width, height);
    ctx.setTransform(ratio * scale, 0, 0, ratio * scale, ratio * offsetX, 0);
    drawHeader();
    rounded(panel.x, panel.y, panel.w, panel.h, 23, C.panel, C.edge);
    drawProgress(panel);
    if (state.phase === "result") drawResult(panel);
    else drawTrack(panel, time);
    drawPad(time);
    if (state.phase === "playing") requestDraw();
  }
  function requestDraw() {
    if (queued || hiddenAt !== null) return;
    queued = true;
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(draw);
    else setTimeout(draw, 16);
  }
  api.onTouchStart(onTouchStart);
  if (api.onWindowResize) api.onWindowResize(resize);
  if (api.onHide) api.onHide(() => {
    if (hiddenAt === null) hiddenAt = now();
  });
  if (api.onShow) api.onShow(() => {
    if (hiddenAt !== null && state.phase === "playing") state.start += now() - hiddenAt;
    hiddenAt = null;
    resize();
  });
  function getState() {
    const { width, height, scale, offsetX, pad } = layout;
    return {
      phase: state.phase,
      round: state.round,
      elapsedMs: Math.round(elapsed()),
      score: state.score,
      combo: state.combo,
      bestCombo: state.bestCombo,
      perfect: state.perfect,
      good: state.good,
      miss: state.miss,
      hits: hitCount(),
      judged: state.judgments.length,
      total: BEATS.length,
      target: TARGET,
      nextBeatMs: state.phase === "playing" ? BEATS[state.judgments.length] || null : null,
      passed: state.phase === "result" ? hitCount() >= TARGET : null,
      viewport: { width, height, scale, offsetX },
      touchZone: { x: offsetX + pad.x * scale, y: pad.y * scale, width: pad.w * scale, height: pad.h * scale }
    };
  }
  function logState(event, detail = {}) {
    console.info("[rhythm-state] " + JSON.stringify({ event, ...detail, ...getState() }));
  }
  const scope = typeof globalThis === "object" ? globalThis : GameGlobal;
  scope.__gameAutomation__ = Object.freeze({ getState });
  resize();
  logState("ready");
})();
