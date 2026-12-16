import test from 'node:test';
import assert from 'node:assert/strict';
import {workedTimingExample} from './worked-calendar-examples.mjs';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
test('fixed conditional Ilun lesson preserves both possible Day Stems across two elapsed periods',()=>{
 const v=workedTimingExample('?example=timing-conditional-ilun-spans&birthTime=10:10');
 assert.equal(v.birthTime,'');
 assert.equal(v.explicitUnknownTime,true);
 const zone=v.observationZone;
 const report=compare(v,{date:v.observationDate,time:v.observationTime,zone},{date:v.comparisonDate,time:v.comparisonTime,zone});
 assert.deepEqual(report.ilunBetween.occupied.conditionalRoles.map(row=>row.dayStem),['Gye','Gap']);
 assert.deepEqual(report.ilunBetween.occupied.segments.map(row=>row.elapsedMs),[3600000,3660000]);
});
