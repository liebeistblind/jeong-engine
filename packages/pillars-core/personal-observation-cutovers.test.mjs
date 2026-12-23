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

test('Both observations identify the actual Ilun change when local midnight was skipped',()=>{
 const zone='America/Sao_Paulo',utc='2018-11-04T03:00:00.000Z';
 const v=compare({...birth,dayRule:'midnight'},{date:'2018-11-03',time:'23:30',zone},{date:'2018-11-04',time:'01:30',zone});
 assert.deepEqual(v.cutovers.status.ilun,{firstNext:{status:'in-interval',utc},secondEntered:{status:'in-interval',utc}});
 const event=v.cutovers.groups.find(row=>row.utc===utc).events.find(row=>row.level==='ilun');
 assert.deepEqual(event.witnessedBy,['firstNext','secondEntered']);
 assert.deepEqual(event.local,{date:'2018-11-04',time:'01:00:00',zone});
 assert.equal(event.clockChange,'ahead');
 assert.equal(v.layers.ilun.periodStatus,'changed-signs');
});

test('Modeled Daeun coverage edges stay separate from changes between two decades',()=>{
 const clock=date=>({date});
 const first=compare(birth,clock('1994-03-19'),clock('2024-01-01'),{direction:'forward'});
 assert.equal(first.cutovers.daeunCoverageEdges.length,1);
 const [started]=first.cutovers.daeunCoverageEdges;
 assert.equal(started.kind,'first-start');
 assert.deepEqual(started.witnessedBy,['first']);
 assert.ok(Date.parse(started.utc)>Date.parse(first.before.utc)&&Date.parse(started.utc)<=Date.parse(first.after.utc));
 const paired=compare(birth,clock('1994-03-19'),clock('2002-01-01'),{direction:'forward'});
 assert.deepEqual(paired.cutovers.daeunCoverageEdges,[{...started,witnessedBy:['first','second']}]);
 assert.ok(!paired.cutovers.groups.some(group=>group.utc===started.utc&&group.events.some(e=>e.level==='daeun')));
 const end=compare(birth,clock('2095-01-01'),clock('2099-12-01'),{direction:'reverse'});
 assert.equal(end.cutovers.daeunCoverageEdges[0].kind,'coverage-end');
 assert.deepEqual(end.cutovers.daeunCoverageEdges[0].witnessedBy,['first','second']);
 const noClock=compare({...birth,birthTime:''},clock('1994-03-19'),clock('2024-01-01'),{direction:'forward'});
 assert.deepEqual(noClock.cutovers.daeunCoverageEdges,[]);
});
