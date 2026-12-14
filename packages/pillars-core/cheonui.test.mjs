import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,cheonuiFor,CHEONUI_PROFILE} from './index.mjs';

test('Cheonui selects the preceding branch for all twelve solar months',()=>{
 const months='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
 const targets='Hae Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul'.split(' ');
 for(const [i,month] of months.entries()){
  assert.deepEqual(cheonuiFor(month),{id:'cheonui',profile:CHEONUI_PROFILE,anchor:{position:'month',branch:month},target:{kind:'branch',sign:targets[i]}});
 }
 assert.throws(()=>cheonuiFor('Gap'),/Unknown month branch/);
});
test('Cheonui matches the year branch, not the month itself, and distinguishes an unknown hour',()=>{
 const read=(birthDate,birthTime)=>chart({birthDate,birthTime,zone:'Asia/Seoul'}).monthBranchMarkers.find(x=>x.id==='cheonui');
 const a=read('1998-03-18','10:10');
 assert.deepEqual(a.byPillar.year,{sign:'In',match:true});
 assert.deepEqual(a.byPillar.month,{sign:'Myo',match:false});
 const b=read('1998-12-12','');
 assert.equal(b.target.sign,'Hae');
 assert.deepEqual(Object.values(b.byPillar).map(x=>x?.match??null),[false,false,false,null]);
});
