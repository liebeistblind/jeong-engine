import test from 'node:test';
import assert from 'node:assert/strict';
import {workedTimingExample} from './worked-calendar-examples.mjs';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';
test('the named study exercise loads two fixed clocks and an independent reference',()=>{
 const ex=workedTimingExample('?example=timing-personal-decade-path&birthDate=1901-01-01');
 assert.equal(ex.birthDate,'1994-03-09');
 assert.equal(ex.order,9);
 assert.equal(ex.lesson,'between-observed-decades');
 assert.equal(workedTimingExample('?example=timing-personal-decade-path&example=timing-annual-roles'),null);
 const v=comparePersonalTimingObservations(ex,
  {date:ex.observationDate,time:ex.observationTime,zone:ex.observationZone},
  {date:ex.comparisonDate,time:ex.comparisonTime,zone:ex.observationZone},{direction:ex.direction,order:ex.order});
 assert.deepEqual(v.daeunPathBetween.spans.map(r=>r.order),[1,2,3,4]);
});
