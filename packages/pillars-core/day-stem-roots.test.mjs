import assert from 'node:assert/strict';
import test from 'node:test';
import { chart, hiddenStemsFor, monthRootClockPossibilitiesFor } from './index.mjs';
import { dayStemRootEvidence } from './day-stem-roots.mjs';

const gap={stem:'Gap',element:'Wood',polarity:'Yang'};
function hidden(branches,positionStatus){
 return {branches,positionStatus,byPillar:Object.fromEntries(Object.entries(branches).map(([k,b])=>[k,b?hiddenStemsFor(b):null]))};
}

test('Hidden role, exact stem and same-phase polarity are separate evidence',()=>{
 const result=dayStemRootEvidence(gap,hidden({year:'In',month:'Myo',day:'Ja',hour:'Jin'}));
 assert.equal(result.status,'complete');
 assert.deepEqual(result.byPillar.year.matches.map(m=>[m.stem,m.relation,m.role]),[['Gap','same-stem','principal']]);
 assert.deepEqual(result.byPillar.month.matches.map(m=>[m.stem,m.relation,m.role]),[
  ['Gap','same-stem','carryover'],['Eul','same-phase','principal'],
 ]);
 assert.deepEqual(result.byPillar.day.matches,[]);
 assert.equal(result.byPillar.hour.matches[0].polarity,'Yin');
 assert.equal(result.monthContext.principal.stem,'Eul');
 assert.equal(result.hiddenStemProfile,'kr-seasonal-roster@1');
});

test('A missing or disputed branch is not the same as a confirmed no-match',()=>{
 const roster=hidden({year:'Ja',month:null,day:'In',hour:null},{month:'ambiguous',hour:'unknown'});
 const partial=dayStemRootEvidence(gap,roster);
 assert.equal(partial.status,'partial');
 assert.deepEqual(partial.byPillar.year.matches,[]);
 assert.deepEqual(partial.byPillar.month,{branch:null,status:'ambiguous',matches:null});
 assert.deepEqual(partial.byPillar.hour,{branch:null,status:'unknown',matches:null});
 assert.equal(partial.monthContext,null);
 const unresolved=dayStemRootEvidence(null,roster);
 assert.equal(unresolved.byPillar.day.branch,'In');
 assert.equal(unresolved.byPillar.day.status,'anchor-unresolved');
 assert.equal(unresolved.byPillar.day.matches,null);
});

test('A real Month cutover keeps an agreed Day Stem but withholds the disputed branch',()=>{
 const result=chart({birthDate:'2024-03-05',zone:'Asia/Seoul'}).dayStemRoots;
 assert.equal(result.status,'partial');
 assert.equal(result.anchor.stem,'Mu');
 assert.equal(result.byPillar.year.matches[0].relation,'same-stem');
 assert.equal(result.byPillar.month.status,'ambiguous');
 assert.equal(result.byPillar.hour.status,'unknown');
 assert.equal(result.monthContext,null);
});

test('A late Rat day disagreement withholds all comparisons even with a confirmed Month',()=>{
 const result=chart({birthDate:'1994-03-18',zone:'Asia/Seoul',dayRule:'late-rat'}).dayStemRoots;
 assert.equal(result.status,'anchor-unresolved');
 assert.equal(result.monthContext.branch,'Myo');
 assert.equal(result.monthContext.principal.stem,'Eul');
 assert.ok(Object.values(result.byPillar).every(p=>p.matches===null));
});

test('A known birth keeps evidence distinct from the visible counts',()=>{
 const result=chart({birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'});
 assert.equal(result.dayStemRoots.status,'complete');
 assert.equal(result.dayStemRoots.anchor.stem,'Gye');
 assert.equal(result.summary.visibleSigns,8);
 assert.deepEqual(result.dayStemRoots.byPillar.month.matches,[]);
});

test('Equal visible phase tallies can have different Month rooting evidence',()=>{
 const study=birthDate=>chart({birthDate,birthTime:'10:10',zone:'Asia/Seoul'});
 const feb=study('1994-02-17'),may=study('1994-05-28');
 assert.deepEqual(feb.summary.phases,may.summary.phases);
 assert.equal(feb.dayStemRoots.anchor.stem,'Gap');
 assert.equal(may.dayStemRoots.anchor.stem,'Gap');
 assert.equal(feb.dayStemRoots.byPillar.month.branch,'In');
 assert.deepEqual(feb.dayStemRoots.byPillar.month.matches.map(x=>[x.stem,x.relation,x.role]),[['Gap','same-stem','principal']]);
 assert.equal(may.dayStemRoots.byPillar.month.branch,'Sa');
 assert.deepEqual(may.dayStemRoots.byPillar.month.matches,[]);
 assert.equal(may.dayStemRoots.byPillar.day.matches[0].role,'principal');
});

test('The solar Month principal relation does not stand in for Month rooting',()=>{
 const study=birthDate=>chart({birthDate,birthTime:'10:10',zone:'Asia/Seoul'});
 const feb=study('1994-02-17'),may=study('1994-05-28');
 assert.deepEqual(feb.summary.phases,may.summary.phases);
 assert.equal(feb.dayStemRoots.monthContext.rosterStatus,'same-stem');
 assert.equal(feb.dayStemRoots.monthContext.principalRole.id,'peer');
 assert.equal(may.dayStemRoots.monthContext.rosterStatus,'no-same-phase');
 assert.equal(may.dayStemRoots.monthContext.principalRole.relation,'day-generates-target');
 assert.equal(may.dayStemRoots.monthContext.principalRole.id,'eating-god');
 assert.ok(may.dayStemRoots.byPillar.day.matches.length>0);
 const mixed=dayStemRootEvidence(gap,hidden({month:'Jin'})).monthContext;
 assert.equal(mixed.rosterStatus,'same-phase-only');
 assert.equal(mixed.principalRole.relation,'day-restrains-target');
 const mixedPrincipal=dayStemRootEvidence(gap,hidden({month:'Myo'})).monthContext;
 assert.equal(mixedPrincipal.rosterStatus,'same-stem');
 assert.equal(mixedPrincipal.principalRole.id,'rival');
 const unknownMonth=chart({birthDate:'2024-03-05',zone:'Asia/Seoul'}).dayStemRoots;
 assert.equal(unknownMonth.monthContext,null);
 const unknownAnchor=chart({birthDate:'1994-03-18',zone:'Asia/Seoul',dayRule:'late-rat'}).dayStemRoots;
 assert.equal(unknownAnchor.monthContext.rosterStatus,'withheld');
 assert.equal(unknownAnchor.monthContext.principalRole,null);
});

test('An unresolved Month shows both feasible roles and rooting without selecting a month',()=>{
 const input={birthDate:'2024-03-05',zone:'Asia/Seoul'};
 const {dayStemRoots}=chart(input);
 const view=monthRootClockPossibilitiesFor(input);
 assert.equal(dayStemRoots.monthContext,null);
 assert.equal(view.confirmed,null);
 assert.equal(view.status,'conditional');
 assert.deepEqual(view.agreement,{dayStem:'Mu',monthBranch:null,principalStem:null,principalPhase:'Wood',
  principalRole:null,phaseRelation:'target-restrains-day',rooting:null});
 assert.deepEqual(view.options.map(x=>[x.dayStem.stem,x.month.branch,x.month.principalRole.id,x.month.rosterStatus]),[
  ['Mu','In','seven-killings','same-stem'],['Mu','Myo','direct-officer','no-same-phase'],
 ]);
});

test('Month-root clock options never cross-multiply Day and Month from different candidate charts',()=>{
 const input={birthDate:'2024-03-05',zone:'Asia/Seoul',dayRule:'late-rat'};
 const {options,agreement}=monthRootClockPossibilitiesFor(input);
 assert.equal(agreement.dayStem,null);
 assert.equal(agreement.phaseRelation,'target-restrains-day');
 assert.equal(agreement.principalRole,null);
 assert.equal(monthRootClockPossibilitiesFor({birthDate:'1994-03-18',dayRule:'late-rat'}).agreement.phaseRelation,null);
 assert.deepEqual(options.map(x=>[x.dayStem.stem,x.month.branch]),[['Mu','In'],['Mu','Myo'],['Gi','Myo']]);
 assert.ok(!options.some(x=>x.dayStem.stem==='Gi'&&x.month.branch==='In'));
 assert.equal(chart(input).dayStemRoots.anchor,null);
});

test('Month-root possibilities withhold a longitude convention that changes an agreed Day Stem',()=>{
 const input={birthDate:'2024-03-05',zone:'Asia/Seoul',birthLongitude:0};
 const v=monthRootClockPossibilitiesFor(input);
 assert.equal(v.status,'withheld');
 assert.equal(v.reason,'confirmed-signs-would-change');
 assert.ok(v.changed.some(x=>x.position==='day'&&x.axis==='stem'));
 assert.deepEqual(v.options,[]);
 const exact=monthRootClockPossibilitiesFor({...input,birthTime:'10:10'});
 assert.equal(exact.status,'confirmed');assert.deepEqual(exact.options,[]);
});
