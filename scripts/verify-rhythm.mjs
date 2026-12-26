import assert from 'node:assert/strict';
import { levels, probe } from './game-probe.mjs';
import { rhythm } from '../public/games/stages/arcade.js';

const start = probe(4, '{getState,END,advance}');
const timing = new Set();
function trial(stage, taps) {
  const game = start(stage);
  const {getState, END, advance} = game.inspect();
  const {x,y,width,height} = getState().touchZone;
  const press = t => {
    game.time(500 + t);
    game.touches.start({changedTouches:[{clientX:x+width/2,clientY:y+height/2}]});
  };
  press(0);
  for (const tap of taps) if (tap<END) press(tap);
  advance(END);
  const s = getState();
  assert.equal(game.results.length,1);
  assert.equal(s.passed,game.results[0][0]);
  assert.equal(s.hits, Math.max(0, s.rawHits-s.stray));
  return s.passed;
}
for (const stage of levels) {
  const {beats} = rhythm(stage);
  const gaps = beats.slice(1).map((v,j)=>v-beats[j]);
  const unit = Math.min(...gaps);
  const words = gaps.map(g=>g/unit);
  const variants = [];
  for (const sequence of [words,[...words].reverse()]) {
    for (let j=0;j<words.length;j++) variants.push([...sequence.slice(j),...sequence.slice(0,j)].join(''));
  }
  const signature = variants.sort()[0];
  assert(!timing.has(signature));
  timing.add(signature);
  assert(trial(stage,beats.map((t,j)=>t+(j%2 ? 70 : -70))));
  for (const ms of [100,160,200,240,250,300,350,400,500,600,750,800]) {
    const taps = Array.from({length:Math.ceil((beats.at(-1)+720)/ms)},(_,j)=>(j+1)*ms);
    assert(!trial(stage,taps),'constant cadence cleared stage '+stage+' at '+ms);
  }
  if (stage !== 1) assert(!trial(stage,rhythm(1).beats));
}
assert.equal(timing.size,120);
console.log('04-rhythm 120 different patterns, 70ms timing tolerance, 1440 constant-input failures and 119 first-stage replay failures');
