import assert from 'node:assert/strict';
import {test} from 'node:test';
import {daeunObservationPossibilities} from './index.mjs';
import {analyzeTimingLayers as analyze,comparePersonalTimingObservations as compare} from './timing-analysis.mjs';

const clock={date:'2024-07-07',zone:'Asia/Seoul'};
const chart=(birthDate,birthTime='10:10',daeunSex='male')=>({birthDate,birthTime,daeunSex,zone:'Asia/Seoul'});

test('The optional birth rule produces the observed decade of the matching explicit direction',()=>{
 for(const [date,sex,polarity,direction] of [
  ['1994-03-18','male','Yang','forward'],['1994-03-18','female','Yang','reverse'],
  ['1993-03-18','male','Yin','reverse'],['1993-03-18','female','Yin','forward'],
 ]){
  const birth=chart(date,'10:10',sex);
  const fromRule=analyze(birth,clock,{direction:'birth-rule',order:2});
  const manual=analyze(birth,clock,{direction,order:2});
  assert.equal(fromRule.layers.daeun.directionBasis.yearStemPolarity,polarity);
  assert.equal(fromRule.layers.daeun.direction,direction);
  assert.deepEqual(fromRule.layers.daeun.observationPeriod,manual.layers.daeun.observationPeriod);
  assert.deepEqual(fromRule.outlook.at.daeun,manual.outlook.at.daeun);
  assert.equal(manual.layers.daeun.directionBasis,undefined);
 }
 assert.equal(analyze(chart('1994-03-18'),clock).outlook.at.daeun.status,'not-selected');
 assert.throws(()=>analyze(chart('1994-03-18','10:10',''),clock,{direction:'birth-rule'}),/explicit traditional/);
});

test('An unknown birth clock keeps a common direction only as a rule result, not as an active decade',()=>{
 const missing=analyze(chart('1994-03-18',''),clock,{direction:'birth-rule'});
 assert.equal(missing.layers.daeun.direction,'forward');
 assert.equal(missing.layers.daeun.directionBasis.status,'resolved');
 assert.equal(missing.outlook.at.daeun.status,'birth-time-required');
 assert.equal(missing.layers.daeun.observationPeriod,null);
});

test('Ipchun can leave two possible directions without substituting either in the observation outputs',()=>{
 const unresolved=chart('2024-02-04','');
 const analysis=analyze(unresolved,clock,{direction:'birth-rule'});
 assert.equal(analysis.layers.daeun.direction,null);
 assert.equal(analysis.layers.daeun.status,'birth-rule-unresolved');
 assert.equal(analysis.outlook.at.daeun.status,'birth-rule-unresolved');
 assert.equal(analysis.daeunTransitions.status,'birth-rule-unresolved');
 assert.deepEqual(analysis.layers.daeun.directionBasis.alternatives.map(({condition,direction,yearStem})=>[condition,direction,yearStem]),
  [['before','reverse','Gye'],['on-or-after','forward','Gap']]);
 assert.throws(()=>analyze(unresolved,clock,{direction:'birth-rule',order:3}),/Resolve the birth month/);
 const compared=compare(unresolved,{date:'2024-07-05'},clock,{direction:'birth-rule'});
 assert.equal(compared.layers.daeun.periodStatus,'withheld');
 assert.equal(compared.branchGroupChanges.comparisons.decadeAndYear.coverage.later,'unavailable');
 assert.ok(compared.changedHorizons.includes('ilun'));
});


test('The birth-rule direction flips at the same Ipchun instant in Seoul and New York',()=>{
 const reviewed={date:'2040-04-01',zone:'Asia/Seoul'};
 const zones=[
  {zone:'Asia/Seoul',times:['17:26','17:27']},
  {zone:'America/New_York',times:['03:26','03:27']},
 ];
 const views=zones.map(({zone,times})=>times.map(birthTime=>
  analyze({...chart('2024-02-04',birthTime),zone},reviewed,{direction:'birth-rule'}).layers.daeun,
 ));
 for(const [earlier,later] of views){
  assert.equal(earlier.directionBasis.direction,'reverse');
  assert.equal(earlier.directionBasis.yearStem,'Gye');
  assert.equal(later.directionBasis.direction,'forward');
  assert.equal(later.directionBasis.yearStem,'Gap');
  assert.equal(earlier.observationPeriod.status,'active');
  assert.equal(later.observationPeriod.status,'active');
 }
 const result=period=>({sign:period.observationPeriod.pillar.pillar,window:period.observationWindow});
 assert.deepEqual(views[0].map(result),views[1].map(result));
});


test('An observation can check both birth-rule possibilities without confirming either one in Timing',()=>{
 const birth=chart('2024-02-04','');
 const options={direction:'birth-rule'};
 const assess=observation=>{
  const timing=analyze(birth,observation,options);
  assert.equal(timing.outlook.at.daeun.status,'birth-rule-unresolved');
  assert.equal(timing.layers.daeun.observationWindow,null);
  const candidates=daeunObservationPossibilities(birth,timing.observation.utc,options.direction);
  return {utc:timing.observation.utc,candidates};
 };
 const inSeoul=assess({date:'2034-01-01',time:'21:00',zone:'Asia/Seoul'});
 const inNewYork=assess({date:'2034-01-01',time:'07:00',zone:'America/New_York'});
 assert.equal(inSeoul.utc,'2034-01-01T12:00:00.000Z');
 assert.deepEqual(inSeoul,inNewYork);
 assert.deepEqual(inSeoul.candidates.options.map(x=>[x.direction,x.status]),[
  ['reverse','active'],['forward','before-first'],['forward','active'],
 ]);
 const later=assess({date:'2034-07-01',time:'21:00',zone:'Asia/Seoul'});
 assert.deepEqual(later.candidates.options.map(x=>[x.direction,x.status]),[['reverse','active'],['forward','active']]);
 for(const row of later.candidates.options){
  for(const {startUtc,endExclusiveUtc} of Object.values(row.windowLimits)){
   assert.ok(startUtc<=later.utc&&later.utc<endExclusiveUtc);
  }
 }
});
