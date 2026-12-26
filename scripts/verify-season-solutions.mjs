// Compare actual reference plays on all 120 main and 30 bonus stages per game.
// These are replay tests. A shared subsequence alone need not solve two stages.
import assert from 'node:assert/strict';
import { probe, rules } from './game-probe.mjs';

const farm = rules(25, 'require_rules()'),
  crops = rules(25, 'require_levels()');
const tune = rules(26, 'require_score()'),
  music = Array.from({ length: 150 }, (_, i) => tune.makeLevel(i + 1));
const wheel = rules(29, 'require_wheel()'),
  pots = rules(29, 'require_levels()').levels;

function permutations(items) {
  if (!items.length) return [[]];
  return items.flatMap((x) => permutations(items.filter((v) => v !== x)).map((tail) => [x, ...tail]));
}
const swaps = Array.from({ length: 5 }, (_, i) => permutations(Array.from({ length: i }, (_, j) => j)));
function farmPlan(level) {
  const plan = [];
  for (const [i, day] of level.plan.entries()) {
    if (i) plan.push(['day']);
    plan.push(...day);
  }
  assert(harvest(level, plan, swaps[level.beds.length][0], false), 'reference beds fail in #' + level.id);
  return plan;
}
function harvest(level, plan, beds, allowPrefix) {
  const state = farm.newRun(level);
  for (const [op, index, crop] of plan) {
    if (state.status !== 'play') return allowPrefix && state.status === 'won';
    const move = op === 'day' ? ['day'] : [op, beds[index], crop];
    if (!farm.apply(level, state, move).ok) return false;
  }
  return state.status === 'won';
}
function farmCross(level, plan, allowPrefix = false) {
  return swaps[level.beds.length].some((map) => harvest(level, plan, map, allowPrefix));
}

// Every knob affects its own position and at most one later note. Solve the
// triangular system from left to right, including relative and coupled levels.
function tunePlan(level) {
  const notes = level.initial.slice(),
    ops = [];
  for (const [i, knob] of level.knobs.entries())
    if (knob) {
      const steps = -tune.residual(level, notes)[i];
      for (let k = 0; k < Math.abs(steps); k++) {
        assert(tune.nudge(level, notes, i, Math.sign(steps)));
        ops.push([i, Math.sign(steps)]);
      }
    }
  assert(tune.residual(level, notes).every((d) => d === 0));
  return ops;
}
function tuneCross(level, ops) {
  return [false, true].some((reverse) => {
    const notes = level.initial.slice();
    for (const [i, delta] of ops)
      if (!tune.nudge(level, notes, reverse ? notes.length - 1 - i : i, delta)) return false;
    return tune.residual(level, notes).every((d) => d === 0);
  });
}

function potPlan(level, snap = false) {
  let curve = level.initial.slice();
  const ops = [];
  while (!wheel.measure(level, curve).pass) {
    assert(ops.length < 60);
    const i = wheel.nextBand(level, curve);
    const distance = (level.target[i] - curve[i]) / level.gains[i];
    const dx = snap ? Math.round(distance) : distance;
    ops.push([i, dx]);
    curve = wheel.deform(level, curve, i, dx);
  }
  return ops;
}
function potCross(level, ops) {
  return [false, true].some((reverse) => {
    let curve = level.initial.slice();
    for (const [band, dx] of ops) {
      const i = reverse ? curve.length - 1 - band : band;
      if (i < 0 || i >= curve.length || !wheel.canShape(level, curve, i)) return false;
      curve = wheel.deform(level, curve, i, dx);
    }
    return wheel.measure(level, curve).pass;
  });
}

function transfers(rows, get, test, filter = () => true) {
  assert.equal(rows.length, 150);
  const shared = [];
  for (const [i, level] of rows.entries()) {
    const plan = get(level);
    assert.equal(level.id, i + 1);
    assert(test(level, plan), 'reference cannot clear #' + level.id);
    for (const other of rows) {
      if (level === other || !filter(level, other)) continue;
      if (test(other, plan)) shared.push([level.id, other.id]);
    }
  }
  return shared;
}
const sameBeds = transfers(crops, farmPlan, farmCross, (a, b) => a.beds.length === b.beds.length);
// A larger layout might use only two beds before a smaller order is met.
// Index them by first appearance so even beds 3/4 can stand for 1/2.
function rankedFarmPlan(level) {
  const used = new Map();
  return farmPlan(level).map(([op, i, c]) => {
    if (op === 'day') return [op];
    if (!used.has(i)) used.set(i, used.size);
    return [op, used.get(i), c];
  });
}
const allFarms = transfers(crops, rankedFarmPlan, (l, p) => farmCross(l, p, true));
assert(sameBeds.length <= 20 && allFarms.length <= 61);
for (const [a, b] of allFarms) {
  assert(!allFarms.some(([x, y]) => a === y && b === x), 'interchangeable harvests ' + a + ' and ' + b);
  assert(![33, 49].includes(a) && ![33, 49].includes(b), 'revised season reused a plan');
}
assert.deepEqual(transfers(music, tunePlan, tuneCross), [], 'direct or reversed tuning plays overlap');
assert.deepEqual(transfers(pots, potPlan, potCross), [], 'direct or inverted shaping plays overlap');
assert.deepEqual(
  transfers(pots, (l) => potPlan(l, true), potCross),
  [],
  'integer drag plays overlap'
);
console.log(
  '450 reference plays verified. Farm one-way transfers',
  sameBeds.length,
  'or',
  allFarms.length,
  'including earlier wins and different bed counts. No mutual farm plays or tuning or pottery transfers.'
);

// Reopen synthetic drafts written by the older games. Verify both the
// resumed play and its score survive, using only isolated in-memory storage.
const openFarm = probe(25, '{ui,act,priorHarvests}');
function work(g, actions) {
  for (const [op, i, c] of actions) {
    if (op === 'day') g.act('end');
    else {
      if (op !== 'pick') g.act('tool' + (op === 'till' ? -1 : c));
      g.act('bed' + i);
    }
  }
}
for (const [id, order] of [
  [33, [7, 7, 0, 0]],
  [49, [9, 5, 5, 0]],
]) {
  const prior = openFarm(id).inspect().priorHarvests[id];
  assert.deepEqual(prior.order, order);
  const old = { ...crops[id - 1], ...prior };
  const plan = farmPlan(old);
  const run = farm.newRun(old);
  for (const move of plan.slice(0, 6)) assert(farm.apply(old, run, move).ok);
  const data = {
    version: 1,
    started: true,
    recent: id,
    wins: [1, 150],
    runs: { [id]: { history: run.history, tool: 1 } },
  };
  const storage = new Map([['four-season-vegetable-beds-v1', JSON.stringify(data)]]);
  for (let count = 0; count < 2; count++) {
    const game = openFarm(id, { storage });
    const g = game.inspect();
    g.act('continue');
    assert.deepEqual(g.ui.run.history, run.history);
    assert.deepEqual(g.ui.level.order, order);
    if (!count) continue;
    work(g, plan.slice(6));
    assert.deepEqual(game.results, [[true, id]]);
    assert.deepEqual(g.ui.save.wins, [1, 150, id]);
    g.act('restart');
    work(g, farmPlan(crops[id - 1]).slice(0, 4));
  }
  const current = openFarm(id, { storage });
  const g = current.inspect();
  g.act('continue');
  assert.deepEqual(g.ui.level.order, crops[id - 1].order);
  assert.equal(g.ui.run.history.length, 4);
  work(g, farmPlan(crops[id - 1]).slice(4));
  assert.deepEqual(current.results, [[true, id]]);
  const invalid = { ...data, runs: { [id]: { history: [[1, 'sow', -5, 0]] } } };
  const broken = openFarm(id, {
    storage: new Map([['four-season-vegetable-beds-v1', JSON.stringify(invalid)]]),
  }).inspect();
  broken.act('continue');
  assert.deepEqual(broken.ui.level.order, crops[id - 1].order);
  assert.equal(broken.ui.run.history.length, 0);
}

const openTuner = probe(26, '{state,action}');
for (const id of [7, 53]) {
  const l = music[id - 1];
  const notes = l.target.map((n) => n + l.shift);
  notes[1] += id === 7 ? -1 : 1;
  if (id === 53) notes[3] += 2;
  const data = { id, best: { 1: 1 }, draft: { id, notes, moves: 1, selected: 1 } };
  const storage = new Map([['valley-tuner-26-progress-v1', JSON.stringify(data)]]);
  const game = openTuner(id, { storage });
  const g = game.inspect();
  g.action('continue');
  assert.deepEqual(g.state.notes, notes);
  assert.equal(g.state.moves, 1);
  for (const [i, sign] of tunePlan({ ...l, initial: notes })) {
    g.action('note-' + i);
    g.action(sign > 0 ? 'up' : 'down');
  }
  g.action('check');
  assert.deepEqual(game.results, [[true, id]]);
  assert.equal(g.state.save.best[1], 1);
  assert.equal(g.state.save.best[id], id === 7 ? 2 : 4);
}

const openPot = probe(29, '{s,stage,CX,bandY,fire}');
for (const [id, radii] of [
  [14, [70, 43, 69, 41]],
  [24, [46, 33, 51, 105, 72]],
]) {
  const l = pots[id - 1];
  const ware = { radii: wheel.deform(l, radii, 2, -3), strokes: 1 };
  const storage = new Map([
    ['zhijian-taolun-v1', JSON.stringify({ version: 1, id, best: { 1: 93 }, ware, result: false })],
  ]);
  const game = openPot(id, { storage });
  const { s, stage, CX, bandY, fire } = game.inspect();
  assert.deepEqual(s.ware, ware);
  for (const [band, dx] of potPlan({ ...l, initial: ware.radii })) {
    const base = s.ware.radii[band];
    const event = (d) => ({
      changedTouches: [
        {
          identifier: 1,
          clientX: stage.x + stage.scale * (CX + base + d),
          clientY: stage.y + stage.scale * bandY(l, band),
        },
      ],
    });
    game.touches.start(event(0));
    game.touches.move(event(dx));
    game.touches.end(event(dx));
  }
  fire();
  assert.deepEqual(game.results, [[true, id]]);
  assert.equal(s.best[1], 93);
  assert(s.best[id] > 0);
}
console.log(
  'Farm, tuner and pottery legacy progress resumed and cleared. Both revised harvests also reopened and cleared.'
);
