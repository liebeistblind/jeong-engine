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
