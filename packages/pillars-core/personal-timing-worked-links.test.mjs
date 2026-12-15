import test from 'node:test';
import assert from 'node:assert/strict';
import {workedTimingExample} from './worked-calendar-examples.mjs';
import {compareFeasibleTimingRoleObservations,comparePersonalTimingObservations} from './timing-analysis.mjs';

const work=key=>workedTimingExample('?example=timing-personal-'+key);
const inputs=fixture=>{
 const birth={birthDate:fixture.birthDate,birthTime:fixture.birthTime,zone:fixture.zone,dayRule:fixture.dayRule};
 const first={date:fixture.observationDate,time:fixture.observationTime,zone:fixture.observationZone};
 const later={date:fixture.comparisonDate,time:fixture.comparisonTime,zone:fixture.observationZone};
 return {birth,first,later};
};

test('Two pinned practice births share the observation clocks but lead with different changes',()=>{
 const outcomes=['shared-capacity','support'];
 for(const [index,key] of ['march-18','march-19'].entries()){
  const fixture=work(key),{birth,first,later}=inputs(fixture);
  assert.equal(first.date,'2024-07-05');
  assert.equal(later.date,'2024-07-07');
  assert.equal(comparePersonalTimingObservations(birth,first,later,{direction:fixture.direction})
   .themes.find(row=>row.id===outcomes[index]).status,'only-after');
 }
});

test('The blank-clock lesson is conditional and ignores extra query data',()=>{
 const fixture=work('unknown-late-rat'),{birth,first,later}=inputs(fixture);
 assert.equal(fixture.birthTime,'');
 assert.deepEqual(compareFeasibleTimingRoleObservations(birth,first,later).options.map(x=>x.dayStem),['Gye','Gap']);
 assert.strictEqual(workedTimingExample('?example=timing-personal-unknown-late-rat&comparisonDate=2099-12-31'),fixture);
 assert.equal(workedTimingExample('?example=timing-personal-march-18&example=timing-personal-march-19'),null);
});
