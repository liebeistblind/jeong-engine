import test from 'node:test';import assert from 'node:assert/strict';
import {relationshipStemAllocationFor as runNew} from './relationship-stem-allocation.mjs';
import {natalInteractionRulesFor} from './natal-interactions.mjs';
import {tenGodFor} from './index.mjs';
import {analyzeRelationship} from './relationship-analysis.mjs';
test('unordered structural lookup never substitutes directional Ten Gods or physical A/B identities',()=>{
 const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');let same=0,differentRole=0;
 for(const a of stems)for(const b of stems){assert.deepEqual(natalInteractionRulesFor('stem',a,b),natalInteractionRulesFor('stem',b,a));same++;if(tenGodFor(a,b).id!==tenGodFor(b,a).id)differentRole++;}
 assert.equal(same,100);assert.equal(differentRole,80);
 const a={birthDate:'2024-01-01',birthTime:'10:10',zone:'Asia/Seoul'},b={birthDate:'2024-01-06',birthTime:'10:10',zone:'Asia/Seoul'};
 const AB=runNew(a,b),BA=runNew(b,a),beforeAB=analyzeRelationship(a,b),beforeBA=analyzeRelationship(b,a);
 for(const [x,y,expected,roles] of [[a,b,AB,beforeAB],[b,a,BA,beforeBA],[b,a,BA,beforeBA],[a,b,AB,beforeAB]]){
   assert.deepEqual(runNew(x,y),expected);
   const real=analyzeRelationship(x,y);assert.deepEqual(real.rolePositions,roles.rolePositions);assert.deepEqual(real.pairs,roles.pairs);
 }
 const ids=AB.catalog.joint.map(x=>x.id);for(const id of ['A/day~B/day/Earth','A/day~B/hour/Earth','A/month~B/day/Earth','A/month~B/hour/Earth'])assert.ok(ids.includes(id));
 assert.equal(beforeAB.rolePositions.aFromB.day.role.id,'direct-wealth');assert.equal(beforeAB.rolePositions.bFromA.day.role.id,'direct-officer');
 assert.equal(beforeAB.rolePositions.aFromB.hour.role.id,'direct-wealth');assert.equal(beforeBA.rolePositions.aFromB.day.role.id,'direct-officer');
 console.log(JSON.stringify({rawSymmetry:same,directionalRoleChanges:differentRole,physicalRepeatedStemContacts:4,orderedWarmColdRuns:4,AB:'direct-wealth',BA:'direct-officer'}));
});
