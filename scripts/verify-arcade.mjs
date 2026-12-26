import assert from 'node:assert/strict';
import { verify } from './game-probe.mjs';
import './verify-level-graphs.mjs';
import { minimumCircuit, waterCases } from './verify-flow-puzzles.mjs';

export const arcadeRuns = [];
arcadeRuns[2] = verify(2, '{startRound, step, startJump, canLand, floors, FLIGHT}', (g) => {
  g.startRound();
  for (const platform of g.floors) {
    g.step(270);
    let t = 270;
    while (!g.canLand() && t < platform.period + 500) {
      g.step(10);
      t += 10;
    }
    assert(g.canLand());
    g.startJump();
    g.step(g.FLIGHT);
  }
  return g.floors;
});

arcadeRuns[3] = verify(3, '{startRound, advance, pattern, view, laneX, last:()=>lastTick, ROUND_MS}', (g, game) => {
  g.startRound();
  const t = g.last();
  const pointer = (x) => ({
    touches: [
      {
        identifier: 1,
        clientX: g.view.offsetX + x * g.view.scale,
        clientY: g.view.offsetY + g.view.railY * g.view.scale,
      },
    ],
  });
  game.touches.start(pointer(195));
  let prev = 0;
  for (const ball of g.pattern) {
    assert(ball.at - prev >= 350 && ball.at <= g.ROUND_MS);
    prev = ball.at;
    game.time(t + ball.at - 200);
    game.touches.move(pointer(ball.hazard ? (g.laneX(ball) > 190 ? 62 : 328) : g.laneX(ball)));
    g.advance(t + ball.at);
  }
  g.advance(t + g.ROUND_MS);
  return g.pattern;
});

arcadeRuns[4] = verify(4, '{BEATS, END, getState, advance}', (g, game) => {
  const { x, y, width, height } = g.getState().touchZone;
  const tap = (time) => {
    game.time(time);
    game.touches.start({ changedTouches: [{ clientX: x + width / 2, clientY: y + height / 2 }] });
  };
  tap(500);
  for (const beat of g.BEATS) tap(500 + beat);
  g.advance(g.END);
  return g.BEATS;
});

arcadeRuns[5] = verify(5, '{beds,winds,gravity,arches,aimAt,view,seed,readProbe}', (g, game) => {
  const input = (dx, dy) => ({
    changedTouches: [
      {
        identifier: 1,
        clientX: g.view.x + (g.seed.x + dx) * g.view.scale,
        clientY: g.view.y + (g.seed.y + dy) * g.view.scale,
      },
    ],
  });
  for (const bed of g.beds) {
    game.touches.start(input(0, 0));
    let best;
    for (let dy = 38; dy <= 112; dy += 2) {
      for (let dx = -64; dx <= -1; dx++) {
        const shot = g.aimAt({ x: g.seed.x + dx, y: g.seed.y + dy });
        if (shot.hit && (!best || Math.abs(shot.x - bed) < Math.abs(best.x - bed))) best = shot;
      }
    }
    assert(best, 'no legal pull hits the active flower bed');
    game.touches.move(input(best.pull.x, best.pull.y));
    game.touches.end(input(best.pull.x, best.pull.y));
    for (let i = 0; i < 40 && g.readProbe().phase === 'flight'; i++) game.frame(50);
    assert(g.readProbe().lastLanding.hit);
  }
  return [g.beds, g.winds, g.gravity, g.arches];
});

arcadeRuns[6] = verify(6, '{deck,drift,game,snapshot}', (g, api) => {
  const { view, actionRect, cardRects } = g.snapshot();
  const tap = (box) => {
    const touch = {
      identifier: 1,
      clientX: view.offsetX + (box.x + box.w / 2) * view.scale,
      clientY: view.offsetY + (box.y + box.h / 2) * view.scale,
    };
    api.touches.start({ touches: [touch] });
    api.touches.end({ changedTouches: [touch] });
  };
  tap(actionRect);
  const board = api.inspect().game;
  assert(board.previewing);
  api.timeout();
  assert(!board.previewing);
  const positions = [];
  for (let i = 0; i < 6; i++) {
    const pair = g.deck.flatMap((symbol, index) => (symbol === i ? [index] : []));
    assert.equal(pair.length, 2);
    board.deck.flatMap((symbol, index) => (symbol === i ? [index] : [])).forEach((j) => tap(cardRects[j]));
    positions.push(pair);
  }
  return positions.sort((a, b) => a[0] - b[0]);
});

arcadeRuns[7] = verify(7, '{counterclockwise,state,turnTile}', (g) => {
  const initial = g.state.tiles.slice();
  assert(g.state.litSigns.length < 3);
  const { turns, cost } = minimumCircuit(initial, g.counterclockwise);
  turns.forEach((count, i) => {
    for (let j = 0; j < count; j++) g.turnTile(i);
  });
  assert.equal(g.state.moves, cost);
  return initial;
});

arcadeRuns[8] = verify(8, '{links,startRound,rotateTile,angles:()=>angles.slice()}', (g) => {
  g.startRound();
  const initial = g.angles();
  for (let i = 0; i < 9; i++) {
    const turns = (4 - g.angles()[i]) % 4;
    for (let j = 0; j < turns; j++) g.rotateTile(i);
  }
  return [initial, g.links];
});

arcadeRuns[9] = verify(
  9,
  '{state, supply: SUPPLY, initial, target, limit, ratios, reserve, routeWater, reaches, activate, advanceFlow, FINISH_TIME}',
  (g) => {
    const gates = Object.keys(g.state.modes);
    const cases = waterCases(g);
    for (const { modes, output } of cases) {
      const flow = g.routeWater(Object.fromEntries(gates.map((k, i) => [k, modes[i]])));
      g.reaches.forEach(({ to }, i) => {
        if (to in output) assert.equal(flow[i], output[to]);
      });
    }
    const best = cases.filter((r) => r.win).sort((a, b) => a.cost - b.cost)[0];
    assert(best && best.cost > 0 && best.cost <= g.limit);
    best.taps.forEach((count, i) => {
      for (let j = 0; j < count; j++) g.activate(gates[i]);
    });
    g.activate('main');
    g.advanceFlow(g.FINISH_TIME);
    assert.equal(g.state.turns, best.cost);
    return [g.initial, g.target, g.ratios, g.reserve];
  }
);

// Each result is a tree of disjoint input crystals ending in a specific cell.
// Combining the two subtrees in either order leaves both roots ready for the final move.
function solveMerge(board, goal, limit) {
  const plans = Array.from({ length: goal + 1 }, () => board.map(() => new Map()));
  board.forEach((v, i) => {
    if (v) plans[v][i].set(1 << i, []);
  });
  for (let rank = 1; rank < goal; rank++) {
    for (const [i, sources] of plans[rank].entries()) {
      for (const j of [i - 4, i + 4, i % 4 !== 0 ? i - 1 : -1, i % 4 !== 3 ? i + 1 : -1]) {
        if (!board[j]) continue;
        for (const [left, a] of sources) {
          for (const [right, b] of plans[rank][j]) {
            if ((left & right) || a.length + b.length >= limit) continue;
            const next = plans[rank + 1][j];
            if (next.has(left | right)) continue;
            const path = [...a, ...b, [i, j]];
            if (rank + 1 === goal) return path;
            next.set(left | right, path);
          }
        }
      }
    }
  }
  return null;
}
arcadeRuns[10] = verify(10, '{puzzle,goal,moveLimit,beginRound,tapCell}', (g) => {
  const moves = solveMerge(g.puzzle, g.goal, g.moveLimit);
  assert.equal(moves?.length, g.moveLimit, 'crystal mass bound must be achievable');
  g.beginRound();
  for (const [a, b] of moves) {
    g.tapCell(a);
    g.tapCell(b);
  }
  return g.puzzle;
});
