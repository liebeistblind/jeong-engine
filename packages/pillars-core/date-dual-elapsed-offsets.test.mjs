import assert from 'node:assert/strict';
import test from 'node:test';
import {compareReviewedDateEvidence,reviewCandidateDates} from './date-review.mjs';
import {compareOccupiedDateDualContacts} from './date-window-dual-contacts.mjs';

const zone='Asia/Seoul',dayRule='midnight',h=3600000;
const birth={birthDate:'1998-03-18',birthTime:'10:10',zone,dayRule};
const start='2026-02-02',end='2026-02-03';
const settings={zone,dayRule,start,end,position:'hour',time:'23:00',windowEnd:'01:00',endDayOffset:1};
const compare=(record=birth,opts=settings)=>compareReviewedDateEvidence(reviewCandidateDates(record,opts),start,end);
const take=p=>p.occupiedDualContacts.coexistenceOffsets?.branch;

test('equal dual evidence from the same exact sign pair falls in opposite hours',()=>{
 const p=compare(),a=take(p);
 assert.deepEqual(a,{elapsedMs:h,commonMs:0,eachOnlyMs:h,common:[],
  first:[{startOffsetMs:h,endOffsetMs:h*2,elapsedMs:h}],second:[{startOffsetMs:0,endOffsetMs:h,elapsedMs:h}]});
 for(const side of ['first','second']){
  const f=p.occupiedDualContacts[side].axes.branch;
  assert.equal(f.totals['same-contact'],h);
  assert.deepEqual(f.intervals.find(x=>x.state==='same-contact').contacts.map(c=>[c.natal,c.observed]),[['Sa','Sin']]);
 }
 assert.deepEqual(take(compareReviewedDateEvidence(reviewCandidateDates(birth,settings),end,start)),{...a,first:a.second,second:a.first});
 const c=compare({...birth,birthTime:''});
 assert.equal(take(c),undefined);
 const fixed=c.conditionalDualContacts.alternatives.find(r=>r.branch==='Sa');
 assert.deepEqual(fixed.comparison.coexistenceOffsets.branch,a);
 assert.equal(take(compare(birth,{...settings,unavailableDates:[end]})),undefined);
});

test('equal offsets, gaps in trace and unknown evidence do not produce a comparison',()=>{
 const {concurrentWindowPeriods:w}=compare();
 const partial=structuredClone(w);
 partial.first.slices[0].natalEvidence.wolun.branch=null;
 assert.equal(compareOccupiedDateDualContacts(partial).coexistenceOffsets?.branch,undefined);
 const gap=structuredClone(w);gap.first.slices[1].startUtc=gap.first.slices[0].startUtc;
 assert.equal(compareOccupiedDateDualContacts(gap).coexistenceOffsets?.branch,undefined);
 assert.equal(compareOccupiedDateDualContacts({first:w.first,second:w.first}).coexistenceOffsets?.branch,undefined);
});
