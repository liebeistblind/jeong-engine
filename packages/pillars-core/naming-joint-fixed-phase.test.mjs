import assert from 'node:assert/strict';
import test from 'node:test';
import {namingNatalContext,namingComparisonToNatal,namingJointPhasePresence} from './naming-natal-context.mjs';
import {reviewNamingParts} from './naming-review.mjs';
import {natalBasicsFor,natalClockCoverageFor,hiddenStemsFor} from './index.mjs';

const input={birthDate:'1990-01-04',zone:'Asia/Seoul'};
const view=onsets=>namingComparisonToNatal(namingNatalContext(input),reviewNamingParts([{kind:'given',onsets}]));

test('a constant visible Fire phase stays separate from variable Wood within the same whole clock witness',()=>{
 const v=view(['k','t']),result=namingJointPhasePresence(v,v.sounds);
 assert.deepEqual(result.variable,['Wood']);
 assert.deepEqual(result.constant,{Fire:'visible'});
 assert.deepEqual(new Set(result.records.map(row=>row.states.Wood)),new Set(['visible','hidden-only','not-found']));
 assert.ok(result.records.every(row=>row.states.Fire==='visible'&&row.locations.Fire.length));
 assert.ok(result.records.some(row=>row.states.Wood==='not-found'&&row.locations.Wood.length===0));
 const charts=natalClockCoverageFor(input).charts.map(pillars=>natalBasicsFor({pillars}));
 for(const {example,locations} of result.records){
  const rows=charts.find(chart=>chart.every(x=>example[x.position]===x.pillar.pillar));
  assert.ok(rows);
  for(const [phase,locationsByPhase] of Object.entries(locations))for(const {position,axis,sign,branch} of locationsByPhase){
   const part=rows.find(x=>x.position===position);
   if(axis==='hidden')assert.ok(part.branch.branch===branch&&hiddenStemsFor(branch).some(x=>x.stem===sign&&x.element===phase));
   else assert.equal(part[axis].element,phase);
  }
 }
 assert.equal(namingNatalContext(input).positions.find(x=>x.position==='hour').stem,null);
 const selected=view(['m','t']);
 assert.equal(namingJointPhasePresence(selected,selected.sounds),null);
});

test('Equal visible phase patterns can place Wood on the Hour Stem or Hour Branch',()=>{
 const v=view(['k','t']);
 const prior=namingJointPhasePresence(v,v.sounds);
 const updated=namingJointPhasePresence(v,v.sounds,{includePlacementAlternates:true});
 assert.deepEqual({...updated,records:updated.records.map(({alternatePlacement,...primary})=>primary)},prior);
 const visible=updated.records.find(row=>row.states.Wood==='visible');
 assert.equal(visible.example.hour,'Gap Ja');
 assert.equal(visible.alternatePlacement.example.hour,'Byeong In');
 assert.deepEqual(visible.locations.Wood,[{position:'hour',axis:'stem',sign:'Gap'}]);
 assert.deepEqual(visible.alternatePlacement.locations.Wood,[{position:'hour',axis:'branch',sign:'In'}]);
 assert.equal(v.confirmedSigns,6);
 assert.equal(v.sounds[0].visibleInChart.length,0);
 const feasible=natalClockCoverageFor(input).charts.map(pillars=>natalBasicsFor({pillars}));
 for(const row of updated.records){
  if(!row.alternatePlacement)continue;
  const {example,locations}=row.alternatePlacement;
  const complete=feasible.find(chart=>chart.every(x=>example[x.position]===x.pillar.pillar));
  assert.ok(complete);
  for(const [phase,slots] of Object.entries(locations))for(const {position,axis,sign,branch} of slots){
   const part=complete.find(item=>item.position===position);
   if(axis==='hidden')assert.ok(part.branch.branch===branch&&hiddenStemsFor(branch).some(x=>x.stem===sign&&x.element===phase));
   else assert.equal(part[axis].element,phase);
  }
 }
});

test('The Naming lesson uses a named fictional preset, not URL-supplied birth data',async()=>{
 const {workedNamingExample}=await import('./worked-calendar-examples.mjs');
 const key='naming-phase-positions';
 const {birthDate,birthTime,zone,dayRule,onsets,name,lesson}=workedNamingExample('?example='+key+'&birthTime=10%3A10');
 assert.deepEqual([birthDate,birthTime,zone,dayRule,onsets,name,lesson],
  ['1990-01-04','','Asia/Seoul','midnight',['k','t'],'Cato',key]);
 assert.equal(workedNamingExample('?example='+key+'&example='+key),null);
 assert.equal(workedNamingExample('?birthDate=1990-01-04'),null);
 const v=namingComparisonToNatal(namingNatalContext({birthDate,birthTime,zone,dayRule}),reviewNamingParts([{kind:'given',onsets}]));
 const row=namingJointPhasePresence(v,v.sounds,{includePlacementAlternates:true}).records.find(x=>x.states.Wood==='visible');
 assert.equal(row.alternatePlacement.example.hour,'Byeong In');
});


test('Same Naming phases and same positions can use different recorded signs',()=>{
 const natal=namingNatalContext({birthDate:'1990-01-04',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'});
 const review=reviewNamingParts([{kind:'given',onsets:['k','t']}]);
 const view=namingComparisonToNatal(natal,review);
 const before=namingJointPhasePresence(view,view.sounds,{includePlacementAlternates:true});
 const result=namingJointPhasePresence(view,view.sounds,{includePlacementAlternates:true,includeSignAlternates:true});
 assert.deepEqual({...result,records:result.records.map(({alternateSigns,...row})=>row)},before);
 const chosen=result.records.find(r=>r.states.Wood==='visible'&&r.states.Fire==='visible');
 const primary=chosen.locations.Wood[0],samePlace=chosen.alternateSigns.locations.Wood[0],differentPlace=chosen.alternatePlacement.locations.Wood[0];
 assert.deepEqual(primary,{position:'hour',axis:'stem',sign:'Gap'});
 assert.deepEqual(samePlace,{position:'hour',axis:'stem',sign:'Eul'});
 assert.deepEqual(differentPlace,{position:'hour',axis:'branch',sign:'In'});
 assert.equal(chosen.example.hour,'Gap Ja');
 assert.equal(chosen.alternateSigns.example.hour,'Eul Chuk');
 assert.deepEqual(chosen.alternateSigns.locations.Fire,chosen.locations.Fire);
 assert.equal(namingJointPhasePresence(view,view.sounds).records.some(row=>row.alternateSigns),false);
});

test('The Cato practice retains three distinct whole charts and leaves the birth hour blank',async()=>{
 const {workedNamingExample}=await import('./worked-calendar-examples.mjs');
 const sample=workedNamingExample('?example=naming-phase-positions&birthTime=04%3A00');
 assert.equal(sample.birthTime,'');
 const view=namingComparisonToNatal(namingNatalContext(sample),reviewNamingParts([{kind:'given',onsets:['k','t']}]));
 const row=namingJointPhasePresence(view,view.sounds,{includePlacementAlternates:true,includeSignAlternates:true})
  .records.find(r=>r.states.Wood==='visible'&&r.states.Fire==='visible');
 assert.deepEqual([row.example.hour,row.alternateSigns.example.hour,row.alternatePlacement.example.hour],['Gap Ja','Eul Chuk','Byeong In']);
});


test('Fixed visible phases retain an optional contrast when a possible Hour branch adds support',()=>{
 const natal=namingNatalContext({birthDate:'1990-01-04',birthTime:'',zone:'Asia/Seoul',dayRule:'midnight'});
 const view=namingComparisonToNatal(natal,reviewNamingParts([{kind:'given',onsets:['m','n']}]));
 assert.equal(namingJointPhasePresence(view,view.sounds),null);
 const optional={includePlacementAlternates:true,includeSignAlternates:true,includeConstantPlacements:true};
 const result=namingJointPhasePresence(view,view.sounds,optional);
 assert.deepEqual(result.variable,[]);
 assert.deepEqual(result.constant,{Fire:'visible',Earth:'visible'});
 assert.equal(result.records.length,1);
 const [row]=result.records;
 assert.equal(row.example.hour,'Gap Ja');
 assert.ok(row.locations.Earth.every(x=>x.position!=='hour'));
 assert.equal(row.alternatePlacement.example.hour,'Eul Chuk');
 assert.ok(row.alternatePlacement.locations.Earth.some(x=>x.position==='hour'&&x.axis==='branch'&&x.sign==='Chuk'));
 assert.deepEqual(row.alternatePlacement.locations.Fire,row.locations.Fire);
 const known=namingComparisonToNatal(namingNatalContext({birthDate:'1990-01-04',birthTime:'10:10',zone:'Asia/Seoul'}),
  reviewNamingParts([{kind:'given',onsets:['m','n']}]));
 assert.equal(namingJointPhasePresence(known,known.sounds,optional),null);
});

test('The Mina lesson supplies a fixed name and sounds but no selected hour',async()=>{
 const {workedNamingExample}=await import('./worked-calendar-examples.mjs');
 const key='naming-constant-phase-positions',sample=workedNamingExample('?example='+key+'&birthTime=11%3A00&name=Other');
 assert.deepEqual([sample.name,sample.onsets,sample.birthTime,sample.lesson],['Mina',['m','n'],'',key]);
 assert.equal(workedNamingExample('?example='+key+'&example=naming-phase-positions'),null);
 const view=namingComparisonToNatal(namingNatalContext(sample),reviewNamingParts([{kind:'given',onsets:sample.onsets}]));
 const r=namingJointPhasePresence(view,view.sounds,{includePlacementAlternates:true,includeSignAlternates:true,includeConstantPlacements:true});
 assert.deepEqual(r.constant,{Fire:'visible',Earth:'visible'});
 assert.equal(r.records[0].alternatePlacement.example.hour,'Eul Chuk');
});
