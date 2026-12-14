import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,HYEONCHIM_PROFILE,HYEONCHIM_SIGN_COMPARISON} from './index.mjs';
import {pillarPairMarkersForChart} from './pillar-pair-markers.mjs';

const get=rows=>rows.find(m=>m.id==='hyeonchim');
test('The Hyeonchim pillar roster has exactly its documented 24 cycle positions',()=>{
 const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
 const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
 const actual=Array.from({length:60},(_,i)=>get(pillarPairMarkersForChart({day:{stem:stems[i%10],branch:branches[i%12]}})).byPillar.day.match?i+1:null).filter(n=>n!==null);
 assert.deepEqual(actual,[1,4,7,8,9,11,16,18,19,21,28,31,33,38,40,41,43,45,48,51,52,55,57,58]);
});
test('Written signs and complete Hyeonchim pairs can disagree in either direction',()=>{
 const read=(birthDate,birthTime='10:10')=>get(chart({birthDate,birthTime,zone:'Asia/Seoul'}).pillarPairMarkers);
 const pair=read('1998-01-01');
 assert.equal(pair.profile,HYEONCHIM_PROFILE);
 assert.equal(pair.byPillar.day.match,true);
 assert.equal(pair.signComparison.profile,HYEONCHIM_SIGN_COMPARISON);
 assert.equal(pair.signComparison.match,false);
 assert.deepEqual(pair.signComparison.occurrences,[{position:'day',kind:'branch',sign:'Sin'}]);
 const signs=read('1998-07-11','');
 assert.equal(Object.values(signs.byPillar).filter(p=>p?.match).length,0);
 assert.equal(signs.byPillar.hour,null);
 assert.equal(signs.signComparison.match,true);
 assert.deepEqual(signs.signComparison.occurrences.map(o=>[o.position,o.sign]),[['month','Mi'],['day','Mi']]);
 assert.equal(read('1998-01-02').signComparison.match,false);
 assert.equal(read('1998-01-02','').signComparison.match,null);
});
