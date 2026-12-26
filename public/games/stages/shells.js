import { stream } from './random.js';
import { shellClues } from './shell-clues.js';

const names = 'ABCDEFGHI';
export const locations = ['left', 'right', 'outside'];
// A clue is a placement (A:L, A:R or A:O), a knot (A=B), or a
// separation (A!B). The third group is the tray outside both pans.
export function matches(clue, place) {
  const [id, rule, other] = clue;
  if (rule === ':') return place[id] === { L: 'left', R: 'right', O: 'outside' }[other];
  return (place[id] === place[other]) === (rule === '=');
}

export function* splits(count) {
  const size = Math.round(count / 3);
  const remaining = [size, size, count - 2 * size];
  const state = {};
  function* assign(i) {
    if (i === count) {
      yield { ...state };
      return;
    }
    for (let group = 0; group < 3; group++) {
      if (remaining[group] === 0) continue;
      state[names[i]] = locations[group];
      remaining[group]--;
      yield* assign(i + 1);
      remaining[group]++;
    }
  }
  yield* assign(0);
}

export function shells(level) {
  const [count, ...clues] = shellClues[level - 1];
  const shells = [...names.slice(0, count)];
  const { next } = stream(13, level);
  // Avoid hiding a duplicate first weighing behind a new order or answer.
  return { shells, heavy: shells[next(count)], light: level >= 24 && next(2) === 1, firstLoad: Math.round(count / 3), clues };
}
