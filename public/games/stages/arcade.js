import { timing } from './timing.js';
import { stream, series } from './random.js';
import { towerPicks, catchPicks, launchPicks } from './motion-picks.js';
import { towerVariant, catchVariant, launchVariant } from './motion.js';
export { flightMs, platformMotion, ballPosition, pullBands } from './motion.js';

export const tower = (level) => towerVariant(level, towerPicks[level - 1]);
export const catchStage = (level) => catchVariant(level, catchPicks[level - 1]);
export const launch = (level) => launchVariant(level, launchPicks[level - 1]);

export function rhythm(level) {
  const [pulse, gaps] = timing[level - 1];
  const beats = [2250];
  for (const duration of gaps) beats.push(beats.at(-1) + Number(duration) * pulse);
  return {
    beats,
    target: beats.length - Math.max(1, 3 - Math.floor((level - 1) / 30)),
    window: 174 - Math.floor(level * 0.56),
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
