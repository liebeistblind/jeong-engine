import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,guginFor,GUGIN_PROFILE} from './index.mjs';

test('The four-step Gugin trace reproduces the full fixed Korean roster',()=>{
 const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
 const targets='Sul Hae Chuk In Chuk In Jin Sa Mi Sin'.split(' ');
 for(const [i,stem] of stems.entries()){
  const r=guginFor(stem);
  assert.equal(r.profile,GUGIN_PROFILE);
  assert.deepEqual(r.branches,[targets[i]]);
 }
});
test('A matching hour branch need not have any Resource role on its visible stem',()=>{
 const read=birthTime=>chart({birthDate:'1998-03-18',birthTime,zone:'Asia/Seoul'});
 const get=r=>r.dayStemMarkers.find(m=>m.id==='gugin');
 const a=read('20:10');
 assert.equal(get(a).geollokBranch,'In');
 assert.deepEqual(get(a).byPillar.hour,{branch:'Sul',match:true});
 assert.equal(a.tenGods.byPillar.hour.visible.id,'peer');
 assert.equal(get(read('10:10')).byPillar.hour.match,false);
 assert.equal(get(read('')).byPillar.hour,null);
});
