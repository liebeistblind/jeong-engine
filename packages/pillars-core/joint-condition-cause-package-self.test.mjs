import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRecordedMinuteRelationshipBranch as prepare} from '@jeong-engine/pillars-core/recorded-minute-relationship-branch';
import {explainRecordedMinuteRelationshipJoint as explain} from '@jeong-engine/pillars-core/joint-condition-cause';
test('Public canonical joint cause preserves separately possible physical witnesses and their conflict',()=>{
 const base={zone:'Asia/Seoul',dayRule:'midnight'},a={...base,birthDate:'1994-03-18',birthTime:'00:10'},b={...base,birthDate:'1994-02-17',birthTime:'16:10'},q=['six-harmony/A-month:Myo/B-year:Sul','six-harmony/A-month:Myo/B-day:Sul'].map(id=>({kind:'exact-witness',id}));
 const r=prepare(a,b).query(q,'cross'),x=explain(r);assert.equal(x.status,'checked-recorded-minute-relationship-joint-cause');assert.equal(x.cause,'no-shared-physical-allocation');assert.equal(x.sharedCandidateWitnesses[0].competingSlots[0].slot,'A-month');assert.equal(x.jointSupportedKeys.length,0);assert.equal(x.temperatureAltered,false);assert.equal(explain(structuredClone(r)).status,'withheld');
});
