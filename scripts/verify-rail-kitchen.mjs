// Recompute both difficulty curves using native transitions, independent of
// design-logistics. The UI checks press the active controls in game coordinates.
import assert from 'node:assert/strict';
import { probe, registerWorkshop, verify } from './game-probe.mjs';
import * as workshop from '../public/games/stages/workshop.js';

registerWorkshop(workshop);

function tap(game, hit) {
  assert(hit, 'missing control');
  const { view, layout } = game.inspect();
  const { scale } = view ?? layout;
  const touch = {
    identifier: 1,
    clientX: (view?.x ?? layout.left) + (hit.x + hit.w / 2) * scale,
    clientY: (view?.y ?? layout.top) + (hit.y + hit.h / 2) * scale,
  };
  game.touches.start?.({ touches: [touch], changedTouches: [touch] });
  game.touches.end({ touches: [], changedTouches: [touch] });
}

function reserve(map, word, id) {
  assert(!map.has(word) || map.get(word) === id, 'same optimal actions as #' + map.get(word) + ' (' + word + ')');
  map.set(word, id);
}

// Keep the full history DAG up to the earliest terminal layer. Multiple
// histories can reach the same state without being the same solution.
function histories(node) {
  const plans = [];
  function visit(current, suffix) {
    if (!current.parents.length) plans.push(suffix);
    for (const [previous, action] of current.parents) visit(previous, action + suffix);
  }
  visit(node, '');
  return plans;
}

function trainSolutions(g, level) {
  const start = g.newRound(level);
  const pairs = g.MODES.flatMap((a) => g.MODES.map((b) => [a, b]));
  const fixed = pairs.some((orders) => {
    let s = { ...start, orders };
    while (s.phase === 'running') s = g.advance(level, s);
    return s.phase === 'won';
  });
  let layer = [{ state: start, parents: [] }];
  for (let beat = 1; beat <= level.limit; beat++) {
    const next = new Map();
    for (const node of layer) {
      const { state } = node,
        seen = new Set();
      for (const orders of pairs) {
        const after = g.advance(level, { ...state, orders });
        if (after.phase === 'failed') continue;
        const key = after.positions.join();
        // Different buttons can produce identical movement away from a
        // junction, at a closed station or after one train has arrived.
        if (seen.has(key)) continue;
        seen.add(key);
        const step = after.positions
          .map((pos, i) => {
            const from = state.positions[i];
            if (pos === from) return 'H';
            return from <= level.last && pos > level.last ? 'S' : 'M';
          })
          .join('');
        if (!next.has(key)) next.set(key, { state: after, parents: [] });
        next.get(key).parents.push([node, step]);
      }
    }
    layer = [...next.values()];
    const won = layer.find((node) => node.state.phase === 'won');
    if (won) return { beat, fixed, paths: histories(won) };
  }
  throw Error('no safe dispatch within the budget');
}

const trains = new Map(),
  timings = [];
let fixedCount = 0;
verify(11, '{LEVELS,levelIndex,MODES,advance,newRound,state,hits,view}', (g, game, id) => {
  assert.equal(g.levelIndex, id - 1);
  const level = g.LEVELS[id - 1];
  const {
    last,
    gates: [a, b],
    length,
    starts: [x, y],
    eastHold,
    limit,
  } = level;
  const { beat, paths, fixed } = trainSolutions(g, level);
  assert.equal(last, 6 + Math.floor((id - 1) / 30));
  assert(beat >= (timings.at(-1) ?? 5), 'shorter route than previous stage');
  assert.equal(limit - beat, 9 - last);
  timings.push(beat);
  if (id <= 10) assert(fixed && x <= 1 && y === last && !eastHold, 'intro must teach passing first');
  if (id > 20) assert(!fixed, 'one unchanged pair of orders can clear a later level');
  if (fixed) fixedCount++;
  for (const route of paths) {
    assert(route.includes('S'), 'no siding required');
    const swapped = route.replace(/(.)(.)/g, '$2$1');
    reserve(trains, [route, swapped].sort()[0], id);
  }
  // On arrival the game removes that train's buttons. Use only enabled hits.
  tap(game, g.hits[0]);
  for (const pair of paths[0].match(/../g)) {
    let offset = 0;
    for (const i of [0, 1]) {
      const { state, hits } = game.inspect();
      if (state.positions[i] === (i ? 0 : last)) continue;
      const mode = 'HMS'.indexOf(pair[i]);
      if (state.orders[i] !== g.MODES[mode]) tap(game, hits[offset + mode]);
      offset += 3;
    }
    tap(game, game.inspect().hits.at(-1));
  }
  assert.equal(game.inspect().state.phase, 'won');
  assert.equal(game.inspect().state.beat, beat);
  // Ignore the time allowance and signal timing in the physical layout key.
  return [
    [last, a, b, length, x, y],
    [last, last - b, last - a, length, last - y, last - x],
  ]
    .map((r) => r.join())
    .sort()[0];
});
assert(timings.at(-1) >= 14);
console.log(
  'Rail',
  trains.size,
  'distinct shortest movement sequences after reflection,',
  timings[0],
  'to',
  timings.at(-1),
  'beats,',
  fixedCount,
  'fixed-order introductions'
);

// Clone the native order objects once and keep pots pointing at those clones.
// A move can simultaneously load, serve or lose several orders as time advances.
function kitchenSolutions(g, index) {
  const start = g.openShift(index);
  const { tickets, goal, limit } = start.shift;
  let layer = [{ state: start, parents: [] }],
    firstGoal;
  for (let beat = 1; beat <= limit; beat++) {
    const following = new Map();
    for (const node of layer) {
      const { state } = node;
      const first = state.pots.indexOf(null);
      for (const action of [0, 1, 2, 'wait']) {
        if (action !== 'wait' && !state.pots[action] && action !== first) continue;
        const orders = state.orders.map((o) => ({ ...o }));
        const copy = { ...state, orders, pots: state.pots.map((p) => (p ? orders[p.id - 1] : null)) };
        const step = g.act(copy, action);
        if (!step.accepted) continue;
        if (copy.served >= goal) firstGoal ??= beat;
        // A permissible loss can help reach the target in the first fifty
        // stages. Keep those branches until their minimum has been measured.
        if (copy.lost > tickets.length - goal || (copy.lost && firstGoal !== undefined)) continue;
        const key = [copy.served, ...orders.map((o) => (o.status === 'cooking' ? o.readyAt : o.status))].join('/');
        if (!following.has(key)) following.set(key, { state: copy, parents: [] });
        if (!copy.lost) {
          const event = step.events[0];
          // Ignore pot labels even when two empty pots could be used.
          const token = event.type === 'served' ? String(event.order.id) : event.type === 'loaded' ? 'L' : 'W';
          following.get(key).parents.push([node, token]);
        }
      }
    }
    layer = [...following.values()];
    const perfect = layer.find((n) => n.state.served === tickets.length);
    if (perfect) return { firstGoal, full: beat, paths: histories(perfect) };
  }
  throw Error('shift cannot be completed without a loss');
}

const stove = '{openShift,act,hits,layout,state,phase}';
const openStove = probe(19, stove);
const shifts = new Map(),
  targets = [],
  completions = [];
let slack = Infinity;
verify(19, stove, (g, game, id) => {
  const { tickets, goal, limit } = g.openShift(id - 1).shift;
  const dishes = tickets.map((r) => r[0]);
  assert.equal(tickets.length, 5 + Math.floor((id - 1) / 30));
  assert.equal(goal, tickets.length - Number(id <= 50));
  if (id <= 20) assert(!dishes.includes('stew'));
  if (id > 20 && id <= 30) assert(dishes.includes('stew'));
  const { firstGoal, full, paths } = kitchenSolutions(g, id - 1);
  assert(firstGoal >= (targets.at(-1) ?? 8), 'earlier minimum goal than previous shift');
  assert(full >= (completions.at(-1) ?? 10), 'earlier lossless finish than previous shift');
  assert(limit - full <= slack, 'more spare time than previous shift');
  if (id % 10 === 1 && id > 1) assert(firstGoal > targets.at(-1), 'no new challenge in chapter');
  targets.push(firstGoal);
  completions.push(full);
  slack = limit - full;
  for (const [i, path] of paths.entries()) {
    reserve(shifts, path, id);
    const board = i === 0 ? game : openStove(id);
    const press = (key) =>
      tap(
        board,
        board.inspect().hits.find((h) => h.id === key)
      );
    press('start');
    for (const action of path) {
      if (action === 'W') press('wait');
      else {
        const pots = board.inspect().state.pots;
        const slot = action === 'L' ? pots.indexOf(null) : pots.findIndex((p) => p?.id === Number(action));
        assert(slot >= 0);
        press('pot-' + slot);
      }
    }
    const { state, phase } = board.inspect();
    assert.equal(phase, 'result');
    assert.equal(state.served, tickets.length);
    assert.equal(state.beat, full);
    assert.equal(state.lost, 0);
    assert.deepEqual(board.results, [[true, id]]);
  }
  return dishes;
});
assert.equal(slack, 0);
assert(targets.at(-1) >= 20);
console.log(
  'Kitchen',
  shifts.size,
  'distinct fastest lossless schedules, goal',
  targets[0],
  'to',
  targets.at(-1),
  'beats, full service',
  completions[0],
  'to',
  completions.at(-1),
  'beats'
);
