import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,hyeoprokFor,HYEOPROK_PROFILE} from './index.mjs';

test('Hyeoprok reproduces the twelve-ring neighbors for all ten fixed Geollok targets',()=>{
 const s='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
 const before='Chuk In Jin Sa Jin Sa Mi Sin Sul Hae'.split(' ');
 const after='Myo Jin O Mi O Mi Yu Sul Ja Chuk'.split(' ');
 for(const [i,stem] of s.entries()){
  const r=hyeoprokFor(stem);
  assert.equal(r.profile,HYEOPROK_PROFILE);
  assert.deepEqual(r.neighbors,{before:before[i],after:after[i]});
 }
});
test('Two Chuk matches do not replace the other flank, and the hour can supply Myo',()=>{
 const read=birthTime=>chart({birthDate:'1998-01-07',birthTime,zone:'Asia/Seoul'}).dayStemMarkers.find(m=>m.id==='hyeoprok');
 const one=read('10:10').byPillar;
 assert.deepEqual(Object.entries(one).filter(([,p])=>p.match).map(([pos,p])=>[pos,p.branch]),[['year','Chuk'],['month','Chuk']]);
 assert.deepEqual(read('06:10').byPillar.hour,{branch:'Myo',match:true});
 assert.equal(read('').byPillar.hour,null);
});
