// Independent of design-logistics. Compare every rule transition to the physical
// model, then clear the selected stage through the same handlers as the player.
import assert from 'node:assert/strict';
import { probe, registerWorkshop, verify } from './game-probe.mjs';
import * as workshop from '../public/games/stages/workshop.js';

registerWorkshop(workshop);

// Dispatch through the real touch coordinate transforms and hit boxes. The
// probe supplies a deterministic frame clock and a no-op canvas in Node.
function tap(game, view, x, y) {
  const touch = { identifier: 1, clientX: view.x + x * view.scale, clientY: view.y + y * view.scale };
  game.touches.start({ touches: [touch], changedTouches: [touch] });
  game.touches.end({ touches: [], changedTouches: [touch] });
  game.frame(20);
}

function claim(index, key, id, kind) {
  const seen = index.get(key);
  assert(!seen || seen === id, kind + ' shared with #' + seen + ' (' + key + ')');
  index.set(key, id);
}
function primitive(values) {
  const gcd = (x, y) => (y === 0 ? x : gcd(y, x % y));
  const factor = values.reduce(gcd);
  return values
    .map((w) => w / factor)
    .sort((a, b) => a - b)
    .join();
}

// A state label is just the breadth-first discovery index. Capacities, amounts,
// the target, and the winning pot never contribute to the graph fingerprint.
function teaGraph(capacity, target, limit, pour) {
  const queue = [{ volumes: [capacity[0], 0, 0], moves: 0 }];
  const ids = new Map([[queue[0].volumes.join(), 0]]);
  const edges = [];
  for (const { volumes, moves } of queue) {
    const row = [];
    for (let from = 0; from < 3; from++)
      for (let to = 0; to < 3; to++) {
        if (from === to) continue;
        const amount = Math.min(volumes[from], capacity[to] - volumes[to]);
        const step = pour({ recipe: { capacity, target, limit }, volumes, moves, phase: 'pouring' }, from, to);
        if (!amount) {
          assert.equal(step, null);
          row.push('-');
          continue;
        }
        const next = volumes.slice();
        next[from] -= amount;
        next[to] += amount;
        const phase = next.includes(target) ? 'won' : moves + 1 === limit ? 'lost' : 'pouring';
        assert.equal(step.amount, amount);
        assert.deepEqual(step.round.volumes, next);
        assert.equal(step.round.phase, phase);
        assert.equal(step.round.moves, moves + 1);
        if (phase !== 'pouring') {
          row.push(phase);
          continue;
        }
        if (!ids.has(next.join())) {
          ids.set(next.join(), queue.length);
          queue.push({ volumes: next, moves: moves + 1 });
        }
        row.push(ids.get(next.join()));
      }
    edges.push(row);
  }
  return JSON.stringify(edges);
}

// Allow revisiting a volume state at a different depth. Working backwards from
// the last move includes every legal winning detour and stops on the first win.
function winningPours({ capacity, target, limit }, pour) {
  const initial = [capacity[0], 0, 0];
  const layers = [new Map([[initial.join(), initial]])];
  for (let depth = 0; depth < limit; depth++) {
    const following = new Map();
    for (const [key, volumes] of layers[depth]) {
      const actions = [];
      for (let a = 0; a < 3; a++)
        for (let b = 0; b < 3; b++) {
          const step = pour({ recipe: { capacity, target, limit }, volumes, moves: depth, phase: 'pouring' }, a, b);
          if (a === b || volumes[a] === 0 || volumes[b] === capacity[b]) {
            assert.equal(step, null);
            continue;
          }
          const v = volumes.slice();
          const sum = v[a] + v[b];
          v[b] = Math.min(capacity[b], sum);
          v[a] = sum - v[b];
          const clear = v.includes(target);
          assert.deepEqual(step.round.volumes, v);
          assert.equal(step.round.phase, clear ? 'won' : depth + 1 === limit ? 'lost' : 'pouring');
          if (!clear) following.set(v.join(), v);
          actions.push([String(a) + b, clear ? null : v.join()]);
        }
      layers[depth].set(key, actions);
    }
    layers.push(following);
  }
  layers.pop(); // Non-winning states at the limit have no valid continuation.
  let tails = new Map();
  for (const layer of layers.reverse()) {
    const paths = new Map();
    for (const [key, actions] of layer) {
      const routes = [];
      for (const [move, next] of actions) {
        if (next === null) routes.push(move);
        else for (const suffix of tails.get(next) ?? []) routes.push(move + suffix);
      }
      paths.set(key, routes);
    }
    tails = paths;
  }
  return tails.get(initial.join()).sort((a, b) => a.length - b.length);
}

const capacities = new Map(),
  pourRoutes = new Map();
const lengths = [];
let previousSlack = Infinity;
let pourCount = 0;
const teaView = '{round,button,solution,pour,screen,view,vesselCenters,tray}';
const openTea = probe(16, teaView);
verify(16, teaView, (g, game, id) => {
  const round = g.round;
  assert.equal(round.recipeIndex, id - 1);
  const { capacity, target, limit } = round.recipe;
  const [a, b, c] = capacity;
  assert([...capacity, target].every(Number.isInteger));
  assert(a > b && b > c && c >= 2 && a <= 25);
  assert(Number.isInteger(limit) && limit >= 2 && limit <= 16);
  assert(target > 0 && target < a && !capacity.includes(target));
  claim(capacities, primitive(capacity), id, 'scaled pot sizes');
  const graph = teaGraph(capacity, target, limit, g.pour);
  const mirror = teaGraph([a, c, b], target, limit, g.pour);
  const paths = winningPours(round.recipe, g.pour);
  assert(paths.length, 'no winning pours');
  const min = paths[0].length / 2,
    slack = limit - min;
  assert(min >= (lengths.at(-1) ?? 2) && slack <= previousSlack, 'reversed difficulty');
  if (id === 1) assert(slack >= 2);
  lengths.push(min);
  previousSlack = slack;
  for (const path of paths) {
    const swapped = path.replace(/[12]/g, (d) => String(3 - Number(d)));
    claim(pourRoutes, [path, swapped].sort()[0], id, 'winning pours');
  }
  pourCount += paths.length;
  const hint = g.solution(round);
  assert.equal(hint.length, min);
  assert(paths.includes(hint.flat().join('')), 'invalid hint');
  for (const [i, path] of paths.entries()) {
    const board = i === 0 ? game : openTea(id);
    const { view, button, vesselCenters, tray } = board.inspect();
    tap(board, view, button.x + button.w / 2, button.y + button.h / 2);
    for (const move of path.match(/../g)) {
      for (const index of move) tap(board, view, vesselCenters[Number(index)], tray.y + tray.h / 2);
      board.frame(660);
    }
    assert.equal(board.inspect().screen, 'won');
    assert.deepEqual(board.results, [[true, id]]);
  }
  return [graph, mirror].sort()[0];
});
assert.equal(lengths[0], 2);
assert(lengths.at(-1) >= 14);
assert.equal(previousSlack, 0);
console.log(
  'Tea',
  pourCount,
  'winning routes,',
  pourRoutes.size,
  'after reflections, none shared, shortest',
  lengths[0],
  'to',
  lengths.at(-1)
);

// Enumerate all six choices per charm, including repeated and closed hooks.
// The signs are physical (left/right) until the specific mirror check below.
const arms = [-3, -2, -1, 1, 2, 3];
const reflected = (hooks) => hooks.map((x) => x * Math.sign(hooks[0])).join();
const masses = new Map(),
  physical = new Map(),
  directed = new Map(),
  sortedMirrors = new Map();
const possible = new Set();
let checked = 0,
  wins = 0,
  previousParts = 0,
  previousClosed = 0;
const chimeView = '{round,ARMS,won,evaluate,viewport,hotspots}';
const openChimes = probe(18, chimeView);
const orders = verify(18, chimeView, (g, game, id) => {
  const { weights, closed } = g.round.order;
  const charms = Object.keys(weights);
  const parts = Object.values(weights);
  const sorted = charms.slice().sort((a, b) => weights[a] - weights[b]);
  assert.equal(g.round.index, id - 1);
  assert.deepEqual(g.ARMS, arms);
  assert(parts.length >= previousParts && [3, 4].includes(parts.length));
  const checkBound = previousParts !== parts.length;
  previousParts = parts.length;
  assert.deepEqual(charms, ['moon', 'drop', 'shell', 'bell'].slice(0, parts.length));
  assert.equal(new Set(parts).size, parts.length);
  assert(parts.every((w) => Number.isInteger(w) && w > 0 && w <= 16));
  claim(masses, primitive(parts), id, 'scaled weights');
  assert(closed.every((h) => arms.includes(h)) && new Set(closed).size === closed.length && closed.length <= 2);
  assert(closed.length >= previousClosed, 'closed hooks regressed');
  previousClosed = closed.length;
  const solutions = [];
  const rankedPlans = new Set();
  function walk(hooks) {
    if (hooks.length < parts.length) {
      for (const h of arms) walk([...hooks, h]);
      return;
    }
    checked++;
    const placements = Object.fromEntries(charms.map((id, i) => [id, hooks[i]]));
    const distinct = new Set(hooks).size === hooks.length;
    const legal = distinct && !hooks.some((h) => closed.includes(h));
    const torque = hooks.reduce((t, x, i) => t + x * parts[i], 0);
    const actual = g.evaluate({ ...g.round, placements });
    assert.equal(actual, !legal ? 'illegal' : torque === 0 ? 'balanced' : 'uneven');
    // For increasing positive weights, torque is the dot product of the
    // positive successive weight increments and the suffix sums of the hooks.
    // Both signs must occur among those sums. This bounds the number of
    // possible rank placements independently of the numerical weight cap.
    if (checkBound && distinct && hooks[0] > 0) {
      const sums = hooks.map((_, i) => hooks.slice(i).reduce((a, b) => a + b, 0));
      if (Math.min(...sums) < 0 && Math.max(...sums) > 0) possible.add(hooks.join());
    }
    if (actual !== 'balanced') return;
    solutions.push(placements);
    claim(physical, reflected(hooks), id, 'tray-order solution (including reflection)');
    const byWeight = sorted.map((k) => placements[k]);
    claim(directed, byWeight.join(), id, 'directed rank solution');
    const key = reflected(byWeight);
    rankedPlans.add(key);
    if (!sortedMirrors.has(key)) sortedMirrors.set(key, new Set());
    sortedMirrors.get(key).add(id);
  }
  walk([]);
  assert(solutions.length > 0 && solutions.length <= 2);
  wins += solutions.length;
  for (const [i, solution] of solutions.entries()) {
    const board = i === 0 ? game : openChimes(id);
    board.frame(20);
    function press(action, value = null) {
      const { viewport, hotspots } = board.inspect();
      const hit = hotspots.find((h) => h.action === action && h.value === value);
      assert(hit, 'missing ' + action + ' ' + value);
      tap(board, viewport, hit.x + hit.w / 2, hit.y + hit.h / 2);
    }
    for (const [charm, hook] of Object.entries(solution)) {
      press('charm', charm);
      press('hook', hook);
    }
    press('submit');
    assert(board.inspect().won);
    assert.deepEqual(board.results, [[true, id]]);
  }
  // Reject identical complete sets even after sorting, ignoring direction and
  // omitting blocked hooks, charm names and all mass values.
  return [...rankedPlans].sort();
});
const shared = [...sortedMirrors.values()].filter((stages) => stages.size > 1);
const affected = new Set(shared.flatMap((stages) => [...stages]));
assert.deepEqual(new Set(sortedMirrors.keys()), possible);
assert.deepEqual(
  [3, 4].map((n) => [...possible].filter((key) => key.split(',').length === n).length),
  [22, 85]
);
// At most 107 distinct singleton sets fit. At least 13 additional sets need
// two placements each. Directed uniqueness permits at most two uses per
// mirror class, so at least 26 classes must occur twice. Achieve this bound.
assert(shared.every((stages) => stages.size === 2));
assert.equal(shared.length, 2 * (orders.length - possible.size));
if (process.argv.includes('--show-shared-chimes')) {
  for (const [placement, stages] of sortedMirrors) {
    if (stages.size > 1)
      console.log('Mirrored increasing-weight placement', placement, 'levels', [...stages].join(','));
  }
}
console.log(
  'Chimes',
  checked,
  'placements,',
  wins,
  'balanced,',
  physical.size,
  'tray-order solutions after reflection, none shared'
);
console.log(
  'Chimes',
  directed.size,
  'directed rank solutions,',
  possible.size,
  'after reflection,',
  shared.length,
  'shared by two orders across',
  affected.size,
  'levels, no duplicate complete sets'
);
