import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';
import {compareObservedBranchRoutes} from './timing-branch-route-change.mjs';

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
