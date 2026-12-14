import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,solarTerms} from './index.mjs';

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
