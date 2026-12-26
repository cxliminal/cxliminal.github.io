import { stream, series } from './random.js';

const around = (n, i) =>
  [i - n, i + 1, i + n, i - 1].filter(
    (j) => j >= 0 && j < n * n && Math.abs(Math.floor(j / n) - Math.floor(i / n)) + Math.abs((j % n) - (i % n)) === 1
  );

// Grow a tree from the power socket. Only keep branches leading to the three terminals.
export function circuit(level) {
  const { next, pick, shuffle } = stream(7, level);
  const parent = new Map([[22, null]]);
  const edges = [];
  function expand(i) {
    for (const j of around(5, i)) if (!parent.has(j)) edges.push([i, j]);
  }
  expand(22);
  while (parent.size < 25) {
    const [i, j] = edges.splice(next(edges.length), 1)[0];
    if (parent.has(j)) continue;
    parent.set(j, i);
    expand(j);
  }
  const solved = Array(25).fill(0);
  solved[22] = 4;
  const port = (delta) => ({ '-5': 1, 1: 2, 5: 4, '-1': 8 })[delta];
  for (const terminal of [0, 2, 4]) {
    solved[terminal] |= 1;
    for (let i = terminal; i !== 22;) {
      const j = parent.get(i);
      solved[i] |= port(j - i);
      solved[j] |= port(i - j);
      i = j;
    }
  }
  const scramble = Array(25).fill(0);
  const movable = shuffle(series(25, (i) => i).filter((i) => solved[i] && solved[i] !== 15));
  for (const i of movable.slice(0, 4 + Math.floor(level / 11))) {
    scramble[i] = [5, 10].includes(solved[i]) ? 1 : pick(level < 20 ? [1] : [1, 2, 3]);
  }
  const cost = scramble.reduce((a, b) => a + b, 0);
  return { solved, scramble, moveLimit: cost + Math.max(1, 8 - Math.floor(level / 15)) };
}

// Arrow tiles also turn a neighbour. Links point east or south, so they can always be solved in reading order.
export function rotate(level) {
  const { next, shuffle, pick } = stream(8, level);
  const links = Array(9).fill(-1);
  for (const i of shuffle(series(8, (i) => i)).slice(0, Math.floor(level / 20))) {
    links[i] = pick(around(3, i).filter((j) => j > i));
  }
  const turns = Array(9).fill(0);
  for (const i of shuffle(series(9, (i) => i)).slice(0, 5 + Math.floor(level / 24))) {
    turns[i] = 1 + next(3);
  }
  const angles = turns.map((x) => (4 - x) % 4);
  links.forEach((j, i) => {
    if (j >= 0) angles[j] = (angles[j] + 4 - turns[i]) % 4;
  });
  return { links, angles, moveLimit: turns.reduce((a, b) => a + b, 0) + 7 - Math.floor(level / 18) };
}

const modes = ['left', 'right', 'split'];
export const shareLeft = (n, [a, b]) => Math.ceil((n * a) / (a + b));

export function water(level) {
  const { next, pick, shuffle } = stream(9, level);
  const supply = (level < 40 ? 10 : 15) + next(12);
  const ratios = series(4, (i) =>
    i < Math.floor(level / 24)
      ? pick([
          [1, 2],
          [2, 1],
        ])
      : [1, 1]
  );
  const left = (n, mode, i) => (mode === 'left' ? n : mode === 'right' ? 0 : shareLeft(n, ratios[i]));
  const initial = series(4, () => pick(modes));
  // Spring-fed ponds already have water. Some late contracts require bypassing them entirely.
  const reserve = { reed: 0, jade: 0, lotus: 0, sand: 0 };
  const springs = level > 90 ? level % 3 : 0;
  if (springs) {
    for (const pond of shuffle(Object.keys(reserve)).slice(0, springs)) reserve[pond] = 2 + next(4);
  }
  // Choose a reachable distribution first. Later commissions require several pools at once.
  const options = [];
  for (let code = 0; code < 81; code++) {
    const [a, b, c, d] = series(4, (i) => modes[Math.floor(code / 3 ** i) % 3]);
    const l = left(supply, a, 0);
    const reed = left(l, b, 1);
    const sand = supply - l - left(supply - l, c, 2);
    const join = supply - reed - sand;
    const jade = left(join, d, 3);
    const target = { reed, jade, lotus: join - jade, sand };
    if (Object.keys(target).some((pond) => reserve[pond] && target[pond])) continue;
    for (const pond of Object.keys(target)) target[pond] += reserve[pond];
    const count = Object.values(target).filter(Boolean).length;
    if (count === Math.min(4, 1 + Math.floor((level - 1) / 30))) {
      options.push({ target, gates: [a, b, c, d] });
    }
  }
  // A target can have multiple routes. Budget its shortest solution, excluding zero-turn starts.
  for (let attempt = 0; attempt < 81; attempt++) {
    const shortest = new Map();
    for (const { target, gates } of options) {
      const turns = gates.reduce(
        (sum, mode, i) => sum + ((modes.indexOf(mode) - modes.indexOf(initial[i]) + 3) % 3),
        0
      );
      const key = JSON.stringify(target);
      if (!shortest.has(key) || shortest.get(key).turns > turns) shortest.set(key, { target, turns });
    }
    const choice = pick([...shortest.values()].filter((o) => o.turns > 0));
    if (choice)
      return {
        supply,
        initial,
        ratios,
        reserve,
        target: choice.target,
        limit: choice.turns + Math.max(0, 4 - Math.floor(level / 25)),
      };
    for (let i = 0; i < initial.length; i++) {
      initial[i] = modes[(modes.indexOf(initial[i]) + 1) % 3];
      if (initial[i] !== modes[0]) break;
    }
  }
  throw Error('No playable water distribution for level ' + level);
}

function nextMerge(level, seen) {
  const { next, pick } = stream(10, level);
  const goal = level < 71 ? 4 : 5;
  const cost = 2 + Math.floor((level - 1) / 15);
  // Repeatedly split a crystal into two equal neighbours. Reversing these splits is a legal route.
  for (;;) {
    const puzzle = Array(16).fill(0);
    puzzle[next(16)] = goal;
    let n = 0;
    for (; n < cost; n++) {
      const options = [];
      puzzle.forEach((value, i) => {
        if (value > 1) for (const j of around(4, i)) if (!puzzle[j]) options.push([i, j]);
      });
      if (!options.length) break;
      const [i, j] = pick(options);
      puzzle[j] = --puzzle[i];
    }
    if (n === cost && !seen.has(puzzle.join('')))
      return { puzzle, goal, moveLimit: cost + Math.max(0, 2 - Math.floor(level / 35)) };
  }
}

const mergeBank = [];
const occupied = new Set();
export function merge(level) {
  while (mergeBank.length < level) {
    const stage = nextMerge(mergeBank.length + 1, occupied);
    occupied.add(stage.puzzle.join(''));
    mergeBank.push(stage);
  }
  return mergeBank[level - 1];
}
