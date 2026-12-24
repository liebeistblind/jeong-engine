import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers,comparePersonalTimingObservations} from './timing-analysis.mjs';

const zone='Asia/Seoul',birthDate='1994-03-09',obs={date:'2025-04-05',time:'12:00',zone};
const read=(birthTime,at=obs)=>analyzeTimingLayers({birthDate,birthTime,zone},at,{direction:'reverse'}).careerReading;
const factor=(r,id)=>r.factors.find(x=>x.id===id);
const source=(r,id,level,slot)=>factor(r,id).background.find(x=>x.level===level&&x.slot===slot);
const identify=x=>[x.position,x.branch,x.hiddenRole,x.stem,x.roleId];

test('a real nonprincipal natal role can add question context without changing the primary interpretation',()=>{
 const early=read('02:10'),later=read('04:10');
 assert.equal(early.natal.dayStem,'Gap');
 assert.equal(later.natal.dayStem,'Gap');
 assert.deepEqual(early.interpretation.natal,later.interpretation.natal);
 assert.deepEqual(early.interpretation.background,later.interpretation.background);
 assert.deepEqual(early.coverage.map(x=>x.pillar),later.coverage.map(x=>x.pillar));
 assert.deepEqual(early.secondarySummary,{supporting:['preparation'],cautions:['new-requirements'],complete:true});
 assert.deepEqual(later.secondarySummary,{supporting:[],cautions:['new-requirements'],complete:true});
 assert.equal(factor(early,'preparation').natal.length,0);
 assert.deepEqual(factor(early,'preparation').secondaryNatal.map(identify),[['hour','Chuk','carryover','Gye','direct-resource']]);
 assert.deepEqual(factor(later,'preparation').secondaryNatal,[]);
 const exact=source(early,'preparation','daeun','visible').secondaryContext;
 assert.equal(exact.status,'exact');assert.deepEqual(exact.exact.map(identify),[['hour','Chuk','carryover','Gye','direct-resource']]);
 const different=source(early,'preparation','daeun','principal').secondaryContext;
 assert.equal(different.status,'different-role');assert.deepEqual(different.other,exact.exact);
 assert.equal(source(later,'preparation','daeun','visible').secondaryContext.status,'not-in-checked-roster');
});

test('the same period role can have both exact and different secondary natal roots without counting a new timing occurrence',()=>{
 const earlier=read('03:10'),later=read('10:10');
 const a=source(earlier,'new-requirements','wolun','visible'),b=source(later,'new-requirements','wolun','visible');
 assert.equal(a.roleId,'seven-killings');assert.equal(b.roleId,a.roleId);
 assert.equal(b.pillar,a.pillar);assert.equal(a.secondaryContext.status,'different-role');
 assert.equal(b.secondaryContext.status,'exact-and-other');
 assert.deepEqual(b.secondaryContext.exact.map(identify),[['hour','Sa','intermediate','Gyeong','seven-killings']]);
 assert.deepEqual(b.secondaryContext.other.map(identify),[['year','Sul','carryover','Sin','direct-officer']]);
 assert.equal(factor(earlier,'new-requirements').background.length,factor(later,'new-requirements').background.length);
 assert.deepEqual(earlier.secondarySummary,later.secondarySummary);
 const comparison=comparePersonalTimingObservations({birthDate,birthTime:'10:10',zone},obs,{...obs,date:'2025-04-06'},{direction:'reverse'}).careerReading;
 assert.equal(comparison.changes.status,'comparable');
 assert.deepEqual(factor(comparison.changes,'new-requirements').secondaryNatal,factor(comparison.before,'new-requirements').secondaryNatal);
});

test('a checked stem outside this question is not an unknown hour, and an unknown hour never adds a secondary witness',()=>{
 const checked=read('06:10'),unknown=read('');
 const hour=checked.natal.secondary.roles.find(x=>x.position==='hour');
 assert.deepEqual(identify(hour),['hour','Myo','carryover','Gap','peer']);
 assert.equal(hour.factor,null);assert.equal(hour.lane,null);
 assert.equal(checked.natal.secondary.coverage.find(x=>x.position==='hour').status,'checked');
 assert.equal(unknown.natal.secondary.coverage.find(x=>x.position==='hour').status,'unconfirmed');
 assert.equal(unknown.natal.secondary.roles.some(x=>x.position==='hour'),false);
 assert.equal(unknown.secondarySummary.complete,false);
 const candidate=source(unknown,'new-requirements','wolun','visible').secondaryContext;
 assert.equal(candidate.status,'different-role');assert.equal(candidate.complete,false);
 assert.deepEqual(candidate.exact,[]);
 assert.deepEqual(candidate.other.map(identify),[['year','Sul','carryover','Sin','direct-officer']]);
});
