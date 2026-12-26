// Enumerate successful player actions, independently of scene titles or seeded graphics.
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { printStage, riverStage, marketStage } from '../public/games/stages/workshop.js';

const range = n => Array.from({length:n},(_,i)=>i);
const mask = cells => cells.reduce((value,i)=>value | (1n<<BigInt(i)),0n);

function prints({plates,target,limit}) {
  const wanted = range(3).map(ink=>mask(range(256).filter(i=>target[i]===ink)));
  const layers = plates.map(p=>mask(p.cells));
  const answers = [];
  function search(current, steps) {
    if (steps.length === limit) {
      if (current.every((plane,i)=>plane===wanted[i])) answers.push(steps);
      return;
    }
    for (const [plate,area] of layers.entries()) {
      for (let ink=0;ink<3;ink++) {
        search(current.map((plane,i)=>ink===i ? plane|area : plane&~area), steps+(plate*3+ink).toString(16));
      }
    }
  }
  search([0n,0n,0n],'');
  assert(answers.length);
  // Discard plate and ink names. Count the size of each layer and its true
  // intersection with all the other layers, including triple intersections.
  const overlaps = range((1<<plates.length)-1).map(i=>{
    const touching = layers.filter((_,j)=>(i+1)&(1<<j));
    return touching.reduce((a,b)=>a&b).toString(2).replaceAll('0','').length;
  }).sort((a,b)=>a-b);
  return [answers, overlaps];
}

function river({reaches,minimum}) {
  const wins = [], clean = [];
  const clamp = x=>Math.max(7,Math.min(93,x));
  function steer(i,x,hits,flags,path) {
    if (hits >= 3 || flags + reaches.length - i < minimum) return;
    if (i === reaches.length) {
      wins.push(path);
      if (!hits && flags===i) clean.push(path);
      return;
    }
    const {flow,gate:[target,radius],shoals} = reaches[i];
    for (const turn of [-1,0,1]) {
      const delta = flow+24*turn;
      const end = clamp(x+delta);
      const hit = end!==x+delta || shoals.some(([p,r,t,u])=>{
        const a = clamp(x+delta*t), b = clamp(x+delta*u);
        return Math.min(a,b)<=p+r+3 && Math.max(a,b)>=p-r-3;
      });
      steer(i+1,end,hits+Number(hit),flags+Number(Math.abs(end-target)<=radius),path+'LSR'[turn+1]);
    }
  }
  steer(0,50,0,0,'');
  assert(clean.length);
  const canonical = words => {
    const reversed = words.map(word=>word.replace(/[LR]/g,key=>key==='L'?'R':'L'));
    return [words.sort().join(','),reversed.sort().join(',')].sort()[0];
  };
  return [canonical(wins), canonical(clean)];
}

function auction({order,lots,budget}) {
  const cost = lots.map(lot=>lot.opening+2+4*Math.floor((lot.cap-lot.opening)/4));
  const winners = [];
  for (const purchase of range(1<<lots.length)) {
    let total=0;
    const bought = new Set();
    lots.forEach((item,i)=>{
      if (purchase & (1<<i)) {bought.add(item.good);total+=cost[i]}
    });
    if (total<=budget && order.every(good=>bought.has(good))) winners.push(purchase);
  }
  assert(winners.length);
  return [winners,cost];
}

const redesign = process.argv.includes('--design-decisions');
const choices = {};
for (const [code,make,compare] of [[12,printStage,prints],[14,riverStage,river],[20,marketStage,auction]]) {
  const seen = [new Set(),new Set()];
  const levels = range(120).map(i=>i+1);
  // Reserve scarce exact-budget plans before picking the introductory ones.
  if (code===20) levels.reverse();
  choices[code]=[];
  for (const level of levels) {
    for (let iteration=0;;iteration++) {
      assert(iteration < (redesign ? 2000 : 1),'duplicate strategy for game '+code+' at level '+level);
      const stage = make(level,redesign?iteration:undefined);
      const keys = compare(stage).map(x=>JSON.stringify(x));
      if (keys.some((key,i)=>seen[i].has(key))) continue;
      keys.forEach((key,i)=>seen[i].add(key));
      choices[code][level-1] = iteration;
      break;
    }
  }
  assert(seen.every(records=>records.size===120));
  console.log(code, '120 distinct sets of winning actions and independent layouts');
}
if (redesign) {
  const rows = Object.entries(choices).map(([id,seeds])=>'  '+id+': '+JSON.stringify(seeds)+',');
  writeFileSync(new URL('../public/games/stages/decisions.js',import.meta.url),
    '// Alternate designs selected by scripts/verify-decisions.mjs --design-decisions\nexport const selections = {\n'+rows.join('\n')+'\n};\n');
}
