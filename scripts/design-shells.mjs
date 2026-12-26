// Offline design and verification of genuinely different first-weighing problems.
import { writeFileSync } from 'node:fs';
import { stream } from '../public/games/stages/random.js';
import { matches, splits, locations } from '../public/games/stages/shells.js';

// The signature ignores shell names, order, special shell, its direction, and
// even renaming the three baskets. Identical signatures are never both kept.
export function profile(legal) {
  const ids = Object.keys(legal[0]);
  const signature = ids.map((id) => {
    const uses = locations.map((loc) => legal.filter((p) => p[id] === loc).length);
    const shared = ids.filter((b) => b !== id).map((b) => legal.filter((p) => p[id] === p[b]).length);
    return uses.sort((a,b)=>a-b).join('/') + ':' + shared.sort((a,b)=>a-b).join('/');
  });
  return [ids.length, legal.length, ...signature.sort()].join('|');
}

const distinct = (values) => new Set(values).size;
function design(count, wanted, maxRules) {
  const all = [...splits(count)];
  const ids = Object.keys(all[0]);
  const { shuffle, next } = stream(132, count);
  const allClues = ids.flatMap((id, i) => [
    ...['L','R','O'].map((side)=>id+':'+side),
    ...ids.slice(i + 1).flatMap((b)=>[id+'!'+b,id+'='+b]),
  ]);
  const table = new Map(allClues.map(c=>[c,all.map(p=>matches(c,p))]));
  const pool = new Map();
  const startRules = count === 6 ? 0 : count - 5;
  for (let i = 0; i < 1450; i++) {
    const n = i === 0 ? startRules : startRules + next(maxRules - startRules + 1);
    const solution = next(all.length);
    const options = shuffle(allClues.filter(c=>table.get(c)[solution]));
    let valid = all.map((_,j)=>j);
    const clues = [];
    for (const c of options) {
      if (clues.length === n) break;
      const type = c[1];
      const same = clues.filter(value=>value[1]===type).length;
      if ((type === ':' && same >= 2) || (type === '=' && (same >= 2 || count === 6))) continue;
      const available = valid.filter(j=>table.get(c)[j]);
      if (available.length === valid.length) continue;
      // Avoid redundant hints even when the combined restrictions imply one.
      if (clues.some(remove => !all.some((_,j)=>table.get(c)[j] && !table.get(remove)[j] &&
        clues.every(r=>r===remove || table.get(r)[j])))) continue;
      valid = available;
      clues.push(c);
    }
    if (clues.length !== n || (n > 2 && distinct(clues.flatMap(c=>[c[0],...(c[1]===':' ? [] : [c[2]])])) < Math.min(n+1,count-1))) continue;
    const codes = valid.map(j=>all[j]);
    const key = profile(codes);
    if (pool.has(key)) continue;
    const depth = n * 18 + Math.log2(all.length / valid.length) * 5 + clues.filter(c=>c[1]==='!').length;
    pool.set(key,{depth,clues,valid});
  }
  const sorted = [...pool.values()].sort((a,b)=>a.depth-b.depth);
  if (sorted.length < wanted) throw Error(count + ': not enough profiles ' + sorted.length);
  const selected = [];
  for (let i=0; i<wanted; i++) {
    const lo = Math.floor(i * sorted.length / wanted);
    const hi = Math.floor((i+1) * sorted.length / wanted);
    // Pick across the whole progression, preferring non-overlapping opening moves.
    const range = sorted.slice(lo,hi);
    const overlap = x => x.valid.filter(j=>selected.at(-1)?.valid.includes(j)).length / x.valid.length;
    selected.push((i===0 ? range[0] : i===wanted-1 ? range.at(-1) :
      shuffle(range).sort((a,b)=>overlap(a)-overlap(b))[0]));
  }
  console.log(count, 'shells,', sorted.length, 'profiles, openings:', selected.map(x=>x.valid.length).join(','));
  return selected.map(x=>[count,...x.clues]);
}

if (process.argv.includes('--write-shells')) {
  const rows = [[6,12,4],[7,26,6],[8,34,7],[9,48,8]].flatMap(args=>design(...args));
  // Teach the first separation with adjacent pairs, before using distant ones.
  rows[1] = [6,'A!B','C!D'];
  writeFileSync(new URL('../public/games/stages/shell-clues.js',import.meta.url),
    '// Regenerate with node scripts/design-shells.mjs --write-shells\nexport const shellClues = [\n' +
    rows.map(row=>'  '+JSON.stringify(row)+',').join('\n') + '\n];\n');
}
