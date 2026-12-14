import assert from 'node:assert/strict';
import test from 'node:test';
import { chart, hiddenStemsFor } from './index.mjs';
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
