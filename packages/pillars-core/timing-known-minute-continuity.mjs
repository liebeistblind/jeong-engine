// The same modeled physical edge is used for the cumulative and continuous
// constraints. Longest shared runs cannot bridge an actual gap.
export function edgeContinuityProfiles(slices,paths){
 const n=slices.length,old=slices.map(s=>paths.every(k=>s.before.has(k))),incoming=slices.map(s=>paths.every(k=>s.after.has(k)));
 const tail=Array(n+1).fill(0),head=Array(n+1).fill(0),prefix=Array(n+1).fill(0),suffix=Array(n+1).fill(0);
 for(let i=0;i<n;i++){const d=slices[i].hi-slices[i].lo;tail[i+1]=old[i]?tail[i]+d:0;prefix[i+1]=Math.max(prefix[i],tail[i+1]);}
 for(let i=n-1;i>=0;i--){const d=slices[i].hi-slices[i].lo;head[i]=incoming[i]?head[i+1]+d:0;suffix[i]=Math.max(suffix[i+1],head[i]);}
 return slices.map((s,i)=>({
  duration:s.hi-s.lo,old:old[i],incoming:incoming[i],left:tail[i],right:head[i+1],
  baseline:Math.max(prefix[i],suffix[i+1])
 }));
}
// Interior constraint: if both sides hold in this slice, they touch.
// Exact zero-length side gaps are checked separately at the endpoints.
export function continuousEdgeRange(lower,upper,p,minimum){
 if(minimum<=p.baseline)return [lower,upper];
 if(p.old&&p.incoming)return p.left+p.duration+p.right>=minimum?[lower,upper]:[lower,-1];
 if(p.old)return [Math.max(lower,minimum-p.left),upper];
 if(p.incoming)return [lower,Math.min(upper,p.duration+p.right-minimum)];
 return [lower,-1];
}
export function longestEdgeRun(p,x){
 const merged=p.old&&p.incoming?p.left+p.duration+p.right:p.old?p.left+x:p.incoming?p.right+p.duration-x:0;
 // At a fixed cutover, a zero-length inactive side cannot break a run.
 const atBoundary=(x===0&&p.incoming)||(x===p.duration&&p.old)?p.left+p.duration+p.right:0;
 return Math.max(p.baseline,merged,atBoundary);
}
export function longestAtModeledEdge(slices,profiles,t){
 const i=slices.findIndex(s=>t<=s.hi),j=i===-1?slices.length-1:i,s=slices[j];
 return longestEdgeRun(profiles[j],Math.max(0,Math.min(s.hi-s.lo,t-s.lo)));
}
