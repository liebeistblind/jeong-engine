import test from 'node:test';
import assert from 'node:assert/strict';
import {namingNatalContext,namingComparisonToNatal,keptNamingMeaningClockComparison} from './naming-natal-context.mjs';
import {reviewNamingParts} from './naming-review.mjs';
const zone='Asia/Seoul',dayRule='midnight';
const natal=namingNatalContext({birthDate:'1990-01-18',birthTime:'',zone,dayRule});
const meaning=(phase,label)=>({phase,label});
function option(phase,label, familyOnsets=['m','s'],familyMeaning=meaning('Fire','warmth')){
 const parts=[{kind:'given',label:'Kaya',onsets:['k'],meaning:meaning(phase,label)},
  {kind:'family',label:'Mason',onsets:familyOnsets,meaning:familyMeaning}];
 return {parts,view:namingComparisonToNatal(natal,reviewNamingParts(parts))};
}
const compare=(onsets,meaning)=>keptNamingMeaningClockComparison([
 option('Fire','hearth',onsets,meaning),option('Metal','silver',onsets,meaning)])[0];
test('the edited part has different evidence while the whole name retains both phases through specific unchanged sources',()=>{
 const info=compare();
 assert.deepEqual(info.candidates.map(r=>[r.evidence,r.cases]),[
  [['hidden-included','hidden-included'],10],[['visible','hidden-included'],2],
 ]);
 assert.deepEqual(info.wholeUnchanged,{roster:['Wood','Fire','Earth','Metal'],phaseSources:[
  {phase:'Fire',sources:[{part:1,channel:'meaning'}]},
  {phase:'Metal',sources:[{part:1,channel:'sound'}]},
 ],totals:{visible:0,'hidden-included':12,missing:0}});
 assert.equal(info.totalCases,12);
 const reversed=keptNamingMeaningClockComparison([option('Metal','silver'),option('Fire','hearth')])[0];
 assert.deepEqual(reversed.wholeUnchanged,{...info.wholeUnchanged,phaseSources:info.wholeUnchanged.phaseSources.toReversed()});
});
test('do not make a whole-name claim with a missing phase, unknown pronunciation, or missing meaning',()=>{
 for(const item of [compare(['m']),compare(['m','f']),compare(['m',null]),compare(['m','s'],null),compare(['m','s'],meaning('Water','stream'))]){
  assert.ok(item.candidates.some(r=>r.evidence[0]!==r.evidence[1]));
  assert.equal(item.wholeUnchanged,undefined);
 }
});
