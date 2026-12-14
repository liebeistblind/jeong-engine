import test from 'node:test';
import assert from 'node:assert/strict';
import {koreanLunarToGregorian,gregorianToKoreanLunar,KOREAN_LUNAR_PROFILE} from './index.mjs';

test('Korean lunar conversion distinguishes a regular month from the leap month',()=>{
 const regular=koreanLunarToGregorian('2020-04-01');
 const leap=koreanLunarToGregorian('2020-04-01',{leap:true});
 assert.equal(regular.gregorian,'2020-04-23');
 assert.deepEqual(leap,{profile:KOREAN_LUNAR_PROFILE,lunar:{year:2020,month:4,day:1,leap:true},gregorian:'2020-05-23'});
 assert.equal(koreanLunarToGregorian('2023-02-01',{leap:true}).gregorian,'2023-03-22');
});

test('The Korean calendar preserves the 1966 new year and does not use the selected birth zone',()=>{
 assert.equal(koreanLunarToGregorian('1966-01-01').gregorian,'1966-01-22');
 assert.equal(koreanLunarToGregorian('2027-01-01').gregorian,'2027-02-07');
 assert.equal(koreanLunarToGregorian('2024-01-01').gregorian,'2024-02-10');
});

test('Invalid lunar dates and false leap months are rejected instead of shifting',()=>{
 assert.throws(()=>koreanLunarToGregorian('2020-04-30',{leap:true}),/does not exist/);
 assert.throws(()=>koreanLunarToGregorian('2024-01-01',{leap:true}),/does not exist/);
 assert.throws(()=>koreanLunarToGregorian('2020-04-01',{leap:'false'}),/Choose a regular or leap/);
 assert.throws(()=>koreanLunarToGregorian('2020-13-01'),/months/);
 assert.throws(()=>koreanLunarToGregorian('1899-01-01'),/1901/);
});

test('Gregorian labels return both lunar year and regular/leap month explicitly',()=>{
 const samples=[
  ['2020-04-23','2020-04-01',false],['2020-05-23','2020-04-01',true],
  ['2023-03-22','2023-02-01',true],['2024-02-09','2023-12-30',false],
  ['2024-02-10','2024-01-01',false],
 ];
 for(const [civil,expected,leap] of samples){
  const result=gregorianToKoreanLunar(civil);
  assert.deepEqual(result,{profile:KOREAN_LUNAR_PROFILE,gregorian:civil,
   lunar:{year:Number(expected.slice(0,4)),month:Number(expected.slice(5,7)),day:Number(expected.slice(8)),leap},status:'converted'});
  assert.equal(koreanLunarToGregorian(expected,{leap}).gregorian,civil);
 }
});

test('Missing Korean lunar coverage is not a bad birth date, and rollover is never silent',()=>{
 for(const gregorian of ['1901-01-01','2099-12-31']){
  assert.deepEqual(gregorianToKoreanLunar(gregorian),
   {profile:KOREAN_LUNAR_PROFILE,gregorian,lunar:null,status:'outside-lunar-range'});
 }
 assert.throws(()=>gregorianToKoreanLunar('2023-02-29'),/valid Gregorian/);
 assert.throws(()=>gregorianToKoreanLunar('2024-02-30'),/valid Gregorian/);
 assert.throws(()=>gregorianToKoreanLunar('2024-2-9'),/YYYY-MM-DD/);
});
