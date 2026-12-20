import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers,comparePersonalTimingObservations} from './timing-analysis.mjs';

const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone};
const at=date=>({date,time:'12:00',zone});
const earlier=at('2025-04-03'),later=at('2025-04-05');
const sources=(r,f,slot)=>r.factors.find(x=>x.id===f).background.find(x=>x.level==='wolun'&&x.slot===slot);

test('the same monthly role reaches a different natal branch under each integrated question',()=>{
 const comparison=comparePersonalTimingObservations(birth,earlier,later);
 const expected=[
  ['career-transition','new-requirements','month','Myo',['six-harm']],
  ['resource-commitment','fixed-obligations','day','O',[]],
  ['family-boundaries','expectations','year','Sul',['six-clash']],
 ];
 for(const [id,factor,position,branch,rules] of expected){
  const {before,after,changes}=comparison.questionReadings[id];
  assert.equal(changes.status,'comparable');
  assert.deepEqual(after.natal.questionAnchor,{position,branch});
  assert.equal(sources(before,factor,'visible'),undefined);
  const source=sources(after,factor,'visible');
  assert.equal(source.roleId,'seven-killings');
  assert.deepEqual(source.branchContext.rules.map(r=>r.id),rules);
  assert.deepEqual(changes.factors.find(x=>x.id===factor).background.slotChanges,[{level:'wolun',slot:'visible',status:'appeared'}]);
 }
 assert.equal(comparison.careerReading.after,comparison.questionReadings['career-transition'].after);
});

test('the same principal monthly role is support or a condition depending on the question',()=>{
 const plain=analyzeTimingLayers(birth,later,{direction:'reverse'});
 const career=sources(plain.questionReadings['career-transition'],'resources-for-transition','principal');
 const resource=sources(plain.questionReadings['resource-commitment'],'resource-allocation','principal');
 assert.equal(career.roleId,resource.roleId);
 assert.equal(career.lane,'caution');
 assert.equal(resource.lane,'lead');
 for(const view of Object.values(plain.questionReadings)){
  assert.equal(view.coverage[0].status,'checked');
  assert.equal(view.natal.dayStem,'Gap');
 }
 const untimed=analyzeTimingLayers({...birth,birthTime:''},later);
 for(const view of Object.values(untimed.questionReadings)){
  assert.ok(!view.natal.roles.some(x=>x.position==='hour'));
  assert.equal(view.natal.coverage.find(x=>x.position==='hour').status,'unconfirmed');
 }
});
