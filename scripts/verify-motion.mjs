import assert from 'node:assert/strict';
import { probe, levels } from './game-probe.mjs';
import { tower, catchStage, launch, flightMs, ballPosition, pullBands } from '../public/games/stages/arcade.js';
import { climb, paddleChanges, comfortableShots, disjoint } from './motion-metrics.mjs';

const towerGame = probe(2, '{step,FLIGHT,snapshot}');
const catchGame = probe(3, '{startRound,advance,view,ROUND_MS,last:()=>lastTick,PADDLE_HALF,BALL_RADIUS,LANES}');
const launchGame = probe(5, '{readProbe,view,seed,gravity,aimAt,beds,winds,arches,bedHalfWidth}');
const stages = [],
  paths = new Set(),
  tracking = new Set(),
  arches = [];
let fixedWins = 0;
for (const k of levels) {
  const { floors } = tower(k);
  const route = floors.map((f) => f.centerAt - flightMs);
  const key = floors.map((f) => f.beat).join('');
  assert(!paths.has(key));
  paths.add(key);
  for (const previous of stages)
    if (previous.route.length === route.length) {
      assert(!climb(previous.floors, route));
      assert(!climb(floors, previous.route));
    }
  stages.push({ floors, route });
  for (let delay = 270; delay <= 6000; delay++) assert(!climb(floors, delay));
  for (let bits = 0; bits < 1 << route.length; bits++) {
    assert(
      climb(
        floors,
        route.map((t, i) => t + ((bits >> i) & 1 ? 60 : -60))
      )
    );
  }
  for (const cadence of ['early', 'late', 'flat']) {
    const api = towerGame(k);
    const { step, FLIGHT, snapshot } = api.inspect();
    assert.equal(FLIGHT, flightMs);
    const tap = () => {
      const { x: clientX, y: clientY } = snapshot().action;
      api.touches.start({ touches: [{ clientX, clientY, identifier: 1 }] });
      api.touches.end({ changedTouches: [] });
    };
    tap();
    for (const [i, t] of route.entries()) {
      step(cadence === 'flat' ? 485 : t + ((i % 2 === 0) === (cadence === 'early') ? -60 : 60));
      tap();
      step(FLIGHT);
      if (snapshot().motion === 'falling') {
        step(550);
        break;
      }
    }
    assert.deepEqual(api.results, [[cadence !== 'flat', k]]);
  }
  const g = catchStage(k);
  assert.equal(paddleChanges(g), 2 + Math.floor((k - 1) / 15));
  const lanes = g.pattern.filter((b) => !b.hazard).map((b) => b.lane);
  const track = [lanes.join(''), lanes.map((l) => 4 - l).join('')].sort()[0];
  assert(!tracking.has(track));
  tracking.add(track);
  const { LANES, PADDLE_HALF, BALL_RADIUS } = catchGame(k).inspect();
  const contacts = new Set();
  for (let x = 62; x <= 328; x += 0.5) {
    const mask = LANES.reduce((m, l, i) => m + (Math.abs(x - l) <= PADDLE_HALF + BALL_RADIUS - 4 ? 1 << i : 0), 0);
    if (contacts.has(mask)) continue;
    contacts.add(mask);
    const api = catchGame(k);
    const { startRound, advance, view, ROUND_MS, last } = api.inspect();
    startRound();
    const pt = {
      touches: [
        { identifier: 1, clientX: view.offsetX + x * view.scale, clientY: view.offsetY + view.railY * view.scale },
      ],
    };
    api.touches.start(pt);
    api.touches.move(pt);
    advance(last() + ROUND_MS);
    assert.deepEqual(api.results, [[false, k]]);
  }
  assert.deepEqual([...contacts], [1, 3, 2, 6, 4, 12, 8, 24, 16]);
  for (const b of g.pattern) {
    assert.equal(ballPosition(b, 0, LANES), LANES[b.from]);
    assert.equal(ballPosition(b, 1, LANES), LANES[b.lane]);
    for (let i = 0; i <= 100; i++) {
      const x = ballPosition(b, i / 100, LANES);
      assert(x >= 62 && x <= 328);
    }
  }
  const goal = launch(k);
  assert.equal(goal.gravity, 900);
  assert(comfortableShots(goal));
  for (const stage of arches) assert(disjoint(stage, goal));
  arches.push(goal);
  // Check both the fixed drags that passed the first 20 old levels, and
  // a tailored three-shot win. Only a native success callback counts.
  for (const original of [true, false]) {
    const api = launchGame(k);
    const { view, seed, aimAt, readProbe, arches: targets, bedHalfWidth } = api.inspect();
    const pt = (dx, dy) => ({
      changedTouches: [
        { identifier: 1, clientX: view.x + (seed.x + dx) * view.scale, clientY: view.y + (seed.y + dy) * view.scale },
      ],
    });
    for (let i = 0; i < 3; i++) {
      api.touches.start(pt(0, 0));
      let [x, y] = [
        [-29, 34],
        [-44, 36],
        [-56, 38],
      ][i];
      if (!original) {
        const [lo, hi] = pullBands[targets[i]];
        let error = Infinity,
          wrongHeight = false;
        for (let dy = 34; dy <= 112; dy += 2)
          for (let dx = -64; dx < 0; dx++) {
            const shot = aimAt({ x: seed.x + dx, y: seed.y + dy });
            const offset = Math.abs(shot.x - goal.beds[i]);
            const lift = dy <= 40 ? dy : 40 + (dy - 40) / 3.6;
            if (shot.y === 398 && offset <= bedHalfWidth && (lift < lo || lift > hi)) {
              assert(!shot.hit);
              wrongHeight = true;
            }
            if (shot.hit && offset < error) {
              error = offset;
              x = dx;
              y = dy;
            }
          }
        if (targets[i]) assert(wrongHeight);
        assert(error < 4);
      }
      api.touches.move(pt(x, y));
      if (!original) {
        const target = readProbe().predictedLanding;
        assert(target?.hit);
        api.touches.move(pt(x + 6 / view.scale, y));
        assert.deepEqual(readProbe().predictedLanding, target, 'preview drifted during lift');
        api.touches.move(pt(x + 11 / view.scale, y));
        assert.notDeepEqual(readProbe().predictedLanding, target, 'drag locked indefinitely');
        api.touches.move(pt(x, y));
      }
      api.touches.end(pt(original ? x : x - 6 / view.scale, y));
      for (let t = 0; t < 50 && readProbe().phase === 'flight'; t++) api.frame(50);
      if (!readProbe().lastLanding?.hit) break;
    }
    if (original) fixedWins += Number(api.results[0]?.[0] === true);
    else assert.deepEqual(api.results, [[true, k]]);
  }
}
assert.equal(fixedWins, 1);
console.log('02-tower: 120 timing patterns, ±60 ms at each crossing, no constant 270–6000 ms integer waits');
console.log('03-catch: 120 distinct gold paths ignoring reflections, no stationary wins, minimum moves 2–9');
console.log('05-launch: 120 disjoint perfect three-shot input sets, one former fixed-sequence win');
