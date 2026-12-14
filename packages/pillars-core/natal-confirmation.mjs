/** Keep a whole natal position only when every candidate agrees. */
const positions = ['year','month','day','hour'];
export function commonNatalPositions(candidates) {
 if (!Array.isArray(candidates) || candidates.length < 2) return null;
 const statuses = {};
 const pillars = {};
 for (const pos of positions) {
  const first = candidates[0][pos];
  if (first && candidates.every(c => c[pos]?.pillar === first.pillar)) {
   statuses[pos] = 'confirmed';
   pillars[pos] = first;
  } else {
   statuses[pos] = candidates.every(c => !c[pos]) ? 'unknown' : 'ambiguous';
   pillars[pos] = null;
  }
 }
 return {pillars,statuses};
}
