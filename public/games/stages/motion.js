// Independent motion rules. Accepted variants are selected offline, not by frame rate.
import { series, stream } from './random.js';

export const flightMs = 460;
export function towerVariant(level, variant) {
  const { next, pick } = stream(2, level + 120 * variant);
  const band = Math.floor((level - 1) / 20);
  const floors = series(6 + Math.floor((level - 1) / 40), (i) => {
    const period = Math.max(2600, 4490 - i * 140 - level * 8 + next(160));
    const beat = pick(level <= 12 ? [0, 2] : [0, 1, 2]);
    const delay = [535, 983, Math.min(1510, period / 2 - 100)][beat] + next(81) - 40;
    return {
      side: next(2) ? 1 : -1,
      width: Math.max(62, 119 - i * 5 - Math.floor(level * 0.22) - next(6)),
      swing: 81 + i * 4 + band + next(6),
      period,
      beat,
      centerAt: delay + flightMs,
      curve: i === 0 && level < 10 ? 0 : next(1 + Math.min(3, band)),
    };
  });
  return { floors };
}

export function platformMotion(floor, time) {
  const t = (2 * Math.PI * (time - floor.centerAt)) / floor.period;
  const offset = [0, -0.16 * Math.sin(2 * t), 0.1 * Math.sin(2 * t), -0.09 * Math.sin(4 * t)][floor.curve];
  return floor.side * floor.swing * Math.sin(t + offset);
}

export function catchVariant(level, variant) {
  const { next, shuffle, pick } = stream(3, level + 120 * variant);
  const band = Math.floor((level - 1) / 15);
  const gold = 8 + Math.floor(band / 2);
  const hazards = 3 + Math.floor((band + 1) / 2);
  const roundMs = 16000 - (level - 1) * 14;
  const slots = shuffle(series(gold + hazards - 2, (i) => i + 1)).slice(0, hazards);
  let previous = 2;
  const pattern = series(gold + hazards, (i) => {
    const hazard = slots.includes(i);
    // Leaving the boundary must be possible. Clamping a walk at the wall used to
    // create streaks in which the same paddle position could catch an entire level.
    const candidates = [0, 1, 2, 3, 4].filter(
      (l) => l !== previous && Math.abs(l - previous) <= 2 + Math.floor(band / 3)
    );
    const lane = i ? pick(candidates) : next(5);
    const at = Math.round(2100 + ((roundMs - 2590) * i) / (gold + hazards - 1)) + next(115);
    const drift = band === 0 || !i || next(3) === 0 ? 0 : Math.min(band >= 5 ? 2 : 1, Math.abs(lane - previous));
    const from = lane + drift * Math.sign(previous - lane);
    const bounce = band >= 3 && i && next(3) === 0 ? (lane <= 2 ? 0 : 4) : null;
    previous = lane;
    return { lane, from, bounce: bounce === lane || bounce === from ? null : bounce, at, hazard };
  });
  return {
    pattern,
    roundMs,
    goal: (gold - (band < 4 ? 2 : 1)) * 100,
    fallMs: 1850 - level * 4,
    half: 42 - Math.floor(level / 9),
  };
}

// The landing stripe is always visible. A bank shot reflects off the side rail.
export function ballPosition(ball, progress, lanes) {
  const x0 = lanes[ball.from],
    x1 = lanes[ball.lane];
  if (ball.bounce === null) return x0 + (x1 - x0) * progress;
  const wall = lanes[ball.bounce];
  return wall + Math.sign(x1 - wall) * Math.abs(x0 - wall + (2 * wall - x0 - x1) * progress);
}

export const pullBands = [
  [0, 60],
  [38, 43],
  [44, 48],
  [49, 53],
  [54, 60],
];
export function launchVariant(level, variant) {
  const { next, shuffle, pick } = stream(5, level + variant * 120);
  const base = [180 + next(21), 247 + next(23), 319 + next(23)];
  const beds = level === 1 ? base : shuffle(base);
  const winds = beds.map(() => (level < 12 ? 0 : pick([-1, 1]) * (8 + next(Math.ceil(level * 0.73)))));
  const n = level <= 3 ? 0 : level <= 8 ? 1 : level <= 16 ? 2 : 3;
  const arches = shuffle(series(3, (i) => (i < n ? 1 + next(4) : 0)));
  return {
    beds,
    winds,
    arches,
    gravity: 900,
    bedHalfWidth: 23 - Math.floor(level / 11),
    attempts: 5 - Math.floor(level / 50),
  };
}
