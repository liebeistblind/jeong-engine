import test from 'node:test';import assert from 'node:assert/strict';
import {projectMediationReasoningBundle as project,readMediationReasoningClaim as read} from './mediation-reasoning-bundle.mjs';
const birth={birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'},counterpart={...birth,birthDate:'1998-03-18'},parts=[{kind:'given',label:'Synthetic sound',onsets:['tʃ'],meaning:{label:'Synthetic meaning',phase:'Water'}}],observation={date:'2025-07-06',time:'12:00',zone:'Asia/Seoul'},q={from:'Wood',to:'Earth',axis:'moisture',natalScope:'all',distinctNatalPillars:true},timingConditions=[{...q,level:'ilun',slot:'visible'}],namingConditions=[{...q,from:'Metal',to:'Wood',axis:'thermal',channel:'meaning',occurrence:0}],relationshipConditions=[{...q,recipient:'A',position:'year',slot:'intermediate'}],shared={birth,counterpart,parts,namingConditions,relationshipConditions};
test('indexed trusted canonical claims preserve witness order and reject foreign or repeated witnesses',()=>{
 const a=project({mode:'point',...shared,observation,timingOptions:{direction:'forward'},timingConditions}),b=project({mode:'booking',...shared,bookingOptions:{start:'2025-07-06',end:'2025-07-06',zone:'Asia/Seoul',time:'10:00',windowEnd:'14:00',minimumMinutes:10},bookingConditions:timingConditions});
 let exact=0,rejected=0;for(const model of [a,b]){assert.equal(model.status,'checked-mediation-reasoning-bundle');const p=model.projection;
  for(const [i,c] of p.cells.entries()){
   const claim=model.mode==='point'?{kind:'joint',cell:c.id,state:c.status,witnessIds:c.witnessIds,pairIds:[]}:{kind:'duration',cell:c.id,clock:p.selectedClock.id,durations:c.joint,witnessIds:c.witnessIds,pairIds:[]},request={mode:model.mode,claim};
   const original=read(model,request);assert.equal(original.status,'checked-canonical-mediation-reasoning-claim');assert.deepEqual(original.claim.witnesses,p.witnesses.filter(w=>c.witnessIds.includes(w.id)));
   const reverse={...claim,witnessIds:[...claim.witnessIds].reverse()};assert.deepEqual(read(model,{mode:model.mode,claim:reverse}),original);exact++;
   const duplicate={...claim,witnessIds:claim.witnessIds.map(()=>claim.witnessIds[0])};assert.equal(read(model,{mode:model.mode,claim:duplicate}).status,'rejected');rejected++;
   const foreign={...claim,witnessIds:p.cells[(i+1)%p.cells.length].witnessIds};assert.equal(read(model,{mode:model.mode,claim:foreign}).status,'rejected');rejected++;
  }
  const c=p.cells[0];const request={mode:model.mode,claim:model.mode==='point'?{kind:'joint',cell:c.id,state:c.status,witnessIds:[...c.witnessIds],pairIds:[]}:{kind:'duration',cell:c.id,clock:p.selectedClock.id,durations:{...c.joint},witnessIds:[...c.witnessIds],pairIds:[]}};const original=read(model,request);p.witnesses[0].source=null;c.witnessIds=[];assert.deepEqual(read(model,request),original);assert.equal(read(structuredClone(model),request).status,'rejected');rejected++;
 }
 assert.ok(exact>100&&rejected>200);console.log({exact,rejected});
});
