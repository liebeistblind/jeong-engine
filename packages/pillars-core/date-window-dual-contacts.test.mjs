import assert from 'node:assert/strict';
import test from 'node:test';
import {compareReviewedDateEvidence,reviewCandidateDates} from './date-review.mjs';
import {compareOccupiedDateDualContacts,compareConditionalDateDualContacts} from './date-window-dual-contacts.mjs';

const zone='Asia/Seoul',dayRule='midnight',hour=3600000;
const birth={birthDate:'1998-03-18',birthTime:'10:10',zone,dayRule};
const first='2026-01-22',second='2026-02-04';
const options={start:first,end:second,time:'23:00',windowEnd:'01:00',endDayOffset:1,zone,dayRule,position:'hour'};

test('equal time with both cues can use a single exact contact or separate signs across periods',()=>{
 const review=reviewCandidateDates(birth,options),result=compareReviewedDateEvidence(review,first,second).occupiedDualContacts;
 const read=side=>result[side].axes.branch.intervals.map(r=>[r.state,r.elapsedMs,r.contacts.map(x=>x.observed)]);
 assert.deepEqual(read('first'),[['same-contact',hour,['Sin']],['coordination-only',hour,['Yu']]]);
 assert.deepEqual(read('second'),[['different-contacts',hour,['In','Yu']],['adjustment-only',hour,['In']]]);
 assert.deepEqual(result.first.axes.branch.intervals[0].contacts[0].adjustment.map(x=>x.id),['six-break','punishment-pair']);
 assert.ok(result.second.axes.branch.intervals[0].contacts.find(x=>x.observed==='In').adjustment.every(r=>r.level==='wolun'));
 const reverse=compareReviewedDateEvidence(review,second,first).occupiedDualContacts;
 assert.deepEqual(reverse.first,result.second);assert.deepEqual(reverse.second,result.first);
 assert.equal(compareReviewedDateEvidence(reviewCandidateDates(null,options),first,second).occupiedDualContacts,undefined);
});

test('an unknown Hour Pillar cannot turn into a zero-coexistence finding',()=>{
 const result=compareReviewedDateEvidence(reviewCandidateDates({...birth,birthTime:''},options),first,second).occupiedDualContacts;
 for(const side of ['first','second']){
  assert.equal(result[side].axes.branch.totals.unresolved,2*hour);
  assert.equal(result[side].axes.branch.totals.neither,0);
 }
});

test('known mixed evidence survives missing levels without falsely proving distinct contacts',()=>{
 const make=(observed,ids,natal='Sa')=>({natal,observed,matches:ids.map(id=>({id,label:id,category:'structural-relation'}))});
 const edge={startUtc:'2026-01-01T00:00:00.000Z',endExclusiveUtc:'2026-01-01T01:00:00.000Z',elapsedMs:hour};
 const first={status:'partial',slices:[{...edge,natalEvidence:{
  wolun:{branch:make('In',['six-harm'])},ilun:{branch:make('Yu',['half-combination'])},
 }}]};
 const second={status:'partial',slices:[{...edge,natalEvidence:{ilun:{branch:make('Sin',['six-harmony','six-break'])}}}]};
 const result=compareOccupiedDateDualContacts({first,second});
 assert.equal(result.first.axes.branch.totals['both-contact-unresolved'],hour);
 assert.equal(result.first.axes.branch.totals['different-contacts'],0);
 assert.equal(result.second.axes.branch.totals['same-contact'],hour);
 assert.equal(result.second.axes.stem.totals.unresolved,hour);
});

test('one hypothetical birth branch stays fixed when comparing the two overnight windows',()=>{
 const review=reviewCandidateDates({...birth,birthTime:''},options);
 const {conditionalDualContacts:conditional,occupiedDualContacts:confirmed}=compareReviewedDateEvidence(review,first,second);
 assert.deepEqual(conditional.groups,{both:1,firstOnly:4,secondOnly:6,neither:1});
 assert.equal(conditional.alternatives.length,12);
 const sa=conditional.alternatives.find(x=>x.branch==='Sa');
 assert.equal(sa.group,'both');
 const known=compareReviewedDateEvidence(reviewCandidateDates(birth,options),first,second);
 for(const side of ['first','second']){
  assert.equal(confirmed[side].axes.branch.totals.unresolved,2*hour);
  assert.deepEqual(sa.comparison[side].axes.branch.intervals,known.occupiedDualContacts[side].axes.branch.intervals);
 }
 assert.equal(known.conditionalDualContacts,undefined);
 const reverse=compareReviewedDateEvidence(review,second,first).conditionalDualContacts;
 assert.deepEqual(reverse.groups,{both:1,firstOnly:6,secondOnly:4,neither:1});
 assert.equal(compareReviewedDateEvidence(reviewCandidateDates(null,options),first,second).conditionalDualContacts,undefined);
});

test('conditional contrasts leave an excluded or unchecked window unresolved',()=>{
 const review=reviewCandidateDates({...birth,birthTime:''},options);
 const pair=compareReviewedDateEvidence(review,first,second);
 const windows=pair.concurrentWindowPeriods;
 const incomplete={...windows,second:{...windows.second,status:'partial'}};
 assert.equal(compareConditionalDateDualContacts(incomplete,review.hourBranches),null);
 const invalid={...windows,second:{...windows.second,slices:windows.second.slices.map((x,i)=>i?{...x,elapsedMs:x.elapsedMs-1}:x)}};
 assert.equal(compareConditionalDateDualContacts(invalid,review.hourBranches),null);
});
