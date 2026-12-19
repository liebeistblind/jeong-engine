import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';
const zone='Asia/Seoul';
const born=birthDate=>({birthDate,birthTime:'10:10',zone});
const opts={aPosition:'day',bPosition:'day',axis:'branch',ruleId:'six-clash'};
const compareClocks=(first,second)=>compare(born('1994-03-18'),born('1994-03-24'),{...opts,first:{zone,...first},second:{zone,...second}});
const start={date:'1901-01-06',time:'23:30'},end={date:'1901-01-07',time:'00:30'};
test('Keeps the verified day-only interval while the solar cycle is out of range',()=>{
 const view=compareClocks(start,end);
 assert.equal(view.solarIntervals.reason,'solar-period-out-of-range');
 assert.equal(view.jointPeriodEvidence,null);
 assert.equal(view.jointDailyPeriodEvidence,null);
 assert.equal(view.solarDailyPeriodEvidence,null);
 assert.equal(view.layers.seun.coverage,'partial');
 assert.equal(view.layers.wolun.coverage,'partial');
 const report=view.dailyOnlyPeriodEvidence;
 assert.equal(report.scope,'ilun-only');
 assert.equal(report.checkedMs,3600000);
 assert.equal(report.uncheckedMs,0);
 assert.deepEqual(report.buckets,{both:0,aOnly:1800000,bOnly:0,neither:1800000});
 assert.deepEqual(report.spans.map(x=>[x.startUtc,x.endExclusiveUtc,x.kind,x.origins]),[
  ['1901-01-06T15:02:08.000Z','1901-01-06T15:32:08.000Z','neither',{a:[],b:[]}],
  ['1901-01-06T15:32:08.000Z','1901-01-06T16:02:08.000Z','aOnly',{a:['ilun'],b:[]}],
 ]);
});
test('Does not credit an incoming day at the endpoint or infer time at noon',()=>{
 const atBoundary=compareClocks(start,{...end,time:'00:00'});
 assert.equal(atBoundary.layers.ilun.a.status,'exact-match-appeared');
 assert.equal(atBoundary.dailyOnlyPeriodEvidence.buckets.aOnly,0);
 assert.equal(atBoundary.dailyOnlyPeriodEvidence.buckets.neither,1800000);
 assert.equal(compareClocks(start,{...end,time:''}).dailyOnlyPeriodEvidence,null);
 assert.equal(compareClocks(start,{...end,date:'1901-01-12'}).dailyOnlyPeriodEvidence,null);
});
