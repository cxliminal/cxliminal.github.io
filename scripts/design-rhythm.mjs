import { writeFileSync } from 'node:fs';
import { stream } from '../public/games/stages/random.js';

// Design silent timing challenges offline. A player can miss or add a few taps,
// but cannot simply hold a constant cadence or replay another round's input.
function score({beats,window}, taps) {
  let i=0, credit=0;
  for (const at of taps) {
    if (at < beats[0]-window) continue;
    while (i<beats.length && beats[i]+window<at) i++;
    if (i===beats.length) break;
    if (Math.abs(beats[i]-at)<=window) {i++; credit++} else credit--;
  }
  return credit;
}
function constant(stage, every, offset) {
  const {beats,window,target} = stage;
  let taps = [];
  for (let t=beats[0]-window+offset;t<=beats.at(-1)+window;t+=every) taps.push(t);
  return score(stage, taps)>=target;
}
function silhouette(gaps) {
  const rotations=[];
  for (const x of [gaps,gaps.slice().reverse()]) {
    for (let j=0;j<x.length;j++) rotations.push([...x.slice(j),...x.slice(0,j)].join(''));
  }
  return rotations.sort()[0];
}
const used = new Set(), rows = [];
for (let level=1;level<=120;level++) {
  const { next, shuffle } = stream(4,level);
  const band = Math.floor((level-1)/30);
  const count = 12+band*4;
  const tick = 397-level;
  const window = 174 - Math.floor(level * .56);
  const target = count - Math.max(1, 3-band);
  for (let attempt=0;;attempt++) {
    if (attempt>4000) throw Error('no challenge for level '+level);
    const pauses = 1+next(2+Number(band>1));
    const quick = 3+band*3+next(2);
    const gaps = shuffle([...Array(quick).fill(1),...Array(pauses).fill(3),...Array(count-quick-pauses-1).fill(2)]);
    if (gaps.join('').includes('1'.repeat(3+band)) || gaps.join('').includes('33')) continue;
    const key = silhouette(gaps);
    if (used.has(key)) continue;
    const beats = [2250];
    for (const gap of gaps) beats.push(beats.at(-1)+gap*tick);
    const stage = {beats,window,target};
    if (rows.some(r=>score(stage,r.beats)>=target || score(r,beats)>=r.target)) continue;
    let flat = false;
    for (let period=180;period<=1050 && !flat;period+=5) {
      for (let d=0;d<=2*window;d+=10) if (constant(stage,period,d)) {flat=true;break}
    }
    if (flat) continue;
    rows.push({...stage,gaps,tick});
    used.add(key);
    break;
  }
}
const data = rows.map(r=>'  ['+r.tick+', "'+r.gaps.join('')+'"],').join('\n');
writeFileSync(new URL('../public/games/stages/timing.js',import.meta.url),
  '// Designed by scripts/design-rhythm.mjs. Intervals only, with no audio.\nexport const timing = [\n'+data+'\n];\n');
console.log(rows.length, 'distinct timing sequences');
