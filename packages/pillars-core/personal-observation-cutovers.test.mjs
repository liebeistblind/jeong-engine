import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';

const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};

test('Annual and monthly switches at one exact instant are grouped but remain independent events',()=>{
 const result=compare(birth,{date:'2024-02-04',time:'17:26'},{date:'2024-02-04',time:'17:28'},{direction:'forward'});
 assert.deepEqual(result.changedHorizons,['seun','wolun']);
 assert.equal(result.cutovers.scope,'endpoint-adjacent-only');
 assert.equal(result.cutovers.groups.length,1);
 const [event]=result.cutovers.groups;
 assert.equal(event.utc,'2024-02-04T08:26:49.630Z');
 assert.deepEqual(event.events.map(x=>x.level),['seun','wolun']);
 for(const item of event.events)assert.deepEqual(item.witnessedBy,['firstNext','secondEntered']);
 assert.equal(result.cutovers.status.ilun.firstNext.status,'outside-interval');
});

test('An interval ending at a boundary includes it, but one starting there does not',()=>{
 const first={date:'2024-07-05',time:'23:59'},at={date:'2024-07-06',time:'00:00'};
 const included=compare(birth,first,at);
 assert.equal(included.cutovers.groups[0].utc,'2024-07-05T15:00:00.000Z');
 assert.equal(included.cutovers.groups[0].events[0].level,'ilun');
 assert.deepEqual(compare(birth,at,{...at,time:'00:01'}).cutovers.groups,[]);
});

test('A skipped local cutover stays withheld rather than inventing a midnight transition',()=>{
 const zone='America/Sao_Paulo';
 const v=compare(birth,{date:'2018-11-03',time:'23:30',zone},{date:'2018-11-04',time:'01:30',zone});
 assert.equal(v.cutovers.status.ilun.firstNext.reason,'clock-gap');
 assert.equal(v.cutovers.status.ilun.secondEntered.reason,'clock-gap');
 assert.equal(v.cutovers.groups.some(row=>row.events.some(event=>event.level==='ilun')),false);
 assert.equal(v.layers.ilun.periodStatus,'changed-signs');
});
