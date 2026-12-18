import assert from 'node:assert/strict';
import test from 'node:test';
import {chart} from './index.mjs';
import {effectiveBirthLongitude as longitude} from './korean-manse-reference.mjs';
const seoul='Asia/Seoul';
test('the Korean Manse birth reference is explicit and does not override custom or foreign coordinates',()=>{
 assert.equal(longitude(seoul,'',false),'');
 assert.equal(longitude(seoul,'',true),'127.5');
 assert.equal(longitude(seoul,'126.98',true),'126.98');
 assert.equal(longitude('America/New_York','',true),'');
 assert.equal(longitude('America/New_York','-74',true),'-74');
});
test('the same Korean reference uses the recorded clock offset of each date instead of a fixed shift',()=>{
 for(const [birthDate,offset,shift] of [
  ['1958-01-15',30600,0],['1988-07-01',36000,-5400],['1994-03-18',32400,-1800]
 ]){
  const source={birthDate,birthTime:'12:00',zone:seoul};
  const standard=chart(source).birthClock;
  const chosen=chart({...source,birthLongitude:longitude(seoul,'',true)}).birthClock;
  assert.equal(chosen.utc,standard.utc,birthDate);
  assert.equal(chosen.utcOffsetSeconds,offset,birthDate);
  assert.equal(chosen.longitudeCorrectionSeconds,shift,birthDate);
 }
 const missing=chart({birthDate:'1994-03-18',birthTime:'',zone:seoul,birthLongitude:'127.5'}).birthClock;
 assert.equal(missing.pillarReferenceTime,null);
 assert.equal(missing.longitudeCorrectionSeconds,null);
});

test('Korean Manse can move the Day and Hour without moving the birth instant or solar month',()=>{
 const input={birthDate:'1994-03-18',birthTime:'23:15',zone:seoul,dayRule:'late-rat'};
 const civil=chart(input),common=chart({...input,birthLongitude:longitude(seoul,'',true)});
 assert.equal(common.birthClock.utc,civil.birthClock.utc);
 assert.deepEqual([common.pillars.year,common.pillars.month],[civil.pillars.year,civil.pillars.month]);
 assert.deepEqual([civil.pillars.day.pillar,civil.pillars.hour.pillar],['Gap Jin','Gap Ja']);
 assert.deepEqual([common.pillars.day.pillar,common.pillars.hour.pillar],['Gye Myo','Gye Hae']);
 const justBefore=chart({...input,birthTime:'23:29',birthLongitude:'127.5'});
 const threshold=chart({...input,birthTime:'23:30',birthLongitude:'127.5'});
 assert.equal(justBefore.birthClock.pillarReferenceTime,'1994-03-18T22:59:00');
 assert.equal(threshold.birthClock.pillarReferenceTime,'1994-03-18T23:00:00');
 assert.equal(threshold.pillars.day.pillar,'Gap Jin');
});
test('Korean Manse does not bypass a skipped or repeated recorded time',()=>{
 const input={zone:seoul,birthLongitude:longitude(seoul,'',true),dayRule:'late-rat'};
 assert.throws(()=>chart({...input,birthDate:'1988-05-08',birthTime:'02:30'}),/did not occur/);
 const repeat={...input,birthDate:'1988-10-09',birthTime:'02:00'};
 assert.throws(()=>chart(repeat),/occurred twice/);
 const a=chart({...repeat,fold:'earlier'}),b=chart({...repeat,fold:'later'});
 assert.deepEqual([a.birthClock.pillarReferenceTime,b.birthClock.pillarReferenceTime],['1988-10-09T00:30:00','1988-10-09T01:30:00']);
 assert.deepEqual([a.pillars.hour.pillar,b.pillars.hour.pillar],['Gyeong Ja','Sin Chuk']);
});
