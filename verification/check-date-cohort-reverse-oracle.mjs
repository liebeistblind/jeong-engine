// Exact exhaustive comparison on fictional recorded-minute booking cases.
import assert from 'node:assert/strict';
import {chart} from '../packages/pillars-core/index.mjs';
import {currentDaeun} from '../packages/pillars-core/current-calendar-periods.mjs';
import {prepareKnownMinuteBookingCohorts} from '../packages/pillars-core/index.mjs';
function compare(birth,specs){const study=prepareKnownMinuteBookingCohorts(birth,specs.map(s=>({id:s.id,options:s.options})));assert.equal(study.status,'prepared-known-minute-booking-cohorts');return study.query(specs.map(s=>({id:s.id,conditions:s.conditions,minimumJointMs:s.minimumJointMs,minimumContinuousMs:s.minimumContinuousMs})));}
const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone,dayRule:'midnight',daeunDirection:'reverse'};
const prior=["Gap","hurting-officer-resource","daeun/branch/carryover>year/hidden/intermediate","Gye","Jeong","Chuk","Sul"],incoming=["Gap","hurting-officer-resource","daeun/branch/carryover>year/hidden/intermediate","Im","Jeong","Ja","Sul"],constant=["Gap","direct-officer-resource","year/hidden/carryover>ilun/branch/carryover","Sin","Im","Sul","Ja"];
const make=(id,time,end,path,minimum)=>({id,options:{start:'2015-04-06',end:'2015-04-06',zone,dayRule:'midnight',time,windowEnd:end,endDayOffset:0,minimumMinutes:1},conditions:[{path:JSON.stringify(path),minimumMs:minimum},{path:JSON.stringify(constant),minimumMs:minimum}],minimumJointMs:minimum});
const r=chart(birth),clock=r.birthClock,base=Date.parse(clock.utc),term=Date.parse(r.daeun.boundary.utc),edges=[];
for(let off=0;off<60000;off++){const t=base+off,age=Math.abs(term-t)/86400000/3,d={...r.daeun,firstAgeYears:age,periods:r.daeun.periods.map((p,i)=>({...p,startsAtAgeYears:age+i*10}))};const p=currentDaeun(d,{...clock,utc:new Date(t).toISOString()},Date.parse('2015-04-06T09:00:00Z'));assert.equal(p.pillar.pillar,'Gap Ja');edges.push(Date.parse(p.startUtc));}
let report={queries:0,candidateChecks:0,cohortBounds:0,common:0,separate:0,cases:[]};
for(const times of [['15:20','16:20','14:55','15:55'],['14:50','15:50','16:00','17:00'],['14:30','15:30','15:30','16:30'],['13:00','14:00','15:30','16:30'],['15:20','16:20','17:00','18:00'],['13:00','14:00','17:00','18:00']])for(const minutes of [5,15,30,45,50,60]){
 const h=minutes*60000,first=make('prior',times[0],times[1],prior,h),second=make('incoming',times[2],times[3],incoming,h);const actual=compare(birth,[first,second]);const continuous=compare(birth,[first,second].map(x=>({...x,conditions:x.conditions.map(c=>({...c,minimumMs:1})),minimumJointMs:1,minimumContinuousMs:h})));assert.notEqual(actual.status,'withheld',JSON.stringify(actual));
 const windows=actual.results.map(x=>[Date.parse(x.actualStartUtc),Date.parse(x.actualEndUtc)]),expected=[];let a=0,b=0,c=0;
 const range=[{min:Infinity,max:0},{min:Infinity,max:0}];
 for(const [i,e] of edges.entries()){
  const d1=Math.max(0,Math.min(windows[0][1],e)-windows[0][0]),d2=Math.max(0,windows[1][1]-Math.max(windows[1][0],e));
  for(const [j,d] of [d1,d2].entries()){range[j].min=Math.min(range[j].min,d);range[j].max=Math.max(range[j].max,d);}
  if(d1>=h)a++;if(d2>=h)b++;if(d1>=h&&d2>=h){c++;const last=expected.at(-1);if(last&&last.hi===i)last.hi=i+1;else expected.push({lo:i,hi:i+1});}
 }
 assert.doesNotMatch(JSON.stringify(actual),/privateFeasibleCohorts|privateCommonCohorts|birthOffset|birthUtc/);assert.equal(actual.commonPossible,c>0);assert.equal(actual.status,a&&b?(c?'same-recorded-minute-cohort-possible':'separate-modeled-cohorts-only'):'at-least-one-window-cannot-meet-conditions');assert.deepEqual(actual.results.map(x=>x.possible),[a>0,b>0]);assert.deepEqual(actual.results.map(x=>x.every),[a===60000,b===60000]);assert.deepEqual(actual.results.map(x=>x.sharedBounds),range.map(x=>({minMs:x.min,maxMs:x.max})));assert.equal(actual.rankingAltered,false);assert.equal(actual.selectedClock,null);assert.equal(continuous.status,actual.status);assert.equal(continuous.commonPossible,actual.commonPossible);assert.deepEqual(continuous.results.map(x=>x.possible),actual.results.map(x=>x.possible));assert.deepEqual(continuous.results.map(x=>x.sharedContinuousBounds),actual.results.map(x=>x.sharedBounds));
 report.queries++;report.candidateChecks+=edges.length;report.cohortBounds+=2;
 if(c)report.common++;else if(a&&b)report.separate++;
 if(minutes===50&&times[0]==='15:20')report.cases.push({type:'separate-cohorts',times,minutes,possible:actual.results.map(x=>x.possible),joint:actual.commonPossible,fit:actual.results.map(x=>x.fit)});
 if(minutes===30&&times[0]==='14:50')report.cases.push({type:'same-cohort',times,minutes,possible:actual.results.map(x=>x.possible),joint:actual.commonPossible,fit:actual.results.map(x=>x.fit)});
}
assert.ok(report.common&&report.separate);console.log(JSON.stringify(report,null,2));
