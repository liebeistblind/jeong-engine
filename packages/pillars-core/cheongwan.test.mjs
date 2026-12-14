import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,cheongwanFor,CHEONGWAN_PROFILE} from './index.mjs';
test('Cheongwan keeps the ten single targets of its named Korean roster',()=>{
 const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
 const targets='Mi Jin Sa Yu Sul Myo Chuk Sin In O'.split(' ');
 for(const [i,s] of stems.entries()){
  assert.deepEqual(cheongwanFor(s),{id:'cheongwan',profile:CHEONGWAN_PROFILE,anchor:{position:'day',stem:s},branches:[targets[i]]});
 }
 assert.throws(()=>cheongwanFor('In'),/Unknown day stem/);
});
test('An unchanged hour branch can lose the Cheongwan match when the day stem changes',()=>{
 const read=(birthDate,birthTime)=>chart({birthDate,birthTime,zone:'Asia/Seoul'}).dayStemMarkers.find(x=>x.id==='cheongwan');
 assert.deepEqual(read('1998-03-18','14:10').byPillar.hour,{branch:'Mi',match:true});
 const b=read('1998-03-19','14:10');
 assert.deepEqual(b.byPillar.year,{branch:'In',match:false});
 assert.deepEqual(b.byPillar.day,{branch:'Chuk',match:false});
 assert.deepEqual(b.byPillar.hour,{branch:'Mi',match:false});
 assert.equal(read('1998-03-18','').byPillar.hour,null);
 const h=chart({birthDate:'1998-03-18',birthTime:'14:10',zone:'Asia/Seoul'}).tenGods.byPillar.hour;
 assert.equal(h.visible.id,'direct-officer');
 assert.equal(h.principal.role.id,'direct-wealth');
});
