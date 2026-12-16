import test from 'node:test';
import assert from 'node:assert/strict';
import {compareNamingPronunciations} from './naming-review.mjs';
const compare=(...choices)=>compareNamingPronunciations([{kind:'given'}],choices.map(row=>[row]));
test('a single name part retains changed adjacent direction without requiring a family name',()=>{
 const v=compare(['m','n'],['n','m']);
 assert.deepEqual(v.boundaries,[]);
 assert.deepEqual(v.withinParts[0].edges[0],{fromSyllable:0,toSyllable:1,status:'differs',
  stableRelation:null,relations:['reverse-generation','forward-generation'],
  phasePairs:[['Earth','Fire'],['Fire','Earth']],pairStatus:'different-flow'});
});
test('unequal syllable counts are not positionally aligned, and unmapped sound does not act as a difference',()=>{
 assert.deepEqual(compare(['m','n'],['m','n','n']).withinParts,[{part:0,status:'different-syllable-counts',counts:[2,3],edges:[]}]);
 const partial=compare(['m','n'],['m','r']).withinParts[0].edges[0];
 assert.equal(partial.pairStatus,'unresolved');
 assert.deepEqual(partial.phasePairs,[['Earth','Fire'],null]);
 assert.equal(compare(['m','n'],['p','t']).withinParts,undefined);
 assert.equal(compare(['r'],['l']).withinParts,undefined);
});
