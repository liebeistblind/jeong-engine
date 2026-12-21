import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';
import {compareObservedBranchRoutes} from './timing-branch-route-change.mjs';
import {natalClockCoverageFor,chart as natalChart} from './index.mjs';

const water=view=>view.groups.find(x=>x.signs.toSorted().join('/')==='Ja/Jin/Sin');
const level=route=>route.map(x=>x.level);
const known=[{position:'year',sign:'Ja'}];
const candidates=[{year:{branch:'Ja'},month:{branch:'Myo'},day:{branch:'Sa'},hour:{branch:'O'}}];

test('actual two-date Timing preserves the annual/month route when a daily alternative disappears',()=>{
 const zone='Asia/Seoul';
 const birth={birthDate:'1996-03-18',birthTime:'10:10',zone};
 const at=date=>({date,time:'12:00',zone});
 const r=comparePersonalTimingObservations(birth,at('2012-08-11'),at('2012-08-12'));
 const [result]=water(r.branchRoutesAcrossObservations).routesInSameCandidate;
 assert.equal(result.status,'retained-with-changed-alternatives');
 assert.deepEqual(result.retained.map(level),[['seun','wolun']]);
 assert.deepEqual(result.beforeOnly.map(level),[['wolun','ilun']]);
 assert.deepEqual(result.beforeUnresolved,[]);
});

test('when a recorded alternate period is missing later, the retained route is not marked lost',()=>{
 const view=compareObservedBranchRoutes(known,candidates,{daeun:'Sin',seun:'Sin',wolun:'Jin'},{seun:'Sin',wolun:'Jin'});
 const [result]=water(view).routesInSameCandidate;
 assert.equal(result.status,'retained-with-incomplete-comparison');
 assert.deepEqual(result.retained.map(level),[['seun','wolun']]);
 assert.deepEqual(result.beforeOnly,[]);
 assert.deepEqual(result.beforeUnresolved.map(level),[['daeun','wolun']]);
});

test('a known changed branch rejects a route even if another of its required levels is unobserved',()=>{
 const view=compareObservedBranchRoutes(known,candidates,{daeun:'Sin',wolun:'Jin',ilun:'Sin'},{seun:'Sin',ilun:'Jin'});
 const [result]=water(view).routesInSameCandidate;
 assert.equal(result.status,'no-shared-assignment-with-incomplete-comparison');
 assert.deepEqual(result.beforeOnly.map(level),[['wolun','ilun']]);
 assert.deepEqual(result.beforeUnresolved.map(level),[['daeun','wolun']]);
});
test('one fixed birth chart supports the same group while year and month supply opposite branches',()=>{
 const zone='Asia/Seoul',birth={birthDate:'1996-03-18',birthTime:'10:10',zone};
 const at=date=>({date,time:'12:00',zone});
 const view=comparePersonalTimingObservations(birth,at('2012-08-12'),at('2016-04-10')).branchRoutesAcrossObservations;
 const group=water(view),[row]=group.routesInSameCandidate;
 assert.equal(group.jointCoverage.joint,true);
 assert.equal(row.status,'different-checked-assignments');
 assert.deepEqual(row.retained,[]);
 assert.deepEqual(row.beforeOnly,[[{level:'seun',sign:'Jin'},{level:'wolun',sign:'Sin'}]]);
 assert.deepEqual(row.afterOnly,[[{level:'seun',sign:'Sin'},{level:'wolun',sign:'Jin'}]]);
 assert.deepEqual(row.beforeUnresolved,[]);
 assert.deepEqual(row.afterUnresolved,[]);
});


test('one feasible hour retains a monthly route while eleven use different checked sources',()=>{
 const zone='Asia/Seoul',birth={birthDate:'1996-03-18',birthTime:'',zone,dayRule:'midnight'};
 const at=date=>({date,time:'12:00',zone,dayRule:'midnight'});
 const compare=(a,b)=>run(a,b).branchRoutesAcrossObservations;
 const run=(a,b)=>comparePersonalTimingObservations(birth,at(a),at(b));
 const view=compare('2012-08-12','2016-08-14'),group=water(view);
 assert.deepEqual(group.mixedRouteCoverage,{total:12,retained:1,different:11,incomplete:0,outsideComparison:0});
 assert.deepEqual(group.mixedRouteWitnesses,[
  {status:'retained',chart:{year:'Byeong Ja',month:'Sin Myo',day:'Gap In',hour:'Mu Jin'},
   before:[{level:'wolun',sign:'Sin'}],after:[{level:'wolun',sign:'Sin'}]},
  {status:'different',chart:{year:'Byeong Ja',month:'Sin Myo',day:'Gap In',hour:'Im Sin'},
   before:[{level:'seun',sign:'Jin'}],after:[{level:'ilun',sign:'Jin'}]},
 ]);
 assert.deepEqual(group.routesInSameCandidate.find(row=>row.retained.length).retained,[[{level:'wolun',sign:'Sin'}]]);
 const fixed=Object.entries(natalChart(birth).pillars).flatMap(([position,p])=>p?.branch?[{position,sign:p.branch}]:[]);
 const charts=natalClockCoverageFor(birth).charts;
 const shifted=compareObservedBranchRoutes(fixed,[...charts.toReversed(),charts[0]],view.before.available,view.after.available);
 assert.deepEqual(water(shifted).mixedRouteCoverage,group.mixedRouteCoverage);
 assert.deepEqual(water(shifted).mixedRouteWitnesses,group.mixedRouteWitnesses);
 const reverse=water(compareObservedBranchRoutes(fixed,charts,view.after.available,view.before.available));
 assert.deepEqual(reverse.mixedRouteWitnesses,group.mixedRouteWitnesses.map(({before,after,...rest})=>({...rest,before:after,after:before})));
 assert.deepEqual(water(compareObservedBranchRoutes(fixed,charts,view.after.available,view.before.available)).mixedRouteCoverage,group.mixedRouteCoverage);
 assert.equal(water(compare('2012-08-11','2012-08-12')).mixedRouteCoverage,undefined);
 assert.equal(water(compare('2025-03-12','2025-03-16')).mixedRouteCoverage,undefined);
});
