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
