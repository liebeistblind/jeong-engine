import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';
import {compareObservedBranchRoutes} from './timing-branch-route-change.mjs';
import {natalClockCoverageFor,chart as natalChart} from './index.mjs';
const water=view=>view.groups.find(x=>x.signs.toSorted().join('/')==='Ja/Jin/Sin');
const zone='Asia/Seoul',dayRule='midnight';
const birth={birthDate:'1996-03-18',birthTime:'',zone,dayRule};
const at=date=>({date,time:'12:00',zone,dayRule});
const view=(a,b)=>comparePersonalTimingObservations(birth,at(a),at(b)).branchRoutesAcrossObservations;
test('every feasible chart retains a route but a single route is not confirmed across all charts',()=>{
 const result=view('2012-08-12','2012-08-13'),group=water(result);
 const proof=group.individuallyRetainedRouteCoverage;
 assert.equal(proof.total,12);
 assert.equal(group.mixedRouteCoverage,undefined);
 assert.equal(group.allChangedRouteCoverage,undefined);
 assert.deepEqual(proof.examples.map(e=>[e.total,e.chart.hour,e.routes.map(route=>route.map(({level,sign})=>level+':'+sign).join('/'))]),[
  [10,'Byeong In',['seun:Jin/wolun:Sin']],
  [1,'Im Sin',['seun:Jin']],
  [1,'Mu Jin',['wolun:Sin']],
 ]);
 const fixed=Object.entries(natalChart(birth).pillars).flatMap(([position,p])=>p?.branch?[{position,sign:p.branch}]:[]);
 const charts=natalClockCoverageFor(birth).charts;
 const record=(c,a,b)=>water(compareObservedBranchRoutes(fixed,c,a,b)).individuallyRetainedRouteCoverage;
 assert.deepEqual(record([...charts.toReversed(),charts[0]],result.after.available,result.before.available),proof);
 assert.equal(record(charts.filter(c=>!['Mu Jin','Im Sin'].includes(c.hour.pillar)),result.before.available,result.after.available),undefined);
 assert.equal(water(view('2012-08-12','2016-08-14')).individuallyRetainedRouteCoverage,undefined);
 assert.equal(water(view('2012-08-11','2016-04-10')).individuallyRetainedRouteCoverage,undefined);
});
