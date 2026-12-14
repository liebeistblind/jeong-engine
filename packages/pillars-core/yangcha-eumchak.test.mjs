import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,YANGCHA_PROFILE,EUMCHAK_PROFILE} from './index.mjs';
import {pillarPairMarkersForChart} from './pillar-pair-markers.mjs';

const pick=(rows,id)=>rows.find(m=>m.id===id);
test('Yangcha and Eumchak preserve distinct pair rosters over sixty valid pairs',()=>{
 const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
 const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
 const yes={yangcha:[],eumchak:[]};
 for(let i=0;i<60;i++){
  const stem=stems[i%10],branch=branches[i%12];
  const rows=pillarPairMarkersForChart({day:{stem,branch}});
  for(const id of Object.keys(yes))if(pick(rows,id).byPillar.day.match)yes[id].push(stem+' '+branch);
 }
 assert.deepEqual(yes.yangcha.sort(),['Byeong Ja','Byeong O','Im Jin','Im Sul','Mu In','Mu Sin'].sort());
 assert.deepEqual(yes.eumchak.sort(),['Jeong Chuk','Jeong Mi','Sin Myo','Sin Yu','Gye Sa','Gye Hae'].sort());
});
test('A known but excluded Yangcha position is not a nonmatch or an unknown hour',()=>{
 const read=(birthDate,birthTime)=>chart({birthDate,birthTime,zone:'Asia/Seoul'}).pillarPairMarkers;
 const a=read('1998-01-29','10:10');
 assert.equal(pick(a,'yangcha').profile,YANGCHA_PROFILE);
 assert.equal(pick(a,'eumchak').profile,EUMCHAK_PROFILE);
 assert.equal(pick(a,'yangcha').byPillar.day.match,true);
 assert.equal(pick(a,'eumchak').byPillar.year.match,true);
 const b=read('1998-02-28','');
 assert.deepEqual(pick(b,'yangcha').byPillar.year,{status:'out-of-scope'});
 assert.equal(pick(b,'yangcha').byPillar.day.match,true);
 assert.equal(pick(b,'yangcha').byPillar.hour,null);
 assert.equal(pick(b,'eumchak').byPillar.day.match,false);
});
