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
 return {profile:TIMING_NATAL_ROLE_CONTEXT_PROFILE,at};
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
