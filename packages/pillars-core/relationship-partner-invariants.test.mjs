import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeRelationship,relationshipTimingContext as at,compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';

const zone='Asia/Seoul', birthTime='10:10';
const a={birthDate:'1994-03-09',birthTime,zone},b={birthDate:'1994-03-25',birthTime,zone};
const cue={aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination'};
const observation={date:'2024-07-09',zone};
const contextLens='partners-commitment';
const roles=v=>[v.role.id,v.principal.role.id];

test('identical Month signs can have unequal directional roles, which follow the person when slots are swapped',()=>{
 const f=analyzeRelationship(a,b,contextLens),r=analyzeRelationship(b,a,contextLens);
 const m=f.pairs.find(x=>x.aPosition==='month'&&x.bPosition==='month');
 assert.equal(m.stem.left,m.stem.right);
 assert.equal(m.branch.left,m.branch.right);
 assert.deepEqual(roles(f.rolePositions.aFromB.month),['hurting-officer','rival']);
 assert.deepEqual(roles(f.rolePositions.bFromA.month),['direct-officer','direct-wealth']);
 assert.deepEqual(roles(r.rolePositions.bFromA.month),roles(f.rolePositions.aFromB.month));
 assert.deepEqual(roles(r.rolePositions.aFromB.month),roles(f.rolePositions.bFromA.month));
 for (const row of f.questionEvidence.blocks.flatMap(x=>x.evidence)){
  const swapped=r.questionEvidence.blocks.flatMap(x=>x.evidence).find(x=>x.aPosition===row.bPosition&&x.bPosition===row.aPosition&&x.axis===row.axis);
  assert.deepEqual(swapped.rules,row.rules);
  assert.deepEqual([swapped.right,swapped.left],[row.left,row.right]);
 }
});

test('optional sex selection affects only an explicitly requested birth-year direction, not the contemporary interpretation',()=>{
 const base=analyzeRelationship(a,b,contextLens);
 const explicit={a:'reverse',b:'forward'};
 const dates={first:{date:'2024-07-05',zone},second:observation};
 const noSex=compare(a,b,{...cue,...dates,contextLens,daeunDirections:explicit});
 for (const [categoryA,categoryB,expected] of [['female','female',['reverse','reverse']],['male','male',['forward','forward']],['female','male',['reverse','forward']],['male','female',['forward','reverse']]]){
  const A={...a,daeunSex:categoryA},B={...b,daeunSex:categoryB};
  assert.deepEqual(analyzeRelationship(A,B,contextLens),base);
  const forManual=compare(A,B,{...cue,...dates,contextLens,daeunDirections:explicit});
  assert.deepEqual(forManual.questionProgression,noSex.questionProgression);
  const automatic=at(A,B,{...cue,observation,daeunDirections:{a:'birth-rule',b:'birth-rule'}});
  assert.deepEqual(['a','b'].map(side=>automatic.layers.daeun.periods[side].direction),expected);
 }
 const {after}=noSex.exactScaleAlignment;
 assert.deepEqual(after.shared,[]);
 assert.deepEqual(after.a.levels,['ilun']);
 assert.deepEqual(after.b.levels,['daeun']);
 const exactRetained=noSex.questionProgression.blocks[0].rows.find(x=>x.rule.id==='half-combination').levels;
 assert.equal(exactRetained.find(x=>x.level==='ilun').a.status,'exact-appeared');
 assert.equal(exactRetained.find(x=>x.level==='daeun').b.status,'exact-retained');
});
