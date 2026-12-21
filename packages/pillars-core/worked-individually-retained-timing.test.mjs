import test from 'node:test';
import assert from 'node:assert/strict';
import {workedTimingExample} from './worked-calendar-examples.mjs';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';
test('the retained-by-chart example is fictional and cannot have its inputs set by query parameters',()=>{
 const example=workedTimingExample('?example=timing-retained-by-chart&birthDate=2000-01-01&birthTime=18:00&observationDate=2024-01-01');
 assert.ok(Object.isFrozen(example));
 assert.deepEqual([example.birthDate,example.birthTime,example.explicitUnknownTime,example.zone,example.direction],['1996-03-18','',true,'Asia/Seoul','skip']);
 assert.equal(workedTimingExample('?example=timing-retained-by-chart&example=timing-four-periods'),null);
 const {birthDate,birthTime,zone,dayRule,observationZone,direction}=example;
 const at=(date,time)=>({date,time,zone:observationZone,dayRule});
 const checked=comparePersonalTimingObservations({birthDate,birthTime,zone,dayRule},
  at(example.observationDate,example.observationTime),at(example.comparisonDate,example.comparisonTime),{direction:direction==='skip'?'':direction});
 const group=checked.branchRoutesAcrossObservations.groups.find(g=>g.signs.toSorted().join('/')==='Ja/Jin/Sin');
 assert.deepEqual(group.individuallyRetainedRouteCoverage.examples.map(row=>[row.total,row.routes.map(x=>x.map(y=>y.level).join('/'))]),
  [[10,['seun/wolun']],[1,['seun']],[1,['wolun']]]);
});
