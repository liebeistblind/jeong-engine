
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeTimingLayers} from './timing-analysis.mjs';
const birth={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul',daeunSex:'male'};
const settings={direction:'birth-rule'};
const when={date:'2026-03-18',time:'12:00'};
const pick=r=>r.recurring.find(row=>row.position==='day'&&row.axis==='branch'&&row.id==='six-clash');
test('The active decade participates in longer-flow evidence without choosing a reference',()=>{
 const {longFlow}=analyzeTimingLayers(birth,when,settings);
 assert.deepEqual(longFlow.available,['seun','wolun']);
 assert.deepEqual(longFlow.atObservation.available,['daeun','seun','wolun']);
 assert.equal(longFlow.atObservation.decade.pillar,'Mu O');
 assert.equal(longFlow.atObservation.decade.order,3);
 assert.deepEqual(pick(longFlow.atObservation).evidence,[{observed:'O',levels:['daeun','seun']}]);
 assert.equal(pick(longFlow),undefined);
});
test('An unrelated reference neither replaces the observed decade nor changes its recurrence',()=>{
 const observed=analyzeTimingLayers(birth,when,settings).longFlow.atObservation;
 const chosen=analyzeTimingLayers(birth,when,{...settings,order:1});
 assert.equal(chosen.layers.daeun.pillar.pillar,'Byeong Jin');
 assert.deepEqual(chosen.longFlow.atObservation,observed);
 for(const [options,input,status] of [[{},birth,'not-selected'],[settings,{...birth,birthTime:''},'birth-time-required']]){
  const view=analyzeTimingLayers(input,when,options).longFlow.atObservation;
  assert.equal(view.decade.pillar,null);
  assert.equal(view.decade.status,status);
  assert.deepEqual(view.available,['seun','wolun']);
 }
});
