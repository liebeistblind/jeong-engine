import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reviewCandidateDates,compareReviewedDateEvidence} from './date-review.mjs';

const zone='Asia/Seoul';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone};
const window={start:'2024-02-02',end:'2024-02-03',zone,time:'23:00',windowEnd:'18:00',endDayOffset:1};
function inspect(chart=birth,options=window){
 return compareReviewedDateEvidence(reviewCandidateDates(chart,options),options.start,options.end).concurrentWindowPeriods;
}
const summarize=(s,level)=> {
 const {branch}=s.natalEvidence[level];
 return [branch.natal,branch.observed,branch.status,branch.matches.map(rule=>rule.id)];
};

test('an overnight window keeps each rule with the natal anchor and level in effect',()=>{
 const {second}=inspect();
 const [initial,midnight,ipchun]=second.slices;
 assert.deepEqual(summarize(initial,'ilun'),['Myo','Yu','matched',['six-clash']]);
 assert.deepEqual(summarize(midnight,'ilun'),['Myo','Sul','matched',['six-harmony']]);
 assert.deepEqual(summarize(ipchun,'ilun'),summarize(midnight,'ilun'));
 assert.deepEqual(summarize(midnight,'seun'),['Myo','Myo','no-supported-match',[]]);
 assert.deepEqual(summarize(ipchun,'seun'),['Myo','Jin','matched',['six-harm']]);
 assert.deepEqual(summarize(ipchun,'wolun'),['Myo','In','no-supported-match',[]]);
 assert.equal(second.slices.reduce((sum,row)=>sum+row.elapsedMs,0),19*3600000);
});

test('missing natal and missing solar coverage have distinct window evidence',()=>{
 const {second}=inspect({...birth,birthTime:''},{...window,position:'hour'});
 assert.equal(second.status,'checked');
 for(const row of second.slices)for(const [level,evidence] of Object.entries(row.natalEvidence)){
  assert.equal(evidence.branch.status,'unknown',level);
  assert.equal(evidence.branch.natal,null);
  assert.deepEqual(evidence.branch.matches,[]);
 }
 const {first}=inspect(birth,{start:'1901-02-03',end:'1901-02-04',zone:'UTC',time:'12:00',windowEnd:'13:00'});
 assert.equal(first.status,'partial');
 assert.equal(first.slices[0].natalEvidence.seun,null);
 assert.equal(first.slices[0].natalEvidence.wolun,null);
 assert.equal(first.slices[0].natalEvidence.ilun.branch.natal,'Myo');
});
