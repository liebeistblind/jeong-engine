// One-edge mathematical reducer. Fixed check intervals retain the
// exact old/new path sets; only one personal Daeun edge is permitted to move.
import {edgeContinuityProfiles,continuousEdgeRange,longestEdgeRun} from './timing-known-minute-continuity.mjs';
const integer=Number.isSafeInteger;
function prepare(slices){
 if(!Array.isArray(slices)||!slices.length||slices.some((s,i)=>!integer(s.lo)||!integer(s.hi)||s.hi<=s.lo||i&&s.lo!==slices[i-1].hi||!(s.before instanceof Set)||!(s.after instanceof Set)))throw Error('invalid slices');
 return {start:slices[0].lo,end:slices.at(-1).hi,slices};
}
function features(s,paths){
 return [...paths.map(k=>s.has(k)),paths.every(k=>s.has(k))].map(Number);
}
export function exactEdgeFeasibleRanges(slices,conditions,jointMinimum,continuousMinimum=0){
 const domain=prepare(slices),paths=conditions.map(x=>x.path),mins=[...conditions.map(x=>x.minimumMs),jointMinimum],n=mins.length;
 if(paths.length<2||paths.length>6||new Set(paths).size!==paths.length||mins.some(m=>!integer(m)||m<1||m>domain.end-domain.start))throw Error('invalid conditions');
 if(!integer(continuousMinimum)||continuousMinimum<0||continuousMinimum>domain.end-domain.start)throw Error('invalid continuity constraint');
 const continuity=continuousMinimum?edgeContinuityProfiles(slices,paths):null;
 const rows=slices.map(s=>({...s,old:features(s.before,paths),next:features(s.after,paths)})),durations=Array(n).fill(0);
 for(const s of rows)for(let k=0;k<n;k++)durations[k]+=s.next[k]*(s.hi-s.lo);
 const ranges=[];const append=(lo,hi)=>{if(lo>hi)return;const r={lo,hi},last=ranges.at(-1);if(last&&r.lo<=last.hi+1)last.hi=Math.max(last.hi,r.hi);else ranges.push(r);};
 for(const [i,s] of rows.entries()){
  const d=s.hi-s.lo;let lower=0,upper=d;
  for(let k=0;k<n;k++){
   [lower,upper]=tightenEdgeBounds(lower,upper,s.old[k]===1,s.next[k]===1,durations[k],mins[k]);
  }
  if(continuity){
   const p=continuity[i],a=lower,b=upper;
   // Disjoint interior and exact endpoint checks; an inactive half with
   // zero elapsed time cannot create a false break at a calendar cutover.
   if(a<=0&&b>=0&&longestEdgeRun(p,0)>=continuousMinimum)append(s.lo,s.lo);
   [lower,upper]=continuousEdgeRange(Math.max(a,1),Math.min(b,d-1),p,continuousMinimum);
   append(s.lo+lower,s.lo+upper);
   if(a<=d&&b>=d&&longestEdgeRun(p,d)>=continuousMinimum)append(s.hi,s.hi);
  }else append(s.lo+lower,s.lo+upper);
  for(let k=0;k<n;k++)durations[k]+=(s.old[k]-s.next[k])*d;
 }
 return ranges;
}

export function tightenEdgeBounds(lower,upper,old,incoming,initial,minimum){const slope=Number(old)-Number(incoming),required=minimum-initial;if(slope===1)lower=Math.max(lower,required);else if(slope===-1)upper=Math.min(upper,initial-minimum);else if(required>0)upper=-1;return [lower,upper];}
