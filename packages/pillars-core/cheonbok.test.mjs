import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,cheonbokFor,CHEONBOK_PROFILE} from './index.mjs';

test('Cheonbok has exactly one independently checked period target for each natal day stem',()=>{
 const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
 const targets='Yu Sin Ja Hae Myo In O Sa O Sa'.split(' ');
 const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
 for(const [i,stem] of stems.entries()){
  for(const branch of branches)assert.deepEqual(cheonbokFor(stem,branch),{
   id:'cheonbok',profile:CHEONBOK_PROFILE,anchor:{position:'day',stem},targetBranch:targets[i],periodBranch:branch,match:branch===targets[i],
  });
 }
 assert.throws(()=>cheonbokFor('Gap','Gye'),/Unknown period branch/);
});

test('Cheonbok compares the period branches, not the period stems or a separate natal pillar',()=>{
 const input={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul',daeunDirection:'forward',seunYear:2017};
 const a=chart(input);
 assert.ok(!a.dayStemMarkers.some(m=>m.id==='cheonbok'));
 assert.deepEqual(a.daeun.periods.filter(p=>p.cheonbok.match).map(p=>[p.order,p.pillar.pillar]),[[6,'Sin Yu']]);
 assert.equal(a.seun.pillar.pillar,'Jeong Yu');
 assert.deepEqual(a.daeun.periods[5].cheonbok,a.seun.cheonbok);
 const negative=chart({...input,seunYear:2018});
 assert.equal(negative.seun.cheonbok.match,false);
 assert.equal(negative.seun.cheonbok.periodBranch,'Sul');
 const hourless=chart({...input,birthTime:''});
 assert.equal(hourless.daeun.periods[5].startsAtAgeYears,null);
 assert.equal(hourless.daeun.periods[5].cheonbok.match,true);
 assert.equal(hourless.seun.cheonbok.match,true);
 const unresolved=chart({...input,birthDate:'1998-03-06',birthTime:''});
 assert.equal(unresolved.seun.pillar.pillar,'Jeong Yu');
 assert.equal(unresolved.seun.cheonbok,null);
 assert.deepEqual(unresolved.daeun.periods,[]);
});

test('An agreed day stem permits Cheonbok without settling the entire birth chart',()=>{
 const input={birthDate:'1998-03-06',zone:'Asia/Seoul',seunYear:2017,
  wolunYear:2024,wolunOrdinal:12,ilunDate:'2024-03-05'};
 const c=chart(input);
 assert.equal(c.pillars,null);
 assert.equal(c.candidateAgreement.statuses.month,'ambiguous');
 const timed=chart({...input,birthTime:'12:00'});
 for(const layer of ['seun','wolun','ilun']){
  assert.equal(c[layer].cheonbok,null);
  assert.deepEqual(c[layer].confirmedCheonbok,timed[layer].cheonbok);
  assert.equal(timed[layer].confirmedCheonbok,undefined);
 }
 const dayDisputed=chart({...input,dayRule:'late-rat'});
 assert.equal(dayDisputed.candidateAgreement.signs.day.stem.status,'ambiguous');
 for(const layer of ['seun','wolun','ilun'])assert.equal(dayDisputed[layer].confirmedCheonbok,null);
});
