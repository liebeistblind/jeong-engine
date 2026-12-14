import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,gochosalFor,GOCHOSAL_PROFILE} from './index.mjs';
test('The Gochosal roster is a partition of all twelve solar months, with a branch target',()=>{
 const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
 const targets='In In Sa Sa Sa Sin Sin Sin Hae Hae Hae In'.split(' ');
 for(const [i,branch] of branches.entries())assert.deepEqual(gochosalFor(branch),{
  id:'gochosal',profile:GOCHOSAL_PROFILE,anchor:{position:'month',branch},target:{kind:'branch',sign:targets[i]},
 });
 assert.throws(()=>gochosalFor('Gap'),/Unknown month branch/);
});
test('Changing the solar month changes the Gochosal target while a known year still matches without a birth hour',()=>{
 function read(birthDate,birthTime){
  return chart({birthDate,birthTime,zone:'Asia/Seoul'}).monthBranchMarkers.find(x=>x.id==='gochosal').byPillar;
 }
 assert.deepEqual(read('1998-03-18','10:10').hour,{sign:'Sa',match:true});
 assert.deepEqual(read('1998-05-18','10:10').hour,{sign:'Sa',match:false});
 const b=read('1998-11-18','');
 assert.deepEqual(b.year,{sign:'In',match:true});
 assert.equal(b.hour,null);
});
