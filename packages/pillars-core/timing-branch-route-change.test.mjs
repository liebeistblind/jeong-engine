import test from 'node:test';
import assert from 'node:assert/strict';
import {compareObservedBranchRoutes} from './timing-branch-route-change.mjs';
const known=[{position:'year',sign:'Ja'}];
const chart=hour=>({year:{branch:'Ja'},month:{branch:'Myo'},day:{branch:'Sa'},hour:{branch:hour}});
const water=view=>view.groups.find(x=>x.signs.toSorted().join('/')==='Ja/Jin/Sin');

test('same group may use new layers; observed sign repeated on another layer does not add a requirement',()=>{
 const result=compareObservedBranchRoutes(known,[chart('O')],{daeun:'Sin',seun:'Jin'},{seun:'Jin',wolun:'Sin',ilun:'Sin'});
 const row=water(result);
 assert.equal(row.comparison,'available-routes-changed');
 assert.deepEqual(row.before[0].routes.map(r=>r.map(x=>x.level)),[['daeun','seun']]);
 assert.deepEqual(row.after[0].routes.map(r=>r.map(x=>x.level)),[['seun','wolun'],['seun','ilun']]);
 assert.deepEqual(result.after.missingLevels,['daeun']);
});

test('coverage change in feasible natal alternatives is distinct from a new layer',()=>{
 const result=compareObservedBranchRoutes(known,[chart('Sin'),chart('Jin'),chart('O')],{seun:'Jin',wolun:'Sin'},{seun:'Jin'});
 assert.equal(water(result).comparison,'coverage-changed');
 assert.deepEqual(water(result).after.map(x=>x.status),['observed-routes','not-established']);
});

test('unlisted list side does not negate the natal pattern or manufacture observed evidence',()=>{
 const result=compareObservedBranchRoutes(known,[chart('Sin')],{seun:'Jin'},{});
 const row=water(result);
 assert.equal(row.comparison,'listed-only-before');
 assert.equal(row.after,null);
 assert.deepEqual(result.after.missingLevels,['daeun','seun','wolun','ilun']);
 assert.equal(compareObservedBranchRoutes(known,[],{seun:'Jin'},{seun:'Jin'}).status,'withheld');
});
test('two separately possible interruptions cannot imply a shared route for one unknown birth chart',()=>{
 const result=compareObservedBranchRoutes(known,[chart('Sin'),chart('Jin'),chart('Sin')],{seun:'Jin'},{seun:'Sin'});
 const row=water(result);
 assert.equal(row.jointCoverage.joint,false);
 assert.equal(row.jointCoverage.eachButSeparate,true);
 assert.deepEqual(row.jointCoverage.possible,[
  {before:'observed-routes',after:'not-established'},
  {before:'not-established',after:'observed-routes'},
 ]);
});

test('actual Seoul observations match separate feasible birth clocks, never one shared birth chart',async()=>{
 const {analyzeTimingLayers}=await import('./timing-analysis.mjs');
 const {natalClockCoverageFor,chart:natalChart}=await import('./index.mjs');
 const birth={birthDate:'1996-03-18',birthTime:'',zone:'Asia/Seoul'};
 const base=natalChart(birth);
 assert.equal(base.pillars.hour,null);
 const fixed=Object.entries(base.pillars).flatMap(([position,p])=>p?.branch?[{position,sign:p.branch}]:[]);
 const candidates=natalClockCoverageFor(birth).charts;
 const [before,after]=['2025-03-12','2025-03-16'].map(date=>analyzeTimingLayers(birth,{date,time:'12:00'}).longFlow.observedBranchRoutes.available);
 assert.equal(before.ilun,'Jin');
 assert.equal(after.ilun,'Sin');
 const row=water(compareObservedBranchRoutes(fixed,candidates,before,after));
 assert.equal(row.jointCoverage.eachButSeparate,true);
 assert.equal(row.jointCoverage.joint,false);
 assert.ok(row.jointCoverage.possible.every(x=>x.before!=='already-natal'&&x.after!=='already-natal'));
});
