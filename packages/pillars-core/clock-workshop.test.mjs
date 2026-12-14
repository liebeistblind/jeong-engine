import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart} from './index.mjs';

test('The clock workshop crosses one solar term under two different civil offsets',()=>{
 for(const [zone,before,after] of [['Asia/Seoul','17:26','17:28'],['Asia/Kathmandu','14:11','14:12']]){
  const at=birthTime=>chart({birthDate:'2024-02-04',birthTime,zone});
  const earlier=at(before),later=at(after);
  assert.deepEqual([earlier.pillars.year.pillar,earlier.pillars.month.pillar],['Gye Myo','Eul Chuk']);
  assert.deepEqual([later.pillars.year.pillar,later.pillars.month.pillar],['Gap Jin','Byeong In']);
  assert.equal(earlier.solarBoundary.nextUtc,later.solarBoundary.previousUtc);
 }
});

test('The Adelaide clock-workshop folds agree on all natal and period pillars but not elapsed time',()=>{
 const opts={birthDate:'2024-04-07',birthTime:'02:30',zone:'Australia/Adelaide',daeunDirection:'forward'};
 const first=chart({...opts,fold:'earlier'}),last=chart({...opts,fold:'later'});
 assert.deepEqual(first.pillars,last.pillars);
 assert.deepEqual(first.daeun.periods.map(p=>p.pillar),last.daeun.periods.map(p=>p.pillar));
 assert.equal(first.daeun.boundary.utc,last.daeun.boundary.utc);
 assert.ok(Math.abs(first.daeun.boundary.distanceDays-last.daeun.boundary.distanceDays-1/24)<1e-10);
 assert.ok(first.daeun.firstAgeYears>last.daeun.firstAgeYears);
});
