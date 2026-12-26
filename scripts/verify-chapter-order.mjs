import assert from 'node:assert/strict';
import { createCampaign } from '../public/games/campaign.js';
import { chapterLevels } from '../public/games/stages/progression.js';
import { catalog, probe, rules } from './game-probe.mjs';
import { deliver, route, travel } from './solve-games.mjs';

// Count walking as well as pushing. A solver that groups reachable player positions
// together finds a push plan but does not necessarily minimize movement.
function pushDistance({ player, boxes, field, delta, goals }) {
  const queue = [[player, boxes, 0]];
  const seen = new Set();
  for (const [p, crates, cost] of queue) {
    if (crates.every((box) => goals.includes(box))) return cost;
    const key = crates.reduce((v, box) => v * field.length + box, p);
    if (seen.has(key)) continue;
    seen.add(key);
    for (const d of delta) {
      const next = p + d;
      if (field[next] === '#') continue;
      if (!crates.includes(next)) {
        queue.push([next, crates, cost + 1]);
        continue;
      }
      const dest = next + d;
      if (field[dest] === '#' || crates.includes(dest)) continue;
      // A non-goal corner can never be emptied.
      const wall = (step) => field[dest + step] === '#';
      if (!goals.includes(dest) && (wall(1) || wall(-1)) && (wall(delta[0]) || wall(delta[2]))) continue;
      const moved = crates.map((v) => v === next ? dest : v).sort((a, b) => a - b);
      queue.push([next, moved, cost + 1]);
    }
  }
  assert.fail('unreachable courtyard');
}

const post = rules(30, 'require_rules()');
function postDistance(level) {
  // First ignore tape length for a lower bound. Confirm a program achieving this
  // distance really fits after compression, including the repeat instruction costs.
  const queue = [[level.start, level.dir, 0, 0]];
  const seen = new Set();
  for (const [pos, dir, stop, cost] of queue) {
    if (level.stops.length === stop) {
      const program = route(level);
      assert(program.length <= level.slots);
      assert.equal(post.expand(program).length, cost);
      return cost;
    }
    const key = [pos, dir, stop].join();
    if (seen.has(key)) continue;
    seen.add(key);
    if (level.stops[stop] === pos) queue.push([pos, dir, stop + 1, cost + 1]);
    const next = post.nextStop(level, pos, dir);
    if (next >= 0) queue.push([next, dir, stop, cost + 1]);
    queue.push([pos, (dir + 1) % 4, stop, cost + 1], [pos, (dir + 3) % 4, stop, cost + 1]);
  }
  assert.fail('unreachable destination');
}

const push = rules(22, 'require_rules()');
const garden = rules(27, 'require_garden()');
const courses = [
  [22, 25, 2, 'paper-courtyard-campaign-v1', (raw) => pushDistance(push.read(raw))],
  [27, 25, 1, 'moon-garden.stealth.27.v1', (raw) => travel(garden.prepare(raw)).length],
  [30, 15, 31, 'gear-post-office-v1', postDistance],
];

const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
const records = new Map();
const storage = { getItem: (k) => records.get(k) ?? null, setItem: (k, v) => records.set(k, v) };
try {
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
  for (const [n, span, example, key, measure] of courses) {
    const { id } = catalog[n - 1];
    const raw = rules(n, 'require_levels()');
    assert.equal(raw.length, 150);
    assert.equal(chapterLevels(id, raw, 1), raw);
    const ordered = chapterLevels(id, raw, 2);
    const metric = raw.slice(0, 120).map(measure);
    // Reconstruct the expected order from gameplay, independent of stored costs.
    const indices = metric.map((_, i) => i).sort((a, b) =>
      Math.floor(a / span) - Math.floor(b / span) || metric[a] - metric[b] || a - b
    );
    const expected = indices.map((i, j) => n === 30 ? { ...raw[i], id: j + 1 } : raw[i]);
    assert.deepEqual(ordered, expected.concat(raw.slice(120)));
    assert.notDeepEqual(ordered[example - 1], raw[example - 1]);
    const declines = (a) => a.filter((v, i) => i > 0 && v < a[i - 1]).length;
    const after = declines(indices.map((i) => metric[i]));
    assert(after < declines(metric) && after <= Math.floor(119 / span));

    const campaignKey = 'portfolio.campaign.' + id;
    const nativeKey = 'portfolio.game.' + id + '.' + key;
    records.clear();
    const campaign = createCampaign(id, { requested: 2 });
    assert.equal(campaign.snapshot.stageOrder, 2);
    campaign.start();
    campaign.finish(true);
    campaign.start(1);
    assert.deepEqual(campaign.snapshot.completed, [2]);
    campaign.finish(true);
    assert.equal(campaign.nextOpen(), 3);
    assert(campaign.rememberSelection(87));
    const resumed = createCampaign(id, { requested: null });
    assert.equal(resumed.stage, 87);
    assert.equal(resumed.snapshot.stageOrder, 2);
    assert.deepEqual(resumed.snapshot.completed, [1, 2]);
    records.set(campaignKey, JSON.stringify({ currentLevel: example, completed: [4, 5] }));
    assert.equal(createCampaign(id, { requested: null }).snapshot.stageOrder, 1);

    const boot = probe(n, n === 30 ? 'session' : 'game');
    for (const stageOrder of [1, 2]) {
      const layout = (stageOrder === 1 ? raw : ordered)[example - 1];
      const local = new Map();
      const open = () => {
        const g = boot(example, { stageOrder, storage: local }).inspect();
        if (n === 30) g.act('continue');
        else g.open(example, n === 27);
        return g;
      };
      const game = open();
      let plan;
      if (n === 22) {
        assert.equal(game.map.field, layout.join(''));
        plan = deliver(game.map);
        game.walk(plan[0]);
      } else if (n === 27) {
        assert.deepEqual(game.s.level.raw, layout);
        plan = travel(game.s.level);
        assert.equal(plan[0], 'W', 'the first lesson must still teach waiting');
        game.act(plan[0]);
      } else {
        assert.deepEqual(game.s.level, layout);
        plan = route(game.s.level);
        game.act('op:' + plan[0]);
      }
      const draft = JSON.parse(local.get(key));
      assert.equal(draft.stageOrder, stageOrder);
      if (stageOrder === 1) delete draft.stageOrder;
      local.set(key, JSON.stringify(draft));
      records.clear();
      records.set(nativeKey, JSON.stringify(local.get(key)));
      const restored = createCampaign(id, { requested: example });
      assert.equal(restored.snapshot.stageOrder, stageOrder);
      const replay = open();
      if (n === 22) {
        assert.equal(replay.state.steps, 1);
        replay.walk(plan.slice(1));
        assert.equal(replay.screen, 'win');
        assert.equal(open().best[example], plan.length);
      } else if (n === 27) {
        assert.equal(replay.s.route, plan[0]);
        for (const op of plan.slice(1)) replay.act(op);
        assert.equal(replay.s.screen, 'won');
        assert.equal(open().s.book.best[example], plan);
      } else {
        assert.deepEqual(replay.s.program, [plan[0]]);
        for (const op of plan.slice(1)) {
          if (op[0] !== 'B') replay.act('op:' + op);
          else {
            replay.act('repeat');
            replay.act('size:' + op[1]);
            replay.act('count:' + op[2]);
            replay.act('insert');
          }
        }
        replay.act('run');
        for (let tick = 0; tick < 200 && !replay.s.modal; tick++) replay.update(400);
        assert.equal(replay.s.modal, 'won');
        assert.deepEqual(open().s.save.solutions[example], plan);
      }
    }
    console.log(id, 'shortest-action drops', declines(metric), 'to', after, 'only at chapter changes, saves and bonus OK');
  }
} finally {
  if (original) Object.defineProperty(globalThis, 'localStorage', original);
  else delete globalThis.localStorage;
}
