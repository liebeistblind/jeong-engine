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

test('a nonexistent booking finish does not erase the other checked candidate branch',()=>{
 const optionsNY={...options,zone:'America/New_York',start:'2024-03-08',end:'2024-03-10',time:'00:30',windowEnd:'02:30'};
 const r=reviewCandidateDates(birth,optionsNY);
 const first=compare(r,optionsNY.start,optionsNY.end).possibleDayBranchWindowEvidence;
 const reversed=compare(r,optionsNY.end,optionsNY.start).possibleDayBranchWindowEvidence;
 assert.equal(first.status,'partial');
 assert.equal(first.firstElapsedMs,7200000);
 assert.equal(first.secondElapsedMs,null);
 assert.deepEqual(first.clockIssues,{first:null,second:'end-clock-gap'});
 const rule=first.alternatives.find(x=>x.natalBranch==='Myo').rules.find(x=>x.id==='half-combination');
 assert.deepEqual([rule.firstMs,rule.secondMs,rule.firstSigns],[7200000,null,['Mi']]);
 assert.equal(reversed.status,'partial');
 assert.deepEqual(reversed.clockIssues,{first:'end-clock-gap',second:null});
 assert.equal(reversed.alternatives.find(x=>x.natalBranch==='Myo').rules.find(x=>x.id==='half-combination').secondMs,7200000);
 assert.deepEqual(first.pairedComparisons,[]);
 assert.deepEqual(reversed.pairedComparisons,[]);
});

test('a repeated booking finish is withheld until its own occurrence is chosen',()=>{
 const ny={...options,zone:'America/New_York',start:'2024-11-02',end:'2024-11-03',time:'00:15',windowEnd:'01:30'};
 const read=patch=>compare(reviewCandidateDates(birth,{...ny,...patch}),ny.start,ny.end).possibleDayBranchWindowEvidence;
 const unresolved=read({});
 assert.equal(unresolved.status,'partial');
 assert.deepEqual(unresolved.clockIssues,{first:null,second:'end-clock-ambiguous'});
 assert.equal(unresolved.firstElapsedMs,4500000);
 assert.equal(unresolved.secondElapsedMs,null);
 assert.deepEqual(unresolved.pairedComparisons,[]);
 const earlier=read({endFold:'earlier'}),later=read({endFold:'later'});
 assert.equal(earlier.status,'checked');
 assert.equal(later.status,'checked');
 assert.equal(earlier.secondElapsedMs,4500000);
 assert.equal(later.secondElapsedMs,8100000);
});

test('an unresolved booking start does not erase the other reviewed window',()=>{
 const same={...options,zone:'America/New_York',start:'2024-03-09',end:'2024-03-10',time:'02:30',windowEnd:'04:30'};
 const read=(args,patch={})=>compare(reviewCandidateDates(birth,{...args,...patch}),args.start,args.end).possibleDayBranchWindowEvidence;
 const skipped=read(same);
 assert.equal(skipped.status,'partial');
 assert.deepEqual(skipped.clockIssues,{first:null,second:'clock-gap'});
 assert.deepEqual([skipped.firstElapsedMs,skipped.secondElapsedMs],[7200000,null]);
 assert.deepEqual(skipped.pairedComparisons,[]);
 const fall={...same,start:'2024-11-02',end:'2024-11-03',time:'01:30',windowEnd:'03:00'};
 const repeated=read(fall);
 assert.equal(repeated.status,'partial');
 assert.deepEqual(repeated.clockIssues,{first:null,second:'clock-ambiguous'});
 assert.deepEqual([read(fall,{fold:'earlier'}).secondElapsedMs,read(fall,{fold:'later'}).secondElapsedMs],[9000000,5400000]);
});
