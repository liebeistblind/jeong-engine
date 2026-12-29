import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRecordedMinuteTimingDirection as prepare,readRecordedMinuteTimingDirectionCell as read,compareRecordedMinuteTimingDirectionEndpoints as compare} from '@jeong-engine/pillars-core/recorded-minute-timing-direction';
import {recordedMinuteDaeunObservationDomainFor as domain,timingAt} from '@jeong-engine/pillars-core';
test('public timing direction records one natal minute and separates two exact Daeun states',()=>{
 const b={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'late-rat'},o={date:'2000-03-14',time:'14:41',zone:'Asia/Seoul'},opts={direction:'forward'};
 const q=[{level:'daeun',slot:'intermediate',axis:'thermal'},{level:'seun',slot:'visible',axis:'thermal'}],m=prepare(b,o,opts),r=m.query(q),p=r.coverage.profiles[0],x=r.slices[1];
 assert.deepEqual(p.totals,{supported:29605,excluded:30395,unresolved:0});
 assert.equal(r.slices[0].signature,x.signature);
 assert.equal(r.slices[0].daeun.status,'before-first');assert.equal(x.daeun.pillar,'Mu Jin');
 const w=read(r,{sliceId:x.sliceId,signature:x.signature,profile:p.profile,state:'supported'});assert.equal(w.elapsedMs,29605);assert.equal(w.selectedBirthSecond,null);assert.deepEqual(w.evidence.map(e=>e.stem),['Gye','Gyeong']);
 const d=domain(b,timingAt({...o,dayRule:b.dayRule}).observationUtc,opts);assert.equal(d.rows.length,2);assert.equal(d.rows[1].elapsedMs,29605);
 const r2=prepare(b,{...o,time:'14:43'},opts).query(q),c=compare(r,r2);assert.equal(c.status,'compared-recorded-minute-timing-direction-endpoints');assert.ok(c.profiles.every(x=>Object.values(x.byTransition).reduce((s,n)=>s+n,0)===60000));
});
