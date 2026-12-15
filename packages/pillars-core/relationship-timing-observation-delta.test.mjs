import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';

const create=birthDate=>({birthDate,birthTime:'10:10',zone:'Asia/Seoul'});
const a=create('1994-03-09'),b=create('1994-03-25');
const obs=date=>({date,zone:'Asia/Seoul'});
const cue={aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination'};
const comparison={...cue,first:obs('2024-07-05'),second:obs('2024-07-09')};

test('The exact observed match can move from one person to the other without pairing different signs',()=>{
 const result=compare(a,b,comparison),swapped=compare(b,a,comparison);
 assert.deepEqual(result.layers.ilun.exactBothSides,{before:['b'],after:['a'],scope:'switches-confirmed-side'});
 assert.equal(result.layers.ilun.a.status,'exact-match-appeared');
 assert.equal(result.layers.ilun.b.status,'exact-match-ended');
 assert.deepEqual(swapped.layers.ilun.exactBothSides,{before:['a'],after:['b'],scope:'switches-confirmed-side'});
 assert.deepEqual(result.layers.ilun.a,swapped.layers.ilun.b);
 assert.deepEqual(result.layers.ilun.b,swapped.layers.ilun.a);
 assert.equal(result.layers.seun.exactBothSides.scope,'no-confirmed-switch');
});

test('No switch is inferred where one person did not select a decade',()=>{
 const view=compare(a,b,{...comparison,daeunDirections:{a:'reverse'}});
 assert.equal(view.layers.ilun.coverage,'compared');
 assert.equal(view.layers.daeun.coverage,'partial');
 assert.equal(view.layers.daeun.exactBothSides.scope,'not-fully-checked');
 assert.equal(view.layers.daeun.b.status,'withheld');
 assert.equal(view.layers.daeun.periods.after.b.status,'direction-not-selected');
});

test('The change from same label with other sign to exact sign is not marked as simple retention',()=>{
 const result=compare(a,b,{...comparison,first:obs('2024-07-01')});
 assert.equal(result.layers.ilun.a.before.status,'same-rule-different-sign');
 assert.equal(result.layers.ilun.a.after.status,'same-sign-and-rule');
 assert.equal(result.layers.ilun.a.status,'exact-match-appeared');
 assert.equal(result.layers.ilun.exactBothSides.scope,'no-confirmed-switch');
 assert.throws(()=>compare(a,b,{...comparison,first:comparison.second,second:comparison.first}),/earlier/);
});
