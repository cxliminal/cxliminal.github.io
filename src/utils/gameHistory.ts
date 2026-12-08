const HISTORY_PREFIX = 'portfolio.play-history.';

export interface PlayRecord {
  plays: number;
  lastPlayedAt: number;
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
  return event.key === null || event.key.startsWith(HISTORY_PREFIX);
}
