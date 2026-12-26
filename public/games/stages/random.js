// Small independent streams so retries, frame count and decorative effects cannot change a puzzle.
export function stream(game, level) {
  let state = (Math.imul(game, 0x9e3779b1) ^ Math.imul(level, 0x85ebca6b)) >>> 0;
  function next(n) {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return Math.floor((((t ^ (t >>> 14)) >>> 0) * n) / 4294967296);
  }
  function shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = next(i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  return { next, shuffle, pick: (list) => list[next(list.length)] };
}
export const series = (n, fn) => Array.from({ length: n }, (_, i) => fn(i));
export const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
