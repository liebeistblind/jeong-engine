import test from 'node:test';
import assert from 'node:assert/strict';
import {workedTimingExample} from './worked-calendar-examples.mjs';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';

test('the long solar example accepts only the named fictional input and loads two independently checked observations',()=>{
 const key='timing-conditional-long-solar';
 const example=workedTimingExample('?example='+key+'&birthDate=2027-02-02');
 assert.equal(example.birthDate,'1994-03-18');
 assert.equal(example.birthTime,'');
 assert.equal(example.explicitUnknownTime,true);
 assert.equal(workedTimingExample('?example='+key+'&example='+key),null);
 const {birthDate,birthTime,zone,dayRule,observationDate,observationTime,comparisonDate,comparisonTime}=example;
 const reading=comparePersonalTimingObservations({birthDate,birthTime,zone,dayRule},
  {date:observationDate,time:observationTime,zone},{date:comparisonDate,time:comparisonTime,zone});
 assert.deepEqual(reading.conditionalLongSolarTiming.alternatives.map(row=>row.dayStem),['Gye','Gap']);
 assert.equal(reading.conditionalLongSolarTiming.startUtc,'2025-01-31T16:00:00.000Z');
 assert.equal(reading.conditionalLongSolarTiming.endUtc,'2025-02-18T09:00:00.000Z');
});
