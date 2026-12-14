import {test} from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers} from './timing-analysis.mjs';
import {chart,utcOptions} from './index.mjs';

const birth={birthDate:'1996-03-20',zone:'Asia/Seoul',dayRule:'late-rat'};
const obs={date:'2024-08-18',time:'12:00'};
const group=view=>view.groups.find(g=>g.id==='three-harmony');

test('The observation returns the named alternatives without replacing its conservative bound',()=>{
 const r=analyzeTimingLayers(birth,obs);
 const g=group(r.longFlow.concurrentSolarGroups);
 assert.deepEqual(g.neededPeriodSigns,{minimum:0,maximum:2});
 assert.deepEqual(g.namedPeriodNeeds,[[],['wolun'],['seun','wolun']]);
 const d=analyzeTimingLayers(birth,{date:'2024-08-08',time:'22:59'});
 const day=group(d.dailySolarGroups.wolun);
 assert.deepEqual(day.namedPeriodNeeds,[[],['wolun'],['wolun','ilun']]);
 assert.equal(d.layers.daeun.observationPeriod,null);
});

test('Known clocks, unaligned longitude, and separate transition results do not get a named unknown-clock trace',()=>{
 const timed=analyzeTimingLayers({...birth,birthTime:'10:10'},obs);
 assert.ok(group(timed.longFlow.concurrentSolarGroups));
 assert.equal(Object.hasOwn(group(timed.longFlow.concurrentSolarGroups),'namedPeriodNeeds'),false);
 const projected=analyzeTimingLayers({...birth,birthLongitude:127},obs);
 assert.equal(Object.hasOwn(group(projected.longFlow.concurrentSolarGroups),'namedPeriodNeeds'),false);
 const normal=analyzeTimingLayers(birth,obs);
 assert.ok(!JSON.stringify(normal.nextSolarTransitions).includes('namedPeriodNeeds'));
 assert.deepEqual(analyzeTimingLayers(birth,{date:'2024-04-18',time:'12:00'}).longFlow.concurrentSolarGroups.groups,[]);
});

function knownChartsAtValidMinutes(birth){
 const possible=[];
 for(let minute=0;minute<1440;minute++){
  const time=[Math.floor(minute/60),minute%60].map(x=>String(x).padStart(2,'0')).join(':');
  const valid=utcOptions(birth.birthDate,time,birth.zone);
  for(const fold of valid.length===2?['earlier','later']:valid.length?['']:[]){
   possible.push(chart({...birth,birthTime:time,fold}).pillars);
  }
 }
 return possible;
}

for(const fixture of [
 {name:'spring clock gap',input:{birthDate:'2024-03-10',zone:'America/New_York'},date:'2024-04-20',scope:'daily',rule:'seasonal-meeting',count:1380},
 {name:'autumn repeated clock',input:{birthDate:'2024-11-03',zone:'America/New_York'},date:'2024-11-11',scope:'daily',rule:'three-harmony',count:1500},
 {name:'solar term and Late Rat on the same birth date',input:{birthDate:'1996-03-05',zone:'Asia/Seoul',dayRule:'late-rat'},date:'2024-08-18',scope:'concurrent',rule:'three-harmony',count:1440},
]){
 test('Attainable named sets agree with each timed input during '+fixture.name,()=>{
  const result=analyzeTimingLayers(fixture.input,{date:fixture.date,time:'12:00'});
  const projection=fixture.scope==='daily'?result.dailySolarGroups.wolun:result.longFlow.concurrentSolarGroups;
  const rule=projection.groups.find(g=>g.id===fixture.rule);
  assert.ok(rule?.namedPeriodNeeds);
  const candidates=knownChartsAtValidMinutes(fixture.input);
  assert.equal(candidates.length,fixture.count);
  const expected=new Set();
  for(const candidate of candidates){
   const signs=new Set(Object.values(candidate).map(p=>p.branch));
   const missing=rule.signs.filter(sign=>!signs.has(sign));
   const required=Object.entries(projection.observed).filter(([,sign])=>missing.includes(sign)).map(([level])=>level);
   assert.equal(required.length,missing.length);
   expected.add(required.join('/'));
  }
  assert.deepEqual(new Set(rule.namedPeriodNeeds.map(set=>set.join('/'))),expected);
 });
}
