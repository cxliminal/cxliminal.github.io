import { stageOrder } from './stages/progression.js';
export const CAMPAIGN_LEVELS = 120;
const storageKey = id => 'portfolio.campaign.' + id;
function int(value) {
  const n = typeof value === 'string' && /^\d+$/.test(value.trim()) ? Number(value) : value;
  return Number.isSafeInteger(n) && n >= 0 ? n : 0;
}

function read(id) {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(storageKey(id))); } catch {}
  const completed = Array.isArray(saved?.completed)
    ? [...new Set(saved.completed.map(int).filter(n => n > 0 && n <= CAMPAIGN_LEVELS))].sort((a, b) => a - b)
    : Array.from({ length: Math.min(CAMPAIGN_LEVELS, typeof saved?.completed === 'number' ? int(saved.completed) : 0) },
        (_, i) => i + 1);
  const highestLevel = Math.min(CAMPAIGN_LEVELS, Math.max(1, int(saved?.highestLevel), (completed.at(-1) || 0) + 1));
  const currentLevel = Math.min(CAMPAIGN_LEVELS, int(saved?.currentLevel) || highestLevel);
  return {
    currentLevel, highestLevel: Math.max(highestLevel, currentLevel), completed,
    stageOrder: stageOrder(id, saved, completed.length > 0 || int(saved?.attempts) > 0),
    streak: Math.max(0, int(saved?.streak)), bestStreak: Math.max(int(saved?.streak), int(saved?.bestStreak)),
    attempts: Math.max(0, int(saved?.attempts)), lastPlayedAt: Math.max(0, int(saved?.lastPlayedAt)),
    status: 'idle',
  };
}

function save(id, state) {
  try {
    // Two tabs can finish different puzzles. Keep both wins without copying transient attempt state.
    const previous = read(id);
    state.completed = [...new Set([...state.completed, ...previous.completed])].sort((a, b) => a - b);
    state.highestLevel = Math.max(previous.highestLevel, state.highestLevel);
    state.bestStreak = Math.max(previous.bestStreak, state.bestStreak);
    localStorage.setItem(storageKey(id), JSON.stringify(state));
    return true;
  } catch { return false; }
}

export function getCampaignSummary(id) {
  const { currentLevel, highestLevel, completed, streak, bestStreak } = read(id);
  return { currentLevel, highestLevel, completed: completed.length, streak, bestStreak };
}

// Packing saves each puzzle under its original zero-based key. The common HUD is one-based.
export function syncPackingProgress(currentLevel, cleared) {
  const id = '01-packing';
  const completed = Array.from(cleared, index => index + 1).filter(n => n >= 1 && n <= CAMPAIGN_LEVELS);
  const state = read(id);
  const added = completed.filter(n => !state.completed.includes(n)).length;
  state.streak += added;
  save(id, { ...state, currentLevel, completed,
    highestLevel: Math.max(currentLevel, ...completed), lastPlayedAt: Date.now(),
    bestStreak: Math.max(state.bestStreak, state.streak) });
}

// Games report their own result. A chapter is never completed by logging text or by a menu transition.
export function createCampaign(id, { onChange, requested = new URLSearchParams(location.search).get('level') } = {}) {
  const state = read(id);
  const maxStage = Number.parseInt(id, 10) >= 21 ? 150 : CAMPAIGN_LEVELS;
  const valid = n => int(n) > 0 && int(n) <= maxStage;
  let stage = valid(requested) ? int(requested) : state.currentLevel;
  let stored = true;
  function emit() {
    if (stage <= CAMPAIGN_LEVELS) {
      state.currentLevel = stage;
      state.highestLevel = Math.max(state.highestLevel, stage);
    }
    state.lastPlayedAt = Date.now();
    stored = save(id, state);
    onChange?.(campaign.snapshot);
  }
  const campaign = {
    id,
    get stage() { return stage; },
    nextOpen() {
      if (stage > CAMPAIGN_LEVELS) return null;
      for (let step = 1; step < CAMPAIGN_LEVELS; step++) {
        const level = (stage - 1 + step) % CAMPAIGN_LEVELS + 1;
        if (!state.completed.includes(level)) return level;
      }
      return null;
    },
    get snapshot() {
      return { ...state, completed: [...state.completed], stage, stored, bonus: stage > CAMPAIGN_LEVELS };
    },
    // Save the destination before the browser fetches a new document. Closing
    // an embedded game can cancel that fetch, even after the selector changed.
    // Selection is neither an attempt nor a win in the still-running scene.
    rememberSelection(level) {
      if (!valid(level) || int(level) > CAMPAIGN_LEVELS) return false;
      const next = int(level);
      return save(id, { ...state, currentLevel: next, highestLevel: Math.max(state.highestLevel, next), lastPlayedAt: Date.now() });
    },
    start(level = stage) {
      if (!valid(level)) return;
      if (state.status === 'playing' && stage === level) return;
      stage = int(level);
      state.attempts++;
      state.status = 'playing';
      emit();
    },
    finish(won, level = stage) {
      if (!valid(level) || typeof won !== 'boolean' || int(level) !== stage) return false;
      if (state.status !== 'playing') return false;
      if (won) {
        if (stage <= CAMPAIGN_LEVELS && !state.completed.includes(stage)) {
          state.completed.push(stage);
          state.streak++;
          state.bestStreak = Math.max(state.bestStreak, state.streak);
          state.highestLevel = Math.max(state.highestLevel, Math.min(CAMPAIGN_LEVELS, stage + 1));
        }
        state.status = stage <= CAMPAIGN_LEVELS && state.completed.length === CAMPAIGN_LEVELS ? 'complete' : 'won';
      } else {
        state.status = 'lost';
        state.streak = 0;
      }
      emit();
      return true;
    }
  };
  emit();
  return campaign;
}
