import {climateSignMembership} from './natal-climate-observation.mjs';

export const TIMING_CLIMATE_CONTEXT_PROFILE='jeong-observed-climate-context@1';
const levels=['daeun','seun','wolun','ilun'];
const signAxes=['stem','branch'];
const climateAxes=['thermal','moisture'];
const axisCategories={thermal:['cold','warm'],moisture:['dry','moist']};
/** undefined = unavailable; null = checked sign with no assigned category. */
export function compareClimateAxisMembership(axis,reference,incoming){
 if(!Object.hasOwn(axisCategories,axis))return 'withheld';
 const allowed=axisCategories[axis];
 if(reference===undefined||incoming===undefined||[reference,incoming].some(x=>x!==null&&!allowed.includes(x)))return 'withheld';
 if(reference===null||incoming===null)return 'unassigned';
 return reference===incoming?'same':'opposite';
}


function contextForAxis(natal,climateAxis,membership){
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

function slotContext(natal,axis,layer){
 const sign=layer.pillar?.[axis]??null;
 const membership=climateSignMembership(axis,sign);
 if(!membership)return null;
 const trace=axis==='stem'?layer.roleTrace?.visible:layer.roleTrace?.principal;
 // For the branch, the Ten God belongs to the principal hidden stem;
 // it is not a climate classification of that hidden stem.
 const role=trace?{basis:axis==='stem'?'visible-stem':'principal-hidden-stem',
  id:trace.id,stem:trace.target.stem,dayStem:layer.roleTrace.dayStem}:null;
 return {sign,role,axes:Object.fromEntries(climateAxes.map(k=>[k,contextForAxis(natal,k,membership)]))};
}

/** Compare actual period signs to the natal month and physical visible slots.
 * The selected reference decade is not substituted for the modeled current one. */
export function timingClimateContextFor(natal,layers,activeDaeun){
 const at=Object.fromEntries(levels.map(level=>{
  const view=level==='daeun'?activeDaeun:layers[level];
  if(!view?.pillar)return [level,{status:view?.status??'withheld',pillar:null,slots:null}];
  return [level,{status:view.status,pillar:view.pillar.pillar,
   slots:Object.fromEntries(signAxes.map(axis=>[axis,slotContext(natal,axis,view)]))}];
 }));
 return {profile:TIMING_CLIMATE_CONTEXT_PROFILE,natalMonth:natal.month,natalSlots:natal.slots,at};
}

function compareAxis(before,after){
 if(!before||!after)return null;
 const status=before.category===null&&after.category===null?'both-unassigned':before.category===after.category?'same-membership':
  before.category===null?'membership-added':after.category===null?'membership-ended':'changed-membership';
 return {status,before,after};
}

/** Endpoint evidence only, not elapsed continuity or a favorable outcome. */
export function compareTimingClimateContexts(before,after){
 const sameNatal=JSON.stringify(before.natalSlots)===JSON.stringify(after.natalSlots)&&JSON.stringify(before.natalMonth)===JSON.stringify(after.natalMonth);
 if(!sameNatal)return {profile:TIMING_CLIMATE_CONTEXT_PROFILE,status:'incompatible-natal-basis',natalSlots:null,at:null};
 return {profile:TIMING_CLIMATE_CONTEXT_PROFILE,status:'compared',natalSlots:before.natalSlots,at:Object.fromEntries(levels.map(level=>{
  const a=before.at[level],b=after.at[level];
  if(!a?.slots||!b?.slots)return [level,{status:'withheld',beforeStatus:a?.status??'withheld',afterStatus:b?.status??'withheld',slots:null}];
  const slots=Object.fromEntries(signAxes.map(axis=>{
   const left=a.slots[axis],right=b.slots[axis];
   if(!left||!right)return [axis,{status:'withheld',before:left,after:right,axes:null}];
   return [axis,{status:left.sign===right.sign?'same-sign':'changed-sign',before:left.sign,after:right.sign,
    beforeRole:left.role,afterRole:right.role,
    axes:Object.fromEntries(climateAxes.map(k=>[k,compareAxis(left.axes[k],right.axes[k])]))}];
  }));
  return [level,{status:'compared',beforeStatus:a.status,afterStatus:b.status,slots}];
 }))};
}
