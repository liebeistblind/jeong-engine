// Directional elemental mechanisms. Never treats a counterpart as a favorable balancing element or a compatibility score.
import {balanceRoleFamily,routeEvidenceState} from './natal-balance-routes.mjs';
import {hiddenStemsFor} from './index.mjs';
export const RELATIONSHIP_BALANCE_ROUTE_PROFILE='jeong-directional-conditional-elemental-routes@1';
const families=['peer','output','wealth','authority','resource'];
function directedWitness(position,axis,slot,branch,role){
 return {source:'incoming',position,axis,slot,branch,stem:role.target.stem,phase:role.target.element,polarity:role.target.polarity,tenGod:role.id,relation:role.relation,family:balanceRoleFamily(role.relation)};
}
function direction(reference,incoming,rolePositions){
 const anchor=reference.anchor,witnesses={},slots=incoming.slots.map(slot=>{
  const {position,axis}=slot,entry=rolePositions[position];
  if(slot.status!=='checked')return {position,axis,state:'withheld-position',witnessIds:null};
  if(!anchor)return {position,axis,state:'withheld-reference',witnessIds:null};
  if(entry?.anchor!==anchor.stem)return {position,axis,state:'withheld-reference',witnessIds:null};
  const roleValid=(role,stem)=>role?.day?.stem===anchor.stem&&role?.target?.stem===stem;
  let rows=null;
  if(axis==='stem'){
   if(entry.target===slot.sign&&roleValid(entry.role,slot.sign))rows=[directedWitness(position,axis,'visible',null,entry.role)];
  }else if(entry.hiddenRoster?.status==='derived'&&entry.hiddenRoster.branch===slot.sign){
   const roster=entry.hiddenRoster.slots??[],expected=hiddenStemsFor(slot.sign);
   if(roster.length===expected.length&&roster.every((w,i)=>w.stem===expected[i].stem&&w.slot===expected[i].role&&roleValid(w.role,w.stem)))
    rows=roster.map(w=>directedWitness(position,axis,w.slot,slot.sign,w.role));
  }
  if(!rows)return {position,axis,state:'withheld-role',witnessIds:null};
  const witnessIds=rows.map(w=>{const id='incoming/'+position+'/'+axis+'/'+w.slot;witnesses[id]=w;return id;});
  return {position,axis,state:'checked',witnessIds};
 });
 // Incoming Day Stem is an actual counterpart sign. It is not the reference's own excluded self.
 const incomingRoles=Object.fromEntries(families.map(f=>{
  const ids=Object.keys(witnesses).filter(id=>witnesses[id].family===f),withheld=slots.filter(x=>x.state!=='checked').map(x=>x.position+'/'+x.axis);
  return [f,{state:ids.length?'confirmed':withheld.length?'withheld':'checked-absent',witnessIds:ids,withheld}];
 }));
 const allState=f=>[reference.roles[f].state,incomingRoles[f].state].includes('confirmed')?'confirmed':
  reference.roles[f].state==='checked-absent'&&incomingRoles[f].state==='checked-absent'?'checked-absent':'withheld';
 const ids=(f,source)=>source==='reference'?reference.roles[f].witnessIds:incomingRoles[f].witnessIds;
 const routes=reference.routes.map(r=>{
  const from=r.fromFamily,to=r.toFamily,sources=['reference','incoming'];
  const sourcePairs=sources.flatMap(a=>sources.flatMap(b=>{
   if(a==='reference'&&b==='reference')return [];
   const left=ids(from,a),right=ids(to,b);
   return left.length&&right.length?[{fromSource:a,toSource:b,scope:a===b?'incoming-only':'mixed',left,right}]:[];
  }));
  const state=anchor?routeEvidenceState([allState(from),allState(to)]):'withheld';
  const activation=sourcePairs.length?r.state==='confirmed'?'additional-witnesses':r.state==='checked-absent'?'completes-checked-absence':'observed-reference-unresolved':
    r.state==='confirmed'?'reference-evidence-only':state==='withheld'?'withheld':'no-confirmed-route';
  return {id:r.id,fromFamily:from,toFamily:to,via:r.via,relation:r.relation,referenceState:r.state,state,activation,sourcePairs,
   referenceWithheld:[from,to].filter(f=>reference.roles[f].state==='withheld'),incomingWithheld:[from,to].filter(f=>incomingRoles[f].state==='withheld')};
 });
 return {anchor,referenceWitnesses:reference.witnesses,referenceSlots:reference.slots,incomingWitnesses:witnesses,incomingSlots:slots,incomingRoles,routes};
}
export function relationshipBalanceContextFor(a,b,aClimate,bClimate,rolePositions){
 return {profile:RELATIONSHIP_BALANCE_ROUTE_PROFILE,aFromB:direction(a,bClimate,rolePositions.aFromB),bFromA:direction(b,aClimate,rolePositions.bFromA)};
}
