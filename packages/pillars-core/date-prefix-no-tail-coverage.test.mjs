import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewCandidateDates,compareReviewedDateEvidence} from './date-review.mjs';
const person={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'};
const options={start:'2024-10-24',end:'2024-11-02',time:'23:00',windowEnd:'03:00',
 endDayOffset:1,zone:'America/New_York',dayRule:'midnight',position:'day'};
const hour=3600000;
const pick=result=>result.occupiedDateRuleDurations.rules.find(x=>x.id==='six-clash'&&x.natal==='Myo'&&x.observed==='Yu');
test('fall-back extra hour adds no match, while the common comparison length shows support only on the first booking',()=>{
 const checked=reviewCandidateDates(person,options);
 const row=pick(compareReviewedDateEvidence(checked,options.start,options.end));
 assert.deepEqual([row.first.elapsedMs,row.second.elapsedMs,row.first.unresolvedMs,row.second.unresolvedMs],[hour,0,0,0]);
 const expected={prefixMs:4*hour,commonMs:0,firstOnlyMs:hour,secondOnlyMs:0,longer:'second',tailMs:hour,tailMatchedMs:0};
 assert.deepEqual(row.alignedComparablePrefix,expected);
 assert.deepEqual(pick(compareReviewedDateEvidence(checked,options.end,options.start)).alignedComparablePrefix,{
  ...expected,firstOnlyMs:0,secondOnlyMs:hour,longer:'first',
 });
 const excluded=reviewCandidateDates(person,{...options,unavailableDates:[options.end]});
 const noWindow=compareReviewedDateEvidence(excluded,options.start,options.end).occupiedDateRuleDurations;
 assert.equal(noWindow?.rules.find(x=>x.id==='six-clash'&&x.natal==='Myo'&&x.observed==='Yu')?.alignedComparablePrefix,undefined);
});
