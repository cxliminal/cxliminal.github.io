import { flightMs, platformMotion, pullBands } from '../public/games/stages/motion.js';

export function climb(floors, delay) {
  let x = 0;
  for (let n = 0; n < floors.length; n++) {
    const f = floors[n];
    const t = Array.isArray(delay) ? delay[n] : delay;
    const land = platformMotion(f, t + flightMs);
    if (Math.abs(x - land) > f.width / 2 - 9 + 1e-8) return false;
    x = land;
  }
  return true;
}

// Each legal paddle position can cover just one lane or two adjacent lanes.
// The centre of lane 3 is the initial position. Taking the maximum possible
// score per (position, changes) is exact, including penalties at score zero.
export function paddleChanges(stage) {
  const masks = [1, 3, 2, 6, 4, 12, 8, 24, 16];
  let states = [masks.map((m) => (m === 4 ? 0 : -Infinity))];
  for (const ball of stage.pattern) {
    const enter = states.map((s) => Math.max(...s));
    states = Array.from({ length: states.length + 1 }, (_, moves) =>
      masks.map((m, i) => {
        const best = Math.max(states[moves]?.[i] ?? -Infinity, enter[moves - 1] ?? -Infinity);
        if (!Number.isFinite(best) || !(m & (1 << ball.lane))) return best;
        return Math.max(0, best + (ball.hazard ? -1 : 1));
      })
    );
  }
  return states.findIndex((s) => Math.max(...s) * 100 >= stage.goal);
}

// With constant gravity two identical pulls have the same flight duration.
// The difference between their landing coordinates is affine in time squared.
export const roofTime = (dy) => {
  const v = 10.5 * dy;
  return (v + Math.sqrt(Math.max(0, v * v - 2 * 900 * 66))) / 900;
};
export function disjoint(a, b) {
  return [0, 1, 2].some((i) => {
    const [a0, a1] = pullBands[a.arches[i]],
      [b0, b1] = pullBands[b.arches[i]];
    const low = Math.max(a0, b0, Math.sqrt(2 * 900 * 66) / 10.5),
      high = Math.min(a1, b1);
    if (high < low) return true;
    const delta = (dy) => a.beds[i] - b.beds[i] - ((a.winds[i] - b.winds[i]) * roofTime(dy) ** 2) / 2;
    const gap = a.bedHalfWidth + b.bedHalfWidth;
    return Math.min(delta(low), delta(high)) > gap || Math.max(delta(low), delta(high)) < -gap;
  });
}

export function comfortableShots(g) {
  return g.beds.every((x, i) => {
    const [lo, hi] = pullBands[g.arches[i]];
    // Leave room to adjust both axes. Do not rely on pulling to the screen edge.
    const usable = [];
    for (let dy = Math.max(38, lo); dy <= hi; dy++) {
      const t = roofTime(dy);
      const dx = (x - 105 - (g.winds[i] * t * t) / 2) / (5.8 * t);
      if (dx >= 5 && dx <= 63) usable.push(dy);
    }
    return usable.length >= 4;
  });
}
