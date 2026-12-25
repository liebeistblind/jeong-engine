// Physical root and exposure evidence, separate from numerical strength or predictions.
export const NATAL_ROOT_EXPOSURE_PROFILE='jeong-natal-root-exposure@1';
const positions=['year','month','day','hour'],phases=['Wood','Fire','Earth','Metal','Water'];
export function directionalRootKind(visible,other,hidden=false){
 if(!visible||!other)return 'withheld';
 if(!phases.includes(visible.element)||!phases.includes(other.element))return 'withheld';
 if(visible.element===other.element)return hidden?(visible.stem===other.stem?'exact-stem-root':'same-phase-root'):'same-phase-branch';
 if((phases.indexOf(visible.element)-phases.indexOf(other.element)+5)%5===1)return 'resource-support';
 return 'no-match';
}
export function directExposureKind(hidden,visible){
 if(!hidden||!visible||!phases.includes(hidden.element)||!phases.includes(visible.element))return 'withheld';
 if(hidden.element!==visible.element)return 'no-match';
 return hidden.stem===visible.stem?'exact-stem-exposure':'same-phase-exposure';
}
export function rootExposureFromBasics(rows,{withheldSlots=[],hiddenStemsFor}={}){
 const byPosition=Object.fromEntries(rows.map(r=>[r.position,r]));
 const withheld=new Set(withheldSlots);
 const stem=p=>!withheld.has(p+'/stem')?byPosition[p]?.stem??null:null;
 const branch=p=>!withheld.has(p+'/branch')?byPosition[p]?.branch??null:null;
 function namedRoster(p){
  const b=branch(p),actual=byPosition[p]?.hiddenStems;
  if(!b||!Array.isArray(actual))return null;
  const canonical=hiddenStemsFor(b.branch);
  // No nominal roster for a masked branch and no incompatible roster.
  const key=x=>[x.stem,x.role,x.element,x.polarity].join('/');
  return actual.length===canonical.length&&actual.every((x,i)=>key(x)===key(canonical[i]))?actual:null;
 }
 const witnesses={};
 const stems={},branches={},hidden={};
 for(const p of positions){
  const v=stem(p),b=branch(p),r=namedRoster(p);
  stems[p]=v?p+'/stem':null;branches[p]=b?p+'/branch':null;hidden[p]=r?r.map(h=>p+'/hidden/'+h.role):null;
  if(v)witnesses[stems[p]]={position:p,axis:'stem',stem:v.stem,element:v.element,polarity:v.polarity};
  if(b)witnesses[branches[p]]={position:p,axis:'branch',branch:b.branch,element:b.element};
  if(r)r.forEach((h,i)=>witnesses[hidden[p][i]]={position:p,axis:'hidden',branch:b.branch,role:h.role,stem:h.stem,element:h.element,polarity:h.polarity});
 }
 const roots=positions.map(position=>{
  const ref=stems[position];
  return {position,reference:ref,byBranch:positions.map(p=>{
   const b=branches[p],roster=hidden[p];
   const branchKind=directionalRootKind(witnesses[ref],witnesses[b]);
   return {position:p,branch:b,branchKind,hidden:!ref||!roster?null:roster.map(id=>({id,kind:directionalRootKind(witnesses[ref],witnesses[id],true)}))};
  })};
 });
 const exposures=positions.map(position=>{
  const roster=hidden[position];
  return {position,roster,rows:roster?.map(id=>{
   const origin=witnesses[id];
   // Retain physical Day-stem contact, but do not count it as a
   // non-Day Month exposure under the source-described narrow condition.
   const visible=positions.map(p=>({position:p,id:stems[p],kind:directExposureKind(origin,witnesses[stems[p]])}));
   const day=visible.find(v=>v.position==='day'),outer=visible.filter(v=>v.position!=='day');
   const stateFor=kind=>outer.some(v=>v.kind===kind)?'observed':outer.some(v=>v.kind==='withheld')?'withheld':'checked-absent';
   const exact=stateFor('exact-stem-exposure'),samePhase=stateFor('same-phase-exposure');
   const state=exact==='observed'||samePhase==='observed'?'observed':exact==='withheld'||samePhase==='withheld'?'withheld':'checked-absent';
   return {id,visible,dayContact:day,nonDayExposure:state,nonDayExactExposure:exact,nonDaySamePhaseExposure:samePhase,otherBranches:positions.filter(p=>p!==position).map(p=>({position:p,id:branches[p],kind:!branches[p]?'withheld':origin.element===witnesses[branches[p]].element?'same-phase-branch':'no-match'}))};
  })??null};
 });
 return {profile:NATAL_ROOT_EXPOSURE_PROFILE,witnesses,roots,exposures};
}
