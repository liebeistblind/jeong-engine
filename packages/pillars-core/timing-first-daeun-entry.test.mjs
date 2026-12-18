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
