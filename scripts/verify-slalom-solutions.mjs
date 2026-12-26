import assert from 'node:assert/strict';
import { probe, rules } from './game-probe.mjs';

const { getCourse, startRace, setEdge, tick, FRAMES } = rules(21, '({...require_courses(), ...require_race()})');
const boot = probe(21, '{ m, doAction, runEdge, followSegment, load }');
const used = new Map();
const duplicates = new Map();
let victories = 0;
let mainRoutes = 0;

// Compare decisions through the final gate. A different coast to the finish,
// a left/right reflection, a faster time or a different score cannot add a route.
function routeKey(inputs) {
  const firstTurn = inputs.find((edge) => edge !== 0) ?? 1;
  return inputs.map((edge) => edge * firstTurn + 1).join('');
}

for (let id = 1; id <= 150; id++) {
  const course = getCourse(id);
  const gates = course.sectors.filter((part) => part.gate);
  assert.equal(gates.length, course.gates);
  assert.ok(gates.length > 0);
  const lastGate = course.sectors.findLastIndex((part) => part.gate);
  let winner;

  // Explore every legal choice at a segment boundary. Only actual falls and
  // missed gates prune the tree. Step the same 24 physics frames as the player.
  function explore(run) {
    if (run.status === 'lost') return;
    if (run.status === 'won') {
      assert.equal(run.passed, course.gates);
      assert.equal(run.inputs.length, course.sectors.length);
      const key = routeKey(run.inputs.slice(0, lastGate + 1));
      const previous = used.get(key);
      if (previous && previous !== id) duplicates.set(previous + '/' + id, key);
      else used.set(key, id);
      winner ??= run;
      victories++;
      return;
    }
    assert.equal(run.status, 'ready');
    assert.ok(run.sector < course.sectors.length);
    for (const edge of [-1, 0, 1]) {
      const next = { ...run, inputs: run.inputs.slice(), trace: [], crossings: [] };
      assert.ok(setEdge(next, edge));
      for (let frame = 0; frame < FRAMES && next.status === 'moving'; frame++) tick(next, course);
      explore(next);
    }
  }
  explore(startRace());
  assert.ok(winner, 'Unsolvable course ' + id);

  // Replay a witness through the actual session, including the result callback.
  const game = boot(id);
  const g = game.inspect();
  g.doAction('continue');
  g.doAction('start');
  for (const edge of winner.inputs) {
    assert.ok(g.runEdge(g.m.run, g.m.course, edge));
    g.followSegment();
  }
  assert.deepEqual(game.results, [[true, id]]);
  const stored = g.m.saved.best[id];
  assert.deepEqual(stored.inputs, winner.inputs);
  const stale = { ...stored, inputs: winner.inputs.map(() => 0) };
  game.getStorageSync = () => JSON.stringify({ current: id, best: { [id]: stored } });
  assert.deepEqual(g.load().best[id], stored);
  game.getStorageSync = () => JSON.stringify({ current: id, best: { [id]: stale } });
  assert.equal(g.load().best[id], undefined, 'Old replay misses gates on course ' + id);
  if (id === 120) mainRoutes = used.size;
}

assert.deepEqual([...duplicates], [], 'A winning route also works on another course, possibly reflected');
console.log('Slalom verified 120 main + 30 bonus courses, ' + victories + ' wins, ' + mainRoutes +
  ' main / ' + used.size + ' total distinct routes through the last gate, no shared or mirrored route.');
