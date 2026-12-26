// Generate the optional catalogue from solved native states. It is never a source of game rules.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { games, catalog } from './game-probe.mjs';
import { CAMPAIGN_LEVELS } from '../public/games/campaign.js';
import { catchStage, rhythm, launch, memory } from '../public/games/stages/arcade.js';
import { circuit, rotate, water, merge } from '../public/games/stages/puzzles.js';
import './verify-progress.mjs';
import './verify-decisions.mjs';
import './verify-rhythm.mjs';
import './verify-motion.mjs';
import './verify-rail-kitchen.mjs';
import './verify-tea-chimes.mjs';
import './verify-slalom-solutions.mjs';
import './verify-reef-strategy.mjs';
import './verify-season-solutions.mjs';
import './verify-crossword.mjs';
import { packingRuns } from './verify-packing.mjs';
import { arcadeRuns } from './verify-arcade.mjs';
import { workshopRuns } from './verify-workshop.mjs';
import { nativeRuns } from './verify-native.mjs';

const runs = { 1: packingRuns, ...arcadeRuns, ...workshopRuns, ...nativeRuns };
const count = (a) => a.filter(Boolean).length;
const pressure = [];
function info(n, k, r) {
  // The last value is a within-game check on progression, not a cross-game difficulty score.
  switch (n) {
    case 1: {
      const [{ width: w, height: h }, blocks, pieces] = r;
      return [
        '装好全部 ' + pieces.length + ' 件货物',
        w + '×' + h + ' 车厢，' + blocks.length + ' 格障碍，' + count(pieces.map((p) => p[1])) + ' 件贴门',
        r,
        pieces.length,
      ];
    }
    case 2:
      return [
        '登上 ' + r.length + ' 层塔顶',
        '最窄平台 ' + Math.min(...r.map((f) => f.width)) + ' 像素',
        r.map((f) => [f.side, f.width, f.swing, f.period, f.curve, f.centerAt, f.beat]),
        r.length,
      ];
    case 3: {
      const g = catchStage(k);
      return [
        '接球得分达到 ' + g.goal + ' 分',
        g.roundMs / 1000 + ' 秒内避开 ' + count(r.map((x) => x.hazard)) + ' 个干扰块',
        r.map((o) => [o.lane, o.at, +o.hazard, o.from, o.bounce]),
        g.goal,
      ];
    }
    case 4: {
      const g = rhythm(k);
      return [
        r.length + ' 拍中有效命中 ' + g.target + ' 拍',
        '每次空拍扣 1 次命中，允许偏差 ' + g.window + ' 毫秒',
        r,
        g.target,
      ];
    }
    case 5: {
      const g = launch(k);
      return [
        '用 ' + g.attempts + ' 次机会依次命中三座花圃',
        count(g.arches) + ' 次有弧顶要求，花圃半宽 ' + g.bedHalfWidth + ' 像素',
        r,
        -g.bedHalfWidth,
      ];
    }
    case 6: {
      const g = memory(k);
      return [
        g.flipLimit + ' 次翻牌内找齐六对图案',
        ['固定牌位', '每行余牌右移', '每列余牌下移', '余牌右移与下移交替'][g.drift],
        [r, g.preview, g.delay, g.drift],
        -g.flipLimit,
      ];
    }
    case 7: {
      const g = circuit(k);
      return [
        g.moveLimit + ' 步内点亮三块招牌',
        '底边中央是电源，' +
          (g.counterclockwise.length ? g.counterclockwise.length + ' 个蓝色格逆时针转动' : '各格顺时针转动'),
        [r, g.counterclockwise],
        g.scramble.reduce((total, turns) => total + turns, 0),
      ];
    }
    case 8: {
      const g = rotate(k),
        links = g.links.filter((i) => i >= 0).length;
      return [g.moveLimit + ' 步内转正九块拼图', links + ' 个箭头带动邻块', r, links];
    }
    case 9: {
      const g = water(k);
      return [
        g.limit + ' 次调闸内完成精确分水',
        '目标水量依次为 ' + Object.values(g.target).join('、') + ' 份',
        r,
        count(Object.values(g.target)),
      ];
    }
    case 10: {
      const g = merge(k);
      return [g.moveLimit + ' 步内合成 ' + g.goal + ' 阶晶体', '初始 ' + count(r) + ' 颗晶体', r, count(r)];
    }
    case 11:
      return [
        r.limit + ' 拍内让两车到达对面车站',
        '侧线 ' + r.length + ' 格，东站红灯 ' + r.eastHold + ' 拍',
        r,
        r.last,
      ];
    case 12:
      return [
        r.limit + ' 层印出目标图案',
        r.stencils.length + ' 张镂空版，三种油墨',
        [r.stencils, r.target.map((c) => (c < 0 ? '.' : c)).join('')],
        r.limit,
      ];
    case 13:
      return [
        '两次称量内找出偏' + (r.light ? '轻' : '重') + '的一枚',
        r.shells.length + ' 枚贝壳，首称每盘 ' + r.firstLoad + ' 枚，满足 ' + r.clues.length + ' 条分组线索',
        [r.shells.length, r.clues, r.firstLoad],
        r.shells.length + r.clues.length,
      ];
    case 14:
      return ['穿过至少 ' + r.minimum + ' 道旗门并抵达终点', r.gates.length + ' 段河道，避开岸边和浅滩', r, r.minimum];
    case 15:
      return ['每条星线恰好描亮一次', r.stars.length + ' 颗星，' + r.edges.length + ' 条边', r, r.edges.length];
    case 16:
      return [
        '在 ' + r.limit + ' 次内量出 ' + r.target * 100 + ' 毫升茶水',
        '壶容量为 ' + r.capacity.map((n) => n * 100).join('、') + ' 毫升',
        r,
        r.limit,
      ];
    case 17:
      return [
        '按线索依次找到 ' + r.targets.length + ' 种生物',
        '找错 ' + r.chances + ' 次后结算',
        [r.places, r.flip, r.chances],
        r.targets.length,
      ];
    case 18:
      return ['挂好 ' + r.weights.length + ' 件吊坠并平衡力矩', r.closed.length + ' 个挂点封闭', r, r.closed.length];
    case 19:
      return [r.limit + ' 拍内交付至少 ' + r.goal + ' 单', r.tickets.length + ' 份订单各有时限', r, r.goal];
    case 20: {
      const min = r.order.reduce(
        (sum, good) =>
          sum + Math.min(...r.lots.filter((t) => t[0] === good).map(([, a, b]) => a + 2 + 4 * Math.floor((b - a) / 4))),
        0
      );
      return ['六轮拍卖内备齐三样货物', '可用 ' + r.budget + ' 枚贝币，比较同类拍品的加价上限', r, min - r.budget];
    }
    case 21:
      return [
        '顺向穿过全部 ' + count(r.map((p) => p.gate)) + ' 道旗门',
        count(r.map((p) => p.ice)) + ' 段冰面，' + count(r.map((p) => p.wind)) + ' 段侧风',
        r.map((p) => [p.length, +p.ice, p.wind, Number(!!p.gust), p.gate]),
        count(r.map((p) => p.gate)),
      ];
    case 22: {
      const boxes = r.field.replace(/[^$*]/g, '').length;
      return ['将 ' + boxes + ' 个纸箱推至印章处', r.width + '×' + r.field.length / r.width + ' 庭院', r, boxes];
    }
    case 23:
      return [
        '完成 ' + r.entries.length + ' 条交叉词语',
        r.givens.length + ' 个已知字',
        [r.entries.map((e) => e[1]), r.givens],
        r.entries.length,
      ];
    case 24:
      return [
        '在 ' + r.limit + ' 回合内把 ' + r.people.length + ' 名旅客送回码头',
        r.starts.length + ' 辆车共享每回合 ' + r.ap + ' 点行动力',
        r,
        r.people.length,
      ];
    case 25:
      return [
        '在第 ' + r.work.length + ' 天收市前备齐蔬菜订单',
        r.beds.length + ' 畦地，' + r.seeds.length + ' 种种子，' + r.wind.length + ' 天大风',
        r,
        r.seeds.length,
      ];
    case 26:
      return [
        '校准 ' + r.initial.length + ' 个音位',
        count(r.knobs) + ' 个可调旋钮，' + (r.relative ? '按相对音高校准' : '按原声校准'),
        [r.knobs, r.relative, r.deviations],
        count(r.knobs),
      ];
    case 27:
      return ['拾齐流萤并到达月门', '预判 ' + r.lamps.length + ' 束巡灯的移动方向', r, r.lamps.length];
    case 28:
      return [
        '拦截 ' + r.incoming.length + ' 汛漂浮物，漏出不超过 ' + r.allowance + ' 件',
        r.closed.length + ' 个保护点禁建，起始 ' + r.budget + ' 枚贝币',
        [r.pads, r.closed, r.incoming.map((w) => w.map((x) => [x.type, x.lane, x.speed, x.hp, x.at]))],
        r.incoming.flat().length,
      ];
    case 29:
      return [
        '依器谱修好 ' + r.target.length + ' 段陶坯并入窑',
        '各段允许偏差 ' + r.tolerance + '，稳定度至少 82',
        r,
        -r.tolerance,
      ];
    case 30:
      return [
        '用 ' + r.slots + ' 个指令槽按顺序送达 ' + r.stops.length + ' 个站点',
        r.loop ? '可将前 1 至 6 个动作压成重复段' : '使用前进、转弯和投递指令',
        r,
        r.stops.length,
      ];
    default:
      throw Error('Missing game ' + n);
  }
}

assert.equal(catalog.length, 30);
const rows = {};
let bonus = 0;
for (const [index, game] of catalog.entries()) {
  const n = index + 1,
    key = game.id;
  assert.equal(Number.parseInt(key, 10), n);
  assert.equal(runs[n].length, n >= 21 ? 150 : 120);
  if (n > 1) assert(existsSync(new URL(key + '/cover.webp', games)));
  bonus += runs[n].length - CAMPAIGN_LEVELS;
  const chapterLength = n < 21 ? 10 : [22, 23, 24, 27].includes(n) ? 25 : 15;
  const scores = [];
  const signatures = new Set();
  rows[key] = runs[n].slice(0, CAMPAIGN_LEVELS).map((r, i) => {
    const level = i + 1,
      code = String(level).padStart(3, '0');
    const [objective, modifier, layout, metric] = info(n, level, r);
    assert(Number.isFinite(metric));
    scores.push(metric);
    const layoutId = createHash('sha256').update(JSON.stringify(r)).digest('hex').slice(0, 20);
    assert(!signatures.has(layoutId));
    signatures.add(layoutId);
    return {
      id: key + '-' + code,
      level,
      chapter: Math.floor(i / chapterLength) + 1,
      name: game.title + ' · ' + code,
      objective,
      modifier,
      layoutId,
      layout,
    };
  });
  assert.equal(new Set(rows[key].map((r) => JSON.stringify(r.layout))).size, CAMPAIGN_LEVELS, key);
  const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
  assert(mean(scores.slice(0, 20)) < mean(scores.slice(-20)), key + ' needs a progression review');
  pressure.push(key);
}
// Check the actual map topology, independently of objectives and puzzle identifiers.
assert.equal(new Set(nativeRuns[26].map((r) => JSON.stringify([r.knobs, r.relative, r.deviations]))).size, 150);
assert.equal(new Set(nativeRuns[30].map((r) => JSON.stringify(r.rails))).size, 150);
assert.equal(new Set(nativeRuns[25].map((r) => JSON.stringify([r.work, r.wind, r.beds]))).size, 150);
const manifest = {
  version: 2,
  totalGames: catalog.length,
  levelsPerGame: CAMPAIGN_LEVELS,
  bonusLevels: bonus,
  games: rows,
};
const path = new URL('level-manifest.json', games);
const lines = Object.entries(rows).map(
  ([id, arr]) => '    "' + id + '": [\n' + arr.map((r) => '      ' + JSON.stringify(r)).join(',\n') + '\n    ]'
);
const json =
  JSON.stringify({ ...manifest, games: {} }, null, 2).replace(
    '"games": {}',
    () => '"games": {\n' + lines.join(',\n') + '\n  }'
  ) + '\n';
assert.deepEqual(JSON.parse(json), JSON.parse(JSON.stringify(manifest)));
if (process.argv.includes('--write')) writeFileSync(path, json);
assert.equal(
  readFileSync(path, 'utf8') === json,
  true,
  'Manifest is stale. Inspect stage changes, then run node scripts/verify-games.mjs --write'
);
const index = await import('../public/games/level-data.js');
assert.equal(index.TOTAL_LEVELS, CAMPAIGN_LEVELS);
assert.deepEqual(index.getGameLevels('unknown'), []);
for (const { id } of catalog) {
  assert.equal(index.getGameLevels(id).length, CAMPAIGN_LEVELS);
  assert.equal(index.getGameLevel(id, '120').layoutId, rows[id][119].layoutId);
}
console.log(
  catalog.length * CAMPAIGN_LEVELS,
  'core levels +',
  bonus,
  'bonus levels solved,',
  pressure.length,
  'progression checks passed'
);
