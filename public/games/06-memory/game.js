import { memory } from "../stages/arcade.js";
// game.js
(function() {
  "use strict";
  const api = tt;
  const canvas = api.createCanvas();
  const ctx = canvas.getContext("2d");
  const WIDTH = 390;
  const HEIGHT = 696;
  const PAIR_COUNT = 6;
  const { deck, flipLimit, drift, preview, delay: MISMATCH_DELAY } = memory(tt.stage);
  const CARDS = deck.map((_, index) => ({
    x: 28 + index % 3 * 114,
    y: 192 + Math.floor(index / 3) * 94,
    w: 106,
    h: 84
  }));
  const ACTION = { x: 28, y: 625, w: 334, h: 52 };
  const SYMBOLS = [
    { name: "月亮", paper: "#f8e5b4", ink: "#653a17" },
    { name: "星星", paper: "#f2f1a9", ink: "#4c461a" },
    { name: "行星", paper: "#cfdefa", ink: "#252e69" },
    { name: "彗星", paper: "#cdeee9", ink: "#14515b" },
    { name: "火箭", paper: "#f9d2c7", ink: "#713340" },
    { name: "卫星", paper: "#e6d5f5", ink: "#4d316c" }
  ];
  let view;
  let press = null;
  let game = newRound(1, "ready");
  const traceRun = Date.now();
  let traceSequence = 0;
  function newRound(round, phase) {
    const deckIndex = tt.stage - 1;
    return {
      phase,
      round,
      deckIndex,
      deck: deck.slice(),
      previewing: false,
      opened: [],
      matched: /* @__PURE__ */ new Set(),
      flipCount: 0,
      mismatches: 0,
      feedback: ""
    };
  }
  const rules = ["每次翻两张，找齐相同的图案", "配对后，每行余牌向右轮移一格", "配对后，每列余牌向下轮移一格", "配对后余牌轮移，向右、向下交替"];
  function shiftCards() {
    if (!drift) return;
    const across = drift === 1 || drift === 3 && game.matched.size % 4 === 2;
    const copy = game.deck.slice();
    for (let line = 0; line < (across ? 4 : 3); line++) {
      const slots = CARDS.map((_, i) => i).filter(i => !game.matched.has(i) &&
        (across ? Math.floor(i / 3) : i % 3) === line);
      slots.forEach((index, i) => { game.deck[index] = copy[slots.at(i - 1)]; });
    }
    game.feedback = across ? "配对成功 · 向右移一格" : "配对成功 · 向下移一格";
  }
  function chooseCard(index) {
    if (game.previewing) return;
    if (game.opened.length === 2 || game.matched.has(index) || game.opened.includes(index)) return;
    game.opened.push(index);
    game.flipCount += 1;
    game.feedback = "";
    let event = "flip";
    if (game.opened.length === 2) {
      const [first, second] = game.opened;
      if (game.deck[first] === game.deck[second]) {
        game.matched.add(first);
        game.matched.add(second);
        game.opened.length = 0;
        game.feedback = "配对成功";
        if (game.matched.size === CARDS.length) game.phase = "won";
        else shiftCards();
        event = game.phase === "won" ? "won" : "match";
      } else {
        game.mismatches += 1;
        game.feedback = "图案不同";
        event = "mismatch";
        const before = game;
        setTimeout(() => {
          if (before !== game || game.phase !== "playing") return;
          game.opened.length = 0;
          game.feedback = "";
          draw();
          logState("conceal");
        }, MISMATCH_DELAY);
      }
    }
    if (game.phase === "playing" && game.flipCount >= flipLimit) game.phase = "lost";
    if (game.phase !== "playing") tt.finishStage(game.phase === "won");
    draw();
    logState(event, index + 1);
  }
  function resize() {
    const info = typeof api.getWindowInfo === "function" ? api.getWindowInfo() : api.getSystemInfoSync();
    const width = info.windowWidth || info.screenWidth;
    const height = info.windowHeight || info.screenHeight;
    const safe = info.safeArea || {};
    const menu = api.getMenuButtonBoundingClientRect && api.getMenuButtonBoundingClientRect();
    const top = Math.max(safe.top || 0, menu && menu.bottom || 0) + 8;
    const bottom = Math.min(height, safe.bottom || height) - 8;
    const scale = Math.min(width / WIDTH, Math.max(1, bottom - top) / HEIGHT);
    const pixelRatio = Math.min(3, Math.max(1, info.pixelRatio || 1));
    view = {
      width,
      height,
      scale,
      pixelRatio,
      offsetX: (width - WIDTH * scale) / 2,
      offsetY: top + (bottom - top - HEIGHT * scale) / 2
    };
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    press = null;
    draw();
  }
  function rounded(x, y, w, h, radius, fill, stroke) {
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
  function text(value, x, y, size, color, weight, align = "left") {
    ctx.font = `${weight} ${size}px sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.fillText(value, x, y);
  }
  function line(color, width, ...points) {
    ctx.beginPath();
    ctx.moveTo(points[0][0], points[0][1]);
    for (const [x, y] of points.slice(1)) ctx.lineTo(x, y);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();
  }
  function circle(x, y, radius, fill, stroke, width = 1) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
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
  function sparkle(x, y, radius, color) {
    const neck = radius * 0.28;
    ctx.beginPath();
    ctx.moveTo(x, y - radius);
    ctx.lineTo(x + neck, y - neck);
    ctx.lineTo(x + radius, y);
    ctx.lineTo(x + neck, y + neck);
    ctx.lineTo(x, y + radius);
    ctx.lineTo(x - neck, y + neck);
    ctx.lineTo(x - radius, y);
    ctx.lineTo(x - neck, y - neck);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }
  function orbit(x, y, radius, fill, ink) {
    circle(x, y, radius, fill, ink, 1.8);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.48);
    ctx.beginPath();
    ctx.moveTo(-radius * 1.57, -radius * 0.18);
    ctx.quadraticCurveTo(-radius * 2.15, radius * 0.4, 0, radius * 0.44);
    ctx.quadraticCurveTo(radius * 2.15, radius * 0.4, radius * 1.57, -radius * 0.18);
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
  function symbol(kind, x, y) {
    const { paper, ink } = SYMBOLS[kind];
    ctx.save();
    ctx.translate(x, y);
    switch (kind) {
      case 0:
        circle(-3, 0, 14, ink);
        circle(3, -5, 12, paper);
        sparkle(12, -6, 5, ink);
        break;
      case 1:
        ctx.beginPath();
        for (let vertex = 0; vertex < 10; vertex += 1) {
          const theta = vertex * Math.PI / 5 - Math.PI / 2;
          const radius = vertex % 2 === 0 ? 17 : 7.5;
          const px = Math.cos(theta) * radius;
          const py = Math.sin(theta) * radius;
          if (vertex === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = ink;
        ctx.fill();
        break;
      case 2:
        orbit(0, 0, 12, "#91a8e2", ink);
        break;
      case 3:
        line(ink, 2.4, [-15, 7], [3, -11]);
        line(ink, 2.4, [-11, 14], [7, -4]);
        line(ink, 2.4, [-3, 15], [12, 0]);
        circle(8, -5, 8, ink);
        circle(9, -7, 3, paper);
        break;
      case 4:
        ctx.rotate(0.5);
        ctx.beginPath();
        ctx.moveTo(0, -17);
        ctx.quadraticCurveTo(11, -8, 7, 6);
        ctx.lineTo(11, 14);
        ctx.lineTo(0, 10);
        ctx.lineTo(-11, 14);
        ctx.lineTo(-7, 6);
        ctx.quadraticCurveTo(-11, -8, 0, -17);
        ctx.fillStyle = ink;
        ctx.fill();
        circle(0, -3, 3.5, paper);
        line(ink, 2, [0, 13], [0, 17]);
        break;
      case 5:
        ctx.rotate(-0.5);
        rounded(-6, -9, 12, 18, 2, ink);
        rounded(-22, -5, 13, 10, 1.5, ink);
        rounded(9, -5, 13, 10, 1.5, ink);
        line(ink, 2, [-12, 0], [12, 0]);
        line(ink, 2, [0, -8], [0, -14], [4, -17]);
        circle(4, -17, 2.5, ink);
        line(paper, 1, [-18, -2], [-18, 2]);
        line(paper, 1, [16, -2], [16, 2]);
        break;
    }
    ctx.restore();
  }
  function drawCard(box, index) {
    const { x, y, w, h } = box;
    const cx = x + w / 2;
    const cy = y + h / 2;
    if (game.matched.has(index)) {
      rounded(x, y, w, h, 12, "#131c33", "#38485c");
      circle(cx, cy, 11, "#1e343b", "#466960");
      line("#a0d4aa", 2, [cx - 4, cy], [cx - 1, cy + 3], [cx + 5, cy - 4]);
    } else if (game.previewing || game.opened.includes(index)) {
      const kind = game.deck[index];
      const { paper, ink, name } = SYMBOLS[kind];
      const edge = game.opened.length === 2 ? "#ffd17b" : "#e0ee95";
      rounded(x, y + 3, w, h, 12, "#070d1c");
      rounded(x, y, w, h, 12, paper, edge);
      symbol(kind, cx, cy - 9);
      text(name, cx, cy + 22, 16, ink, 750, "center");
    } else {
      rounded(x, y + 3, w, h, 12, "#070d1c");
      const tone = ctx.createLinearGradient(x, y, x + w, y + h);
      tone.addColorStop(0, "#2b385d");
      tone.addColorStop(1, "#1c2848");
      rounded(x, y, w, h, 12, tone, "#54668c");
      rounded(x + 6, y + 6, w - 12, h - 12, 8, null, "#3d4d71");
      circle(cx, cy, 21, null, "#6275a0");
      circle(cx, cy, 16, null, "#425780");
      sparkle(cx, cy, 12, "#b6c9f5");
      circle(cx - 21, cy, 2, "#a1b5e5");
      circle(cx + 21, cy, 2, "#a1b5e5");
      sparkle(x + 15, y + 16, 3, "#869ace");
      sparkle(x + w - 15, y + h - 16, 3, "#869ace");
    }
  }
  function draw() {
    const { width, height, pixelRatio, scale, offsetX, offsetY } = view;
    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    const sky = ctx.createLinearGradient(width, 0, 0, height);
    sky.addColorStop(0, "#1a2546");
    sky.addColorStop(0.56, "#0c142a");
    sky.addColorStop(1, "#111a2f");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width / pixelRatio, canvas.height / pixelRatio);
    ctx.setTransform(pixelRatio * scale, 0, 0, pixelRatio * scale, offsetX * pixelRatio, offsetY * pixelRatio);
    orbit(321, 55, 22, "#2f406a", "#9db4ef");
    sparkle(348, 24, 5, "#e4eea2");
    sparkle(279, 48, 4, "#a6bbec");
    circle(344, 82, 2, "#a6bbec");
    text("记忆翻牌", 28, 48, 45, "#f6f7fb", 800);
    text(rules[drift], 29, 89, 16, "#bdcae6", 600);
    rounded(28, 115, 334, 56, 13, "#111b34", "#3e4f74");
    text("已配对", 43, 132, 13, "#b4c3e4", 600);
    text(`${game.matched.size / 2} / ${PAIR_COUNT}`, 43, 152, 20, "#e2eea0", 750);
    for (let pair = 0; pair < PAIR_COUNT; pair += 1) {
      const filled = pair < game.matched.size / 2;
      circle(112 + pair * 15, 151, 4, filled ? "#e2eea0" : "#2b3b5a", filled ? "#e2eea0" : "#536689");
    }
    line("#3e4f74", 1, [224, 126], [224, 160]);
    text("剩余翻牌", 242, 132, 13, "#b4c3e4", 600);
    text(`${flipLimit - game.flipCount} 次`, 242, 152, 20, "#f6f7fb", 750);
    rounded(19, 181, 352, 388, 18, "#0b1225", "#293856");
    CARDS.forEach(drawCard);
    if (game.phase === "playing") {
      if (game.previewing) {
        text("记住图案的位置", WIDTH / 2, 606, 25, "#e2eea0", 800, "center");
        text("牌面即将盖回，随后开始翻牌", WIDTH / 2, 640, 15, "#bdcae6", 600, "center");
        return;
      }
      let label = "点一张牌";
      let detail = "相同的两张牌会从牌阵中移除";
      let color = "#f6f7fb";
      if (game.opened.length === 2) {
        label = game.feedback;
        detail = "请记住位置，牌马上盖回去";
        color = "#ffd68a";
      } else if (game.opened.length === 1) {
        label = "再选一张";
        detail = "找出与亮牌图案相同的一张";
      } else if (game.feedback) {
        label = game.feedback;
        detail = "点一张牌，继续找下一对";
        color = "#e2eea0";
      }
      text(label, WIDTH / 2, 606, 25, color, 800, "center");
      text(detail, WIDTH / 2, 640, 15, "#bdcae6", 600, "center");
      return;
    }
    const won = game.phase === "won";
    text(
      won ? `全部配对 · 共翻 ${game.flipCount} 次` : game.phase === "lost" ? "翻牌用完了，再试一次" : flipLimit + " 次翻牌内找齐 6 对",
      WIDTH / 2,
      595,
      21,
      won ? "#e2eea0" : "#f6f7fb",
      750,
      "center"
    );
    rounded(ACTION.x, ACTION.y + 4, ACTION.w, ACTION.h, 13, "#535e32");
    rounded(ACTION.x, ACTION.y, ACTION.w, ACTION.h, 13, "#e2eea0", "#edf9b7");
    text(game.phase !== "ready" ? "再来一局" : "开始翻牌", WIDTH / 2, ACTION.y + ACTION.h / 2, 22, "#182119", 800, "center");
  }
  function point(touch) {
    if (!touch) return null;
    const x = touch.clientX ?? touch.screenX ?? touch.pageX ?? touch.x;
    const y = touch.clientY ?? touch.screenY ?? touch.pageY ?? touch.y;
    if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
    return { x: (x - view.offsetX) / view.scale, y: (y - view.offsetY) / view.scale };
  }
  function inside(p, box) {
    return p && p.x >= box.x && p.x < box.x + box.w && p.y >= box.y && p.y < box.y + box.h;
  }
  function targetAt(p) {
    if (game.phase !== "playing") return inside(p, ACTION) ? "action" : -1;
    if (game.previewing || game.opened.length === 2) return -1;
    return CARDS.findIndex((box) => inside(p, box));
  }
  function startTouch(event) {
    if (press) return;
    const touch = (event.changedTouches || event.touches || [])[0];
    const origin = point(touch);
    const target = targetAt(origin);
    if (target !== -1) press = { identifier: touch.identifier, origin, target };
  }
  function trackedTouch(list) {
    return Array.from(list || []).find((touch) => touch.identifier === press.identifier);
  }
  function moved(p) {
    return p && Math.hypot(p.x - press.origin.x, p.y - press.origin.y) > 20;
  }
  function moveTouch(event) {
    if (press && moved(point(trackedTouch(event.touches)))) press = null;
  }
  function endTouch(event) {
    if (!press) return;
    const touch = trackedTouch(event.changedTouches);
    if (!touch) return;
    const p = point(touch);
    const target = press.target;
    const tap = !moved(p) && targetAt(p) === target;
    press = null;
    if (!tap) return;
    if (target === "action") {
      const replay = game.phase !== "ready";
      tt.startStage();
      game = newRound(game.round + (replay ? 1 : 0), "playing");
      const before = game;
      game.previewing = true;
      setTimeout(() => {
        if (game !== before) return;
        game.previewing = false;
        draw();
      }, preview);
      draw();
      logState(replay ? "replay" : "start");
    } else {
      chooseCard(target);
    }
  }
  function snapshot() {
    return {
      phase: game.phase,
      round: game.round,
      layoutId: game.deckIndex + 1,
      matchedPairs: game.matched.size / 2,
      remainingCards: CARDS.length - game.matched.size,
      totalPairs: PAIR_COUNT,
      flipCount: game.flipCount,
      mismatches: game.mismatches,
      revealedIndices: game.opened.map((index) => index + 1),
      locked: game.previewing || game.opened.length === 2,
      view: { ...view, designWidth: WIDTH, designHeight: HEIGHT },
      actionRect: game.phase === "playing" ? null : { ...ACTION },
      cardRects: CARDS.map((box) => ({ ...box }))
    };
  }
  function logState(event, card) {
    const { phase, round, layoutId, matchedPairs, remainingCards, flipCount, mismatches, revealedIndices, locked } = snapshot();
    console.info("[memory-state] " + JSON.stringify({
      run: traceRun,
      seq: ++traceSequence,
      event,
      card,
      phase,
      round,
      layoutId,
      matchedPairs,
      remainingCards,
      flipCount,
      mismatches,
      revealedIndices,
      locked,
      view: event === "ready" ? view : void 0
    }));
  }
  const scope = typeof GameGlobal === "undefined" ? globalThis : GameGlobal;
  scope.__memorySnapshot = snapshot;
  resize();
  api.onTouchStart(startTouch);
  api.onTouchMove(moveTouch);
  api.onTouchEnd(endTouch);
  api.onTouchCancel(() => {
    press = null;
  });
  if (api.onHide) api.onHide(() => {
    press = null;
  });
  if (api.onShow) api.onShow(resize);
  if (api.onWindowResize) api.onWindowResize(resize);
  logState("ready");
})();
