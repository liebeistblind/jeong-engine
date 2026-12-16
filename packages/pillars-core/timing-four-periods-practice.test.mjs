import test from 'node:test';
import assert from 'node:assert/strict';
import {workedTimingExample} from './worked-calendar-examples.mjs';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';

test('the four-period lesson prefills only a fictional birth and two exact clocks, not a reference decade',()=>{
 const row=workedTimingExample('?example=timing-four-periods&observationTime=23%3A59&order=9');
 const {birthDate,birthTime,zone,dayRule,direction,observationZone}=row;
 const first={date:row.observationDate,time:row.observationTime,zone:observationZone};
 const later={date:row.comparisonDate,time:row.comparisonTime,zone:observationZone};
 assert.equal(first.time,'01:00');
 assert.equal(row.order,undefined);
 assert.equal(row.lesson,'four-periods-together');
 const {jointPersonalPath}=comparePersonalTimingObservations({birthDate,birthTime,zone,dayRule},first,later,{direction});
 assert.equal(jointPersonalPath.spans.length,5);
 assert.equal(jointPersonalPath.spans.at(-1).daeun.order,4);
 assert.equal(workedTimingExample('?example=timing-four-periods&example=timing-personal-decade-path'),null);
});
