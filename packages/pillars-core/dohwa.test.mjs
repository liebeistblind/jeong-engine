import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,DOHWA_PROFILE} from './index.mjs';
import {dohwaForChart} from './dohwa.mjs';

test('Dohwa distinguishes day and year branch groups, the day-stem roster, and the same-pillar roster',()=>{
 const x=chart({birthDate:'1998-03-18',birthTime:'18:10',zone:'Asia/Seoul'}).dohwa;
 assert.equal(x.profile,DOHWA_PROFILE);
 assert.deepEqual(x.targets,{dayGroupTarget:'Yu',yearGroupTarget:'Myo',dayStemBranches:['O','Ja']});
 assert.deepEqual(x.byPillar.month.reasons,['year-branch-group','fixed-cardinal']);
 assert.deepEqual(x.byPillar.day.reasons,['day-stem-roster','fixed-cardinal']);
 assert.equal(x.byPillar.day.ownStemTarget,'Myo');
 assert.deepEqual(x.byPillar.hour.reasons,['day-branch-group','fixed-cardinal']);
 const p={day:{stem:'Gap',branch:'In'},year:{stem:'Mu',branch:'In'},hour:{stem:'Gyeong',branch:'Ja'}};
 assert.deepEqual(dohwaForChart(p).byPillar.hour.reasons,['day-stem-roster','own-stem-roster','fixed-cardinal']);
});
test('No match and unknown are different under the Korean Dohwa profile',()=>{
 const read=birthTime=>chart({birthDate:'1998-03-18',birthTime,zone:'Asia/Seoul'}).dohwa;
 assert.deepEqual(read('10:10').byPillar.hour.reasons,[]);
 assert.equal(read('').byPillar.hour,null);
 assert.equal(dohwaForChart(null),null);
});
test('All restricted Dohwa targets remain inside the fixed cardinal branch set',()=>{
 const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
 const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
 const fixed=new Set(['Ja','Myo','O','Yu']);
 for(const stem of stems)for(const branch of branches){
  const d=dohwaForChart({day:{stem,branch},year:{stem:'Im',branch:'Sin'}});
  assert.ok([d.targets.dayGroupTarget,d.targets.yearGroupTarget,...d.targets.dayStemBranches,d.byPillar.day.ownStemTarget].every(x=>fixed.has(x)));
 }
});
