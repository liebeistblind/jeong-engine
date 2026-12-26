import assert from 'node:assert/strict';
import {reviewCandidateDates} from '../packages/pillars-core/date-review.mjs';
import {restorePeriodRootExposure} from '../packages/pillars-core/timing-root-exposure.mjs';
import {createOccupiedNamedRolePaths} from '../packages/pillars-core/date-occupied-named-role-paths.mjs';
const levels=['daeun','seun','wolun','ilun'],key=(id,p)=>JSON.stringify([id,p.key,p.fromSign,p.toSign,p.fromBranch,p.toBranch]);
const metrics={windows:0,withheld:0,slices:0,mechanisms:0,actualPaths:0,observedThroughout:0,changedOrAlternativeThroughout:0,partialObserved:0,absentThroughout:0,withheldMs:0,examples:{}};
function verify(r,w,actual,context){
 if(w.status!=='compared')return;
 const day=r.rootExposureEvidence.natalWitnesses['day/stem'];if(!day){assert.equal(actual.reason,'day-stem-unconfirmed');metrics.withheld++;if(!metrics.examples.dayWithheld)metrics.examples.dayWithheld=context;return;}
 assert.equal(actual.status,'compared');assert.equal(w.elapsedMs,actual.elapsedMs);metrics.windows++;
 const oracle=new Map();
 for(const s of w.slices){
  const rec=r.rootExposureEvidence.records[s.recordRef],at=Object.fromEntries(levels.map((l,i)=>[l,r.balanceEvidence.periods[s.originalPeriodRefs[i]]]));
  const roster={...r.rootExposureEvidence.natalWitnesses,...rec.witnessRefs},positions=['year','month','day','hour'];
  const phases=['Wood','Fire','Earth','Metal','Water'],roles=['peer','rival','eating-god','hurting-officer','indirect-wealth','direct-wealth','seven-killings','direct-officer','indirect-resource','direct-resource'];
  const refs=Object.entries(roster).filter(([id,x])=>id!=='day/stem'&&x.stem).map(([id,x])=>({id,x,role:roles[2*((phases.indexOf(x.element)-phases.indexOf(day.element)+5)%5)+Number(x.polarity!==day.polarity)]}));
  const unknown=positions.some(p=>!roster[p+'/stem']||!roster[p+'/branch'])||levels.some(p=>!Object.keys(rec.witnessRefs).some(k=>k.startsWith(p+'/')));
  metrics.slices++;
  const defs=[['eating-god-controls-seven-killings',[2],[6]],['hurting-officer-controls-seven-killings',[3],[6]],['hurting-officer-resource',[8,9],[3]],['direct-officer-resource',[7],[8,9]],['seven-killings-resource',[6],[8,9]],['eating-god-generates-wealth',[2],[4,5]],['hurting-officer-generates-wealth',[3],[4,5]],['wealth-generates-authority',[4,5],[6,7]]];
  for(const [id,from,to] of defs){
   const m={id},a=oracle.get(id)??{durations:{observed:0,'checked-absent':0,withheld:0},paths:new Map()};
   const exact=refs.filter(v=>from.includes(roles.indexOf(v.role))).flatMap(v=>refs.filter(z=>to.includes(roles.indexOf(z.role))).filter(z=>!positions.includes(v.id.split('/')[0])||!positions.includes(z.id.split('/')[0])).map(z=>JSON.stringify([id,v.id+'>'+z.id,v.x.stem,z.x.stem,v.x.branch??null,z.x.branch??null])));
   const status=exact.length?'observed':unknown?'withheld':'checked-absent';a.durations[status]+=s.elapsedMs;
   for(const k of exact)a.paths.set(k,(a.paths.get(k)??0)+s.elapsedMs);
   oracle.set(m.id,a);
  }
 }
 for(const m of actual.mechanisms){const a=oracle.get(m.id);assert.deepEqual(m.durations,a.durations);assert.equal(Object.values(m.durations).reduce((x,y)=>x+y,0),actual.elapsedMs);assert.deepEqual(new Map(m.paths.map(p=>[p.identity,p.elapsedMs])),a.paths);
  const all=m.durations.observed===actual.elapsedMs,common=all?[...a.paths].filter(([k,t])=>t===actual.elapsedMs).map(([k])=>k):null;
  assert.equal(m.observedThroughout,all);assert.deepEqual(m.commonExactPathThroughout,common);metrics.mechanisms++;metrics.actualPaths+=m.paths.length;metrics.observedThroughout+=Number(all);metrics.changedOrAlternativeThroughout+=Number(all&&!common.length);metrics.partialObserved+=Number(!all&&m.durations.observed>0);metrics.absentThroughout+=Number(m.durations['checked-absent']===actual.elapsedMs);metrics.withheldMs+=m.durations.withheld;const example=all&&!common.length?'changedOrAlternativeThroughout':!all&&m.durations.observed>0?'partialObserved':m.durations['checked-absent']===actual.elapsedMs?'absentThroughout':all?'observedThroughout':null;if(example&&!metrics.examples[example])metrics.examples[example]={...context,id:m.id,durations:m.durations,common};
 }
}
for(const [birthDate,birthTime,dayRule] of [['1994-03-18','10:10','midnight'],['1994-01-07','00:10','midnight'],['1994-02-04','16:10','midnight'],['1994-03-18','','late-rat'],['1994-01-01','04:10','midnight'],['1994-04-05','09:31','midnight']]){
 const b={birthDate,birthTime,dayRule,zone:'Asia/Seoul',daeunDirection:'forward'};
 for(const date of ['2024-06-01','2024-07-01','2024-07-06','2024-07-07','2024-08-11','2024-08-14']){
  const r=reviewCandidateDates(b,{start:date,end:date,zone:'Asia/Seoul',time:'22:00',windowEnd:'02:00',endDayOffset:1}),c=createOccupiedNamedRolePaths(r),w=r.rows[0].rootExposureWindow,a=c.row(w);verify(r,w,a,{birthDate,birthTime,dayRule,date,zone:'Asia/Seoul',time:'22:00',windowEnd:'02:00',endDayOffset:1});
 }
 const r=reviewCandidateDates(b,{start:'2010-11-07',end:'2010-11-07',zone:'America/St_Johns',time:'00:00',windowEnd:'00:05',endDayOffset:0,minimumMinutes:10}),c=createOccupiedNamedRolePaths(r),w=r.rows[0].rootExposureWindow,a=c.row(w);
 assert.equal(a.status,'conditional-clocks');assert.equal(a.selected,null);for(const [i,alternative] of w.alternatives.entries())if(alternative.window)verify(r,alternative.window,a.alternatives[i].window,{birthDate,birthTime,dayRule,date:'2010-11-07',zone:'America/St_Johns',time:'00:00',windowEnd:'00:05',endDayOffset:0,alternative:alternative.id});
}
console.log(JSON.stringify(metrics,null,2));
