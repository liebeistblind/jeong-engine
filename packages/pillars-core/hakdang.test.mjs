import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,hakdangFor,HAKDANG_PROFILE} from './index.mjs';
import {dayStemMarkersForChart} from './day-stem-markers.mjs';
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const ring='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const targets='Hae O In Yu In Yu Sa Ja Sin Myo'.split(' ');
test('Hakdang uses the expected rule for all 120 stem–branch comparisons',()=>{
 for(const [i,stem] of stems.entries()){
  assert.equal(hakdangFor(stem).profile,HAKDANG_PROFILE);
  assert.deepEqual(hakdangFor(stem).branches,[targets[i]]);
  for(const branch of ring){
   const row=dayStemMarkersForChart({day:{stem,branch:'Jin'},hour:{branch}}).find(r=>r.id==='hakdang');
   assert.equal(row.byPillar.hour.match,branch===targets[i]);
  }
 }
});
test('Hakdang retains known positions and leaves unknown hour unresolved',()=>{
 const input={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const marker=x=>chart(x).dayStemMarkers.find(r=>r.id==='hakdang');
 const row=marker(input);
 assert.deepEqual(row.branches,['Myo']);
 assert.deepEqual(Object.keys(row.byPillar).filter(k=>row.byPillar[k].match),["month","day"]);
 assert.equal(marker({...input,birthTime:''}).byPillar.hour,null);
});
