import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
import {conditionalLifeQuestionAgreement as shared} from './timing-question-occupied-evidence.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-18',birthTime:'',zone,dayRule:'late-rat'};
const first={date:'2025-02-01',time:'01:00',zone},last={date:'2025-02-18',time:'18:00',zone};
test('long checked solar spans retain only each feasible Day Stem, without any Daeun or Ilun',()=>{
 const result=compare(birth,first,last),view=result.conditionalLongSolarTiming;
 assert.equal(result.ilunBetween.reason,'span-too-long');
 assert.equal(result.conditionalShortTiming,null);assert.equal(view.scope,'solar-only');
 assert.equal(result.occupiedLongLifeQuestions.length,0);
 assert.deepEqual(view.alternatives.map(x=>x.dayStem),['Gye','Gap']);
 for(const [i,time] of ['22:59','23:01'].entries()){
  const direct=compare({...birth,birthTime:time},first,last).occupiedLongLifeQuestions;
  for(const row of view.alternatives[i].questions){
   const other=direct.find(x=>x.id===row.id);
   assert.deepEqual(row.spans,other.spans);assert.deepEqual(row.factors,other.factors);
  }
 }
 const scope=shared(view.alternatives,'creative-project',{scope:'year-month'});
 assert.deepEqual(scope.scope,['seun','wolun']);
 const schedule=scope.factors.find(f=>f.id==='schedule-obligations');
 assert.equal(schedule.someMs,1530000000);
 for(const row of schedule.intervals)assert.deepEqual(row.byStem.map(s=>[s.dayStem,s.state]),[['Gye','observed'],['Gap','not-observed']]);
});
test('custom correction, confirmed stem, short duration and missing observation time are not long civil alternatives',()=>{
 assert.equal(compare({...birth,birthLongitude:'127.5'},first,last).conditionalLongSolarTiming,null);
 assert.equal(compare({...birth,birthTime:'22:59'},first,last).conditionalLongSolarTiming,null);
 assert.equal(compare(birth,first,{...first,time:'03:00'}).conditionalLongSolarTiming,null);
 assert.equal(compare(birth,{...first,time:''},last).conditionalLongSolarTiming,null);
});
