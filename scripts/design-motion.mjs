import { writeFileSync } from 'node:fs';
import { catchVariant, towerVariant, launchVariant, flightMs } from '../public/games/stages/motion.js';
import { climb, paddleChanges, comfortableShots, disjoint } from './motion-metrics.mjs';
function choose(fn, judge) {
  const picks = [];
  for (let k = 1; k <= 120; k++) {
    let found = false;
    for (let variant = 0; variant <= 12000; variant++) {
      const stage = fn(k, variant);
      if (judge(stage, k)) {
        picks.push(variant);
        found = true;
        break;
      }
    }
    if (!found) throw Error(fn.name + ' at ' + k);
  }
  console.log(fn.name, '120 accepted, largest variant', Math.max(...picks));
  return picks;
}

const timings = new Set(),
  climbs = [];
const towerPicks = choose(towerVariant, ({ floors }, k) => {
  const key = floors.map((f) => f.beat).join('');
  if (timings.has(key) || !key.includes('2') || !key.includes('0') || (k > 12 && !key.includes('1'))) return false;
  if (k === 1 && !key.startsWith('20')) return false;
  const route = floors.map((f) => f.centerAt - flightMs);
  // Apply opposite horizontal errors, regardless of direction. The prior landing
  // and the next platform can be away from centre at the same time.
  if (
    ![0, 1].every((bit) =>
      climb(
        floors,
        route.map((time, i) => time + floors[i].side * ((i + bit) % 2 === 0 ? -60 : 60))
      )
    )
  )
    return false;
  if (climbs.some((p) => p.route.length === route.length && (climb(floors, p.route) || climb(p.floors, route))))
    return false;
  for (let delay = 270; delay <= 6000; delay++) if (climb(floors, delay)) return false;
  timings.add(key);
  climbs.push({ floors, route });
  return true;
});
const lanterns = new Set();
const catchPicks = choose(catchVariant, ({ pattern, ...s }, k) => {
  const wanted = 2 + Math.floor((k - 1) / 15);
  if (k > 45 && !pattern.some((b) => b.bounce !== null)) return false;
  if (k > 15 && !pattern.some((b) => b.from !== b.lane)) return false;
  const gold = pattern.filter((b) => !b.hazard).map((b) => b.lane);
  const signature = [gold.join(''), gold.map((l) => 4 - l).join('')].sort()[0];
  if (lanterns.has(signature) || paddleChanges({ pattern, ...s }) !== wanted) return false;
  lanterns.add(signature);
  return true;
});
const roofs = [];
const launchPicks = choose(launchVariant, (g) => {
  if (!comfortableShots(g) || roofs.some((other) => !disjoint(g, other))) return false;
  roofs.push(g);
  return true;
});
const lines = Object.entries({ towerPicks, catchPicks, launchPicks }).map(
  ([name, list]) => 'export const ' + name + ' = ' + JSON.stringify(list) + ';'
);
if (process.argv.includes('--write-motion'))
  writeFileSync(
    new URL('../public/games/stages/motion-picks.js', import.meta.url),
    '// Selected by scripts/design-motion.mjs --write-motion\n' + lines.join('\n') + '\n'
  );
