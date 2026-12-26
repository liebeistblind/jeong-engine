import assert from 'node:assert/strict';
import {chart,natalRootExposureFor,dayPillarReferenceFor,hiddenStemsFor} from '../packages/pillars-core/index.mjs';
import {comparePersonalTimingObservations} from '../packages/pillars-core/timing-analysis.mjs';
import {reviewCandidateDates} from '../packages/pillars-core/date-review.mjs';
import {createOccupiedNamedRolePaths} from '../packages/pillars-core/date-occupied-named-role-paths.mjs';
import {checkedNamedRoleIntervals} from '../packages/pillars-core/timing-occupied-named-role-paths.mjs';
const levels=['daeun','seun','wolun','ilun'],pos=['year','month','day','hour'],phases=['Wood','Fire','Earth','Metal','Water'];
const defs=[['eating-god-controls-seven-killings',[2],[6]],['hurting-officer-controls-seven-killings',[3],[6]],['hurting-officer-resource',[8,9],[3]],['direct-officer-resource',[7],[8,9]],['seven-killings-resource',[6],[8,9]],['eating-god-generates-wealth',[2],[4,5]],['hurting-officer-generates-wealth',[3],[4,5]],['wealth-generates-authority',[4,5],[6,7]]];
const role=(day,h)=>2*((phases.indexOf(h.element)-phases.indexOf(day.element)+5)%5)+Number(h.polarity!==day.polarity);
const stats={inputWindows:0,compared:0,withheld:0,shortDateParity:0,longWindows:0,slices:0,mechanisms:0,physicalPaths:0,changedThroughout:0,handoffs:0,withoutDaeun:0,withoutIlun:0,examples:{}};
function check(birth,a,z,direction,short){
 stats.inputWindows++;
 const result=checkedNamedRoleIntervals(birth,a,z,{direction});
 if(result.status==='withheld'){stats.withheld++;assert.equal(result.reason,'day-stem-unconfirmed');return;}
 stats.compared++;stats.longWindows+=Number(!short);if(!result.coverage.daeun)stats.withoutDaeun++;if(!result.coverage.ilun)stats.withoutIlun++;
 const raw=comparePersonalTimingObservations(birth,a,z,{direction}),n=natalRootExposureFor(chart({...birth,daeunDirection:direction})),day=n.witnesses['day/stem'];
 const oracle={};
 const at=(rows,t)=>rows?.find(x=>Date.parse(x.startUtc)<=t&&t<Date.parse(x.endExclusiveUtc));
 let cursor=Date.parse(result.startUtc);
 for(const s of result.slices){
  stats.slices++;assert.equal(Date.parse(s.startUtc),cursor);const hi=Date.parse(s.endExclusiveUtc);assert.equal(hi-cursor,s.elapsedMs);
  const solar=at(raw.solarPathBetween.spans,cursor),daily=at(raw.ilunBetween?.occupied?.segments,cursor),daeun=at(raw.daeunPathBetween?.spans,cursor);
  assert.deepEqual(s.checkedPillars,{daeun:daeun?.pillar??null,seun:solar.pillars.seun,wolun:solar.pillars.wolun,ilun:daily?.pillar??null});
  const roster=Object.entries(n.witnesses).filter(([id,w])=>id!=='day/stem'&&w.stem).map(([id,w])=>({id,w,role:role(day,w)}));
  for(const l of levels){const p=s.checkedPillars[l];if(!p)continue;const x=dayPillarReferenceFor(...p.split(' '));const v={stem:x.stem,element:x.stemElement,polarity:x.stemPolarity,branch:null};roster.push({id:l+'/stem/visible',w:v,role:role(day,v)});
   for(const h of hiddenStemsFor(x.branch))roster.push({id:l+'/branch/'+h.role,w:{...h,branch:x.branch},role:role(day,h)});
  }
  const unknown=levels.some(l=>!s.checkedPillars[l])||pos.some(p=>!n.witnesses[p+'/stem']||!n.witnesses[p+'/branch']);
  for(const [id,fr,to] of defs){const left=roster.filter(r=>fr.includes(r.role)),right=roster.filter(r=>to.includes(r.role));
   const paths=left.flatMap(a=>right.filter(b=>!pos.includes(a.id.split('/')[0])||!pos.includes(b.id.split('/')[0])).map(b=>JSON.stringify([id,a.id+'>'+b.id,a.w.stem,b.w.stem,a.w.branch??null,b.w.branch??null])));
   const actual=s.views.find(v=>v.id===id),status=paths.length?'observed':unknown?'withheld':'checked-absent';
   assert.equal(actual.state,status);assert.deepEqual(actual.paths.map(p=>p.identity).sort(),paths.sort());
   const v=oracle[id]??{durations:{observed:0,'checked-absent':0,withheld:0},paths:new Map()};v.durations[status]+=s.elapsedMs;
   for(const k of paths)v.paths.set(k,(v.paths.get(k)??0)+s.elapsedMs);oracle[id]=v;
  }
  cursor=hi;
 }
 assert.equal(cursor,Date.parse(result.endExclusiveUtc));
 for(const m of result.mechanisms){const q=oracle[m.id];assert.deepEqual(m.durations,q.durations);assert.equal(Object.values(m.durations).reduce((a,b)=>a+b,0),result.elapsedMs);assert.deepEqual(new Map(m.paths.map(p=>[p.identity,p.elapsedMs])),q.paths);stats.mechanisms++;stats.physicalPaths+=m.paths.length;
  if(m.observedThroughout&&!m.commonExactPathThroughout.length)stats.changedThroughout++;
 }
 stats.handoffs+=result.handoffs.length;
 if(short){
  const review=reviewCandidateDates({...birth,daeunDirection:direction},{start:a.date,end:a.date,zone:a.zone,time:a.time,windowEnd:z.time,endDayOffset:1});
  const d=createOccupiedNamedRolePaths(review).row(review.rows[0].rootExposureWindow);assert.equal(d.status,'compared');assert.equal(d.elapsedMs,result.elapsedMs);
  for(const p of d.mechanisms){const m=result.mechanisms.find(q=>q.id===p.id);assert.deepEqual(m.durations,p.durations);assert.deepEqual(new Map(m.paths.map(x=>[x.identity,x.elapsedMs])),new Map(p.paths.map(x=>[x.identity,x.elapsedMs])));}
  stats.shortDateParity++;
 }
 if(result.handoffs.length&&!stats.examples.handoff){stats.examples.handoff={birth,a,z,direction,id:result.handoffs[0].id,at:result.handoffs[0].atUtc};}
 if(!result.coverage.ilun&&!stats.examples.long){stats.examples.long={birth,a,z,direction,elapsedMs:result.elapsedMs,coverage:result.coverage};}
}
const zone='Asia/Seoul';
for(const [birthDate,birthTime,dayRule] of [['1994-01-07','00:10','midnight'],['1994-03-18','10:10','midnight'],['1994-02-04','16:10','midnight'],['1994-01-07','','midnight'],['1994-03-18','','late-rat']]){
 const b={birthDate,birthTime,zone,dayRule};
 for(const [date,next] of [['2024-07-06','2024-07-07'],['2024-08-11','2024-08-12'],['2024-06-01','2024-06-02']]){
  check(b,{date,time:'22:00',zone},{date:next,time:'02:00',zone},'forward',true);
 }
 for(const date of ['2024-03-01','2024-06-01','2025-02-05']){
  check(b,{date:'2024-02-01',time:'12:00',zone},{date,time:'12:00',zone},'forward',false);
 }
}
console.log(JSON.stringify(stats,null,2));
