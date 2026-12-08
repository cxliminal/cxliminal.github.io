const canvas = document.querySelector('#game-canvas');
const status = document.querySelector('#game-status');
const id = document.body.dataset.gameId;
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
  await import(new URL(`${id}/game.js`, import.meta.url).href);
  status.hidden = true;
  document.body.dataset.gameReady = '';
} catch (error) {
  status.textContent = '游戏加载失败，刷新页面后再试。';
  console.error(error);
}
