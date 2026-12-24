import {hiddenStemsFor,tenGodFor} from './index.mjs';
import {balanceRoleFamily,routeEvidenceState} from './natal-balance-routes.mjs';
export const TIMING_BALANCE_ROUTE_PROFILE='jeong-observed-conditional-elemental-routes@1';
const levels=['daeun','seun','wolun','ilun'],sources=['natal',...levels];
const familyKeys=['peer','output','wealth','authority','resource'];
export function timingRouteSourceScope(a,b){
 if(!sources.includes(a)||!sources.includes(b)||a==='natal'&&b==='natal')return null;
 return a==='natal'||b==='natal'?'natal-period':a===b?'one-period':'cross-period';
}
export function timingRouteGroupChange(known,before,after,same){
 if(!before&&!after)return 'no-observation';
 if(!known)return 'withheld';
 if(!before)return 'appeared';
 if(!after)return 'ended';
 return same?'retained-exact':'retained-changed-witness';
}

function incomingWitness(dayStem,level,stem,axis,slot,branch){
 const role=tenGodFor(dayStem,stem);
 return {source:level,axis,slot,branch,stem,phase:role.target.element,polarity:role.target.polarity,tenGod:role.id,relation:role.relation,family:balanceRoleFamily(role.relation)};
}
function levelEvidence(anchor,level,view){
 if(!view?.pillar)return {status:view?.status??'withheld',pillar:null,witnesses:null,roles:null};
 if(!anchor)return {status:'anchor-withheld',pillar:view.pillar.pillar,witnesses:null,roles:null};
 const records=[incomingWitness(anchor.stem,level,view.pillar.stem,'stem','visible',null),...hiddenStemsFor(view.pillar.branch).map(w=>incomingWitness(anchor.stem,level,w.stem,'branch',w.role,view.pillar.branch))];
 const witnesses=Object.fromEntries(records.map(w=>[level+'/'+w.axis+'/'+w.slot,w]));
 const roles=Object.fromEntries(familyKeys.map(f=>[f,Object.keys(witnesses).filter(id=>witnesses[id].family===f)]));
 return {status:'at-observation',pillar:view.pillar.pillar,witnesses,roles};
}
/** Separate real observed period and natal sources. A route is an evidence
 * conjunction, never a judgment that its elements are favorable. */
export function timingBalanceContextFor(natal,layers,activeDaeun){
 const anchor=natal.anchor;
 const at=Object.fromEntries(levels.map(l=>[l,levelEvidence(anchor,l,l==='daeun'?activeDaeun:layers[l])]));
 const natalBasis={anchor,natalSlots:natal.slots,witnesses:natal.witnesses};
 const stateFor=(family,source)=>source==='natal'?natal.roles[family].state:at[source].roles?
  at[source].roles[family].length?'confirmed':'checked-absent':'withheld';
 const idsFor=(family,source)=>source==='natal'?natal.roles[family].witnessIds:at[source].roles?.[family]??[];
 const allState=family=>{
  const known=sources.map(s=>stateFor(family,s));
  return known.includes('confirmed')?'confirmed':known.every(s=>s==='checked-absent')?'checked-absent':'withheld';
 };
 const routes=natal.routes.map(route=>{
  const from=route.fromFamily,to=route.toFamily;
  const sourcePairs=sources.flatMap(a=>sources.flatMap(b=>{
   const scope=timingRouteSourceScope(a,b);if(!scope)return [];
   const left=idsFor(from,a),right=idsFor(to,b);
   if(!left.length||!right.length)return [];
   return [{fromSource:a,toSource:b,scope,left,right}];
  }));
  const fromState=allState(from),toState=allState(to);
  const state=anchor?routeEvidenceState([fromState,toState]):'withheld';
  const activation=sourcePairs.length?route.state==='confirmed'?'additional-witnesses':route.state==='checked-absent'?'completes-checked-absence':'observed-natal-unresolved':
   route.state==='confirmed'?'natal-evidence-only':state==='withheld'?'withheld':'no-confirmed-route';
  return {id:route.id,fromFamily:from,toFamily:to,via:route.via,relation:route.relation,natalState:route.state,state,activation,
   sourcePairs,uncheckedSources:Object.fromEntries([from,to].map(f=>[f,sources.filter(s=>stateFor(f,s)==='withheld')]))};
 });
 return {profile:TIMING_BALANCE_ROUTE_PROFILE,natalBasis,at,routes};
}
const key=p=>p.fromSource+'/'+p.toSource;
const identity=w=>[w.axis,w.slot,w.branch,w.stem,w.tenGod,w.polarity].join('/');
function groupIdentities(ctx,group){
 const lookup=id=>ctx.natalBasis.witnesses[id]??ctx.at[id.split('/')[0]]?.witnesses?.[id];
 const ids=xs=>xs.map(id=>identity(lookup(id))).sort();
 return [ids(group.left),ids(group.right)];
}
/** Exact endpoint comparison. A missing checked period cannot be called an ended route. */
export function compareTimingBalanceContexts(before,after){
 if(JSON.stringify(before.natalBasis)!==JSON.stringify(after.natalBasis))return {profile:TIMING_BALANCE_ROUTE_PROFILE,status:'incompatible-natal-basis',routes:null};
 const sourceKnown=(ctx,s)=>s==='natal'?Boolean(ctx.natalBasis.anchor):Boolean(ctx.at[s]?.witnesses);
 const routes=before.routes.map(a=>{
  const b=after.routes.find(x=>x.id===a.id);
  const left=new Map(a.sourcePairs.map(p=>[key(p),p])),right=new Map(b.sourcePairs.map(p=>[key(p),p]));
  const groups=[...new Set([...left.keys(),...right.keys()])].map(k=>{
   const x=left.get(k)??null,y=right.get(k)??null,[fromSource,toSource]=k.split('/');
   const known=sourceKnown(before,fromSource)&&sourceKnown(before,toSource)&&sourceKnown(after,fromSource)&&sourceKnown(after,toSource);
   const oldEvidence=x?groupIdentities(before,x):null,newEvidence=y?groupIdentities(after,y):null;
   const status=timingRouteGroupChange(known,Boolean(x),Boolean(y),JSON.stringify(oldEvidence)===JSON.stringify(newEvidence));
   return {fromSource,toSource,status,before:x,after:y};
  });
  return {id:a.id,natalState:a.natalState,beforeState:a.state,afterState:b.state,beforeActivation:a.activation,afterActivation:b.activation,groups};
 });
 const periodWitnesses=ctx=>Object.fromEntries(levels.flatMap(l=>Object.entries(ctx.at[l].witnesses??{})));
 return {profile:TIMING_BALANCE_ROUTE_PROFILE,status:'compared',natalWitnesses:before.natalBasis.witnesses,beforeWitnesses:periodWitnesses(before),afterWitnesses:periodWitnesses(after),routes};
}
