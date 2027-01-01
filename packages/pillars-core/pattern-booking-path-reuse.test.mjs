import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {prepareRecordedMinutePatternBooking as prepare} from './pattern-recorded-minute-booking.mjs';
const data=readFileSync(new URL('../../verification/fixtures/unseen-participant-regression-v1.jsonl',import.meta.url),'utf8').trim().split('\n').map(JSON.parse);
test('Identical complete occupied paths retain the separately inspected first and last birth offsets',()=>{
 const r=data.find(x=>x.driver===null),p=prepare(r.input.birth,r.input.bookingOptions),q=r.request.bookings[0],profile=r.request.profile;
 const a=p.query(q.index,q.conditions,{profile,inspectOffset:0}),b=p.query(q.index,q.conditions,{profile,inspectOffset:59999});
 assert.equal(a.status,'compared-recorded-minute-pattern-booking');assert.equal(b.status,a.status);assert.deepEqual(a.individual,b.individual);assert.deepEqual(a.joint,b.joint);assert.deepEqual(a.bySignature,b.bySignature);
 assert.equal(a.hypotheticalWitness.offsetMs,0);assert.equal(b.hypotheticalWitness.offsetMs,59999);assert.deepEqual(a.hypotheticalWitness.slices,b.hypotheticalWitness.slices);assert.deepEqual(a.hypotheticalWitness.joint,b.hypotheticalWitness.joint);
 const cross=p.queryAcross(r.request.bookings,{profile});assert.equal(cross.joint.supported,60000);assert.deepEqual(cross.conditionCohorts.map(x=>[x.startOffsetMs,x.endOffsetExclusiveMs,x.state]),[[0,60000,'supported']]);
});
test('A changing rational Daeun boundary must not reuse a different birth offset witness',()=>{
 const birth={birthDate:'1991-10-13',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'},options={start:'2000-07-17',end:'2000-07-18',zone:birth.zone,time:'17:30',windowEnd:'19:00'},profile='ordered-roots-base',q={from:'eating-god',to:'direct-wealth',mode:'direct',requireReserve:'any-allocation',externalRoots:false,level:'daeun',slot:'visible',match:'source',relation:'same-phase',axes:['thermal']};
 const p=prepare(birth,options),a=p.query(0,[q],{profile,inspectOffset:0}),b=p.query(0,[q],{profile,inspectOffset:30000}),z=p.query(0,[q],{profile,inspectOffset:59999});
 assert.equal(a.status,'compared-recorded-minute-pattern-booking');assert.equal(b.hypotheticalWitness.joint.lowerMs,2024874);assert.equal(a.hypotheticalWitness.offsetMs,0);assert.equal(z.hypotheticalWitness.offsetMs,59999);
 assert.notDeepEqual(a.hypotheticalWitness.slices,b.hypotheticalWitness.slices);assert.notDeepEqual(b.hypotheticalWitness.slices,z.hypotheticalWitness.slices);assert.deepEqual(a.joint,b.joint);assert.deepEqual(b.joint,z.joint);assert.equal(a.joint.positiveLowerOffsets,46769);
});
