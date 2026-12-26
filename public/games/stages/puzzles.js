import { newPattern, uniqueStages } from './graph-pattern.js';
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

// Every arrow points east or south. This triangular system has one minimal turn count
// per tile, even when two arrows converge or a target has an arrow of its own.
const rotationStage = uniqueStages((level, seen) => {
  const { shuffle, pick } = stream(8, level);
  const count = Math.floor(Math.sqrt(((level - 1) * 64) / 115));
  const cost = 3 + Math.floor(Math.sqrt((level - 1) * 2.5));
  for (let attempt = 0; attempt < 200; attempt++) {
    const links = Array(9).fill(-1);
    const sources = shuffle(series(8, (i) => i)).slice(0, count);
    for (const i of sources) links[i] = pick(around(3, i).filter((j) => j > i));
    const destinations = sources.map((i) => links[i]);
    if (level >= 32 && new Set(destinations).size === count) continue;
    if (level >= 32 && !destinations.some((j) => links[j] >= 0)) continue;
    if (level >= 88 && !destinations.some((j) => links[j] >= 0 && links[links[j]] >= 0)) continue;
    // Every displayed link participates in the shortest solution.
    const turns = links.map((j) => Number(j >= 0));
    for (let t = count; t < cost; t++) {
      const candidates = turns.flatMap((v, i) => (v < 3 ? [i] : []));
      turns[pick(candidates)]++;
    }
    const angles = turns.map((x) => (4 - x) % 4);
    links.forEach((j, i) => {
      if (j >= 0) angles[j] = (angles[j] + 4 - turns[i]) % 4;
    });
    if (!newPattern(seen, links.map((j) => (j < 0 ? [] : [j])), angles)) continue;
    return { links, angles, moveLimit: cost + 8 - Math.floor((level - 1) / 14) };
  }
  throw Error('Missing rotation pattern ' + level);
});

export function rotate(level) {
  const { angles, links, moveLimit } = rotationStage(level);
  return { angles: angles.slice(), links: links.slice(), moveLimit };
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

export const merge = uniqueStages((level, seen) => {
  const { next, pick } = stream(10, level);
  const goal = level < 26 ? 4 : 5;
  const cost = 2 + Math.floor(Math.sqrt(level - 1));
  const extras = level < 10 ? 0 : level < 37 ? 1 : level < 65 ? 2 : 3;
  const cells = series(16, (i) => i);
  const neighbors = cells.map((i) => around(4, i));
  for (let attempt = 0; attempt < 300; attempt++) {
    // Reversing the splits gives a solution in exactly cost moves.
    const puzzle = Array(16).fill(0);
    puzzle[next(16)] = goal;
    let n = 0;
    for (; n < cost; n++) {
      const options = [];
      puzzle.forEach((value, i) => {
        if (value > 1) for (const j of neighbors[i]) if (!puzzle[j]) options.push([i, j]);
      });
      if (!options.length) break;
      const [i, j] = pick(options);
      puzzle[j] = --puzzle[i];
    }
    if (n !== cost) continue;
    // Spare crystals offer real competing merges. Each weighs one unit, so at most
    // extras inputs can be skipped. No solution can take fewer than cost merges.
    for (let i = 0; i < extras; i++) {
      const choices = cells.filter((c) => !puzzle[c] && neighbors[c].some((j) => puzzle[j] === 1));
      if (!choices.length) break;
      puzzle[pick(choices)] = 1;
    }
    if (puzzle.filter(Boolean).length !== cost + extras + 1) continue;
    const adjacent = neighbors.map((row, i) => (puzzle[i] ? row.filter((j) => puzzle[j]) : []));
    const labels = puzzle.map((v) => (v ? goal - v : -1));
    if (newPattern(seen, adjacent, labels)) return { puzzle, goal, moveLimit: cost, extras };
  }
  throw Error('Missing crystal layout ' + level);
});
