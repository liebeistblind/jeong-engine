import assert from 'node:assert/strict';
import test from 'node:test';
import { hiddenStemsFor } from './index.mjs';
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
