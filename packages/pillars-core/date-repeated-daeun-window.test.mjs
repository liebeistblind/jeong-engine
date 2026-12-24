import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewCandidateDates} from './date-review.mjs';

const birth={birthDate:'1994-03-11',birthTime:'03:20',zone:'Asia/Seoul',daeunDirection:'reverse'};
const request={start:'2025-11-02',end:'2025-11-02',zone:'America/New_York',time:'01:10',windowEnd:'01:40',minimumMinutes:40};
const row=(natal,overrides={})=>reviewCandidateDates(natal,{...request,...overrides}).rows[0];
const path=pair=>pair.conditionalPersonalDaeun;
const spans=p=>p.spans.map(s=>[s.period.order,s.elapsedMs,s.period.pillar?.pillar]);
const keys=p=>[p.start.occurrence??'fixed',p.end.occurrence??'fixed'];
function assertPairAgrees(natal,options,pair){
 const [start,end]=keys(pair);
 if(pair.elapsedMinutes===null){assert.equal('conditionalPersonalDaeun' in pair,false);return;}
 const selected=row(natal,{...options,fold:start==='fixed'?'':start,endFold:end==='fixed'?'':end});
 assert.deepEqual(path(pair),selected.personalDaeunWindow);
 assert.equal(path(pair).elapsedMs,pair.elapsedMinutes*60000);
}
test('equal elapsed repeated bookings can have different actual personal Daeun, without selecting either fold',()=>{
 const r=row(birth);
 assert.equal(r.utc,null);assert.equal(r.reason,'clock-ambiguous');assert.equal(r.status,'unavailable');
 assert.equal('personalDaeunWindow' in r,false);
 const [a,b,c,d]=r.repeatedWindowPairs;
 assert.deepEqual(r.repeatedWindowPairs.map(p=>[...keys(p),p.elapsedMinutes]),[['earlier','earlier',30],['earlier','later',90],['later','earlier',null],['later','later',30]]);
 assert.deepEqual(spans(path(a)),[[3,180817,'Gap Ja'],[4,1619183,'Gye Hae']]);
 assert.deepEqual(spans(path(b)),[[3,180817,'Gap Ja'],[4,5219183,'Gye Hae']]);
 assert.deepEqual(spans(path(d)),[[4,1800000,'Gye Hae']]);
 assert.equal(path(a).boundaries[0].utc,'2025-11-02T05:13:00.817Z');
 assert.equal(path(b).boundaries[0].utc,path(a).boundaries[0].utc);
 assert.equal(path(d).boundaries.length,0);
 assert.equal('conditionalPersonalDaeun' in c,false);
 for(const p of [a,b,d])assert.equal(path(p).minuteSensitivity.occupiedMayDiffer,true);
 for(const p of r.repeatedWindowPairs)assertPairAgrees(birth,{},p);
 assert.equal(a.durationCheck.status,'below-minimum');
 assert.equal(b.durationCheck.status,'meets-minimum');
});
test('only one unresolved endpoint still preserves its actual conditional interval',()=>{
 for(const options of [{fold:'earlier',endFold:''},{fold:'',endFold:'earlier'},{time:'00:50'},{windowEnd:'02:10'}]){
  const r=row(birth,options);
  assert.equal(r.repeatedWindowPairs.length,2);
  for(const p of r.repeatedWindowPairs)assertPairAgrees(birth,options,p);
  assert.equal('personalDaeunWindow' in r,false);
 }
});
test('stable and unconfirmed birth anchors are distinct from a missing direction or impossible clock pair',()=>{
 const stable={...birth,birthTime:'03:00'};
 const first=row(stable);
 for(const p of first.repeatedWindowPairs){
  if(p.elapsedMinutes===null){assert.equal(path(p),undefined);continue;}
  assert.deepEqual(spans(path(p)),[[4,p.elapsedMinutes*60000,'Gye Hae']]);
  assert.equal(path(p).minuteSensitivity,undefined);
  assertPairAgrees(stable,{},p);
 }
 const unknown={...birth,birthTime:''};
 for(const p of row(unknown).repeatedWindowPairs){
  if(p.elapsedMinutes===null){assert.equal(path(p),undefined);continue;}
  assert.equal(path(p).status,'unconfirmed');assert.equal(path(p).activeMs,0);
  assert.equal(path(p).spans[0].period.status,'birth-time-required');
  assert.equal(path(p).spans[0].outlook,undefined);assertPairAgrees(unknown,{},p);
 }
 for(const natal of [{...birth,daeunDirection:''},null]){
  const p=row(natal);
  assert.ok(p.repeatedWindowPairs.every(x=>!('conditionalPersonalDaeun' in x)));
 }
});
