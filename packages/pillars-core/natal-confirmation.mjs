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
 const signs=Object.fromEntries(positions.map(pos=>[pos,Object.fromEntries(['stem','branch'].map(kind=>{
  const values=candidates.map(candidate=>candidate[pos]?.[kind]??null);
  const first=values[0];
  if(first!==null&&values.every(value=>value===first))return [kind,{value:first,status:'confirmed'}];
  return [kind,{value:null,status:values.every(value=>value===null)?'unknown':'ambiguous'}];
 }))]));
 return {pillars,statuses,signs};
}
