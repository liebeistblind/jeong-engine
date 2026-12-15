import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';

const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',daeunSex:'male'};
const at=date=>({date});
const rule={direction:'birth-rule'};
const available={state:'available',reason:null};
const outside=reason=>({state:'outside-modeled-period',reason});

test('The same birth rule distinguishes before birth, before the first decade, and the active period',()=>{
 const early=compare(birth,at('1994-03-17'),at('1994-03-19'),rule);
 assert.deepEqual(early.layers.daeun.periodCoverage,{before:outside('before-birth'),after:outside('before-first')});
 const crossing=compare(birth,at('1994-03-19'),at('2024-07-05'),rule);
 assert.deepEqual(crossing.layers.daeun.periodCoverage,{before:outside('before-first'),after:available});
 assert.equal(crossing.layers.daeun.beforePillar,null);
 assert.ok(crossing.layers.daeun.afterPillar);
 assert.equal(crossing.layers.daeun.intervalStatus,'withheld');
 assert.equal(crossing.layers.daeun.slots.visible.status,'withheld');
 assert.deepEqual(crossing.layers.seun.periodCoverage,{before:available,after:available});
});
test('Leaving modeled coverage does not reuse the last decade as an active period',()=>{
 const result=compare(birth,at('2024-07-05'),at('2099-11-01'),{direction:'reverse'});
 assert.deepEqual(result.layers.daeun.periodCoverage,{before:available,after:outside('after-coverage')});
 assert.equal(result.layers.daeun.afterPillar,null);
});
test('Missing clock, unresolved year rule and an unselected direction remain three distinct reasons',()=>{
 const first=at('2024-07-05'),later=at('2024-07-07');
 const without=compare(birth,first,later);
 assert.deepEqual(without.layers.daeun.periodCoverage.before,{state:'not-selected',reason:'not-selected'});
 const unknown=compare({...birth,birthTime:''},first,later,rule);
 assert.deepEqual(unknown.layers.daeun.periodCoverage.before,{state:'unresolved',reason:'birth-time-required'});
 const ipchun=compare({...birth,birthDate:'2024-02-04',birthTime:''},first,later,rule);
 assert.deepEqual(ipchun.layers.daeun.periodCoverage.before,{state:'unresolved',reason:'birth-rule-unresolved'});
 const noConfirmedDay=compare({...birth,birthTime:'',dayRule:'late-rat'},first,later);
 assert.deepEqual(noConfirmedDay.layers.ilun.periodCoverage.before,available);
 assert.equal(noConfirmedDay.layers.ilun.slots.visible.status,'withheld');
});
