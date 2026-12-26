// game.js
(function() {
  "use strict";
  const api = tt;
  const canvas = api.createCanvas();
  const ctx = canvas.getContext("2d");
  const WIDTH = 390;
  const MIN_HEIGHT = 650;
  const levelConfig = globalThis.__PORTFOLIO_LEVEL_CONFIG || { level: 1, layout: [], intensity: 1 };
  const ROUND_MS = Math.max(9e3, Math.round(16e3 * (1 - Math.min(0.35, levelConfig.level / 420))));
  const FALL_MS = 1870;
  const GOAL = 600 + Math.floor(levelConfig.level / 6) * 20;
  const BALL_RADIUS = 16;
  const PADDLE_HALF = 39;
  const LANES = [62, 128, 195, 262, 328];
  const FIELD_TOP = 204;
  const palette = {
    background: "#170e22",
    panel: "#25182f",
    track: "#130e20",
    edge: "#584264",
    faint: "#422e50",
    text: "#fff3e2",
    muted: "#ceb8d7",
    gold: "#ffce64",
    light: "#ffebad",
    pink: "#ff87ae",
    ink: "#311b22"
  };
  const basePattern = [
    { at: 2250, lane: 2 },
    { at: 3900, lane: 0 },
    { at: 4880, lane: 0, hazard: true },
    { at: 5680, lane: 4 },
    { at: 6500, lane: 4, hazard: true },
    { at: 7420, lane: 1 },
    { at: 8940, lane: 3 },
    { at: 9210, lane: 1, hazard: true },
    { at: 10650, lane: 2 },
    { at: 12650, lane: 4 },
    { at: 13600, lane: 4, hazard: true },
    { at: 14880, lane: 0 }
  ];
  const pattern = basePattern.map((ball, index) => ({
    ...ball,
    at: Math.round(ball.at * (ROUND_MS / 16e3) + ((levelConfig.layout?.[index % (levelConfig.layout?.length || 1)] || 0) * 8)),
    lane: (ball.lane + ((levelConfig.layout?.[(index + 2) % (levelConfig.layout?.length || 1)] || 0) % 3)) % LANES.length,
    hazard: Boolean(ball.hazard) || levelConfig.level >= 35 && index % Math.max(2, 7 - Math.floor(levelConfig.level / 30)) === 0,
  }));
  let view;
  let visible = true;
  let frameQueued = false;
  let lastTick = 0;
  let stage = "ready";
  let round = 0;
  let result = null;
  let elapsed = 0;
  let score = 0;
  let caught = 0;
  let hazards = 0;
  let missed = 0;
  let nextBall = 0;
  let paddleX = WIDTH / 2;
  let finger = null;
  let feedback = null;
  function resize() {
    const info = api.getWindowInfo ? api.getWindowInfo() : api.getSystemInfoSync();
    const width = info.windowWidth || info.screenWidth;
    const height = info.windowHeight || info.screenHeight;
    const ratio = Math.max(1, Math.min(3, info.pixelRatio || 1));
    const capsule = api.getMenuButtonBoundingClientRect ? api.getMenuButtonBoundingClientRect() : {};
    const safeArea = info.safeArea || {};
    const top = Math.max(18, (safeArea.top || 0) + 8, (capsule && capsule.bottom || 0) + 8);
    const bottom = Math.min(height - 14, (safeArea.bottom || height) - 8);
    const scale = Math.min(width / WIDTH, (bottom - top) / MIN_HEIGHT);
    const logicalHeight = (bottom - top) / scale;
    view = {
      width,
      height,
      scale,
      offsetX: (width - WIDTH * scale) / 2,
      offsetY: top,
      railY: logicalHeight - 103,
      footerY: logicalHeight - 43,
      button: { x: 36, y: logicalHeight - 75, w: 318, h: 56 }
    };
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    requestDraw();
  }
  function laneX(ball) {
    return LANES[round % 2 === 0 ? LANES.length - 1 - ball.lane : ball.lane];
  }
  function startRound() {
    stage = "playing";
    round += 1;
    result = null;
    elapsed = 0;
    score = 0;
    caught = 0;
    hazards = 0;
    missed = 0;
    nextBall = 0;
    paddleX = WIDTH / 2;
    feedback = null;
    lastTick = Date.now();
    logState("start");
    requestDraw();
  }
  function advance(now) {
    if (stage !== "playing") return;
    elapsed = Math.min(ROUND_MS, elapsed + Math.max(0, now - lastTick));
    lastTick = now;
    while (nextBall < pattern.length && pattern[nextBall].at <= elapsed) {
      const ball = pattern[nextBall++];
      const x = laneX(ball);
      const contact = Math.abs(x - paddleX) <= PADDLE_HALF + BALL_RADIUS - 4;
      if (ball.hazard && contact) {
        score = Math.max(0, score - 100);
        hazards += 1;
        feedback = { kind: "penalty", x, at: ball.at };
      } else if (!ball.hazard && contact) {
        score += 100;
        caught += 1;
        feedback = { kind: "catch", x, at: ball.at };
      } else if (!ball.hazard) {
        missed += 1;
        feedback = { kind: "miss", x, at: ball.at };
      }
    }
    if (elapsed === ROUND_MS) {
      stage = "result";
      result = score >= GOAL ? "won" : "lost";
      finger = null;
      logState("result");
    }
  }
  function box(x, y, w, h, radius, fill, stroke) {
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
  function label(value, x, y, size, color = palette.text, weight = 700, align = "left") {
    ctx.font = weight + " " + size + "px sans-serif";
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.fillText(value, x, y);
  }
  function line(x1, y1, x2, y2, color, width = 1) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  function disk(x, y, radius, fill) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = fill;
    ctx.fill();
  }
  function gradient(y, bottom, light, dark) {
    const fill = ctx.createLinearGradient(0, y, 0, bottom);
    fill.addColorStop(0, light);
    fill.addColorStop(1, dark);
    return fill;
  }
  function drawBall(x, y, hazard, radius = BALL_RADIUS) {
    if (!hazard) {
      disk(x, y, radius + 5, "#ffbe5433");
      disk(x, y, radius, gradient(y - radius, y + radius, "#fff2bc", "#ffa939"));
      disk(x - radius * 0.3, y - radius * 0.3, radius * 0.23, "#fff7d7");
      disk(x + radius * 0.32, y + radius * 0.3, radius * 0.1, "#b55c274b");
      return;
    }
    ctx.beginPath();
    for (let corner = 0; corner < 8; corner += 1) {
      const angle = Math.PI / 8 + corner * Math.PI / 4;
      const edgeX = x + Math.cos(angle) * (radius + 2);
      const edgeY = y + Math.sin(angle) * (radius + 2);
      if (corner === 0) ctx.moveTo(edgeX, edgeY);
      else ctx.lineTo(edgeX, edgeY);
    }
    ctx.closePath();
    ctx.fillStyle = gradient(y - radius, y + radius, "#ffb0ca", "#e9507c");
    ctx.fill();
    const cross = radius * 0.35;
    line(x - cross, y - cross, x + cross, y + cross, palette.ink, 2.7);
    line(x + cross, y - cross, x - cross, y + cross, palette.ink, 2.7);
  }
  function drawHeader() {
    box(22, 8, 38, 38, 10, palette.panel, palette.edge);
    line(29, 34, 53, 34, palette.gold, 2);
    line(35, 30, 47, 30, palette.gold, 2);
    disk(41, 21, 3, palette.gold);
    label("滑轨接球", 71, 28, 32, palette.text, 800);
    if (round > 0) label("第 " + round + " 局", 365, 30, 16, palette.muted, 700, "right");
    box(22, 62, 346, 84, 16, palette.panel, palette.edge);
    line(195, 76, 195, 132, palette.edge);
    label("分数", 43, 84, 15, palette.muted);
    label(String(score), 41, 117, 39, palette.gold, 800);
    label("剩余时间", 347, 84, 15, palette.muted, 700, "right");
    const seconds = Math.ceil((ROUND_MS - elapsed) / 1e3);
    label(
      String(seconds).padStart(2, "0"),
      324,
      117,
      39,
      seconds <= 4 ? palette.pink : palette.text,
      800,
      "right"
    );
    label("秒", 347, 125, 15, palette.muted, 700, "right");
    label("目标 " + GOAL + " 分", 24, 166, 17, palette.text);
    if (score >= GOAL) label("已达标", 365, 166, 15, palette.gold, 700, "right");
    box(22, 184, 346, 8, 4, palette.faint);
    if (score > 0) box(22, 184, 346 * Math.min(1, score / GOAL), 8, 4, palette.gold);
  }
  function drawField() {
    const y = view.railY;
    box(22, FIELD_TOP, 346, y - FIELD_TOP + 27, 17, palette.track, palette.edge);
    for (let i = 0; i < LANES.length; i += 1) {
      const x = LANES[i];
      const tint = i % 2 ? "#281b36" : "#1e152b";
      box(x - 31, FIELD_TOP + 9, 62, y - FIELD_TOP - 25, 9, tint);
      box(x - 16, FIELD_TOP + 13, 32, 5, 2, palette.edge);
      for (let marker = FIELD_TOP + 40; marker < y - 32; marker += 23) {
        line(x, marker, x, marker + 4, palette.faint);
      }
      box(x - 10, y - 26, 20, 3, 1, palette.edge);
    }
    line(32, y - 18, 358, y - 18, palette.edge);
    box(32, y - 4, 326, 12, 6, "#463250");
    box(34, y, 322, 2, 1, "#84618e");
    disk(37, y + 2, 3, palette.muted);
    disk(353, y + 2, 3, palette.muted);
  }
  function drawPaddle() {
    const x = paddleX;
    const y = view.railY;
    box(x - 29, y + 0, 58, 13, 4, "#93627f", palette.edge);
    box(x - 16, y + 8, 32, 7, 3, "#d390a0");
    box(
      x - PADDLE_HALF,
      y - 12,
      PADDLE_HALF * 2,
      20,
      7,
      gradient(y - 12, y + 8, "#ffe5a0", "#f59d46"),
      "#fff2bc"
    );
    line(x - 24, y - 6, x + 24, y - 6, "#fff1bf", 2);
    for (let stripe = -8; stripe <= 8; stripe += 8) {
      line(x + stripe - 2, y + 3, x + stripe + 2, y - 2, "#8b4b42", 2);
    }
  }
  function drawPlay() {
    const startY = FIELD_TOP + 29;
    const contactY = view.railY - 12 - BALL_RADIUS;
    for (let i = pattern.length - 1; i >= nextBall; i -= 1) {
      const ball = pattern[i];
      const progress = 1 - (ball.at - elapsed) / FALL_MS;
      if (progress < 0) continue;
      const x = laneX(ball);
      const y = startY + (contactY - startY) * progress;
      const tint = ball.hazard ? palette.pink : palette.gold;
      line(x, y - 23, x, Math.max(startY - 12, y - 52), ball.hazard ? "#81344d" : "#956237", 2);
      box(x - 12, view.railY - 26, 24, 3, 1, tint);
      drawBall(x, y, ball.hazard);
    }
    drawPaddle();
    const age = feedback ? elapsed - feedback.at : Infinity;
    if (age < 630 && feedback.kind !== "miss") {
      const tint = feedback.kind === "catch" ? palette.gold : palette.pink;
      const rise = age / 32;
      ctx.globalAlpha = 1 - age / 725;
      label(
        feedback.kind === "catch" ? "+100" : "−100",
        feedback.x,
        view.railY - 42 - rise,
        24,
        tint,
        800,
        "center"
      );
      ctx.globalAlpha = 1;
    }
    const message = age < 630 && feedback.kind === "miss" ? "漏接金球" : "左右拖动挡板";
    label(message, 195, view.footerY, 19, palette.muted, 700, "center");
  }
  function drawButton(value) {
    const { x, y, w, h } = view.button;
    box(x, y + 4, w, h, 14, "#9e592d");
    box(x, y, w, h, 14, gradient(y, y + h, "#ffe698", "#ffc257"));
    label(value, WIDTH / 2, y + h / 2 + 1, 24, palette.ink, 800, "center");
    line(313, y + 23, 319, y + 29, palette.ink, 2);
    line(319, y + 29, 313, y + 35, palette.ink, 2);
  }
  function drawWelcome() {
    const center = (FIELD_TOP + view.railY) / 2;
    const top = center - 113;
    box(38, top, 314, 213, 16, "#281b35", palette.edge);
    label("拖动挡板接金球", 195, top + 37, 26, palette.text, 800, "center");
    line(57, top + 66, 333, top + 66, palette.edge);
    drawBall(70, top + 99, false, 13);
    label("接金球", 98, top + 100, 19);
    label("+100 分", 325, top + 100, 19, palette.gold, 800, "right");
    drawBall(70, top + 144, true, 13);
    label("避开干扰块", 98, top + 145, 19);
    label("−100 分", 325, top + 145, 19, palette.pink, 800, "right");
    label("沿下方滑轨左右移动", 195, top + 185, 17, palette.muted, 600, "center");
    drawPaddle();
    drawButton("开始接球");
  }
  function drawResult() {
    drawPaddle();
    const center = (FIELD_TOP + view.railY) / 2;
    const top = center - 122;
    const won = result === "won";
    const tint = won ? palette.gold : palette.pink;
    box(38, top, 314, 227, 16, "#281b35", won ? "#b28753" : palette.edge);
    drawBall(195, top + 35, !won, 15);
    label(won ? "挑战成功" : "挑战未达标", 195, top + 80, 33, palette.text, 800, "center");
    label(score + " 分", 195, top + 130, 41, tint, 800, "center");
    line(59, top + 164, 331, top + 164, palette.edge);
    label(
      "接到 " + caught + " 个金球  ·  碰到 " + hazards + " 个干扰块",
      195,
      top + 194,
      16,
      palette.muted,
      700,
      "center"
    );
    drawButton("再来一局");
  }
  function draw() {
    const { width, height, scale, offsetX, offsetY } = view;
    const px = canvas.width / width;
    const py = canvas.height / height;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = palette.background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(px * scale, 0, 0, py * scale, px * offsetX, py * offsetY);
    drawHeader();
    drawField();
    if (stage === "playing") drawPlay();
    else if (stage === "ready") drawWelcome();
    else drawResult();
  }
  const scheduleFrame = typeof requestAnimationFrame === "function" ? (callback) => requestAnimationFrame(callback) : (callback) => setTimeout(callback, 16);
  function requestDraw() {
    if (frameQueued || !visible) return;
    frameQueued = true;
    scheduleFrame(() => {
      frameQueued = false;
      if (!visible) return;
      advance(Date.now());
      draw();
      if (stage === "playing") requestDraw();
    });
  }
  function point(event, ending = false) {
    const touches = ending ? event.changedTouches : event.touches || event.changedTouches;
    if (!touches || !touches.length) return null;
    const touch = !finger || finger.id == null ? touches[0] : Array.from(touches).find((item) => item.identifier === finger.id);
    if (!touch) return null;
    const x = [touch.clientX, touch.screenX, touch.pageX, touch.x].find(Number.isFinite);
    const y = [touch.clientY, touch.screenY, touch.pageY, touch.y].find(Number.isFinite);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    return { x: (x - view.offsetX) / view.scale, y: (y - view.offsetY) / view.scale, id: touch.identifier };
  }
  function inButton(pt) {
    const { x, y, w, h } = view.button;
    return pt.x >= x && pt.x <= x + w && pt.y >= y && pt.y <= y + h;
  }
  function movePaddle(x) {
    paddleX = Math.max(LANES[0], Math.min(LANES[LANES.length - 1], x));
    requestDraw();
  }
  function touchStart(event) {
    if (!visible || finger) return;
    const pt = point(event);
    if (!pt) return;
    if (stage === "playing") {
      advance(Date.now());
      if (stage !== "playing" || Math.abs(pt.y - view.railY) > 70) return;
      finger = { id: pt.id, control: "paddle", fromX: paddleX, dragged: false };
      movePaddle(pt.x);
    } else if (inButton(pt)) {
      finger = { id: pt.id, control: "button" };
    }
  }
  function touchMove(event) {
    if (!finger || finger.control !== "paddle") return;
    const pt = point(event);
    if (!pt) return;
    advance(Date.now());
    if (stage === "playing") {
      finger.dragged = true;
      movePaddle(pt.x);
    }
  }
  function touchEnd(event) {
    if (!finger) return;
    const pt = point(event, true);
    if (!pt) return;
    const previous = finger;
    finger = null;
    if (previous.control === "button" && inButton(pt)) {
      startRound();
    } else if (previous.control === "paddle" && previous.fromX !== paddleX) {
      logState(previous.dragged ? "drag" : "tap");
    }
  }
  function state() {
    const { width, height, scale, offsetX, offsetY, railY, button } = view;
    return {
      stage,
      round,
      score,
      goal: GOAL,
      remainingMs: ROUND_MS - elapsed,
      caught,
      hazards,
      missed,
      result,
      viewport: { width, height, scale, offsetX, offsetY },
      controls: {
        button: stage === "playing" ? null : { x: offsetX + (button.x + button.w / 2) * scale, y: offsetY + (button.y + button.h / 2) * scale },
        rail: { y: offsetY + railY * scale, laneXs: LANES.map((x) => offsetX + x * scale) },
        paddleX: offsetX + paddleX * scale
      }
    };
  }
  function logState(event) {
    if (typeof console !== "undefined" && typeof console.info === "function") {
      console.info("[catch-state] " + JSON.stringify({ event, ...state() }));
    }
  }
  api.onTouchStart(touchStart);
  api.onTouchMove(touchMove);
  api.onTouchEnd(touchEnd);
  api.onTouchCancel(() => {
    finger = null;
  });
  if (api.onHide) api.onHide(() => {
    advance(Date.now());
    visible = false;
    finger = null;
  });
  if (api.onShow) api.onShow(() => {
    if (!visible) lastTick = Date.now();
    visible = true;
    resize();
  });
  if (api.onWindowResize) api.onWindowResize(resize);
  resize();
  const host = typeof GameGlobal === "undefined" ? globalThis : GameGlobal;
  Object.defineProperty(host, "__getCatchState", { value: state });
  logState("ready");
})();
