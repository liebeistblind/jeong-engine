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
