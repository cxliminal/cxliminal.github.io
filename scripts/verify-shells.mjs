import assert from 'node:assert/strict';
import { profile } from './design-shells.mjs';

const profiles = new Set();
function* choices(ids, size) {
  if (!size) return yield [];
  for (const [i, id] of ids.entries()) {
    for (const rest of choices(ids.slice(i + 1),size - 1)) yield [id, ...rest];
  }
}
// Build left/right combinations independently of the hint enumerator.
// Exercise the actual canWeigh check on every legal and illegal partition.
export function testOpening(round) {
  const {shells, clues, firstLoad} = round;
  const legal = [];
  const needed = new Set();
  for (const left of choices(shells, firstLoad)) {
    for (const right of choices(shells.filter(x=>!left.includes(x)), firstLoad)) {
      round.pans = { left, right };
      const group = Object.fromEntries(shells.map(id=>[id, left.includes(id) ? 'left' : right.includes(id) ? 'right' : 'outside']));
      const failed = clues.filter(([a,op,b])=>{
        if (op === ':') return group[a][0].toUpperCase() !== b;
        return op === '!' ? group[a] === group[b] : group[a] !== group[b];
      });
      assert.equal(round.canWeigh, failed.length === 0);
      if (failed.length === 1) needed.add(failed[0]);
      if (!failed.length) legal.push(group);
    }
  }
  round.pans = { left:[], right:[] };
  assert(legal.length, 'no feasible first weighing');
  assert.equal(needed.size, clues.length, 'redundant first-weighing condition');
  const arrangementKeys = plans => plans.map(plan=>shells.map(id=>plan[id][0]).join('')).sort();
  assert.deepEqual(arrangementKeys(round.openings), arrangementKeys(legal));
  const fingerprint = profile(legal);
  assert(!profiles.has(fingerprint),'equivalent decision structure at shell stage ' + (round.index+1));
  profiles.add(fingerprint);
  const plan = legal[0];
  return { order:['left','right','outside'].flatMap(side=>shells.filter(id=>plan[id]===side)), options:legal.length };
}
