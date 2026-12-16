import test from 'node:test';
import assert from 'node:assert/strict';
import {workedTimingExample} from './worked-calendar-examples.mjs';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';

test('an allowlisted two-date example loads an unknown clock and never uses personal fields from the URL',()=>{
 const view=workedTimingExample('?example=timing-shared-uncertain-branch-route&birthDate=2000-01-02&birthTime=11:20');
 assert.equal(view.birthDate,'1996-03-18');
 assert.equal(view.birthTime,'');
 assert.equal(view.explicitUnknownTime,true);
 assert.equal(view.direction,'');
 assert.equal(workedTimingExample('?example=timing-shared-uncertain-branch-route&example=timing-personal-march-18'),null);
 const birth={birthDate:view.birthDate,birthTime:view.birthTime,zone:view.zone,dayRule:view.dayRule};
 const first={date:view.observationDate,time:view.observationTime,zone:view.observationZone};
 const second={date:view.comparisonDate,time:view.comparisonTime,zone:view.observationZone};
 const result=comparePersonalTimingObservations(birth,first,second,{direction:view.direction});
 const group=result.branchRoutesAcrossObservations.groups.find(r=>r.signs.toSorted().join('/')==='Ja/Jin/Sin');
 assert.equal(group.jointCoverage.eachButSeparate,true);
 assert.equal(group.jointCoverage.joint,false);
});