import assert from 'node:assert/strict';
import {maximumNamingOccurrenceMatch} from '../packages/pillars-core/naming-distinct-occurrences.mjs';
// Brute-force injective assignments on five phases. Separate from the
// production augmenting-path graph; enumerate unmatched and used positions.
function oracle(needs,options,i=0,used=0){
 if(i===needs.length)return 0;
 let best=oracle(needs,options,i+1,used);
 for(let j=0;j<options.length;j++)if(!(used&(1<<j))&&(options[j]&needs[i]))best=Math.max(best,1+oracle(needs,options,i+1,used|(1<<j)));
 return best;
}
let seed=6382026;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>8)%n;}
let count=0,checks=0;const outcomes={complete:0,incomplete:0};
for(let i=0;i<4500;i++){
 const needs=Array.from({length:1+rand(7)},()=>1<<rand(5)),options=Array.from({length:rand(8)},()=>rand(32));
 const known=options.map(x=>x===31?0:x),upper=options.map((x,j)=>x===31?31:known[j]);
 for(const o of [known,upper]){
  const expected=oracle(needs,o),result=maximumNamingOccurrenceMatch(needs,o);
  assert.equal(result.matched,expected);assert.equal(result.pairs.length,expected);
  assert.equal(new Set(result.pairs.map(x=>x.occurrence)).size,expected);assert.equal(new Set(result.pairs.map(x=>x.witness)).size,expected);
  for(const p of result.pairs)assert.ok(o[p.occurrence]&needs[p.witness]);checks++;
 }
 assert.ok(maximumNamingOccurrenceMatch(needs,known).matched<=maximumNamingOccurrenceMatch(needs,upper).matched);
 outcomes[maximumNamingOccurrenceMatch(needs,known).matched===needs.length?'complete':'incomplete']++;count++;
}
console.log(JSON.stringify({domains:count,independentMatchingChecks:checks,monotonicUpperChecks:count,outcomes}));
