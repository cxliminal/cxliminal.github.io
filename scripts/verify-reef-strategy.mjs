import assert from 'node:assert/strict';
import { rules, probe } from './game-probe.mjs';
import { defend } from './solve-games.mjs';

const reef = rules(28, '({...require_levels(), ...require_rules()})');
const boot = probe(28, '({ model, act, phaseChanged, draw, rules, probe })');
const tutorials = 15;
const firstBank = [0, 1, 2, 3, 4, 5, 6];
const lastBank = firstBank.toReversed();

function playWave(s) {
  assert.ok(reef.launch(s));
  assert.equal(s.phase, 'flow');
  while (s.phase === 'flow') {
    assert.ok(s.tick < 5000, 'Stalled tide ' + s.level.id);
    reef.step(s);
  }
}

// Reproduce both old shortcuts using just legal purchases. Try each tool
// and both banks, including upgrading one single permanent station.
function uniform(id, type, ranking, single) {
  const s = reef.start(id);
  const slots = ranking.filter((slot) => slot < s.towers.length && !s.level.closed.includes(slot));
  while (s.phase === 'prep') {
    for (const slot of slots) {
      reef.order(s, slot, type);
      reef.order(s, slot, 'up');
      reef.order(s, slot, 'up');
      if (single) break;
    }
    playWave(s);
  }
  return s.phase === 'won';
}

function checkPurchases(id) {
  const s = reef.start(id);
  const slot = s.towers.findIndex((_, i) => !s.level.closed.includes(i));
  const budget = s.cash;
  for (const unavailable of s.level.closed) assert.equal(reef.order(s, unavailable, 0), false);
  for (const [type, tool] of reef.TOOLS.entries()) {
    assert.ok(reef.order(s, slot, type));
    assert.equal(s.cash, budget - tool.cost);
    while (reef.order(s, slot, 'up')) assert.ok(s.cash >= 0 && s.towers[slot].rank <= 3);
    if (budget >= tool.cost + 8) assert.equal(s.towers[slot].rank, 3);
    assert.ok(reef.order(s, slot, 'remove'));
    assert.equal(s.towers[slot], null);
    assert.equal(reef.order(s, slot, 'remove'), false);
    assert.equal(s.cash, budget);
  }
  assert.ok(reef.order(s, slot, 0));
  reef.launch(s);
  assert.equal(reef.order(s, slot, 'remove'), false);
  for (let i = 0; i < 20; i++) reef.step(s);
  const packed = reef.pack(s);
  const restored = reef.restore(structuredClone(packed));
  assert.deepEqual(reef.pack(restored), packed);
  while (s.phase === 'flow') {
    reef.step(s);
    reef.step(restored);
  }
  assert.deepEqual(reef.pack(restored), reef.pack(s));
  // A pre-change active save resumes at preparation with its earned currency.
  const legacy = { ...packed, wave: 1 };
  delete legacy.layout;
  const reset = reef.restore(legacy);
  assert.equal(reset.phase, 'prep');
  assert.equal(reset.wave, 1);
  assert.equal(reset.cash, budget + s.level.grants[0]);
  assert.ok(reset.towers.every((tower) => !tower));
}

function verifyRun(id) {
  const game = boot(id);
  const { model, act, phaseChanged, draw, rules: active, probe: info } = game.inspect();
  act('continue');
  const s = model.run;
  assert.equal(s.level.id, id);
  const plan = defend(active, id);
  assert.ok(plan, 'No playable plan on ' + id);
  for (const orders of plan) {
    for (const [slot, type] of orders) {
      assert.ok(info().targets.some((t) => t.key === 'pad:' + slot));
      act('pad:' + slot);
      const action = type === 'up' ? type : 'build:' + type;
      assert.ok(info().targets.some((t) => t.key === action));
      const before = s.cash;
      act(action);
      assert.ok(s.cash >= 0 && s.cash < before);
      assert.ok(info().targets.some((t) => t.key === 'remove'));
    }
    act('launch');
    while (s.phase === 'flow') active.step(s);
    phaseChanged();
    draw();
  }
  assert.equal(s.phase, 'won');
  assert.equal(s.caught + s.missed, s.level.waves.flat().length);
  assert.deepEqual(game.results, [[true, id]]);
}

const tideSchedules = new Set();
let singleNet = 0, allNets = 0, triple = 0;
for (let id = 1; id <= 150; id++) {
  const level = reef.makeLevel(id);
  // Ignore names, chart ids and which bank was marked 'north'.
  const schedule = JSON.stringify(level.waves.map((wave) =>
    wave.map(({ at, type, speed, hp }) => [at, type, speed, hp])));
  assert.ok(!tideSchedules.has(schedule), 'Repeated tide schedule on ' + id);
  tideSchedules.add(schedule);
  if (id > tutorials) {
    // Any winning layout needs multiple specialists in one wave, regardless
    // of site order, refunds or level-three upgrades. Crates are shared.
    const required = level.waves.map((wave) => reef.TOOLS.filter((tool) =>
      wave.filter((item) => tool.hits[item.type] &&
        reef.TOOLS.every((other) => other === tool || !other.hits[item.type])).length > level.allowance
    ).length);
    assert.ok(Math.max(...required) >= 2, 'No mixed tide on ' + id);
    if (Math.max(...required) === 3) triple++;
  }
  for (const type of [0, 1, 2]) for (const order of [lastBank, firstBank]) for (const single of [false, true]) {
    const won = uniform(id, type, order, single);
    if (id > tutorials) assert.ok(!won, 'Uniform fleet wins on ' + id);
    if (id <= 120 && type === 0 && order === lastBank && won) {
      if (single) singleNet++;
      else allNets++;
    }
  }
  checkPurchases(id);
  verifyRun(id);
}
assert.ok(triple > 0);
console.log('Reef verified 150 clears, 135 mixed charts, ' + triple + ' with all three tools, 1800 uniform strategies.');
console.log('Main campaign, last open slot first. Single net ' + singleNet + '/120, all nets ' + allNets + '/120. Tutorial wins only.');
