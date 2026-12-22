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

test('a rollback can add an hour of coexistence outside the common booking length',()=>{
 const a='2024-10-20',b='2024-11-02',natal={...birth,birthDate:'1994-03-03'};
 const r=reviewCandidateDates(natal,{...options,start:a,time:'22:00',windowEnd:'05:00'});
 const c=compareReviewedDateEvidence(r,a,b);
 const x=c.occupiedDualContacts.coexistenceUnequalOffsets.branch;
 assert.deepEqual(x,{prefixMs:7*hour,commonMs:5*hour,firstOnlyMs:0,secondOnlyMs:2*hour,longer:'second',tailMs:hour,tailMatchedMs:hour});
 const y=compareReviewedDateEvidence(r,b,a).occupiedDualContacts.coexistenceUnequalOffsets.branch;
 assert.deepEqual(y,{...x,firstOnlyMs:2*hour,secondOnlyMs:0,longer:'first'});
 assert.equal(c.occupiedDualContacts.coexistenceWindowShare,undefined);
 const w=c.concurrentWindowPeriods;
 assert.equal(compareOccupiedDateDualContacts({...w,second:{...w.second,status:'partial'}}).coexistenceUnequalOffsets,undefined);
 const none=reviewCandidateDates({...natal,birthDate:'1994-03-01'},{...options,start:a,time:'22:00',windowEnd:'05:00'});
 assert.equal(compareReviewedDateEvidence(none,a,b).occupiedDualContacts.coexistenceUnequalOffsets.branch.tailMatchedMs,0);
});

test('the rollback-tail lesson loads only the fictional inputs and reproduces the extra hour',async()=>{
 const {workedDateExample}=await import('./worked-calendar-examples.mjs');
 const id='date-selection-dual-evidence-tail',x=workedDateExample('?example='+id+'&birthDate=2000-01-01&windowEnd=12:00');
 assert.equal(workedDateExample('?example='+id+'&example=date-selection-dual-evidence-share'),null);
 assert.deepEqual([x.birthDate,x.birthTime,x.zone,x.start,x.end,x.time,x.windowEnd,x.endDayOffset,x.position,x.observationZone],
  ['1994-03-03','10:10','Asia/Seoul','2024-10-20','2024-11-02','22:00','05:00',1,'day','America/New_York']);
 const rows=reviewCandidateDates({...x},{...x,zone:x.observationZone}),r=compareReviewedDateEvidence(rows,x.start,x.end);
 const evidence=r.occupiedDualContacts.coexistenceUnequalOffsets.branch;
 assert.deepEqual([evidence.prefixMs,evidence.commonMs,evidence.secondOnlyMs,evidence.tailMatchedMs],
  [7*hour,5*hour,2*hour,hour]);
});

test('unequal checked bookings keep a real zero separate from evidence in the longer booking',()=>{
 const a='2024-10-25',b='2024-11-02';
 const r=reviewCandidateDates({...birth,birthDate:'1994-03-03'},{...options,start:a,time:'22:00',windowEnd:'05:00'});
 const c=compareReviewedDateEvidence(r,a,b);
 const actual=c.occupiedDualContacts;
 const matched=axis=>axis.totals['same-contact']+axis.totals['different-contacts'];
 assert.deepEqual([matched(actual.first.axes.branch),matched(actual.second.axes.branch)],[0,8*hour]);
 const expected={prefixMs:7*hour,commonMs:0,firstOnlyMs:0,secondOnlyMs:7*hour,longer:'second',tailMs:hour,tailMatchedMs:hour};
 assert.deepEqual(actual.coexistenceUnequalOffsets?.branch,expected);
 assert.deepEqual(compareReviewedDateEvidence(r,b,a).occupiedDualContacts.coexistenceUnequalOffsets?.branch,
  {...expected,firstOnlyMs:7*hour,secondOnlyMs:0,longer:'first'});
 assert.equal(actual.coexistenceWindowShare?.branch,undefined);
 const windows=c.concurrentWindowPeriods;
 const partial=structuredClone(windows);
 partial.first.slices[0].natalEvidence.ilun.branch=null;
 assert.equal(compareOccupiedDateDualContacts(partial).coexistenceUnequalOffsets?.branch,undefined);
 const bothZero=structuredClone(windows);
 for(const window of [bothZero.first,bothZero.second])for(const slice of window.slices)
  for(const layer of Object.values(slice.natalEvidence))layer.branch.matches=[];
 assert.equal(compareOccupiedDateDualContacts(bothZero).coexistenceUnequalOffsets?.branch,undefined);
});
