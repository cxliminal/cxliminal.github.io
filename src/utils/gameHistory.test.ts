import test from 'node:test';
import assert from 'node:assert/strict';
import { parseCampaignSummary, isGameHistoryChange, getCampaignSummary, getPlayRecord, savePlayRecord } from './gameHistory';

test('cross-tab wins, repeats and bonus rounds do not inflate the 120-stage campaign', () => {
  assert.deepEqual(parseCampaignSummary({
    currentLevel: 42, highestLevel: 20, streak: 2, bestStreak: 1,
    completed: [1, '2', 2, 1, 0, 'bad', true, [3], 4.1, 120, 150, -1],
  }), { currentLevel: 42, highestLevel: 120, completed: 3, streak: 2, bestStreak: 2 });
});

test('valid saves with missing fields retain their progress and select the next unplayed stage', () => {
  assert.deepEqual(parseCampaignSummary({completed:[1,2,3]}), {
    currentLevel:4, highestLevel:4, completed:3, streak:0, bestStreak:0,
  });
  assert.equal(parseCampaignSummary({completed:4})?.currentLevel,5);
  assert.equal(parseCampaignSummary({completed:400,currentLevel:160})?.completed,120);
  assert.equal(parseCampaignSummary({completed:6,currentLevel:7})?.currentLevel,7);
  for (const bad of [null, '', [], {}, 'text', {completed:{}}]) assert.equal(parseCampaignSummary(bad),undefined);
});

test('blocked storage never prevents play and only relevant storage events trigger refresh', () => {
  assert.equal(getCampaignSummary('no-storage'),undefined);
  assert.equal(getPlayRecord('no-storage'),undefined);
  assert.equal(savePlayRecord('no-storage',{plays:1,lastPlayedAt:Date.now()}),false);
  for (const key of [null,'portfolio.campaign.01-packing','portfolio.play-history.02-tower']) {
    assert.ok(isGameHistoryChange({key} as StorageEvent));
  }
  assert.equal(isGameHistoryChange({key:'theme'} as StorageEvent),false);
});
