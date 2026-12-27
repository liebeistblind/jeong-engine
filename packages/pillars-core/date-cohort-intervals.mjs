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

// For each booking, intersect the verified cohorts of all OTHER bookings.
// This is a conditional domain, not the full common set; an empty domain
// has no duration range, and is not an elapsed duration of zero.
export function otherRecordedMinuteCohorts(sets,count=60000){
 if(!Array.isArray(sets)||sets.length<2||sets.length>14||!Number.isSafeInteger(count)||count<1)return null;
 for(const ranges of sets){
  if(!Array.isArray(ranges))return null;
  let last=0;for(const r of ranges){if(!r||!Number.isSafeInteger(r.lo)||!Number.isSafeInteger(r.hi)||r.lo<last||r.lo<0||r.hi>count||r.hi<=r.lo)return null;last=r.hi;}
 }
 const domain=[{lo:0,hi:count}],prefix=[domain],suffix=Array(sets.length+1);suffix[sets.length]=domain;
 for(const ranges of sets)prefix.push(intersectRecordedMinuteCohorts(prefix.at(-1),ranges));
 for(let i=sets.length-1;i>=0;i--)suffix[i]=intersectRecordedMinuteCohorts(sets[i],suffix[i+1]);
 return sets.map((_,i)=>intersectRecordedMinuteCohorts(prefix[i],suffix[i+1]));
}
