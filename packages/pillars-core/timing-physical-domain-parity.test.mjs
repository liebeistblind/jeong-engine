import test from 'node:test';import assert from 'node:assert/strict';
import {resolveTimingPhysicalDomain,isTimingPhysicalDomain} from './timing-physical-domain.mjs';
import {timingStemAllocationFor,timingStemAllocationFromPhysicalDomain} from './timing-stem-calendar-adapter.mjs';
import {timingHaegongFromPhysicalDomain} from './timing-haegong.mjs';
import {chart,timingAt} from './index.mjs';
const paris=[{birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'},
 {birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul'},
 {birthDate:'1994-04-05',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'},
 {birthDate:'1988-07-01',birthTime:'00:30',zone:'Asia/Seoul'},
 {birthDate:'1988-10-30',birthTime:'',zone:'America/St_Johns'},
 {birthDate:'2018-11-04',birthTime:'',zone:'America/Sao_Paulo'},
 {birthDate:'1994-03-18',birthTime:'09:00',zone:'Asia/Seoul',birthLongitude:134.875},
 {birthDate:'2000-01-01',birthTime:'09:10',zone:'Asia/Tokyo'},
 {birthDate:'1994-03-09',birthTime:'10:10',zone:'Asia/Seoul',daeunSex:'male'}];
const observations=[{date:'2026-12-27',time:'10:00',zone:'Asia/Seoul'},
 {date:'2024-11-03',time:'01:30',zone:'America/New_York',fold:'earlier'},
 {date:'2024-11-03',time:'01:30',zone:'America/New_York',fold:'later'},
 {date:'1970-01-01',time:'',zone:'Asia/Seoul'}];
test('same immutable actual timing physical basis preserves selected reference independence and shared projected results',()=>{
 let checked=0,withheld=0,periods=0;
 for(const birth of paris)for(const obs of observations)for(const direction of ['forward','reverse']){
  const opts={direction,order:1},r=resolveTimingPhysicalDomain(birth,obs,opts),old=timingStemAllocationFor(birth,obs,{direction,order:10});
  if(r.status==='withheld'){assert.equal(old.status,'withheld');assert.equal(old.reason,r.reason);withheld++;continue;}
  checked++;assert.ok(isTimingPhysicalDomain(r));assert.deepEqual(timingStemAllocationFromPhysicalDomain(r),old);
  const h=timingHaegongFromPhysicalDomain(r),observed=Object.fromEntries(Object.entries(r.observed).map(([k,v])=>[k,v.pillar]));
  assert.deepEqual(h.observed,observed);assert.deepEqual(h.unavailable,r.unavailable);assert.deepEqual(h.inactive,r.inactive);
  assert.deepEqual(h.candidates.map(x=>x.signature),old.candidates.map(x=>x.signature));
  assert.deepEqual(old.observed,Object.fromEntries(Object.entries(r.observed).map(([k,v])=>[k,v.stem])));
  const expected=timingAt({...obs,dayRule:chart({...birth,daeunDirection:direction}).dayRule,allowPartialSolarRange:true});
  for(const k of ['seun','wolun','ilun']){assert.equal(r.observed[k]?.pillar,expected[k]?.pillar?.pillar);periods++}
  assert.equal(timingStemAllocationFromPhysicalDomain(structuredClone(r)).status,'withheld');assert.equal(timingHaegongFromPhysicalDomain(structuredClone(r)).status,'withheld');
  assert.throws(()=>{r.charts[0].day.stem='Gap';},TypeError);
 }
 assert.ok(checked&&withheld);console.log({checked,withheld,periods});
});
