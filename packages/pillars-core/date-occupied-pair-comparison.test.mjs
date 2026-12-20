import assert from 'node:assert/strict';
import {test} from 'node:test';
import {compareReviewedDateEvidence,reviewCandidateDates} from './date-review.mjs';

const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const options={start:'2010-11-06',end:'2010-11-07',zone:'America/St_Johns',time:'00:00',
 windowEnd:'00:05',fold:'earlier',endFold:'later'};
const pair=(opts,chart=birth)=>compareReviewedDateEvidence(reviewCandidateDates(chart,opts),opts.start,opts.end);
test('A matching day can be present only inside the other booked window',()=>{
 const p=pair(options),observed=p.occupiedDays;
 assert.equal(p.layers.ilun.firstPillar,'Gyeong Sin');
 assert.equal(p.layers.ilun.secondPillar,'Sin Yu');
 assert.deepEqual(observed.second.sequence.map(r=>[r.pillar,r.where]),[
  ['Sin Yu','start'],['Gyeong Sin','boundary'],['Sin Yu','boundary'],
 ]);
 assert.deepEqual(observed.observed,[
  {pillar:'Gyeong Sin',status:'witnessed-in-both',firstVisits:[0],secondVisits:[1]},
  {pillar:'Sin Yu',status:'witnessed-in-second-only',firstVisits:[],secondVisits:[0,2]},
 ]);
 assert.equal(observed.second.sequence[1].utc,'2010-11-07T02:31:00.000Z');
 assert.ok(observed.second.sequence[1].evidence.branch.natal);
 assert.equal(p.first.planStatus,'possible');
 assert.equal(p.second.planStatus,'possible');
});

test('An unresolved window does not become absence and absence of a window leaves the old reference-only comparison',()=>{
 const unfinished=pair({...options,time:'23:30',windowEnd:'00:00',endDayOffset:1,endFold:''}).occupiedDays;
 assert.equal(unfinished.first.status,'clock-unresolved');
 assert.equal(unfinished.observed[0].status,'first-window-unchecked');
 const none=pair({...options,time:'',windowEnd:''}).occupiedDays;
 assert.equal(none,null);
 const noBirth=pair(options,null);
 assert.equal(noBirth.status,'schedule-only');
 assert.equal(noBirth.occupiedDays,undefined);
});

test('window comparison keeps a skipped start separate from a skipped finish and never records zero time for either',()=>{
 const common={start:'2024-03-09',end:'2024-03-10',zone:'America/New_York'};
 for(const {time,windowEnd,status,clockIssue} of [
  {time:'02:15',windowEnd:'03:15',status:'start-clock-unresolved',clockIssue:'clock-gap'},
  {time:'01:30',windowEnd:'02:15',status:'clock-unresolved',clockIssue:'end-clock-gap'},
 ]){
  const review=reviewCandidateDates(birth,{...common,time,windowEnd});
  const compare=(a,b)=>compareReviewedDateEvidence(review,a,b).occupiedDays;
  const view=compare(common.start,common.end);
  assert.deepEqual(view.second,{status,clockIssue,sequence:[]});
  assert.ok(view.elapsed.first.elapsedMs>0);
  assert.equal(view.elapsed.second,null);
  assert.ok(view.observed.every(row=>row.status==='second-window-unchecked'));
  const reverse=compare(common.end,common.start);
  assert.deepEqual(reverse.first,view.second);
  assert.ok(reverse.observed.every(row=>row.status==='first-window-unchecked'));
 }
});

test('a repeated start or finish requires selecting the occurrence for that boundary only',()=>{
 const common={start:'2024-11-02',end:'2024-11-03',zone:'America/New_York'};
 for(const [time,windowEnd,clockIssue,choice] of [
  ['01:15','02:15','clock-ambiguous','fold'],
  ['00:15','01:15','end-clock-ambiguous','endFold'],
 ]){
  const options={...common,time,windowEnd};
  assert.equal(pair(options).occupiedDays.second.clockIssue,clockIssue);
  assert.equal(pair(options).occupiedDays.elapsed.second,null);
  const early=pair({...options,[choice]:'earlier'}).occupiedDays;
  const late=pair({...options,[choice]:'later'}).occupiedDays;
  assert.equal(early.second.status,'checked');
  assert.equal(late.second.status,'checked');
  assert.equal(Math.abs(early.elapsed.second.elapsedMs-late.elapsed.second.elapsedMs),3600000);
  assert.equal(early.elapsed.first.elapsedMs,late.elapsed.first.elapsedMs);
 }
});
