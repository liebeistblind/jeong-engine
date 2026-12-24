import test from 'node:test';
import assert from 'node:assert/strict';
import {koreanLunarErrorText} from './korean-lunar-errors.mjs';
import {koreanLunarToGregorian,gregorianToKoreanLunar,KOREAN_LUNAR_PROFILE,chart} from './index.mjs';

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

// KASI's preliminary 2028 calendar, not the formally promulgated almanac:
// https://astro.kasi.re.kr/kor/life/post/calendarData?search_year=2028
test('all 383 civil date labels of the 2028 Korean lunar year round-trip, including leap month five',()=>{
 const months=[
  [1,false,'2028-01-27',29],[2,false,'2028-02-25',30],[3,false,'2028-03-26',30],
  [4,false,'2028-04-25',29],[5,false,'2028-05-24',30],[5,true,'2028-06-23',29],
  [6,false,'2028-07-22',29],[7,false,'2028-08-20',30],[8,false,'2028-09-19',29],
  [9,false,'2028-10-18',29],[10,false,'2028-11-16',30],[11,false,'2028-12-16',30],[12,false,'2029-01-15',29],
 ];
 let count=0;
 for(const [month,leap,start,days] of months)for(let day=1;day<=days;day++){
  const civil=new Date(Date.parse(start)+(day-1)*86400000).toISOString().slice(0,10);
  const lunar=['2028',String(month).padStart(2,'0'),String(day).padStart(2,'0')].join('-');
  assert.equal(koreanLunarToGregorian(lunar,{leap}).gregorian,civil);
  assert.deepEqual(gregorianToKoreanLunar(civil).lunar,{year:2028,month,day,leap});
  count++;
 }
 assert.equal(count,383);
 assert.throws(()=>koreanLunarToGregorian('2028-05-30',{leap:true}),/does not exist/);
 // Korean Lunar New Year is the 27th, not the 26th (a distinct Day Pillar).
 assert.deepEqual(['2028-01-26','2028-01-27'].map(birthDate=>chart({birthDate,birthTime:'12:00',zone:'Asia/Seoul'}).pillars.day.pillar),['Gyeong Sul','Sin Hae']);
});

// Published 2017 almanac: independently verified month starts and lengths.
 // https://astro.kasi.re.kr/kor/life/post/almanac?search_year=2017
test('the 2017 Korean almanac labels round-trip, including the 30-day second month and leap fifth month',()=>{
 const months=[
  [1,false,'2017-01-28',29],[2,false,'2017-02-26',30],[3,false,'2017-03-28',29],
  [4,false,'2017-04-26',30],[5,false,'2017-05-26',29],[5,true,'2017-06-24',29],
  [6,false,'2017-07-23',30],[7,false,'2017-08-22',29],[8,false,'2017-09-20',30],
  [9,false,'2017-10-20',29],[10,false,'2017-11-18',30],[11,false,'2017-12-18',30],[12,false,'2018-01-17',30],
 ];
 let count=0;
 for(const [month,leap,start,days] of months){
  for(let day=1;day<=days;day++){
   const civil=new Date(Date.parse(start)+(day-1)*86400000).toISOString().slice(0,10);
   const lunar=['2017',String(month).padStart(2,'0'),String(day).padStart(2,'0')].join('-');
   assert.equal(koreanLunarToGregorian(lunar,{leap}).gregorian,civil);
   assert.deepEqual(gregorianToKoreanLunar(civil).lunar,{year:2017,month,day,leap});
   count++;
  }
  if(days===29)assert.throws(()=>koreanLunarToGregorian('2017-'+String(month).padStart(2,'0')+'-30',{leap}),/does not exist/);
 }
 assert.equal(count,384);
 assert.throws(()=>koreanLunarToGregorian('2017-02-01',{leap:true}),/does not exist/);
 const chartAt=birthDate=>chart({birthDate,birthTime:'12:00',zone:'Asia/Seoul',dayRule:'midnight'}).pillars;
 const corrected=chartAt(koreanLunarToGregorian('2017-02-01').gregorian);
 assert.equal(corrected.day.pillar,'Gap Sin');assert.equal(corrected.hour.pillar,'Gyeong O');
 const next=chartAt('2017-02-27');assert.equal(next.day.pillar,'Eul Yu');assert.equal(next.hour.pillar,'Im O');
});

test('a warm yearly date-label index avoids repeated formatter scans and remains bounded',()=>{
 const original=Intl.DateTimeFormat.prototype.formatToParts;
 let calls=0;
 Intl.DateTimeFormat.prototype.formatToParts=function(...args){calls++;return original.apply(this,args);};
 try{
  const one=koreanLunarToGregorian('1980-01-01'),cold=calls;
  assert.ok(cold>=365);
  assert.equal(koreanLunarToGregorian('1980-01-01').gregorian,one.gregorian);
  koreanLunarToGregorian('1980-02-01');
  assert.equal(calls,cold);
  assert.throws(()=>koreanLunarToGregorian('1980-01-01',{leap:true}),/does not exist/);
  assert.equal(calls,cold);
  for(let year=1981;year<=1988;year++)koreanLunarToGregorian(year+'-01-01');
  const before=calls;
  assert.equal(koreanLunarToGregorian('1980-01-01').gregorian,one.gregorian);
  assert.ok(calls-before>=365);
 }finally{Intl.DateTimeFormat.prototype.formatToParts=original;}
});

test('a duplicate runtime date stays ambiguous, and a failed scan cannot cache incomplete data',()=>{
 const original=Intl.DateTimeFormat.prototype.formatToParts;
 try{
  const duplicate=Date.UTC(1989,1,7,12);
  const previous=duplicate-86400000;
  const expected=gregorianToKoreanLunar('1989-02-06').lunar;
  Intl.DateTimeFormat.prototype.formatToParts=function(ms){return original.call(this,ms===duplicate?previous:ms);};
  const iso='1989-'+String(expected.month).padStart(2,'0')+'-'+String(expected.day).padStart(2,'0');
  assert.throws(()=>koreanLunarToGregorian(iso,{leap:expected.leap}),/not uniquely resolved/);
  Intl.DateTimeFormat.prototype.formatToParts=function(ms){
   if(ms===Date.UTC(1991,2,1,12))throw Error('synthetic runtime failure');
   return original.call(this,ms);
  };
  assert.throws(()=>koreanLunarToGregorian('1991-01-01'),/synthetic runtime failure/);
  Intl.DateTimeFormat.prototype.formatToParts=original;
  const fresh=koreanLunarToGregorian('1991-01-01').gregorian;
  assert.deepEqual(gregorianToKoreanLunar(fresh).lunar,{year:1991,month:1,day:1,leap:false});
 }finally{Intl.DateTimeFormat.prototype.formatToParts=original;}
});

test('lunar input errors keep API reasons and provide distinct native warnings without guessing a date',()=>{
 for(const [date,options,code] of [['2017-01-30',{},'lunar-date-not-found'],['2051-01-01',{},'lunar-date-range'],['2017-02',{},'lunar-date-format'],['2017-02-01',{leap:'false'},'lunar-leap-choice']]){
  assert.throws(()=>koreanLunarToGregorian(date,options),error=>{
   assert.equal(error.code,code);return true;
  });
  const warnings=['en','ko','ja'].map(l=>koreanLunarErrorText(code,l));
  assert.equal(new Set(warnings).size,3);assert.ok(warnings.every(Boolean));
 }
 assert.equal(koreanLunarErrorText('unknown'),null);
 assert.equal(koreanLunarErrorText('lunar-date-not-found','ko'),'선택한 음력 월에는 해당 날짜가 없습니다. 생년월일과 윤달 여부를 확인해 주세요.');
 assert.equal(koreanLunarToGregorian('2017-02-30').gregorian,'2017-03-27');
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
