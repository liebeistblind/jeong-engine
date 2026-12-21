import test from 'node:test';
import assert from 'node:assert/strict';
import {workedDateExample} from './worked-calendar-examples.mjs';
import {reviewCandidateDates,compareReviewedDateEvidence} from './date-review.mjs';
const id='date-selection-dual-evidence-share';
test('the worked lesson reproduces two checked bookings at the same hour but different elapsed shares',()=>{
 const raw=workedDateExample('?example='+id+'&birthDate=2001-02-03&start=2026-01-02');
 const {birthDate,birthTime,zone,dayRule,start,end,observationZone,time,windowEnd,endDayOffset,position,lesson}=raw;
 const birth={birthDate,birthTime,zone,dayRule},options={start,end,time,windowEnd,endDayOffset,position,zone:observationZone,dayRule};
 assert.deepEqual(birth,{birthDate:'1994-03-09',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'});
 assert.equal(lesson,'same-overlap-different-share');
 const expected={elapsedMs:3600000,firstWindowMs:18000000,secondWindowMs:21600000,order:'first'};
 const c=compareReviewedDateEvidence(reviewCandidateDates(birth,options),start,end);
 assert.deepEqual(c.occupiedDualContacts.coexistenceWindowShare,{branch:expected});
 assert.equal(workedDateExample('?example='+id+'&example=date-selection-natal-cues'),null);
 assert.equal(workedDateExample('?example='),null);
});
