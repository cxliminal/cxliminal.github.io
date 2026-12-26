import assert from 'node:assert/strict';
import { createCampaign, getCampaignSummary, syncPackingProgress } from '../public/games/campaign.js';
import { createCampaignSave, freshRound } from '../public/games/01-packing/campaign-save.mjs';
import { LEVELS } from '../public/games/01-packing/levels.mjs';

const old = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
const records = new Map();
const storage = { getItem: (key) => records.get(key) ?? null, setItem: (key, value) => records.set(key, value) };
try {
  Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true });
  const fastExit = createCampaign('04-rhythm', { requested: 1 });
  fastExit.start();
  assert(fastExit.rememberSelection('87'));
  assert(!fastExit.rememberSelection('130'));
  assert.equal(fastExit.stage, 1);
  const reopened = createCampaign('04-rhythm', { requested: null });
  assert.equal(reopened.stage, 87);
  assert.equal(reopened.snapshot.attempts, 1);
  assert.deepEqual(reopened.snapshot.completed, []);

  const id = '02-tower';
  const key = 'portfolio.campaign.' + id;
  records.set(
    key,
    JSON.stringify({
      currentLevel: -2,
      highestLevel: null,
      streak: 3,
      bestStreak: 1,
      completed: [true, false, [1], {}, null, '1.0', '0x01', '', -1, 0, 2.5, 3, 3, 7, ' 7 ', '009', 121, 150],
    })
  );
  const a = createCampaign(id, { requested: 'bad' });
  assert.deepEqual(a.snapshot.completed, [3, 7, 9]);
  assert.deepEqual(getCampaignSummary(id), {
    currentLevel: 10,
    highestLevel: 10,
    completed: 3,
    streak: 3,
    bestStreak: 3,
  });
  assert(!a.finish(true));
  a.start();
  assert(!a.finish(true, 11));
  assert(!a.finish('won'));
  assert(a.finish(false));
  assert(!a.finish(true));
  assert.equal(a.snapshot.streak, 0);
  a.start(120);
  assert(a.finish(true));
  assert(!a.finish(true));
  a.start();
  assert(a.finish(true));
  assert.equal(a.snapshot.streak, 1);
  assert.deepEqual(a.snapshot.completed, [3, 7, 9, 120]);
  const b = createCampaign(id, { requested: 55 });
  a.start(8);
  b.start();
  assert(a.finish(true));
  assert(b.finish(true));
  assert.deepEqual(b.snapshot.completed, [3, 7, 8, 9, 55, 120]);
  b.start(121);
  assert.equal(b.stage, 55);
  records.set(key, JSON.stringify({ completed: 4 }));
  assert.deepEqual(createCampaign(id, { requested: '' }).snapshot.completed, [1, 2, 3, 4]);
  records.set(key, '[not-json');
  assert.deepEqual(createCampaign(id, { requested: '2' }).snapshot.completed, []);
  const bonus = createCampaign('30-code', { requested: 150 });
  bonus.start();
  assert(bonus.finish(true));
  assert(bonus.snapshot.bonus);
  assert.equal(bonus.snapshot.completed.length, 0);
  for (let i = 1; i <= 120; i++) {
    bonus.start(i);
    assert(bonus.finish(true));
  }
  assert.equal(bonus.snapshot.status, 'complete');
  assert.equal(bonus.snapshot.completed.length, 120);

  const packing = createCampaignSave(LEVELS, storage);
  const round = freshRound(LEVELS[119]);
  round.states[round.selected].rotation = 1;
  packing.saveActiveLevel(119);
  packing.saveRound(119, round);
  packing.markCleared(109);
  packing.markCleared(2);
  packing.markCleared(2);
  const restored = createCampaignSave(LEVELS, storage);
  assert.equal(restored.getActiveLevel(), 119);
  assert.deepEqual(restored.loadRound(119).round, round);
  assert.deepEqual([...restored.clearedLevels()], [2, 109]);
  syncPackingProgress(120, restored.clearedLevels());
  assert.deepEqual(JSON.parse(records.get('portfolio.campaign.01-packing')).completed, [3, 110]);
  Object.defineProperty(globalThis, 'localStorage', {
    get() {
      throw Error('storage unavailable');
    },
    configurable: true,
  });
  const privateTab = createCampaign('12-print', { requested: 56 });
  privateTab.start();
  assert(privateTab.finish(true));
  assert(!privateTab.snapshot.stored);
  assert.deepEqual(privateTab.snapshot.completed, [56]);
  console.log(
    'Progress: selection, replay, loss, conflicting tabs, malformed and blocked storage, packing and bonus OK'
  );
} finally {
  if (old) Object.defineProperty(globalThis, 'localStorage', old);
  else delete globalThis.localStorage;
}
