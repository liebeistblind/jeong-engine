import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers,comparePersonalTimingObservations} from './timing-analysis.mjs';
import {workedTimingExample} from './worked-calendar-examples.mjs';
import {compareLifeQuestions} from './timing-life-questions.mjs';
const zone='Asia/Seoul',dayRule='midnight',birth={birthDate:'1994-03-09',birthTime:'10:10',zone,dayRule};
const at=(date,time='12:00')=>({date,time,zone,dayRule}), a=at('2025-03-23'),b=at('2025-04-05');
const id='career-transition',factor='new-requirements';
const select=rows=>rows.find(row=>row.id===id).endpointPeriodBasisChanges?.find(row=>row.factor===factor);
const shape=x=>[x.level,x.slot,x.stem,x.roleId,x.dayStem];
const read=x=>analyzeTimingLayers(birth,x).lifeQuestions;
test('the same scoped work factor has different exact roles and occurs in different periods',()=>{
 const p=comparePersonalTimingObservations(birth,a,b).lifeQuestionChanges;
 const hit=select(p);
 assert.deepEqual(hit.scope,['seun','wolun','ilun']);
 assert.deepEqual([shape(hit.before),shape(hit.after)],[
  ['ilun','visible','Sin','direct-officer','Gap'],['wolun','visible','Gyeong','seven-killings','Gap']]);
 assert.equal(p.find(x=>x.id===id).endpointPeriodShifts?.some(x=>x.factor===factor)??false,false);
 const reverse=select(compareLifeQuestions(read(b),read(a),{compareEndpointPeriods:true}));
 assert.deepEqual([shape(reverse.before),shape(reverse.after)],[shape(hit.after),shape(hit.before)]);
});
test('identical evidence, duplicate occurrences or unresolved observations cannot establish a changed-basis row',()=>{
 assert.equal(select(comparePersonalTimingObservations(birth,at('2025-03-22'),b).lifeQuestionChanges),undefined);
 assert.equal(select(comparePersonalTimingObservations(birth,a,at('2025-04-11')).lifeQuestionChanges),undefined);
 assert.equal(select(comparePersonalTimingObservations(birth,a,at(b.date,'')).lifeQuestionChanges),undefined);
 const partial=structuredClone(read(b));
 partial.find(r=>r.id===id).byLevel.find(r=>r.level==='seun').checkedSlots=['visible'];
 assert.equal(select(compareLifeQuestions(read(a),partial,{compareEndpointPeriods:true})),undefined);
});


test('the work lesson restores fixed observations and independently verifies the same endpoint question',()=>{
 const key='timing-work-role-basis';
 const fixture=workedTimingExample('?example='+key+'&birthDate=1900-01-01&comparisonDate=2090-01-01');
 assert.equal(workedTimingExample('?example='+key+'&example='+key),null);
 const {birthDate,birthTime,zone,dayRule,observationDate,observationTime,comparisonDate,comparisonTime}=fixture;
 assert.deepEqual({birthDate,birthTime,zone,dayRule},birth);
 assert.deepEqual([observationDate,observationTime,comparisonDate,comparisonTime],['2025-03-23','12:00','2025-04-05','12:00']);
 const changed=select(comparePersonalTimingObservations(birth,at(observationDate,observationTime),at(comparisonDate,comparisonTime)).lifeQuestionChanges);
 assert.deepEqual([shape(changed.before),shape(changed.after)],[['ilun','visible','Sin','direct-officer','Gap'],['wolun','visible','Gyeong','seven-killings','Gap']]);
});
