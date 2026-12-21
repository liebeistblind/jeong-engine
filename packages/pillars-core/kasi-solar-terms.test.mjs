import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,solarTerms,timingAt} from './index.mjs';
import {gregorianToKoreanLunar} from './korean-lunar.mjs';

// KST minutes for the twelve month-setting terms, not runtime data.
// Korea Astronomy and Space Science Institute, 2024 Astronomical Almanac, p. 8.
// https://www.kasi.re.kr/file/1698036056805_1.pdf#page=8
const reference=[
 ['Minor Cold','01-06T05:49','Chuk'],['Start of Spring','02-04T17:27','In'],
 ['Awakening of Insects','03-05T11:23','Myo'],['Clear and Bright','04-04T16:02','Jin'],
 ['Start of Summer','05-05T09:10','Sa'],['Grain in Ear','06-05T13:10','O'],
 ['Minor Heat','07-06T23:20','Mi'],['Start of Autumn','08-07T09:09','Sin'],
 ['White Dew','09-07T12:11','Yu'],['Cold Dew','10-08T04:00','Sul'],
 ['Start of Winter','11-07T07:20','Hae'],['Major Snow','12-07T00:17','Ja'],
];
const published=local=>Date.parse('2024-'+local+':00+09:00');
function atKstLabel(ms){
 const wall=new Date(ms+9*60*60_000).toISOString();
 return {birthDate:wall.slice(0,10),birthTime:wall.slice(11,16),zone:'Asia/Seoul'};
}
test('All twelve computed 2024 monthly terms are within sixty seconds of the Korean almanac',()=>{
 const terms=solarTerms(2024);
 assert.equal(terms.length,reference.length);
 for(const [i,[name,local]] of reference.entries()){
  const error=terms[i].at-published(local);
  assert.equal(terms[i].name,name);
  assert.ok(Math.abs(error)<60_000,name+' differs by '+(error/1000).toFixed(3)+' seconds');
 }
});
test('Each independently dated term brackets a change in the actual Seoul birth month',()=>{
 for(const [i,[name,local,next]] of reference.entries()){
  const at=published(local);
  const before=chart(atKstLabel(at-60_000));
  const after=chart(atKstLabel(at+60_000));
  assert.equal(before.pillars.month.branch,reference[(i+11)%12][2],name+' before');
  assert.equal(after.pillars.month.branch,next,name+' after');
  if(name==='Start of Spring'){
   assert.equal(before.pillars.year.pillar,'Gye Myo');
   assert.equal(after.pillars.year.pillar,'Gap Jin');
  }else assert.equal(before.pillars.year.pillar,after.pillars.year.pillar,name+' must not start a year');
 }
});

// Minute-precision anchors, not boundaries supplied to the model:
// https://astro.kasi.re.kr/kor/life/post/calendarData?search_year=2026
// https://astro.kasi.re.kr/kor/life/post/calendarData?search_year=2027
// https://aa.usno.navy.mil/api/seasons?year=2026
const winterZone='Asia/Seoul';
const input=(date,time)=>({date,time,zone:winterZone});
const natal=(date,time)=>chart({birthDate:date,birthTime:time,zone:winterZone});
const month=(date,time)=>natal(date,time).pillars.month.pillar;
const model=(date,time)=>timingAt(input(date,time)).wolun;
test('December solstice does not change a Jeong Engine solar month',()=>{
 const a=model('2026-12-22','05:40'),b=model('2026-12-22','06:05');
 assert.deepEqual([month('2026-12-22','05:40'),month('2026-12-22','06:05')],['Gyeong Ja','Gyeong Ja']);
 assert.deepEqual([a.cycleYear,b.cycleYear,a.ordinal,b.ordinal,a.pillar.pillar,b.pillar.pillar],[2026,2026,11,11,'Gyeong Ja','Gyeong Ja']);
});
test('Minor Cold changes the month while the solar year still belongs to 2026',()=>{
 const at=solarTerms(2027)[0];
 assert.equal(at.name,'Minor Cold');assert.equal(at.cycleYear,2026);
 assert.ok(Math.abs(at.at-Date.parse('2027-01-05T23:10:00+09:00'))<60000);
 const a=model('2027-01-05','23:04'),b=model('2027-01-05','23:22');
 assert.deepEqual([month('2027-01-05','23:04'),month('2027-01-05','23:22')],['Gyeong Ja','Sin Chuk']);
 assert.deepEqual([a.cycleYear,b.cycleYear,a.ordinal,b.ordinal,a.pillar.pillar,b.pillar.pillar],[2026,2026,11,12,'Gyeong Ja','Sin Chuk']);
});
test('the civil lunar month changes later without another month pillar change',()=>{
 const before='2027-01-07',after='2027-01-08';
 assert.deepEqual(gregorianToKoreanLunar(after).lunar,{year:2026,month:12,day:1,leap:false});
 assert.deepEqual(gregorianToKoreanLunar(before).lunar,{year:2026,month:11,day:30,leap:false});
 assert.deepEqual([month(before,'12:00'),month(after,'12:00')],['Sin Chuk','Sin Chuk']);
 assert.deepEqual([model(before,'12:00').pillar.pillar,model(after,'12:00').pillar.pillar],['Sin Chuk','Sin Chuk']);
});
