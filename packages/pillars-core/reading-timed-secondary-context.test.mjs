import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers,comparePersonalTimingObservations} from './timing-analysis.mjs';
import {compareTimedSecondaryContext} from './reading-timed-secondary-context.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone},obs=date=>({date,time:'12:00',zone}),config={direction:'reverse'};
const read=(date,b=birth,c=config)=>analyzeTimingLayers(b,obs(date),c).careerReading;
const at=(r,level)=>r.secondaryTiming.byLevel.find(x=>x.level===level);
const compact=row=>[row.grade,row.stem,row.roleId,row.lane,row.factor];
test('real secondary Ilun roles distinguish the same primary caution pattern using identical chart and anchor',()=>{
 const a=read('2025-04-05'),b=read('2025-05-05');
 assert.deepEqual(a.interpretation.nearTerm,b.interpretation.nearTerm);
 const primary=r=>r.factors.flatMap(f=>f.nearTerm.map(x=>[x.slot,x.roleId,x.stem,x.factor]));
 assert.deepEqual(primary(a),primary(b));
 assert.deepEqual(at(a,'ilun').roles.map(compact),[['carryover','Eul','rival',null,null],['intermediate','Gye','direct-resource','lead','preparation']]);
 assert.deepEqual(at(b,'ilun').roles.map(compact),[['carryover','Sin','direct-officer','caution','new-requirements'],['intermediate','Jeong','hurting-officer','lead','transferable-output']]);
 assert.equal(at(a,'ilun').roles[1].primaryConnection,'supplemental-factor');
 assert.equal(at(b,'ilun').roles[0].natalRootStatus,'root-confirmed');assert.ok(at(b,'ilun').roles[0].natalRoots.some(x=>x.position==='year'&&x.branch==='Sul'&&x.grade==='carryover'));
 const c=comparePersonalTimingObservations(birth,obs('2025-04-05'),obs('2025-05-05'),config).careerReading.changes;
 const ilun=c.secondaryTimingChanges.find(x=>x.level==='ilun');
 assert.deepEqual([ilun.beforePillar,ilun.afterPillar],['Gap Jin','Gap Sul']);
 assert.deepEqual(ilun.changes.map(x=>[x.grade,x.status,x.before.factor,x.after.factor]),[
  ['carryover','changed-factor',null,'new-requirements'],['intermediate','changed-factor','preparation','transferable-output']]);
});
test('primary no-focus is distinguished from actual mapped and unmapped secondary grades, not a changed score',()=>{
 const a=read('2025-04-15'),b=read('2025-04-16');
 assert.deepEqual(a.interpretation.nearTerm,b.interpretation.nearTerm);
 assert.equal(a.interpretation.nearTerm.state,'no-focused-evidence');
 assert.deepEqual(at(a,'ilun').roles.map(compact),[['carryover','Mu','indirect-wealth','caution','resources-for-transition'],['intermediate','Byeong','eating-god','lead','transferable-output']]);
 assert.deepEqual(at(b,'ilun').roles.map(compact),[['carryover','Gap','peer',null,null]]);
 const diff=compareTimedSecondaryContext(a.secondaryTiming,b.secondaryTiming).find(x=>x.level==='ilun');
 assert.deepEqual(diff.changes.map(x=>[x.grade,x.status,x.before?.factor,x.after?.factor]),[['carryover','changed-factor','resources-for-transition',null],['intermediate','grade-removed','transferable-output',undefined]]);
});
test('all actual timing levels may be checked, but an unselected or unavailable Daeun never lends secondary roles',()=>{
 const known=read('2025-04-05');assert.ok(known.secondaryTiming.complete);
 assert.deepEqual(known.secondaryTiming.byLevel.map(x=>[x.level,x.status]),['daeun','seun','wolun','ilun'].map(x=>[x,'checked']));
 assert.deepEqual(at(known,'daeun').roles.map(x=>x.grade),['carryover']);
 const omitted=read('2025-04-05',birth,{direction:''});assert.equal(at(omitted,'daeun').status,'period-unavailable');assert.deepEqual(at(omitted,'daeun').roles,[]);assert.equal(omitted.secondaryTiming.complete,false);
 const delta=compareTimedSecondaryContext(known.secondaryTiming,omitted.secondaryTiming).find(x=>x.level==='daeun');
 assert.equal(delta.status,'unresolved');assert.deepEqual(delta.changes,[]);
 assert.equal(compareTimedSecondaryContext(null,known.secondaryTiming),null);
});
test('unknown birth-hour can still retain a checked Day Stem but never invents a natal root',()=>{
 const incomplete=read('2025-04-05',{...birth,birthTime:''});
 assert.equal(incomplete.natal.dayStem,'Gap');
 assert.equal(at(incomplete,'ilun').status,'checked');
 assert.ok(at(incomplete,'ilun').roles.every(x=>x.natalRoots.every(y=>y.position!=='hour')));
 const noAnchor=read('2025-04-05',{...birth,birthTime:'',dayRule:'late-rat'});
 assert.equal(noAnchor.natal.dayStem,null);
 assert.equal(at(noAnchor,'ilun').status,'day-stem-unconfirmed');assert.deepEqual(at(noAnchor,'ilun').roles,[]);
});

test('an unchanged hidden branch and stem role can acquire or lose an exact primary echo independently',()=>{
 const a=read('2025-04-07'),b=read('2025-04-19');
 const before=at(a,'ilun'),after=at(b,'ilun');
 assert.deepEqual([before.branch,after.branch],['O','O']);
 assert.deepEqual(before.roles.map(compact),after.roles.map(compact));
 const diff=compareTimedSecondaryContext(a.secondaryTiming,b.secondaryTiming).find(x=>x.level==='ilun');
 assert.deepEqual([diff.beforePillar,diff.afterPillar],['Byeong O','Mu O']);
 assert.deepEqual(diff.changes.map(x=>[x.grade,x.status,x.before.primaryConnection,x.after.primaryConnection]),[
  ['carryover','retained-role-primary-context-changed','exact-and-different','different-role'],
  ['intermediate','retained-role-primary-context-changed','supplemental-factor','different-role']]);
 assert.deepEqual(diff.changes[0].before.primaryExact,[{slot:'visible',stem:'Byeong',roleId:'eating-god'}]);
 assert.deepEqual(diff.changes[0].after.primaryExact,[]);
 assert.deepEqual(diff.changes[1].after.primaryDifferent,[{slot:'visible',stem:'Mu',roleId:'indirect-wealth'}]);
 assert.deepEqual(diff.changes[0].before.natalRoots,diff.changes[0].after.natalRoots);
});
