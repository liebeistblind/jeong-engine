import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewCandidateDates,compareReviewedDateEvidence as compare} from './date-review.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-18',birthTime:'',zone,dayRule:'late-rat'};
const options={position:'hour',zone,dayRule:'late-rat',start:'2024-07-08',end:'2024-07-09',time:'22:30'};
const m=60000;
const get=(end,swap=false,patch={},form={})=>{
 const review=reviewCandidateDates({...birth,...patch},{...options,windowEnd:end,...form});
 return compare(review,...(swap?[options.end,options.start]:[options.start,options.end]));
};
const witness=(end,swap=false)=>{
 const result=get(end,swap).possibleHourBranchWindowEvidence;
 return result?.pairedComparisons.find(x=>x.id==='six-clash');
};
test('same unknown Hour branch is kept fixed across both windows before forming the comparison',()=>{
 const result=get('23:00');
 assert.equal(result.layers.ilun.branch.status,'unconfirmed-birth-sign');
 const summary=witness('23:00');
 assert.equal(summary.status,'depends-on-possible-branch');
 assert.deepEqual([summary.minMs/m,summary.maxMs/m],[-30,30]);
 assert.deepEqual(summary.branchCases.filter(c=>c.differenceMs!==0).map(c=>[c.natalBranch,c.firstMs/m,c.secondMs/m]).sort(),[
  ['Jin',0,30],['Myo',30,0]
 ]);
 assert.equal(summary.branchCases.length,12);
 const swap=witness('23:00',true);
 assert.deepEqual(swap.branchCases.find(c=>c.natalBranch==='Jin'),{natalBranch:'Jin',firstMs:30*m,secondMs:0,differenceMs:30*m});
});
test('extending both windows ties Jin but another feasible Hour still reverses the order',()=>{
 const summary=witness('23:30');
 assert.equal(summary.status,'depends-on-possible-branch');
 assert.deepEqual([summary.minMs/m,summary.maxMs/m],[-30,30]);
 assert.deepEqual(summary.branchCases.find(c=>c.natalBranch==='Jin'),{natalBranch:'Jin',firstMs:30*m,secondMs:30*m,differenceMs:0});
 assert.deepEqual(summary.branchCases.find(c=>c.natalBranch==='Sa'),{natalBranch:'Sa',firstMs:0,secondMs:30*m,differenceMs:-30*m});
});
test('no finish, known birth Hour, and unresolved correction do not produce a conditional comparison',()=>{
 assert.equal(get('').possibleHourBranchWindowEvidence,null);
 assert.equal(get('23:30',false,{birthTime:'10:10'}).possibleHourBranchWindowEvidence,undefined);
 const corrected=get('23:30',false,{birthLongitude:127}).possibleHourBranchWindowEvidence;
 assert.equal(corrected.clockBasis,'mean-solar');
 assert.deepEqual(corrected.pairedComparisons.find(row=>row.id==='six-clash').branchCases,witness('23:30').branchCases);
 assert.equal(get('23:30',false,{dayRule:'midnight',birthLongitude:127}).possibleHourBranchWindowEvidence,null);
 assert.equal(get('23:30',false,{},{position:'month'}).possibleHourBranchWindowEvidence,undefined);
});
