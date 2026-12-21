import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compareRelationshipTimingObservations} from './relationship-analysis.mjs';

const zone='Asia/Seoul';
const birth=birthDate=>({birthDate,birthTime:'10:10',zone});
const a=birth('1994-03-09'), b=birth('1994-03-25');
const cfg={aPosition:'year',bPosition:'month',axis:'branch',ruleId:'six-harmony',daeunDirections:{a:'forward',b:'reverse'}};
const compare=(first,second,directions=cfg.daeunDirections)=>compareRelationshipTimingObservations(a,b,{
 ...cfg,daeunDirections:directions,first:{date:first,zone},second:{date:second,zone},
});

test('the same pair relation can be based on two new Ten Gods at a later observation',()=>{
 const r=compare('2004-03-18','2026-03-18').layers.daeun.jointRoleChange;
 assert.equal(r.status,'same-pair-relation-new-evidence');
 assert.deepEqual(r.changedSides,['a','b']);
 assert.equal(r.before.status,'same-role-different-basis');
 assert.equal(r.after.status,'same-role-different-basis');
 assert.deepEqual([r.before.a.role,r.before.b.role],['indirect-wealth','indirect-wealth']);
 assert.deepEqual([r.after.a.role,r.after.b.role],['hurting-officer','hurting-officer']);
 assert.deepEqual([r.after.a.stem,r.after.b.stem],['Jeong','Gye']);
});

test('a different relation, same exact evidence, and partial pair are not one result',()=>{
 assert.equal(compare('2016-03-18','2026-03-18').layers.daeun.jointRoleChange.status,'pair-relation-changed');
 assert.equal(compare('2024-03-18','2026-03-18').layers.daeun.jointRoleChange.status,'same-pair-relation-and-evidence');
 const r=compare('2004-03-18','2026-03-18',{a:'forward'}).layers.daeun.jointRoleChange;
 assert.equal(r.status,'withheld');
 assert.equal(r.before.b.role,null);
 assert.equal(r.after.a.role,'hurting-officer');
 assert.deepEqual(r.changedSides,['a']);
 assert.deepEqual(r.sideEvidence,{a:'changed',b:'unconfirmed'});
});

test('a decade can change only one chart’s role evidence',()=>{
 const aChange=compare('2023-03-05','2023-03-06').layers.daeun.jointRoleChange;
 assert.deepEqual(aChange.sideEvidence,{a:'changed',b:'unchanged'});
 assert.deepEqual([aChange.before.a.role,aChange.after.a.role],['eating-god','hurting-officer']);
 assert.deepEqual(aChange.before.b,aChange.after.b);
 const bChange=compare('2020-08-21','2020-08-22').layers.daeun.jointRoleChange;
 assert.deepEqual(bChange.sideEvidence,{a:'unchanged',b:'changed'});
 assert.deepEqual(bChange.before.a,bChange.after.a);
 assert.deepEqual(compare('2024-03-18','2026-03-18').layers.daeun.jointRoleChange.sideEvidence,{a:'unchanged',b:'unchanged'});
});
