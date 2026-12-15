import assert from 'node:assert/strict';
import {test} from 'node:test';
import {relationshipTimingContext as context,compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';

const birth=(birthDate,daeunSex,birthTime='10:10')=>({birthDate,daeunSex,birthTime,zone:'Asia/Seoul'});
const cue={aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination'};
const when=date=>({date,zone:'Asia/Seoul'});
const observation=when('2024-07-15');
const a=birth('1994-03-09','male'),b=birth('1994-03-25','female');

test('Two birth-rule requests resolve separately and reproduce the two explicit directions',()=>{
 const auto=context(a,b,{...cue,observation,daeunDirections:{a:'birth-rule',b:'birth-rule'}});
 const manual=context(a,b,{...cue,observation,daeunDirections:{a:'forward',b:'reverse'}});
 for(const side of ['a','b']){
  const {directionBasis,...period}=auto.layers.daeun.periods[side];
  assert.equal(directionBasis.sexRule,side==='a'?'male':'female');
  assert.deepEqual(period,manual.layers.daeun.periods[side]);
  assert.deepEqual(auto.layers.daeun[side],manual.layers.daeun[side]);
 }
 const one=context(a,b,{...cue,observation,daeunDirections:{b:'birth-rule'}});
 assert.equal(one.layers.daeun.periods.a.status,'direction-not-selected');
 assert.equal(one.layers.daeun.periods.b.direction,'reverse');
 assert.deepEqual(one.layers.ilun,auto.layers.ilun);
});

test('A birth-year cutover can withhold one active decade without changing the other one',()=>{
 const ambiguous=birth('2024-02-04','male','');
 const report=compare(ambiguous,a,{...cue,first:when('2024-07-09'),second:observation,daeunDirections:{a:'birth-rule',b:'forward'}});
 for(const clock of ['before','after']){
  const layer=report.layers.daeun.periods[clock];
  assert.equal(layer.a.status,'birth-rule-unresolved');
  assert.equal(layer.a.pillar,null);
  assert.deepEqual(layer.a.directionBasis.alternatives.map(v=>v.direction),['reverse','forward']);
  assert.equal(layer.b.status,'active');
  assert.equal(layer.b.directionBasis,undefined);
 }
 assert.equal(report.layers.daeun.coverage,'partial');
 assert.equal(report.layers.ilun.coverage,'compared');
});
