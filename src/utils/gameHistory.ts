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

const LEVELS = 120;

function nonNegativeInteger(value: unknown) {
  if (typeof value !== 'number' && (typeof value !== 'string' || !/^\d+$/.test(value.trim()))) return 0;
  const number = Number(value);
  return Number.isSafeInteger(number) && number >= 0 ? number : 0;
}

export function parseCampaignSummary(value: unknown): CampaignSummary | undefined {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return undefined;
  const state = value as Record<string, unknown>;
  const wins = new Set<number>();
  if (Array.isArray(state.completed)) {
    for (const id of state.completed) {
      const level = nonNegativeInteger(id);
      if (level > 0 && level <= LEVELS) wins.add(level);
    }
  } else if (typeof state.completed !== 'number') {
    return undefined;
  }

  // Count stages just once, even after a replay, a merge from another tab or
  // a bonus round. Older summaries only recorded a numeric completion count.
  const completed = Array.isArray(state.completed) ? wins.size : Math.min(LEVELS, nonNegativeInteger(state.completed));
  const highestLevel = Math.min(LEVELS, Math.max(nonNegativeInteger(state.highestLevel), Math.max(completed, ...wins) + 1));
  const currentLevel = Math.min(LEVELS, nonNegativeInteger(state.currentLevel) || highestLevel);
  const streak = nonNegativeInteger(state.streak);
  return {
    currentLevel,
    highestLevel: Math.max(highestLevel, currentLevel),
    completed,
    streak,
    bestStreak: Math.max(streak, nonNegativeInteger(state.bestStreak)),
  };
}

export function getCampaignSummary(id: string): CampaignSummary | undefined {
  try {
    const saved = window.localStorage.getItem(CAMPAIGN_PREFIX + id);
    return saved ? parseCampaignSummary(JSON.parse(saved)) : undefined;
  } catch {
    return undefined;
  }
}
