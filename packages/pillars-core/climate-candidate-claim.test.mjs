import assert from 'node:assert/strict';import test from 'node:test';
import {natalClimateVectorPossibilitiesFor} from './index.mjs';
import {candidateVectorClaim,verifyClimateClaim} from './climate-candidate-claim.mjs';
test('actual term-day candidates and equal-distance distinctions prevent cross-candidate assertions',()=>{
 const r=natalClimateVectorPossibilitiesFor({birthDate:'1994-04-05',zone:'Asia/Seoul',dayRule:'late-rat'});
 assert.equal(r.candidates.length,14);assert.equal(r.outcomes.length,8);
 let positive=0,negative=0,equalDistanceContrasts=0;
 for(const a of r.candidates){
  const c=candidateVectorClaim(a);assert.equal(verifyClimateClaim(r.candidates,c),true);positive++;
  for(const b of r.candidates){
   if(a.signature===b.signature)continue;
   const d=candidateVectorClaim(b);
   // The same candidate signature cannot pick an incompatible vector or sign witness.
   if(c.T!==d.T||c.M!==d.M||JSON.stringify(c.evidence)!==JSON.stringify(d.evidence)){
    assert.equal(verifyClimateClaim(r.candidates,{...d,candidate:a.signature}),false);negative++;
    if(c.distance===d.distance&&(c.T!==d.T||c.M!==d.M))equalDistanceContrasts++;
   }
  }
 }
 const a=candidateVectorClaim(r.candidates[0]),b=candidateVectorClaim(r.candidates.find(x=>x.vector.result.T!==a.T||x.vector.result.M!==a.M));
 assert.equal(verifyClimateClaim(r.candidates,{...a,scope:'all',candidates:r.candidates.map(c=>c.signature)}),false);
 assert.equal(verifyClimateClaim(r.candidates,{...a,evidence:b.evidence}),false);
 assert.equal(verifyClimateClaim(r.candidates,{...a,evidence:a.evidence.slice(0,8)}),false);
 assert.equal(verifyClimateClaim([...r.candidates].reverse(),a),true);
 console.log({positive,negative,equalDistanceContrasts});assert.ok(equalDistanceContrasts>0);
});
test('all-distance claim may be true although all-vector claim is false',()=>{
 const r=natalClimateVectorPossibilitiesFor({birthDate:'1994-04-05',zone:'Asia/Seoul',dayRule:'late-rat'});
 const candidates=r.candidates.filter(c=>c.vector.result.distance===5);
 assert.ok(new Set(candidates.map(c=>c.vector.result.T+'/'+c.vector.result.M)).size>1);
 const claims={profile:'jeong-climate-vector-beta@1',scope:'all',candidates:candidates.map(c=>c.signature)};
 assert.equal(verifyClimateClaim(candidates,{...claims,predicate:'distance',distance:5}),true);
 const first=candidateVectorClaim(candidates[0]);assert.equal(verifyClimateClaim(candidates,{...first,...claims}),false);
 assert.equal(verifyClimateClaim(r.candidates,{...claims,predicate:'distance',distance:5}),false);
});
