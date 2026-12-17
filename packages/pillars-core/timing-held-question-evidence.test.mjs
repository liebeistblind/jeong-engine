import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
import {coexistingQuestionFactors as coexist} from './timing-question-occupied-evidence.mjs';
import {hiddenStemsFor} from './index.mjs';

const zone='Asia/Seoul', birth={birthDate:'1994-03-09',birthTime:'10:10',zone}, at=time=>({date:'2025-04-05',time,zone});
const report=r=>r.occupiedLifeQuestions.find(q=>q.id==='creative-project');
const check=q=>coexist(q,'tools-and-learning','schedule-obligations').coverage;
const h=3600000;

test('a verified held hour keeps exact known evidence with the omitted decade unresolved',()=>{
 const view=compare(birth,at('12:00'),at('13:00'),{});
 const q=report(view),c=check(q);
 assert.equal(view.jointPersonalPath,null);
 assert.deepEqual(view.solarPathBetween.events,[]);
 assert.deepEqual(view.ilunBetween.events,[]);
 assert.equal(q.held,true);
 assert.equal(q.scope,'without-daeun');
 assert.equal(q.spans.length,1);
 assert.deepEqual(c.focus,{observedMs:0,ruledOutMs:0,unresolvedMs:h});
 assert.deepEqual(c.check,{observedMs:h,ruledOutMs:0,unresolvedMs:0});
 assert.deepEqual(c.together,c.focus);
 assert.ok(hiddenStemsFor('Jin').some(({stem,role})=>stem==='Gye'&&role==='intermediate'));
 assert.ok(!q.factors.some(f=>f.role.stem==='Gye'));
});

test('a verified held decade can supply both factors without creating a timing event',()=>{
 const view=compare(birth,at('12:00'),at('13:00'),{direction:'reverse'});
 const q=report(view),c=check(q);
 assert.equal(view.daeunPathBetween.boundaries.length,0);
 assert.equal(q.held,true);assert.equal(q.status,'checked');
 assert.deepEqual(c.together,{observedMs:h,ruledOutMs:0,unresolvedMs:0});
 const role=q.factors.find(x=>x.role.id==='direct-resource');
 assert.deepEqual(role.origins,['daeun']);
});

test('no held report for a missing comparison time, zero interval or an unknown Day Stem',()=>{
 for(const view of [compare(birth,at('12:00'),at(''),{}),compare(birth,at('12:00'),at('12:00'),{}),
  compare({...birth,birthTime:'',dayRule:'late-rat'},at('12:00'),at('13:00'),{})]){
  assert.equal(report(view).held,undefined);
  assert.equal(report(view).status,'path-unavailable');
 }
});

const nyFold=fold=>({date:'2024-11-03',time:'01:30',zone:'America/New_York',fold});
const resources=view=>view.occupiedLifeQuestions.find(q=>q.id==='resource-commitment');

test('a repeated civil label retains an hour of combined evidence without a pillar cutover',()=>{
 const view=compare(birth,nyFold('earlier'),nyFold('later'),{});
 const q=resources(view);
 const c=coexist(q,'resource-allocation','fixed-obligations').coverage;
 assert.deepEqual(view.solarPathBetween.events,[]);
 assert.deepEqual(view.ilunBetween.events,[]);
 assert.equal(q.held,true);
 assert.equal(q.scope,'without-daeun');
 assert.equal(q.spans.length,1);
 for(const k of ['focus','check','together']){
  assert.deepEqual(c[k],{observedMs:h,ruledOutMs:0,unresolvedMs:0});
 }
});

test('the same repeated occurrence has no held support, reversed or unselected occurrences are rejected',()=>{
 const same=resources(compare(birth,nyFold('earlier'),nyFold('earlier'),{}));
 assert.equal(same.held,undefined);
 assert.equal(same.status,'path-unavailable');
 assert.throws(()=>compare(birth,nyFold('later'),nyFold('earlier'),{}),/cannot precede/);
 assert.throws(()=>compare(birth,nyFold('earlier'),nyFold(''),{}),/occurred twice/);
});
