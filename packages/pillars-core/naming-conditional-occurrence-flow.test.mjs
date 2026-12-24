import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewNamingParts,namingPhaseRelation,summarizeNamingSequence} from './naming-review.mjs';
import {namingNatalContext,namingComparisonToNatal} from './naming-natal-context.mjs';
const known={k:['Wood'],t:['Fire'],b:['Earth'],s:['Metal'],h:['Water'],'tʃ':['Fire','Metal'],'dʒ':['Fire','Metal']};
const review=onsets=>reviewNamingParts([{kind:'given',onsets}]);
const row=(r,i)=>r.sounds.conditional.hypothesisFlow.find(x=>x.index===i);
test('the natal phase absent from one chart need not coexist with the maximal forward flow',()=>{
 const r=reviewNamingParts([{kind:'given',onsets:['b']},{kind:'additional',onsets:['tʃ']},{kind:'family',onsets:['h']}]);
 const birth={birthDate:'2000-09-02',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight'};
 const natal=compareToChart(birth,r),a=natal.conditionalSounds[0].options;
 assert.deepEqual(a.map(x=>[x.phase,x.visibleInChart.length,x.hiddenInChart.length]),[['Fire',0,0],['Metal',2,1]]);
 assert.deepEqual(row(r,1),{index:1,first:0,last:2,options:[
  {phase:'Fire',possibleTypes:['mixed'],generation:{min:1,max:1},forwardGeneration:{min:0,max:0}},
  {phase:'Metal',possibleTypes:['generation'],generation:{min:2,max:2},forwardGeneration:{min:2,max:2}}]});
 assert.equal(natal.sounds[1].phase,null);assert.equal(r.sounds.entries[1].phase,null);
 assert.deepEqual(r.sounds.conditional.segments[0].directionBounds['forward-generation'],{min:0,max:2,pairwisePossible:2});
 const unknown=compareToChart({...birth,birthTime:''},r);
 assert.equal(unknown.chartStatus,'partial');assert.equal(unknown.sounds[1].phase,null);
 assert.ok(unknown.conditionalSounds[0].options.every(x=>!x.visibleInChart.some(w=>w.position==='hour')));
});
function compareToChart(birth,r){return namingComparisonToNatal(namingNatalContext(birth),r);}
test('two conditional occurrences share a run but preserve distinct fixed hypotheses',()=>{
 const r=review(['b','tʃ','dʒ','h']);
 for(const i of [1,2]){
  const result=row(r,i);
  assert.deepEqual(result.options.map(x=>[x.phase,x.forwardGeneration]),[['Fire',{min:0,max:1}],['Metal',{min:1,max:2}]]);
  assert.deepEqual(result.options[0].possibleTypes,['mixed']);
  assert.deepEqual(result.options[1].possibleTypes,['generation','mixed']);
 }
});
test('per-occurrence extrema and broad types match exhaustive short assignments',()=>{
 const symbols=Object.keys(known);
 const assignments=list=>list.reduce((r,x)=>r.flatMap(p=>known[x].map(s=>[...p,s])),[[]]);
 for(const a of symbols)for(const b of symbols)for(const c of symbols)for(const d of symbols){
  const input=[a,b,c,d],ambiguous=input.flatMap((x,i)=>known[x].length>1?[i]:[]);if(!ambiguous.length)continue;
  const result=review(input),all=assignments(input);
  for(const i of ambiguous){
   const actual=row(result,i);assert.equal(actual.index,i);
   for(const value of actual.options){
    const edges=all.filter(v=>v[i]===value.phase).map(v=>v.slice(1).map((x,j)=>namingPhaseRelation(v[j],x)));
    const forward=edges.map(v=>v.filter(x=>x==='forward-generation').length),summary=edges.map(summarizeNamingSequence),generation=summary.map(x=>x.counts.generation);
    assert.deepEqual(value.forwardGeneration,{min:Math.min(...forward),max:Math.max(...forward)});
    assert.deepEqual(value.generation,{min:Math.min(...generation),max:Math.max(...generation)});
    assert.deepEqual(value.possibleTypes,[...new Set(summary.map(x=>x.type))].sort());
   }
  }
 }
});
test('unresolved neighbors split the conditioned run; maximum size remains bounded',()=>{
 const r=review(['b','tʃ','h','w','h','dʒ','b']);
 assert.deepEqual(r.sounds.conditional.hypothesisFlow.map(x=>[x.index,x.first,x.last]),[[1,0,2],[5,4,6]]);
 assert.equal('hypothesisFlow' in review(['b','tʃ','w','h']).sounds.conditional,false);
 const parts=Array.from({length:12},()=>({kind:'additional',onsets:Array(12).fill('tʃ')}));
 const result=reviewNamingParts(parts);
 assert.equal(result.sounds.conditional.hypothesisFlow.length,144);
 for(const row of result.sounds.conditional.hypothesisFlow)for(const v of row.options){
  assert.deepEqual(v.forwardGeneration,{min:0,max:0});assert.deepEqual(v.generation,{min:0,max:0});
  assert.deepEqual(v.possibleTypes,['phase','restraint']);
 }
});

test('identical normalized IPA symbols are separate pronounced positions, not one fixed mapping',()=>{
 const r=review(['/t͡ʃ/','[t͜ʃ]','/b/']);
 assert.deepEqual(r.sounds.conditional.onsets.map(x=>x.symbol),['tʃ','tʃ']);
 assert.deepEqual(r.sounds.conditional.segments[0].possibleTypes,['generation','mixed']);
 assert.deepEqual(row(r,0).options.map(x=>x.possibleTypes),[['generation','mixed'],['generation','mixed']]);
 const different=review(['/t͡ʃ/','/dʒ/','/b/']);
 assert.deepEqual(different.sounds.conditional.segments[0].possibleTypes,r.sounds.conditional.segments[0].possibleTypes);
});
