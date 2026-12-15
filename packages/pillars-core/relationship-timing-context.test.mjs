import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeRelationship,relationshipTimingContext} from './relationship-analysis.mjs';

const birth=birthDate=>({birthDate,birthTime:'10:10',zone:'Asia/Seoul'});
const a=birth('1994-03-09'),b=birth('1994-03-25');
const input={aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination'};
const at=date=>({...input,observation:{date,zone:'Asia/Seoul'}});
const statuses=layer=>[layer.a.status,layer.b.status];

test('A shared date can repeat the exact relationship cue for a different person on a different day',()=>{
 const natal=analyzeRelationship(a,b);
 const july5=relationshipTimingContext(a,b,at('2024-07-05'));
 const july9=relationshipTimingContext(a,b,at('2024-07-09'));
 assert.deepEqual([july5.cue.aSign,july5.cue.bSign],['O','Sul']);
 assert.deepEqual(july5.cue,july9.cue);
 assert.deepEqual(statuses(july5.layers.ilun),['different-rule','same-sign-and-rule']);
 assert.deepEqual(statuses(july9.layers.ilun),['same-sign-and-rule','no-supported-match']);
 assert.deepEqual(july5.layers.seun,july9.layers.seun);
 assert.deepEqual(analyzeRelationship(a,b),natal);
});

test('A repeated rule with a different observed sign stays distinct and follows the person after swapping',()=>{
 const atJuly1=at('2024-07-01');
 const original=relationshipTimingContext(a,b,atJuly1),swapped=relationshipTimingContext(b,a,atJuly1);
 assert.deepEqual(statuses(original.layers.ilun),['same-rule-different-sign','no-supported-match']);
 assert.equal(original.layers.ilun.a.observed,'In');
 assert.notEqual(original.layers.ilun.a.observed,original.cue.bSign);
 for(const level of ['seun','wolun','ilun']){
  assert.deepEqual(original.layers[level].a,swapped.layers[level].b);
  assert.deepEqual(original.layers[level].b,swapped.layers[level].a);
 }
});

test('Missing birth signs and unavailable solar periods never become negative matches',()=>{
 const unresolved=relationshipTimingContext({...a,birthTime:''},b,{...at('2024-07-01'),aPosition:'hour'});
 assert.equal(unresolved.status,'birth-sign-unresolved');
 assert.equal(unresolved.layers,null);
 const missing=relationshipTimingContext(a,b,{...at('2024-07-01'),ruleId:'six-harmony'});
 assert.equal(missing.status,'no-confirmed-cross-cue');
 assert.equal(missing.layers,null);
 const partial=relationshipTimingContext(a,b,at('1901-01-10'));
 for(const level of ['seun','wolun']){
  assert.equal(partial.layers[level].pillar,null);
  assert.deepEqual(statuses(partial.layers[level]),['period-unavailable','period-unavailable']);
 }
 assert.ok(partial.layers.ilun.pillar);
});
