import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,nakjeonggwanFor,NAKJEONGGWAN_PROFILE} from './index.mjs';
test('The five Nakjeonggwan stem groups cover all ten targets without a second target',()=>{
 const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
 const targets='Sa Ja Sin Sul Myo Sa Ja Sin Sul Myo'.split(' ');
 for(const [i,stem] of stems.entries())assert.deepEqual(nakjeonggwanFor(stem),{
  id:'nakjeonggwan',profile:NAKJEONGGWAN_PROFILE,anchor:{position:'day',stem},branches:[targets[i]],
 });
 assert.throws(()=>nakjeonggwanFor('Sa'),/Unknown day stem/);
});
test('The same hour branch does not match once the day-stem target changes; other known positions remain visible',()=>{
 function read(birthDate,birthTime){
  return chart({birthDate,birthTime,zone:'Asia/Seoul'}).dayStemMarkers.find(x=>x.id==='nakjeonggwan').byPillar;
 }
 assert.deepEqual(read('1998-03-18','10:10').hour,{branch:'Sa',match:true});
 assert.deepEqual(read('1998-03-19','10:10').hour,{branch:'Sa',match:false});
 const b=read('1998-03-22','');
 assert.deepEqual(b.month,{branch:'Myo',match:true});
 assert.equal(b.hour,null);
});
