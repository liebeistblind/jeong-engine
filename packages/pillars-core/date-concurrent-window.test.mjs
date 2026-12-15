import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reviewCandidateDates,compareReviewedDateEvidence} from './date-review.mjs';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const run=o=>compareReviewedDateEvidence(reviewCandidateDates(birth,o),o.start,o.end).concurrentWindowPeriods;

test('one overnight window has a separate Ilun change followed by a combined Ipchun transition',()=>{
 const {first,second}=run({start:'2024-02-02',end:'2024-02-03',zone:'Asia/Seoul',time:'23:00',windowEnd:'18:00',endDayOffset:1});
 assert.deepEqual(first.changed,['ilun']);
 assert.deepEqual(second.slices.map(s=>s.changes),[[],['ilun'],['seun','wolun']]);
 assert.deepEqual(second.slices.map(s=>s.pillars),[
  {seun:'Gye Myo',wolun:'Eul Chuk',ilun:'Jeong Yu'},
  {seun:'Gye Myo',wolun:'Eul Chuk',ilun:'Mu Sul'},
  {seun:'Gap Jin',wolun:'Byeong In',ilun:'Mu Sul'},
 ]);
 assert.equal(second.slices[2].startUtc,'2024-02-04T08:26:49.630Z');
 assert.equal(second.slices.reduce((sum,s)=>sum+s.elapsedMs,0),19*3600000);
});

test('a day-pillar re-entry occupies a distinct interval rather than merging chronological segments',()=>{
 const {second}=run({start:'2010-11-06',end:'2010-11-07',zone:'America/St_Johns',time:'00:00',windowEnd:'00:05',fold:'earlier',endFold:'later'});
 assert.deepEqual(second.slices.map(s=>s.pillars.ilun),['Sin Yu','Gyeong Sin','Sin Yu']);
 assert.deepEqual(second.slices.map(s=>s.elapsedMs),[60000,3540000,300000]);
 assert.ok(second.slices.slice(1).every((s,i)=>s.startUtc===second.slices[i].endExclusiveUtc));
});

test('one inaccessible solar range keeps Ilun without substituting year or month',()=>{
 const {first,second}=run({start:'1901-02-03',end:'1901-02-04',zone:'UTC',time:'12:00',windowEnd:'13:00'});
 assert.equal(first.status,'partial');
 assert.deepEqual(first.withheld,['seun','wolun']);
 assert.deepEqual(first.slices[0].pillars,{seun:null,wolun:null,ilun:'Im Ja'});
 assert.equal(second.status,'checked');
});