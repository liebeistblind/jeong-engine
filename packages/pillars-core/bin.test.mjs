import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,binFor,BIN_PROFILE} from './index.mjs';

test('Bin reproduces the ten Korean targets using two named starting scopes',()=>{
 const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
 const targets='Yu Sul Ja Chuk Ja Chuk Myo Jin O Mi'.split(' ');
 for(const [i,stem] of stems.entries()){
  const r=binFor(stem);
  assert.equal(r.profile,BIN_PROFILE);
  assert.deepEqual(r.branches,[targets[i]]);
  assert.equal(r.referenceScope,i%2===0?'yang-marker':'yin-comparison');
 }
});
test('Bin retains Yang or Yin starting evidence and preserves an unknown hour',()=>{
 const read=(birthDate,birthTime)=>chart({birthDate,birthTime,zone:'Asia/Seoul'}).dayStemMarkers.find(r=>r.id==='bin');
 const a=read('1998-03-18','18:10');
 assert.equal(a.referenceBranch,'Myo');
 assert.deepEqual(a.byPillar.hour,{branch:'Yu',match:true});
 assert.equal(read('1998-03-18','10:10').byPillar.hour.match,false);
 const b=read('1998-03-19','20:10');
 assert.equal(b.referenceBranch,'Jin');
 assert.deepEqual(b.byPillar.hour,{branch:'Sul',match:true});
 assert.equal(read('1998-03-19','').byPillar.hour,null);
});
