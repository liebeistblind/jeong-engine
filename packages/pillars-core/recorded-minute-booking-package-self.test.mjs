import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRecordedMinuteBookingDirection as prepare} from '@jeong-engine/pillars-core/recorded-minute-booking-direction';
test('public recorded-minute booking API retains exact physical bounds and explicit cross-booking thresholds',()=>{
 const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'},profile='ordered-roots-base';
 const p=prepare(birth,{start:'2000-03-14',end:'2000-03-14',zone:'Asia/Seoul',time:'12:00',windowEnd:'17:00'}),q=[{level:'daeun',slot:'intermediate',axis:'structure'},{level:'ilun',slot:'visible',axis:'structure'}];
 assert.equal(p.status,'prepared-recorded-minute-booking-direction');const r=p.query(0,q,{profile,inspectOffset:30000});assert.deepEqual([r.joint.minLowerMs,r.joint.maxUpperMs,r.hypotheticalWitness.joint.lowerMs],[4669899,11914628,8292324]);assert.equal(r.selectedBirthSecond,null);
 const j=prepare(birth,{start:'2010-03-14',end:'2010-03-15',zone:'Asia/Seoul',time:'00:30',windowEnd:'00:30',endDayOffset:1}).queryAcross([{index:0,conditions:[{level:'daeun',slot:'visible',axis:'thermal'}],minimumMs:1},{index:1,conditions:[{level:'daeun',slot:'intermediate',axis:'moisture'}],minimumMs:1}],{profile});
 assert.deepEqual(j.joint,{supported:0,excluded:60000,unresolved:0});assert.deepEqual(j.individual.map(x=>x.counts.supported),[18176,41824]);
});
