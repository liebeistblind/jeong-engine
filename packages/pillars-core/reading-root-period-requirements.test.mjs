import assert from 'node:assert/strict';
import test from 'node:test';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';
import {recurringRootGroupRoutes} from './reading-root-group-recurrence.mjs';

const zone='Asia/Seoul', birth={birthDate:'1994-03-09',birthTime:'10:10',zone,dayRule:'midnight'};
const at=date=>({date,time:'00:00',zone});
const all=['seun','wolun','ilun'];
const evidence=(date,next,role,factor='resources-for-transition')=>{
 const comparison=comparePersonalTimingObservations(birth,at(date),at(next));
 const intervals=comparison.questionReadings['career-transition'].timeline.roleRecurrence.factors.find(r=>r.factor===factor).intervals;
 return intervals.flatMap(span=>span.shared.filter(x=>x.roleId===role).flatMap(x=>x.rootGroups.pairings))
  .find(p=>p.grouping.id==='three-harmony');
};

test('remove each occupied period separately: monthly branch serves both, daily branch is required only for punishment',()=>{
 const pair=evidence('2025-02-08','2025-02-09','indirect-wealth');
 assert.equal(pair.jointBasis,'shared-source-in-every-route');
 assert.deepEqual(pair.periodRequirements,{checkedLevels:all,minimal:[['wolun','ilun']],
  needed:[{level:'wolun',scope:'both'},{level:'ilun',scope:'tension'}]});
});

test('monthly and daily branches can replace one another but neither can replace the annual branch for punishment',()=>{
 const pair=evidence('2028-02-23','2028-02-24','indirect-wealth');
 assert.equal(pair.jointBasis,'shared-source-in-some-routes');
 assert.deepEqual(pair.periodRequirements,{checkedLevels:all,minimal:[['seun','wolun'],['seun','ilun']],
  needed:[{level:'seun',scope:'tension'}]});
});

test('each of two separate patterns retains its own indispensable sources despite sharing a natal root',()=>{
 const pair=evidence('2027-02-27','2027-02-28','hurting-officer','transferable-output');
 assert.equal(pair.jointBasis,'distinct-checked-sources');
 assert.deepEqual(pair.periodRequirements,{checkedLevels:all,minimal:[all],
  needed:[{level:'seun',scope:'tension'},{level:'wolun',scope:'grouping'},{level:'ilun',scope:'tension'}]});
});

test('an actually present personal decade can be an alternative, but incomplete natal branches do not establish necessity',()=>{
 const positions=[['year','Sul'],['month','Myo'],['day','O'],['hour','Sa']].map(([position,branch])=>({position,branch}));
 const roots=[positions[0],positions[3]];
 const named={daeun:'Mu In',seun:'Mu Sin',wolun:'Gap In',ilun:'Mu In'};
 const result=recurringRootGroupRoutes({positions},roots,named).pairings[0];
 assert.deepEqual(result.periodRequirements,{checkedLevels:['daeun',...all],
  minimal:[['daeun','seun'],['seun','wolun'],['seun','ilun']],needed:[{level:'seun',scope:'tension'}]});
 const partial=recurringRootGroupRoutes({positions:positions.filter(x=>x.position!=='month')},roots,named).pairings[0];
 assert.equal(partial.periodRequirements,undefined);
});
