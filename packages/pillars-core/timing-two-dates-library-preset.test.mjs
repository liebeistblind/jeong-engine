import test from 'node:test';
import assert from 'node:assert/strict';
import {workedTimingExample as load} from './worked-calendar-examples.mjs';

test('two-date life question preset accepts only an allowlisted fictional chart',()=>{
 const key='timing-question-two-dates';
 const fixture=load('?example='+key+'&birthDate=2024-01-05&comparisonDate=2024-01-07');
 assert.deepEqual(fixture,{birthDate:'1994-03-09',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',direction:'reverse',
  observationDate:'2025-04-03',observationTime:'12:00',observationZone:'Asia/Seoul',
  comparisonDate:'2025-04-05',comparisonTime:'12:00',lesson:'questions-and-evidence'});
 assert.equal(load('?example='+key+'&example=timing-four-periods'),null);
 const other=load('?example=timing-four-periods');
 assert.deepEqual([other.observationDate,other.observationTime,other.comparisonDate,other.comparisonTime],['2025-04-04','01:00','2025-04-06','18:00']);
});
