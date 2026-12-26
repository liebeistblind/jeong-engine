// Exact exhaustive comparison on fictional recorded-minute booking cases.
import assert from 'node:assert/strict';
import {chart,prepareKnownMinuteBookingCohorts} from '../packages/pillars-core/index.mjs';
import {currentDaeun} from '../packages/pillars-core/current-calendar-periods.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'02:15',zone,dayRule:'midnight',daeunDirection:'forward'};
const make=(id,date,time,windowEnd)=>({id,options:{start:date,end:date,zone,dayRule:'midnight',time,windowEnd,endDayOffset:0,minimumMinutes:1}});
const r=chart(birth),clock=r.birthClock,base=Date.parse(clock.utc),term=Date.parse(r.daeun.boundary.utc),edges=[];
for(let off=0;off<60000;off++){const t=base+off,age=Math.abs(term-t)/86400000/3,d={...r.daeun,firstAgeYears:age,periods:r.daeun.periods.map((p,i)=>({...p,startsAtAgeYears:age+i*10}))};const p=currentDaeun(d,{...clock,utc:new Date(t).toISOString()},Date.parse('2023-04-15T02:00:00Z'));assert.equal(p.pillar.pillar,'Gyeong O');edges.push(Date.parse(p.startUtc));}
const cases=[
 ['2023-04-14','23:30','23:59','2023-04-14','23:35','23:59'],
 ['2023-04-14','23:30','23:59','2023-04-15','00:00','01:00'],
 ['2023-04-15','00:00','01:00','2023-04-15','00:05','01:05'],
 ['2023-04-14','22:30','23:00','2023-04-15','00:00','01:00'],
 ['2023-04-14','23:30','23:59','2023-04-15','02:00','03:00']
];
let report={queries:0,candidateChecks:0,boundComparisons:0,common:0,separate:0,unmet:0};
for(const [d1,t1,e1,d2,t2,e2] of cases){
 const study=prepareKnownMinuteBookingCohorts(birth,[make('A',d1,t1,e1),make('B',d2,t2,e2)]);assert.equal(study.status,'prepared-known-minute-booking-cohorts',JSON.stringify(study));
 const paths=study.windows.map((w,i)=>Object.values(w.mechanisms).flat().filter(p=>p.positions.split('>').some((slot,j)=>slot.startsWith('daeun/branch')&&(j?p.toBranch:p.fromBranch)===(i?'O':'Sa'))).slice(0,2).map(p=>p.key));assert.ok(paths.every(x=>x.length===2),JSON.stringify({d1,t1,d2,t2,paths}));
 const times=study.windows.map(x=>[Date.parse(x.actualStartUtc),Date.parse(x.actualEndUtc)]);
 for(const minutes of [1,5,10,15,20,23]){
  const minimum=minutes*60000;
  const q=study.query(['A','B'].map((id,i)=>({id,conditions:paths[i].map(path=>({path,minimumMs:minimum})),minimumJointMs:minimum})));assert.notEqual(q.status,'withheld');const continuous=study.query(['A','B'].map((id,i)=>({id,conditions:paths[i].map(path=>({path,minimumMs:1})),minimumJointMs:1,minimumContinuousMs:minimum})));
  let a=0,b=0,c=0;const bounds=[{minMs:Infinity,maxMs:0},{minMs:Infinity,maxMs:0}];
  for(const e of edges){const ds=[Math.max(0,Math.min(times[0][1],e)-times[0][0]),Math.max(0,times[1][1]-Math.max(times[1][0],e))];for(const [i,d] of ds.entries()){bounds[i].minMs=Math.min(bounds[i].minMs,d);bounds[i].maxMs=Math.max(bounds[i].maxMs,d);}if(ds[0]>=minimum)a++;if(ds[1]>=minimum)b++;if(ds[0]>=minimum&&ds[1]>=minimum)c++;}
  assert.deepEqual(q.results.map(x=>x.sharedBounds),bounds);assert.deepEqual(q.results.map(x=>x.possible),[a>0,b>0]);assert.deepEqual(q.results.map(x=>x.every),[a===60000,b===60000]);assert.equal(q.commonPossible,c>0);assert.equal(q.status,a&&b?(c?'same-recorded-minute-cohort-possible':'separate-modeled-cohorts-only'):'at-least-one-window-cannot-meet-conditions');assert.doesNotMatch(JSON.stringify(q),/privateFeasibleCohorts|privateCommonCohorts|birthOffset|birthUtc/);assert.equal(continuous.status,q.status);assert.equal(continuous.commonPossible,q.commonPossible);assert.deepEqual(continuous.results.map(x=>x.possible),q.results.map(x=>x.possible));assert.deepEqual(continuous.results.map(x=>x.sharedContinuousBounds),bounds);
  report.queries++;report.candidateChecks+=edges.length;report.boundComparisons+=2;if(c)report.common++;else if(a&&b)report.separate++;else report.unmet++;
 }
}
assert.ok(report.common&&report.separate);console.log(JSON.stringify(report,null,2));
