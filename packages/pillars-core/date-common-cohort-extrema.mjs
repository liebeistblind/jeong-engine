// Proposed private pure helper: edge-order sampling on nonempty common model
// intervals with independently located adjacent calendar cutover points.
export function commonExtremaOrders(cohorts,critical,forward,count=60000){
 if(!Number.isSafeInteger(count)||count<1||typeof forward!=='boolean'||!Array.isArray(cohorts)||!Array.isArray(critical))return null;
 let last=0;const ranges=[];
 for(const r of cohorts){if(!r||!Number.isSafeInteger(r.lo)||!Number.isSafeInteger(r.hi)||r.lo<last||r.lo>=r.hi||r.hi>count)return null;last=r.hi;ranges.push(forward?{lo:count-r.hi,hi:count-r.lo}:r);}
 if(critical.some(i=>!Number.isSafeInteger(i)||i<0||i>=count))return null;
 const out=new Set();
 for(const r of ranges){out.add(r.lo);out.add(r.hi-1);}
 for(const i of critical)if(ranges.some(r=>r.lo<=i&&i<r.hi))out.add(i);
 return [...out].sort((a,b)=>a-b);
}
