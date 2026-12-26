import { CAMPAIGN_LEVELS, createCampaign } from './campaign.js';

const canvas = document.querySelector('#game-canvas');
const status = document.querySelector('#game-status');
const id = document.body.dataset.gameId;
const main = canvas?.parentElement;
const storagePrefix = `portfolio.game.${id}.`;

if (window.parent !== window) document.body.classList.add('embedded');

const callbacks = {
  start: new Set(), move: new Set(), end: new Set(), cancel: new Set(),
  resize: new Set(), show: new Set(), hide: new Set(),
};

function viewport() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  return {
    windowWidth: width, windowHeight: height,
    screenWidth: width, screenHeight: height,
    pixelRatio: Math.min(2, window.devicePixelRatio || 1),
    statusBarHeight: 0,
    safeArea: { left: 0, top: 0, right: width, bottom: height, width, height },
  };
}

let audio;
globalThis.tt = {
  createCanvas: () => canvas,
  getWindowInfo: viewport,
  getSystemInfoSync: viewport,
  getMenuButtonBoundingClientRect: () => ({}),
  onTouchStart: callback => callbacks.start.add(callback),
  onTouchMove: callback => callbacks.move.add(callback),
  onTouchEnd: callback => callbacks.end.add(callback),
  onTouchCancel: callback => callbacks.cancel.add(callback),
  onWindowResize: callback => callbacks.resize.add(callback),
  onShow: callback => callbacks.show.add(callback),
  onHide: callback => callbacks.hide.add(callback),
  getStorageSync(key) {
    const value = localStorage.getItem(storagePrefix + key);
    return value === null ? '' : JSON.parse(value);
  },
  setStorageSync(key, value) {
    localStorage.setItem(storagePrefix + key, JSON.stringify(value));
  },
  getAudioContext() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    return audio ??= new AudioContext();
  },
};
globalThis.GameGlobal = Object.create(null);

const campaignHud = document.createElement('aside');
campaignHud.className = 'campaign-hud';
campaignHud.setAttribute('aria-label', '120 关战役进度');
campaignHud.innerHTML = `
  <div class="campaign-hud__topline"><strong data-campaign-title>战役</strong><span data-campaign-level></span></div>
  <div class="campaign-hud__meta"><span data-campaign-chapter></span><span data-campaign-difficulty></span><span data-campaign-timer></span></div>
  <div class="campaign-hud__mission" data-campaign-mission></div>
  <div class="campaign-hud__rule" data-campaign-rule></div>
  <div class="campaign-hud__bar"><i data-campaign-bar></i></div>
  <div class="campaign-hud__footer"><span data-campaign-progress></span><span data-campaign-message role="status" aria-live="polite"></span></div>
  <div class="campaign-hud__actions">
    <label>关卡 <select data-campaign-select aria-label="选择已解锁关卡"></select></label>
    <button type="button" data-campaign-retry>重试</button>
    <button type="button" data-campaign-next>下一关</button>
  </div>
`;
main?.insertBefore(campaignHud, canvas);

const campaignTitle = campaignHud.querySelector('[data-campaign-title]');
const campaignLevel = campaignHud.querySelector('[data-campaign-level]');
const campaignChapter = campaignHud.querySelector('[data-campaign-chapter]');
const campaignDifficulty = campaignHud.querySelector('[data-campaign-difficulty]');
const campaignTimer = campaignHud.querySelector('[data-campaign-timer]');
const campaignMission = campaignHud.querySelector('[data-campaign-mission]');
const campaignRule = campaignHud.querySelector('[data-campaign-rule]');
const campaignBar = campaignHud.querySelector('[data-campaign-bar]');
const campaignProgress = campaignHud.querySelector('[data-campaign-progress]');
const campaignMessage = campaignHud.querySelector('[data-campaign-message]');
const campaignSelect = campaignHud.querySelector('[data-campaign-select]');
const campaignRetry = campaignHud.querySelector('[data-campaign-retry]');
const campaignNext = campaignHud.querySelector('[data-campaign-next]');
let campaignMessageTimer;
let campaign;

function navigateToLevel(level) {
  const url = new URL(window.location.href);
  url.searchParams.set('level', String(level));
  window.location.assign(url.href);
}

function renderCampaign(snapshot = campaign?.snapshot) {
  if (!snapshot) return;
  const { config, currentLevel, highestLevel, completed, streak, roundWins, status: campaignStatus } = snapshot;
  campaignTitle.textContent = config.gameLevel.name;
  campaignLevel.textContent = `${currentLevel} / ${CAMPAIGN_LEVELS}`;
  campaignChapter.textContent = `章节 ${config.chapter}/12`;
  campaignDifficulty.textContent = `${config.difficulty} · 强度 ${config.intensity.toFixed(1)}`;
  campaignTimer.textContent = campaignStatus === 'playing' ? `剩余 ${Math.ceil(campaign.timeRemaining)}s` : `限时 ${config.timeLimit}s`;
  campaignMission.textContent = `任务：${config.mission} · 回合 ${Math.min(roundWins, config.winsRequired)}/${config.winsRequired}`;
  campaignRule.textContent = `目标：${config.objective}`;
  campaignBar.style.width = `${Math.min(100, (completed / CAMPAIGN_LEVELS) * 100)}%`;
  campaignBar.setAttribute('aria-label', `已完成 ${completed} / ${CAMPAIGN_LEVELS} 关`);
  campaignBar.parentElement.title = `已完成 ${completed} / ${CAMPAIGN_LEVELS} 关`;
  campaignSelect.innerHTML = '';
  const unlocked = Math.min(CAMPAIGN_LEVELS, Math.max(1, highestLevel));
  for (let level = 1; level <= unlocked; level += 1) {
    const option = document.createElement('option');
    option.value = String(level);
    option.textContent = `第 ${level} 关`;
    option.selected = level === currentLevel;
    campaignSelect.append(option);
  }
  campaignProgress.textContent = `完成 ${completed}/${CAMPAIGN_LEVELS} · 连胜 ${streak}`;
  campaignNext.disabled = campaignStatus !== 'won' || currentLevel >= CAMPAIGN_LEVELS;
  campaignRetry.disabled = campaignStatus === 'playing';
  campaignHud.dataset.state = campaignStatus;
}

function showCampaignMessage(message) {
  if (!message) return;
  campaignMessage.textContent = message;
  clearTimeout(campaignMessageTimer);
  campaignMessageTimer = window.setTimeout(() => {
    campaignMessage.textContent = '';
  }, 5200);
}

campaign = createCampaign(id, {
  onChange(snapshot) {
    renderCampaign(snapshot);
    showCampaignMessage(snapshot.message);
  },
});
renderCampaign();
globalThis.__portfolioCampaign = campaign.snapshot;
globalThis.__PORTFOLIO_LEVEL = campaign.config.level;
globalThis.__PORTFOLIO_DIFFICULTY = campaign.config.intensity;
globalThis.__PORTFOLIO_LEVEL_CONFIG = campaign.config.gameLevel;

// Give procedural games a stable, level-specific layout without changing their rules.
let randomSeed = campaign.config.seed >>> 0;
Math.random = () => {
  randomSeed = (Math.imul(randomSeed, 1664525) + 1013904223) >>> 0;
  return randomSeed / 4294967296;
};

campaignSelect.addEventListener('change', () => navigateToLevel(Number(campaignSelect.value)));
campaignRetry.addEventListener('click', () => navigateToLevel(campaign.state.currentLevel));
campaignNext.addEventListener('click', () => navigateToLevel(Math.min(CAMPAIGN_LEVELS, campaign.state.currentLevel + 1)));

const activePointers = new Map();

function dispatchPointer(event, phase) {
  const rect = canvas.getBoundingClientRect();
  const x = event.clientX - rect.left;
  const y = event.clientY - rect.top;
  const touch = { identifier: event.pointerId, clientX: x, clientY: y, pageX: x, pageY: y, x, y };
  if (phase === 'end' || phase === 'cancel') activePointers.delete(event.pointerId);
  else activePointers.set(event.pointerId, touch);
  const detail = { changedTouches: [touch], touches: [...activePointers.values()], timeStamp: event.timeStamp };
  callbacks[phase].forEach(callback => callback(detail));
}

canvas.addEventListener('pointerdown', event => {
  if (event.button !== 0) return;
  event.preventDefault();
  canvas.setPointerCapture(event.pointerId);
  campaign.start();
  dispatchPointer(event, 'start');
});

for (const [name, phase] of [['pointermove', 'move'], ['pointerup', 'end'], ['pointercancel', 'cancel'], ['lostpointercapture', 'cancel']]) {
  canvas.addEventListener(name, event => {
    if (activePointers.has(event.pointerId)) dispatchPointer(event, phase);
  });
}

window.addEventListener('keydown', event => {
  if (!['INPUT', 'SELECT', 'BUTTON'].includes(document.activeElement?.tagName)) campaign.start();
});

new ResizeObserver(() => callbacks.resize.forEach(callback => callback(viewport()))).observe(canvas);

document.addEventListener('visibilitychange', () => {
  if (document.hidden) activePointers.clear();
  callbacks[document.hidden ? 'hide' : 'show'].forEach(callback => callback());
});

function readSignal(value, depth = 0) {
  if (depth > 4 || value === null || value === undefined) return null;
  if (typeof value === 'string') {
    const match = value.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        const parsed = JSON.parse(match[0]);
        return readSignal(parsed, depth + 1);
      } catch {
        // Continue with the plain text signal below.
      }
    }
    const normalized = value.toLowerCase();
    if (/\b(won|win|success|complete|finished|passed|victory)\b|胜利|通关|完成/.test(normalized)) return 'win';
    if (/\b(lost|lose|failed|gameover|timeout|wrecked|stuck)\b|失败|超时|卡死/.test(normalized)) return 'loss';
    return null;
  }
  if (typeof value !== 'object') return null;
  const positiveKeys = new Set(['passed', 'won', 'success', 'finished', 'complete', 'completed', 'finish', 'solved']);
  const negativeKeys = new Set(['failure', 'failed', 'lost', 'wrecked', 'stuck', 'timeout']);
  for (const [key, child] of Object.entries(value)) {
    const normalizedKey = key.toLowerCase();
    if (positiveKeys.has(normalizedKey) && child === true) return 'win';
    if (negativeKeys.has(normalizedKey) && child === true) return 'loss';
    if (['event', 'phase', 'status', 'result', 'outcome', 'screen', 'state', 'type'].includes(normalizedKey)) {
      const signal = readSignal(child, depth + 1);
      if (signal) return signal;
    }
    if (typeof child === 'object') {
      const signal = readSignal(child, depth + 1);
      if (signal) return signal;
    }
  }
  return null;
}

let lastSignal = '';
let lastSignalAt = 0;
function inspectConsole(args) {
  const signal = args.map((value) => readSignal(value)).find(Boolean);
  if (!signal) return;
  const now = Date.now();
  const key = `${signal}:${args.map(String).join('|').slice(0, 240)}`;
  if (key === lastSignal && now - lastSignalAt < 900) return;
  lastSignal = key;
  lastSignalAt = now;
  if (signal === 'win') campaign.handleWin('game-event');
  else campaign.handleLoss('game-event');
}

for (const method of ['log', 'info', 'debug']) {
  const original = console[method];
  if (typeof original !== 'function') continue;
  console[method] = (...args) => {
    original.apply(console, args);
    inspectConsole(args);
  };
}

window.setInterval(() => {
  campaign.tick();
  renderCampaign();
}, 500);

try {
  await import(new URL(`${id}/game.js`, import.meta.url).href);
  status.hidden = true;
  document.body.dataset.gameReady = '';
} catch (error) {
  status.textContent = '游戏加载失败，刷新页面后再试。';
  console.error(error);
}
