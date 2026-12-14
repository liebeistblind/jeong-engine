import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,amrokFor,AMROK_PROFILE} from './index.mjs';

test('Amrok derives all ten fixed targets from Geollok and its Six Harmony partner',()=>{
 const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
 const targets='Hae Sul Sin Mi Sin Mi Sa Jin In Chuk'.split(' ');
 for(const [i,stem] of stems.entries()){
  const r=amrokFor(stem);
  assert.equal(r.profile,AMROK_PROFILE);
  assert.deepEqual(r.branches,[targets[i]]);
 }
 assert.equal(amrokFor('Gap').geollokBranch,'In');
 assert.throws(()=>amrokFor('Ja'),/Unknown day stem/);
});
test('A Gap hour can match Amrok without the Geollok branch or an actual harmony',()=>{
 const read=(birthDate,birthTime)=>chart({birthDate,birthTime,zone:'Asia/Seoul'});
 const get=r=>r.dayStemMarkers.find(m=>m.id==='amrok');
 const isolated=read('1997-01-02','22:10');
 assert.equal(get(isolated).byPillar.hour.match,true);
 assert.ok(!Object.values(isolated.pillars).some(p=>p.branch==='In'));
 const together=read('1998-03-18','22:10');
 for(const id of ['six-harmony','six-break'])assert.ok(together.natalInteractions.events.some(e=>e.id===id&&e.participants.map(p=>p.sign).join(' ')==='In Hae'));
 assert.equal(get(together).byPillar.hour.match,true);
 assert.equal(get(read('1998-03-18','10:10')).byPillar.hour.match,false);
 assert.equal(get(read('1998-03-18','')).byPillar.hour,null);
});
