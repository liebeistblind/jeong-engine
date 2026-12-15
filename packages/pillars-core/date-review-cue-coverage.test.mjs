import assert from 'node:assert/strict';
import {test} from 'node:test';
import {compareReviewedDateEvidence as compare,reviewCandidateDates as review} from './date-review.mjs';

const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const dates={position:'year',start:'2024-07-04',end:'2024-07-07'};
const day='2024-07-05';
const cue=view=>view.cueCoverage.cues.find(x=>x.axis==='branch'&&x.id==='half-combination'&&x.observed==='O');

test('Same chart cue loses its daily repeat while its month still supports it on the other date',()=>{
 const reviewed=review(birth,dates),actual=compare(reviewed,day,'2024-07-06');
 const exact={axis:'branch',id:'half-combination',category:'structural-relation',label:'Half combination',
  natal:'Sul',observed:'O',status:'retained-levels-changed',firstLevels:['wolun','ilun'],secondLevels:['wolun'],
  uncheckedFirst:[],uncheckedSecond:[]};
 assert.deepEqual(cue(actual),exact);
 assert.deepEqual(cue(compare(reviewed,'2024-07-06',day)),{...exact,firstLevels:exact.secondLevels,secondLevels:exact.firstLevels});
 assert.equal(compare(reviewed,day,'2024-07-07').first.planStatus,actual.first.planStatus);
});

test('A skipped candidate cannot disprove an observed chart cue on the other date',()=>{
 const excluded=compare(review(birth,{...dates,unavailableDates:['2024-07-06']}),day,'2024-07-06');
 assert.equal(excluded.second.status,'excluded');
 assert.equal(cue(excluded).status,'first-observed-second-partial');
 assert.deepEqual(cue(excluded).uncheckedSecond,['seun','wolun','ilun']);
 assert.equal(compare(review(null,dates),day,'2024-07-06').cueCoverage,undefined);
});
