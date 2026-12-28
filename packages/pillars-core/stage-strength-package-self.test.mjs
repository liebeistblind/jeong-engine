import test from 'node:test';import assert from 'node:assert/strict';
import * as p from '@jeong-engine/pillars-core/stage-strength-joint';
test('stage and structural strength canonical claims are exposed as an isolated package API',()=>{
 assert.equal(typeof p.prepareStageStrengthEvidence,'function');assert.equal(typeof p.readStageStrengthClaim,'function');
 const m=p.prepareStageStrengthEvidence({birthDate:'1994-03-23',birthTime:'10:10',zone:'Asia/Seoul'});
 assert.equal(m.status,'prepared-stage-strength-evidence');assert.equal(m.cellCount,6);
 const v=m.query([{kind:'stage',position:'year',oneOf:['growth','peak']}]);
 assert.equal(v.cellCount,6);const row=v.rows[0];const proof=p.readStageStrengthClaim(v,{cell:row.id,state:row.state,stageProfile:row.stageProfile,strengthProfile:row.strengthProfile});
 assert.equal(proof.status,'checked-canonical-stage-strength-claim');assert.equal(proof.stageContributesToStrengthNumerator,false);assert.equal(proof.seasonContributesToStrengthNumerator,false);
});
