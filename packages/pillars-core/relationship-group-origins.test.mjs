import {test} from 'node:test';
import assert from 'node:assert/strict';
import {analyzeRelationship} from './relationship-analysis.mjs';

const birth=(birthDate,birthTime)=>({birthDate,birthTime,zone:'Asia/Seoul'});
const a=birth('1998-03-18','10:10'),b=birth('1994-03-18','08:10');
const origins=(a,b)=>analyzeRelationship(a,b).branchGroups.origins;
const completeA={...a,birthTime:'08:10'};

test('A single observed group keeps direction separate from natal presence',()=>{
 const r=analyzeRelationship(a,b);
 assert.equal(r.branchGroups.aWithB.groups[0].evidence.length,1);
 assert.equal(r.branchGroups.bWithA.groups[0].evidence.length,2);
 assert.deepEqual(r.branchGroups.origins,[{
  id:'seasonal-meeting',label:'Seasonal meeting',signs:['In','Myo','Jin'],
  a:{status:'not-in-chart',knownSigns:['In','Myo'],missingSigns:['Jin'],unsettledPositions:[]},
  b:{status:'not-in-chart',knownSigns:['Myo','Jin'],missingSigns:['In'],unsettledPositions:[]},
  directions:{aWithB:'found',bWithA:'found'}
 }]);
 const swapped=origins(b,a);
 assert.deepEqual(swapped[0].a,r.branchGroups.origins[0].b);
 assert.deepEqual(swapped[0].b,r.branchGroups.origins[0].a);
 assert.deepEqual(analyzeRelationship(b,a).temperature.tone,r.temperature.tone);
});

test('A group can already be present in one chart or both, and unknown is not absent',()=>{
 const [one]=origins(completeA,b);
 assert.deepEqual([one.a.status,one.b.status],['already-present','not-in-chart']);
 const [both]=origins(completeA,completeA);
 assert.deepEqual([both.a.status,both.b.status],['already-present','already-present']);
 const [part]=origins({...a,birthTime:''},b);
 assert.deepEqual(part.a,{status:'unresolved',knownSigns:['In','Myo'],missingSigns:['Jin'],unsettledPositions:['hour']});
 assert.equal(part.b.status,'not-in-chart');
 assert.deepEqual(part.directions,{aWithB:'found',bWithA:'found'});
 assert.deepEqual(origins(a,{...b,birthTime:''}),[]);
});

test('A fully checked missing reverse path is distinct from a skipped reverse path',()=>{
 const other=birth('1994-05-01','00:10');
 const [one]=origins(a,other);
 assert.deepEqual(one.directions,{aWithB:'found',bWithA:'not-found'});
 const [swap]=origins(other,a);
 assert.deepEqual(swap.directions,{aWithB:'not-found',bWithA:'found'});
 const [partial]=origins(a,{...other,birthTime:''});
 assert.deepEqual(partial.directions,{aWithB:'found',bWithA:'unresolved'});
 assert.deepEqual(partial.b,{
  status:'too-few-open-positions',knownSigns:['Jin'],missingSigns:['In','Myo'],unsettledPositions:['hour']
 });
 // That rules out a natal trio but does not fill the other chart's directional witness.
 assert.equal(partial.directions.bWithA,'unresolved');
 assert.equal(origins(b,birth('1994-03-19','08:10')).length,0);
});
