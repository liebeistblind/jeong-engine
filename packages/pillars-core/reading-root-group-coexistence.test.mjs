import assert from 'node:assert/strict';
import test from 'node:test';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';
import {recurringRootGroupRoutes} from './reading-root-group-recurrence.mjs';

const zone='Asia/Seoul',dayRule='midnight',h=3600000;
const birth={birthDate:'1994-03-09',birthTime:'10:10',zone,dayRule};
const t=date=>({date,time:'00:00',zone});
const paired=(date,next,factor,role,chart=birth)=>comparePersonalTimingObservations(chart,t(date),t(next))
 .questionReadings['career-transition'].timeline.roleRecurrence.factors.find(r=>r.factor===factor)
 .intervals.flatMap(span=>span.shared.filter(row=>row.roleId===role).flatMap(row=>row.rootGroups.pairings
  .map(pair=>({duration:span.elapsedMs,pair}))));

test('a single monthly branch can serve two fully formed patterns attached to separate roots',()=>{
 const results=paired('2025-02-08','2025-02-09','resources-for-transition','indirect-wealth');
 assert.equal(results.reduce((sum,x)=>sum+x.duration,0),24*h);
 for(const {pair} of results){
  assert.deepEqual(pair.grouping.signs,['In','O','Sul']);
  assert.deepEqual(pair.tension.signs,['In','Sa','Sin']);
  assert.deepEqual(pair.groupingRoots.map(x=>x.position),['year']);
  assert.deepEqual(pair.tensionRoots.map(x=>x.position),['hour']);
  assert.deepEqual(pair.sharedRoots,[]);
  assert.equal(pair.jointBasis,'shared-source-in-every-route');
  assert.deepEqual(pair.sharedSources,[{level:'wolun',sign:'In'}]);
 }
 assert.equal(paired('2025-02-18','2025-02-19','resources-for-transition','indirect-wealth').length,0);
 assert.equal(paired('2025-02-08','2025-02-09','resources-for-transition','indirect-wealth',{...birth,birthTime:''}).length,0);
});

test('sharing the same natal root does not imply sharing the same period sources',()=>{
 const results=paired('2027-02-27','2027-02-28','transferable-output','hurting-officer');
 assert.deepEqual(results.map(row=>row.duration),[24*h,24*h]);
 const harmony=results.find(row=>row.pair.grouping.id==='three-harmony').pair;
 const season=results.find(row=>row.pair.grouping.id==='seasonal-meeting').pair;
 assert.deepEqual(harmony.grouping.signs,['In','O','Sul']);
 assert.deepEqual(harmony.tension.signs,['Chuk','Sul','Mi']);
 assert.deepEqual(harmony.sharedRoots.map(x=>[x.position,x.branch]),[['year','Sul']]);
 assert.equal(harmony.jointBasis,'distinct-checked-sources');
 assert.deepEqual(harmony.sharedSources,[]);
 assert.deepEqual(season.sharedRoots,[]);
 assert.equal(season.jointBasis,'shared-source-in-every-route');
 assert.deepEqual(season.sharedSources,[{level:'seun',sign:'Mi'}]);
});

test('alternative sources can overlap on some occupied routes without being required for both',()=>{
 const natal=[['year','Sul'],['month','Myo'],['day','O'],['hour','Sa']].map(([position,branch])=>({position,branch}));
 const options={seun:'Mu Sin',wolun:'Mu In',ilun:'Mu In'};
 const roots=[natal[0],natal[3]].map(x=>({...x,roles:['carryover']}));
 const {pairings}=recurringRootGroupRoutes({positions:natal},roots,options);
 assert.equal(pairings.length,1);
 assert.equal(pairings[0].jointBasis,'shared-source-in-some-routes');
 assert.deepEqual(pairings[0].sharedSources,[{level:'wolun',sign:'In'},{level:'ilun',sign:'In'}]);
});

test('the same real natal fixture has two calendar providers for the shared branch on a later date',()=>{
 const results=paired('2028-02-23','2028-02-24','resources-for-transition','indirect-wealth');
 const match=results.find(row=>row.pair.grouping.id==='three-harmony');
 assert.equal(match.duration,24*h);
 assert.equal(match.pair.jointBasis,'shared-source-in-some-routes');
 assert.deepEqual(match.pair.sharedSources,[{level:'wolun',sign:'In'},{level:'ilun',sign:'In'}]);
});
