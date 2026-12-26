import { selections } from './decisions.js';
import { newPattern, uniqueStages } from './graph-pattern.js';
import { stream, series } from './random.js';
import { railways } from './railways.js';
import { teas } from './teas.js';
import { chimes } from './chimes.js';
import { orders } from './orders.js';

export function trainStages() {
  const names = ['雾岭', '溪桥', '溪谷', '临江', '北坡', '鸣山', '古道', '松林', '夜渡', '高峰', '岔口', '归站'];
  return railways.map(([last, a, b, length, x, y, eastHold, limit], i) => ({
    name: names[Math.floor(i / 10)] + '线',
    last,
    gates: [a, b],
    length,
    starts: [x, y],
    eastHold,
    limit,
    briefing: eastHold
      ? `东站封锁 ${eastHold} 拍，别让橙车堵住出口。`
      : x > a
        ? '橙车已过西岔口，留意蓝车的绕行机会。'
        : y < b
          ? '蓝车已过东岔口，看看哪辆车还能绕行。'
          : `主线第 ${a} 和 ${b} 格有岔口，侧线有 ${length} 格。`,
  }));
}

export function printStage(level, variant = selections[12]?.[level - 1] ?? 0) {
  const { next, shuffle } = stream(12, level + variant * 131);
  const count = level <= 8 ? 2 : level <= 52 ? 3 : 4;
  const shapes = [
    ['日轮', (x, y) => x * x + y * y <= 1],
    ['山脊', (x, y) => Math.abs(x) <= (y + 1) / 2],
    ['浪花', (x, y) => Math.abs(y - 0.35 * Math.cos(4 * x)) < 0.48],
    ['栅栏', (x, y) => Math.cos(10 * x) > -0.3],
    ['花瓣', (x, y) => Math.hypot(x, y) < 0.78 + 0.21 * Math.cos(5 * Math.atan2(y, x))],
    ['信笺', (x, y) => Math.abs(x) + Math.abs(y) <= 1.2],
    ['小窗', (x, y) => Math.max(Math.abs(x), Math.abs(y)) >= 0.6 || Math.abs(x) < 0.15],
    ['云层', (x, y) => Math.hypot(x + 0.39, y) < 0.59 || Math.hypot(x - 0.35, y + 0.25) < 0.61],
    ['新月', (x, y) => x * x + y * y <= 1 && Math.hypot(x - 0.46, y + 0.19) > 0.88],
    [
      '松针',
      (x, y) =>
        Math.abs(x) < 0.1 ||
        Math.abs(y + 0.75 * Math.abs(x)) < 0.19 ||
        Math.abs(y - 0.69 + 0.75 * Math.abs(x)) < 0.19,
    ],
  ];
  for (let attempt = 0; attempt < 100; attempt++) {
    const plates = shuffle(shapes)
      .slice(0, count + Number(level > 24 && count < 4))
      .map(([name, test], i) => {
        const cx = 4 + next(8),
          cy = 4 + next(8),
          w = 3 + next(4),
          h = 3 + next(4),
          turn = next(4);
        const cells = [];
        for (let j = 0; j < 256; j++) {
          let x = ((j % 16) + 0.5 - cx) / w,
            y = (Math.floor(j / 16) + 0.5 - cy) / h;
          for (let t = 0; t < turn; t++) [x, y] = [-y, x];
          if (Math.abs(x) <= 1 && Math.abs(y) <= 1 && test(x, y)) cells.push(j);
        }
        return { name, cells };
      });
    const indices = shuffle(series(plates.length, (i) => i)).slice(0, count);
    const inks = shuffle([0, 1, 2]);
    const target = Array(256).fill(-1);
    const visible = Array(256).fill(-1);
    let overlaps = 0;
    for (const [step, p] of indices.entries()) {
      for (const i of plates[p].cells) {
        if (visible[i] >= 0 && target[i] !== inks[step % 3]) overlaps++;
        target[i] = inks[step % 3];
        visible[i] = p;
      }
    }
    if (indices.some((p) => visible.filter((i) => i === p).length < 4) || overlaps < Math.floor(level / 12)) continue;
    return {
      name: indices
        .map((i) => plates[i].name)
        .slice(0, 2)
        .join('与'),
      plates,
      limit: count,
      target,
    };
  }
  throw Error('Missing stencil composition ' + level);
}

export { shells } from './shells.js';

export function riverStage(level, variant = selections[14]?.[level - 1] ?? 0) {
  const { next, pick } = stream(14, level + variant * 131);
  const count = 4 + Math.floor((level - 1) / 20);
  const names = ['柳渡', '浅湾', '苇汊', '石滩', '竹溪', '双桥', '西峡', '云潭', '归湾'];
  let x = 50;
  const reaches = series(count, (i) => {
    const flow = (next(2) ? 1 : -1) * (5 + next(8 + Math.floor(level / 9)));
    const direction = pick([-1, 0, 1].filter((p) => x + flow + 24 * p >= 20 && x + flow + 24 * p <= 80));
    const delta = flow + 24 * direction;
    const width = 12 - Math.floor(level / 16);
    const gate = [x + delta + next(5) - 2, width];
    const shoals = [];
    for (let j = 0; j < 1 + Math.floor((level - 1) / 41); j++) {
      const near = 0.24 + j * 0.22 + next(5) / 100,
        far = near + 0.14;
      const r = 5 + next(5);
      const lo = Math.min(x + delta * near, x + delta * far),
        hi = Math.max(x + delta * near, x + delta * far);
      const choices = series(75, (k) => k + 13).filter((c) => c + r + 4 < lo || c - r - 4 > hi);
      const c = pick(choices);
      if (c !== undefined) shoals.push([c, r, near, far]);
    }
    x += delta;
    return { name: names[i], flow, gate, shoals };
  });
  return { reaches, minimum: count - Math.max(0, 2 - Math.floor(level / 40)) };
}

export const chart = uniqueStages((level, seen) => {
  const { next, pick, shuffle } = stream(15, level);
  const tone = pick(['#85ebff', '#91eacd', '#f9bf9b', '#baa5fa', '#ecadce']);
  const side = level < 30 ? 3 : 4;
  const total = 6 + Math.floor(Math.sqrt((level - 1) * 2));
  const distance = (a, b) =>
    Math.max(Math.abs((a % side) - (b % side)), Math.abs(Math.floor(a / side) - Math.floor(b / side)));
  const vertices = series(side * side, (i) => i);
  const pair = (a, b) => Math.min(a, b) + ',' + Math.max(a, b);
  for (let attempt = 0; attempt < 150; attempt++) {
    const edges = [];
    const used = new Set();
    let current = pick(vertices);
    for (let i = 0; i < total; i++) {
      const fresh = vertices.filter((j) => distance(current, j) === 1 && !used.has(pair(current, j)));
      if (!fresh.length) break;
      const nextStar = pick(fresh);
      edges.push([current, nextStar]);
      used.add(pair(current, nextStar));
      current = nextStar;
    }
    const ids = shuffle([...new Set(edges.flat())]);
    if (edges.length !== total || ids.length < Math.min(13, 5 + Math.floor(level / 15))) continue;
    // The golden star is a hint. Any start is legal, so compare the whole unrooted graph.
    const lines = edges.map(([a, b]) => [ids.indexOf(a), ids.indexOf(b)]);
    const adjacent = ids.map(() => []);
    for (const [a, b] of lines) {
      adjacent[a].push(b);
      adjacent[b].push(a);
    }
    if (!newPattern(seen, adjacent)) continue;
    const stars = ids.map((i) => [
      Math.round(60 + ((i % side) * 880) / (side - 1)) + next(67) - 33,
      Math.round(60 + (Math.floor(i / side) * 880) / (side - 1)) + next(67) - 33,
    ]);
    const name =
      pick(['雨燕', '星桥', '鲸尾', '银帆', '猎犬', '飞鱼', '双塔', '水母', '沙漏', '白舟', '弦月', '火羽']) + '座';
    return {
      name,
      tone,
      start: lines[0][0],
      stars,
      edges: shuffle(lines),
    };
  }
  throw Error('Missing trail ' + level);
});

export function teaStages() {
  const names = [
    '桂花乌龙',
    '陈皮红茶',
    '蜜香水仙',
    '炭焙铁观音',
    '白毫银针',
    '碧螺春',
    '祁门红茶',
    '白牡丹',
    '茉莉花茶',
    '正山小种',
    '金骏眉',
    '凤凰单丛',
  ];
  return teas.map(([a, b, c, target, limit], i) => ({
    tea: names[Math.floor(i / 10)],
    capacity: [a, b, c],
    target,
    limit,
  }));
}

export function fieldStage(level, habitats) {
  const { shuffle, next, pick } = stream(17, level);
  const habitat = pick(habitats);
  const targets = shuffle([
    'egret',
    'kingfisher',
    'dragonfly',
    'frog',
    'strider',
    'mallard',
    'turtle',
    'snail',
  ]).slice(0, 3 + Math.min(2, Math.floor(level / 30)));
  const places = {};
  const slots = Object.values(habitat.places);
  const entries = Object.keys(habitat.places);
  const birds = shuffle([0, 1, 5]);
  const waters = shuffle([2, 3, 4, 6, 8, 9]);
  for (const [index, id] of entries.entries()) {
    const position = index === 7 ? 7 : [0, 1, 5].includes(index) ? birds.pop() : waters.pop();
    const [x, y] = slots[position];
    places[id] = [x + next(13) - 6, y + next(13) - 6];
  }
  return { name: habitat.name, theme: habitat.theme, flip: !!next(2), targets, places };
}

export function mobileStages() {
  return chimes.map(([parts, closed], i) => ({
    name: ['潮汐小径', '风过堤岸', '海沫晨光', '暮色归帆'][Math.floor(i / 30)],
    weights: Object.fromEntries(parts.map((v, j) => [['moon', 'drop', 'shell', 'bell'][j], v])),
    closed,
  }));
}

export function kitchenStages() {
  const dishes = ['tofu', 'noodles', 'dumplings', 'stew'];
  return orders.map(([row, due, limit, goal], i) => ({
    name: ['桥下开张', '剧场散场', '雨夜外卖', '末班夜市'][Math.floor(i / 30)],
    tickets: row.map((n, j) => [dishes[n], due[j]]),
    limit,
    goal,
  }));
}

export function marketStage(level, variant = selections[20]?.[level - 1] ?? 0) {
  const { next, shuffle } = stream(20, level + variant * 131);
  const goods = shuffle(['fish', 'lamp', 'rope', 'fruit', 'wood', 'cloth']);
  const order = goods.slice(0, 3);
  // Later markets offer competing lots of the same goods. Compare prices
  // before committing to an early offer, especially on a tight budget.
  const alternatives = level < 20 ? 1 : 2 + Number(level > 55 && next(4) !== 0);
  const cargo = shuffle([...order, ...goods.slice(3, 6 - alternatives), ...shuffle(order).slice(0, alternatives)]);
  const lots = cargo.map((good) => {
    const opening = 1 + next(5);
    const raises = next(2 + Math.floor(level / 45));
    const cap = opening + 4 * raises + next(4);
    return { good, rival: next(2) ? 'cook' : 'smith', opening, cap, value: opening + 4 * raises + 3 + next(6) };
  });
  // The rival counterbids in two-coin steps; the winning bid advances in four-coin cycles.
  const cost = (good) =>
    Math.min(
      ...lots.filter((l) => l.good === good).map((l) => l.opening + 4 * Math.floor((l.cap - l.opening) / 4) + 2)
    );
  const budget = order.reduce((n, g) => n + cost(g), 0) + Math.max(0, 8 - Math.floor(level / 12));
  return {
    title: ['晨潮码头', '晚霞渡口', '风起北岸', '海雾深港'][Math.floor((level - 1) / 30)],
    customer: '第 ' + level + ' 站补给单',
    budget,
    order,
    lots,
  };
}

let prints, charts;
export function printStages() {
  return (prints ??= series(120, (i) => printStage(i + 1)));
}
export function starStages() {
  return (charts ??= series(120, (i) => chart(i + 1)));
}
