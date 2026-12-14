import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,yanginFor,YANGIN_PROFILE,YIN_CAPPING_PROFILE} from './index.mjs';
import {dayStemMarkersForChart} from './day-stem-markers.mjs';
const expected={Gap:'Myo',Eul:'Jin',Byeong:'O',Jeong:'Mi',Mu:'O',Gi:'Mi',Gyeong:'Yu',Sin:'Sul',Im:'Ja',Gye:'Chuk'};
const yang=new Set(['Gap','Byeong','Mu','Gyeong','Im']);
const ring='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');

test('Yangin and the Yin comparison are checked against all 120 documented pairs',()=>{
 for(const [stem,target] of Object.entries(expected)){
  const isYang=yang.has(stem);
  assert.equal(yanginFor(stem).profile,isYang?YANGIN_PROFILE:YIN_CAPPING_PROFILE);
  assert.equal(yanginFor(stem).scope,isYang?'yang-marker':'yin-comparison');
  for(const branch of ring){
   const row=dayStemMarkersForChart({day:{stem,branch:'Jin'},hour:{branch}}).find(r=>r.id==='yangin');
   assert.equal(row.byPillar.hour.match,branch===target);
  }
 }
});
test('The Yin comparison retains the year and hour positions without relabeling a hit as Yangin',()=>{
 const at=(birthDate,birthTime)=>chart({birthDate,birthTime,zone:'Asia/Seoul'}).dayStemMarkers.find(r=>r.id==='yangin');
 const g=at('1998-03-18','10:10');
 assert.equal(g.scope,'yang-marker');
 assert.deepEqual(g.byPillar.month,{branch:'Myo',match:true});
 const e=at('1998-03-19','08:10');
 assert.equal(e.scope,'yin-comparison');
 assert.deepEqual(e.byPillar.hour,{branch:'Jin',match:true});
 assert.deepEqual(at('1998-03-19','10:10').byPillar.hour,{branch:'Sa',match:false});
 assert.equal(at('1998-03-19','').byPillar.hour,null);
});
