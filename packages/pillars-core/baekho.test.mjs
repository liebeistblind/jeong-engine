import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,BAEKHO_PROFILE} from './index.mjs';
import {pillarPairMarkersForChart} from './pillar-pair-markers.mjs';

test('The Korean Baekho roster matches exactly its seven indices in the sixty-pair cycle',()=>{
 const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
 const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
 const found=[];
 for(let i=0;i<60;i++){
  const day={stem:stems[i%10],branch:branches[i%12]};
  if(pillarPairMarkersForChart({day})[0].byPillar.day.match)found.push(i+1);
 }
 assert.deepEqual(found,[5,14,23,32,41,50,59]);
});
test('Baekho compares whole pillars independently and preserves unknown positions',()=>{
 const read=(birthDate,birthTime='10:10')=>chart({birthDate,birthTime,zone:'Asia/Seoul'}).pillarPairMarkers[0];
 assert.equal(read('1998-03-22').profile,BAEKHO_PROFILE);
 assert.deepEqual(read('1998-03-22').byPillar.day,{stem:'Mu',branch:'Jin',match:true});
 assert.deepEqual(read('1998-03-10').byPillar.day,{stem:'Byeong',branch:'Jin',match:false});
 assert.equal(read('2024-04-01').byPillar.year.match,true);
 assert.equal(read('2024-04-01').byPillar.day.match,true);
 assert.equal(read('2024-04-01','').byPillar.hour,null);
 assert.equal(pillarPairMarkersForChart(null),null);
});
