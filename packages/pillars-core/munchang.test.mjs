import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,munchangFor,MUNCHANG_PROFILE} from './index.mjs';
import {dayStemMarkersForChart} from './day-stem-markers.mjs';

const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const occupied=[['Sin'],[],['Im'],['Gye'],[],['Gap'],['Eul'],[],['Byeong','Mu'],['Jeong','Gi'],[],['Gyeong']];
test('Munchang matches only its one target for every day stem over all twelve branches',()=>{
 for(const stem of 'Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ')){
  const r=munchangFor(stem);
  assert.equal(r.profile,MUNCHANG_PROFILE);
  assert.equal(r.branches.length,1);
  branches.forEach((branch,i)=>{
   const m=dayStemMarkersForChart({day:{stem,branch:'Jin'},hour:{branch}}).find(r=>r.id==='munchang');
   assert.equal(m.byPillar.hour.match,occupied[i].includes(stem));
  });
 }
});
test('default chart shows where Cheoneul and Munchang agree and differ; no unknown hour guess',()=>{
 const input={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const [helper,literary]=chart(input).dayStemMarkers;
 assert.equal(helper.id,'cheoneul');
 assert.equal(literary.id,'munchang');
 assert.deepEqual(literary.branches,['Myo']);
 assert.deepEqual(Object.keys(literary.byPillar).filter(x=>literary.byPillar[x].match),['month','day']);
 assert.equal(helper.byPillar.hour.match,true);
 assert.equal(literary.byPillar.hour.match,false);
 assert.equal(chart({...input,birthTime:''}).dayStemMarkers[1].byPillar.hour,null);
});
