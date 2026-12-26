// Optional catalogue for level browsers. Gameplay reads its own rules and never needs this large file.
import manifest from './level-manifest.json' with { type: 'json' };

export const GAME_LEVELS = manifest.games;
export const TOTAL_LEVELS = manifest.levelsPerGame;

export function getGameLevels(id) {
  return Object.hasOwn(GAME_LEVELS, id) ? GAME_LEVELS[id] : [];
}

export function getGameLevel(id, level) {
  const n = typeof level === 'string' && /^\d+$/.test(level.trim()) ? Number(level) : level;
  const current = Number.isSafeInteger(n) ? Math.min(TOTAL_LEVELS, Math.max(1, n)) : 1;
  return getGameLevels(id)[current - 1];
}
