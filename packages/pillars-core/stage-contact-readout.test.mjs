import test from 'node:test';import assert from 'node:assert/strict';
import {chart} from './index.mjs';import {prepareStageContactEvidence,readStageContactSummary} from './stage-contact-joint.mjs';import {stageContactReadout} from './stage-contact-readout.mjs';
const grades=['sin-yak','so-yak','so-gang','jung-gang','sin-wang'];
test('canonical stage/contact readout preserves exact evidence and three original-language localizations without trusting copied data',()=>{
 let charts=0,claims=0,localized=0;
 for(const birthDate of ['1994-03-23','1994-03-24','1994-03-18'])for(const birthTime of ['02:10','10:10','18:10']){
  const input={birthDate,birthTime,zone:'Asia/Seoul'},r=chart(input),e=r.natalInteractions.events.find(e=>['stem-combination','stem-clash','six-clash'].includes(e.id));if(!e)continue;
  const parts=e.participants.map(p=>p.position),omit=parts.find(p=>e.id==='six-clash'||p!=='day');if(!omit)continue;
  const physicalContacts=[{rule:e.id,participants:parts,omitted:[omit]}],stageConditions=[{kind:'strength',oneOf:grades},{kind:'stage',position:'month',oneOf:['growth','peak','establishment']}],afterConditions=[{kind:'strength-direction',oneOf:['increase','decrease','unchanged']}];
  const m=prepareStageContactEvidence(input);assert.equal(m.status,'prepared-stage-contact-evidence');const v=m.query({physicalContacts,stageConditions,afterConditions}),s=readStageContactSummary(v);assert.equal(s.status,'checked-stage-contact-summary');charts++;
  const row=v.rows.find(x=>x.contactSource);assert.ok(row);const selection={cell:row.id,state:row.state,stageProfile:row.stageProfile,strengthProfile:row.strengthProfile};
  const texts=[];
  for(const lang of ['en','ko','ja']){
   const data=stageContactReadout(v,{lang,selection});assert.equal(data.status,'checked-stage-contact-readout');assert.equal(data.lang,lang);assert.equal(data.counts.reduce((a,b)=>a+b.count,0),s.cellCount);assert.ok(data.selection.stageProfileLabel&&data.selection.strengthProfileLabel);
   assert.deepEqual(data.selection.values.thermal,[row.contactSource.climate.before.T,row.contactSource.climate.after.T]);assert.deepEqual(data.selection.values.moisture,[row.contactSource.climate.before.M,row.contactSource.climate.after.M]);assert.deepEqual(data.selection.values.strength,[row.contactSource.profile.before.numerator,row.contactSource.profile.after.numerator]);assert.equal(data.selection.evidence.length,stageConditions.length);
   const strings=[data.title,data.basis,data.summary,data.selection.state,data.selection.stageProfileLabel,data.selection.strengthProfileLabel,data.selection.contact.label,data.selection.contact.hypothesis,...data.selection.evidence.flatMap(x=>[x.label,x.value,x.state]),...data.selection.after.flatMap(x=>[x.label,x.value,x.state])].join(' ');
   assert.ok(lang==='en'?!/[\u3040-\u30ff\uac00-\ud7af\u4e00-\u9fff]/.test(strings):lang==='ko'?/[\uac00-\ud7af]/.test(strings)&&!/[a-zA-Z]{3,}/.test(strings):/[\u3040-\u30ff]/.test(strings)&&!/[\uac00-\ud7af]/.test(strings));
   texts.push(data.title);localized++;
   const before=structuredClone(data);v.totals.supported=999;row.contactSource.climate.after.T=999;assert.deepEqual(stageContactReadout(v,{lang,selection}),before);
   assert.equal(stageContactReadout(structuredClone(v),{lang,selection}).status,'withheld');assert.equal(stageContactReadout(v,{lang,selection:{...selection,state:'forged'}}).status,'withheld');
   // Restore caller's mutable view for the next language comparison.
   v.totals.supported=s.totals.supported;row.contactSource.climate.after.T=before.selection.values.thermal[1];
  }
  assert.equal(new Set(texts).size,3);claims++;
 }
 assert.ok(charts>0&&claims>0);assert.equal(localized,3*claims);console.log({charts,claims,localized});
});
