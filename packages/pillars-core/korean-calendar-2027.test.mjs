import assert from 'node:assert/strict';
import {test} from 'node:test';
import {chart,gregorianToKoreanLunar,koreanLunarToGregorian} from './index.mjs';

const zone='Asia/Seoul';
const pillars=(birthDate,birthTime)=>chart({birthDate,birthTime,zone,dayRule:'midnight'});
const solar=({pillars:q})=>[q.year.pillar,q.month.pillar];
const lunar=birthDate=>gregorianToKoreanLunar(birthDate).lunar;

test('The 2027 Seoul Ipchun example changes the solar year and month, not the lunar day',()=>{
 const date='2027-02-04',before=pillars(date,'10:40'),after=pillars(date,'10:52');
 assert.deepEqual(solar(before),['Byeong O','Sin Chuk']);
 assert.deepEqual(solar(after),['Jeong Mi','Im In']);
 assert.equal(before.pillars.day.pillar,'Gap In');
 assert.deepEqual(after.pillars.day,before.pillars.day);
 assert.deepEqual(after.pillars.hour,before.pillars.hour);
 assert.equal(before.solarBoundary.next,'Start of Spring');
 assert.equal(after.solarBoundary.previous,'Start of Spring');
 const at=before.solarBoundary.nextUtc;
 assert.equal(at,after.solarBoundary.previousUtc);
 assert.match(at,/^2027-02-04T01:46:/);
 assert.ok(before.birthClock.utc<at&&at<after.birthClock.utc);
 assert.deepEqual(lunar(date),{year:2026,month:12,day:28,leap:false});
});

test('Korean lunar New Year 2027 rolls over after Ipchun without moving the solar year and month again',()=>{
 const eve='2027-02-06',seollal='2027-02-07';
 const before=pillars(eve,'12:00'),after=pillars(seollal,'12:00');
 assert.deepEqual(lunar(eve),{year:2026,month:12,day:30,leap:false});
 assert.deepEqual(lunar(seollal),{year:2027,month:1,day:1,leap:false});
 assert.equal(koreanLunarToGregorian('2027-01-01',{leap:false}).gregorian,seollal);
 assert.deepEqual(solar(after),['Jeong Mi','Im In']);
 assert.deepEqual(solar(before),solar(after));
 assert.notEqual(before.pillars.day.pillar,after.pillars.day.pillar);
});
