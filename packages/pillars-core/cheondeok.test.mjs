import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,cheondeokFor,CHEONDEOK_PROFILE} from './index.mjs';
import {monthBranchMarkersForChart} from './month-branch-markers.mjs';
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const ref='branch:Sa stem:Gyeong stem:Jeong branch:Sin stem:Im stem:Sin branch:Hae stem:Gap stem:Gye branch:In stem:Byeong stem:Eul'.split(' ');

test('Cheondeok checks the designated component across all 1,440 stem/branch combinations',()=>{
 for(const [i,branch] of branches.entries()){
  const [kind,sign]=ref[i].split(':');
  assert.deepEqual(cheondeokFor(branch),{id:'cheondeok',profile:CHEONDEOK_PROFILE,anchor:{position:'month',branch},target:{kind,sign}});
  for(const stem of stems)for(const b of branches){
   const [r]=monthBranchMarkersForChart({month:{stem:'Gap',branch},hour:{stem,branch:b}});
   const actual=kind==='stem'?stem:b;
   assert.deepEqual(r.byPillar.hour,{sign:actual,match:actual===sign});
  }
 }
 assert.throws(()=>cheondeokFor('Gap'),/Unknown month branch/);
});

test('Cheondeok distinguishes Sin branch, Sin stem and an unresolved hour',()=>{
 const input={birthDate:'1998-03-18',birthTime:'16:10',zone:'Asia/Seoul'};
 const at=x=>chart(x).monthBranchMarkers[0];
 assert.deepEqual(at(input).byPillar.hour,{sign:'Sin',match:true});
 assert.deepEqual(at({...input,birthTime:'14:10'}).byPillar.hour,{sign:'Mi',match:false});
 assert.equal(at({...input,birthTime:''}).byPillar.hour,null);
 assert.equal(chart({...input,birthDate:'2024-02-04',birthTime:''}).monthBranchMarkers,null);
});
