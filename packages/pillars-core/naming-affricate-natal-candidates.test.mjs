import test from 'node:test';
import assert from 'node:assert/strict';
import {namingNatalContext,namingComparisonToNatal,namingConditionalPhaseClockEvidence} from './naming-natal-context.mjs';
import {reviewNamingParts} from './naming-review.mjs';
const birth={birthDate:'2000-09-02',birthTime:'',zone:'Asia/Seoul',dayRule:'midnight'};
const review=onsets=>reviewNamingParts([{kind:'given',onsets}]);
const view=(b,onsets)=>namingComparisonToNatal(namingNatalContext(b),review(onsets));
test('both hypotheses use the same possible chart instead of independently sourced examples',()=>{
 const v=view(birth,['b','tʃ','h']),r=namingConditionalPhaseClockEvidence(v);
 assert.deepEqual(r.occurrences,[1]);assert.equal(r.totalCases,12);
 assert.deepEqual(r.patterns.map(x=>[x.states.Fire,x.states.Metal,x.cases]),[
  ['not-found','visible',6],['hidden-only','visible',3],['visible','visible',3]]);
 for(const pattern of r.patterns){
  const witness=v.phaseClockCoverage.placements.find(x=>JSON.stringify(x.example)===JSON.stringify(pattern.example));
  assert.ok(witness);
  for(const phase of r.phases){assert.equal(pattern.states[phase],witness.states[phase]);assert.deepEqual(pattern.locations[phase],witness.locations[phase]);}
 }
 assert.equal(v.sounds[1].phase,null);
 assert.equal(v.confirmedSigns,6);
});
test('repeated affricates share natal patterns without adding candidate totals or choosing a sound',()=>{
 const v=view(birth,['b','tʃ','dʒ','h']),r=namingConditionalPhaseClockEvidence(v);
 assert.deepEqual(r.occurrences,[1,2]);assert.equal(r.totalCases,12);
 assert.equal(r.patterns.reduce((n,p)=>n+p.cases,0),12);
 assert.equal(v.sounds[1].phase,null);assert.equal(v.sounds[2].phase,null);
});
test('known birth time, no affricate, inconsistent or duplicate whole-chart placements',()=>{
 assert.equal(namingConditionalPhaseClockEvidence(view({...birth,birthTime:'00:10'},['tʃ'])),null);
 assert.equal(namingConditionalPhaseClockEvidence(view(birth,['b','h'])),null);
 const v=view(birth,['tʃ']),baseline=namingConditionalPhaseClockEvidence(v),p=v.phaseClockCoverage.placements[0];
 v.phaseClockCoverage.placements.push(p);
 assert.deepEqual(namingConditionalPhaseClockEvidence(v),baseline);
 v.phaseClockCoverage.placements.push({...p,states:{...p.states,Fire:'visible'}});
 assert.equal(namingConditionalPhaseClockEvidence(v),null);
});
