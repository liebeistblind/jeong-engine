import assert from 'node:assert/strict';
import test from 'node:test';
import {reviewCandidateDates as review,compareReviewedDateEvidence as compare} from './date-review.mjs';
import {pairedRuleWindowShares as shares} from './date-paired-rule-duration.mjs';
const birth={birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'};
const opt={position:'hour',start:'2024-03-09',end:'2024-03-21',zone:'America/New_York',dayRule:'late-rat',time:'22:30',windowEnd:'05:30',endDayOffset:1};
const example=(patch={},swap=false)=>{
 const data=compare(review(birth,{...opt,...patch}),...(swap?[opt.end,opt.start]:[opt.start,opt.end])).possibleHourBranchWindowEvidence;
 const rule=data.pairedComparisons.find(x=>x.id==='six-clash');
 return {rule,shares:rule.windowShares};
};
test('equal match duration occupies a different share of real six- and seven-hour bookings',()=>{
 const a=example(),b=example({},true);
 const find=(data,natalBranch)=>data.shares.cases.find(x=>x.natalBranch===natalBranch);
 assert.equal(a.rule.branchCases.find(x=>x.natalBranch==='In').differenceMs,0);
 assert.deepEqual([a.shares.firstWindowMs,a.shares.secondWindowMs],[21600000,25200000]);
 assert.deepEqual(find(a,'In'),{natalBranch:'In',firstMs:1800000,secondMs:1800000,order:'first'});
 assert.equal(find(b,'In').order,'second');
 assert.equal(find(a,'Ja').order,'equal');
 assert.deepEqual(a.shares.branchCounts,{first:1,equalMatched:0,second:1,neither:10});
 assert.deepEqual(b.shares.branchCounts,a.shares.branchCounts);
 assert.deepEqual(a.rule.windowShareContrasts.find(x=>x.natalBranch==='In'),
  {natalBranch:'In',kind:'equal-time-different-share',elapsed:'equal',share:'first'});
 assert.deepEqual(b.rule.windowShareContrasts.find(x=>x.natalBranch==='In'),
  {natalBranch:'In',kind:'equal-time-different-share',elapsed:'equal',share:'second'});
 assert.equal(a.rule.windowShareContrasts.some(x=>x.natalBranch==='Ja'),false);
});
test('different match durations can both occupy the complete booking',()=>{
 const a=example({time:'23:30',windowEnd:'04:30'});
 assert.deepEqual(a.shares.cases.find(x=>x.natalBranch==='Myo'),{natalBranch:'Myo',firstMs:14400000,secondMs:18000000,order:'equal'});
 assert.equal(a.shares.status,'always-equal');
 assert.deepEqual(a.shares.branchCounts,{first:0,equalMatched:1,second:0,neither:11});
 assert.deepEqual(a.shares.totals,{first:0,equal:12,second:0});
 assert.deepEqual(a.rule.windowShareContrasts.find(x=>x.natalBranch==='Myo'),
  {natalBranch:'Myo',kind:'equal-share-different-time',elapsed:'second',share:'equal'});
});
test('reject unavailable or duplicate cases and do not equate close rounded fractions',()=>{
 const a={natalBranch:'A',firstMs:100000,secondMs:100000};
 assert.equal(shares([a,a],200000,300000),null);
 assert.equal(shares([{...a,firstMs:null}],200000,300000),null);
 assert.equal(shares([{...a,secondMs:300001}],200000,300000),null);
 assert.equal(shares([a],200000,200001).cases[0].order,'first');
 assert.equal(shares([a,{natalBranch:'B',firstMs:0,secondMs:1}],200000,200001).status,'depends-on-possible-branch');
});

test('The Hour-window lesson opens the fixed 30-minute contrast and links back to that example',async()=>{
 const {workedDateExample}=await import('./worked-calendar-examples.mjs');
 const cfg=workedDateExample('?example=date-selection-hour-window-shares&time=07%3A00');
 assert.deepEqual([cfg.birthTime,cfg.position,cfg.start,cfg.end,cfg.time,cfg.windowEnd,cfg.observationZone,cfg.lesson],
  ['', 'hour','2024-03-09','2024-03-21','22:30','05:30','America/New_York','possible-hour-window-shares']);
 const r=example().rule;
 assert.deepEqual(r.branchCases.find(x=>x.natalBranch==='In'),{
  natalBranch:'In',firstMs:1800000,secondMs:1800000,differenceMs:0,
 });
 assert.deepEqual(r.windowShares.branchCounts,{first:1,equalMatched:0,second:1,neither:10});
});

test('equal booking lengths can distinguish a matched tie from all other no-match cases',()=>{
 const a=example({time:'09:00',windowEnd:'13:00',endDayOffset:0});
 assert.deepEqual([a.shares.firstWindowMs,a.shares.secondWindowMs],[14400000,14400000]);
 assert.deepEqual(a.shares.branchCounts,{first:0,equalMatched:1,second:0,neither:11});
 assert.equal(a.shares.cases.filter(row=>row.firstMs>0&&row.firstMs===row.secondMs).length,1);
 assert.equal(a.shares.cases.filter(row=>row.firstMs===0&&row.secondMs===0).length,11);
});
