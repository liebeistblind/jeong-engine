import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone};
const at=date=>({date,time:'12:00',zone});
const take=(r,id,level)=>r.lifeQuestionChanges.find(row=>row.id===id).byLevel.find(row=>row.level===level);

test('the same monthly change means different evidence for a job move and for resources',()=>{
 const result=compare(birth,at('2025-04-03'),at('2025-04-05'),{direction:'reverse',order:9});
 const career=take(result,'career-transition','wolun'), money=take(result,'resource-commitment','wolun');
 assert.deepEqual(career.pillars,money.pillars);
 assert.deepEqual(career.factors.map(({status,before,after})=>[status,before?.factor,after?.factor]),[
  ['changed-factor','resources-for-transition','new-requirements'],['appeared',undefined,'resources-for-transition'],
 ]);
 assert.deepEqual(money.factors.map(({status,before,after})=>[status,before?.factor,after?.factor]),[
  ['changed-factor','resource-allocation','fixed-obligations'],['changed-factor','competing-demands','resource-allocation'],
 ]);
 assert.equal(career.branch.before.position,'month');
 assert.equal(money.branch.before.position,'day');
 assert.equal(career.branch.before.natal,career.branch.after.natal);
 assert.ok(take(result,'career-transition','daeun').factors.every(x=>['retained-exact','no-focused-role'].includes(x.status)));
});

test('a missing active decade never appears as evidence ending',()=>{
 const result=compare(birth,at('2025-04-03'),at('2025-04-05'));
 const row=take(result,'career-transition','daeun');
 assert.deepEqual(row.pillars,{before:null,after:null});
 assert.equal(row.branch.status,'unresolved');
 assert.ok(row.factors.every(x=>x.status==='unresolved'&&!x.before&&!x.after));
});

test('home and creative questions use distinct branch locations on the same monthly dates',()=>{
 for(const birthTime of ['10:10','']){
  const result=compare({...birth,birthTime,dayRule:'midnight'},at('2025-04-03'),at('2025-04-05'),{});
  const move=take(result,'moving-home','wolun');
  const creative=take(result,'creative-project','wolun');
  assert.deepEqual(move.pillars,{before:'Gi Myo',after:'Gyeong Jin'});
  assert.deepEqual(move.pillars,creative.pillars);
  assert.deepEqual([move.branch.before.position,move.branch.before.natal,move.branch.before.observed,move.branch.after.observed],['year','Sul','Myo','Jin']);
  assert.deepEqual(move.branch.onlyBefore.map(x=>x.id),['six-harmony']);
  assert.deepEqual(move.branch.onlyAfter.map(x=>x.id),['six-clash']);
  if(birthTime){
   assert.deepEqual([creative.branch.status,creative.branch.before.position,creative.branch.before.natal],['no-structural-match','hour','Sa']);
  }else{
   assert.deepEqual(creative.branch,{status:'unresolved',before:null,after:null});
  }
  assert.deepEqual(creative.factors.map(({before,after})=>[before?.factor,after?.factor]),[
   ['project-resources','schedule-obligations'],[undefined,'project-resources'],
  ]);
 }
});
