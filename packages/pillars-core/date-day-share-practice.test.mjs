import assert from 'node:assert/strict';
import test from 'node:test';
import {workedDateExample} from './worked-calendar-examples.mjs';
import {reviewCandidateDates,compareReviewedDateEvidence} from './date-review.mjs';

test('the Day branch practice uses the same Myo branch and rule across unequal actual booking lengths',()=>{
 const k='date-selection-day-window-shares';
 const {birthDate,birthTime,zone,dayRule,observationZone,start,end,time,windowEnd,endDayOffset,position}=workedDateExample('?example='+k);
 assert.equal(position,'day');
 assert.equal(birthTime,'');
 assert.equal(workedDateExample('?example='+k+'&example='+k),null);
 const review=reviewCandidateDates({birthDate,birthTime,zone,dayRule},{position,dayRule,zone:observationZone,start,end,time,windowEnd,endDayOffset});
 const run=(a,b)=>compareReviewedDateEvidence(review,a,b).possibleDayBranchWindowEvidence;
 const first=run(start,end),reverse=run(end,start);
 assert.deepEqual([first.firstElapsedMs,first.secondElapsedMs],[28800000,25200000]);
 const pick=view=>view.pairedComparisons.find(r=>r.id==='six-break').windowShares.cases.find(row=>row.natalBranch==='Myo');
 assert.deepEqual(pick(first),{natalBranch:'Myo',firstMs:1800000,secondMs:1800000,order:'second'});
 assert.deepEqual(pick(reverse),{natalBranch:'Myo',firstMs:1800000,secondMs:1800000,order:'first'});
});

test('a named missing-finish lesson loads fictional inputs, never personal URL fields',()=>{
 const id='date-selection-missing-window-finish';
 const x=workedDateExample('?example='+id+'&birthTime=03%3A15&time=01%3A00');
 assert.equal(x.lesson,'one-unresolved-booking-window');
 assert.deepEqual([x.birthTime,x.time,x.windowEnd,x.endDayOffset,x.observationZone],['','00:30','02:30',0,'America/New_York']);
 assert.equal(workedDateExample('?example='+id+'&example='+id),null);
 const review=reviewCandidateDates({birthDate:x.birthDate,birthTime:x.birthTime,zone:x.zone,dayRule:x.dayRule},{...x,zone:x.observationZone});
 const result=compareReviewedDateEvidence(review,x.start,x.end).possibleDayBranchWindowEvidence;
 assert.equal(result.status,'partial');
 assert.deepEqual(result.clockIssues,{first:null,second:'end-clock-gap'});
 assert.deepEqual([result.firstElapsedMs,result.secondElapsedMs],[7200000,null]);
});
