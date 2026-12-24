import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewNamingParts,namingPhaseRelation,summarizeNamingSequence} from './naming-review.mjs';
const review=onsets=>reviewNamingParts([{kind:'given',onsets}]);
test('two independently possible generation edges cannot both be realized around one affricate',()=>{
 const r=review(['k','tʃ','h']),segment=r.sounds.conditional.segments[0];
 assert.deepEqual(r.sounds.entries.map(x=>x.phase),['Wood',null,'Water']);
 assert.deepEqual(r.sounds.adjacent.map(x=>x.relation),['unresolved','unresolved']);
 const {directionBounds,...broad}=segment;
 assert.deepEqual(broad,{first:0,last:2,edges:2,conditional:[1],possibleTypes:['mixed'],bounds:{
  generation:{min:1,max:1,pairwisePossible:2},restraint:{min:1,max:1,pairwisePossible:2},same:{min:0,max:0,pairwisePossible:0}}});
 assert.deepEqual(review(['h','dʒ','k']).sounds.conditional.segments[0].bounds,segment.bounds);
});
test('unconfirmed sounds split runs and never create edges across the missing occurrence',()=>{
 const r=review(['k','tʃ','h','w','h','dʒ','k']);
 assert.deepEqual(r.sounds.conditional.segments.map(x=>[x.first,x.last,x.conditional]),[[0,2,[1]],[4,6,[5]]]);
 assert.equal('segments' in review(['k','tʃ','w','h']).sounds.conditional,false);
 assert.equal('segments' in review(['tʃ','h']).sounds.conditional,false);
 const across=reviewNamingParts([{kind:'given',onsets:['k','tʃ']},{kind:'family',onsets:['h']}]);
 assert.deepEqual(across.sounds.conditional.segments[0].bounds,r.sounds.conditional.segments[0].bounds);
});
test('bounded joint type and marginal counts equal exhaustive small assignments',()=>{
 const declared=['k','t','b','s','h','tʃ','dʒ'];
 const phases={k:['Wood'],t:['Fire'],b:['Earth'],s:['Metal'],h:['Water'],'tʃ':['Fire','Metal'],'dʒ':['Fire','Metal']};
 function assignments(list){return list.reduce((s,x)=>s.flatMap(row=>phases[x].map(p=>[...row,p])),[[]]);}
 for(const a of declared)for(const b of declared)for(const c of declared)for(const d of declared){
  const input=[a,b,c,d];if(!input.some(x=>phases[x].length>1))continue;
  const actual=review(input).sounds.conditional.segments[0];
  const edges=assignments(input).map(row=>row.slice(1).map((p,i)=>namingPhaseRelation(row[i],p)));
  const all=edges.map(summarizeNamingSequence);
  assert.deepEqual(actual.possibleTypes,[...new Set(all.map(x=>x.type))].sort());
  for(const family of ['generation','restraint','same']){
   const counts=all.map(x=>x.counts[family]);
   assert.equal(actual.bounds[family].min,Math.min(...counts));
   assert.equal(actual.bounds[family].max,Math.max(...counts));
   assert.ok(actual.bounds[family].max<=actual.bounds[family].pairwisePossible);
  }
  for(const key of ['forward-generation','reverse-generation','forward-restraint','reverse-restraint']){
   const counts=edges.map(row=>row.filter(x=>x===key).length);
   assert.equal(actual.directionBounds[key].min,Math.min(...counts));
   assert.equal(actual.directionBounds[key].max,Math.max(...counts));
   assert.ok(actual.directionBounds[key].max<=actual.directionBounds[key].pairwisePossible);
  }
 }
});
test('maximum supported syllable count remains tractable without enumerating assignments',()=>{
 const parts=Array.from({length:12},()=>({kind:'additional',onsets:Array(12).fill('tʃ')}));
 const r=reviewNamingParts(parts),segment=r.sounds.conditional.segments[0];
 assert.equal(segment.edges,143);assert.equal(segment.conditional.length,144);
 assert.deepEqual(segment.possibleTypes,['phase','restraint']);
 assert.deepEqual(segment.bounds,{generation:{min:0,max:0,pairwisePossible:0},restraint:{min:0,max:143,pairwisePossible:143},same:{min:0,max:143,pairwisePossible:143}});
});


test('Ben Charles Bell can generate on both links but never both in the declared order; Hill can',()=>{
 const named=last=>reviewNamingParts([{kind:'given',label:'Ben',onsets:['b']},{kind:'additional',label:'Charles',onsets:['t͡ʃ']},{kind:'family',label:last==='b'?'Bell':last==='h'?'Hill':'Unknown',onsets:[last]}]);
 const bell=named('b').sounds.conditional.segments[0],hill=named('h').sounds.conditional.segments[0];
 assert.deepEqual(bell.possibleTypes,['generation']);
 assert.deepEqual(bell.bounds.generation,{min:2,max:2,pairwisePossible:2});
 assert.deepEqual(bell.directionBounds['forward-generation'],{min:1,max:1,pairwisePossible:2});
 assert.deepEqual(bell.directionBounds['reverse-generation'],{min:1,max:1,pairwisePossible:2});
 assert.deepEqual(hill.possibleTypes,['generation','mixed']);
 assert.deepEqual(hill.bounds.generation,{min:1,max:2,pairwisePossible:2});
 assert.deepEqual(hill.directionBounds['forward-generation'],{min:0,max:2,pairwisePossible:2});
 const unresolved=named(null).sounds.conditional;
 assert.equal('segments' in unresolved,false);
 assert.equal(unresolved.pairs[1].status,'unconfirmed-neighbor');
 assert.ok(unresolved.pairs[0].assignments.length);
});
