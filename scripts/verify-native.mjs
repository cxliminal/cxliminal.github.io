import './verify-chapter-order.mjs';
import assert from 'node:assert/strict';
import { verify } from './game-probe.mjs';
import { race, deliver, rescue, travel, route, defend } from './solve-games.mjs';

const all = Array.from({ length: 150 }, (_, i) => i + 1);
const test = (n, fields, play) => verify(n, fields, play, all);
export const nativeRuns = {};

nativeRuns[21] = test(21, '{m,doAction,runEdge,followSegment,startRace}', (g, game, id) => {
  g.doAction('continue');
  g.doAction('start');
  assert.equal(g.m.course.id, id);
  const path = race(g);
  assert(path);
  for (const edge of path) {
    assert(g.runEdge(g.m.run, g.m.course, edge));
    g.followSegment();
  }
  assert.equal(g.m.run.passed, g.m.course.gates);
  assert.equal(g.m.run.status, 'won');
  return g.m.course.sectors;
});

nativeRuns[22] = test(22, 'game', (g, game, id) => {
  assert.equal(g.resumeId(), id);
  g.open(g.resumeId());
  const path = deliver(g.map);
  assert(path);
  g.walk(path);
  assert.equal(g.state.steps, path.length);
  assert.equal(g.screen, 'win');
  return { width: g.map.width, field: g.map.field };
});

nativeRuns[23] = test(23, 'game', (g, game, id) => {
  g.action('continue');
  const { puzzle: p, values } = g.state;
  assert.equal(p.id, id);
  for (const w of p.words) {
    for (const [i, k] of w.keys.entries()) {
      assert.equal(w.answer[i], p.cells[k].answer);
      assert(w.bank.includes(w.answer[i]));
    }
  }
  for (const [k, cell] of Object.entries(p.cells)) {
    if (values[k]) continue;
    g.action('cell', k);
    g.action('letter', cell.answer);
    assert.equal(values[k], cell.answer);
  }
  g.action('check');
  assert.equal(g.state.screen, 'result');
  return { entries: p.words.map((w) => [w.answer, w.keys]), givens: p.givens };
});

nativeRuns[24] = test(24, '{L,s,start,act}', (g, game, id) => {
  assert.equal(g.L.id, id);
  g.start(id);
  const plan = rescue(g.L);
  assert(plan);
  for (const a of plan) g.act(a);
  assert.equal(game.inspect().s.status, 'won');
  const { w, h, map, ap, starts, people, dock, limit } = g.L;
  return { w, h, map, ap, starts, people, dock, limit };
});

nativeRuns[25] = test(25, '{ui,act}', (g, game, id) => {
  g.act('continue');
  const { level: l, run } = g.ui;
  assert.equal(l.id, id);
  outer: for (const [i, day] of l.plan.entries()) {
    if (i) g.act('end');
    for (const [op, bed, crop] of day) {
      if (op !== 'pick') g.act('tool' + (op === 'till' ? -1 : crop));
      g.act('bed' + bed);
      const result = run.history.at(-1);
      assert.equal(result[0], i + 1);
      assert.equal(result[1], op);
      if (run.status === 'won') break outer;
    }
  }
  assert.equal(run.status, 'won');
  const { seeds, soilMax, rotate, work, wind, beds, order, early } = l;
  return { seeds, soilMax, rotate, work, wind, beds, order, early };
});

nativeRuns[26] = test(26, '{state,action,residual}', (g, game, id) => {
  g.action('continue');
  const { level: l, notes } = g.state;
  assert.equal(l.id, id);
  const deviations = g.residual(l, notes);
  for (const [i, knob] of l.knobs.entries()) {
    if (knob === null) continue;
    g.action('note-' + i);
    const offset = g.residual(l, notes)[i];
    for (let n = 0; n < Math.abs(offset); n++) g.action(offset > 0 ? 'down' : 'up');
  }
  g.action('check');
  assert.equal(g.state.screen, 'result');
  const { target, initial, beats, relative, knobs } = l;
  return { target, initial, beats, relative, knobs, deviations };
});

nativeRuns[27] = test(27, 'game', (g, game, id) => {
  assert.equal(g.s.id, id);
  g.open(id, true);
  const path = travel(g.s.level);
  for (const step of path) g.act(step);
  assert.equal(g.s.route, path);
  assert.equal(g.s.screen, 'won');
  return g.s.level.raw;
});

nativeRuns[28] = test(28, '{model,act,rules,phaseChanged}', (g, game, id) => {
  g.act('continue');
  const s = g.model.run;
  assert.equal(s.level.id, id);
  const waves = defend(g.rules, id);
  assert(waves);
  for (const plan of waves) {
    for (const [slot, type] of plan) {
      g.act('pad:' + slot);
      const before = s.cash;
      g.act(type === 'up' ? type : 'build:' + type);
      assert(s.cash < before && s.cash >= 0);
    }
    g.act('launch');
    assert.equal(s.phase, 'flow');
    while (s.phase === 'flow') g.rules.step(s);
    g.phaseChanged();
  }
  assert.equal(s.phase, 'won');
  const { routes, pads, waves: incoming, budget, grants, allowance, closed } = s.level;
  return { routes, pads, incoming, budget, grants, allowance, closed };
});

nativeRuns[29] = test(29, '{s,stage,start,move,end,nextBand,CX,bandY,fire}', (g, game, id) => {
  const l = g.s.level;
  assert.equal(l.id, id);
  const { scale, x, y } = g.stage;
  for (let i = 0; i < 60; i++) {
    const r = g.s.ware.radii,
      band = g.nextBand(l, r);
    if (band === -1) break;
    const dx = (l.target[band] - r[band]) / l.gains[band];
    const input = (d) => ({
      changedTouches: [
        { identifier: i, clientX: x + scale * (g.CX + r[band] + d), clientY: y + scale * g.bandY(l, band) },
      ],
    });
    g.start(input(0));
    g.move(input(dx));
    g.end(input(dx));
  }
  g.fire();
  assert(g.s.best[id] > 0);
  const { target, initial, fixed, gains, spread, cap, tolerance, order } = l;
  return { target, initial, fixed, gains, spread, cap, tolerance, order };
});

nativeRuns[30] = test(30, 'session', (g, game, id) => {
  g.act('continue');
  const l = g.s.level;
  assert.equal(l.id, id);
  const plan = route(l);
  assert(plan && plan.length <= l.slots);
  for (const token of plan) {
    if (token[0] !== 'B') g.act('op:' + token);
    else {
      assert(l.loop);
      g.act('repeat');
      assert.equal(g.s.modal, 'repeat');
      g.act('size:' + token[1]);
      g.act('count:' + token[2]);
      g.act('insert');
    }
  }
  assert.deepEqual(g.s.program, plan);
  g.act('run');
  for (let n = 0; n < 400 && !g.s.modal; n++) g.update(400);
  assert.equal(g.s.modal, 'won');
  const { width, height, rails, start, dir, stops, slots, loop } = l;
  return { width, height, rails, start, dir, stops, slots, loop };
});
