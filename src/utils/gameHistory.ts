const HISTORY_PREFIX = 'portfolio.play-history.';
const CAMPAIGN_PREFIX = 'portfolio.campaign.';

export interface PlayRecord {
  plays: number;
  lastPlayedAt: number;
}

export interface CampaignSummary {
  currentLevel: number;
  highestLevel: number;
  completed: number;
  streak: number;
  bestStreak: number;
}

export function getPlayRecord(id: string): PlayRecord | undefined {
  try {
    const saved = window.localStorage.getItem(HISTORY_PREFIX + id);
    if (saved) {
      const record: PlayRecord | null = JSON.parse(saved);
      if (
        record &&
        Number.isSafeInteger(record.plays) &&
        record.plays > 0 &&
        Number.isFinite(record.lastPlayedAt) &&
        record.lastPlayedAt > 0 &&
        record.lastPlayedAt <= 8.64e15
      ) {
        return record;
      }
    }
  } catch {
    // A malformed entry or unavailable storage should never prevent play.
  }
}

export function savePlayRecord(id: string, record: PlayRecord): boolean {
  try {
    window.localStorage.setItem(HISTORY_PREFIX + id, JSON.stringify(record));
    return true;
  } catch {
    return false;
  }
}

export function isGameHistoryChange(event: StorageEvent): boolean {
  return event.key === null || event.key.startsWith(HISTORY_PREFIX) || event.key.startsWith(CAMPAIGN_PREFIX);
}

export function getCampaignSummary(id: string): CampaignSummary | undefined {
  try {
    const saved = window.localStorage.getItem(CAMPAIGN_PREFIX + id);
    if (!saved) return undefined;
    const state = JSON.parse(saved) as {
      currentLevel?: unknown;
      highestLevel?: unknown;
      completed?: unknown;
      streak?: unknown;
      bestStreak?: unknown;
    };
    const currentLevel = Number(state.currentLevel);
    const highestLevel = Number(state.highestLevel);
    const completed = Array.isArray(state.completed) ? state.completed.length : Number(state.completed);
    const streak = Number(state.streak);
    const bestStreak = Number(state.bestStreak);
    if (![currentLevel, highestLevel, completed, streak, bestStreak].every(Number.isFinite)) return undefined;
    return {
      currentLevel: Math.min(120, Math.max(1, Math.floor(currentLevel))),
      highestLevel: Math.min(120, Math.max(1, Math.floor(highestLevel))),
      completed: Math.min(120, Math.max(0, Math.floor(completed))),
      streak: Math.max(0, Math.floor(streak)),
      bestStreak: Math.max(0, Math.floor(bestStreak)),
    };
  } catch {
    return undefined;
  }
}
