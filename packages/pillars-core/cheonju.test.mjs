import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,cheonjuFor,geollokFor,CHEONJU_PROFILE} from './index.mjs';

test('Cheonju uses the same-polarity output stem and reproduces the Korean fixed roster',()=>{
 const day='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
 const output='Byeong Jeong Mu Gi Gyeong Sin Im Gye Gap Eul'.split(' ');
 const matches='Sa O Sa O Sin Yu Hae Ja In Myo'.split(' ');
 for(const [i,stem] of day.entries()){
  const x=cheonjuFor(stem);
  assert.equal(x.profile,CHEONJU_PROFILE);
  assert.equal(x.outputStem,output[i]);
  assert.deepEqual(x.branches,[matches[i]]);
 }
 assert.deepEqual(geollokFor('Gap').branches,['In']);
 assert.throws(()=>cheonjuFor('Ja'),/Unknown day stem/);
});
test('The same Gap day keeps Sa as its Cheonju target when the hour changes or is unknown',()=>{
 const read=birthTime=>chart({birthDate:'1998-03-18',birthTime,zone:'Asia/Seoul'}).dayStemMarkers.find(m=>m.id==='cheonju');
 assert.deepEqual(read('10:10').byPillar.hour,{branch:'Sa',match:true});
 assert.deepEqual(read('12:10').byPillar.hour,{branch:'O',match:false});
 assert.equal(read('').byPillar.hour,null);
});
