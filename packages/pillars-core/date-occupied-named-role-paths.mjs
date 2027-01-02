// Taegil calculation from already checked occupied root records.
// Count the union of actual duration once per named role mechanism; exact
// path durations may overlap. No new timing calculations or date ranking.
import {restorePeriodRootExposure,physicalPeriodWitnesses} from './timing-root-exposure.mjs';
import {timedNamedRoleRoutes} from './timed-named-role-routes.mjs';
const levels=['daeun','seun','wolun','ilun'],slots=['visible','carryover','intermediate','principal'];
const inactive=new Set(['before-birth','before-first']);
const directCoverage=['checked','checked-absent','inactive','withheld'];
const withheld=reason=>({status:'withheld',reason,mechanisms:[],slices:[]});
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b),canonical=x=>JSON.stringify(Object.entries(x).sort(([a],[b])=>a.localeCompare(b)));
const identity=(id,r)=>JSON.stringify([id,r.key,r.fromSign,r.toSign,r.fromBranch,r.toBranch]);
export function createOccupiedNamedRolePaths(review){
 const root=review?.rootExposureEvidence,dict=review?.balanceEvidence;
 if(!root?.natalWitnesses||!Array.isArray(root.records)||!Array.isArray(dict?.periods))return null;
 const memo=new Map();
 function checkedRecord(slice){
  if(!Number.isSafeInteger(slice.recordRef)||!Array.isArray(slice.originalPeriodRefs)||slice.originalPeriodRefs.length!==4)return null;
  const record=root.records[slice.recordRef];if(!record||!equal(record.periodRefs,slice.originalPeriodRefs)||!record.witnessRefs||record.periodRefs.some(i=>!Number.isSafeInteger(i)||!dict.periods[i]))return null;
  if(memo.has(slice.recordRef))return memo.get(slice.recordRef);
  const at=Object.fromEntries(levels.map((l,i)=>[l,dict.periods[record.periodRefs[i]]])),expected={};
  for(const l of levels){const x=physicalPeriodWitnesses(l,at[l]);if(x)Object.assign(expected,x);}
  if(canonical(expected)!==canonical(record.witnessRefs))return null;
  const restored=restorePeriodRootExposure(record.compact,{...root.natalWitnesses,...record.witnessRefs});if(!restored)return null;
  const v=timedNamedRoleRoutes({rootExposure:restored,balanceContext:{at}});
  if(v.status!=='observed-timed-named-role-routes')return {status:'withheld',reason:v.reason};
  const unknown=v.unknownNatal.length+v.unknownPeriods.length!==0,views=v.mechanisms.map(m=>{
   const timed=m.pairs.filter(p=>p.scope!=='natal'),natal=m.pairs.filter(p=>p.scope==='natal');
   return {id:m.id,paths:timed.map(p=>({identity:identity(m.id,p),path:p})),state:timed.length?'observed':unknown?'withheld':'checked-absent',
    natalRouteObserved:natal.length>0,ownAbsenceCriterion:m.natalCriterion,periodCounter:m.periodCounter.slice(),periodCounterStatus:m.periodCounterStatus};
  });
  // Direct roles are not inferred from the eight compound mechanisms.
  // The independently validated physical roster and exact natal Day Stem
  // already underpin v.witnesses. A missing physical slot within an observed
  // period is different from an unavailable or genuinely inactive period.
  const direct=directRoleFieldsForCheckedWitnesses(v,at);
  const out={status:'observed',views,direct};memo.set(slice.recordRef,out);return out;
 }
 function window(w){
  if(w?.status!=='compared')return withheld(w?.status??'window-unavailable');
  let cursor=Date.parse(w.startUtc);const end=Date.parse(w.endExclusiveUtc);if(!Number.isSafeInteger(cursor)||!Number.isSafeInteger(end)||end-cursor!==w.elapsedMs||!w.slices?.length||w.elapsedMs<=0)return withheld('invalid-occupied-window');
  const slices=[];
  for(const s of w.slices){const a=Date.parse(s.startUtc),b=Date.parse(s.endExclusiveUtc);if(a!==cursor||!Number.isSafeInteger(b)||b<=a||b-a!==s.elapsedMs)return withheld('inconsistent-occupied-slice');
   const checked=checkedRecord(s);if(!checked||checked.status!=='observed')return withheld(checked?.reason??'incompatible-physical-record');
   slices.push({startUtc:s.startUtc,endExclusiveUtc:s.endExclusiveUtc,elapsedMs:s.elapsedMs,recordRef:s.recordRef,views:checked.views,direct:structuredClone(checked.direct)});cursor=b;
  }
  if(cursor!==end)return withheld('incomplete-window');
  const mechanisms=summarizeNamedRoleSlices(slices,w.elapsedMs);
  return {status:'compared',scope:'actual-occupied-timing-role-path-duration',elapsedMs:w.elapsedMs,mechanisms,directRoleFields:summarizeDirectRoleSlices(slices),directRolesIndependentOfNamedPaths:true,slotDurationsAreIndependent:true,slices,rankingAltered:false};
 }
 return {row(w){return w?.status==='conditional-clocks'?{status:'conditional-clocks',selected:null,alternatives:w.alternatives.map(a=>({id:a.id,status:a.status,window:a.status==='calendar-checked'&&a.window?window(a.window):null}))}:window(w);}};
}

// Shared by calendar-booking and Fortune elapsed-interval adapters. Only
// a checked physical roster may mark a slot absent, and an explicit inactive
// calendar state is required for inactivity. Unavailable is never absence.
export function directRoleFieldsForCheckedWitnesses(v,at){
 return levels.flatMap(level=>slots.map(slot=>{
  const id=level+'/'+(slot==='visible'?'stem':'branch')+'/'+slot,witness=v.witnesses[id]??null;
  const coverage=witness?'checked':v.availability[level].visible?'checked-absent':inactive.has(at[level].status)?'inactive':'withheld';
  return {level,slot,id,coverage,witness};
 }));
}

export function summarizeNamedRoleSlices(slices,elapsedMs){
 return slices[0].views.map(m=>{
   let durations={observed:0,'checked-absent':0,withheld:0};
   const paths=new Map();for(const s of slices){const v=s.views.find(x=>x.id===m.id);durations[v.state]+=s.elapsedMs;
    for(const x of v.paths){const t=paths.get(x.identity)??{identity:x.identity,path:x.path,elapsedMs:0};t.elapsedMs+=s.elapsedMs;paths.set(x.identity,t);}
   }
   const all=durations.observed===elapsedMs,common=all?[...paths.values()].filter(p=>p.elapsedMs===elapsedMs).map(x=>x.identity):null;
   return {id:m.id,durations,natalRouteObserved:m.natalRouteObserved,ownAbsenceCriterion:m.ownAbsenceCriterion,paths:[...paths.values()],observedThroughout:all,commonExactPathThroughout:common,fullPattern:'not-determined'};
  });
}

// Accumulate each slot on the same actual half-open elapsed intervals.
// Role runs reset at any intervening different role, absent or withheld
// slot; a continuing role may still change its exact physical witness.
export function summarizeDirectRoleSlices(slices){
 return slices[0].direct.map((field,i)=>{
  const coverage=Object.fromEntries(directCoverage.map(k=>[k,0])),roles=new Map();let last=null,run=0;
  for(const s of slices){
   const v=s.direct[i];coverage[v.coverage]+=s.elapsedMs;
   const w=v.witness;if(!w){last=null;run=0;continue;}
   const r=roles.get(w.role)??{role:w.role,elapsedMs:0,longestContinuousMs:0,witnesses:new Map()};
   run=last===w.role?run+s.elapsedMs:s.elapsedMs;last=w.role;r.elapsedMs+=s.elapsedMs;r.longestContinuousMs=Math.max(r.longestContinuousMs,run);
   const key=JSON.stringify([w.id,w.stem,w.branch,w.polarity]),fact=r.witnesses.get(key)??{...w,elapsedMs:0};fact.elapsedMs+=s.elapsedMs;r.witnesses.set(key,fact);roles.set(w.role,r);
  }
  return {level:field.level,slot:field.slot,id:field.id,coverage,roles:[...roles.values()].map(r=>({...r,witnesses:[...r.witnesses.values()]}))};
 });
}
