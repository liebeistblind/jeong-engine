import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,geollokFor,GEOLLOK_PROFILE} from './index.mjs';
import {dayStemMarkersForChart} from './day-stem-markers.mjs';
import {twelveStageFor,TWELVE_STAGES_PROFILES} from './twelve-stages.mjs';

const expected={Gap:'In',Eul:'Myo',Byeong:'Sa',Jeong:'O',Mu:'Sa',Gi:'O',Gyeong:'Sin',Sin:'Yu',Im:'Hae',Gye:'Ja'};
const ring='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const marker=rows=>rows.find(r=>r.id==='geollok');

test('Geollok checks all 120 comparisons against the fixed day-stem table',()=>{
 for(const [stem,target] of Object.entries(expected)){
  assert.deepEqual(geollokFor(stem),{id:'geollok',profile:GEOLLOK_PROFILE,anchor:{position:'day',stem},branches:[target]});
  for(const branch of ring){
   assert.equal(marker(dayStemMarkersForChart({day:{stem,branch:'Jin'},hour:{branch}})).byPillar.hour.match,branch===target);
  }
 }
});

test('A year match is not a month match; missing hour stays unknown',()=>{
 const result=marker(chart({birthDate:'1998-03-18',birthTime:'',zone:'Asia/Seoul'}).dayStemMarkers);
 assert.deepEqual(result.byPillar.year,{branch:'In',match:true});
 assert.deepEqual(result.byPillar.month,{branch:'Myo',match:false});
 assert.equal(result.byPillar.hour,null);
});

test('Water–Earth Establishment does not govern the Geollok marker',()=>{
 for(const [stem,fire,water] of [['Mu','Sa','Hae'],['Gi','O','Ja']]){
  assert.equal(twelveStageFor(stem,water,TWELVE_STAGES_PROFILES.waterEarth).id,'establishment');
  assert.equal(twelveStageFor(stem,fire,TWELVE_STAGES_PROFILES.fireEarth).id,'establishment');
  const trace=marker(dayStemMarkersForChart({day:{stem,branch:'Jin'},month:{branch:fire},hour:{branch:water}}));
  assert.equal(trace.byPillar.month.match,true);
  assert.equal(trace.byPillar.hour.match,false);
 }
});
