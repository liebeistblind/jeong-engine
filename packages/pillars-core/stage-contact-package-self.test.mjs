import assert from 'node:assert/strict';import test from 'node:test';
import {prepareStageContactEvidence,readStageContactClaim,readStageContactSummary} from '@jeong-engine/pillars-core/stage-contact-joint';
import {stageContactReadout} from '@jeong-engine/pillars-core/stage-contact-readout';
import {chart} from '@jeong-engine/pillars-core';
test('stage/contact joined canonical and localized APIs are exposed as isolated package subpaths',()=>{
 const birth={birthDate:'1994-03-23',birthTime:'02:10',zone:'Asia/Seoul'},c=chart(birth);
 const event=c.natalInteractions.events.find(e=>['stem-combination','stem-clash','six-clash'].includes(e.id));assert.ok(event);assert.equal(event.id,'stem-clash');assert.deepEqual(event.participants.map(p=>p.position),['month','hour']);
 const participants=event.participants.map(p=>p.position),omitted=[participants.find(p=>event.id==='six-clash'||p!=='day')];assert.ok(omitted[0]);
 const model=prepareStageContactEvidence(birth);assert.equal(model.status,'prepared-stage-contact-evidence');
 const result=model.query({stageConditions:[{kind:'strength',oneOf:['sin-yak','so-yak','so-gang','jung-gang','sin-wang']}],physicalContacts:[{rule:event.id,participants,omitted}],afterConditions:[{kind:'strength-direction',oneOf:['increase','decrease','unchanged']}]});
 assert.equal(result.status,'compared-stage-contact-evidence');assert.equal(result.cellCount,6);assert.equal(readStageContactSummary(result).cellCount,6);
 const row=result.rows[0],selection={cell:row.id,state:row.state,stageProfile:row.stageProfile,strengthProfile:row.strengthProfile};
 assert.equal(readStageContactClaim(result,selection).status,'checked-stage-contact-claim');assert.equal(stageContactReadout(result,{lang:'ko',selection}).status,'checked-stage-contact-readout');
});
