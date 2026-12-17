// Compare the share of each elapsed booked window, independently of absolute
// match duration. Unchecked time gives an upper bound, not observed support.
export function dateRuleWindowFractions(first,second){
 const fraction=({observedMs,upperMs,windowMs}={})=>{
  if(![observedMs,upperMs,windowMs].every(Number.isSafeInteger)||windowMs<=0||
     observedMs<0||upperMs<observedMs||upperMs>windowMs)return null;
  return {observedMs,upperMs,windowMs};
 };
 const a=fraction(first??undefined),b=fraction(second??undefined);
 // Compare integer cross-products so equal fractions and touching bounds never
 // become a strict ordering after rounding for display.
 const cross=(left,leftMs,right,rightMs)=>BigInt(left[leftMs])*BigInt(right.windowMs)-BigInt(right[rightMs])*BigInt(left.windowMs);
 const comparison=!a||!b?'not-comparable':
  cross(a,'observedMs',b,'upperMs')>0n?'first-larger-share':
  cross(b,'observedMs',a,'upperMs')>0n?'second-larger-share':
  a.observedMs!==a.upperMs||b.observedMs!==b.upperMs?'ordering-unresolved':'equal-checked-share';
 return {comparison,first:a,second:b};
}
