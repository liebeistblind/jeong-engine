import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers,comparePersonalTimingObservations} from './timing-analysis.mjs';
import {compareSecondaryCrossLevelContext} from './reading-timed-secondary-context.mjs';

const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone,dayRule:'midnight'},cfg={direction:'reverse'};
const at=date=>({date,time:'12:00',zone});
const read=(date,b=birth,c=cfg)=>analyzeTimingLayers(b,at(date),c).careerReading;
const wealth=r=>r.secondaryTiming.crossLevelRoles.find(g=>g.roleId==='indirect-wealth');
const hour=g=>g.rootContactEvidence.witnesses.find(row=>row.position==='hour');
const ids=root=>root.contacts.map(x=>[x.observed,x.ruleId,x.levels]);
test('same hour root: duplicate visible and carryover sources preserve two grades but only one contact per branch and rule',()=>{
 const reading=read('2025-02-08'),w=wealth(reading),h=hour(w);
 assert.equal(w.rootContactEvidence.status,'checked');
 assert.deepEqual(h.byLevel.map(x=>[x.level,x.status,x.grades]),[
  ['seun','checked-no-rule',['carryover']],['wolun','matched',['visible','carryover']],['ilun','matched',['visible','carryover']]]);
 assert.deepEqual(ids(h),[['In','six-harm',['wolun']],['In','punishment-pair',['wolun']],['Sin','six-harmony',['ilun']],['Sin','six-break',['ilun']],['Sin','punishment-pair',['ilun']]]);
 assert.deepEqual(w.rootContactEvidence.witnesses.find(x=>x.position==='year').contacts,[]);
 assert.equal(w.levels.length,3);
});
test('later checked day no longer carrying the exact role is distinct from a structural rule ceasing to match',()=>{
 const diff=comparePersonalTimingObservations(birth,at('2025-04-15'),at('2025-04-16'),cfg).careerReading.changes.secondaryCrossLevelChanges.find(x=>x.roleId==='indirect-wealth');
 assert.equal(diff.status,'retained-cross-level');
 assert.deepEqual(diff.rootContactChanges.removed.map(x=>[x.position,x.level,x.ruleId,x.otherStatus]),[
  ['hour','ilun','six-harm','role-source-not-present'],['hour','ilun','punishment-pair','role-source-not-present']]);
 assert.deepEqual(diff.rootContactChanges.added,[]);
 assert.deepEqual(ids(hour(diff.after)),[['Hae','six-clash',['daeun']]]);
 const before=read('2025-04-15'),unknown=read('2025-04-15',birth,{direction:''});
 const removed=compareSecondaryCrossLevelContext(before.secondaryTiming,unknown.secondaryTiming).find(x=>x.roleId==='indirect-wealth').rootContactChanges.removed;
 assert.deepEqual(removed.map(x=>[x.position,x.level,x.ruleId,x.otherStatus]),[['hour','daeun','six-clash','period-unconfirmed']]);
});
test('unknown hour preserves verified year root and never substitutes a phase counterpart for exact root',()=>{
 const unknown=read('2025-04-15',{...birth,birthTime:''}),w=wealth(unknown);
 assert.equal(w.rootContactEvidence.status,'partial');
 assert.deepEqual(w.rootContactEvidence.unresolvedPositions,['hour']);
 assert.equal(hour(w),undefined);
 assert.deepEqual(w.rootContactEvidence.witnesses.map(x=>x.position),['year']);
 assert.deepEqual(ids(w.rootContactEvidence.witnesses[0]),[['Jin','six-clash',['wolun']]]);
 assert.deepEqual(compareSecondaryCrossLevelContext(unknown.secondaryTiming,unknown.secondaryTiming),[]);
});

test('the same observed branch and rule across month and day remains one witness with both levels',()=>{
 const r=read('2025-02-14'),g=r.secondaryTiming.crossLevelRoles.find(x=>x.roleId==='eating-god');
 const root=g.rootContactEvidence.witnesses.find(x=>x.position==='day');
 assert.deepEqual(root.contacts.map(x=>[x.observed,x.ruleId,x.levels]),[['In','half-combination',['wolun','ilun']]]);
 assert.deepEqual(root.byLevel.map(x=>[x.level,x.status]),[['seun','checked-no-rule'],['wolun','matched'],['ilun','matched']]);
 assert.equal(g.rootContactEvidence.witnesses.some(x=>x.position==='hour'),true);
});
