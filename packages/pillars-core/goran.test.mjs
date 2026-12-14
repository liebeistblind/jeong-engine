import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,GORAN_PROFILE} from './index.mjs';
import {pillarPairMarkersForChart} from './pillar-pair-markers.mjs';

const get=rows=>rows.find(m=>m.id==='goran');
test('Goran has exactly five reachable stem–branch pairs',()=>{
 const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
 const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
 const actual=[];
 for(let i=0;i<60;i++){
  const stem=stems[i%10],branch=branches[i%12];
  if(get(pillarPairMarkersForChart({day:{stem,branch}})).byPillar.day.match)actual.push(stem+' '+branch);
 }
 assert.deepEqual(actual.sort(),['Gap In','Eul Sa','Jeong Sa','Mu Sin','Sin Hae'].sort());
});
test('Goran distinguishes the same branch with two stems and an unknown hour',()=>{
 const read=(birthDate,birthTime)=>get(chart({birthDate,birthTime,zone:'Asia/Seoul'}).pillarPairMarkers);
 const a=read('1998-01-07','10:10');
 assert.equal(a.profile,GORAN_PROFILE);
 assert.deepEqual(a.byPillar.day,{stem:'Gap',branch:'In',match:true});
 assert.deepEqual(a.byPillar.hour,{stem:'Gi',branch:'Sa',match:false});
 assert.deepEqual(read('1998-01-19','10:10').byPillar.day,{stem:'Byeong',branch:'In',match:false});
 assert.equal(read('1998-01-07','').byPillar.hour,null);
});
