import assert from 'node:assert/strict';
import { probe } from './game-probe.mjs';
import { createCampaign } from '../public/games/campaign.js';

// The silhouette alone must be new. Ignore all answers, clue numbers, givens,
// candidate buttons and the orientation of the printed page.
function silhouette(cells) {
  const shapes = [];
  for (const swap of [true, false])
    for (const dx of [1, -1])
      for (const dy of [1, -1]) {
        const a = Object.values(cells).map(({ x, y }) => [dx * (swap ? y : x), dy * (swap ? x : y)]);
        const l = Math.min(...a.map(([x]) => x)),
          t = Math.min(...a.map(([, y]) => y));
        shapes.push(
          a
            .map(([x, y]) => x - l + ',' + (y - t))
            .sort()
            .join('|')
        );
      }
  return shapes.sort()[0];
}
const boot = probe(23, 'game');
const id = '23-crossword',
  key = 'zixiang-crossword-atlas-v1';
const original = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
const records = new Map();
const storage = { getItem: (k) => records.get(k) ?? null, setItem: (k, v) => records.set(k, v) };
const signatures = new Set();
const cost = [];
try {
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
  for (let level = 1; level <= 150; level++) {
    const puzzles = [];
    for (const version of [1, 2]) {
      const native = new Map();
      const api = boot(level, { stageOrder: version, storage: native });
      const game = api.inspect();
      game.action('continue');
      const p = game.state.puzzle;
      puzzles.push(p);
      assert.equal(p.id, level);
      assert(p.width <= 8 && p.height <= 8);
      assert(p.givens.every((k) => p.cells[k]));
      for (const w of p.words) {
        assert(w.clue?.length);
        assert(w.keys.some((k) => !p.givens.includes(k)));
        for (const [i, k] of w.keys.entries()) {
          assert.equal(p.cells[k].answer, w.answer[i]);
          assert(w.bank.includes(w.answer[i]));
        }
      }
      const visited = new Set([p.words[0]]);
      for (const w of visited) for (const k of w.keys) for (const i of p.cells[k].words) visited.add(p.words[i]);
      assert.equal(visited.size, p.words.length);
      if (version === 2) {
        const shape = silhouette(p.cells);
        assert(!signatures.has(shape), 'repeated crossword at ' + level);
        signatures.add(shape);
        const blanks = Object.keys(p.cells).length - p.givens.length;
        if (level <= 120 && (level - 1) % 25 !== 0) assert(blanks >= cost.at(-1));
        cost.push(blanks);
      }
      const first = game.state.cursor;
      game.action('letter', p.cells[first].answer);
      assert.equal(game.state.values[first], p.cells[first].answer);
      const draft = JSON.parse(native.get(key));
      assert.equal(draft.stageOrder, version);
      if (version === 1) delete draft.stageOrder;
      native.set(key, JSON.stringify(draft));
      records.clear();
      records.set('portfolio.game.' + id + '.' + key, JSON.stringify(native.get(key)));
      const campaign = createCampaign(id, { requested: level });
      assert.equal(campaign.snapshot.stageOrder, version);
      const again = boot(level, { stageOrder: campaign.snapshot.stageOrder, storage: native });
      const resumed = again.inspect();
      resumed.action('continue');
      assert.deepEqual(resumed.state.puzzle, p);
      assert.equal(resumed.state.values[first], p.cells[first].answer);
      for (const [k, c] of Object.entries(p.cells))
        if (!resumed.state.values[k]) {
          resumed.action('cell', k);
          resumed.action('letter', c.answer);
        }
      resumed.action('check');
      assert.deepEqual(again.results, [[true, level]]);
    }
    if (level > 120) assert.deepEqual(puzzles[1], puzzles[0]);
  }
  assert.equal(signatures.size, 150);
  const drops = cost.slice(0, 120).filter((v, i) => v < cost[i - 1]).length;
  console.log(
    '23-crossword: 150 unique silhouettes ignoring reflections and clues, ' +
      drops +
      ' chapter resets, 300 draft restores'
  );
} finally {
  if (original) Object.defineProperty(globalThis, 'localStorage', original);
  else delete globalThis.localStorage;
}
