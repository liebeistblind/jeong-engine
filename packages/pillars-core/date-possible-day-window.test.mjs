import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewCandidateDates,compareReviewedDateEvidence as compare} from './date-review.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-18',birthTime:'',zone,dayRule:'late-rat'};
const options={position:'day',zone,dayRule:'late-rat',start:'2024-07-08',end:'2024-07-09',time:'22:30',windowEnd:'23:30'};
const run=(b= birth,o=options)=>compare(reviewCandidateDates(b,o),o.start,o.end).possibleDayBranchWindowEvidence;
const clashes=v=>v.alternatives.map(({natalBranch,rules})=>{
 const r=rules.find(r=>r.id==='six-clash');
 return [natalBranch,r.firstMs,r.secondMs,r.firstSigns,r.secondSigns];
});
test('conditioned timings hold one birth branch fixed for each pair of occupied windows',()=>{
 const r=run();
 assert.equal(r.firstElapsedMs,3600000);
 assert.equal(r.secondElapsedMs,3600000);
 assert.deepEqual(clashes(r),[['Myo',1800000,0,['Yu'],[]],['Jin',1800000,1800000,['Sul'],['Sul']]]);
});
test('a terminal-only pillar receives no time, and incomplete windows do not become zero evidence',()=>{
 const r=run(birth,{...options,windowEnd:'23:00'});
 assert.deepEqual(clashes(r),[['Myo',1800000,0,['Yu'],[]],['Jin',0,1800000,[],['Sul']]]);
 assert.equal(run(birth,{...options,windowEnd:''}),null);
 assert.equal(run(birth,{...options,unavailableDates:[options.end]})??null,null);
 assert.equal(run({...birth,birthTime:'23:12'}),undefined);
});
