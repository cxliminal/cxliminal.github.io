import assert from 'node:assert/strict';
import { rotate, merge } from '../public/games/stages/puzzles.js';
import { chart } from '../public/games/stages/workshop.js';

// A separate exact test, independent of the generation filter. Search for a bijection
// preserving tile states and every directed edge, including non-edges. Coordinates,
// allowances, seeds and hint positions cannot distinguish two puzzles.
function graph(tags, arcs) {
  const edges = tags.map(() => tags.map(() => false));
  for (const [a, b] of arcs) {
    assert(a !== b && !edges[a][b]);
    edges[a][b] = true;
  }
  const signature = tags.map((tag, i) =>
    [tag, edges[i].filter(Boolean).length, edges.filter((row) => row[i]).length].join('/')
  );
  return { signature, edges };
}

function equivalent(a, b) {
  const n = a.edges.length;
  const mapped = Array(n).fill(-1);
  function search(depth) {
    if (depth === n) return true;
    let chosen, options;
    for (let i = 0; i < n; i++) {
      if (mapped[i] !== -1) continue;
      const matches = [];
      for (let j = 0; j < n; j++) {
        if (mapped.includes(j) || a.signature[i] !== b.signature[j]) continue;
        if (
          mapped.every(
            (v, k) => v === -1 || (a.edges[i][k] === b.edges[j][v] && a.edges[k][i] === b.edges[v][j])
          )
        ) matches.push(j);
      }
      if (!matches.length) return false;
      if (!options || matches.length < options.length) {
        chosen = i;
        options = matches;
      }
    }
    for (const j of options) {
      mapped[chosen] = j;
      if (search(depth + 1)) return true;
    }
    mapped[chosen] = -1;
    return false;
  }
  return search(0);
}

// Controls: a relabelled path must match. Equal vertex degrees alone cannot distinguish
// a single six-cycle from two triangles.
assert(equivalent(graph([1, 1, 2], [[0, 1], [1, 2]]), graph([2, 1, 1], [[2, 1], [1, 0]])));
const cycles = (targets) => graph(targets.map(() => 0), targets.map((j, i) => [i, j]));
assert(!equivalent(cycles([1, 2, 3, 4, 5, 0]), cycles([1, 2, 0, 4, 5, 3])));

function check(name, build) {
  const groups = new Map();
  let last = 0;
  for (let k = 1; k <= 120; k++) {
    const [g, cost] = build(k);
    assert(cost >= last, name + ' required actions decreased at ' + k);
    last = cost;
    const key = g.signature.slice().sort().join('|');
    const prior = groups.get(key) ?? [];
    for (const [id, other] of prior) {
      assert(!equivalent(other, g), name + ' stages ' + id + ' and ' + k + ' are equivalent');
    }
    prior.push([k, g]);
    groups.set(key, prior);
  }
  console.log(name, '120 pairwise non-isomorphic puzzles, nondecreasing required actions');
}

check('08-rotate', (k) => {
  const { links, angles, moveLimit } = rotate(k);
  const arcs = [];
  const state = angles.slice();
  let cost = 0;
  for (const [i, to] of links.entries()) {
    // Only earlier tiles can turn this tile. The minimum remaining presses are fixed modulo four.
    const clicks = (4 - state[i]) % 4;
    cost += clicks;
    if (to < 0) continue;
    assert((to === i + 1 && i % 3 !== 2) || to === i + 3);
    assert(clicks > 0, 'an arrow is unused in the shortest solution');
    state[to] = (state[to] + clicks) % 4;
    arcs.push([i, to]);
  }
  assert(cost > 0 && cost <= moveLimit);
  return [graph(angles, arcs), cost];
});

check('10-merge', (k) => {
  const { puzzle, goal, moveLimit, extras } = merge(k);
  const cells = puzzle.flatMap((v, i) => (v ? [i] : []));
  const arcs = [];
  for (const [i, u] of cells.entries()) {
    for (const [j, v] of cells.entries()) {
      if (Math.abs(u % 4 - v % 4) + Math.abs((u >> 2) - (v >> 2)) === 1) arcs.push([i, j]);
    }
  }
  // Each merge conserves mass. At most one input per spare unit can be omitted.
  const mass = cells.reduce((sum, i) => sum + 2 ** (puzzle[i] - 1), 0);
  assert.equal(mass - 2 ** (goal - 1), extras);
  const cost = cells.length - extras - 1;
  assert.equal(cost, moveLimit);
  return [graph(cells.map((i) => goal - puzzle[i]), arcs), cost];
});

check('15-stars', (k) => {
  const { stars, edges } = chart(k);
  // The game allows any first star. Ignore even the highlighted starting hint.
  return [graph(stars.map(() => 0), edges.flatMap(([a, b]) => [[a, b], [b, a]])), edges.length];
});
