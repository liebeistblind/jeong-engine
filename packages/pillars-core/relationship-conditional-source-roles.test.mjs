import assert from 'node:assert/strict';
import test from 'node:test';
import {compareConditionalRelationshipTiming} from './relationship-analysis.mjs';
import {conditionalRolePaths} from './relationship-conditional-source-roles.mjs';

const zone='Asia/Seoul',dayRule='late-rat',h=3600000;
const birth=birthDate=>({birthDate,birthTime:'',zone,dayRule});
const at=date=>({date,time:'12:00',zone,dayRule:'midnight'});
const base={first:at('2031-02-07'),second:at('2031-02-08'),lens:'partners-commitment'};
const focus=slot=>({axis:'branch',aPosition:slot,bPosition:slot});
const opts=slot=>({...base,rolePair:focus(slot)});
const rowNames=r=>r.sources.map(x=>[x.level,x.visible.id,x.principal.id]);

test('unanimous exact month branches do not imply unanimous Ten Gods across feasible chart pairs',()=>{
 const a=birth('1994-02-21'), b=birth('1994-11-18');
 const ordinary=compareConditionalRelationshipTiming(a,b,base),selected=compareConditionalRelationshipTiming(a,b,opts('month'));
 const {roleEvidence,...unchanged}=selected;
 assert.deepEqual(unchanged,ordinary,'role review must not rewrite base alignment or witness traces');
 assert.equal(selected.cases,169);assert.equal(roleEvidence.pathCount,4);assert.equal(roleEvidence.remainingCases,0);
 const expected=[
  [144,'Mu','Mu','hurting-officer',[['wolun','eating-god','seven-killings'],['ilun','peer','seven-killings']]],
  [12,'Mu','Gi','hurting-officer',[['wolun','hurting-officer','direct-officer'],['ilun','rival','direct-officer']]],
  [12,'Gi','Mu','eating-god',[['wolun','eating-god','seven-killings'],['ilun','peer','seven-killings']]],
  [1,'Gi','Gi','eating-god',[['wolun','hurting-officer','direct-officer'],['ilun','rival','direct-officer']]],
 ];
 assert.deepEqual(roleEvidence.paths.map(p=>{
  const [before,after]=p.intervals;
  assert.deepEqual(p.intervals.map(r=>[r.status,r.elapsedMs,r.signs]),[['checked',12*h,['In','Hae']],['checked',12*h,['In','Hae']]]);
  assert.equal(before.roles.a.anchor,after.roles.a.anchor);assert.equal(before.roles.b.anchor,after.roles.b.anchor);
  assert.deepEqual(rowNames(after.roles.b),rowNames(before.roles.b).slice(0,1));
  return [p.cases,before.roles.a.anchor,before.roles.b.anchor,before.roles.a.sources[0].visible.id,rowNames(before.roles.b)];
 }),expected);
 assert.equal(selected.daeun,'not-evaluated');
});

test('retain the not-established cohort and each candidate’s continuous time path; swapping A/B swaps roles',()=>{
 const a=birth('1994-02-21'), b=birth('1994-05-25');
 const one=compareConditionalRelationshipTiming(a,b,opts('day')).roleEvidence;
 assert.deepEqual(one.paths.map(p=>[p.cases,p.intervals.map(r=>[r.status,r.elapsedMs])]),
  [[144,[['checked',12*h],['checked',12*h]]],[25,[['not-established',24*h]]]]);
 assert.deepEqual(rowNames(one.paths[0].intervals[0].roles.b),[['wolun','rival','direct-wealth'],['ilun','direct-resource','direct-wealth']]);
 const swapped=compareConditionalRelationshipTiming(b,a,opts('day')).roleEvidence;
 assert.deepEqual(swapped.paths.map(p=>p.cases),[144,25]);
 assert.deepEqual(swapped.paths[0].intervals.map(r=>r.roles.a),one.paths[0].intervals.map(r=>r.roles.b));
 assert.equal(compareConditionalRelationshipTiming(a,b,{...opts('day'),rolePair:{...focus('day'),axis:'stem'}}).roleEvidence,undefined);
 assert.equal(compareConditionalRelationshipTiming({...a,birthTime:'10:10'},{...b,birthTime:'10:10'},opts('day')).status,'already-checked');
});

test('a missing source is unconfirmed rather than a checked negative; do not accept incomplete time',()=>{
 const startUtc='2031-02-07T03:00:00.000Z',endUtc='2031-02-08T03:00:00.000Z',middle='2031-02-07T15:00:00.000Z';
 const expected=focus('month'), helper=conditionalRolePaths({startUtc,endUtc},expected);
 const trace=(startUtc,endExclusiveUtc,sharedPairs=[],details=[])=>({startUtc,endExclusiveUtc,elapsedMs:Date.parse(endExclusiveUtc)-Date.parse(startUtc),sourceTrace:{details},pairAlignment:{sharedPairs}});
 assert.equal(helper.add({roleIntervals:[trace(startUtc,middle)]}),false);
 assert.equal(helper.add({roleIntervals:[trace(startUtc,middle,[expected]),trace(middle,endUtc)]}),true);
 const roles={a:{status:'checked',sources:[{level:'seun'}]},b:{status:'checked',sources:[{level:'wolun'}]}};
 assert.equal(helper.add({roleIntervals:[trace(startUtc,endUtc,[expected],[{...expected,left:'In',right:'Hae',roleSources:roles}])]}),true);
 assert.deepEqual(helper.finish(2).paths.map(p=>p.intervals.map(r=>r.status)),[['unconfirmed','not-established'],['checked']]);
 assert.equal(helper.finish(3),null);
});
