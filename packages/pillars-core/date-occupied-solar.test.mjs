import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reviewCandidateDates,compareReviewedDateEvidence} from './date-review.mjs';

const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const build=o=>{const r=reviewCandidateDates(birth,o);return {r,value:compareReviewedDateEvidence(r,o.start,o.end)};};

test('the same spring boundary divides the year and month independently, without multiplying elapsed time',()=>{
 const {r,value}=build({start:'2024-02-03',end:'2024-02-04',time:'17:26',windowEnd:'17:28'});
 const cut=r.rows[1].window.occupiedContext.cutovers;
 assert.equal(cut.length,1);
 const {levels,changesInside}=value.occupiedSolarPeriods;
 assert.deepEqual(changesInside,['seun','wolun']);
 const span=Date.parse(cut[0].utc)-Date.parse(r.rows[1].utc);
 assert.equal(span,49630);
 assert.deepEqual(levels.seun.second.elapsed.byPillar,[{pillar:'Gye Myo',elapsedMs:span},{pillar:'Gap Jin',elapsedMs:120000-span}]);
 assert.deepEqual(levels.wolun.second.elapsed.byPillar,[{pillar:'Eul Chuk',elapsedMs:span},{pillar:'Byeong In',elapsedMs:120000-span}]);
 for(const level of ['seun','wolun'])assert.equal(levels[level].second.elapsed.elapsedMs,120000);
 assert.equal(value.occupiedDays.elapsed.second.byPillar.length,1);
 assert.equal(value.occupiedDays.elapsed.second.elapsedMs,120000);
});

test('a later month boundary does not change the year',()=>{
 const {value}=build({start:'2024-03-04',end:'2024-03-05',time:'00:00',windowEnd:'23:59'});
 const {levels,changesInside}=value.occupiedSolarPeriods;
 assert.deepEqual(changesInside,['wolun']);
 assert.deepEqual(levels.seun.second.elapsed.byPillar,[{pillar:'Gap Jin',elapsedMs:86340000}]);
 assert.deepEqual(levels.wolun.second.elapsed.byPillar.map(x=>x.pillar),['Byeong In','Jeong Myo']);
});

test('an unmodeled year or month is unknown even with a known window duration and Ilun',()=>{
 const {value}=build({start:'1901-02-03',end:'1901-02-04',time:'12:00',windowEnd:'13:00',zone:'UTC'});
 const {levels}=value.occupiedSolarPeriods;
 for(const level of ['seun','wolun']){
  assert.deepEqual(levels[level].first,{status:'outside-supported-range',elapsed:null});
  assert.equal(levels[level].second.elapsed.elapsedMs,3600000);
 }
 assert.equal(value.occupiedDays.elapsed.first.elapsedMs,3600000);
});

test('an unresolved finish does not acquire a solar duration',()=>{
 const {value}=build({start:'2010-11-06',end:'2010-11-07',zone:'America/St_Johns',time:'23:30',windowEnd:'00:00',endDayOffset:1,fold:'earlier',endFold:''});
 for(const level of ['seun','wolun']){
  assert.deepEqual(value.occupiedSolarPeriods.levels[level].first,{status:'clock-unresolved',elapsed:null});
  assert.equal(value.occupiedSolarPeriods.levels[level].second.elapsed.elapsedMs,1800000);
 }
});
test('the unresolved start is identified separately from the finish',()=>{
 const {value}=build({start:'2010-11-06',end:'2010-11-07',zone:'America/St_Johns',time:'23:30',windowEnd:'00:00',endDayOffset:1});
 assert.deepEqual(value.occupiedSolarPeriods.levels.seun.first,{status:'start-clock-unresolved',elapsed:null});
});
