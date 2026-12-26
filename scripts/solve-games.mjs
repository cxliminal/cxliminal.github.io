// Headless path finding. Return ordinary moves, which are then replayed by the native game sessions.
import { rules } from './game-probe.mjs';

class Frontier {
  #buckets = [];
  #min = Infinity;
  add(n, entry) {
    const at = Math.floor(n);
    (this.#buckets[at] ??= []).push(entry);
    this.#min = Math.min(this.#min, at);
  }
  pop() {
    while (this.#min < this.#buckets.length && !this.#buckets[this.#min]?.length) this.#min++;
    return this.#buckets[this.#min]?.pop();
  }
}

export function race(g) {
  function advance(state) {
    if (state.status === 'won') return state.inputs;
    if (state.status === 'lost') return;
    const next = [-1, 0, 1].map((turn) => {
      const copy = { ...state, inputs: state.inputs.slice(), crossings: [], trace: [] };
      g.runEdge(copy, g.m.course, turn);
      return copy;
    });
    const gate = g.m.course.sectors.slice(state.sector).find((s) => s.gate)?.gate;
    const cost = (s) => (gate ? Math.abs(s.x - gate.x) + Math.max(0, -s.vx * gate.dir) : Math.abs(s.x));
    for (const candidate of next.sort((a, b) => cost(a) - cost(b))) {
      const path = advance(candidate);
      if (path) return path;
    }
  }
  return advance(g.startRace());
}

const push = rules(22, 'require_rules()');
export function deliver(map) {
  const distances = map.goals.map((goal) => push.pushDistances(map, goal));
  const scores = new Map();
  function cost(boxes) {
    const key = boxes.join();
    if (scores.has(key)) return scores.get(key);
    let min = Infinity;
    function assign(i, mask, n) {
      if (n >= min) return;
      if (i === boxes.length) {
        min = n;
        return;
      }
      for (let j = 0; j < boxes.length; j++) {
        const d = distances[j][boxes[i]];
        if (d >= 0 && !(mask & (1 << j))) assign(i + 1, mask | (1 << j), n + d);
      }
    }
    assign(0, 0, 0);
    scores.set(key, min);
    return min;
  }
  const queue = new Frontier();
  const visited = new Set();
  queue.add(0, { ...push.start(map), route: '' });
  let current;
  while ((current = queue.pop())) {
    if (push.isWin(map, current)) return current.route;
    const { from, queue: region } = push.flood(map, current.player, current.boxes);
    const key = current.boxes.join() + '/' + Math.min(...region);
    if (visited.has(key)) continue;
    visited.add(key);
    for (const box of current.boxes)
      for (let d = 0; d < 4; d++) {
        const behind = box - map.delta[d],
          ahead = box + map.delta[d];
        if (from[behind] < 0 || map.field[ahead] === '#' || current.boxes.includes(ahead)) continue;
        const next = push.move(map, { ...current, player: behind }, d);
        if (!next) continue;
        next.boxes.sort((a, b) => a - b);
        const estimate = cost(next.boxes);
        if (!Number.isFinite(estimate)) continue;
        next.route = current.route + push.pathTo(map, from, behind) + push.DIR[d];
        queue.add(next.pushes + 3 * estimate, next);
      }
  }
}

const port = rules(24, 'require_rules()');
export function rescue(l) {
  const ns = Array.from(l.map, (_, from) => port.neighbors(l, from).filter((to) => l.map[to] !== '~'));
  const dist = ns.map((_, i) => {
    const d = Array(ns.length).fill(Infinity);
    d[i] = 0;
    const q = [i];
    for (const p of q)
      for (const n of ns[p])
        if (d[n] === Infinity) {
          d[n] = d[p] + 1;
          q.push(n);
        }
    return d;
  });
  // A lower bound for both vehicles. Ignore tides and bridge placement but respect seat limits and drop-offs.
  const costs = new Map();
  function estimate(pos, aboard) {
    const key = [...pos, ...aboard].join();
    if (costs.has(key)) return costs.get(key);
    if (aboard.every((v) => v === -2)) return 0;
    let best = Infinity;
    for (const [unit, p] of pos.entries()) {
      const load = port.load(l, { aboard }, unit);
      if (load > 0)
        best = Math.min(
          best,
          dist[p][l.dock] +
            estimate(
              pos.with(unit, l.dock),
              aboard.map((v) => (v === unit ? -2 : v))
            )
        );
      for (const [j, [cell, weight]] of l.people.entries()) {
        if (aboard[j] !== -1 || weight + load > 2 - unit) continue;
        best = Math.min(best, dist[p][cell] + 1 + estimate(pos.with(unit, cell), aboard.with(j, unit)));
      }
    }
    costs.set(key, best);
    return best;
  }
  const tidal = l.map.includes('t');
  const queue = new Frontier();
  const visited = new Map();
  queue.add(0, { s: port.initial(l), path: [] });
  let current;
  while ((current = queue.pop())) {
    const { s, path } = current;
    if (s.status === 'won') return path;
    if (s.status === 'lost') continue;
    const key = [...s.pos, ...s.aboard, s.bridge, tidal ? s.turn % 2 : 0, tidal ? s.ap : Number(!s.ap)].join();
    const left = (l.limit - s.turn) * l.ap + s.ap;
    if (visited.get(key) >= left) continue;
    visited.set(key, left);
    function add(a) {
      const n = port.apply(l, s, a);
      if (!n || n.status === 'lost') return;
      const h = estimate(n.pos, n.aboard);
      const budget = (l.limit - n.turn) * l.ap + n.ap;
      if (h > budget) return;
      queue.add(l.ap * l.limit - budget + 3 * h, { s: n, path: [...path, a] });
    }
    if (!s.ap || (tidal && s.ap !== l.ap)) add({ kind: 'end' });
    if (!s.ap) continue;
    for (const [unit, p] of s.pos.entries()) {
      for (const to of ns[p]) {
        if (l.map[to] === '+' && s.bridge !== to) {
          if (unit === 1) add({ kind: 'bridge', to, unit });
        } else add({ kind: 'move', to, unit });
      }
      if (port.waiting(l, s, unit) >= 0) add({ kind: 'board', unit });
    }
  }
}

const garden = rules(27, 'require_garden()');
export function travel(level) {
  const queue = [[garden.initial(level), '']];
  const seen = new Set();
  for (const [state, path] of queue) {
    if (state.status === 'won') return path;
    const key = [state.pos, state.tick % level.period, state.mask].join();
    if (seen.has(key)) continue;
    seen.add(key);
    for (const action of garden.ACTIONS) {
      const next = garden.step(level, state, action);
      if (next !== state && next.status !== 'lost') queue.push([next, path + action]);
    }
  }
}

const post = rules(30, 'require_rules()');
function compress(program, loop) {
  if (!loop) return [...program];
  const best = [[]];
  for (let i = 0; i < program.length; i++) {
    function consider(token, end) {
      const candidate = [...best[i], token];
      if (!best[end] || best[end].length > candidate.length) best[end] = candidate;
    }
    consider(program[i], i + 1);
    for (let size = 1; size <= Math.min(6, i); size++)
      for (let count = 1; count <= 2; count++) {
        const part = program.slice(i - size, i).repeat(count);
        if (program.startsWith(part, i)) consider('B' + size + count, i + part.length);
      }
  }
  return best.at(-1);
}
export function route(l) {
  const queue = [{ pos: l.start, dir: l.dir, stop: 0, plan: '' }];
  const seen = new Map();
  for (const { pos, dir, stop, plan } of queue) {
    if (stop === l.stops.length) {
      const packed = compress(plan, l.loop);
      if (packed.length <= l.slots) return packed;
      continue;
    }
    const key = [pos, dir, stop].join();
    if (seen.get(key) < plan.length) continue;
    seen.set(key, plan.length);
    if (pos === l.stops[stop]) queue.push({ pos, dir, stop: stop + 1, plan: plan + 'D' });
    else {
      const to = post.nextStop(l, pos, dir);
      if (to !== -1) queue.push({ pos: to, dir, stop, plan: plan + 'F' });
      queue.push({ pos, dir: (dir + 3) % 4, stop, plan: plan + 'L' });
      queue.push({ pos, dir: (dir + 1) % 4, stop, plan: plan + 'R' });
    }
  }
}

// Evaluate interception plans in a separate simulation before replaying legal purchases on the game screen.
export function defend(rules, id) {
  const initial = rules.start(id);
  const l = initial.level;
  const coverage = ([x, y]) =>
    l.routes.reduce((sum, path) => sum + path.filter(([a, b]) => (x - a) ** 2 + (y - b) ** 2 < 64 ** 2).length, 0);
  const slots = l.pads
    .map((_, i) => i)
    .filter((i) => !l.closed.includes(i))
    .sort((a, b) => coverage(l.pads[b]) - coverage(l.pads[a]));
  const types = [0, 1, 2].sort(
    (a, b) => l.waves[0].filter((o) => o.type === b).length - l.waves[0].filter((o) => o.type === a).length
  );
  for (const first of slots)
    for (const second of slots) {
      if (first === second) continue;
      for (const front of types)
        for (const rear of types) {
          const s = rules.start(id);
          const plan = [];
          const strategy = [
            [first, front],
            [second, rear],
            ...slots.filter((v) => v !== first && v !== second).map((i) => [i, 0]),
          ];
          while (s.phase === 'prep') {
            const moves = [];
            for (const [slot, tool] of strategy)
              for (const type of [tool, 'up', 'up']) if (rules.order(s, slot, type)) moves.push([slot, type]);
            plan.push(moves);
            rules.launch(s);
            while (s.phase === 'flow') rules.step(s);
          }
          if (s.phase === 'won') return plan;
        }
    }
}
