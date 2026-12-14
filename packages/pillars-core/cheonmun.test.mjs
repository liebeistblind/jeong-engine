import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,CHEONMUN_PROFILE,CHEONMUN_THRESHOLD_PROFILE} from './index.mjs';
import {cheonmunForChart} from './cheonmun.mjs';

test('Cheonmun fixed and expanded profiles keep different branch rosters and count positions',()=>{
 const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
 const fixed=[],expanded=[];
 for(const branch of branches){
  const r=cheonmunForChart({day:{branch},hour:{branch}});
  assert.equal(r.profile,CHEONMUN_PROFILE);
  assert.equal(r.comparison.profile,CHEONMUN_THRESHOLD_PROFILE);
  if(r.byPillar.day.match)fixed.push(branch);
  if(r.comparison.match)expanded.push(branch);
 }
 assert.deepEqual(fixed,['Myo','Mi','Sul','Hae']);
 assert.deepEqual(expanded,['In','Myo','Mi','Yu','Sul','Hae']);
});
test('Cheonmun discloses when an unknown hour can change only the expanded result',()=>{
 const read=(birthDate,birthTime)=>chart({birthDate,birthTime,zone:'Asia/Seoul'}).cheonmun;
 const a=read('1998-03-18','10:10');
 assert.equal(a.byPillar.month.match,true);
 assert.equal(a.byPillar.year.match,false);
 assert.deepEqual(a.comparison.occurrences,[{position:'year',branch:'In'},{position:'month',branch:'Myo'}]);
 assert.equal(a.comparison.match,true);
 assert.equal(read('1998-03-18','').comparison.match,true);
 assert.equal(read('1998-01-02','10:10').comparison.match,false);
 assert.equal(read('1998-01-02','').comparison.match,null);
 assert.equal(read('1998-01-01','').comparison.match,false);
});
