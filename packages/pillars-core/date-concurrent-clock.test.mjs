import test from 'node:test';
import assert from 'node:assert/strict';
import {dateConcurrentClock,dateElapsedDuration} from './date-concurrent-clock.mjs';

test('Date Selection clocks retain the exact millisecond at Ipchun in all three display languages',()=>{
 const utc='2024-02-04T08:26:49.630Z';
 for(const l of ['en','ko','ja'])assert.match(dateConcurrentClock(utc,'Asia/Seoul',l),/17:26:49\.630/);
 assert.match(dateConcurrentClock(utc,'Asia/Seoul','ko'),/2월\s*4일/);
 assert.match(dateConcurrentClock(utc,'Asia/Seoul','ja'),/2月\s*4日/);
 assert.match(dateConcurrentClock(utc,'America/New_York','en'),/03:26:49\.630/);
 assert.match(dateConcurrentClock(utc,'Asia/Seoul','ko',{includeYear:true}),/2024년.*17:26:49\.630/);
 assert.match(dateConcurrentClock('2024-02-03T15:00:00.000Z','Asia/Seoul','ko'),/00:00:00 GMT\+9$/);
});


test('repeated local hours retain the offset instead of appearing identical',()=>{
 for(const lang of ['en','ko','ja']){
  assert.match(dateConcurrentClock('2024-11-03T05:30:00.000Z','America/New_York',lang),/01:30:00 GMT-4$/);
  assert.match(dateConcurrentClock('2024-11-03T06:30:00.000Z','America/New_York',lang),/01:30:00 GMT-5$/);
 }
});


test('elapsed solar duration keeps millisecond precision and does not label missing time as zero',()=>{
 assert.equal(dateElapsedDuration(49630,'en'),'49.630 sec');
 assert.equal(dateElapsedDuration(70370,'ko'),'1분 10.370초');
 assert.equal(dateElapsedDuration(70370,'ja'),'1分10.370秒');
 assert.equal(dateElapsedDuration(0,'ko'),'0분');
 assert.equal(dateElapsedDuration(null,'ko'),null);
 assert.equal(dateElapsedDuration(-1,'en'),null);
});


test('Elapsed timing comparison can express total localized hours across calendar days',()=>{
 const ms=159060000;
 assert.equal(dateElapsedDuration(ms,'en'),'1 day 20 hr 11 min');
 assert.equal(dateElapsedDuration(ms,'en',{includeDays:false}),'44 hr 11 min');
 assert.equal(dateElapsedDuration(ms,'ko',{includeDays:false}),'44시간 11분');
 assert.equal(dateElapsedDuration(ms,'ja',{includeDays:false}),'44時間11分');
});
