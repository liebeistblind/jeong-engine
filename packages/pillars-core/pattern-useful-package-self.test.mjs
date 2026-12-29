import test from 'node:test';import assert from 'node:assert/strict';
import {preparePatternUsefulReasoning as prepare} from '@jeong-engine/pillars-core/pattern-useful-reasoning';
import {prepareUsefulAxisAgreement} from '@jeong-engine/pillars-core/useful-axis-agreement';
import {preparePatternPaths} from '@jeong-engine/pillars-core/natal-pattern-path-evidence';
import {prepareNatalPatternEvidence} from '@jeong-engine/pillars-core/natal-pattern-evidence';
test('public pattern beta APIs retain exact minute charts, distinct physical paths and model withholding',()=>{
 const birth={zone:'Asia/Seoul',dayRule:'midnight',birthDate:'1994-04-05',birthTime:'09:31'},profile='ordered-roots-base',p=prepare(birth);
 assert.equal(p.status,'prepared-pattern-useful-reasoning');assert.deepEqual(p.overview().rows.map(r=>r.intervals[0].elapsedMs),[51806,8194]);
 const a={category:'direct-wealth',kind:'same-phase',visibility:'all',contributor:'source',axes:['thermal','structure']},b={...a,category:'eating-god'};
 const result=p.query({profile,requirements:[a,b]});assert.deepEqual(result.counts,{supported:0,excluded:2,unresolved:0});assert.equal(result.selectedBirthSecond,null);
 assert.equal(prepareUsefulAxisAgreement(birth).query({profile,axes:['thermal','mediation']}).rows.every(r=>r.joint.length===0),true);
 assert.equal(preparePatternPaths(birth).overview().rows.length,2);assert.equal(prepareNatalPatternEvidence(birth).overview().rows.length,2);
});
