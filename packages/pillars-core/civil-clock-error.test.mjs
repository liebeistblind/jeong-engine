import test from 'node:test';
import assert from 'node:assert/strict';
import {ChartInputError,CivilClockError,compareTimingEndpoints} from './index.mjs';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'America/New_York'};
const opts=(date,time,fold='')=>({date,time,fold});

test('Adjacent daily comparisons identify a skipped time and let the reader correct it',()=>{
 const a=opts('2024-03-09','02:30');
 assert.throws(()=>compareTimingEndpoints(birth,a,opts('2024-03-10','02:30')),
  error=>error instanceof CivilClockError&&error instanceof ChartInputError&&error.code==='clock-gap');
 const result=compareTimingEndpoints(birth,a,opts('2024-03-10','03:30'));
 assert.equal(result.b.utc,'2024-03-10T07:30:00.000Z');
 assert.equal(result.a.utc,'2024-03-09T07:30:00.000Z');
});

test('A repeated time asks which occurrence to use and does not infer one from its neighbor',()=>{
 const a=opts('2024-11-02','01:30');
 assert.throws(()=>compareTimingEndpoints(birth,a,opts('2024-11-03','01:30')),
  error=>error instanceof CivilClockError&&error.code==='clock-ambiguous');
 const first=compareTimingEndpoints(birth,a,opts('2024-11-03','01:30','earlier'));
 const later=compareTimingEndpoints(birth,a,opts('2024-11-03','01:30','later'));
 assert.equal(Date.parse(later.b.utc)-Date.parse(first.b.utc),3600000);
 assert.equal(first.a.utc,later.a.utc);
});
