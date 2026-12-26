/** Node-only harness. Exercise the same unbundled game logic as the site, without adding cheats to the player. */
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import * as arcade from '../public/games/stages/arcade.js';
import * as puzzles from '../public/games/stages/puzzles.js';
import * as progression from '../public/games/stages/progression.js';
export const games = new URL('../public/games/', import.meta.url);
export const catalog = [
  { id: '01-packing', title: '最后一件装得下吗？' },
  ...JSON.parse(readFileSync(new URL('catalog.json', games))),
];

const noop = () => {};
const graphic = new Proxy(
  {
    measureText: (text) => ({ width: String(text).length * 8 }),
    createLinearGradient: () => ({ addColorStop: noop }),
    createRadialGradient: () => ({ addColorStop: noop }),
  },
  { get: (obj, prop) => obj[prop] ?? noop }
);
const canvas = { getContext: () => graphic };
const viewport = () => ({
  windowWidth: 390,
  windowHeight: 750,
  screenWidth: 390,
  screenHeight: 750,
  pixelRatio: 1,
  safeArea: { top: 0, left: 0, right: 390, bottom: 750 },
});
import * as shells from '../public/games/stages/shells.js';
const nativeModules = { arcade, puzzles, shells, progression };
export function registerWorkshop(workshop) {
  nativeModules.workshop = workshop;
}

export function source(n) {
  return readFileSync(new URL(catalog[n - 1].id + '/game.js', games), 'utf8');
}

export function rules(n, expression) {
  const raw = source(n);
  const code = raw.slice(0, raw.lastIndexOf('// game.js')).replace(/^import .*$/gm, '');
  return new Function(code + '\nreturn ' + expression)();
}

export function probe(n, expression) {
  const imports = {};
  let body = source(n).replace(/^import \{ (.+?) \} from "\.\.\/stages\/(\w+)\.js";/gm, (_, list, mod) => {
    for (const name of list.split(', ')) {
      const [orig, alias = orig] = name.split(' as ');
      imports[alias] = nativeModules[mod][orig];
    }
    return '';
  });
  const exposed = 'tt.inspect = () => (' + expression + ');\n';
  if (n <= 10 || n === 17 || n === 27) {
    const at = body.lastIndexOf('})();');
    assert(at > 0);
    body = body.slice(0, at) + exposed + body.slice(at);
  } else body += '\n' + exposed;
  const build = new Function(
    'tt',
    'globalThis',
    'GameGlobal',
    'console',
    'requestAnimationFrame',
    'setTimeout',
    'performance',
    'Path2D',
    'Date',
    ...Object.keys(imports),
    body
  );
  return (level, { stageOrder = 2, storage } = {}) => {
    let now = 500;
    let pending, timer;
    let started = false;
    let stage = level;
    const results = [];
    const touches = {};
    const api = {
      get stage() {
        return stage;
      },
      startStage: (id = stage) => {
        stage = id;
        started = true;
      },
      finishStage: (won, id = stage) => {
        assert(started, 'result before stage start');
        results.push([won, id]);
      },
      createCanvas: () => canvas,
      getWindowInfo: viewport,
      getSystemInfoSync: viewport,
      getMenuButtonBoundingClientRect: () => ({}),
      onShow: noop,
      onHide: noop,
      onWindowResize: noop,
      onTouchStart: (handler) => {
        touches.start = handler;
      },
      onTouchEnd: (handler) => {
        touches.end = handler;
      },
      onTouchMove: (handler) => {
        touches.move = handler;
      },
      onTouchCancel: noop,
      stageOrder,
      getStorageSync: (key) => storage?.get(key) ?? '',
      setStorageSync: (key, value) => storage?.set(key, value),
      time: (t) => {
        now = t;
      },
      results,
      touches,
      timeout: () => {
        const cb = timer;
        timer = null;
        cb?.();
      },
      frame: (ms) => {
        now += ms;
        const cb = pending;
        pending = null;
        cb?.(now);
      },
    };
    build(
      api,
      {},
      {},
      { info: noop, log: noop, debug: noop, warn: noop },
      (cb) => {
        pending = cb;
        return 1;
      },
      (cb) => {
        timer = cb;
        return 1;
      },
      { now: () => now },
      class {},
      class extends Date {
        static now() {
          return now;
        }
      },
      ...Object.values(imports)
    );
    return api;
  };
}

export const levels = Array.from({ length: 120 }, (_, i) => i + 1);
export function verify(n, inspect, play, stages = levels) {
  const boot = probe(n, inspect);
  const seen = new Map();
  const results = [];
  for (const level of stages) {
    try {
      const game = boot(level);
      const layout = play(game.inspect(), game, level);
      assert.deepEqual(game.results, [[true, level]], 'exactly one clear for the selected stage');
      const key = JSON.stringify(layout);
      assert(key && !seen.has(key), 'duplicate playfield with ' + seen.get(key));
      seen.set(key, level);
      results.push(layout);
    } catch (error) {
      throw new Error(catalog[n - 1].id + ' #' + level + ': ' + error.message, { cause: error });
    }
  }
  console.log(catalog[n - 1].id, seen.size, 'different native stages cleared');
  return results;
}
