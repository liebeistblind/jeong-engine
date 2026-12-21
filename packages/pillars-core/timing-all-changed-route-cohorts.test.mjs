import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';
import {compareObservedBranchRoutes} from './timing-branch-route-change.mjs';
import {natalClockCoverageFor,chart as natalChart} from './index.mjs';
const water=view=>view.groups.find(x=>x.signs.toSorted().join('/')==='Ja/Jin/Sin');
const zone='Asia/Seoul',dayRule='midnight';
const birth={birthDate:'1996-03-18',birthTime:'',zone,dayRule};
const at=date=>({date,time:'12:00',zone,dayRule});
const route=parts=>parts.map(([level,sign])=>({level,sign}));
test('all feasible whole charts change checked routes, but the routes vary in three chart patterns',()=>{
  const view=comparePersonalTimingObservations(birth,at('2012-08-11'),at('2016-04-10')).branchRoutesAcrossObservations;
  const group=water(view), x=group.allChangedRouteCoverage;
  assert.equal(group.mixedRouteCoverage,undefined);
  assert.equal(x.total,12);
  assert.deepEqual(x.examples.map(e=>[e.total,e.chart.hour,e.before,e.after]),[
    [10,'Byeong In',route([['seun','Jin'],['wolun','Sin']]),route([['seun','Sin'],['wolun','Jin']])],
    [1,'Im Sin',route([['ilun','Jin']]),route([['wolun','Jin']])],
    [1,'Mu Jin',route([['wolun','Sin']]),route([['seun','Sin']])],
  ]);
  const fixed=Object.entries(natalChart(birth).pillars).flatMap(([position,p])=>p?.branch?[{position,sign:p.branch}]:[]);
  const charts=natalClockCoverageFor(birth).charts;
  const classify=(earlier,later,c=charts)=>water(compareObservedBranchRoutes(fixed,c,earlier,later)).allChangedRouteCoverage;
  assert.deepEqual(classify(view.before.available,view.after.available,[...charts.toReversed(),charts[0]]),x);
  assert.deepEqual(classify(view.after.available,view.before.available),{total:12,examples:x.examples.map(({before,after,...rest})=>({...rest,before:after,after:before}))});
  assert.equal(classify(view.before.available,view.after.available,[charts[0]]),undefined);
  assert.equal(classify(view.before.available,view.before.available),undefined);
  assert.equal(classify(view.before.available,{seun:'Sin'}),undefined);
});
