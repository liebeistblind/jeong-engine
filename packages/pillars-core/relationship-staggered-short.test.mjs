import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';
const zone='Asia/Seoul',birth=date=>({birthDate:date,birthTime:'10:10',zone}),at=(date,time)=>({date,time,zone});
const cue={aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination',daeunDirections:{a:'reverse',b:'forward'}};
const first=at('1997-03-23','12:00'),second=at('1997-03-24','09:00');
const a=birth('1994-03-07'),b=birth('1994-03-27');
test('short staggered Daeun keeps the pre-shared window unresolved and the daily match exact',()=>{
 const result=compare(a,b,{...cue,first,second}),v=result.staggeredDecadeDailyEvidence;
 assert.equal(result.jointDailyPeriodEvidence.checkedMs,38725899);
 assert.equal(result.jointDailyPeriodEvidence.uncheckedMs,36874101);
 assert.equal(result.staggeredDecadeSolarEvidence,null);
 assert.equal(v.scope,'staggered-decades-with-solar-and-daily-periods');
 assert.deepEqual(v.totals,{confirmed:6325899,ruledOut:32400000,unresolved:36874101});
 assert.deepEqual(v.spans[0].byPerson.b,{decade:'unverified',sources:[]});
 assert.equal(v.spans[1].startUtc,'1997-03-23T13:14:34.101Z');
 assert.deepEqual(v.spans[1].byPerson.a.sources,['ilun']);
 assert.deepEqual(v.spans[1].byPerson.b.sources,['daeun']);
 assert.deepEqual(compare(b,a,{...cue,first,second,daeunDirections:{a:'forward',b:'reverse'}}).staggeredDecadeDailyEvidence.totals,v.totals);
});
test('a checked chart can rule out co-occurrence when the other decade has not started',()=>{
 const read=compare(birth('1994-03-09'),birth('1994-03-25'),{...cue,first:at('1997-11-19','12:00'),second:at('1997-11-21','12:00')});
 assert.ok(read.jointDailyPeriodEvidence.uncheckedMs);
 assert.deepEqual(read.staggeredDecadeDailyEvidence.totals,{confirmed:0,ruledOut:172800000,unresolved:0});
});
test('missing time, fully shared coverage and long solar-only checks do not borrow short evidence',()=>{
 assert.equal(compare(a,b,{...cue,first,second:{...second,time:''}}).staggeredDecadeDailyEvidence,null);
 assert.equal(compare(a,b,{...cue,first:at('1997-03-24','01:00'),second}).staggeredDecadeDailyEvidence,null);
 const long=compare(a,b,{...cue,first:at('1997-03-08','12:00'),second:at('1998-02-16','12:00')});
 assert.equal(long.staggeredDecadeDailyEvidence,null);
 assert.equal(long.staggeredDecadeSolarEvidence.totals.confirmed,2546001664);
});
