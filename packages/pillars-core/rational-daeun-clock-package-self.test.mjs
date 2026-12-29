import test from 'node:test';import assert from 'node:assert/strict';
import {exactDaeunElapsedClock,exactDaeunOrderAt,modeledDaeunCalendarWindow} from '@jeong-engine/pillars-core/daeun-windows';
import {prepareRecordedMinuteDaeunOccupiedDomain,recordedMinuteDaeunObservationDomainFor} from '@jeong-engine/pillars-core';
test('public exact clock subpath and occupied path retain the same rational boundary',()=>{
 const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'},b=763953001006,term=765505911806,edge=953016008629,stamp=x=>new Date(x).toISOString(),opts={direction:'forward'};
 const c=exactDaeunElapsedClock(b,term);assert.equal(c.firstStartMs,edge);assert.equal(exactDaeunOrderAt(c,edge-1),0);assert.equal(exactDaeunOrderAt(c,edge),1);assert.equal(exactDaeunOrderAt({...c},edge),null);
 assert.equal(modeledDaeunCalendarWindow({status:'active',order:1},b,term).startUtc,stamp(edge));
 const d=prepareRecordedMinuteDaeunOccupiedDomain(birth,stamp(edge-2),stamp(edge+2),opts);assert.equal(d.status,'prepared-recorded-minute-daeun-occupied-domain');const p=d.pathAt(1006);
 assert.deepEqual(p.spans.map(s=>[s.status,s.elapsedMs,s.pillar]),[['before-first',2,null],['active',2,'Mu Jin']]);assert.equal(p.selectedBirthSecond,null);assert.equal(p.countsAreProbabilities,false);
 const o=recordedMinuteDaeunObservationDomainFor(birth,stamp(edge),opts);assert.equal(o.rows[1].startUtc,stamp(b));assert.equal(o.rows[1].daeun.status,'active');
});
