import {test} from 'node:test';
import assert from 'node:assert/strict';
import {civilClockAt,utcOptions} from './index.mjs';
const at=(instant,zone)=>civilClockAt(Date.parse(instant),zone);

test('A projected clock preserves the instant across local dates',()=>{
 assert.deepEqual(at('2024-01-31T15:30:00Z','Asia/Seoul'),
  {date:'2024-02-01',time:'00:30:00',offsetSeconds:32400});
 assert.deepEqual(at('2024-01-31T15:30:00Z','America/New_York'),
  {date:'2024-01-31',time:'10:30:00',offsetSeconds:-18000});
 assert.throws(()=>at('2024-01-31T15:30:00Z','Not/AZone'),/time zone/);
 assert.throws(()=>civilClockAt(NaN),/recorded instant/);
});

test('Equal local clock labels keep their differing offsets and historical seconds',()=>{
 const [first,second]=utcOptions('2024-11-03','01:30','America/New_York');
 assert.deepEqual(civilClockAt(first,'America/New_York'),{date:'2024-11-03',time:'01:30:00',offsetSeconds:-14400});
 assert.deepEqual(civilClockAt(second,'America/New_York'),{date:'2024-11-03',time:'01:30:00',offsetSeconds:-18000});
 assert.deepEqual(at('1901-06-01T06:38:50.200Z','Asia/Kolkata'),{date:'1901-06-01',time:'12:00:00',offsetSeconds:19270});
 assert.deepEqual(at('1901-06-01T06:39:00Z','Asia/Kolkata'),{date:'1901-06-01',time:'12:00:10',offsetSeconds:19270});
});
