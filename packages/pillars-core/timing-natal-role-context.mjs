import {timingCueLane} from './timing-outlook.mjs';

export const TIMING_NATAL_ROLE_CONTEXT_PROFILE='jeong-observed-role-natal-context@1';
const levels=['daeun','seun','wolun','ilun'];
const positions=['year','month','day','hour'];
const slots=['visible','principal'];

function contextFor(observed,table){
 if(!observed)return null;
 const exact=[],sameDirection=[],withheld=[];
 let checked=0;
 for(const position of positions)for(const slot of slots){
  if(position==='day'&&slot==='visible')continue; // The anchor is not a natal Peer occurrence.
  const entry=table[position],natal=slot==='visible'?entry?.visible:entry?.principal?.role;
  if(!natal){withheld.push({position,slot});continue;}
  checked++;
  const reference={position,slot,roleId:natal.id,stem:natal.target.stem};
  if(observed.id===natal.id)exact.push(reference);
  else if(observed.relation===natal.relation)sameDirection.push(reference);
 }
 return {roleId:observed.id,relation:observed.relation,stem:observed.target.stem,
  checked,exact,sameDirection,withheld};
}


/** Link exact or related Ten Gods to a structural rule only if both are
 * confirmed in the same period, natal position and corresponding sign axis.
 * A principal hidden stem belongs to the branch; do not attach a stem rule to it.
 */
function roleStructureLocations(view,positions){
 const results=[];
 for(const slot of slots){
  const row=view[slot],axis=slot==='visible'?'stem':'branch';
  if(!row)continue;
  for(const basis of ['exact','sameDirection'])for(const natal of row[basis]){
   if(natal.slot!==slot)continue;
   const signs=positions?.[natal.position]?.[axis];
   if(!signs?.natal||['ambiguous','unknown'].includes(signs.status))continue;
   const matches=signs.matches.filter(m=>m.category==='structural-relation').map(({id,label})=>({id,label,lane:timingCueLane(id)}));
   if(!matches.length)continue;
   results.push({position:natal.position,slot,axis,basis,role:{observed:row.roleId,natal:natal.roleId,observedStem:row.stem,natalStem:natal.stem},
    signs:{natal:signs.natal,observed:signs.observed},structural:matches});
  }
 }
 return results;
}

/** Keep current timing role and natal precedent separate for future narration.
 * A confirmed-only natal chart supplies only its known slots. A manually
 * selected Daeun reference must not be supplied as the active Daeun layer.
 */
export function timingNatalRoleContextFor(reading,layers,activeDaeun){
 const natal=reading.tenGods??reading.confirmedTenGods;
 const at=Object.fromEntries(levels.map(level=>{
  const layer=level==='daeun'?activeDaeun:layers[level],trace=layer?.roleTrace;
  const unavailable=reason=>[level,{status:reason,visible:null,principal:null}];
  if(!layer?.pillar)return unavailable(layer?.status??'withheld');
  if(!natal?.byPillar||!trace?.dayStem||trace.dayStem!==natal.anchor?.stem)
   return unavailable(trace?.dayStem?'unconfirmed-natal-role-table':(trace?.status??'unknown-day-stem'));
  const [visible,principal]=slots.map(slot=>contextFor(trace[slot],natal.byPillar));
  return [level,{status:(visible||principal)?'context-available':'no-observed-role',visible,principal}];
 }));
 const contextualRolePairs=Object.fromEntries(levels.map(level=>{
  const layer=level==='daeun'?activeDaeun:layers[level];
  const view=at[level];
  return [level,view.status==='context-available'&&layer?.positions?roleStructureLocations(view,layer.positions):null];
 }));
 return {profile:TIMING_NATAL_ROLE_CONTEXT_PROFILE,at,contextualRolePairs};
}

/** Explain evidence changes per period slot without using unchecked natal positions as negatives. */
export function compareTimingNatalRoleContexts(first,second){
 const at=Object.fromEntries(levels.map(level=>{
  const a=first.at[level],b=second.at[level];
  const compared=Object.fromEntries(slots.map(slot=>{
   const left=a[slot],right=b[slot];
   if(!left||!right)return [slot,{status:'withheld',beforeRole:left?.roleId??null,afterRole:right?.roleId??null,locations:null}];
   const index=source=>new Map(['exact','sameDirection','withheld'].flatMap(state=>
    source[state].map(({position,slot:natalSlot})=>[position+':'+natalSlot,state])));
   const earlier=index(left),later=index(right);
   const locations=positions.flatMap(position=>slots.flatMap(natalSlot=>{
    if(position==='day'&&natalSlot==='visible')return [];
    const key=position+':'+natalSlot,before=earlier.get(key)??'no-match',after=later.get(key)??'no-match';
    if(before===after&&before==='no-match')return [];
    const status=before==='withheld'||after==='withheld'?'withheld':
     before===after?'retained':before==='no-match'?'added':after==='no-match'?'removed':'changed-kind';
    return [{position,slot:natalSlot,status,before,after}];
   }));
   return [slot,{status:'compared',beforeRole:left.roleId,afterRole:right.roleId,locations}];
  }));
  return [level,{before:a.status,after:b.status,slots:compared}];
 }));
 return {profile:TIMING_NATAL_ROLE_CONTEXT_PROFILE,at};
}


/** Track whether a role-and-rule conjunction remains at a position, not
 * whether an isolated natal role or a structural event has disappeared. */
export function compareContextualRolePairs(first,second){
 const key=row=>row.position+':'+row.slot;
 const roles=role=>[role.observed,role.natal,role.observedStem,role.natalStem].join(':');
 const signs=row=>[row.signs.natal,row.signs.observed,...row.structural.map(r=>r.id).sort()].join(':');
 const out=Object.fromEntries(levels.map(level=>{
  const a=first.contextualRolePairs[level],b=second.contextualRolePairs[level];
  if(!a||!b)return [level,{status:'withheld',before:a,after:b,delta:null}];
  const early=new Map(a.map(row=>[key(row),row])),later=new Map(b.map(row=>[key(row),row]));
  const delta=[...new Set([...early.keys(),...later.keys()])].map(location=>{
   const x=early.get(location)??null,y=later.get(location)??null;
   const roleChanged=x&&y?roles(x.role)!==roles(y.role):null;
   const structuralChanged=x&&y?signs(x)!==signs(y):null;
   const status=!x?'new-paired-evidence':!y?'paired-evidence-no-longer-shared':
    roleChanged||structuralChanged?'paired-basis-changed':'same-paired-evidence';
   const {position,slot}=x??y;
   return {position,slot,status,before:x,after:y,roleChanged,structuralChanged};
  });
  return [level,{status:'compared',before:a,after:b,delta}];
 }));
 // The same exact natal position, stem roles, signs and complete rule
 // set may still be supported by other checked timing levels at both
 // observations. This is endpoint evidence, not elapsed continuity.
 const same=(a,b)=>a&&b&&a.position===b.position&&a.slot===b.slot&&a.axis===b.axis&&
  a.basis===b.basis&&roles(a.role)===roles(b.role)&&signs(a)===signs(b);
 for(const level of levels)for(const row of out[level].delta??[]){
  const retainedFor=occurrence=>levels.filter(other=>other!==level&&out[other].delta?.some(item=>
   item.status==='same-paired-evidence'&&same(item.before,occurrence)&&same(item.after,occurrence)));
  if(row.status==='paired-basis-changed'){
   // The outgoing and incoming conjunctions can be different, yet each
   // may already have an independent, exact witness at both endpoints.
   const before=retainedFor(row.before),after=retainedFor(row.after);
   if(before.length||after.length)row.replacementRetained={before,after};
   continue;
  }
  if(!['new-paired-evidence','paired-evidence-no-longer-shared'].includes(row.status))continue;
  const occurrence=row.before??row.after;
  const retained=retainedFor(occurrence);
  if(retained.length)row.retainedOtherLevels=retained;
  // Compare the two verified endpoints. The earlier level can lose the
  // same complete conjunction that the later level gains, even when no
  // period retains it. Do not infer a continuous interval between dates.
  if(row.status==='new-paired-evidence'){
   const earlier=levels.filter(other=>other!==level&&out[other].delta?.some(item=>
    item.status==='paired-evidence-no-longer-shared'&&same(item.before,occurrence)));
   if(earlier.length)row.earlierOtherLevels=earlier;
  }
 }
 return out;
}
