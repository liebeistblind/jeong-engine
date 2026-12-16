import test from 'node:test';
import assert from 'node:assert/strict';
import {workedRelationshipExample} from './worked-calendar-examples.mjs';
import {compareRelationshipTimingObservations} from './relationship-analysis.mjs';
test('the fixed two-chart practice preset produces six confirmed, independently dated decade boundaries',()=>{
 const row=workedRelationshipExample('?example=relationship-decade-sequence&aDate=2000-01-01');
 const obs=row.observation;
 assert.equal(row.aDate,'1994-03-09');
 const input=birthDate=>({birthDate,birthTime:row.time,zone:row.zone,dayRule:row.dayRule});
 const at=date=>({date,zone:row.zone,time:obs.time});
 const r=compareRelationshipTimingObservations(input(row.aDate),input(row.bDate),{...obs.cue,first:at(obs.first),second:at(obs.second),daeunDirections:obs.directions});
 assert.deepEqual(r.daeunBoundaries.events.map(e=>e.changes[0].person),['a','b','a','b','a','b']);
 assert.equal(workedRelationshipExample('?example=relationship-decade-sequence&example=relationship-two-cues'),null);
});
