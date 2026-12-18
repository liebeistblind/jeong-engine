import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-27',birthTime:'10:10',zone};
const at=(date,time)=>({date,time,zone});
const a=at('1997-03-23','12:00'),b=at('1997-03-24','09:00');
const edge='1997-03-23T13:14:34.101Z';
const creative=rows=>rows.find(r=>r.id==='creative-project');
const forward={direction:'forward'};

test('known first Daeun start retains both early and late short role evidence',()=>{
 const v=compare(birth,a,b,forward),r=creative(v.occupiedLifeQuestions);
 assert.equal(v.daeunPathBetween,null);
 assert.equal(r.firstDaeunEntryUtc,edge);
 assert.deepEqual(r.spans.map(s=>[s.elapsedMs,s.unknown.map(x=>x.level)]),
  [[36874101,['daeun','daeun']],[6325899,[]],[32400000,[]]]);
 const roles=r.factors.find(x=>x.id==='schedule-obligations'&&x.origins.includes('daeun'));
 assert.equal(roles.elapsedMs,38725899);
 assert.deepEqual(roles.runs,[{startUtc:edge,endExclusiveUtc:'1997-03-24T00:00:00.000Z',elapsedMs:38725899}]);
 assert.equal(v.layers.daeun.periodCoverage.before.reason,'before-first');
 const inside=creative(compare(birth,at('1997-03-23','22:15'),b,forward).occupiedLifeQuestions);
 assert.ok(inside.factors.some(f=>f.originIntervals.some(x=>x.origins.some(o=>o.level==='daeun'))));
});

test('long comparison keeps solar evidence and never adds daily roles',()=>{
 const v=compare(birth,at('1997-03-08','12:00'),at('1997-04-21','12:00'),forward);
 const r=creative(v.occupiedLongLifeQuestions);
 assert.equal(r.firstDaeunEntryUtc,edge);
 assert.equal(r.scope,'without-ilun');
 assert.deepEqual(r.spans.map(s=>s.elapsedMs),[1332874101,1053702802,1415023097]);
 assert.deepEqual(r.spans.map(s=>s.unknown.map(x=>x.level)),[['daeun','daeun','ilun','ilun'],['ilun','ilun'],['ilun','ilun']]);
 assert.ok(r.factors.every(f=>!f.origins.includes('ilun')));
});

test('does not add a first entry without a known clock, explicit direction and later time',()=>{
 assert.equal(creative(compare({...birth,birthTime:''},a,b,forward).occupiedLifeQuestions).firstDaeunEntryUtc,undefined);
 assert.equal(creative(compare(birth,a,b,{}).occupiedLifeQuestions).firstDaeunEntryUtc,undefined);
 assert.equal(creative(compare(birth,a,{...b,time:''},forward).occupiedLifeQuestions).firstDaeunEntryUtc,undefined);
 assert.equal(creative(compare(birth,a,at('1997-03-23','21:00'),forward).occupiedLifeQuestions).firstDaeunEntryUtc,undefined);
});

test('last modeled Daeun stops at its exact end rather than borrowing a next decade',()=>{
 const bound='2097-03-22T19:14:34.101Z',first=at('2097-03-22','12:00'),last=at('2097-03-23','12:00');
 const v=compare(birth,first,last,forward),r=creative(v.occupiedLifeQuestions);
 assert.equal(v.daeunPathBetween,null);
 assert.equal(r.firstDaeunEntryUtc,undefined);
 assert.equal(r.lastDaeunCoverageUtc,bound);
 assert.deepEqual(r.spans.map(x=>[x.elapsedMs,x.unknown.map(y=>y.level)]),[[43200000,[]],[15274101,[]],[27925899,['daeun','daeun']]]);
 const resources=r.factors.find(x=>x.id==='project-resources'&&x.origins.includes('daeun'));
 assert.equal(resources.elapsedMs,86400000);
 const decade=resources.originIntervals.filter(x=>x.origins.some(o=>o.level==='daeun'));
 assert.equal(decade.at(-1).endExclusiveUtc,bound);
 assert.equal(resources.originIntervals.at(-1).origins.some(o=>o.level==='daeun'),false);
 const long=creative(compare(birth,at('2097-03-20','12:00'),at('2097-03-25','12:00'),forward).occupiedLongLifeQuestions);
 assert.equal(long.lastDaeunCoverageUtc,bound);
 assert.deepEqual(long.spans.map(r=>[r.elapsedMs,r.unknown.map(x=>x.level)]),
  [[231274101,['ilun','ilun']],[200725899,['daeun','daeun','ilun','ilun']]]);
 assert.equal(creative(compare(birth,first,{...last,time:''},forward).occupiedLifeQuestions).lastDaeunCoverageUtc,undefined);
});

test('named edge lessons set only fictional clocks and reproduce the verified coverage edges',async()=>{
 const {workedTimingExample}=await import('./worked-calendar-examples.mjs');
 for(const [key,column,bound] of [
  ['timing-first-modeled-decade','firstDaeunEntryUtc','1997-03-23T13:14:34.101Z'],
  ['timing-last-modeled-decade','lastDaeunCoverageUtc','2097-03-22T19:14:34.101Z'],
 ]){
  const ex=workedTimingExample('?example='+key+'&birthTime=18:00');
  assert.equal(ex.birthTime,'10:10');
  assert.equal(ex.lesson,'modeled-decade-edges');
  assert.equal(workedTimingExample('?example='+key+'&example='+key),null);
  const v=compare(ex,at(ex.observationDate,ex.observationTime),at(ex.comparisonDate,ex.comparisonTime),forward);
  assert.equal(creative(v.occupiedLifeQuestions)[column],bound);
 }
});
