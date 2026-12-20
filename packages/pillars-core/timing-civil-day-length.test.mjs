import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeTimingLayers} from './timing-analysis.mjs';

const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'};
const decade={direction:'forward',order:3};
const hourMs=3_600_000;
const run=observation=>analyzeTimingLayers(birth,observation,decade);
const bounds=r=>[r.ilunTransitions.entered.atUtc,r.ilunTransitions.next.atUtc];
const measuredHours=([a,b])=>(Date.parse(b)-Date.parse(a))/hourMs;

test('Ilun follows the observed wall date across 23-hour and 25-hour New York days',()=>{
 for(const [date,start,end,hours] of [
  ['2024-03-10','2024-03-10T05:00:00.000Z','2024-03-11T04:00:00.000Z',23],
  ['2024-11-03','2024-11-03T04:00:00.000Z','2024-11-04T05:00:00.000Z',25]
 ]) {
  const observed=run({date,time:'12:00',zone:'America/New_York'});
  assert.equal(observed.layers.ilun.bounds.date,date);
  assert.deepEqual(bounds(observed),[start,end]);
  assert.equal(measuredHours(bounds(observed)),hours);
 }
});

test('Lord Howe repeated time changes the instant by 30 minutes, not the Ilun pillar or boundaries',()=>{
 const local={date:'2024-04-07',time:'01:45',zone:'Australia/Lord_Howe'};
 assert.throws(()=>run(local),/occurred twice/u);
 const earlier=run({...local,fold:'earlier'});
 const later=run({...local,fold:'later'});
 assert.equal(earlier.observation.utc,'2024-04-06T14:45:00.000Z');
 assert.equal(later.observation.utc,'2024-04-06T15:15:00.000Z');
 assert.deepEqual(later.layers.ilun.pillar,earlier.layers.ilun.pillar);
 assert.deepEqual(bounds(earlier),['2024-04-06T13:00:00.000Z','2024-04-07T13:30:00.000Z']);
 assert.deepEqual(bounds(later),bounds(earlier));
 assert.equal(measuredHours(bounds(earlier)),24.5);
});

test('Lord Howe does not silently shift a nonexistent half-hour observation',()=>{
 const skipped={date:'2024-10-06',time:'02:15',zone:'Australia/Lord_Howe'};
 for(const fold of [undefined,'earlier','later'])
  assert.throws(()=>run({...skipped,fold}),/did not occur/u);
 const valid=run({...skipped,time:'02:30'});
 assert.equal(valid.observation.utc,'2024-10-05T15:30:00.000Z');
 assert.deepEqual(bounds(valid),['2024-10-05T13:30:00.000Z','2024-10-06T13:00:00.000Z']);
 assert.equal(measuredHours(bounds(valid)),23.5);
});
