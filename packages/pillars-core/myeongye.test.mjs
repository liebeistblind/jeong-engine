import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,MYEONGYE_PROFILE} from './index.mjs';
import {pillarPairMarkersForChart} from './pillar-pair-markers.mjs';

const pick=(rows,id='myeongye')=>rows.find(m=>m.id===id);
test('Myeongye joins all twenty valid Earth-branch pillars, never an invalid polarity pair',()=>{
 const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
 const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
 let hits=0;
 for(const [si,stem] of stems.entries())for(const [bi,branch] of branches.entries()){
  const r=pick(pillarPairMarkersForChart({day:{stem,branch}}));
  assert.equal(r.profile,MYEONGYE_PROFILE);
  if(si%2!==bi%2){assert.equal(r.byPillar.day,null,'An impossible whole pillar must be withheld before lookup');continue;}
  const expected=[1,4,7,10].includes(bi);
  assert.equal(r.byPillar.day.match,expected);
  if(expected)hits++;
 }
 assert.equal(hits,20);
});
test('Myeongye and Baekho disagree on a legal Byeong Jin chart',()=>{
 const read=(birthDate,birthTime)=>chart({birthDate,birthTime,zone:'Asia/Seoul'}).pillarPairMarkers;
 const a=read('1998-03-22','10:10'),b=read('1998-03-10','10:10');
 assert.equal(pick(a).byPillar.day.match,true);
 assert.equal(pick(a,'baekho').byPillar.day.match,true);
 assert.deepEqual(pick(b).byPillar.day,{stem:'Byeong',branch:'Jin',match:true});
 assert.equal(pick(b,'baekho').byPillar.day.match,false);
 assert.equal(pick(b).byPillar.hour.match,false);
 assert.equal(pick(read('1998-03-10','')).byPillar.hour,null);
});
