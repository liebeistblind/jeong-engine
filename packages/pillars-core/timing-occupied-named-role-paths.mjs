// Exact Fortune interval evidence. Use only native verified elapsed
// timing paths, never fill gaps with an endpoint or selected study decade.
import {dayPillarReferenceFor} from './index.mjs';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';
import {timingBalanceContextFor} from './timing-balance-routes.mjs';
import {periodRootExposure} from './timing-root-exposure.mjs';
import {timedNamedRoleRoutes} from './timed-named-role-routes.mjs';
import {summarizeNamedRoleSlices,directRoleFieldsForCheckedWitnesses,summarizeDirectRoleSlices} from './date-occupied-named-role-paths.mjs';
const levels=['daeun','seun','wolun','ilun'];
const withheld=reason=>({status:'withheld',reason,mechanisms:[],slices:[]});
const canonical=x=>JSON.stringify(Object.entries(x??{}).sort(([a],[b])=>a.localeCompare(b)));
const identity=(id,p)=>JSON.stringify([id,p.key,p.fromSign,p.toSign,p.fromBranch,p.toBranch]);
function pillar(sign){if(typeof sign!=='string')return null;const parts=sign.split(' ');return parts.length===2?dayPillarReferenceFor(...parts):null;}
function normalize(rows,start,end,project){
 if(!Array.isArray(rows)||!rows.length)return null;
 let at=start;const out=[];
 for(const r of rows){const lo=Date.parse(r.startUtc),hi=Date.parse(r.endExclusiveUtc);
  if(lo!==at||!Number.isSafeInteger(hi)||hi<=lo||hi-lo!==r.elapsedMs)return null;
  const value=project(r);if(!value)return null;out.push({lo,hi,value});at=hi;}
 return at===end?out:null;
}
// A checked clock covers the entire interval; absent optional clocks remain
// explicitly null in every intersected piece. No endpoint extrapolation.
export function mergeCheckedTimingIntervals(solar,daily,daeun,start,end){
 const valid=xs=>Array.isArray(xs)&&xs.length&&xs[0].lo===start&&xs.at(-1).hi===end&&xs.every((x,i)=>Number.isSafeInteger(x.lo)&&Number.isSafeInteger(x.hi)&&x.lo<x.hi&&x.value!=null&&(!i||xs[i-1].hi===x.lo));
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=end||!valid(solar)||daily!==null&&!valid(daily)||daeun!==null&&!valid(daeun))return null;
 const edges=[...new Set([start,end,...[solar,daily,daeun].filter(Boolean).flatMap(a=>a.flatMap(x=>[x.lo,x.hi]))])].sort((a,b)=>a-b);
 const find=(xs,t)=>xs?.find(v=>v.lo<=t&&t<v.hi)?.value??null;
 const out=[];
 for(let i=0;i<edges.length-1;i++){
  const lo=edges[i],hi=edges[i+1],s=find(solar,lo),d=find(daily,lo),dec=find(daeun,lo);
  if(!s||hi<=lo||daily&&d===null||daeun&&dec===null)return null;
  out.push({lo,hi,checked:{daeun:dec,seun:s.seun,wolun:s.wolun,ilun:d}});
 }
 return out;
}
// Preserve only the internally checked data required for a later, on-demand
// detailed interval review. A copied or modified public comparison cannot
// inject different time spans or roots into this private basis.
const preparedComparisons=new WeakMap();
function freezeTree(x){if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freezeTree);Object.freeze(x);}return x;}
export function rememberTimingNamedRoleBasis(comparison,{natalBalance,natalRootExposure,natalSolarMinute,daeunCoverageEdgePath}){
 const {before,after,balanceChanges,solarPathBetween,ilunBetween,daeunPathBetween}=comparison;
 const data=structuredClone({before,after,balanceChanges:{natalWitnesses:balanceChanges.natalWitnesses},solarPathBetween,
  ilunBetween:ilunBetween?.status==='checked'?{status:'checked',occupied:{segments:ilunBetween.occupied.segments}}:null,daeunPathBetween,daeunCoverageEdgePath,
  natal:natalBalance,root:natalRootExposure,termUncertain:!!natalSolarMinute});
 preparedComparisons.set(comparison,{data,result:null});
}
export function occupiedNamedRolePathsForComparison(comparison){
 const e=preparedComparisons.get(comparison);if(!e)return withheld('checked-engine-comparison-required');
 return e.result??(e.result=freezeTree(deriveNamedRoleIntervals(e.data)));
}
export function checkedNamedRoleIntervals(birth,first,second,options={}){
 try{return occupiedNamedRolePathsForComparison(comparePersonalTimingObservations(birth,first,second,options));}
 catch{return withheld('timing-observation-unavailable');}
}
function deriveNamedRoleIntervals(r){
 const start=Date.parse(r.before?.utc),end=Date.parse(r.after?.utc);
 if(r.before?.timeMode!=='entered'||r.after?.timeMode!=='entered'||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||end<=start)return withheld('exact-ordered-observations-required');
 const {natal,root}=r;
 if(!root.witnesses['day/stem'])return withheld('day-stem-unconfirmed');
 if(canonical(natal.witnesses)!==canonical(r.balanceChanges?.natalWitnesses))return withheld('different-checked-natal-basis');
 const solar=r.solarPathBetween?.status==='checked'?normalize(r.solarPathBetween.spans,start,end,x=>{
  const seun=pillar(x.pillars?.seun),wolun=pillar(x.pillars?.wolun);return seun&&wolun?{seun,wolun}:null;
 }):null;
 if(!solar)return withheld('checked-solar-interval-unavailable');
 let daily=null,daeun=null;
 if(r.ilunBetween?.status==='checked'){daily=normalize(r.ilunBetween.occupied?.segments,start,end,x=>pillar(x.pillar));if(!daily)return withheld('invalid-checked-daily-interval');}
 if(r.daeunPathBetween?.status==='checked'&&!r.termUncertain){
  // A recorded-minute natal term crossing is represented separately by the
  // existing endpoint analysis, below. It cannot furnish a checked decade.
  daeun=normalize(r.daeunPathBetween.spans,start,end,x=>pillar(x.pillar));if(!daeun)return withheld('invalid-checked-decade-interval');
 }else if(r.daeunCoverageEdgePath&&!r.termUncertain){
  // The separate engine-verified entry/end path distinguishes before-first
  // from after-coverage. A missing future modeled decade remains withheld.
  const edge=r.daeunCoverageEdgePath,first=Date.parse(edge.coverageMetadata?.firstDaeunEntryUtc),last=Date.parse(edge.coverageMetadata?.lastDaeunCoverageUtc);
  const entering=Number.isSafeInteger(first),exiting=Number.isSafeInteger(last);
  if(entering===exiting)return withheld('invalid-checked-decade-edge');
  const split=entering?first:last;
  if(!(start<split&&split<end))return withheld('invalid-checked-decade-edge');
  daeun=normalize(edge.spans,start,end,x=>{
   const lo=Date.parse(x.startUtc),hi=Date.parse(x.endExclusiveUtc),active=entering?lo>=split:hi<=split;
   if(active)return pillar(x.daeun?.pillar);
   if(x.daeun?.pillar!==null||!(entering?hi<=split:lo>=split))return null;
   return {coverageState:entering?'before-first':'after-coverage'};
  });
  if(!daeun)return withheld('invalid-checked-decade-edge');
 }
 const pieces=mergeCheckedTimingIntervals(solar,daily,daeun,start,end);
 if(!pieces)return withheld('incomplete-checked-interval');
 const slices=[],coverage=Object.fromEntries(levels.map(l=>[l,0]));
 for(const {lo,hi,checked} of pieces){
  const dec=checked.daeun;
  const bound=p=>p?.coverageState?{status:p.coverageState,pillar:null}:p?{status:'at-observation',pillar:p}:{status:'withheld',pillar:null};
  const ctx=timingBalanceContextFor(natal,Object.fromEntries(['seun','wolun','ilun'].map(l=>[l,bound(checked[l])])),bound(dec));
  const v=timedNamedRoleRoutes({balanceContext:ctx,rootExposure:periodRootExposure(root,ctx)});
  if(v.status!=='observed-timed-named-role-routes')return withheld('physical-role-basis-unavailable');
  const unknown=v.unknownNatal.length+v.unknownPeriods.length!==0,views=v.mechanisms.map(m=>{
   const timed=m.pairs.filter(p=>p.scope!=='natal'),natal=m.pairs.filter(p=>p.scope==='natal');
   return {id:m.id,paths:timed.map(p=>({identity:identity(m.id,p),path:p})),state:timed.length?'observed':unknown?'withheld':'checked-absent',natalRouteObserved:natal.length>0,ownAbsenceCriterion:m.natalCriterion,periodCounter:m.periodCounter,periodCounterStatus:m.periodCounterStatus};
  });
  for(const l of levels)if(checked[l]?.pillar)coverage[l]+=hi-lo;
  slices.push({startUtc:new Date(lo).toISOString(),endExclusiveUtc:new Date(hi).toISOString(),elapsedMs:hi-lo,checkedPillars:Object.fromEntries(levels.map(l=>[l,checked[l]?.pillar??null])),views,direct:directRoleFieldsForCheckedWitnesses(v,ctx.at)});
 }
 const handoffs=[];
 for(let i=1;i<slices.length;i++)for(const a of slices[i-1].views){const b=slices[i].views.find(m=>m.id===a.id);if(a.state!=='observed'||b.state!=='observed')continue;
  const common=a.paths.filter(p=>b.paths.some(q=>p.identity===q.identity));if(!common.length)handoffs.push({id:a.id,atUtc:slices[i].startUtc,before:a.paths.map(x=>x.identity),after:b.paths.map(x=>x.identity)});
 }
 return {status:'compared',scope:'actually-checked-elapsed-timing-paths',startUtc:r.before.utc,endExclusiveUtc:r.after.utc,elapsedMs:end-start,coverage,mechanisms:summarizeNamedRoleSlices(slices,end-start),directRoleFields:summarizeDirectRoleSlices(slices),directRolesIndependentOfNamedPaths:true,slotDurationsAreIndependent:true,handoffs,slices,rankingAltered:false};
}
