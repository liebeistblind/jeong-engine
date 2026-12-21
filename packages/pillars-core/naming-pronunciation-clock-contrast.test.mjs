import assert from 'node:assert/strict';
import test from 'node:test';
import {namingNatalContext,namingComparisonToNatal,namingPronunciationClockContrast} from './naming-natal-context.mjs';
import {reviewNamingParts} from './naming-review.mjs';
import {natalBasicsFor,natalClockCoverageFor,hiddenStemsFor} from './index.mjs';
const birth={birthDate:'1988-07-01',zone:'Asia/Seoul',dayRule:'midnight'};
const view=(natal,onsets,meaning)=>namingComparisonToNatal(natal,reviewNamingParts([{kind:'given',onsets,meaning}]));

test('compare both declared pronunciations from identical possible birth charts',()=>{
 const natal=namingNatalContext(birth);
 const a=view(natal,['s','m'],{label:'river',phase:'Water'}),b=view(natal,['h','m']);
 const result=namingPronunciationClockContrast(a,b.sounds);
 assert.deepEqual([result.primary,result.alternate],[['Earth','Metal'],['Earth','Water']]);
 assert.equal(result.totalCases,12);
 assert.deepEqual(result.records.map(row=>row.cases),[2,4,2,4]);
 const cases=result.records.map(row=>[row.allVisible.primary,row.allVisible.alternate]);
 for(const wanted of [[true,true],[true,false],[false,true],[false,false]])assert.ok(cases.some(c=>JSON.stringify(c)===JSON.stringify(wanted)));
 const charts=natalClockCoverageFor(birth).charts.map(pillars=>natalBasicsFor({pillars}));
 for(const {example,states,locations} of result.records){
  const chart=charts.find(signs=>signs.every(x=>x.pillar.pillar===example[x.position]));
  assert.ok(chart);
  for(const [phase,status] of Object.entries(states)){
   const visible=chart.some(row=>row.stem.element===phase||row.branch.element===phase);
   const hidden=chart.some(row=>hiddenStemsFor(row.branch.branch).some(stem=>stem.element===phase));
   assert.equal(status,visible?'visible':hidden?'hidden-only':'not-found');
   for(const {position,axis,sign} of locations[phase]){
    const row=chart.find(x=>x.position===position);
    if(axis==='hidden') assert.ok(hiddenStemsFor(row.branch.branch).some(stem=>stem.stem===sign&&stem.element===phase));
    else assert.equal(row[axis].element,phase);
   }
  }
 }
 const swap=namingPronunciationClockContrast(b,a.sounds);
 assert.deepEqual(swap.records.map(r=>[r.states,r.allVisible]),result.records.map(r=>
  [r.states,{primary:r.allVisible.alternate,alternate:r.allVisible.primary}]));
 assert.equal(natal.positions.find(p=>p.position==='hour').stem,null);
});

test('do not substitute a meaning, omitted part, unmapped sound or unrelated known clock',()=>{
 const run=(birthInput,one,two)=>{const natal=namingNatalContext(birthInput),a=view(natal,one);return namingPronunciationClockContrast(a,view(natal,two).sounds);};
 assert.equal(run(birth,['s','m'],['m','z']),null);
 assert.equal(run(birth,['s','m'],['h',null]),null);
 assert.equal(run(birth,['s',null],['h','m']),null);
 assert.equal(run({...birth,birthTime:'10:10'},['s','m'],['h','m']),null);
 const natal=namingNatalContext(birth),a=view(natal,['s','m']),b=view(natal,['h','m']);
 assert.equal(namingPronunciationClockContrast(a,b.sounds.map(row=>({...row,part:1}))),null);
 assert.equal(namingPronunciationClockContrast(a,null),null);
});

test('distinguishes hidden support from absence even when neither pronunciation is fully visible',()=>{
 const natal=namingNatalContext({...birth,birthDate:'1988-03-05'});
 const primary=view(natal,['n','h','h']),alternate=view(natal,['n','s','h']);
 const result=namingPronunciationClockContrast(primary,alternate.sounds);
 assert.deepEqual([result.primary,result.alternate],[['Fire','Water'],['Fire','Metal','Water']]);
 assert.ok(result.records.every(row=>row.allVisible.primary===row.allVisible.alternate));
 const witness=result.records.find(row=>row.states.Fire==='hidden-only'&&row.states.Metal==='not-found'&&row.states.Water==='visible');
 assert.deepEqual(witness.allVisible,{primary:false,alternate:false});
 assert.deepEqual(witness.allFound,{primary:true,alternate:false});
 assert.equal(witness.cases,3);
 assert.deepEqual(witness.locationCoverage,{
  Fire:{shared:[{position:'day',axis:'hidden',sign:'Jeong',branch:'Mi',role:'carryover'}],varies:true},
  Metal:{shared:[],varies:false},
  Water:{shared:[],varies:true},
 });
 const flippedInput=structuredClone(primary);
 flippedInput.phaseClockCoverage.placements.reverse();
 const reversedWitness=namingPronunciationClockContrast(flippedInput,alternate.sounds).records.find(row=>
  row.states.Fire==='hidden-only'&&row.states.Metal==='not-found');
 assert.deepEqual(reversedWitness.locationCoverage,witness.locationCoverage);
 assert.notDeepEqual(reversedWitness.example,witness.example);
 const malformed=structuredClone(primary);
 const conflicting=structuredClone(malformed.phaseClockCoverage.placements[0]);
 conflicting.locations.Fire[0].role='principal';
 malformed.phaseClockCoverage.placements.push(conflicting);
 assert.equal(namingPronunciationClockContrast(malformed,alternate.sounds),null,
  'the same chart cannot have different exact positions for the same phase');
 assert.equal(result.totalCases,14);
 assert.equal(result.records.reduce((sum,row)=>sum+row.cases,0),14);
 const duplicate=structuredClone(primary);
 duplicate.phaseClockCoverage.placements.push(structuredClone(duplicate.phaseClockCoverage.placements[0]));
 assert.deepEqual(namingPronunciationClockContrast(duplicate,alternate.sounds),result);
 duplicate.phaseClockCoverage.placements.at(-1).states.Fire='not-found';
 assert.equal(namingPronunciationClockContrast(duplicate,alternate.sounds),null);
 const source=natalClockCoverageFor({...birth,birthDate:'1988-03-05'}).charts.find(chart=>
  ['year','month','day','hour'].every(pos=>chart[pos].pillar===witness.example[pos]));
 assert.ok(source);
 assert.ok(natalBasicsFor({pillars:source}).some(row=>hiddenStemsFor(row.branch.branch).some(stem=>stem.element==='Fire')));
 const reversed=namingPronunciationClockContrast(alternate,primary.sounds).records.find(row=>
  Object.entries(witness.states).every(([phase,status])=>row.states[phase]===status));
 assert.deepEqual(reversed.allFound,{primary:false,alternate:true});
 assert.equal(natal.positions.find(row=>row.position==='hour').stem,null);
});

test('an explicitly vowel-initial syllable contributes no phase instead of blocking a complete pronunciation',()=>{
 const natal=namingNatalContext({...birth,birthDate:'1988-03-05'});
 const primary=view(natal,['','n','h','h']),alt=view(natal,['','n','s','h']);
 const out=namingPronunciationClockContrast(primary,alt.sounds);
 const control=namingPronunciationClockContrast(view(natal,['n','h','h']),view(natal,['n','s','h']).sounds);
 const {neutralOnsets,...evidence}=out;
 assert.deepEqual(neutralOnsets,{primary:1,alternate:1});
 assert.deepEqual(evidence,control);
 const internal=namingPronunciationClockContrast(view(natal,['n','','h','h']),view(natal,['n','','s','h']).sounds);
 assert.deepEqual(internal,out,'a vowel at a later syllable has the same neutral effect');
 assert.deepEqual(namingPronunciationClockContrast(view(natal,['n','h','h']),alt.sounds).neutralOnsets,{primary:0,alternate:1});
 for(const uncertain of [[null,'n','h','h'],['cluster','n','h','h'],['','']])
  assert.equal(namingPronunciationClockContrast(view(natal,uncertain),alt.sounds),null);
});
