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

test('the swapped-source lesson fixes one fictional birth and ignores arbitrary input from the URL',()=>{
 const ex=workedTimingExample('?example=timing-swapped-branch-route&birthDate=2000-01-02&birthTime=11:20');
 assert.equal(ex.birthDate,'1996-03-18');assert.equal(ex.birthTime,'10:10');
 assert.equal(ex.direction,'skip');
 assert.equal(workedTimingExample('?example=timing-swapped-branch-route&example=timing-four-periods'),null);
 const at=(date,time)=>({date,time,zone:ex.observationZone});
 const birth={birthDate:ex.birthDate,birthTime:ex.birthTime,zone:ex.zone,dayRule:ex.dayRule};
 const view=comparePersonalTimingObservations(birth,at(ex.observationDate,ex.observationTime),at(ex.comparisonDate,ex.comparisonTime));
 const group=view.branchRoutesAcrossObservations.groups.find(row=>row.signs.toSorted().join('/')==='Ja/Jin/Sin');
 assert.equal(group.jointCoverage.joint,true);
 assert.equal(group.routesInSameCandidate[0].status,'different-checked-assignments');
});
