import {test} from 'node:test';
import assert from 'node:assert/strict';
import {namingChartContrast,namingFitExamples,namingFlowExamples} from './naming-chart-contrast.mjs';
test('One declared name, two fictional birth charts, and two different anchor checks',()=>{
 const {name,examples:[a,b]}=namingChartContrast();
 assert.equal(name,'Mina');
 assert.equal(a.birth.birthTime,b.birth.birthTime);
 assert.equal(a.birth.zone,b.birth.zone);
 assert.deepEqual(a.view.sounds.map(x=>x.phase),['Earth','Fire']);
 assert.deepEqual(b.view.sounds.map(x=>x.phase),['Earth','Fire']);
 assert.deepEqual([a.view.dayStem.phase,b.view.dayStem.phase],['Water','Fire']);
 assert.deepEqual([a.view.monthBranch.phase,b.view.monthBranch.phase],['Wood','Fire']);
 assert.deepEqual([a.view.sounds[0].dayStemRelation,b.view.sounds[0].dayStemRelation],['forward-restraint','reverse-generation']);
});

test('Familiar names differ for one stated goal, not a universal grade',()=>{
 const {birth,dayStem,monthBranch,candidates:[a,b]}=namingFitExamples();
 assert.equal(birth.birthDate,'1994-03-18');
 assert.deepEqual([dayStem.phase,monthBranch.phase],['Water','Wood']);
 assert.deepEqual([a.name,a.row.phase,a.row.dayStemRelation,a.row.monthBranchRelation,a.meetsExampleGoal],
  ['Sam','Metal','forward-generation','forward-restraint',true]);
 assert.deepEqual([b.name,b.row.phase,b.row.dayStemRelation,b.row.monthBranchRelation,b.meetsExampleGoal],
  ['Max','Earth','forward-restraint','reverse-restraint',false]);
});

test('Worked names distinguish generation, restraint, mixed, reverse, repeated, and unmapped sounds',()=>{
 const {samples}=namingFlowExamples();
 assert.deepEqual(samples.map(({type})=>type),['generation','restraint','mixed','generation','phase','unresolved']);
 assert.deepEqual(samples[0].edges,['forward-generation']);
 assert.deepEqual(samples[1].edges,['forward-restraint']);
 assert.deepEqual(samples[2].edges,['forward-restraint','forward-generation']);
 assert.deepEqual(samples[3].edges,['reverse-generation']);
 assert.deepEqual(samples[4].edges,['same-phase']);
 assert.deepEqual(samples[5].edges,['unresolved','unresolved']);
 assert.equal(samples[5].name,'Alice White');
 assert.deepEqual(samples[5].sequence,[{sound:'no initial consonant',phase:null},{sound:'/l/',phase:'Fire'},{sound:'/w/',phase:null}]);
 assert.deepEqual(samples[0].presence,[
  {phase:'Metal',visible:0,hidden:3,status:'hidden-only'},
  {phase:'Water',visible:0,hidden:0,status:'not-found'},
 ]);
});

test('Withholding the example birth hour changes absence into unknown without hiding confirmed Metal',()=>{
 const {hourContrast:x}=namingFlowExamples();
 assert.equal(x.name,'Sam Holt');
 assert.deepEqual([x.knownRosters,x.unknownRosters],[4,3]);
 assert.deepEqual(x.known.map(row=>[row.phase,row.hidden,row.status]),[
  ['Metal',3,'hidden-only'],['Water',0,'not-found'],
 ]);
 assert.deepEqual(x.unknown.map(row=>[row.phase,row.hidden,row.status]),[
  ['Metal',2,'hidden-only'],['Water',0,'unconfirmed'],
 ]);
});

test('A chosen meaning can change independently without adding to the declared sounds',()=>{
 const {meaningContrast:[tree,color]}=namingFlowExamples();
 assert.deepEqual(tree.sounds,color.sounds);
 assert.deepEqual(tree.sounds.map(({phase,status})=>[phase,status]),[['Water','not-found'],['Metal','hidden-only']]);
 assert.deepEqual(tree.meaningPresence.map(({phase,visible,hidden})=>[phase,visible,hidden]),[['Wood',3,1]]);
 assert.deepEqual(color.meaningPresence.map(({phase,visible,hidden})=>[phase,visible,hidden]),[['Earth',3,4]]);
});
