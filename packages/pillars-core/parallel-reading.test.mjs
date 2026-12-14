import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,timingAt} from './index.mjs';

test('The worked observation keeps repeated evidence and separate signs in their original layers',()=>{
 const zone='Asia/Seoul', date='2024-04-14', time='12:00';
 const focus=timingAt({date,time,zone});
 assert.equal(focus.wolun.ordinal,3);
 const result=chart({birthDate:'1994-03-18',birthTime:'10:10',zone,daeunDirection:'forward',
  seunYear:focus.seun.year,wolunYear:focus.wolun.cycleYear,wolunOrdinal:focus.wolun.ordinal,
  ilunDate:date,ilunTime:time});
 const third=result.daeun.periods[2], annual=result.seun, monthly=result.wolun, daily=result.ilun;
 assert.deepEqual([third,annual,monthly,daily].map(x=>x.pillar.pillar),['Gyeong O','Gap Jin','Mu Jin','Mu Sin']);
 const rows=(layer,position)=>layer.byPillar[position].relations;
 assert.deepEqual(rows(third,'year').map(x=>[x.id,x.kind]),[['stem-clash','stem'],['half-combination','branch']]);
 assert.deepEqual(rows(annual,'year').map(x=>[x.id,x.natalSign,x.annualSign]),[['six-clash','Sul','Jin']]);
 assert.deepEqual(rows(monthly,'year').map(x=>[x.id,x.natalSign,x.periodSign]),[['six-clash','Sul','Jin']]);
 assert.deepEqual(rows(daily,'year'),[]);
 assert.deepEqual(rows(daily,'hour').map(x=>x.id),['six-harmony','six-break','punishment-pair']);
 assert.equal(result.pillars.year.branch,'Sul');
});
