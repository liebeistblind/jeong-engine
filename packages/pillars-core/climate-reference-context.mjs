// Shared qualitative climate witness rules. No weighting or outcome ranking.
const axisCategories={thermal:['cold','warm'],moisture:['dry','moist']};
/** undefined = unavailable; null = checked sign with no assigned category. */
export function compareClimateAxisMembership(axis,reference,incoming){
 if(!Object.hasOwn(axisCategories,axis))return 'withheld';
 const allowed=axisCategories[axis];
 if(reference===undefined||incoming===undefined||[reference,incoming].some(x=>x!==null&&!allowed.includes(x)))return 'withheld';
 if(reference===null||incoming===null)return 'unassigned';
 return reference===incoming?'same':'opposite';
}


export function climateReferenceContextForAxis(natal,climateAxis,membership){
 const month=natal.month;
 const category=membership[climateAxis];
 const monthCategory=month[climateAxis];
 const monthRelation=compareClimateAxisMembership(climateAxis,month.status==='checked'?monthCategory:undefined,category);
 // Keep each physical natal sign exactly once. A missing sign is not an
 // observed nonmatch, and an unassigned category is not a zero effect.
 const same=[],opposite=[],unassigned=[],withheld=[],notCompared=[];
 for(const row of natal.slots){
  const location=row.position+'/'+row.axis;
  if(row.status!=='checked')withheld.push(location);
  else if(category===null)notCompared.push(location);
  else if(row[climateAxis]===null)unassigned.push(location);
  else if(category===row[climateAxis])same.push(location);
  else opposite.push(location);
 }
 const sameStatus=category===null?'unassigned':same.length?'present':withheld.length?'unresolved':'checked-absent';
 return {category,monthCategory,monthRelation,sameStatus,same,opposite,unassigned,withheld,notCompared};
}

