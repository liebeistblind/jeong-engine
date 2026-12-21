import assert from 'node:assert/strict';
import test from 'node:test';
import {compareReviewedDateEvidence,reviewCandidateDates} from './date-review.mjs';
import {compareOccupiedDateDualContacts} from './date-window-dual-contacts.mjs';
const zone='Asia/Seoul',dayRule='midnight',hour=3600000;
const birth={birthDate:'1998-03-18',birthTime:'10:10',zone,dayRule};
const first='2026-01-22',second='2026-02-04';
const options={start:first,end:second,time:'23:00',windowEnd:'01:00',endDayOffset:1,zone,dayRule,position:'hour'};
const exact={branch:{elapsedMs:hour,first:{sameMs:hour,separateMs:0},second:{sameMs:0,separateMs:hour}}};
test('equal positive duration can be shared by one sign pair on one date and separate sign pairs on the other',()=>{
 const review=reviewCandidateDates(birth,options);
 const result=compareReviewedDateEvidence(review,first,second);
 assert.deepEqual(result.occupiedDualContacts.coexistenceContrast,exact);
 const reverse=compareReviewedDateEvidence(review,second,first);
 assert.deepEqual(reverse.occupiedDualContacts.coexistenceContrast,{branch:{
  elapsedMs:hour,first:exact.branch.second,second:exact.branch.first,
 }});
 const w=result.concurrentWindowPeriods;
 assert.equal(compareOccupiedDateDualContacts({first:w.first,second:w.first}).coexistenceContrast,undefined);
 assert.equal(compareOccupiedDateDualContacts({...w,second:{...w.second,status:'partial'}}).coexistenceContrast,undefined);
 const cut={...w.second,slices:w.second.slices.map((r,i)=>i?r:{...r,natalEvidence:{...r.natalEvidence,ilun:{}}})};
 assert.equal(compareOccupiedDateDualContacts({...w,second:cut}).coexistenceContrast,undefined);
});
test('the contrast can hold for a single feasible branch while the original unknown-hour result abstains',()=>{
 const review=reviewCandidateDates({...birth,birthTime:''},options);
 const result=compareReviewedDateEvidence(review,first,second);
 assert.equal(result.occupiedDualContacts.coexistenceContrast,undefined);
 assert.deepEqual(result.conditionalDualContacts.alternatives
  .filter(x=>x.comparison.coexistenceContrast).map(x=>[x.branch,x.comparison.coexistenceContrast]),[['Sa',exact]]);
});
