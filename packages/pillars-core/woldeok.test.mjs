import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,woldeokFor,WOLDEOK_PROFILE} from './index.mjs';
import {monthBranchMarkersForChart} from './month-branch-markers.mjs';
const result=rows=>rows.find(r=>r.id==='woldeok');
const expected={Ja:'Im',Chuk:'Gyeong',In:'Byeong',Myo:'Gap',Jin:'Im',Sa:'Gyeong',O:'Byeong',Mi:'Gap',Sin:'Im',Yu:'Gyeong',Sul:'Byeong',Hae:'Gap'};
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');

test('Woldeok checks the 120 month-branch and visible-stem combinations',()=>{
 for(const [branch,target] of Object.entries(expected)){
  assert.deepEqual(woldeokFor(branch),{id:'woldeok',profile:WOLDEOK_PROFILE,anchor:{position:'month',branch},target:{kind:'stem',sign:target}});
  for(const stem of stems){
   const row=result(monthBranchMarkersForChart({month:{stem:'Gap',branch},hour:{stem,branch:'Sin'}}));
   assert.deepEqual(row.byPillar.hour,{sign:stem,match:stem===target});
  }
 }
 assert.throws(()=>woldeokFor('Gap'),/Unknown month branch/);
});

test('Woldeok and Cheondeok can match separate positions on the same chart',()=>{
 const input={birthDate:'1998-03-18',birthTime:'16:10',zone:'Asia/Seoul'};
 const chartAt=x=>chart(x).monthBranchMarkers;
 const [heaven,month]=chartAt(input);
 assert.deepEqual(heaven.byPillar.hour,{sign:'Sin',match:true});
 assert.deepEqual(month.byPillar.day,{sign:'Gap',match:true});
 assert.deepEqual(month.byPillar.hour,{sign:'Im',match:false});
 const next=result(chartAt({...input,birthDate:'1998-03-19'}));
 assert.deepEqual(next.byPillar.day,{sign:'Eul',match:false});
 assert.deepEqual(next.byPillar.hour,{sign:'Gap',match:true});
 assert.equal(result(chartAt({...input,birthTime:''})).byPillar.hour,null);
});
