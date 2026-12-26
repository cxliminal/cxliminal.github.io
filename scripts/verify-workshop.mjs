import assert from 'node:assert/strict';
import { verify, registerWorkshop } from './game-probe.mjs';
import { trainPlan, cookPlan } from './design-logistics.mjs';
import * as workshop from '../public/games/stages/workshop.js';
registerWorkshop(workshop);
export const workshopRuns = {};

workshopRuns[11] = verify(11, '{launch,levelIndex,LEVELS,state,order,step,newRound,advance,MODES}', (g, game, id) => {
  assert.equal(g.levelIndex, id - 1);
  g.launch(g.levelIndex, 'start');
  const { last, gates, length, starts, eastHold, limit } = g.LEVELS[g.levelIndex];
  const path = trainPlan(g, g.LEVELS[g.levelIndex]);
  for (const [a, b] of path) {
    g.order(0, a);
    g.order(1, b);
    g.step();
  }
  assert.equal(game.inspect().state.phase, 'won');
  return { last, gates, length, starts, eastHold, limit };
});

// Remove the last visible ink, then peel back every layer under it. No reference solution is stored.
function impressions(plates, target, steps, used = []) {
  if (!steps) return target.every((x) => x === null || x < 0) ? [] : null;
  for (const [i, plate] of plates.entries()) {
    if (used.includes(i)) continue;
    const inks = new Set(plate.cells.map((j) => target[j]).filter((x) => x !== null));
    if (inks.size !== 1 || inks.has(-1)) continue;
    const next = target.slice();
    for (const j of plate.cells) next[j] = null;
    const path = impressions(plates, next, steps - 1, [...used, i]);
    if (path) return [...path, [i, [...inks][0]]];
  }
}
workshopRuns[12] = verify(12, '{number,orders,reset,selection,record,stage}', (g, game, id) => {
  assert.equal(g.number, id - 1);
  g.reset(g.number, 'start');
  const { plates, target, limit } = g.orders[g.number];
  const path = impressions(plates, target, limit);
  assert(path);
  for (const [p, ink] of path) {
    g.selection(p, ink);
    g.record();
  }
  assert.equal(game.inspect().stage, 'passed');
  return { stencils: plates.map((p) => p.cells), target, limit };
});

workshopRuns[13] = verify(13, '{startRound,round,weigh,nextWeighing,beginGuess,confirmGuess}', (g, game) => {
  g.startRound();
  const round = game.inspect().round;
  let possible = round.shells;
  while (possible.length > 1) {
    if (round.history.length) g.nextWeighing();
    const n = Math.round(possible.length / 3);
    if (!round.history.length) {
      const { left, right, outside } = round.calibration;
      const free = possible.filter((id) => ![left, right, outside].includes(id));
      const group = (id) => [id, ...free.splice(0, n - Number(!!id))].filter(Boolean);
      possible = [...group(left), ...group(right), ...free, outside].filter(Boolean);
    }
    round.focus('left');
    for (const id of possible.slice(0, n)) assert.equal(round.place(id), 'placed');
    round.focus('right');
    for (const id of possible.slice(n, n * 2)) assert.equal(round.place(id), 'placed');
    assert(round.canWeigh);
    g.weigh();
    const { heavier } = round.result;
    if (heavier === 'balanced') possible = possible.slice(n * 2);
    else possible = (heavier === 'left') === round.light ? possible.slice(n, n * 2) : possible.slice(0, n);
    assert(possible.length >= 1 && possible.length <= 3);
  }
  g.beginGuess();
  assert(round.choose(possible[0]));
  g.confirmGuess();
  assert.equal(round.phase, 'won');
  return {
    shells: round.shells,
    special: possible[0],
    light: round.light,
    firstLoad: round.firstLoad,
    calibration: round.calibration,
  };
});

workshopRuns[14] = verify(14, '{activate,planReach,itinerary,voyage}', (g, game) => {
  g.activate('start');
  const boat = game.inspect().voyage;
  for (const reach of g.itinerary.reaches) {
    const input = [-1, 0, 1].find((a) => {
      const plan = g.planReach(reach, boat.x, a);
      return plan.gate && !plan.impact;
    });
    assert.notEqual(input, undefined);
    g.activate(input);
    game.frame(1300);
  }
  assert.equal(boat.flags, g.itinerary.reaches.length);
  assert.equal(boat.phase, 'finished');
  return {
    gates: g.itinerary.reaches.map(({ flow, gate, shoals }) => [flow, gate, shoals]),
    minimum: g.itinerary.minimum,
  };
});

// Hierholzer's algorithm on the shuffled undirected star map.
workshopRuns[15] = verify(15, '{trail,chapter,activate,pick}', (g, game, id) => {
  assert.equal(g.chapter, id - 1);
  g.activate('start');
  const { stars, edges, start } = g.trail.chart;
  const graph = stars.map(() => new Set());
  for (const [a, b] of edges) {
    graph[a].add(b);
    graph[b].add(a);
  }
  const stack = [start],
    path = [];
  while (stack.length) {
    const a = stack.at(-1),
      b = [...graph[a]][0];
    if (b === undefined) path.push(stack.pop());
    else {
      stack.push(b);
      graph[a].delete(b);
      graph[b].delete(a);
    }
  }
  assert.equal(path.length, edges.length + 1);
  for (const star of path.reverse()) g.pick(star, 'tap');
  assert.equal(game.inspect().trail.phase, 'win');
  return { stars, edges, start };
});

workshopRuns[16] = verify(16, '{round,activate,button,solution,pick,redraw,screen}', (g, game, id) => {
  g.activate(g.button);
  assert.equal(game.inspect().round.recipeIndex, id - 1);
  const path = g.solution(g.round);
  for (const [a, b] of path) {
    g.pick(a);
    g.pick(b);
    g.redraw();
    game.frame(660);
  }
  assert.equal(game.inspect().screen, 'won');
  const { capacity, target, limit } = g.round.recipe;
  return { capacity, target, limit };
});

workshopRuns[17] = verify(17, '{applyTap,state,MAP_X,MAP_Y,MAP_W,START_BUTTON,CHANCES}', (g, game) => {
  g.applyTap(g.START_BUTTON);
  const { places, targets, flip } = game.inspect().state.route;
  for (const id of targets) {
    const [x, y] = places[id];
    g.applyTap({ x: g.MAP_X + (flip ? g.MAP_W - x : x), y: g.MAP_Y + y });
  }
  assert.equal(game.inspect().state.phase, 'success');
  return { places, targets, flip, chances: g.CHANCES };
});

workshopRuns[18] = verify(18, '{round,applyTouch,ARMS,won}', (g, game) => {
  const { weights, closed } = g.round.order;
  function find(chars, arms, torque) {
    if (!chars.length) return torque === 0 ? [] : null;
    for (const arm of arms) {
      const tail = find(
        chars.slice(1),
        arms.filter((a) => a !== arm),
        torque + arm * weights[chars[0]]
      );
      if (tail) return [[chars[0], arm], ...tail];
    }
  }
  for (const [charm, hook] of find(
    Object.keys(weights),
    g.ARMS.filter((a) => !closed.includes(a)),
    0
  )) {
    g.applyTouch({ action: 'charm', value: charm });
    g.applyTouch({ action: 'hook', value: hook });
  }
  g.applyTouch({ action: 'submit' });
  assert(game.inspect().won);
  return { weights: Object.values(weights).sort((a, b) => a - b), closed };
});

workshopRuns[19] = verify(19, '{openShift,act,start,play,state}', (g, game, id) => {
  g.start(id - 1, 'intro');
  const state = game.inspect().state;
  for (const move of cookPlan(g, id - 1)) g.play(move);
  assert.equal(state.lost, 0);
  assert(state.served >= state.shift.goal);
  const { tickets, limit, goal } = state.shift;
  return { tickets, limit, goal };
});

workshopRuns[20] = verify(20, 'market', (m, game, id) => {
  assert.equal(m.view().routeIndex, id - 1);
  m.start();
  const { order, lots, budget } = m.view().route;
  const bid = (lot) => lot.opening + 4 * Math.floor((lot.cap - lot.opening) / 4) + 2;
  for (const lot of lots) {
    const min = Math.min(...lots.filter((l) => l.good === lot.good).map(bid));
    if (!m.view().missing.includes(lot.good) || bid(lot) > min) assert(m.pass());
    else while (m.view().phase === 'bid') assert(m.bid());
    assert(m.next());
  }
  assert.equal(m.view().missing.length, 0);
  assert(m.view().money >= 0);
  return { order, lots: lots.map((l) => [l.good, l.opening, l.cap]), budget };
});
