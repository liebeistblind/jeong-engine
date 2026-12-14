import test from 'node:test';
import assert from 'node:assert/strict';
import {alignedNatalPeriods,chart,timingAt} from './index.mjs';

test('Align a comparison to Ilun without changing manually selected years or months',()=>{
 const input={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'late-rat',
  ilunDate:'2024-02-04',seunYear:2017,wolunYear:2018,wolunOrdinal:2,daeunDirection:'forward'};
 for(const [time,year,month] of [['17:26',2023,12],['17:28',2024,1]]){
  const opts={...input,ilunTime:time};
  const original=structuredClone(opts);
  const result=alignedNatalPeriods(opts);
  assert.equal(result.observationUtc,timingAt({date:opts.ilunDate,time,zone:opts.zone,dayRule:opts.dayRule}).observationUtc);
  assert.equal(result.seun.year,year);
  assert.equal(result.wolun.cycleYear,year);
  assert.equal(result.wolun.ordinal,month);
  const expected=chart({...opts,seunYear:year,wolunYear:year,wolunOrdinal:month});
  assert.deepEqual(result.seun,expected.seun);
  assert.deepEqual(result.wolun,expected.wolun);
  assert.deepEqual(opts,original);
  assert.equal(chart(opts).seun.year,2017);
  assert.equal(chart(opts).wolun.ordinal,2);
 }
 assert.equal(alignedNatalPeriods({}),null);
});

test('The aligned comparison respects unresolved births, local noon, and repeated clock choices',()=>{
 const input={birthDate:'1994-03-18',zone:'Asia/Seoul',dayRule:'late-rat',ilunDate:'2024-03-05'};
 const r=alignedNatalPeriods(input);
 assert.equal(r.timeMode,'local-noon');
 for(const layer of [r.seun,r.wolun]){
  assert.equal(layer.byPillar,null);
  assert.deepEqual(Object.keys(layer.confirmedByPillar),['year','month']);
  assert.equal(layer.positionStatus.day,'ambiguous');
 }
 const repeat={birthDate:'1994-03-18',birthTime:'10:10',zone:'Australia/Adelaide',ilunDate:'2009-04-05',ilunTime:'02:04'};
 assert.throws(()=>alignedNatalPeriods(repeat),/occurred twice/);
 const early=alignedNatalPeriods({...repeat,ilunFold:'earlier'});
 const late=alignedNatalPeriods({...repeat,ilunFold:'later'});
 assert.notEqual(early.wolun.ordinal,late.wolun.ordinal);
 assert.equal(Date.parse(late.observationUtc)-Date.parse(early.observationUtc),3600000);
});

test('The worked Ipchun case changes annual and monthly relations without changing Ilun',()=>{
 const opts={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',ilunDate:'2024-02-04'};
 const earlier=alignedNatalPeriods({...opts,ilunTime:'17:26'});
 const later=alignedNatalPeriods({...opts,ilunTime:'17:28'});
 const noon=alignedNatalPeriods(opts);
 const ids=layer=>layer.byPillar.year.relations.map(r=>r.id);
 assert.deepEqual(ids(earlier.seun),['six-harmony']);
 assert.deepEqual(ids(earlier.wolun),['punishment-pair']);
 assert.deepEqual(ids(later.seun),['six-clash']);
 assert.deepEqual(ids(later.wolun),[]);
 assert.deepEqual(noon.seun,earlier.seun);
 assert.deepEqual(noon.wolun,earlier.wolun);
 assert.equal(chart({...opts,ilunTime:'17:26'}).ilun.pillar.pillar,'Mu Sul');
 assert.equal(chart({...opts,ilunTime:'17:28'}).ilun.pillar.pillar,'Mu Sul');
});
