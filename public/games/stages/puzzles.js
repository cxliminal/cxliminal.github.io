import { newPattern, uniqueStages } from './graph-pattern.js';
import { stream, series } from './random.js';

const around = (n, i) =>
  [i - n, i + 1, i + n, i - 1].filter(
    (j) => j >= 0 && j < n * n && Math.abs(Math.floor(j / n) - Math.floor(i / n)) + Math.abs((j % n) - (i % n)) === 1
  );

// Grow a tree from the power socket. Only keep branches leading to the three terminals.
function wireTree(next) {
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
  return solved;
}

export const circuit = uniqueStages((level, seen) => {
  const { next, pick, shuffle } = stream(7, level);
  const cost = 3 + Math.floor((level - 1) / 6);
  const count = 3 + Math.floor((level - 1) / 10);
  for (let attempt = 0; attempt < 250; attempt++) {
    const solved = wireTree(next);
    // Reject repeated wire footprints, including mirror images, even before scrambling.
    const footprint = solved.map((m) => Number(!!m));
    const mirror = footprint.map((_, i) => footprint[i + 4 - 2 * (i % 5)]);
    const key = [footprint.join(''), mirror.join('')].sort()[0];
    if (seen.has(key)) continue;
    const movable = solved.flatMap((m, i) => {
      if (!m || m === 15) return [];
      if (level < 12 && [0, 2, 4, 22].includes(i)) return [];
      return [i];
    });
    if (movable.length < count) continue;
    const chosen = shuffle(movable).slice(0, count);
    const scramble = Array(25).fill(0);
    for (const i of chosen) scramble[i] = 1;
    // A straight wire has only two states. Introduce repeated corner turns gradually.
    let turns = count;
    while (turns < cost) {
      const choices = chosen.filter((i) => ![5, 10].includes(solved[i]) && scramble[i] < (level < 20 ? 2 : 3));
      if (!choices.length) break;
      scramble[pick(choices)]++;
      turns++;
    }
    if (turns !== cost) continue;
    // A reverse gear must change an actual decision. A half-turn or straight wire would
    // take the same number of taps in either direction.
    const gears = level < 41 ? 0 : level < 71 ? 1 : level < 101 ? 2 : 3;
    const eligible = chosen.filter((i) => ![5, 10].includes(solved[i]) && scramble[i] % 2);
    if (eligible.length < gears) continue;
    const counterclockwise = shuffle(eligible).slice(0, gears);
    seen.add(key);
    return { solved, scramble, counterclockwise, moveLimit: cost + 8 - Math.floor((level - 1) / 14) };
  }
  throw Error('Missing circuit layout ' + level);
});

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

// A turn advances exactly one gate through three positions. Index all 81 configurations
// so the shortest route is measured against every way to meet a target.
const positions = series(81, (code) => series(4, (i) => Math.floor(code / 3 ** i) % 3));
const routes = [];
function fromPosition(start) {
  return (routes[start] ??= positions.map((end) => {
    const taps = end.map((v, i) => (v + 3 - positions[start][i]) % 3);
    return { pattern: taps.join(''), cost: taps.reduce((a, b) => a + b) };
  }));
}

export const water = uniqueStages((level, seen) => {
  const { next, pick, shuffle } = stream(9, level);
  const cost = 1 + [11, 31, 55, 86, 104, 116, 120].filter((start) => level >= start).length;
  const limit = cost + Math.max(0, 4 - Math.floor(level / 28));
  const ponds = ['reed', 'jade', 'lotus', 'sand'];
  const count = 1 + Math.floor((level - 1) / 30);
  for (let attempt = 0; attempt < 60; attempt++) {
    const supply = level === 1 ? 10 : (level < 40 ? 10 : 15) + next(12);
    const ratios = series(4, (i) => (i < Math.floor(level / 24) ? pick([[1, 2], [2, 1]]) : [1, 1]));
    const reserve = { reed: 0, jade: 0, lotus: 0, sand: 0 };
    const springs = level > 90 ? level % 3 : 0;
    for (const pond of shuffle(ponds).slice(0, springs)) reserve[pond] = 2 + next(4);
    const goals = new Map();
    for (const [code, gates] of positions.entries()) {
      const left = (n, i) => (gates[i] === 0 ? n : gates[i] === 1 ? 0 : shareLeft(n, ratios[i]));
      const l = left(supply, 0);
      const reed = left(l, 1);
      const sand = supply - l - left(supply - l, 2);
      const join = supply - reed - sand;
      const jade = left(join, 3);
      const target = { reed, jade, lotus: join - jade, sand };
      if (ponds.some((p) => reserve[p] && target[p])) continue;
      for (const p of ponds) target[p] += reserve[p];
      if (Object.values(target).filter(Boolean).length !== count) continue;
      if (level === 1 && reed !== supply) continue;
      const key = Object.values(target).join(',');
      if (!goals.has(key)) goals.set(key, { target, codes: [] });
      goals.get(key).codes.push(code);
    }
    const ratioKey = ratios.join('/');
    for (const { target, codes } of shuffle([...goals.values()])) {
      for (const start of shuffle(series(81, (i) => i))) {
        if (level === 1 && positions[start][0] !== 0) continue;
        const setup = 'setup:' + start + '/' + ratioKey;
        if (seen.has(setup)) continue;
        const options = fromPosition(start);
        const plans = codes.map((end) => options[end]);
        if (Math.min(...plans.map((p) => p.cost)) !== cost) continue;
        // Different quantities or a larger allowance alone cannot create a new puzzle.
        const key = (max) => plans.filter((p) => p.cost <= max).map((p) => p.pattern).sort().join(',');
        const all = 'all:' + key(8);
        const playable = 'legal:' + key(limit);
        if (seen.has(all) || seen.has(playable)) continue;
        seen.add(setup);
        seen.add(all);
        seen.add(playable);
        const initial = positions[start].map((i) => modes[i]);
        return { supply, initial, ratios, reserve, target, limit };
      }
    }
  }
  throw Error('No distinct water distribution for level ' + level);
});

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
