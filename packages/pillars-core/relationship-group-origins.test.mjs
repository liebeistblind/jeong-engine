import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart} from './index.mjs';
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
 assert.deepEqual(part.a,{status:'unresolved',knownSigns:['In','Myo'],missingSigns:['Jin'],unsettledPositions:['hour'],clockPossibility:'some-modeled-charts'});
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

test('Known natal group remains present with an unrelated open Hour',()=>{
 const [result]=origins(birth('1998-03-10',''),b);
 assert.deepEqual(result.a,{
  status:'already-present',knownSigns:['In','Myo','Jin'],missingSigns:[],unsettledPositions:['hour']
 });
 assert.equal(result.b.status,'not-in-chart');
});

test('Multiple simultaneous groups remain distinct and match the standalone natal checks',()=>{
 const first=birth('1998-03-10','00:10'),second=birth('1994-05-10','04:10');
 const rows=origins(first,second),reverse=origins(second,first);
 assert.deepEqual(rows.map(x=>x.id),['punishment-trio','seasonal-meeting','three-harmony']);
 assert.deepEqual(rows.map(x=>[x.a.status,x.b.status]),[
  ['not-in-chart','already-present'],['already-present','not-in-chart'],['not-in-chart','not-in-chart']
 ]);
 const standalone=[chart(first),chart(second)].map(n=>n.natalInteractions.events);
 for(const [i,row] of rows.entries()){
  const flip=reverse[i];
  assert.deepEqual([flip.id,flip.signs,flip.a,flip.b],[row.id,row.signs,row.b,row.a]);
  assert.deepEqual(flip.directions,{aWithB:row.directions.bWithA,bWithA:row.directions.aWithB});
  const signs=[...row.signs].sort().join('/');
  for(const [j,key] of ['a','b'].entries()){
   const present=standalone[j].some(e=>e.id===row.id&&e.participants.map(p=>p.sign).sort().join('/')===signs);
   assert.equal(row[key].status==='already-present',present);
  }
 }
});

test('Unresolved reverse routes distinguish no allowed whole chart from a route found at some birth clocks',()=>{
 const other=birth('1994-05-01','00:10');
 const gaps=[[{...a,birthTime:''},other,'no-modeled-chart'],[a,{...other,birthTime:''},'some-modeled-charts']];
 const signs=['In','Myo','Jin'];
 // Oracle uses independent full resolved chart calls on ordinary clocks.
 // These civil dates have no gap, fold or solar month transition. The 12 midpoint
 // clocks represent the twelve branch slots at the stable day/month for each date.
 const fixed=(input)=>input.birthTime?[chart(input)]:Array.from({length:12},(_,i)=>
  chart({...input,birthTime:String(i*2).padStart(2,'0')+':10'}));
 const branches=c=>['year','month','day','hour'].map(p=>c.pillars[p].branch);
 for(const [first,second,expected] of gaps){
  const [r]=origins(first,second),[rev]=origins(second,first);
  assert.deepEqual(r.directions,{aWithB:'found',bWithA:'unresolved'});
  assert.deepEqual(r.directionPossibilities,{bWithA:expected});
  assert.deepEqual(rev.directionPossibilities,{aWithB:expected});
  const results=fixed(first).flatMap(A=>fixed(second).map(B=>signs.some(third=>
   branches(A).includes(third)&&signs.filter(sign=>sign!==third).every(sign=>branches(B).includes(sign)))));
  assert.equal(results.some(Boolean),expected==='some-modeled-charts');
  assert.equal(results.every(Boolean),false);
 }
});
