import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewCandidateDates,compareReviewedDateEvidence} from './date-review.mjs';
const zone='Asia/Seoul';
const birth={birthDate:'1994-03-18',birthTime:'',zone};
const form={start:'2024-07-05',end:'2024-07-09',time:'12:00',zone,position:'hour'};
const run=(person=birth,changes={})=>{
 const options={...form,...changes};
 const review=reviewCandidateDates(person,options);
 return {review,pair:compareReviewedDateEvidence(review,options.start,options.end)};
};
test('different unconfirmed hour branches can support the same rule separately, with no confirmed match',()=>{
 const {review,pair}=run();
 const {rules,firstIlun,secondIlun}=pair.possibleHourBranchRules;
 assert.deepEqual([firstIlun,secondIlun],['O','Sul']);
 assert.equal(pair.layers.ilun.branch.status,'unconfirmed-birth-sign');
 assert.deepEqual(pair.layers.ilun.branch.shared,[]);
 assert.deepEqual(rules.find(row=>row.id==='six-clash'),{
  id:'six-clash',label:'Six clash',first:['Ja'],second:['Jin'],shared:[],status:'different-hour-branches'
 });
 assert.deepEqual(rules.find(row=>row.id==='six-harmony').first,['Mi']);
 assert.deepEqual(rules.find(row=>row.id==='six-harmony').second,['Myo']);
 assert.deepEqual(review.shortlist,reviewCandidateDates(null,form).shortlist);
});
test('at least one possible hour can sometimes support the same rule on both dates without confirming it',()=>{
 const {pair}=run(birth,{start:'2024-07-01',end:'2024-07-09'});
 const route=pair.possibleHourBranchRules.rules.find(row=>row.id==='half-combination');
 assert.equal(route.status,'shared-hour-branch');
 assert.ok(route.shared.includes('O'));
 assert.equal(pair.layers.ilun.branch.status,'unconfirmed-birth-sign');
});
test('a provided hour removes the conditional view and an unresolved correction does not infer one',()=>{
 assert.equal(run({...birth,birthTime:'10:10'}).pair.possibleHourBranchRules,null);
 assert.equal(run(birth,{position:'month'}).pair.possibleHourBranchRules,null);
 const corrected=run({...birth,birthLongitude:127}).pair.possibleHourBranchRules;
 assert.deepEqual(corrected,{status:'withheld',reason:'longitude-correction-unresolved',rules:[]});
});
test('Longitude-corrected branches can be compared only when all confirmed anchors survive',()=>{
 const correctedBirth={...birth,dayRule:'late-rat',birthLongitude:127.5};
 const {review,pair}=run(correctedBirth);
 assert.equal(review.hourBranches.clockBasis,'mean-solar');
 assert.equal(pair.possibleHourBranchRules.clockBasis,'mean-solar');
 assert.equal(pair.layers.ilun.branch.status,'unconfirmed-birth-sign');
 assert.deepEqual(pair.layers.ilun.branch.shared,[]);
 const clash=pair.possibleHourBranchRules.rules.find(row=>row.id==='six-clash');
 assert.deepEqual([clash.first,clash.second,clash.shared],[['Ja'],['Jin'],[]]);
 assert.deepEqual(review.shortlist,reviewCandidateDates(null,form).shortlist);
 const incompatible=run({...correctedBirth,dayRule:'midnight'}).pair;
 assert.deepEqual(incompatible.possibleHourBranchRules,{status:'withheld',reason:'longitude-correction-unresolved',rules:[]});
 assert.equal(incompatible.possibleHourBranchWindowEvidence,null);
});

test('One feasible natal branch can have different rules on the two clocks without changing the shortlist',()=>{
 const {review,pair}=run();
 const view=pair.possibleHourBranchRules;
 const transition=sign=>view.branchTransitions.find(({natalBranch})=>natalBranch===sign);
 const ids=(sign,key)=>transition(sign)[key].map(({id})=>id);
 assert.deepEqual(ids('Chuk','shared'),[]);
 assert.deepEqual(ids('Chuk','firstOnly'),['six-harm']);
 assert.deepEqual(ids('Chuk','secondOnly'),['punishment-pair']);
 assert.deepEqual(transition('Sa'),{natalBranch:'Sa',shared:[],firstOnly:[],secondOnly:[]});
 assert.equal(view.branchTransitions.length,12);
 const reversed=compareReviewedDateEvidence(review,form.end,form.start).possibleHourBranchRules;
 const chuk=reversed.branchTransitions.find(r=>r.natalBranch==='Chuk');
 assert.deepEqual(chuk.firstOnly,transition('Chuk').secondOnly);
 assert.deepEqual(chuk.secondOnly,transition('Chuk').firstOnly);
 assert.deepEqual(review.shortlist,reviewCandidateDates(null,form).shortlist);
});

test('A rule can stay shared with the same natal branch rather than requiring a different time',()=>{
 const {pair}=run(birth,{start:'2024-07-01',end:'2024-07-09'});
 const stable=pair.possibleHourBranchRules.branchTransitions.find(({natalBranch})=>natalBranch==='O');
 assert.ok(stable.shared.some(({id})=>id==='half-combination'));
 assert.ok(![...stable.firstOnly,...stable.secondOnly].some(({id})=>id==='half-combination'));
});

test('The fixed-branch lesson loads a reproducible unknown-hour review, not a simulated known time',async()=>{
 const {workedDateExample}=await import('./worked-calendar-examples.mjs');
 const key='date-selection-fixed-natal-branch';
 const input=workedDateExample('?example='+key+'&birthTime=10%3A10');
 assert.equal(input.birthTime,'');
 assert.equal(input.explicitUnknownTime,true);
 assert.equal(input.lesson,'date-fixed-natal-branch');
 assert.equal(workedDateExample('?example='+key+'&example='+key),null);
 const result=reviewCandidateDates(input,input);
 const fixed=compareReviewedDateEvidence(result,input.start,input.end).possibleHourBranchRules.branchTransitions
  .find(row=>row.natalBranch==='Chuk');
 assert.deepEqual([fixed.firstOnly[0].id,fixed.secondOnly[0].id],['six-harm','punishment-pair']);
});


test('an unconfirmed natal Hour branch may match equally long but at opposite ends of the bookings',()=>{
 const hour=3600000;
 const person={...birth,dayRule:'late-rat'};
 const options={start:'2024-01-31',end:'2024-02-01',zone,time:'22:00',windowEnd:'00:00',endDayOffset:1,position:'hour'};
 const review=reviewCandidateDates(person,options);
 const compare=(first=options.start,second=options.end)=>compareReviewedDateEvidence(review,first,second).possibleHourBranchWindowEvidence;
 const select=view=>view.pairedComparisons.find(rule=>rule.id==='half-combination').windowOffsetContrasts?.find(c=>c.natalBranch==='Myo');
 const view=compare(),contrast=select(view);
 assert.deepEqual(view.pairedComparisons.find(rule=>rule.id==='half-combination').branchCases.find(c=>c.natalBranch==='Myo'),
  {natalBranch:'Myo',firstMs:hour,secondMs:hour,differenceMs:0});
 assert.deepEqual(contrast,{natalBranch:'Myo',commonMs:0,eachOnlyMs:hour,common:[],
  first:[{startOffsetMs:hour,endOffsetMs:2*hour,elapsedMs:hour}],second:[{startOffsetMs:0,endOffsetMs:hour,elapsedMs:hour}]});
 assert.deepEqual(select(compare(options.end,options.start)),{...contrast,first:contrast.second,second:contrast.first});
 const excluded=reviewCandidateDates(person,{...options,unavailableDates:[options.end]});
 assert.equal(compareReviewedDateEvidence(excluded,options.start,options.end).possibleHourBranchWindowEvidence,null);
});

test('An unknown Hour branch keeps supported elapsed time beyond the shorter DST booking separate',()=>{
 const options={start:'2024-10-22',end:'2024-11-03',time:'00:00',windowEnd:'00:01',endDayOffset:1,
  zone:'America/New_York',dayRule:'midnight',position:'hour'};
 const person={...birth,dayRule:'midnight'};
 const review=reviewCandidateDates(person,options);
 const read=(left=options.start,right=options.end)=>
  compareReviewedDateEvidence(review,left,right).possibleHourBranchWindowEvidence;
 const matches=v=>v.pairedComparisons.find(rule=>rule.id==='half-combination');
 const select=v=>matches(v).windowTailContrasts?.find(row=>row.natalBranch==='Myo');
 const prefixMs=86460000, commonMs=86400000, tailMs=3600000, tailMatchedMs=3540000;
 const result=read();
 assert.deepEqual([result.status,result.firstElapsedMs,result.secondElapsedMs],['checked',prefixMs,prefixMs+tailMs]);
 assert.deepEqual(matches(result).branchCases.find(row=>row.natalBranch==='Myo'),
  {natalBranch:'Myo',firstMs:86400000,secondMs:90000000,differenceMs:-3600000});
 assert.deepEqual(select(result),{natalBranch:'Myo',prefixMs,commonMs,firstOnlyMs:0,secondOnlyMs:60000,longer:'second',tailMs,tailMatchedMs});
 assert.deepEqual(select(read(options.end,options.start)),
  {natalBranch:'Myo',prefixMs,commonMs,firstOnlyMs:60000,secondOnlyMs:0,longer:'first',tailMs,tailMatchedMs});
 assert.equal(matches(result).windowTailContrasts.some(row=>row.natalBranch==='Chuk'),false);
 const known=reviewCandidateDates({...person,birthTime:'10:10'},options);
 assert.equal(compareReviewedDateEvidence(known,options.start,options.end).possibleHourBranchWindowEvidence,undefined);
 const excluded=reviewCandidateDates(person,{...options,unavailableDates:[options.end]});
 assert.equal(compareReviewedDateEvidence(excluded,options.start,options.end).possibleHourBranchWindowEvidence,null);
});
