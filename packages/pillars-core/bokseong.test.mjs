import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,bokseongFor,BOKSEONG_PROFILE} from './index.mjs';
test('Bokseong keeps the ten single targets of its named Korean roster',()=>{
 const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
 const targets='In Chuk Ja Yu Sin Mi O Sa Jin Myo'.split(' ');
 for(const [i,s] of stems.entries()){
  assert.deepEqual(bokseongFor(s),{id:'bokseong',profile:BOKSEONG_PROFILE,anchor:{position:'day',stem:s},branches:[targets[i]]});
 }
 assert.throws(()=>bokseongFor('In'),/Unknown day stem/);
});
test('An unchanged year branch can lose the Bokseong match when the day stem changes',()=>{
 const read=(birthDate,birthTime)=>chart({birthDate,birthTime,zone:'Asia/Seoul'}).dayStemMarkers.find(x=>x.id==='bokseong');
 assert.deepEqual(read('1998-03-18','10:10').byPillar.year,{branch:'In',match:true});
 const b=read('1998-03-19','');
 assert.deepEqual(b.byPillar.year,{branch:'In',match:false});
 assert.deepEqual(b.byPillar.day,{branch:'Chuk',match:true});
 assert.equal(b.byPillar.hour,null);
});
