// game.js
(() => {
  "use strict";
  const api = tt;
  const canvas = api.createCanvas();
  const ctx = canvas.getContext("2d");
  const WIDTH = 390;
  const CENTER = 184;
  const STEP = 94;
  const FLIGHT = 460;
  const FALL = 540;
  const FEET = 9;
  const SETTLE = 270;
  const baseFloors = [
    { width: 112, swing: 88, period: 4700, side: -1 },
    { width: 105, swing: 94, period: 4200, side: 1 },
    { width: 98, swing: 100, period: 3900, side: -1 },
    { width: 94, swing: 101, period: 3700, side: 1 },
    { width: 87, swing: 103, period: 3420, side: 1 },
    { width: 82, swing: 108, period: 3200, side: -1 }
  ];
  const levelConfig = globalThis.__PORTFOLIO_LEVEL_CONFIG || { level: 1, layout: [], intensity: 1 };
  const floors = baseFloors
    .concat(levelConfig.level >= 45 ? [{ width: 79, swing: 112, period: 2980, side: 1 }] : [])
    .concat(levelConfig.level >= 90 ? [{ width: 74, swing: 116, period: 2760, side: -1 }] : [])
    .map((platform, index) => ({
      ...platform,
      width: Math.max(54, platform.width - Math.floor(levelConfig.level / 18) - ((levelConfig.layout?.[index] || 0) % 4)),
      swing: platform.swing + ((levelConfig.layout?.[index + 2] || 0) % 8),
      period: Math.max(2100, platform.period - levelConfig.level * 7 - ((levelConfig.layout?.[index + 1] || 0) % 160)),
    }));
  const ink = "#11152e";
  const white = "#f3f4ff";
  const muted = "#b4bddf";
  const mint = "#97f5d0";
  const amber = "#ffd16b";
  const coral = "#ff9b98";
  let layout;
  let phase = "menu";
  let motion = null;
  let round = 0;
  let floor = 0;
  let floorTime = 0;
  let padX = CENTER;
  let previousPadX = CENTER;
  let entryX = CENTER;
  let jump = null;
  let fallingAt = 0;
  let visible = true;
  let framePending = false;
  let lastFrame = null;
  let touching = false;
  const easeOut = (value) => 1 - (1 - Math.max(0, Math.min(1, value))) ** 3;
  const mix = (from, to, fraction) => from + (to - from) * fraction;
  const schedule = typeof requestAnimationFrame === "function" ? (callback) => requestAnimationFrame(callback) : (callback) => setTimeout(() => callback(Date.now()), 16);
  function movingX(time) {
    const next = floors[floor];
    return CENTER + next.side * next.swing * Math.cos(2 * Math.PI * time / next.period);
  }
  function standingX() {
    return mix(entryX, padX, easeOut(floorTime / SETTLE));
  }
  function landingFits(x, landingTime) {
    return Math.abs(x - movingX(landingTime)) <= floors[floor].width / 2 - FEET;
  }
  function readyToJump() {
    return phase === "playing" && motion === "ready";
  }
  function canLand() {
    return readyToJump() && landingFits(standingX(), floorTime + FLIGHT);
  }
  function startRound() {
    round += 1;
    phase = "playing";
    motion = "ready";
    floor = 0;
    floorTime = 0;
    padX = CENTER;
    previousPadX = CENTER;
    entryX = CENTER;
    jump = null;
    fallingAt = 0;
    lastFrame = null;
  }
  function startJump() {
    jump = { x: standingX(), at: floorTime };
    motion = "jumping";
  }
  function step(ms) {
    floorTime += ms;
    if (motion === "jumping" && floorTime >= jump.at + FLIGHT) {
      const landingTime = jump.at + FLIGHT;
      if (landingFits(jump.x, landingTime)) {
        previousPadX = padX;
        padX = movingX(landingTime);
        entryX = jump.x;
        floor += 1;
        floorTime = 0;
        jump = null;
        if (floor === floors.length) {
          phase = "won";
          motion = null;
        } else {
          motion = "ready";
        }
        report(phase === "won" ? "won" : "land");
      } else {
        fallingAt = landingTime;
        motion = "falling";
      }
    }
    if (motion === "falling" && floorTime - fallingAt >= FALL) {
      phase = "lost";
      motion = null;
      report("lost");
    }
  }
  function resize() {
    const info = typeof api.getWindowInfo === "function" ? api.getWindowInfo() : api.getSystemInfoSync();
    const width = info.windowWidth || info.screenWidth;
    const height = info.windowHeight || info.screenHeight;
    const ratio = Math.max(1, Math.min(info.pixelRatio || 1, 3));
    const scale = Math.min(width / WIDTH, height / 680);
    const offsetX = (width - WIDTH * scale) / 2;
    const logicalHeight = height / scale;
    const capsule = api.getMenuButtonBoundingClientRect?.();
    const top = Math.max(24, (Math.max(info.safeArea?.top || 0, capsule?.bottom || 0) + 9) / scale);
    const bottom = Math.max(14, (height - (info.safeArea?.bottom || height) + 8) / scale);
    const button = { x: 24, y: logicalHeight - bottom - 66, w: 342, h: 62 };
    const field = { x: 20, y: top + 118, w: 350, bottom: button.y - 57 };
    layout = { width, height, ratio, scale, offsetX, logicalHeight, top, button, field };
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    draw();
  }
  function box(x, y, w, h, r, fill, stroke) {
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
  function line(x1, y1, x2, y2, color, weight = 1) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.stroke();
  }
  function dot(x, y, radius, color) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }
  function text(value, x, y, size, color = white, weight = 600, align = "left") {
    ctx.font = weight + " " + size + "px sans-serif";
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(value, x, y);
  }
  function mast(x, y, color) {
    line(x, y, x, y - 37, white, 2);
    ctx.beginPath();
    ctx.moveTo(x + 1, y - 35);
    ctx.lineTo(x + 34, y - 35);
    ctx.lineTo(x + 26, y - 24);
    ctx.lineTo(x + 34, y - 13);
    ctx.lineTo(x + 1, y - 13);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    dot(x, y - 38, 3, white);
  }
  function robot(x, y, size, airborne = false) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    const lift = airborne ? -3 : 0;
    box(-16, -17 + lift, 32, 15, 5, "#eda344", ink);
    box(-13, -8 + lift, 11, 7, 2, "#fff0be", ink);
    box(2, -8 - lift, 11, 7, 2, "#fff0be", ink);
    box(-21, -38 + lift, 42, 27, 7, amber, ink);
    box(-15, -33 + lift, 30, 15, 4, "#20254a");
    dot(-6, -25 + lift, 2.4, mint);
    dot(6, -25 + lift, 2.4, mint);
    line(0, -39 + lift, 0, -45 + lift, "#ffe8a5", 2);
    dot(0, -47 + lift, 3, "#fff4d1");
    ctx.restore();
  }
  function platform(x, y, width, color, body) {
    ctx.save();
    ctx.translate(x, y);
    box(-width / 2, 3, width, 15, 4, body, "#11172e");
    box(-width / 2, 0, width, 5, 2, color);
    box(-10, 8, 20, 4, 2, color);
    dot(-width / 2 + 8, 11, 1.6, "#e2edff");
    dot(width / 2 - 8, 11, 1.6, "#e2edff");
    ctx.restore();
  }
  function towerBackdrop(field, cameraY, hero = false) {
    const fieldHeight = field.bottom - field.y;
    const sky = ctx.createLinearGradient(0, field.y, 0, field.bottom);
    sky.addColorStop(0, hero ? "#58559c" : "#2a3060");
    sky.addColorStop(0.54, "#262d56");
    sky.addColorStop(1, "#151a35");
    box(field.x, field.y, field.w, fieldHeight, 12, sky, "#525b8c");
    ctx.save();
    ctx.beginPath();
    ctx.rect(field.x + 1, field.y + 1, field.w - 2, fieldHeight - 2);
    ctx.clip();
    if (hero) {
      dot(236, field.y + fieldHeight * 0.32, 72, "#6a67a8");
      dot(236, field.y + fieldHeight * 0.32, 58, "#7974b3");
    }
    for (let y = field.y + (cameraY % 27 + 27) % 27; y < field.bottom; y += 27) {
      line(field.x, y, field.x + field.w, y, "#343c64");
    }
    for (const x of [46, 86, 282, 322]) {
      box(x - 3, field.y, 6, fieldHeight, 0, "#222853");
      line(x + 3, field.y, x + 3, field.bottom, "#444c7a");
    }
    for (let y = field.y + cameraY % STEP - STEP; y < field.bottom; y += STEP) {
      for (const x of [46, 282]) {
        line(x, y, x + 40, y + STEP, "#3f4877", 2);
        dot(x, y, 2.4, "#6e77a7");
      }
    }
  }
  function arrow(x, y, color) {
    line(x - 4, y - 3, x, y + 1, color, 2);
    line(x, y + 1, x + 4, y - 3, color, 2);
  }
  function ghost(x, y, width, aligned) {
    const color = aligned ? mint : "#b6c0ff";
    const left = x - width / 2;
    const right = x + width / 2;
    for (const edge of [left, right]) {
      const inward = edge === left ? 8 : -8;
      line(edge, y - 7, edge, y + 11, color, 2);
      line(edge, y - 7, edge + inward, y - 7, color, 2);
      line(edge, y + 11, edge + inward, y + 11, color, 2);
    }
    arrow(x, y - 13, color);
  }
  function control(label, color) {
    const { x, y, w, h } = layout.button;
    box(x, y + 5, w, h, 13, "#0a0c20");
    box(x, y, w, h, 13, color);
    text(label, x + w / 2, y + h / 2 + 1, 26, ink, 800, "center");
  }
  function menu() {
    const { top, button } = layout;
    text("单键跳塔", 24, top + 33, 52, white, 900);
    text("踩上移动平台，登上第 6 层", 27, top + 83, 18, muted);
    const field = { x: 20, y: top + 113, w: 350, bottom: button.y - 57 };
    towerBackdrop(field, 0, true);
    const span = field.bottom - field.y;
    const summitY = field.y + span * 0.27;
    const middleY = field.y + span * 0.52;
    const baseY = field.y + span * 0.8;
    line(250, summitY + 20, 250, field.bottom, "#414c79", 10);
    line(120, middleY + 20, 120, field.bottom, "#414c79", 10);
    line(60, summitY, 328, summitY, "#828ec4", 2);
    line(60, middleY, 328, middleY, "#828ec4", 2);
    platform(250, summitY, 105, mint, "#47778c");
    mast(238, summitY, mint);
    platform(120, middleY, 106, "#b3c2ff", "#56609a");
    platform(212, baseY, 140, amber, "#615075");
    robot(212, baseY, 1.12);
    ctx.restore();
    text("看到「现在跳」就点一下", WIDTH / 2, button.y - 28, 17, white, 650, "center");
    control("开始攀登", amber);
  }
  function progressHeader() {
    const { top } = layout;
    text("单键跳塔", 24, top + 20, 29, white, 850);
    text("攀登", 25, top + 71, 16, muted);
    text(floor + " / " + floors.length + " 层", 68, top + 71, 26, white, 800);
    for (let i = 0; i < floors.length; i += 1) {
      box(226 + i * 24, top + 65, 19, 12, 3, i < floor ? mint : "#373e68", "#6570aa");
    }
  }
  function tower(aligned) {
    const { field } = layout;
    const baseY = field.bottom - 39;
    const lift = floor > 0 ? STEP * (1 - easeOut(floorTime / 330)) : 0;
    const hereY = baseY - lift;
    const nextY = hereY - STEP;
    towerBackdrop(field, floor * STEP - lift);
    for (let level = floor + 2; level <= floors.length; level += 1) {
      const y = hereY - (level - floor) * STEP;
      if (y < field.y + 16) break;
      line(57, y, 313, y, "#525e89");
      for (const x of [57, 184, 313]) dot(x, y, 2.8, "#6875a3");
      text(level === floors.length ? "顶" : String(level), 344, y, 14, "#8c9ac5", 650, "center");
    }
    if (floor > 0) {
      const previousWidth = floor === 1 ? 128 : floors[floor - 2].width;
      platform(previousPadX, hereY + STEP, previousWidth, "#6471a0", "#323d69");
    }
    if (floor < floors.length) {
      const next = floors[floor];
      const x = movingX(floorTime);
      line(57, nextY, 313, nextY, "#7d88bb", 2);
      line(57, nextY + 4, 313, nextY + 4, "#424d7a");
      dot(57, nextY, 3, muted);
      dot(313, nextY, 3, muted);
      text(floor + 1 === floors.length ? "塔顶" : "下一层", 58, nextY - 37, 15, muted);
      platform(x, nextY, next.width, "#c2ccff", "#555e99");
      if (floor + 1 === floors.length) mast(x + next.width / 4, nextY, mint);
      if (readyToJump()) {
        const fromX = standingX();
        for (let y = nextY + 20; y < hereY - 44; y += 8) dot(fromX, y, 1.5, aligned ? mint : "#a2acce");
        ghost(movingX(floorTime + FLIGHT), nextY, next.width, aligned);
      }
    }
    const width = floor === 0 ? 128 : floors[floor - 1].width;
    platform(padX, hereY, width, amber, "#5b486d");
    if (floor === floors.length) mast(padX + width / 4, hereY, mint);
    if (motion === "jumping") {
      const p = Math.min(1, (floorTime - jump.at) / FLIGHT);
      const y = hereY - STEP * p - 69 * 4 * p * (1 - p);
      robot(jump.x, y, 0.9, true);
    } else if (motion === "falling") {
      const p = (floorTime - fallingAt) / FALL;
      robot(jump.x, nextY + 205 * p + 165 * p * p, 0.9, true);
    } else if (phase !== "lost") {
      robot(standingX(), hereY, 0.9);
    }
    if (floor > 0 && phase === "playing" && floorTime < 280) {
      const p = floorTime / 280;
      ctx.globalAlpha = 1 - p;
      for (const direction of [-1, 1]) {
        for (let i = 0; i < 3; i += 1) {
          dot(
            entryX + direction * (13 + 9 * i + p * 23),
            hereY - 5 - p * (10 + i * 7),
            2.2,
            mint
          );
        }
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }
  function result() {
    const win = phase === "won";
    const color = win ? mint : coral;
    const { field } = layout;
    const panelY = (field.y + field.bottom) / 2 - 102;
    box(field.x, field.y, field.w, field.bottom - field.y, 12, "rgba(13,17,37,0.76)");
    box(42, panelY, 306, 204, 15, "#202747", color);
    dot(195, panelY + 44, 24, "#333c63");
    if (win) {
      mast(185, panelY + 60, mint);
    } else {
      line(187, panelY + 36, 203, panelY + 52, coral, 3);
      line(203, panelY + 36, 187, panelY + 52, coral, 3);
    }
    text(win ? "登顶成功" : "没有踩中", 195, panelY + 93, 34, white, 850, "center");
    text("本局攀登 " + floor + " / " + floors.length + " 层", 195, panelY + 135, 20, color, 700, "center");
    text(win ? "六层平台全部踩稳" : "看到「现在跳」再点一下", 195, panelY + 167, 15, muted, 600, "center");
    control("再来一局", win ? mint : amber);
  }
  function draw() {
    const { width, height, ratio, scale, offsetX, logicalHeight, button } = layout;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = "#141834";
    ctx.fillRect(0, 0, width, height);
    ctx.setTransform(ratio * scale, 0, 0, ratio * scale, ratio * offsetX, 0);
    const background = ctx.createLinearGradient(0, 0, 0, logicalHeight);
    background.addColorStop(0, "#292e57");
    background.addColorStop(1, "#141834");
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, WIDTH, logicalHeight);
    if (phase === "menu") {
      menu();
      return;
    }
    const aligned = canLand();
    progressHeader();
    tower(aligned);
    if (phase === "playing") {
      const cue = motion === "jumping" ? "跳跃中" : motion === "falling" ? "落空了" : aligned ? "现在跳" : "等平台对准";
      text(cue, WIDTH / 2, button.y - 28, 22, aligned ? mint : white, 800, "center");
      control("跳跃", aligned ? mint : amber);
    } else {
      result();
    }
  }
  function queueFrame() {
    if (!visible || phase !== "playing" || framePending) return;
    framePending = true;
    schedule(frame);
  }
  function frame(timestamp) {
    framePending = false;
    if (!visible || phase !== "playing") return;
    const now = Number.isFinite(timestamp) ? timestamp : Date.now();
    if (lastFrame !== null) step(Math.min(48, Math.max(0, now - lastFrame)));
    lastFrame = now;
    draw();
    queueFrame();
  }
  function contains(x, y, area) {
    return x >= area.x && x <= area.x + area.w && y >= area.y && y <= area.y + area.h;
  }
  function touchStart(event) {
    const touches = event.touches?.length ? event.touches : event.changedTouches;
    if (touching || !visible || !touches?.length) return;
    touching = true;
    if (touches.length !== 1) return;
    const touch = touches[0];
    const rawX = touch.clientX ?? touch.screenX ?? touch.pageX ?? touch.x;
    const rawY = touch.clientY ?? touch.screenY ?? touch.pageY ?? touch.y;
    if (!Number.isFinite(rawX) || !Number.isFinite(rawY)) return;
    const { button, field, scale, offsetX } = layout;
    const x = (rawX - offsetX) / scale;
    const y = rawY / scale;
    const touchPoint = { x: rawX, y: rawY };
    if (phase !== "playing") {
      if (!contains(x, y, button)) return;
      startRound();
      report("start", touchPoint);
    } else {
      const inField = contains(x, y, { x: field.x, y: field.y, w: field.w, h: field.bottom - field.y });
      if (!readyToJump() || !inField && !contains(x, y, button)) return;
      const alignedAtLaunch = canLand();
      startJump();
      report("jump", touchPoint, alignedAtLaunch);
    }
    draw();
    queueFrame();
  }
  function snapshot() {
    const { button, width, height, scale, offsetX } = layout;
    return {
      phase,
      motion,
      round,
      score: floor,
      target: floors.length,
      canLand: readyToJump() ? canLand() : null,
      viewport: { width, height },
      action: { x: offsetX + (button.x + button.w / 2) * scale, y: (button.y + button.h / 2) * scale }
    };
  }
  function report(event, touchPoint, alignedAtLaunch) {
    console.info("[tower-state] " + JSON.stringify({
      event,
      ...snapshot(),
      timeMs: Date.now(),
      floorTimeMs: Math.round(floorTime),
      touchPoint,
      alignedAtLaunch
    }));
  }
  const debugScope = typeof globalThis === "object" ? globalThis : GameGlobal;
  Object.defineProperty(debugScope, "__towerProbe", { value: snapshot });
  api.onTouchStart(touchStart);
  const release = (event) => {
    if (!event?.touches?.length) touching = false;
  };
  api.onTouchEnd(release);
  api.onTouchCancel?.(release);
  api.onWindowResize?.(resize);
  api.onHide?.(() => {
    visible = false;
    lastFrame = null;
    touching = false;
  });
  api.onShow?.(() => {
    visible = true;
    lastFrame = null;
    resize();
    queueFrame();
  });
  resize();
  report("menu");
})();
