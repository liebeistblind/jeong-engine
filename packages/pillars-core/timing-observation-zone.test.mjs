import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeTimingLayers as r} from './timing-analysis.mjs';
import {civilDateAt} from './index.mjs';

const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'};
const ref={direction:'forward',order:3};
test('A different observation clock keeps the birth chart and solar evidence at the same instant',()=>{
 const a=r(birth,{date:'2027-02-04',time:'10:40'},ref);
 const b=r(birth,{date:'2027-02-03',time:'17:40',zone:'America/Los_Angeles'},ref);
 assert.equal(a.observation.utc,b.observation.utc);
 assert.equal(a.observation.zone,'Asia/Seoul');
 assert.equal(b.observation.zone,'America/Los_Angeles');
 for(const axis of ['daeun','seun','wolun'])assert.deepEqual(a.layers[axis],b.layers[axis]);
 assert.notEqual(a.layers.ilun.pillar.pillar,b.layers.ilun.pillar.pillar);
 assert.equal(b.layers.ilun.bounds.date,'2027-02-03');
 assert.equal(b.layers.ilun.bounds.zone,'America/Los_Angeles');
 assert.equal(b.ilunTransitions.entered.zone,'America/Los_Angeles');
});
test('Local today with no time chooses distinct noons on opposite sides of the same Ipchun boundary',()=>{
 const instant=Date.parse('2027-02-03T16:30:00Z');
 const localNoon=zone=>r(birth,{date:civilDateAt(instant,zone),zone},ref);
 const a=localNoon('Asia/Seoul'), b=localNoon('America/New_York');
 assert.equal(a.observation.timeMode,'local-noon');
 assert.equal(b.observation.timeMode,'local-noon');
 assert.equal(a.observation.utc,'2027-02-04T03:00:00.000Z');
 assert.equal(b.observation.utc,'2027-02-03T17:00:00.000Z');
 assert.deepEqual([a.layers.seun.pillar.pillar,a.layers.wolun.pillar.pillar],['Jeong Mi','Im In']);
 assert.deepEqual([b.layers.seun.pillar.pillar,b.layers.wolun.pillar.pillar],['Byeong O','Sin Chuk']);
 assert.equal(a.layers.seun.bounds.startUtc,b.layers.seun.bounds.endExclusiveUtc);
 assert.equal(a.layers.wolun.bounds.startUtc,b.layers.wolun.bounds.endExclusiveUtc);
});
test('Independent observation still withholds a repeated clock unless its occurrence is stated',()=>{
 const date='2024-11-03',time='01:30',zone='America/New_York';
 assert.throws(()=>r(birth,{date,time,zone},ref),/occurred twice/);
 const from=fold=>r(birth,{date,time,zone,fold},ref);
 const e=from('earlier'),l=from('later');
 assert.equal(Date.parse(l.observation.utc)-Date.parse(e.observation.utc),3_600_000);
 assert.deepEqual(l.layers.ilun.pillar,e.layers.ilun.pillar);
});
