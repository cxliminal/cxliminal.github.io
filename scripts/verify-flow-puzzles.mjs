import assert from 'node:assert/strict';
import { circuit, water } from '../public/games/stages/puzzles.js';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const ports = (mask) => mask.toString(2).replaceAll('0', '').length;

// Attach four outside vertices (one power supply, three signs). Connecting them requires
// at least two excess ports above degree two in the conducting component. These boards
// have exactly two in total. Hence every junction is used and every conducting tile uses
// all its ports. Non-terminal two-port tiles may be completely bypassed. Enumerate all
// such subgraphs, matching north/west to the previous cells, then check connectivity.
export function minimumCircuit(tiles, reverse, locked = -1) {
  const active = tiles.filter(Boolean);
  assert(active.every((m) => ports(m) >= 2));
  assert.equal(active.reduce((sum, m) => sum + ports(m) - 2, 0), 2);
  const choices = tiles.map((v, i) => {
    if (!v) return [[0, 0]];
    const sign = i === 0 || i === 2 || i === 4;
    const source = i === 22;
    const options = !sign && !source && ports(v) === 2 ? [[0, 0]] : [];
    for (let t = 0; t < (locked === i ? 1 : 4); t++) {
      const m = v;
      v = reverse.includes(i) ? (m >> 1) | ((m & 1) << 3) : ((m << 1) & 15) | (m >> 3);
      if (options.some(([other]) => other === m)) continue;
      if (i < 5 && !!(m & 1) !== sign) continue;
      if (i >= 20 && !!(m & 4) !== source) continue;
      if ((i % 5 === 0 && (m & 8)) || (i % 5 === 4 && (m & 2))) continue;
      options.push([m, t]);
    }
    return options;
  });
  const board = [], turns = [];
  let best = { cost: Infinity };
  function search(i, cost) {
    if (cost >= best.cost) return;
    if (i === 25) {
      const live = new Set([22]);
      for (const p of live) {
        for (const [bit, step] of [[1, -5], [2, 1], [4, 5], [8, -1]]) {
          if ((board[p] & bit) && board[p + step]) live.add(p + step);
        }
      }
      if ([0, 2, 4].every((p) => live.has(p))) best = { cost, turns: turns.slice() };
      return;
    }
    for (const [m, taps] of choices[i]) {
      if (i >= 5 && !!(m & 1) !== !!(board[i - 5] & 4)) continue;
      if (i % 5 && !!(m & 8) !== !!(board[i - 1] & 2)) continue;
      board[i] = m;
      turns[i] = taps;
      search(i + 1, cost + taps);
    }
  }
  search(0, 0);
  return best;
}

function footprint(tiles) {
  const variants = [];
  let cells = tiles.flatMap((v, i) => (v ? [[i % 5, Math.floor(i / 5)]] : []));
  for (let i = 0; i < 8; i++) {
    if (i === 4) cells = cells.map(([x, y]) => [4 - x, y]);
    cells = cells.map(([x, y]) => [4 - y, x]);
    variants.push(cells.map(([x, y]) => y * 5 + x).sort().join(','));
  }
  return variants.sort()[0];
}

// Count actions relative to the initial state. Compute the right branch using floor,
// independently of the runtime's left-branch rounding. Check every reachable orientation,
// even the ones beyond this stage's allowance.
export function waterCases({ supply, initial, ratios, reserve, target }) {
  const names = ['left', 'right', 'split'];
  return range(81).map((code) => {
    const taps = range(4).map((i) => Math.floor(code / 3 ** i) % 3);
    const modes = initial.map((mode, i) => names[(names.indexOf(mode) + taps[i]) % 3]);
    const right = (amount, i) => {
      const [a, b] = ratios[i];
      if (modes[i] === 'split') return Math.floor((amount * b) / (a + b));
      return modes[i] === 'right' ? amount : 0;
    };
    const east = right(supply, 0);
    const west = supply - east;
    const inner = right(west, 1);
    const sand = right(east, 2);
    const merged = inner + east - sand;
    const lotus = right(merged, 3);
    const output = { reed: west - inner, jade: merged - lotus, lotus, sand };
    const win = Object.keys(output).every((k) => output[k] + reserve[k] === target[k]);
    return { taps, modes, output, win, cost: taps.reduce((a, b) => a + b) };
  });
}

const shapes = new Set(), starts = new Set(), complete = new Set(), allowed = new Set();
let previousCircuit = 0, previousWater = 0;
function unique(set, value, label, k) {
  assert(!set.has(value), label + ' duplicate at ' + k);
  set.add(value);
}
for (let k = 1; k <= 120; k++) {
  const { solved, scramble, counterclockwise, moveLimit } = circuit(k);
  const start = solved.map((mask, i) => {
    const t = counterclockwise.includes(i) ? scramble[i] : (4 - scramble[i]) % 4;
    return ((mask << t) | (mask >> (4 - t))) & 15;
  });
  unique(shapes, footprint(start), 'circuit shape', k);
  const plan = minimumCircuit(start, counterclockwise);
  assert(plan.cost > 0 && plan.cost <= moveLimit && plan.cost >= previousCircuit, 'circuit cost at ' + k);
  assert.equal(plan.cost, scramble.reduce((a, b) => a + b));
  assert.equal(counterclockwise.length, [41, 71, 101].filter((start) => start <= k).length);
  for (const i of counterclockwise) {
    assert(plan.turns[i] % 2 && ![5, 10].includes(start[i]), 'cosmetic reverse gear at ' + k);
    assert.equal(minimumCircuit(start, counterclockwise, i).cost, Infinity, 'skippable reverse gear at ' + k);
  }
  previousCircuit = plan.cost;
  const stage = water(k);
  const wins = waterCases(stage).filter((r) => r.win);
  const min = Math.min(...wins.map((r) => r.cost));
  assert(min > 0 && min <= stage.limit && min >= previousWater, 'water cost at ' + k);
  const keys = (plans) => plans.map((r) => r.taps.join('')).sort().join(',');
  unique(starts, JSON.stringify([stage.initial, stage.ratios]), 'water setup', k);
  unique(complete, keys(wins), 'water decisions', k);
  unique(allowed, keys(wins.filter((r) => r.cost <= stage.limit)), 'water legal decisions', k);
  previousWater = min;
}
console.log('07-circuit 120 distinct footprints, optimal rotations nondecreasing, reverse gears necessary');
console.log('09-water 120 distinct setups and solution sets, optimal turns nondecreasing');
