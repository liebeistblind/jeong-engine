import test from 'node:test';
import assert from 'node:assert/strict';
import {workedDateExample} from './worked-calendar-examples.mjs';
import {reviewCandidateDates,compareReviewedDateEvidence} from './date-review.mjs';
const id='date-selection-dual-evidence-offsets';
test('the fixed Seoul lesson reproduces the same hour at opposite booking offsets without reading query inputs',()=>{
 const raw=workedDateExample('?example='+id+'&birthDate=2001-02-03&birthTime=23:59&windowEnd=11:59&observationZone=UTC');
 const {birthDate,birthTime,zone,dayRule,start,end,observationZone,time,windowEnd,endDayOffset,position,lesson}=raw;
 const birth={birthDate,birthTime,zone,dayRule},options={start,end,time,windowEnd,endDayOffset,position,zone:observationZone,dayRule};
 assert.deepEqual(birth,{birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'});
 assert.deepEqual(options,{start:'2026-02-02',end:'2026-02-03',time:'23:00',windowEnd:'01:00',endDayOffset:1,position:'hour',zone:'Asia/Seoul',dayRule:'midnight'});
 assert.equal(lesson,'same-overlap-different-offsets');
 const view=compareReviewedDateEvidence(reviewCandidateDates(birth,options),start,end).occupiedDualContacts;
 const offset=view.coexistenceOffsets.branch,h=3600000;
 assert.deepEqual([offset.elapsedMs,offset.commonMs,offset.first[0].startOffsetMs,offset.second[0].startOffsetMs],[h,0,h,0]);
 assert.equal(workedDateExample('?example='+id+'&example=date-selection-natal-cues'),null);
});
