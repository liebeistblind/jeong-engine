import test from 'node:test';
import assert from 'node:assert/strict';
import {dateRuleWindowFractions as fractions,exactDateDurationShareContrast as contrast} from './date-rule-window-fractions.mjs';
import {reviewCandidateDates as review,compareReviewedDateEvidence as compare} from './date-review.mjs';

test('an extra elapsed hour at a DST boundary can have the same share of the window',()=>{
 const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const zone='America/New_York',time='00:30',windowEnd='05:30',h=3600000;
 for(const sample of [
  {start:'2024-03-09',end:'2024-03-10',id:'stem-clash',natal:'Gye',observed:'Jeong',first:5*h,second:4*h,absolute:'first-longer'},
  {start:'2024-11-02',end:'2024-11-03',id:'six-harm',natal:'Myo',observed:'Jin',first:5*h,second:6*h,absolute:'second-longer'},
 ]){
  const run=review(birth,{start:sample.start,end:sample.end,zone,time,windowEnd});
  const row=compare(run,sample.start,sample.end).occupiedDateRuleDurations.rules.find(r=>r.id===sample.id&&r.natal===sample.natal&&r.observed===sample.observed);
  assert.equal(row.durationBounds.comparison,sample.absolute);
  assert.deepEqual(row.durationShareContrast,{kind:'equal-share-different-time',elapsed:sample.first>sample.second?'first':'second',share:'equal'});
  assert.deepEqual(row.windowFractions,{comparison:'equal-checked-share',
   first:{observedMs:sample.first,upperMs:sample.first,windowMs:sample.first},
   second:{observedMs:sample.second,upperMs:sample.second,windowMs:sample.second}});
 }
});

test('a longer number of minutes can have a smaller window share',()=>{
 const first={observedMs:30,upperMs:30,windowMs:120};
 const second={observedMs:20,upperMs:20,windowMs:40};
 assert.deepEqual(fractions(first,second),{comparison:'second-larger-share',first,second});
 assert.equal(fractions(second,first).comparison,'first-larger-share');
});

test('touching partial fractions remain unresolved and missing windows do not become zero',()=>{
 const first={observedMs:1,upperMs:2,windowMs:3};
 const second={observedMs:4,upperMs:4,windowMs:6};
 assert.equal(fractions(first,second).comparison,'ordering-unresolved');
 assert.equal(fractions(first,{...second,observedMs:5,upperMs:5}).comparison,'second-larger-share');
 assert.equal(fractions(null,second).comparison,'not-comparable');
 assert.equal(fractions({...first,upperMs:4},second).first,null);
 assert.equal(fractions(first,{observedMs:0,upperMs:0,windowMs:0}).second,null);
 assert.equal(fractions({observedMs:1,upperMs:1,windowMs:3},{observedMs:2,upperMs:2,windowMs:6}).comparison,'equal-checked-share');
});

test('Duration and window share distinguish exact differences without ranking either date',()=>{
 const checked=(observedMs,windowMs)=>({observedMs,upperMs:observedMs,windowMs});
 const a=checked(30,120),b=checked(20,40),equalTime=checked(30,60);
 assert.deepEqual(contrast(a,b),{kind:'opposite-order',elapsed:'first',share:'second'});
 assert.deepEqual(contrast(b,a),{kind:'opposite-order',elapsed:'second',share:'first'});
 assert.deepEqual(contrast(a,equalTime),{kind:'equal-time-different-share',elapsed:'equal',share:'second'});
 assert.equal(contrast(a,{...b,upperMs:25}),null);
 assert.equal(contrast(a,checked(20,120)),null);
 assert.equal(contrast(checked(0,60),checked(0,30)),null);
 assert.equal(contrast(a,null),null);
});

test('The daylight-saving practice supplies two exact windows with different elapsed time',async()=>{
 const {workedDateExample}=await import('./worked-calendar-examples.mjs');
 const key='date-selection-exact-time-and-share';
 const {birthDate,birthTime,zone,dayRule,observationZone,start,end,time,windowEnd,endDayOffset,position}=workedDateExample('?example='+key+'&windowEnd=02%3A00');
 assert.equal(workedDateExample('?example='+key+'&example='+key),null);
 const run=review({birthDate,birthTime,zone,dayRule},{start,end,zone:observationZone,time,windowEnd,endDayOffset,position});
 const row=compare(run,start,end).occupiedDateRuleDurations.rules.find(r=>r.id==='stem-clash'&&r.natal==='Gye'&&r.observed==='Jeong');
 assert.deepEqual([row.first.elapsedMs,row.second.elapsedMs],[18000000,14400000]);
 assert.deepEqual(row.durationShareContrast,{kind:'equal-share-different-time',elapsed:'first',share:'equal'});
});
