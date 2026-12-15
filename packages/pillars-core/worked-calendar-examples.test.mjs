import assert from 'node:assert/strict';
import {test} from 'node:test';
import {workedCalendarExample} from './worked-calendar-examples.mjs';

test('Only links to a single named calendar lesson can prefill the calculator',()=>{
 assert.deepEqual(workedCalendarExample('?example=2027-before-ipchun&birthDate=1901-01-01'),{calendar:'gregorian',date:'2027-02-04',time:'10:40'});
 assert.deepEqual(workedCalendarExample('?example=2027-after-ipchun'),{calendar:'gregorian',date:'2027-02-04',time:'10:52'});
 assert.deepEqual(workedCalendarExample('?example=2027-seollal'),{calendar:'korean-lunar',date:'2027-01-01',time:'12:00'});
 for(const search of ['', '?example=2099-01-01','?example=constructor','?example=2027-seollal&example=2027-before-ipchun']){
  assert.equal(workedCalendarExample(search),null);
 }
});
