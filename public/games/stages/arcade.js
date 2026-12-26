import { stream, series, clamp } from './random.js';

export function tower(level) {
  const { next } = stream(2, level);
  const band = Math.floor((level - 1) / 20);
  const floors = series(6 + Math.floor((level - 1) / 40), (i) => ({
    side: next(2) ? 1 : -1,
    width: Math.max(58, 119 - i * 5 - Math.floor(level * 0.22) - next(6)),
    swing: 81 + i * 4 + band + next(6),
    period: Math.max(2330, 4570 - i * 170 - level * 9 + next(200)),
    // Delayed returns and braking around the centre change the useful take-off window.
    curve: i === 0 && level < 10 ? 0 : next(1 + Math.min(3, band)),
  }));
  return { floors };
}

export function platformMotion(floor, time) {
  const t = (2 * Math.PI * time) / floor.period;
  const offset = [0, 0.24 * Math.sin(t), -0.2 * Math.sin(2 * t), 0.16 * Math.sin(3 * t)][floor.curve];
  return floor.side * floor.swing * Math.cos(t + offset);
}

export function catchStage(level) {
  const { next, shuffle } = stream(3, level);
  const band = Math.floor((level - 1) / 15);
  const gold = 8 + Math.floor(band / 2);
  const hazards = 3 + Math.floor((band + 1) / 2);
  const roundMs = 16000 - (level - 1) * 14;
  const slots = shuffle(series(gold + hazards - 2, (i) => i + 1)).slice(0, hazards);
  let previous = 2;
  const pattern = series(gold + hazards, (i) => {
    const hazard = slots.includes(i);
    const stride = band >= 4 ? 3 : band >= 2 ? 2 : 1;
    const lane = i ? clamp(previous + (next(2) ? 1 : -1) * (1 + next(stride)), 0, 4) : next(5);
    const at = Math.round(2100 + ((roundMs - 2590) * i) / (gold + hazards - 1)) + next(115);
    previous = lane;
    return { lane, at, hazard };
  });
  // Hazards are extra balls. They never replace a gold ball needed for the target.
  return {
    pattern,
    roundMs,
    goal: (gold - (band < 4 ? 2 : 1)) * 100,
    fallMs: 1850 - level * 4,
    half: 42 - Math.floor(level / 9),
  };
}

export function rhythm(level) {
  const { next, pick } = stream(4, level);
  const band = Math.floor((level - 1) / 20);
  const groups = [
    [2, 2, 2, 2],
    [2, 1, 1, 2],
    [1, 1, 2, 3],
    [3, 1, 1, 1],
    [1, 2, 1, 3],
    [1, 1, 1, 2],
  ];
  const beats = [];
  let time = 2240 + next(165);
  for (let bar = 0; bar < 3 + Math.floor(band / 2); bar++) {
    const pulse = 386 - level + next(24);
    const group = pick(groups.slice(0, 2 + band));
    for (const duration of group) {
      beats.push(time);
      time += pulse * duration;
    }
  }
  return {
    beats,
    target: beats.length - Math.max(1, 4 - Math.floor(level / 30)),
    window: 174 - Math.floor(level * 0.56),
  };
}

export function launch(level) {
  const { next, shuffle } = stream(5, level);
  const beds = [181 + next(22), 246 + next(24), 319 + next(22)];
  const winds = [-1, 1, -1].map((dir) => (next(2) ? dir : -dir) * (level < 16 ? 0 : 10 + next(level)));
  return {
    beds: level > 20 ? shuffle(beds) : beds,
    winds,
    gravity: 845 + next(122),
    bedHalfWidth: 23 - Math.floor(level / 11),
    attempts: 5 - Math.floor(level / 50),
  };
}

export function memory(level) {
  const { shuffle } = stream(6, level);
  const deck = shuffle(series(12, (i) => i % 6));
  // A match can slide the remaining cards within each row or column.
  const drift = level < 36 ? 0 : level < 70 ? 1 : level < 100 ? 2 : 3;
  return {
    deck,
    drift,
    preview: 2900 - level * 10,
    flipLimit: 42 - 2 * Math.floor(level / 12),
    delay: 960 - 3 * level,
  };
}
