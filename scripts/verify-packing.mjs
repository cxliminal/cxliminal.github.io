import assert from 'node:assert/strict';
import { LEVELS, CHAPTERS } from '../public/games/01-packing/levels.mjs';
import { freshRound } from '../public/games/01-packing/campaign-save.mjs';
import { placementError, boardSize } from '../public/games/01-packing/packing.mjs';
import { suggestMove } from '../public/games/01-packing/packing-assist.mjs';

assert.equal(LEVELS.length, 120);
assert.equal(CHAPTERS.length, 12);
const seen = new Set();
export const packingRuns = LEVELS.map((level, i) => {
  const layout = [boardSize(level), level.blocked, level.pieces.map((p) => [p.cells, !!p.door]).sort()];
  const key = JSON.stringify(layout);
  assert(!seen.has(key), 'duplicated load ' + (i + 1));
  seen.add(key);
  const { states } = freshRound(level);
  for (const p of level.pieces) {
    const move = suggestMove(level, states, p.id);
    assert.equal(move?.type, 'place', 'no placement on ' + (i + 1));
    assert.equal(placementError(level, states, p, move.placement), '');
    states[p.id] = move.placement;
  }
  return layout;
});
console.log('01-packing', seen.size, 'distinct vehicle loads packed');
