// Internal half-open interval intersection on ordered disjoint sets.
// Inputs are retained recorded-minute model offsets, not clock estimates.
export function intersectRecordedMinuteCohorts(first,second){
 const out=[];let i=0,j=0;
 while(i<first.length&&j<second.length){
  const a=first[i],b=second[j],lo=Math.max(a.lo,b.lo),hi=Math.min(a.hi,b.hi);
  if(lo<hi)out.push({lo,hi});
  if(a.hi===b.hi){i++;j++;}else if(a.hi<b.hi)i++;else j++;
 }
 return out;
}
