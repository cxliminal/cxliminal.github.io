import { launch as launchStage, pullBands } from "../stages/arcade.js";
// game.js
(() => {
  "use strict";
  const api = tt;
  const canvas = api.createCanvas();
  const ctx = canvas.getContext("2d");
  const width = 390;
  const height = 664;
  const field = { x: 16, y: 197, w: 358, h: 357 };
  const seed = { x: 105, y: 464 };
  const retry = { x: 53, y: 608, w: 284, h: 48 };
  const { beds, gravity, winds, arches, bedHalfWidth, attempts: maxAttempts } = launchStage(tt.stage);
  const roof = { left: 155, right: 367, y: 398 };
  const floorY = 526;
  const color = {
    paper: "#faf3e3",
    ink: "#173b30",
    muted: "#456154",
    spruce: "#205441",
    lime: "#d6ef93",
    ivory: "#fff9ed",
    sky: "#e8efd9",
    sun: "#f4dda2",
    soil: "#79523d",
    deck: "#e2b98c",
    seed: "#f5c371",
    miss: "#9c4635"
  };
  let view;
  let phase = "ready";
  let round = 1;
  let hits = 0;
  let remaining = maxAttempts;
  let outcome = null;
  let lastLanding = null;
  let gesture = null;
  let flight = null;
  let drawPending = false;
  let visible = true;
  let previousFrame = null;
  const clamp = (value, low, high) => Math.max(low, Math.min(value, high));
  function fit() {
    const info = typeof api.getWindowInfo === "function" ? api.getWindowInfo() : api.getSystemInfoSync();
    const w = info.windowWidth || info.screenWidth;
    const h = info.windowHeight || info.screenHeight;
    const capsule = api.getMenuButtonBoundingClientRect && api.getMenuButtonBoundingClientRect();
    const top = Math.max(info.safeArea && info.safeArea.top || 0, capsule && capsule.bottom || 0) + 8;
    const bottom = Math.min(h, info.safeArea && info.safeArea.bottom || h) - 8;
    const available = Math.max(1, bottom - top);
    const scale = Math.min(w / width, available / height);
    const dpr = clamp(info.pixelRatio || 1, 1, 3);
    view = { scale, dpr, x: (w - width * scale) / 2, y: top + (available - height * scale) / 2 };
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    cancelGesture();
    requestDraw();
  }
  function descentTime(vy, y) {
    const discriminant = vy * vy + 2 * gravity * (y - seed.y);
    return discriminant >= 0 ? (-vy + Math.sqrt(discriminant)) / gravity : -1;
  }
  function aimAt(point2) {
    const dx = point2.x - gesture.start.x;
    const dy = point2.y - gesture.start.y;
    if (Math.hypot(dx, dy) < 10) return null;
    const pull = { x: clamp(dx, -64, 64), y: clamp(dy, -60, 112) };
    // Give a thumb four screen units per unit of height control near the target.
    const lift = pull.y <= 40 ? pull.y : Math.min(60, 40 + (pull.y - 40) / 3.6);
    const vx = -pull.x * 5.8;
    const vy = -lift * 10.5;
    const roofTime = descentTime(vy, roof.y);
    const wind = winds[hits] || 0;
    const roofX = seed.x + vx * roofTime + wind * roofTime ** 2 / 2;
    const onRoof = roofTime > 0 && roofX >= roof.left && roofX <= roof.right;
    const time = onRoof ? roofTime : descentTime(vy, floorY);
    const x = seed.x + vx * time + wind * time ** 2 / 2;
    const y = onRoof ? roof.y : floorY;
    const [low, high] = pullBands[arches[hits]];
    const arch = lift < low ? -1 : lift > high ? 1 : 0;
    const hit = onRoof && Math.abs(x - beds[hits]) <= bedHalfWidth && !arch;
    return { pull, vx, vy, wind, time, x, y, hit, arch };
  }
  function arcPoint(shot, time) {
    return { x: seed.x + shot.vx * time + shot.wind * time ** 2 / 2, y: seed.y + shot.vy * time + gravity * time * time / 2 };
  }
  function settle(shot) {
    lastLanding = { x: shot.x, y: shot.y, hit: shot.hit, arch: shot.arch };
    flight = null;
    previousFrame = null;
    if (shot.hit) hits += 1;
    outcome = hits === beds.length ? "won" : remaining === 0 ? "lost" : null;
    phase = outcome ? "result" : "ready";
    if (outcome) tt.finishStage(outcome === "won");
    reportState("landed");
  }
  function restart() {
    tt.startStage();
    round += 1;
    hits = 0;
    remaining = maxAttempts;
    outcome = null;
    lastLanding = null;
    phase = "ready";
  }
  function box(x, y, w, h, radius, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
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
  function label(value, x, y, size, fill = color.ink, weight = 600, align = "left") {
    ctx.font = weight + " " + size + "px sans-serif";
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillStyle = fill;
    ctx.fillText(value, x, y);
  }
  function ellipse(x, y, rx, ry, fill, stroke, lineWidth = 2) {
    ctx.beginPath();
    if (rx === ry) ctx.arc(x, y, rx, 0, Math.PI * 2);
    else {
      ctx.moveTo(x + rx, y);
      ctx.quadraticCurveTo(x + rx, y + ry, x, y + ry);
      ctx.quadraticCurveTo(x - rx, y + ry, x - rx, y);
      ctx.quadraticCurveTo(x - rx, y - ry, x, y - ry);
      ctx.quadraticCurveTo(x + rx, y - ry, x + rx, y);
    }
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.stroke();
    }
  }
  function line(points, stroke, thickness = 2) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = thickness;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  }
  function drawSeed(x, y, tilt = -0.55) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.quadraticCurveTo(2, -13, -11, -7);
    ctx.quadraticCurveTo(-20, -1, -11, 7);
    ctx.quadraticCurveTo(2, 13, 16, 0);
    ctx.fillStyle = color.seed;
    ctx.fill();
    ctx.strokeStyle = "#6c4734";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8, 1);
    ctx.quadraticCurveTo(-1, -3, 8, 0);
    ctx.stroke();
    ctx.restore();
  }
  function drawPlant(x, y, flower) {
    line([[x, y], [x - 1, y - 15], [x + 3, y - 31]], color.spruce, 2.5);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(0.5);
    ellipse(-12, -13, 9, 4, "#42744b");
    ctx.rotate(-1.15);
    ellipse(14, -13, 10, 4, "#628c45");
    ctx.restore();
    for (let i = 0; i < 5; i += 1) {
      const angle = i * Math.PI * 2 / 5;
      ellipse(x + 3 + 7 * Math.cos(angle), y - 32 + 7 * Math.sin(angle), 5, 5, flower);
    }
    ellipse(x + 3, y - 32, 4, 4, "#805837");
  }
  function drawHeader() {
    label("屋顶花圃", 24, 22, 16, color.spruce, 700);
    label("弹射落点", 22, 59, 44, color.ink, 850);
    const wind = winds[hits] || 0;
    label(wind ? "风向 " + (wind < 0 ? "← 左" : "→ 右") + "  ·  风力 " + Math.ceil(Math.abs(wind) / 25) + " 级" : "把三粒种子送进花圃", 24, 102, 19, color.muted);
    ellipse(337, 63, 27, 27, "#efe5c8");
    drawSeed(337, 63);
    box(16, 130, 175, 53, 13, color.spruce);
    label("发芽", 31, 156, 16, color.ivory);
    label(String(hits), 88, 157, 27, color.lime, 800, "center");
    label("/ 3", 106, 157, 17, color.ivory);
    for (let i = 0; i < beds.length; i += 1) {
      ellipse(144 + i * 14, 156, 4, 4, i < hits ? color.lime : null, "#bad49d", 1);
    }
    box(199, 130, 175, 53, 13, "#efe2c9", "#ded0b4");
    label("剩余", 213, 156, 16);
    label(String(remaining), 276, 157, 27, color.ink, 800, "center");
    label("次", 300, 156, 16);
    for (let i = 0; i < maxAttempts; i += 1) {
      box(
        324 + i % 3 * 12,
        148 + Math.floor(i / 3) * 11,
        9,
        7,
        3,
        i < remaining ? "#8e633e" : "#d6c7ac"
      );
    }
  }
  function drawCity() {
    ctx.fillStyle = color.sky;
    ctx.fillRect(field.x, field.y, field.w, field.h);
    ellipse(306, 260, 37, 37, color.sun);
    line([[39, 266], [95, 266]], "#f8f8e8", 3);
    line([[51, 279], [107, 279]], "#f8f8e8", 3);
    line([[333, 309], [359, 309]], "#f8f8e8", 3);
    const buildings = [
      [32, 353, 43],
      [82, 378, 40],
      [127, 335, 46],
      [181, 365, 36],
      [222, 328, 35],
      [263, 342, 57],
      [326, 357, 38]
    ];
    buildings.forEach(([x, y, w], i) => {
      const paint = i % 2 === 0 ? "#c5d8bd" : "#d2dfc6";
      box(x, y, w, 523 - y, 3, paint);
      for (let row = y + 13; row < 420; row += 19) {
        line([[x + 8, row], [x + 14, row]], "#edf1dd", 3);
        line([[x + 22, row], [x + 28, row]], "#edf1dd", 3);
      }
    });
    box(162, roof.y + 9, 197, floorY - roof.y, 2, "#acc5a5");
    for (let x = 171; x < 355; x += 26) line([[x, 425], [x, 521]], "#9bb59a", 2);
    box(roof.left, roof.y - 1, roof.right - roof.left, 23, 3, "#648163");
    line([[roof.left + 4, roof.y], [roof.right - 4, roof.y]], "#365b48", 2);
    box(field.x, floorY, field.w, 45, 1, color.deck);
    line([[field.x, floorY], [field.x + field.w, floorY]], "#805b45", 2);
    line([[field.x, 540], [field.x + field.w, 540]], "#be9670", 1);
  }
  function drawBeds() {
    const blossoms = ["#edb280", "#f0d77c", "#f1b7a0"];
    beds.forEach((x, i) => {
      const active = i === hits && !outcome;
      if (active) box(x - 28, roof.y - 11, 56, 26, 8, color.lime, "#527033");
      box(
        x - bedHalfWidth,
        roof.y - 5,
        bedHalfWidth * 2,
        15,
        5,
        active ? "#859447" : color.soil
      );
      line([[x - bedHalfWidth + 4, roof.y + 3], [x + bedHalfWidth - 4, roof.y + 3]], active ? "#e2edb7" : "#c39d7f", 2);
      if (i < hits) drawPlant(x, roof.y - 2, blossoms[i]);
      if (active) {
        box(x - 27, roof.y - 53, 54, 28, 8, color.spruce);
        label("目标", x, roof.y - 39, 16, color.ivory, 750, "center");
        line([[x - 4, roof.y - 20], [x, roof.y - 16], [x + 4, roof.y - 20]], color.spruce, 2);
      }
    });
  }
  function drawLauncher(aim) {
    box(45, 482, 101, 14, 5, "#987053");
    box(57, 496, 11, 30, 2, "#745e47");
    box(121, 496, 11, 30, 2, "#745e47");
    line([[54, 484], [137, 484]], "#ebc495", 3);
    const stretch = aim ? 0.52 : 0;
    const x = seed.x + (aim ? aim.pull.x * stretch : 0);
    const y = seed.y + (aim ? aim.pull.y * stretch : 0);
    if (phase === "ready" || phase === "aiming") {
      if (!aim) ellipse(seed.x, seed.y, 23, 23, "#fff1c8", "#8a6846", 1.5);
      line([[76, 465], [x, y], [127, 462]], "#6d4b3c", 5);
    }
    line([[75, 483], [75, 465]], color.spruce, 6);
    line([[128, 483], [128, 462]], color.spruce, 6);
    if (phase === "ready" || phase === "aiming") drawSeed(x, y);
  }
  function drawMarker(landing, preview) {
    const x = clamp(landing.x, field.x + 12, field.x + field.w - 12);
    const y = landing.y;
    const ink = landing.hit ? color.spruce : color.miss;
    ellipse(x, y, 11, 11, landing.hit ? "#f1f9d6" : color.ivory, ink, 2.5);
    if (preview) {
      line([[x - 4, y], [x + 4, y]], ink);
      line([[x, y - 4], [x, y + 4]], ink);
    } else if (landing.hit) {
      line([[x - 4, y], [x - 1, y + 3], [x + 5, y - 4]], ink);
    } else {
      line([[x - 3, y - 3], [x + 3, y + 3]], ink);
      line([[x - 3, y + 3], [x + 3, y - 3]], ink);
    }
  }
  function drawArc(shot, from, to, fill, radius) {
    for (let time = from; time < to; time += 0.045) {
      const point2 = arcPoint(shot, time);
      ellipse(point2.x, point2.y, radius, radius, fill);
    }
  }
  function drawHeight(aim) {
    if (!arches[hits] || outcome) return;
    const [low, high] = pullBands[arches[hits]];
    const apex = v => seed.y - (10.5 * v) ** 2 / (2 * gravity);
    const top = apex(high), bottom = apex(low);
    const matched = aim && !aim.arch;
    const ink = matched ? color.spruce : "#66501a";
    const fill = matched ? "#b6e8b6" : "#ffe2a4";
    ctx.globalAlpha = 0.79;
    box(24, top, 342, bottom - top, 4, fill);
    ctx.globalAlpha = 1;
    line([[24, top], [366, top]], ink, 1);
    line([[24, bottom], [366, bottom]], ink, 1);
    box(26, (top + bottom) / 2 - 11, 67, 22, 6, ink);
    label(matched ? "高度对了" : "弧顶区", 59, (top + bottom) / 2, 14, color.ivory, 700, "center");
  }
  function drawApex(aim) {
    if (!arches[hits] || !aim || aim.vy >= 0) return;
    const point = arcPoint(aim, -aim.vy / gravity);
    ellipse(point.x, point.y, 6, 6, color.ivory, !aim.arch ? color.spruce : color.miss, 3);
  }
  function drawField() {
    ctx.save();
    box(field.x, field.y, field.w, field.h, 19);
    ctx.clip();
    drawCity();
    const aim = gesture && gesture.aim;
    drawHeight(aim || flight?.shot);
    drawBeds();
    if (aim) drawArc(aim, 0.045, aim.time, aim.hit ? "#235f3f" : "#8b5847", 2.6);
    if (flight) {
      drawArc(flight.shot, Math.max(0, flight.elapsed - 0.27), flight.elapsed, "#875b43", 2.3);
      const point2 = arcPoint(flight.shot, flight.elapsed);
      drawSeed(point2.x, point2.y, flight.elapsed * 5);
    }
    drawLauncher(aim);
    drawApex(aim || flight?.shot);
    if (aim) drawMarker(aim, true);
    if (!aim && !flight && lastLanding) drawMarker(lastLanding, false);
    if (phase === "ready" && !lastLanding) {
      line([[97, 496], [93, 504], [89, 511]], color.spruce, 3);
      line([[87, 504], [89, 511], [96, 510]], color.spruce, 3);
    }
    ctx.restore();
    box(field.x, field.y, field.w, field.h, 19, null, "#c0cbb2");
  }
  function drawFooter() {
    if (outcome) {
      const won = outcome === "won";
      label(won ? "花圃全开花了！" : "种子用完了", 195, 581, 25, won ? color.spruce : color.miss, 800, "center");
      box(retry.x, retry.y, retry.w, retry.h, 16, color.spruce);
      label("再来一局", 195, retry.y + retry.h / 2, 23, color.ivory, 750, "center");
      return;
    }
    let title = "按住种子，向左下拉";
    let hint = arches[hits] ? "把弧顶圆点拉进色带，再左右对准花圃" : "看准虚线落点，松手后弹射";
    if (phase === "aiming") {
      const aim = gesture.aim;
      title = aim?.hit ? "松手投种" : !aim ? "往左下拉开" : aim.arch < 0 ? "弧顶偏低" : aim.arch > 0 ? "弧顶偏高" : "左右调整落点";
      hint = aim?.hit ? "已对准花圃" : aim?.arch ? (aim.arch < 0 ? "再向下拉一点，让圆点进入色带" : "手指向上移一点，让圆点进入色带") : "移动手指，让落点对准亮起的花圃";
    } else if (phase === "flight") {
      title = "种子飞向屋顶";
      hint = "留意种子的落点";
    } else if (lastLanding) {
      title = lastLanding.hit ? "命中！花圃发芽了" : lastLanding.arch ? "弧顶没有进入色带" : "落在目标外";
      hint = arches[hits] ? "把弧顶圆点拉进色带，再左右对准花圃" : lastLanding.hit ? "继续瞄准下一个亮起的花圃" : "再拉一次，让落点对准亮起的花圃";
    }
    label(title, 195, 591, 26, color.ink, 800, "center");
    label(hint, 195, 627, 17, color.muted, 600, "center");
  }
  function frame() {
    drawPending = false;
    if (!visible) return;
    if (flight) {
      const now = Date.now();
      if (previousFrame !== null) flight.elapsed += clamp((now - previousFrame) / 1e3, 0, 0.05);
      previousFrame = now;
      if (flight.elapsed >= flight.shot.time) settle(flight.shot);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = color.paper;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const scale = view.scale * view.dpr;
    ctx.setTransform(scale, 0, 0, scale, view.x * view.dpr, view.y * view.dpr);
    drawHeader();
    drawField();
    drawFooter();
    if (flight) requestDraw();
  }
  function requestDraw() {
    if (drawPending || !visible) return;
    drawPending = true;
    if (typeof requestAnimationFrame === "function") requestAnimationFrame(frame);
    else setTimeout(frame, 16);
  }
  function point(event, changed = true) {
    const touches = changed ? event.changedTouches || event.touches : event.touches || event.changedTouches;
    if (!touches || !touches.length) return null;
    const touch = gesture ? Array.from(touches).find((item) => item.identifier === gesture.identifier) : touches[0];
    if (!touch) return null;
    const x = [touch.clientX, touch.screenX, touch.pageX, touch.x].find(Number.isFinite);
    const y = [touch.clientY, touch.screenY, touch.pageY, touch.y].find(Number.isFinite);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    return { x: (x - view.x) / view.scale, y: (y - view.y) / view.scale, identifier: touch.identifier };
  }
  function inRetry(pt) {
    return pt.x >= retry.x && pt.x <= retry.x + retry.w && pt.y >= retry.y && pt.y <= retry.y + retry.h;
  }
  function touchStart(event) {
    if (gesture || !visible) return;
    const pt = point(event);
    if (!pt) return;
    if (phase === "ready" && Math.hypot(pt.x - seed.x, pt.y - seed.y) <= 35) {
      tt.startStage();
      gesture = { start: pt, identifier: pt.identifier, aim: null };
      phase = "aiming";
      reportState("seed-pressed", pt);
      requestDraw();
    } else if (phase === "result" && inRetry(pt)) {
      gesture = { identifier: pt.identifier };
    }
  }
  // Keep the successful preview stable through the last few pixels of a finger lift.
  // The hitbox is measured against the original matched position, never a moving one.
  function guidedAim(pt) {
    const saved = gesture.lock;
    if (saved && Math.hypot(pt.x - saved.x, pt.y - saved.y) * view.scale <= 6 + 1e-7) return saved.shot;
    const shot = aimAt(pt);
    gesture.lock = shot?.hit ? { x: pt.x, y: pt.y, shot } : null;
    return shot;
  }
  function touchMove(event) {
    if (phase !== "aiming") return;
    const pt = point(event, false);
    if (!pt) return;
    gesture.aim = guidedAim(pt);
    requestDraw();
  }
  function touchEnd(event) {
    if (!gesture) return;
    const pt = point(event);
    if (!pt) return;
    let action;
    if (phase === "aiming") {
      const shot = guidedAim(pt);
      if (shot) {
        remaining -= 1;
        flight = { shot, elapsed: 0 };
        phase = "flight";
        action = "released";
      } else {
        phase = "ready";
        action = "seed-tapped";
      }
    } else if (phase === "result" && inRetry(pt)) {
      restart();
      action = "restarted";
    }
    gesture = null;
    if (action) reportState(action, pt);
    requestDraw();
  }
  function cancelGesture() {
    gesture = null;
    if (phase === "aiming") phase = "ready";
  }
  function touchCancel(event) {
    if (!gesture) return;
    const touches = event && event.changedTouches;
    if (touches && touches.length && !Array.from(touches).some((touch) => touch.identifier === gesture.identifier)) return;
    cancelGesture();
    requestDraw();
  }
  function screenPoint(x, y) {
    return { x: view.x + x * view.scale, y: view.y + y * view.scale };
  }
  function readProbe() {
    const aim = gesture && gesture.aim;
    return {
      phase,
      round,
      hits,
      remaining,
      outcome,
      target: !outcome ? { x: beds[hits], y: roof.y, halfWidth: bedHalfWidth } : null,
      lastLanding: lastLanding ? { ...lastLanding } : null,
      predictedLanding: aim ? { x: aim.x, y: aim.y, hit: aim.hit } : null,
      viewport: { x: view.x, y: view.y, scale: view.scale },
      points: { seed: screenPoint(seed.x, seed.y), retry: screenPoint(retry.x + retry.w / 2, retry.y + retry.h / 2) }
    };
  }
  function reportState(event, point2) {
    const input = point2 ? { x: point2.x, y: point2.y } : void 0;
    console.info("[launch-state] " + JSON.stringify({ event, input, ...readProbe() }));
  }
  api.onTouchStart(touchStart);
  api.onTouchMove(touchMove);
  api.onTouchEnd(touchEnd);
  api.onTouchCancel(touchCancel);
  if (api.onWindowResize) api.onWindowResize(fit);
  if (api.onShow) api.onShow(() => {
    visible = true;
    fit();
  });
  if (api.onHide) api.onHide(() => {
    visible = false;
    previousFrame = null;
    cancelGesture();
  });
  fit();
  const probeHost = typeof GameGlobal !== "undefined" ? GameGlobal : globalThis;
  probeHost.__launchProbe = readProbe;
  reportState("opened");
})();
