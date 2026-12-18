import assert from 'node:assert/strict';
import {test} from 'node:test';
import {birthSolarMinuteBoundary,chart} from './index.mjs';

test('Show an Ipchun crossing only within the recorded civil minute, without changing natal pillars',()=>{
 const seoul={birthDate:'2024-02-04',zone:'Asia/Seoul'};
 const original=chart({...seoul,birthTime:'17:26'});
 const boundary=birthSolarMinuteBoundary(original.birthClock);
 assert.deepEqual(boundary,{utc:'2024-02-04T08:26:49.630Z',
  before:{year:'Gye Myo',month:'Eul Chuk'},after:{year:'Gap Jin',month:'Byeong In'}});
 assert.equal(original.pillars.year.pillar,boundary.before.year);
 assert.equal(original.pillars.month.pillar,boundary.before.month);
 for(const birthTime of ['17:25','17:27',''])assert.equal(birthSolarMinuteBoundary(chart({...seoul,birthTime}).birthClock),null);
 assert.deepEqual(birthSolarMinuteBoundary(chart({birthDate:'2024-02-04',birthTime:'03:26',zone:'America/New_York'}).birthClock),boundary);
});
test('A later solar term may change only the month pillar',()=>{
 const main=chart({birthDate:'2024-03-05',birthTime:'11:22',zone:'Asia/Seoul'});
 const edge=birthSolarMinuteBoundary(main.birthClock);
 assert.equal(edge.before.year,edge.after.year);
 assert.notEqual(edge.before.month,edge.after.month);
 assert.equal(edge.utc,'2024-03-05T02:22:28.877Z');
});
