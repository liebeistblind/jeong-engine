import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,geumyeoFor,GEUMYEO_PROFILE} from './index.mjs';
import {dayStemMarkersForChart} from './day-stem-markers.mjs';

const ring='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const expected={Gap:'Jin',Eul:'Sa',Byeong:'Mi',Jeong:'Sin',Mu:'Mi',Gi:'Sin',Gyeong:'Sul',Sin:'Hae',Im:'Chuk',Gye:'In'};
const marker=rows=>rows.find(r=>r.id==='geumyeo');

test('Geumyeo matches the Korean table for all 120 comparisons',()=>{
 for(const [stem,branch] of Object.entries(expected)){
  assert.deepEqual(geumyeoFor(stem),{id:'geumyeo',profile:GEUMYEO_PROFILE,anchor:{position:'day',stem},branches:[branch]});
  for(const candidate of ring){
   const row=marker(dayStemMarkersForChart({day:{stem,branch:'Jin'},hour:{branch:candidate}}));
   assert.equal(row.byPillar.hour.match,candidate===branch,stem+' '+candidate);
  }
 }
});

test('Geumyeo keeps a positive, a negative, an unknown hour and wraparound distinct',()=>{
 const input={birthDate:'1998-03-18',birthTime:'08:10',zone:'Asia/Seoul'};
 const at=x=>marker(chart(x).dayStemMarkers);
 assert.deepEqual(at(input).byPillar.hour,{branch:'Jin',match:true});
 assert.deepEqual(at({...input,birthTime:'10:10'}).byPillar.hour,{branch:'Sa',match:false});
 assert.equal(at({...input,birthTime:''}).byPillar.hour,null);
 const wrap=at({...input,birthDate:'1998-03-26',birthTime:'02:10'});
 assert.equal(wrap.anchor.stem,'Im');
 assert.deepEqual(wrap.byPillar.hour,{branch:'Chuk',match:true});
});
