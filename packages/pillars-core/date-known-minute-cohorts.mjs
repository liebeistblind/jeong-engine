// Experimental comparison of independently reviewed booking windows using
// one recorded birth minute. Practical scheduling checks stay separate.
import {reviewCandidateDates} from './date-review.mjs';
import {createOccupiedNamedRolePaths} from './date-occupied-named-role-paths.mjs';
import {prepareTimingKnownMinuteMonthStudy} from './timing-known-minute-month-study.mjs';
import {prepareKnownMinuteMonthlyRoleBasis} from './timing-known-minute-role-basis.mjs';
import {prepareRecordedMinuteVariableEdgeStudy,compareRecordedMinuteCohortQueries} from './timing-known-minute-variable-edge.mjs';
const bookingWindows=new WeakSet();
export const isPreparedKnownMinuteBookingWindow=x=>bookingWindows.has(x);
const withheld=reason=>Object.freeze({status:'withheld',reason});
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
function mechanismsFor(keys){
 const result={};for(const key of keys){const [day,mechanism,positions,fromStem,toStem,fromBranch,toBranch]=JSON.parse(key);(result[mechanism]??=[]).push({key,day,mechanism,positions,fromStem,toStem,fromBranch,toBranch});}
 return result;
}
// A repeated day may contain the same exact path in separate occupied
// intervals. Measure runs over actual UTC and never bridge the intervening day.
export function stableBookingRunBounds(slices,paths){
 if(!Array.isArray(slices)||!slices.length||!Array.isArray(paths)||!paths.length||new Set(paths).size!==paths.length||Array.from(paths).some(p=>typeof p!=='string'||!p))return null;
 const lists=[...paths.map(p=>[p]),paths],totals=lists.map(()=>0),longest=lists.map(()=>0),run=lists.map(()=>0);
 let cursor=Date.parse(slices[0]?.startUtc),elapsed=0;
 if(!Number.isSafeInteger(cursor))return null;
 for(const s of slices){
  if(!s||!Array.isArray(s.pathKeys))return null;
  const a=Date.parse(s.startUtc),b=Date.parse(s.endExclusiveUtc),d=b-a;if(a!==cursor||!Number.isSafeInteger(b)||d<=0||d!==s.elapsedMs||new Set(s.pathKeys).size!==s.pathKeys.length)return null;
  const keys=new Set(s.pathKeys);for(const [i,list] of lists.entries()){
   if(list.every(k=>keys.has(k))){totals[i]+=d;run[i]+=d;longest[i]=Math.max(longest[i],run[i]);}else run[i]=0;
  }cursor=b;elapsed+=d;
 }
 return {elapsedMs:elapsed,totals,longest};
}
export function prepareKnownMinuteBookingCohorts(birth,specs){
 if(!Array.isArray(specs)||specs.length<2||specs.length>14||new Set(specs.map(s=>s?.id)).size!==specs.length)return withheld('distinct-booking-specs-required');
 let basis=null;const windows=[],internal=[];
 const direction=birth?.daeunDirection||(birth?.daeunSex?'birth-rule':'');
 for(const spec of specs){
  if(!spec?.id||typeof spec.id!=='string'||!spec.options||spec.options.start!==spec.options.end||!spec.options.time||!spec.options.windowEnd)return withheld('exact-booking-required');
  const o=spec.options;let row,w,study,raw,stable=null;
  try{
   const review=reviewCandidateDates(birth,o);row=review.rows[0];w=createOccupiedNamedRolePaths(review)?.row(row.rootExposureWindow);
   if(review.rows.length!==1||row.status!=='reviewed'||w?.status!=='compared'||!w.slices?.length||row.window?.clockIssue||['outside-plan','confirm-clock'].includes(row.fit.status))return withheld('checked-practical-window-required');
   if(row.viewerStartFit&&row.viewerStartFit.status!=='inside-start-window'||row.viewerEndFit&&row.viewerEndFit.status!=='inside-end-window')return withheld('outside-viewer-clock-window');
   const a={date:row.date,time:o.time,zone:o.zone,dayRule:o.dayRule,fold:o.startFold??o.fold??''},b={date:row.window.date,time:row.window.time,zone:o.zone,dayRule:o.dayRule,fold:o.endFold??''};
   study=prepareRecordedMinuteVariableEdgeStudy(birth,a,b,{direction});
   if(study.status!=='prepared-recorded-minute-variable-edge-study'){
    raw=prepareKnownMinuteMonthlyRoleBasis(birth,a,b,{direction});
    if(raw.status!=='checked-known-minute-month'||raw.unresolvedDaeunMs!==0)return withheld('incomplete-stable-or-variable-booking');
    stable=prepareTimingKnownMinuteMonthStudy(birth,a,b,{direction});if(stable.status!=='prepared-known-minute-month-study')return withheld('stable-booking-unverified');
    study={basis:raw.basis,startUtc:raw.startUtc,endExclusiveUtc:raw.endExclusiveUtc,elapsedMs:raw.elapsedMs,keys:Object.values(stable.mechanisms).flat().map(x=>x.key)};
   }
   if(study.elapsedMs!==w.elapsedMs||study.startUtc!==w.slices[0].startUtc||study.endExclusiveUtc!==w.slices.at(-1).endExclusiveUtc)return withheld('actual-duration-disagreement');
  }catch{return withheld('checked-practical-window-required');}
  if(basis!==null&&basis!==study.basis)return withheld('same-recorded-chart-required');basis=study.basis;
  internal.push({id:spec.id,study,stable,raw});
  windows.push({id:spec.id,date:row.date,fit:row.fit.status,actualStartUtc:study.startUtc,actualEndUtc:study.endExclusiveUtc,elapsedMs:study.elapsedMs,mode:stable?'stable':'variable',mechanisms:mechanismsFor(study.keys)});
 }
 freeze(windows);for(const window of windows)bookingWindows.add(window);
 return Object.freeze({status:'prepared-known-minute-booking-cohorts',windows,selectedClock:null,countsAreProbabilities:false,
  query(requests){
   if(!Array.isArray(requests)||requests.length!==internal.length||new Set(requests.map(q=>q?.id)).size!==internal.length)return withheld('one-query-per-booking-required');
   const queries=[];
   for(const {id,study,stable,raw} of internal){
    const q=requests.find(x=>x?.id===id);if(!q)return withheld('unknown-booking');
    const continuous=q.minimumContinuousMs??0;if(!Number.isSafeInteger(continuous)||continuous<0||continuous>study.elapsedMs)return withheld('invalid-continuous-duration');
    if(stable){
     const v=stable.query(q.conditions,q.minimumJointMs);if(v.status==='withheld'||v.stableDurationOnly||v.rows?.length!==1||typeof v.jointPossible!=='boolean')return withheld(v.reason??'stable-query-unverified');
     const row=v.rows[0],runs=stableBookingRunBounds(raw.slices,q.conditions.map(c=>c.path));
     if(!runs||runs.elapsedMs!==study.elapsedMs||runs.totals.at(-1)!==row.overlapMs||row.individualMs.some((ms,i)=>ms!==runs.totals[i]))return withheld('stable-run-duration-disagreement');
     const possible=v.jointPossible&&runs.longest.at(-1)>=continuous,exact=ms=>({minMs:ms,maxMs:ms});
     queries.push({stableResult:{status:possible?'every-modeled-birth-instant-meets-all':'no-modeled-birth-instant-meets-all',possible,every:possible,individualBounds:row.individualMs.map(exact),sharedBounds:exact(row.overlapMs),individualContinuousBounds:runs.longest.slice(0,-1).map(exact),sharedContinuousBounds:exact(runs.longest.at(-1)),minimumContinuousMs:continuous}});
    }else queries.push({study,conditions:q.conditions,minimumJointMs:q.minimumJointMs,minimumContinuousMs:continuous});
   }
   const compared=compareRecordedMinuteCohortQueries(queries);if(compared.status==='withheld')return compared;
   return {status:compared.status,commonPossible:compared.commonPossible,commonEvery:compared.commonEvery,results:compared.results.map((x,i)=>({id:windows[i].id,date:windows[i].date,fit:windows[i].fit,actualStartUtc:windows[i].actualStartUtc,actualEndUtc:windows[i].actualEndUtc,elapsedMs:windows[i].elapsedMs,status:x.status,possible:x.possible,every:x.every,individualBounds:x.individualBounds,sharedBounds:x.sharedBounds,individualContinuousBounds:x.individualContinuousBounds,sharedContinuousBounds:x.sharedContinuousBounds,minimumContinuousMs:x.minimumContinuousMs,commonBounds:x.commonBounds,otherWindowsBounds:x.otherWindowsBounds})),rankingAltered:false,selectedClock:null,countsAreProbabilities:false};
  }
 });
}
