import test from 'node:test';
import assert from 'node:assert/strict';
import {workedDateExample} from './worked-calendar-examples.mjs';
import {reviewCandidateDates,compareReviewedDateEvidence} from './date-review.mjs';
test('the fixed unknown-time date preset reproduces two different possible birth Day branches',()=>{
 const input=workedDateExample('?example=date-selection-uncertain-birth-day&birthTime=12:00');
 const {birthDate,birthTime,zone,dayRule,start,end,time}=input;
 assert.equal(input.explicitUnknownTime,true);
 assert.equal(birthTime,'');
 const r=reviewCandidateDates({birthDate,birthTime,zone,dayRule},{start,end,time,zone,position:'day'});
 const pair=compareReviewedDateEvidence(r,start,end);
 const clash=pair.possibleDayBranchRules.rules.find(row=>row.id==='six-clash');
 assert.deepEqual([clash.first,clash.second,clash.shared],[['Myo'],['Jin'],[]]);
 assert.equal(workedDateExample('?example=date-selection-uncertain-birth-day&example=date-selection-natal-cues'),null);
});
