// Experimental recorded-minute edge model. Uses the verified calendar and
// named-role basis; supports one verified active or first-active Daeun edge
// within a recorded birth minute. No exact birth clock is selected.
import {chart,daeunPeriodAtAge,dayPillarReferenceFor,natalRootExposureFor,natalBalanceRoutesFor} from './index.mjs';
import {modeledDaeunCalendarWindow} from './daeun-windows.mjs';
import {currentDaeun} from './current-calendar-periods.mjs';
import {dateDaeunMinuteModel} from './date-daeun-window.mjs';
import {timingBalanceContextFor} from './timing-balance-routes.mjs';
import {periodRootExposure} from './timing-root-exposure.mjs';
import {timedNamedRoleRoutes} from './timed-named-role-routes.mjs';
import {prepareKnownMinuteMonthlyRoleBasis} from './timing-known-minute-role-basis.mjs';
import {exactEdgeFeasibleRanges} from './timing-known-minute-edge-thresholds.mjs';
import {edgeContinuityProfiles,longestAtModeledEdge} from './timing-known-minute-continuity.mjs';
import {intersectRecordedMinuteCohorts,otherRecordedMinuteCohorts} from './date-cohort-intervals.mjs';
import {commonExtremaOrders} from './date-common-cohort-extrema.mjs';
const withheld=reason=>Object.freeze({status:'withheld',reason});
const totalAlternatives=60000;
const cohortQueries=new WeakMap();
const isPos=x=>Number.isSafeInteger(x)&&x>0;
const stamp=t=>new Date(t).toISOString();
const exactKey=(v,m,x)=>JSON.stringify([v.dayStem,m.id,x.key,x.fromSign,x.toSign,x.fromBranch,x.toBranch]);
export function prepareRecordedMinuteVariableEdgeStudy(birth,first,second,options={}){
 let raw,reading,model;try{
  raw=prepareKnownMinuteMonthlyRoleBasis(birth,first,second,options);
  if(raw.status!=='checked-known-minute-month')return withheld(raw.reason);
  if(!isPos(raw.uncertainDaeunMs)||raw.unresolvedDaeunMs!==raw.uncertainDaeunMs)return withheld('complete-active-to-active-edge-required');
  const d=options.direction??'';
  reading=chart({...birth,daeunDirection:d==='birth-rule'?'':d,daeunSex:d==='birth-rule'?birth.daeunSex:''});
  model=dateDaeunMinuteModel(reading.daeun,reading.birthClock);
 }catch{return withheld('known-minute-basis-unavailable');}
 if(!model||!['forward','reverse'].includes(reading.daeun.direction))return withheld('same-reference-term-required');
 const u=raw.slices.filter(s=>s.daeunStatus==='conditional-minute');
 const clippedLow=Date.parse(u[0]?.startUtc),clippedHigh=Date.parse(u.at(-1)?.endExclusiveUtc),start=Date.parse(raw.startUtc),end=Date.parse(raw.endExclusiveUtc);
 if(!Number.isSafeInteger(clippedLow)||!Number.isSafeInteger(clippedHigh)||clippedLow<start||clippedHigh>end||clippedHigh-clippedLow!==raw.uncertainDaeunMs||u.some((x,i)=>i&&u[i-1].endExclusiveUtc!==x.startUtc))return withheld('contiguous-uncertain-edge-window-required');
 const base=Date.parse(model.earliestUtc),term=Date.parse(model.termUtc),clock=reading.birthClock,daeun=reading.daeun;
 if(!Number.isSafeInteger(base)||!Number.isSafeInteger(term))return withheld('invalid-same-term-anchor');
 function pair(order){
  const offset=daeun.direction==='forward'?59999-order:order,t=base+offset;
  const age=Math.abs(term-t)/86400000/3;
  return [{...daeun,firstAgeYears:age,periods:daeun.periods.map((r,i)=>({...r,startsAtAgeYears:age+i*10}))},{...clock,utc:stamp(t)}];
 }
 const incoming=currentDaeun(...pair(0),clippedLow),previous=currentDaeun(...pair(59999),clippedLow);
 const firstActive=previous.status==='before-first'&&incoming.status==='current'&&incoming.order===1;
 if(!firstActive&&(previous.status!=='current'||incoming.status!=='current'||previous.order+1!==incoming.order||previous.pillar.pillar===incoming.pillar.pillar))return withheld('known-active-or-first-active-boundary-required');
 if(!firstActive&&raw.notActiveDaeunMs!==0)return withheld('other-coverage-boundary-unverified');
 const signs=[firstActive?null:previous.pillar.pillar,incoming.pillar.pillar],low=Date.parse(incoming.startUtc);
 let high;
 if(firstActive){const [late,c]=pair(59999),p=daeunPeriodAtAge(late,late.firstAgeYears),w=modeledDaeunCalendarWindow(p,Date.parse(c.utc),term);if(!w||w.order!==1)return withheld('first-active-boundary-unverified');high=Date.parse(w.startUtc);}
 else high=Date.parse(previous.endExclusiveUtc);
 if(!Number.isSafeInteger(low)||!Number.isSafeInteger(high)||high<=low||Math.max(low,start)!==clippedLow||Math.min(high,end)!==clippedHigh)return withheld('clipped-edge-endpoints-unverified');
 // Compute the complete physical activated Daeun edge even if one or both
 // limits lie outside the requested observation window. Only occupied
 // portions of the actual requested window contribute to a duration.
 const edge=order=>{const p=currentDaeun(...pair(order),high);if(p.status!=='current'||p.order!==incoming.order||p.pillar.pillar!==signs[1])throw Error('edge-period-unverified');return Date.parse(p.startUtc);};
 try{if(edge(0)!==low||edge(59999)!==high||edge(29999)<low||edge(29999)>high)return withheld('edge-endpoints-unverified');}catch{return withheld('edge-endpoints-unverified');}
 const physical=natalRootExposureFor(reading),balance=natalBalanceRoutesFor(reading),bound=sign=>sign?{status:'at-observation',pillar:dayPillarReferenceFor(...sign.split(' '))}:{status:'withheld',pillar:null};
 function roster(s,sign){
  const ctx=timingBalanceContextFor(balance,Object.fromEntries(['seun','wolun','ilun'].map(l=>[l,bound(s.checked[l])])),bound(sign));
  const v=timedNamedRoleRoutes({balanceContext:ctx,rootExposure:periodRootExposure(physical,ctx)});
  if(v.status!=='observed-timed-named-role-routes'||v.unknownNatal.length||v.dayStem!==raw.dayStem)throw Error('physical-period-roster-unverified');
  return new Set(v.mechanisms.flatMap(m=>m.pairs.filter(x=>x.scope!=='natal').map(x=>exactKey(v,m,x))));
 }
 let slices;try{
  slices=raw.slices.map(s=>{
   const lo=Date.parse(s.startUtc),hi=Date.parse(s.endExclusiveUtc);
   if(s.daeunStatus==='conditional-minute')return {lo,hi,before:roster(s,signs[0]),after:roster(s,signs[1])};
   if(s.daeunStatus!=='stable'&&!(firstActive&&s.daeunStatus==='before-first'))throw Error('incomplete-outside-coverage');
   const checked=roster(s,s.checked.daeun);if(checked.size!==s.pathKeys.length||s.pathKeys.some(k=>!checked.has(k)))throw Error('stable-path-roster-changed');
   return {lo,hi,before:checked,after:checked};
  });
 }catch{return withheld('verified-slice-roster-required');}
 const keys=[...new Set(slices.flatMap(s=>[...s.before,...s.after]))].sort(),keySet=new Set(keys);
 function find(value,strict=false){let a=0,b=totalAlternatives;while(a<b){const m=(a+b)>>1,t=edge(m);if(t<value||strict&&t===value)a=m+1;else b=m;}return a;}
 // Range extrema occur at adjacent feasible modeled edge samples around
 // each fixed slice cutover (piecewise affine), plus the two exact extremes.
 const orders=new Set([0,59999]);for(const s of slices){for(const t of [s.lo,s.hi])if(t>=low&&t<=high){const at=find(t),after=find(t,true);if(at<60000)orders.add(at);if(at>0)orders.add(at-1);if(after<60000)orders.add(after);}}
 const extremaEdges=[...orders].map(edge);
 function durations(paths,t){let individual=Array(paths.length).fill(0),shared=0;for(const s of slices){const d=s.hi-s.lo,b=Math.max(0,Math.min(d,t-s.lo)),a=d-b;const old=paths.map(k=>s.before.has(k)),next=paths.map(k=>s.after.has(k));for(let i=0;i<paths.length;i++)individual[i]+=(old[i]?b:0)+(next[i]?a:0);shared+=(old.every(Boolean)?b:0)+(next.every(Boolean)?a:0);}return [...individual,shared];}
 function queryInternal(conditions,minimumJointMs,minimumContinuousMs=0){
   if(!Array.isArray(conditions)||conditions.length<2||conditions.length>6||!isPos(minimumJointMs)||minimumJointMs>raw.elapsedMs||!Number.isSafeInteger(minimumContinuousMs)||minimumContinuousMs<0||minimumContinuousMs>raw.elapsedMs||Array.from(conditions).some(c=>!c||!keySet.has(c.path)||!isPos(c.minimumMs)||c.minimumMs>raw.elapsedMs)||new Set(conditions.map(x=>x.path)).size!==conditions.length)return withheld('invalid-condition-domain');
   const paths=conditions.map(c=>c.path);
   try{
    const ranges=exactEdgeFeasibleRanges(slices,conditions,minimumJointMs,minimumContinuousMs);
    if(ranges.length&&ranges[0].lo===start&&low<start)ranges[0].lo=low;
    if(ranges.length&&ranges.at(-1).hi===end&&high>end)ranges.at(-1).hi=high;
    const feasibleRanges=ranges.map(r=>({lo:Math.max(r.lo,low),hi:Math.min(r.hi,high)})).filter(r=>r.lo<=r.hi);
    let feasible=0;const cohorts=[];
    for(const r of feasibleRanges){const a=find(r.lo),b=find(r.hi,true);feasible+=b-a;if(b>a)cohorts.push(daeun.direction==='forward'?{lo:60000-b,hi:60000-a}:{lo:a,hi:b});}
    cohorts.sort((a,b)=>a.lo-b.lo);
    const profiles=[...paths.map(k=>[k]),paths].map(p=>edgeContinuityProfiles(slices,p));
    function summarize(models){
     if(!models.length)return null;
     const bounds=Array.from({length:paths.length+1},()=>({minMs:Infinity,maxMs:0})),continuousBounds=profiles.map(()=>({minMs:Infinity,maxMs:0}));
     for(const t of models){
      for(const [i,d] of durations(paths,t).entries()){bounds[i].minMs=Math.min(bounds[i].minMs,d);bounds[i].maxMs=Math.max(bounds[i].maxMs,d);}
      for(const [i,p] of profiles.entries()){
       const d=longestAtModeledEdge(slices,p,t);continuousBounds[i].minMs=Math.min(continuousBounds[i].minMs,d);continuousBounds[i].maxMs=Math.max(continuousBounds[i].maxMs,d);
      }
     }
     return {individualBounds:bounds.slice(0,-1),sharedBounds:bounds.at(-1),individualContinuousBounds:continuousBounds.slice(0,-1),sharedContinuousBounds:continuousBounds.at(-1)};
    }
    // Restrict to the intersection of every booking's feasible *same birth
    // minute* models. The private intervals remain inside this closure. For
    // each disjoint cohort inspect its endpoints and every critical order
    // within it, including exact calendar cutovers and neighboring samples.
    function summarizeCommon(common){
     const picked=commonExtremaOrders(common,[...orders],daeun.direction==='forward',totalAlternatives);
     if(!picked?.length)return null;
     return summarize(picked.map(edge));
    }
    return {cohorts,summarizeCommon,result:{status:feasible===0?'no-modeled-birth-instant-meets-all':feasible===totalAlternatives?'every-modeled-birth-instant-meets-all':'some-modeled-birth-instants-meet-all',...summarize(extremaEdges),minimumContinuousMs,every:feasible===totalAlternatives,possible:feasible>0,selectedBirthClock:null,countsAreProbabilities:false,scope:firstActive?'modeled-first-active-edge':'modeled-single-edge-including-clipped-window'}};
   }catch{return withheld('unverified-variable-edge-query');}
  }
 const study=Object.freeze({status:'prepared-recorded-minute-variable-edge-study',scope:firstActive?'first-modeled-daeun-edge':'single-active-daeun-edge-including-clipped-window',basis:raw.basis,startUtc:raw.startUtc,endExclusiveUtc:raw.endExclusiveUtc,elapsedMs:raw.elapsedMs,uncertainDaeunMs:raw.uncertainDaeunMs,edgeRange:Object.freeze([stamp(low),stamp(high)]),keys:Object.freeze(keys),selectedBirthClock:null,countsAreProbabilities:false,
  query(conditions,minimumJointMs,minimumContinuousMs=0){const checked=queryInternal(conditions,minimumJointMs,minimumContinuousMs);return checked.result??checked;}});
 cohortQueries.set(study,{birthBasis:JSON.stringify([raw.basis,model.earliestUtc,model.termUtc,daeun.direction]),run:queryInternal});
 return study;
}

// The private modeled birth-offset intervals never leave this helper. Stable
// windows supply an already checked boolean; variable windows must be
// prepared by the verified model and belong to the same anchor and minute.
export function compareRecordedMinuteCohortQueries(queries){
 if(!Array.isArray(queries)||queries.length<2||queries.length>14)return withheld('distinct-booking-specs-required');
 let basis=null,common=[{lo:0,hi:60000}];const results=[],summaries=[],cohorts=[];
 for(const q of queries){
  const checked=q?.study?cohortQueries.get(q.study):null;let row,intervals;
  if(checked){
   if(basis!==null&&basis!==checked.birthBasis)return withheld('same-recorded-minute-required');basis=checked.birthBasis;
   const v=checked.run(q.conditions,q.minimumJointMs,q.minimumContinuousMs??0);if(!v.result)return v;row=v.result;intervals=v.cohorts;summaries.push(v.summarizeCommon);
  }else if(q?.stableResult&&typeof q.stableResult.possible==='boolean'){
   row=q.stableResult;intervals=row.possible?[{lo:0,hi:60000}]:[];summaries.push(()=>({individualBounds:row.individualBounds,sharedBounds:row.sharedBounds,individualContinuousBounds:row.individualContinuousBounds,sharedContinuousBounds:row.sharedContinuousBounds}));
  }else return withheld('unverified-booking-query');
  common=intersectRecordedMinuteCohorts(common,intervals);results.push(row);cohorts.push(intervals);
 }
 const commonPossible=common.length>0,commonEvery=common.reduce((n,r)=>n+r.hi-r.lo,0)===totalAlternatives;
 let commonBounds;
 try{commonBounds=commonPossible?summaries.map(fn=>fn(common)):results.map(()=>null);}catch{return withheld('unverified-common-duration-range');}
 if(commonPossible&&commonBounds.some(x=>!x||!x.sharedBounds||!x.sharedContinuousBounds))return withheld('unverified-common-duration-range');
 // Conditional ranges on every OTHER window's verified models. Their own
 // duration requirements remain unapplied to the target row. If the other
 // windows disagree already, return null rather than a fabricated zero.
 const others=otherRecordedMinuteCohorts(cohorts,totalAlternatives);
 if(!others)return withheld('unverified-other-booking-cohorts');
 const same=(a,b)=>a.length===b.length&&a.every((r,i)=>r.lo===b[i].lo&&r.hi===b[i].hi);
 let otherWindowsBounds;
 try{otherWindowsBounds=others.map((domain,i)=>{
  if(!domain.length)return null;
  if(same(domain,common))return commonBounds[i];
  if(domain.length===1&&domain[0].lo===0&&domain[0].hi===totalAlternatives){
   const {individualBounds,sharedBounds,individualContinuousBounds,sharedContinuousBounds}=results[i];
   return {individualBounds,sharedBounds,individualContinuousBounds,sharedContinuousBounds};
  }
  return summaries[i](domain);
 });}catch{return withheld('unverified-other-booking-duration-range');}
 if(otherWindowsBounds.some((x,i)=>others[i].length&&(!x||!x.sharedBounds||!x.sharedContinuousBounds)))return withheld('unverified-other-booking-duration-range');

 return {status:results.every(r=>r.possible)?commonPossible?'same-recorded-minute-cohort-possible':'separate-modeled-cohorts-only':'at-least-one-window-cannot-meet-conditions',commonPossible,commonEvery,results:results.map((row,i)=>({...row,commonBounds:commonBounds[i],otherWindowsBounds:otherWindowsBounds[i]})),selectedBirthClock:null,countsAreProbabilities:false};
}
