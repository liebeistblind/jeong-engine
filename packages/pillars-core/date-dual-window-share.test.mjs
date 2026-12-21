import assert from 'node:assert/strict';
import test from 'node:test';
import {reviewCandidateDates,compareReviewedDateEvidence} from './date-review.mjs';
import {compareOccupiedDateDualContacts} from './date-window-dual-contacts.mjs';
import {pairedDateWindowShareLabels} from './date-window-share-copy.mjs';
const birth={birthDate:'1994-03-09',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'};
const start='2024-10-21',end='2024-11-02',hour=3600000;
const options={start,end,time:'23:00',windowEnd:'04:00',endDayOffset:1,zone:'America/New_York',dayRule:'midnight',position:'day'};
test('identical one-hour overlap fills 20% of the five-hour booking and one sixth of the six-hour booking across rollback',()=>{
 const r=reviewCandidateDates(birth,options), c=compareReviewedDateEvidence(r,start,end);
 const expected={elapsedMs:hour,firstWindowMs:5*hour,secondWindowMs:6*hour,order:'first'};
 assert.deepEqual(c.occupiedDualContacts.coexistenceWindowShare,{branch:expected});
 assert.equal(c.occupiedDualContacts.coexistenceContrast,undefined);
 assert.deepEqual(compareReviewedDateEvidence(r,end,start).occupiedDualContacts.coexistenceWindowShare,
  {branch:{elapsedMs:hour,firstWindowMs:6*hour,secondWindowMs:5*hour,order:'second'}});
 const out=pairedDateWindowShareLabels({firstMs:hour,secondMs:hour,order:'first'},expected,'en');
 assert.equal(out.first,'20%');assert.equal(out.second,'16.67%');
 const w=c.concurrentWindowPeriods;
 assert.equal(compareOccupiedDateDualContacts({...w,second:{...w.second,status:'partial'}}).coexistenceWindowShare,undefined);
 const cut={...w.second,slices:w.second.slices.map((x,i)=>i?x:{...x,natalEvidence:{...x.natalEvidence,ilun:{}}})};
 assert.equal(compareOccupiedDateDualContacts({...w,second:cut}).coexistenceWindowShare,undefined);
 assert.equal(compareOccupiedDateDualContacts({first:w.first,second:w.first}).coexistenceWindowShare,undefined);
});
