import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,hongyeomFor,HONGYEOM_PROFILE} from './index.mjs';
import {dayStemMarkersForChart} from './day-stem-markers.mjs';

const expected={Gap:'O',Eul:'O',Byeong:'In',Jeong:'Mi',Mu:'Jin',Gi:'Jin',Gyeong:'Sul',Sin:'Yu',Im:'Ja',Gye:'Sin'};
const ring='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const marker=rows=>rows.find(r=>r.id==='hongyeom');

test('Hongyeom applies the named one-target table across all 120 combinations',()=>{
 for(const [stem,target] of Object.entries(expected)){
  const row=hongyeomFor(stem);
  assert.equal(row.profile,HONGYEOM_PROFILE);
  assert.deepEqual(row.branches,[target]);
  for(const branch of ring){
   const result=marker(dayStemMarkersForChart({day:{stem,branch:'Jin'},hour:{branch}}));
   assert.equal(result.byPillar.hour.match,branch===target,stem+' '+branch);
  }
 }
});

test('Hongyeom distinguishes the Gap–Sin variant and the unknown hour',()=>{
 const input={birthDate:'1998-03-18',birthTime:'12:10',zone:'Asia/Seoul'};
 const at=x=>marker(chart(x).dayStemMarkers);
 const hit=at(input);
 assert.deepEqual(hit.anchor,{position:'day',stem:'Gap'});
 assert.deepEqual(hit.byPillar.hour,{branch:'O',match:true});
 assert.deepEqual(at({...input,birthTime:'16:10'}).byPillar.hour,{branch:'Sin',match:false});
 assert.equal(at({...input,birthTime:''}).byPillar.hour,null);
});
