import { CAMPAIGN_LEVELS, createCampaign } from './campaign.js?selection=3';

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
    try { return JSON.parse(localStorage.getItem(storagePrefix + key)) ?? ''; } catch { return ''; }
  },
  setStorageSync(key, value) {
    try { localStorage.setItem(storagePrefix + key, JSON.stringify(value)); } catch {}
  },
  getAudioContext() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    return audio ??= new AudioContext();
  },
};
globalThis.GameGlobal = Object.create(null);

const hud = document.createElement('aside');
hud.className = 'campaign-hud';
hud.setAttribute('aria-label', '主线关卡');
hud.innerHTML = `
  <select data-campaign-select aria-label="选择主线关卡"></select>
  <div class="campaign-summary">
    <span data-campaign-progress></span>
    <span data-campaign-message role="status" aria-live="polite"></span>
    <progress data-campaign-bar max="120" value="0" aria-label="主线通关数"></progress>
  </div>
  <button type="button" data-campaign-retry>重载</button>
  <button type="button" data-campaign-next>下一关</button>
`;
main.insertBefore(hud, canvas);

const campaignSelect = hud.querySelector('[data-campaign-select]');
const campaignRetry = hud.querySelector('[data-campaign-retry]');
const campaignNext = hud.querySelector('[data-campaign-next]');
const campaignProgress = hud.querySelector('[data-campaign-progress]');
const campaignMessage = hud.querySelector('[data-campaign-message]');
const campaignBar = hud.querySelector('[data-campaign-bar]');
const options = [];
for (let chapter = 0; chapter < 12; chapter++) {
  const group = document.createElement('optgroup');
  group.label = `${chapter * 10 + 1}–${chapter * 10 + 10} 关`;
  for (let n = chapter * 10 + 1; n <= chapter * 10 + 10; n++) {
    options[n] = new Option(`第 ${n} 关`, String(n));
    group.append(options[n]);
  }
  campaignSelect.append(group);
}

let navigating = false;
function navigateToLevel(level) {
  navigating = true;
  const saved = campaign.rememberSelection(level);
  campaignMessage.textContent = saved ? '加载中…' : '进度仅本页有效';
  const url = new URL(window.location.href);
  url.searchParams.set('level', String(level));
  if (window.parent !== window) window.location.replace(url.href);
  else window.location.assign(url.href);
}

window.addEventListener('pageshow', event => {
  if (event.persisted && navigating) window.location.reload();
});

const campaign = createCampaign(id, {
  onChange(snapshot) {
    const { stage, completed, status: phase, streak, stored, bonus } = snapshot;
    globalThis.__portfolioCampaign = snapshot;
    hud.dataset.state = phase;
    const won = phase === 'won' || phase === 'complete';
    const cleared = new Set(completed);
    options.forEach((option, n) => { option.textContent = `第 ${n} 关${cleared.has(n) ? ' ✓' : ''}`; });
    campaignSelect.value = String(stage);
    campaignSelect.hidden = bonus;
    campaignProgress.textContent = bonus ? `加赛 ${stage - CAMPAIGN_LEVELS}` : `完成 ${completed.length}/${CAMPAIGN_LEVELS}`;
    campaignBar.value = completed.length;
    campaignMessage.textContent = !stored ? '进度仅本页有效'
      : phase === 'complete' ? '主线全通' : won ? '过关！' : phase === 'lost' ? '再试一次'
      : bonus ? '独立计分' : cleared.has(stage) ? '已通过' : streak ? `连胜 ${streak}` : phase === 'playing' ? '进行中' : '待开始';
    campaignRetry.textContent = bonus ? '回主线' : '重载';
    campaignRetry.title = bonus ? '返回主线第 120 关' : '重新加载当前关卡，保留已保存的进度';
    campaignNext.disabled = bonus || (!won && !cleared.has(stage)) || completed.length === CAMPAIGN_LEVELS;
    campaignNext.textContent = stage === CAMPAIGN_LEVELS && completed.length < CAMPAIGN_LEVELS ? '补关' : '下一关';
  }
});
Object.defineProperty(globalThis.tt, 'stage', { get: () => campaign.stage });
const stageOrder = campaign.snapshot.stageOrder;
if (stageOrder) {
  Object.defineProperty(tt, 'stageOrder', { value: stageOrder });
  tt.nextStage = () => campaign.nextOpen();
}
tt.startStage = level => {
  if (navigating) return;
  const previous = campaign.stage;
  campaign.start(level);
  if (campaign.stage !== previous) {
    const url = new URL(location.href);
    url.searchParams.set('level', String(campaign.stage));
    history.replaceState(history.state, '', url.href);
  }
};
tt.finishStage = (won, level) => !navigating && campaign.finish(won, level);
campaignSelect.addEventListener('change', () => navigateToLevel(Number(campaignSelect.value)));
campaignRetry.addEventListener('click', () => navigateToLevel(Math.min(CAMPAIGN_LEVELS, campaign.stage)));
campaignNext.addEventListener('click', () => {
  const next = stageOrder ? campaign.nextOpen() : campaign.stage === CAMPAIGN_LEVELS
    ? options.findIndex((option, i) => option && !campaign.snapshot.completed.includes(i))
    : campaign.stage + 1;
  if (next > 0 && next <= CAMPAIGN_LEVELS) navigateToLevel(next);
});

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
  dispatchPointer(event, 'start');
});

for (const [name, phase] of [['pointermove', 'move'], ['pointerup', 'end'], ['pointercancel', 'cancel'], ['lostpointercapture', 'cancel']]) {
  canvas.addEventListener(name, event => {
    if (activePointers.has(event.pointerId)) dispatchPointer(event, phase);
  });
}

new ResizeObserver(() => callbacks.resize.forEach(callback => callback(viewport()))).observe(canvas);

document.addEventListener('visibilitychange', () => {
  if (document.hidden) activePointers.clear();
  callbacks[document.hidden ? 'hide' : 'show'].forEach(callback => callback());
});

try {
  const game = new URL(`${id}/game.js`, import.meta.url);
  if (stageOrder) game.searchParams.set('order', '2');
  await import(game.href);
  status.hidden = true;
  document.body.dataset.gameReady = '';
} catch (error) {
  status.textContent = '游戏加载失败，刷新页面后再试。';
  console.error(error);
}
