import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,taegukFor,TAEGUK_PROFILE} from './index.mjs';
import {dayStemMarkersForChart} from './day-stem-markers.mjs';

const ring='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const expected={Gap:'Ja O',Eul:'Ja O',Byeong:'Myo Yu',Jeong:'Myo Yu',
 Mu:'Jin Sul Chuk Mi',Gi:'Jin Sul Chuk Mi',Gyeong:'In Hae',Sin:'In Hae',Im:'Sa Sin',Gye:'Sa Sin'};
const taeguk=rows=>rows.find(row=>row.id==='taeguk');

test('Taeguk checks all day-stem and branch pairs under the paired-Earth convention',()=>{
 for(const [stem,targets] of Object.entries(expected)){
  const branches=targets.split(' ');
  assert.deepEqual(taegukFor(stem),{id:'taeguk',profile:TAEGUK_PROFILE,anchor:{position:'day',stem},branches});
  for(const branch of ring){
   const row=taeguk(dayStemMarkersForChart({day:{stem,branch:'Jin'},hour:{branch}}));
   assert.equal(row.byPillar.hour.match,branches.includes(branch),stem+' '+branch);
  }
 }
 assert.throws(()=>taegukFor('Jin'),/Unknown day stem/);
});

test('Taeguk distinguishes the Gi–Jin edge, known negative and unresolved hour',()=>{
 const input={birthDate:'1994-03-24',birthTime:'08:10',zone:'Asia/Seoul'};
 const marker=x=>taeguk(chart(x).dayStemMarkers);
 const row=marker(input);
 assert.deepEqual(row.anchor,{position:'day',stem:'Gi'});
 assert.deepEqual(row.byPillar,{
  year:{branch:'Sul',match:true},month:{branch:'Myo',match:false},
  day:{branch:'Yu',match:false},hour:{branch:'Jin',match:true},
 });
 assert.deepEqual(marker({...input,birthTime:'10:10'}).byPillar.hour,{branch:'Sa',match:false});
 assert.equal(marker({...input,birthTime:''}).byPillar.hour,null);
});
