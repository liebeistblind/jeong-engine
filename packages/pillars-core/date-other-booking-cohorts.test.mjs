import test from 'node:test';import assert from 'node:assert/strict';
import {otherRecordedMinuteCohorts as others} from './date-cohort-intervals.mjs';
test('prefix and suffix intersection excludes only the intended booking, including empty domains',()=>{
 assert.deepEqual(others([[{lo:0,hi:3}],[{lo:3,hi:5}],[{lo:0,hi:5}]],5),[[{lo:3,hi:5}],[{lo:0,hi:3}],[]]);
 assert.deepEqual(others([[],[{lo:1,hi:2}]],5),[[{lo:1,hi:2}],[]]);
 const full=[{lo:0,hi:5}];const sets=Array.from({length:14},(_,i)=>i===13?[]:full);assert.deepEqual(others(sets,5),[...Array(13).fill([]),full]);
 for(const invalid of [null,[],[full],Array(15).fill(full),[[{lo:0,hi:6}],full],[[{lo:1,hi:4},{lo:3,hi:5}],full],[[{lo:2,hi:2}],full]])assert.equal(others(invalid,5),null);
});
