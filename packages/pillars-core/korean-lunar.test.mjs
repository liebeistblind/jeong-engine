import test from 'node:test';
import assert from 'node:assert/strict';
import {koreanLunarToGregorian,KOREAN_LUNAR_PROFILE} from './index.mjs';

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
