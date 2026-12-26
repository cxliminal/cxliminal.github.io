import { matches, shells, splits } from '../public/games/stages/shells.js';
// Real touch & rendering smoke checks. Use PLAYWRIGHT_MODULE to point to an existing Playwright installation.
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { catalog, games, probe } from './game-probe.mjs';
import { LEVELS } from '../public/games/01-packing/levels.mjs';
import { suggestMove } from '../public/games/01-packing/packing-assist.mjs';
import { footprint, boardSize } from '../public/games/01-packing/packing.mjs';
import { rotate, water, shareLeft } from '../public/games/stages/puzzles.js';

const { PLAYWRIGHT_MODULE, PW_BROWSER = 'chromium', PW_CHROME, GAMES_OUT } = process.env;
const playwright = await import(PLAYWRIGHT_MODULE || 'playwright');
if (GAMES_OUT) await mkdir(GAMES_OUT, { recursive: true });
const root = fileURLToPath(games);
const mime = {
  '.mjs': 'text/javascript',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.html': 'text/html',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
};
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/favicon.ico') {
      res.writeHead(204).end();
      return;
    }
    const file = resolve(root, decodeURIComponent(url.pathname).replace(/^\/games\//, ''));
    if (!file.startsWith(root.endsWith(sep) ? root : root + sep)) throw Error('invalid path');
    const data = await readFile(file);
    res.setHeader('Content-Type', mime[extname(file)] ?? 'application/octet-stream');
    res.end(data);
  } catch {
    res.writeHead(404).end();
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = 'http://127.0.0.1:' + server.address().port + '/games/';
const errors = [];
const covers = { 7: 197, 9: 230, 10: 218, 11: 141, 12: 105, 16: 274, 18: 164 };
const entry = {
  2: '开始攀登',
  3: '开始接球',
  4: '开始一局',
  6: '开始翻牌',
  8: '开始拼图',
  10: '开始挑战',
  11: '开始调度',
  12: '开始印制',
  13: '开始称量',
  14: '出发',
  15: '开始描星',
  16: '开始量茶',
  17: '开始观察',
  19: '点火开张',
  20: '进码头',
  21: '继续滑行',
  22: '领取本关运单',
  23: '开始填字',
  24: '开始救援',
  25: '开始耕作',
  26: '进入山谷',
  27: '提灯入园',
  28: '开始清理',
  30: '开始投递',
};
let browser;
try {
  browser = await playwright[PW_BROWSER].launch(
    PW_BROWSER === 'chromium' && PW_CHROME ? { executablePath: PW_CHROME } : {}
  );
  const context = await browser.newContext({
    viewport: { width: 390, height: 780 },
    deviceScaleFactor: 1,
    hasTouch: true,
    isMobile: PW_BROWSER !== 'firefox',
    locale: 'zh-CN',
  });
  // Read the painted label positions. Actions below are dispatched through the browser touchscreen only.
  await context.addInitScript(() => {
    const ctx = CanvasRenderingContext2D.prototype;
    const original = ctx.fillText;
    window.labels = new Map();
    ctx.fillText = function (text, x, y, ...rest) {
      const p = this.getTransform().transformPoint({ x, y });
      const extent = (this.measureText(text).width * this.getTransform().a) / 2;
      const dx = this.textAlign === 'right' ? -extent : this.textAlign === 'center' ? 0 : extent;
      if (this.canvas.id === 'game-canvas') window.labels.set(String(text), [p.x + dx, p.y]);
      return original.call(this, text, x, y, ...rest);
    };
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5500);
  page.on('pageerror', (e) => errors.push([page.url(), e.message]));
  page.on('response', (res) => {
    if (res.status() >= 400) errors.push([res.url(), res.status()]);
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push([page.url(), msg.text().slice(0, 200)]);
  });
  async function clearPacking() {
    const level = LEVELS[119];
    const { width, height } = boardSize(level);
    const readBoard = () =>
      page.evaluate(() => JSON.parse(localStorage.getItem('last-piece-campaign-v1:round:119')).round.states);
    const grid = page.locator('#grid');
    for (const piece of level.pieces) {
      const before = await readBoard();
      const move = suggestMove(level, before, piece.id);
      assert.equal(move?.type, 'place');
      await page.locator('.tray-slot[data-piece="' + piece.id + '"]').tap();
      const turns = (4 + move.placement.rotation - before[piece.id].rotation) % 4;
      for (let i = 0; i < turns; i++) await page.locator('#rotate').tap();
      const [[x, y]] = footprint(piece, move.placement);
      await grid.scrollIntoViewIfNeeded();
      const b = await grid.boundingBox();
      await page.touchscreen.tap(b.x + ((x + 0.5) * b.width) / width, b.y + ((y + 0.5) * b.height) / height);
      assert.deepEqual((await readBoard())[piece.id], move.placement);
    }
    await page.locator('#win[open]').waitFor();
    assert.deepEqual(
      await page.evaluate(() => JSON.parse(localStorage.getItem('portfolio.campaign.01-packing')).completed),
      [120]
    );
    await page.locator('#next-level').tap();
    await page.locator('body[data-level="1"]').waitFor();
  }
  async function painted(text) {
    const match = await page.evaluate((key) => {
      const c = document.querySelector('canvas');
      const b = c.getBoundingClientRect();
      const entry = window.labels.has(key) ? [key, window.labels.get(key)] : [...window.labels.entries()].find(([s]) => s.startsWith(key));
      if (!entry) return null;
      const [x, y] = entry[1];
      return [b.x + (x * b.width) / c.width, b.y + (y * b.height) / c.height];
    }, text);
    if (!match)
      throw Error('missing ' + text + ' in ' + (await page.evaluate(() => [...labels.keys()].slice(-10).join('|'))));
    await page.touchscreen.tap(...match);
  }
  // A selected stage must survive cancelling an in-flight document load.
  const quickExit = await context.newPage();
  await quickExit.goto(base + '02-tower/index.html?level=1');
  await quickExit.locator('body[data-game-ready]').waitFor();
  await quickExit.route('**/02-tower/index.html?level=87', route => route.abort());
  const savedLevel = await quickExit.locator('[data-campaign-select]').evaluate(select => {
    select.value = '87';
    select.dispatchEvent(new Event('change', { bubbles: true }));
    return JSON.parse(localStorage.getItem('portfolio.campaign.02-tower')).currentLevel;
  });
  assert.equal(savedLevel, 87);
  await quickExit.close();

  async function capture(n, item) {
    if (!GAMES_OUT || PW_BROWSER !== 'chromium' || !covers[n]) return;
    const data = await page.evaluate((y) => {
      const live = document.getElementById('game-canvas');
      const cover = document.createElement('canvas');
      cover.width = 390;
      cover.height = 244;
      cover.getContext('2d').drawImage(live, 0, -y);
      return cover.toDataURL('image/webp', 0.92).split(',')[1];
    }, covers[n]);
    await writeFile(join(GAMES_OUT, item.id + '.webp'), Buffer.from(data, 'base64'));
  }
  async function clearCrossword() {
    const game = probe(23, 'game')(120).inspect();
    game.action('continue');
    const { cells, givens } = game.state.puzzle;
    const tap = async (type, arg) => {
      const xy = await page.evaluate(({ type, arg }) => {
        const canvas = document.getElementById('game-canvas').getBoundingClientRect();
        const control = globalThis.__wordAtlas.read().controls.find(c => c.type === type && (arg == null || c.arg === arg));
        if (!control) throw Error('No crossword control for ' + type + ' / ' + arg);
        return [canvas.x + control.x, canvas.y + control.y];
      }, { type, arg });
      await page.touchscreen.tap(...xy);
    };
    const keys = Object.keys(cells).filter(k => !givens.includes(k));
    for (const [index, key] of keys.entries()) {
      if (index === 1) {
        await page.reload();
        await page.waitForSelector('body[data-game-ready]');
        await settled();
        await tap('continue');
        const first = await page.evaluate(k => globalThis.__wordAtlas.read().values[k], keys[0]);
        assert.equal(first, cells[keys[0]].answer);
      }
      await tap('cell', key);
      await tap('letter', cells[key].answer);
    }
    await tap('check');
    assert.equal(await page.evaluate(() => globalThis.__wordAtlas.read().screen), 'result');
  }
  async function clearRotation() {
    const b = await page.locator('canvas').boundingBox();
    const scale = Math.min(b.width / 390, (b.height - 22) / 642);
    const x = b.x + (b.width - 390 * scale) / 2,
      y = b.y + 14 + (b.height - 22 - 642 * scale) * 0.42;
    const { angles, links } = rotate(120);
    for (let i = 0; i < 9; i++) {
      const turns = (4 - angles[i]) % 4;
      for (let j = 0; j < turns; j++) {
        await page.touchscreen.tap(x + (79 + (i % 3) * 116) * scale, y + (275 + Math.floor(i / 3) * 116) * scale);
        if (links[i] >= 0) angles[links[i]] = (angles[links[i]] + 1) % 4;
      }
    }
  }
  async function clearShells() {
    // Find a feasible grouping without consulting the unusual shell's identity.
    const { shells: ids, clues } = shells(120);
    const plan = [...splits(ids.length)].find(p=>clues.every(clue=>matches(clue,p)));
    let possible = ids;
    for (let turn=0; turn<2; turn++) {
      const left = turn ? [possible[0]] : ids.filter(id=>plan[id]==='left');
      const right = turn ? [possible[1]] : ids.filter(id=>plan[id]==='right');
      if (turn) await painted('清盘，再称一次');
      for (const id of left) await painted(id);
      await painted('右盘');
      for (const id of right) await painted(id);
      await page.evaluate(()=>{ for(const key of labels.keys()) if(key.includes('贝壳在')) labels.delete(key) });
      await painted('称量');
      const clue = await page.evaluate(()=>[...labels.keys()].find(key=>key.includes('贝壳在')));
      assert(clue,'missing weighing');
      possible = clue.includes('在左盘') ? left : clue.includes('在右盘') ? right :
        possible.filter(id=>!left.includes(id) && !right.includes(id));
    }
    assert.equal(possible.length,1);
    await painted('指认偏');
    await painted(possible[0]);
    await painted('确认指认');
  }
  async function clearWater() {
    const b = await page.locator('canvas').boundingBox();
    const { controls, gates, progress } = await page.evaluate(() => GameGlobal.__waterProbe());
    const initial = Object.values(gates);
    const { ratios, target, supply, limit, reserve } = water(120);
    const modes = ['left', 'right', 'split'];
    const tap = ({ x, y }) => page.touchscreen.tap(b.x + x, b.y + y);
    for (let c = 0; c < 81; c++) {
      const v = initial.map((_, i) => Math.floor(c / 3 ** i) % 3);
      const left = (n, i) => (v[i] === 0 ? n : v[i] === 1 ? 0 : shareLeft(n, ratios[i]));
      const a = left(supply, 0),
        reed = left(a, 1),
        sand = supply - a - left(supply - a, 2);
      const common = supply - sand - reed,
        jade = left(common, 3);
      if (
        target.reed !== reed + reserve.reed ||
        target.sand !== sand + reserve.sand ||
        target.jade !== jade + reserve.jade
      )
        continue;
      const turns = v.map((t, i) => (t - modes.indexOf(initial[i]) + 3) % 3);
      if (turns.reduce((a, b) => a + b, 0) + progress.turns > limit) continue;
      for (let i = 0; i < 4; i++) for (let j = 0; j < turns[i]; j++) await tap(controls['gate' + (i + 1)]);
      await tap(controls.main);
      await page.waitForFunction(() => GameGlobal.__waterProbe().phase === 'won', null, { timeout: 6500 });
      return;
    }
    assert.fail('no water route');
  }
  const settled = () =>
    page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => r()))));
  async function checkSize() {
    const result = await page.evaluate(() => {
      const c = document.querySelector('canvas'),
        h = document.querySelector('.campaign-hud');
      const b = c.getBoundingClientRect(),
        bar = h.getBoundingClientRect();
      const ctx = c.getContext('2d');
      const px = ctx.getImageData(0, 0, c.width, c.height).data;
      let opaque = 0;
      const colors = new Set();
      for (let i = 0; i < px.length; i += 388)
        if (px[i + 3]) {
          opaque++;
          colors.add(px[i] * 65536 + px[i + 1] * 256 + px[i + 2]);
        }
      return {
        wide: document.body.scrollWidth > innerWidth,
        overlap: b.y < bar.bottom - 1 || b.bottom > innerHeight + 1,
        width: b.width,
        height: b.height,
        opaque,
        colors: colors.size,
      };
    });
    assert(!result.wide && !result.overlap && result.opaque > 100 && result.colors > 6, JSON.stringify(result));
  }
  const shot = async (file) => {
    if (GAMES_OUT) await page.screenshot({ path: join(GAMES_OUT, file + '.png') });
  };
  for (const [i, item] of catalog.entries()) {
    const n = i + 1;
    try {
      const target = base + item.id + '/index.html';
      await page.goto(target + '?level=1');
      if (n === 1) {
        await page.locator('body[data-level="1"]').waitFor({ timeout: 4000 });
        await page.locator('#open-level-chooser').tap();
        await page.locator('#level-chooser select').selectOption('11');
        await page.locator('#level-nav button').last().tap();
        await page.locator('body[data-level="120"]').waitFor({ timeout: 4000 });
        await page.locator('#rotate').tap();
        const save = await page.evaluate(() => localStorage.getItem('last-piece-campaign-v1:round:119'));
        assert(save);
        await page.goto(target);
        await page.locator('body[data-level="120"]').waitFor({ timeout: 4000 });
        assert.equal(await page.evaluate(() => localStorage.getItem('last-piece-campaign-v1:round:119')), save);
      } else {
        await page.waitForSelector('body[data-game-ready]', { timeout: 4000 });
        await settled();
        await checkSize();
        assert.equal(await page.locator('[data-campaign-select] option').count(), 120);
        await page.locator('[data-campaign-select]').selectOption('120');
        await page.waitForURL('**?level=120');
        await page.waitForSelector('body[data-game-ready]', { timeout: 4000 });
        await settled();
        await checkSize();
        assert.equal(await page.evaluate(() => tt.stage), 120);
        if (entry[n]) await painted(entry[n]);
        if (n === 5 || n === 9) {
          const p = await page.evaluate((n) => {
            const b = document.querySelector('canvas').getBoundingClientRect();
            const pos = n === 5 ? GameGlobal.__launchProbe().points.seed : GameGlobal.__waterProbe().controls.gate1;
            return [b.x + pos.x, b.y + pos.y];
          }, n);
          await page.touchscreen.tap(...p);
        }
        await settled();
        const state = await page.evaluate(() => globalThis.__portfolioCampaign);
        assert.equal(state.status, 'playing');
        assert.equal(state.stage, 120);
        assert.equal(state.completed.length, 0);
      }
      await shot(item.id);
      await capture(n, item);
      if (n === 1) {
        const checkPackingSize = async () => {
          const metrics = await page.evaluate(() => {
            const board = document.querySelector('#grid').getBoundingClientRect();
            const tray = document.querySelector('#tray').getBoundingClientRect();
            const actions = document.querySelector('.actions').getBoundingClientRect();
            return {
              width: document.documentElement.scrollWidth,
              available: innerWidth,
              playable: board.bottom <= tray.top && tray.bottom <= actions.top && actions.bottom - board.top <= innerHeight,
            };
          });
          assert(metrics.playable && metrics.width <= metrics.available, JSON.stringify(metrics));
        };
        await checkPackingSize();
        await page.setViewportSize({ width: 320, height: 568 });
        await settled();
        await checkPackingSize();
        await shot(item.id + '-small');
        await page.setViewportSize({ width: 390, height: 780 });
        await settled();
        await clearPacking();
      }
      if (n === 7) {
        const p = await page.evaluate(() => {
          const r = __gameAutomation__.getState().board,
            b = document.querySelector('canvas').getBoundingClientRect();
          return [b.x + r.x + r.width * 0.1, b.y + r.y + r.height * 0.1];
        });
        await page.touchscreen.tap(...p);
        assert.equal(await page.evaluate(() => __gameAutomation__.getState().moves), 1);
      }
      if (n === 18) {
        await painted('月牙');
        await settled();
        assert(await page.evaluate(() => [...labels.keys()].some((s) => s.startsWith('已选月牙'))));
      }
      if (n === 29) {
        await painted('入窑烧制');
        const s = await page.evaluate(() => __portfolioCampaign);
        assert.equal(s.status, 'lost');
        assert.deepEqual(s.completed, []);
        assert(await page.locator('[data-campaign-next]').isDisabled());
      }
      if (n === 8 || n === 9 || n === 13 || n === 23) {
        if (n === 8) await clearRotation();
        else if (n === 9) await clearWater();
        else if (n === 13) await clearShells();
        else await clearCrossword();
        const s = await page.evaluate(() => __portfolioCampaign);
        assert.equal(s.status, 'won');
        assert.deepEqual(s.completed, [120]);
        assert(await page.locator('[data-campaign-next]').isEnabled());
        await shot(item.id + '-cleared');
      }
      if (n > 1) {
        await page.setViewportSize({ width: 320, height: 568 });
        await settled();
        await checkSize();
        await page.setViewportSize({ width: 390, height: 780 });
        await settled();
        await page.goto(target);
        await page.waitForSelector('body[data-game-ready]', { timeout: 4000 });
        assert.equal(await page.evaluate(() => tt.stage), 120);
        if (n === 8 || n === 9 || n === 13 || n === 23) {
          assert.deepEqual(await page.evaluate(() => __portfolioCampaign.completed), [120]);
          await page.locator('[data-campaign-next]').tap();
          await page.waitForURL('**?level=1');
          await page.waitForSelector('body[data-game-ready]', { timeout: 4000 });
          assert.equal(await page.evaluate(() => tt.stage), 1);
        }
        if (n >= 21) {
          await page.goto(target + '?level=150');
          await page.waitForSelector('body[data-game-ready]', { timeout: 4000 });
          assert.equal(await page.evaluate(() => tt.stage), 150);
          assert(await page.locator('[data-campaign-select]').isHidden());
        }
      }
      console.log(item.id, 'selection, touch, resume OK');
    } catch (e) {
      errors.push([item.id, e.message.slice(0, 230)]);
      console.error(item.id, e.message.slice(0, 230));
      await shot('err-' + item.id);
      await page.setViewportSize({ width: 390, height: 780 });
    }
  }
  await context.close();
} finally {
  await browser?.close();
  server.close();
}
assert.deepEqual(errors, []);
console.log(PW_BROWSER, '30 games checked at 390×780 and 320×568.');
