import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeRelationship} from './relationship-analysis.mjs';
import {relationshipReading} from './relationship-reading.mjs';

const a={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const cases=[
 {birthDate:'1994-02-12',birthTime:'10:10',connection:'separate-or-single'},
 {birthDate:'1994-02-21',birthTime:'10:10',connection:'separate-or-single'},
 {birthDate:'1994-05-10',birthTime:'10:10',connection:'same-axis'},
 {birthDate:'1994-04-24',birthTime:'10:10',connection:'same-position-pair'},
 {birthDate:'1994-02-10',birthTime:''},
];
const cue=(e,swap=false)=>e&&{id:e.id,axis:e.axis,
 aPosition:swap?e.bPosition:e.aPosition,bPosition:swap?e.aPosition:e.bPosition,signs:[...e.signs].sort()};

test('Swapping A and B mirrors the relationship examples instead of changing the picked rule',()=>{
 for(const {connection,...b} of cases){
  const pair={...b,zone:'Asia/Seoul'};
  const forward=relationshipReading(analyzeRelationship(a,pair));
  const reverse=relationshipReading(analyzeRelationship(pair,a));
  if(connection)assert.equal(forward.connection,connection);
  assert.equal(forward.connection,reverse.connection);
  assert.equal(forward.scope.withheld,reverse.scope.withheld);
  assert.equal(forward.scope.known,reverse.scope.known);
  for(const lane of ['warmth','adjustment']){
   assert.deepEqual(cue(forward.examples[lane]),cue(reverse.examples[lane],true),pair.birthDate+' '+lane);
  }
 }
});

test('The representative rule change does not alter direction-specific Ten Gods',()=>{
 const b={birthDate:'1994-02-12',birthTime:'10:10',zone:'Asia/Seoul'};
 const forward=analyzeRelationship(a,b),reverse=analyzeRelationship(b,a);
 assert.deepEqual(forward.rolePositions.aFromB,reverse.rolePositions.bFromA);
 assert.deepEqual(forward.rolePositions.bFromA,reverse.rolePositions.aFromB);
 assert.notDeepEqual(forward.rolePositions.aFromB,forward.rolePositions.bFromA);
});
