import { getGameLevel, TOTAL_LEVELS } from './level-data.js';

export const CAMPAIGN_LEVELS = TOTAL_LEVELS;

const STORAGE_PREFIX = 'portfolio.campaign.';
const CHAPTERS = [
  '初见手感',
  '节奏成形',
  '读秒与预判',
  '空间意识',
  '组合操作',
  '反应进阶',
  '资源取舍',
  '连续决策',
  '极限路线',
  '大师试炼',
  '变式挑战',
  '终局长线',
];
const DIFFICULTIES = [
  [20, '热身'],
  [40, '进阶'],
  [60, '挑战'],
  [80, '高压'],
  [100, '专家'],
  [110, '大师'],
  [CAMPAIGN_LEVELS, '终极'],
];

function clampLevel(level) {
  const numeric = Number(level);
  return Number.isFinite(numeric)
    ? Math.min(CAMPAIGN_LEVELS, Math.max(1, Math.floor(numeric)))
    : 1;
}

export function levelConfig(level, gameId = '02-tower') {
  const currentLevel = clampLevel(level);
  const chapterIndex = Math.floor((currentLevel - 1) / 10);
  const difficulty = DIFFICULTIES.find(([lastLevel]) => currentLevel <= lastLevel)?.[1] ?? '终极';
  const winsRequired = currentLevel <= 40 ? 1 : currentLevel <= 80 ? 2 : currentLevel <= 110 ? 3 : 4;
  const baseTimeLimit = Math.round(150 - ((currentLevel - 1) / (CAMPAIGN_LEVELS - 1)) * 72);
  const intensity = Number((1 + ((currentLevel - 1) / (CAMPAIGN_LEVELS - 1)) * 2.4).toFixed(2));
  const gameLevel = getGameLevel(gameId, currentLevel);
  return {
    level: currentLevel,
    chapter: chapterIndex + 1,
    chapterName: CHAPTERS[chapterIndex],
    difficulty,
    winsRequired,
    timeLimit: Math.round(baseTimeLimit * gameLevel.timeMultiplier),
    intensity,
    gameLevel,
    mission: gameLevel.mission,
    objective: gameLevel.objective,
    modifier: gameLevel.modifier,
    seed: gameLevel.seed,
  };
}

function freshState(level = 1) {
  const currentLevel = clampLevel(level);
  return {
    currentLevel,
    highestLevel: currentLevel,
    completed: [],
    attempts: 0,
    streak: 0,
    bestStreak: 0,
    roundWins: 0,
    status: 'idle',
    startedAt: 0,
    lastPlayedAt: 0,
  };
}

function readState(id) {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_PREFIX + id) || 'null');
    if (!saved || typeof saved !== 'object') return freshState();
    const completed = Array.isArray(saved.completed)
      ? [...new Set(saved.completed.map(Number).filter((level) => Number.isInteger(level) && level >= 1 && level <= CAMPAIGN_LEVELS))].sort((a, b) => a - b)
      : [];
    const highestLevel = Math.min(CAMPAIGN_LEVELS, Math.max(1, Number(saved.highestLevel) || 1));
    return {
      currentLevel: clampLevel(saved.currentLevel || highestLevel),
      highestLevel,
      completed,
      attempts: Math.max(0, Number(saved.attempts) || 0),
      streak: Math.max(0, Number(saved.streak) || 0),
      bestStreak: Math.max(0, Number(saved.bestStreak) || 0),
      roundWins: Math.max(0, Number(saved.roundWins) || 0),
      status: ['idle', 'playing', 'won', 'lost', 'complete'].includes(saved.status) ? saved.status : 'idle',
      startedAt: Number(saved.startedAt) || 0,
      lastPlayedAt: Number(saved.lastPlayedAt) || 0,
    };
  } catch {
    return freshState();
  }
}

function persist(id, state) {
  try {
    localStorage.setItem(STORAGE_PREFIX + id, JSON.stringify(state));
  } catch {
    // Gameplay remains available when local storage is blocked or full.
  }
}

function cloneState(state) {
  return { ...state, completed: [...state.completed] };
}

export function getCampaignSummary(id) {
  const state = readState(id);
  return {
    currentLevel: state.currentLevel,
    highestLevel: state.highestLevel,
    completed: state.completed.length,
    streak: state.streak,
    bestStreak: state.bestStreak,
  };
}

export function createCampaign(id, { onChange } = {}) {
  const requestedLevel = new URLSearchParams(window.location.search).get('level');
  const state = readState(id);
  const storedLevel = state.currentLevel;
  state.currentLevel = Math.min(CAMPAIGN_LEVELS, Math.max(1, Math.min(clampLevel(requestedLevel || state.currentLevel), state.highestLevel + 1)));
  if (state.currentLevel !== storedLevel) state.roundWins = 0;
  state.status = 'idle';
  let signalCooldownUntil = 0;

  const campaign = {
    id,
    state,
    get config() {
      return levelConfig(state.currentLevel, id);
    },
    get snapshot() {
      return { ...cloneState(state), config: levelConfig(state.currentLevel, id) };
    },
    get timeRemaining() {
      const config = levelConfig(state.currentLevel, id);
      if (!state.startedAt || state.status !== 'playing') return config.timeLimit;
      return Math.max(0, config.timeLimit - (Date.now() - state.startedAt) / 1000);
    },
    emit() {
      persist(id, state);
      onChange?.(campaign.snapshot);
    },
    start() {
      if (state.status === 'playing') return;
      if (state.status === 'complete' || (state.status === 'won' && state.roundWins >= levelConfig(state.currentLevel, id).winsRequired)) return;
      state.status = 'playing';
      state.attempts += 1;
      state.startedAt = Date.now();
      state.lastPlayedAt = state.startedAt;
      campaign.emit();
    },
    handleWin(source = 'game') {
      const now = Date.now();
      const config = levelConfig(state.currentLevel, id);
      if (now < signalCooldownUntil || state.status === 'complete' || (state.status === 'won' && state.roundWins >= config.winsRequired)) return false;
      signalCooldownUntil = now + 850;
      if (state.status !== 'playing') campaign.start();
      state.roundWins += 1;
      if (state.roundWins < config.winsRequired) {
        state.status = 'won';
        campaign.emit();
        onChange?.({ ...campaign.snapshot, message: `回合达成 ${state.roundWins}/${config.winsRequired}，再完成一次即可过关。`, source });
        return false;
      }
      state.status = state.currentLevel === CAMPAIGN_LEVELS ? 'complete' : 'won';
      if (!state.completed.includes(state.currentLevel)) state.completed.push(state.currentLevel);
      state.completed.sort((a, b) => a - b);
      state.highestLevel = Math.max(state.highestLevel, Math.min(CAMPAIGN_LEVELS, state.currentLevel + 1));
      state.streak += 1;
      state.bestStreak = Math.max(state.bestStreak, state.streak);
      state.lastPlayedAt = now;
      campaign.emit();
      return true;
    },
    handleLoss(source = 'game') {
      if (state.status === 'won' || state.status === 'complete') return;
      state.status = 'lost';
      state.streak = 0;
      state.roundWins = 0;
      state.lastPlayedAt = Date.now();
      campaign.emit();
      onChange?.({ ...campaign.snapshot, message: source === 'timeout' ? '时间到，调整策略后再试一次。' : '这一回合没过关，再试一次。', source });
    },
    tick() {
      if (state.status === 'playing' && campaign.timeRemaining <= 0) campaign.handleLoss('timeout');
    },
  };

  campaign.emit();
  return campaign;
}
