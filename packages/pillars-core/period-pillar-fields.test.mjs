import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,periodPillarFields,tenGodFor,twelveSpiritFor,twelveStageFor,TWELVE_STAGES_PROFILES} from './index.mjs';

test('Ilun names the actual natal anchors, period hidden roles and both stage conventions',()=>{
 const c=chart({birthDate:'1994-03-18',birthTime:'10:10',ilunDate:'2024-03-05',zone:'Asia/Seoul'});
 const p=c.ilun.pillar,f=c.ilun.fields;
 assert.deepEqual(f.anchors,{dayStem:'Gye',dayBranch:'Myo',yearBranch:'Sul'});
 assert.deepEqual(f.stemTenGod,tenGodFor('Gye',p.stem));
 assert.equal(f.hiddenStems.at(-1).stem,f.principalStem);
 assert.deepEqual(f.principalTenGod,tenGodFor('Gye',f.principalStem));
 for(const [name,profile] of Object.entries(TWELVE_STAGES_PROFILES)){
  assert.deepEqual(f.stages[name],twelveStageFor('Gye',p.branch,profile));
 }
 assert.deepEqual(f.branchMarkers.year,twelveSpiritFor('Sul',p.branch));
 assert.deepEqual(f.branchMarkers.day,twelveSpiritFor('Myo',p.branch));
});

test('Unsettled day anchor does not suppress roster or confirmed year-based marker',()=>{
 const result=chart({birthDate:'1994-03-18',zone:'Asia/Seoul',dayRule:'late-rat',ilunDate:'2024-03-05'});
 const f=result.ilun.fields;
 assert.equal(f.anchors.dayStem,null);
 assert.equal(f.anchors.dayBranch,null);
 assert.equal(f.stemTenGod,null);
 assert.equal(f.stages,null);
 assert.ok(f.hiddenStems.length>0);
 assert.ok(f.hiddenStems.every(row=>row.tenGod===null));
 assert.equal(f.branchMarkers.day,null);
 assert.equal(f.branchMarkers.year.anchor,'Sul');
 assert.throws(()=>periodPillarFields(null),/known period pillar/);
});


test('Annual and solar-month overlays derive the same fields from their own signs',()=>{
 const base={birthDate:'1994-03-18',zone:'Asia/Seoul',seunYear:'2024',wolunYear:'2024',wolunOrdinal:'3'};
 const exact=chart({...base,birthTime:'10:10'});
 const anchors={dayStem:'Gye',dayBranch:'Myo',yearBranch:'Sul'};
 for(const layer of ['seun','wolun']){
  const row=exact[layer];
  assert.deepEqual(row.fields,periodPillarFields(row.pillar,anchors));
 }
 const partial=chart({...base,dayRule:'late-rat'});
 for(const layer of ['seun','wolun']){
  const f=partial[layer].fields;
  assert.deepEqual(f.anchors,{dayStem:null,dayBranch:null,yearBranch:'Sul'});
  assert.equal(f.stemTenGod,null);
  assert.equal(f.stages,null);
  assert.equal(f.branchMarkers.day,null);
  assert.equal(f.branchMarkers.year.anchor,'Sul');
  assert.ok(f.hiddenStems.length && f.hiddenStems.every(row=>row.tenGod===null));
 }
});
