import test from 'node:test';import assert from 'node:assert/strict';
import {prepareCanonicalPatternBooking as prepare,readCanonicalPatternBookingWitness as read,readCanonicalPatternBookingCohort as cohort} from './pattern-booking-canonical.mjs';
const b={birthDate:'1991-10-13',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'},profile='ordered-roots-base',q={from:'eating-god',to:'direct-wealth',mode:'direct',requireReserve:'any-allocation',externalRoots:false,level:'daeun',slot:'visible',match:'source',relation:'same-phase',axes:['thermal']};
const opts={start:'2000-07-17',end:'2000-07-18',zone:'Asia/Seoul',time:'17:30',windowEnd:'19:00'};
test('exact booking witness is canonical, physical interval is not replaced by presentation edits',()=>{
 const p=prepare(b,opts),r=p.query(0,[q],{profile,inspectOffset:30000}),w=r.hypotheticalWitness,request={offsetMs:30000,signature:w.signature,alternative:null},x=read(r,request);assert.equal(x.status,'checked-canonical-pattern-booking-witness');assert.equal(x.witness.joint.lowerMs,2024874);
 r.hypotheticalWitness.slices[1].parts[0].incoming.stem='forged';r.hypotheticalWitness.joint.lowerMs=0;assert.deepEqual(read(r,request),x);
 assert.equal(read(structuredClone(r),request).status,'withheld');assert.equal(read(r,{...request,offsetMs:30001}).status,'withheld');assert.equal(read(r,{...request,alternative:'earlier-fixed'}).status,'withheld');
 assert.equal(read(p.query(0,[q],{profile}),request).status,'withheld');
 for(const invalid of [[q,,],[,q],new Array(1),[q,undefined],[q,null]]){
  assert.equal(p.query(0,invalid,{profile}).status,'withheld');
  assert.equal(p.queryAcross([{index:0,conditions:invalid,minimumMs:1},{index:1,conditions:[q],minimumMs:1}],{profile}).status,'withheld');
 }
});
test('canonical repeated-clock alternative and cross-booking cohorts retain their exact scope',()=>{
 const p=prepare(b,opts),x=p.queryAcross([0,1].map(index=>({index,conditions:[q],minimumMs:45*60000})),{profile}),c=x.cohorts[1],request={signature:c.signature,startOffsetMs:c.startOffsetMs,endOffsetExclusiveMs:c.endOffsetExclusiveMs,state:c.state},w=cohort(x,request);assert.equal(w.status,'checked-canonical-pattern-booking-cohort');assert.equal(w.joint.supported,24408);assert.equal(w.cohort.startOffsetMs,35592);x.cohorts[1].state='forged';assert.deepEqual(cohort(x,request),w);assert.equal(cohort(structuredClone(x),request).status,'withheld');
 const m=prepare(b,{start:'2010-11-07',end:'2010-11-07',zone:'America/St_Johns',time:'00:00',windowEnd:'00:05'}),r=m.query(0,[q],{profile,inspectOffset:30000});assert.equal(r.status,'conditional-clocks');const a=r.alternatives.find(y=>y.id==='earlier-fixed');assert.equal(a.status,'calendar-checked');const req={offsetMs:30000,signature:a.window.hypotheticalWitness.signature,alternative:a.id};const z=read(r,req);assert.equal(z.status,'checked-canonical-pattern-booking-witness');assert.equal(z.elapsedMs,3900000);assert.equal(read(r,{...req,alternative:null}).status,'withheld');assert.equal(read(r,{...req,alternative:'fake'}).status,'withheld');
});
