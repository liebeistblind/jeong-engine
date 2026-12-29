import test from 'node:test';import assert from 'node:assert/strict';
import {natalRecordedMinuteDomainFor} from '@jeong-engine/pillars-core';
import {prepareRecordedMinuteStageContactEvidence,readRecordedMinuteStageContactCell,readRecordedMinuteStageContactProfile} from '@jeong-engine/pillars-core/recorded-minute-stage-contact';
test('packaged recorded-minute APIs preserve two real split candidates without guessing a birth second',()=>{
 const birth={birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul'};
 const d=natalRecordedMinuteDomainFor(birth),m=prepareRecordedMinuteStageContactEvidence(birth);assert.equal(d.status,'checked-recorded-minute-domain');assert.equal(m.status,'prepared-recorded-minute-stage-contact');assert.equal(m.candidateCount,2);
 assert.equal(d.selectedBirthSecond,null);assert.equal(typeof readRecordedMinuteStageContactCell,'function');assert.equal(typeof readRecordedMinuteStageContactProfile,'function');
});
