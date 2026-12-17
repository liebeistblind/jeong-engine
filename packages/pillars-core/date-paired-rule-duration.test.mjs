import test from 'node:test';
import assert from 'node:assert/strict';
import {pairedRuleDuration} from './date-paired-rule-duration.mjs';
import {reviewCandidateDates,compareReviewedDateEvidence as compare} from './date-review.mjs';

const zone='Asia/Seoul',birth={birthDate:'1994-03-18',birthTime:'',zone,dayRule:'late-rat'};
const o={position:'day',zone,dayRule:'late-rat',start:'2024-07-08',end:'2024-07-09',time:'22:30'};
const clash=(windowEnd,swap=false)=>{
 const r=reviewCandidateDates(birth,{...o,windowEnd});
 return compare(r,...(swap?[o.end,o.start]:[o.start,o.end])).possibleDayBranchWindowEvidence
  ?.pairedComparisons.find(x=>x.id==='six-clash');
};
const minutes=x=>[x.status,x.minMs/60000,x.maxMs/60000];

test('one shared natal case per pair distinguishes a possible tie from a reversal',()=>{
 assert.deepEqual(minutes(clash('23:30')),['first-longer-or-equal',0,30]);
 assert.deepEqual(minutes(clash('23:30',true)),['second-longer-or-equal',-30,0]);
 assert.deepEqual(minutes(clash('23:00')),['depends-on-possible-branch',-30,30]);
 assert.equal(clash(''),undefined);
});
test('makes the tied branch and both directions in a reversal independently inspectable',()=>{
 const cases=(windowEnd,swap=false)=>Object.fromEntries(clash(windowEnd,swap).branchCases.map(c=>[
  c.natalBranch,[c.firstMs/60000,c.secondMs/60000,c.differenceMs/60000],
 ]));
 assert.deepEqual(cases('23:30'),{Myo:[30,0,30],Jin:[30,30,0]});
 assert.deepEqual(cases('23:00'),{Myo:[30,0,30],Jin:[0,30,-30]});
 assert.deepEqual(cases('23:00',true),{Myo:[0,30,-30],Jin:[30,0,30]});
});
test('same per-candidate bounds can support a different conclusion after changing case keys',()=>{
 const first=new Map([['Myo',45],['Jin',75]]);
 const second=new Map([['Jin',60],['Myo',30]]);
 const shifted=new Map([['Myo',60],['Jin',30]]);
 assert.deepEqual(pairedRuleDuration(first,second),{status:'first-always-longer',minMs:15,maxMs:15});
 assert.deepEqual(pairedRuleDuration(first,shifted),{status:'depends-on-possible-branch',minMs:-15,maxMs:45});
});
test('duration missing for one case and unmatched case keys never become zero',()=>{
 const first=new Map([['Myo',45],['Jin',75]]);
 assert.equal(pairedRuleDuration(first,new Map([['Jin',null],['Myo',30]])),null);
 assert.equal(pairedRuleDuration(first,new Map([['Other',60],['Myo',30]])),null);
 assert.deepEqual(pairedRuleDuration(first,first),{status:'always-equal',minMs:0,maxMs:0});
});
