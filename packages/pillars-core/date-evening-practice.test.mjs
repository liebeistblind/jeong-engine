import test from 'node:test';
import assert from 'node:assert/strict';
import {workedDateExample as preset} from './worked-calendar-examples.mjs';
test('evening practice reproduces fixed windows without importing dates or a birth clock from the URL',()=>{
 const original=preset('?example=date-selection-evening-possible-day');
 assert.deepEqual(original,{birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat',
  start:'2024-07-08',end:'2024-07-09',time:'22:30',windowEnd:'23:30',lesson:'possible-birth-day-window',explicitUnknownTime:true});
 assert.equal(preset('?example=date-selection-evening-possible-day&birthTime=10:10&time=00:00&windowEnd=22:31'),original);
 assert.equal(preset('?example=date-selection-evening-possible-day&example=date-selection-uncertain-birth-day'),null);
 const noon=preset('?example=date-selection-uncertain-birth-day');
 assert.equal(noon.time,'12:00');
 assert.equal(noon.windowEnd,undefined);
});
