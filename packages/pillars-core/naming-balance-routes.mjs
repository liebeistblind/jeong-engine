import {namingPhaseRelation} from './naming-review.mjs';
export const NAMING_BALANCE_ROUTE_PROFILE='jeong-naming-conditional-elemental-routes@1';
const families=['peer','output','wealth','authority','resource'];
const bit=f=>1<<families.indexOf(f);
export function namingRoleFamily(phase,anchor){
 return ({'same-phase':'peer','forward-generation':'resource','reverse-generation':'output','forward-restraint':'authority','reverse-restraint':'wealth'})[namingPhaseRelation(phase,anchor)]??null;
}
/** Feasible family masks over declared known or explicitly conditional sounds.
 * Unknowns are retained as gaps; each occurrence supplies exactly one option. */
export function familyMasks(options){
 if(!Array.isArray(options)||options.some(o=>!Array.isArray(o)||o.some(f=>!families.includes(f))))throw TypeError('Expected declared role-family options');
 let masks=new Set([0]);
 for(const o of options){if(!o.length)continue;const next=new Set();
  for(const m of masks)for(const f of o)next.add(m|bit(f));
  masks=next;
 }
 return [...masks].sort((a,b)=>a-b);
}
function channel(natal,entries,alternatives){
 if(!natal.anchor)return {status:'anchor-withheld',occurrences:null,routes:null};
 const anchor=natal.anchor.phase;
 const occurrences=entries.map((row,index)=>{
  const hypotheses=alternatives.get(index);
  const phases=hypotheses??(row.phase?[row.phase]:[]);
  return {index,part:row.part,...(Number.isInteger(row.syllable)?{syllable:row.syllable,symbol:row.symbol??null}:{meaning:row.label??null}),
   status:hypotheses?'experimental-alternative':row.phase?'declared':row.status==='no-consonant-onset'?'neutral':'unresolved',options:phases.map(phase=>({phase,family:namingRoleFamily(phase,anchor)}))};
 });
 const options=occurrences.map(o=>o.options.map(s=>s.family)),masks=familyMasks(options);
 const unresolved=occurrences.filter(o=>o.status==='unresolved').map(o=>o.index);
 const fixedMask=occurrences.filter(o=>o.status==='declared').reduce((m,o)=>m|bit(o.options[0].family),0);
 const routes=natal.routes.map(r=>{
  const a=bit(r.fromFamily),b=bit(r.toFamily);
  const left=natal.roles[r.fromFamily],right=natal.roles[r.toFamily];
  const match=m=>({withinName:!!(m&a)&&!!(m&b),natalToName:left.state==='confirmed'&&!!(m&b),nameToNatal:!!(m&a)&&right.state==='confirmed'});
  const confirmed=match(fixedMask);
  const groups=Object.fromEntries(Object.keys(confirmed).map(k=>{
   const feasible=masks.map(m=>match(m)[k]);
   const may=feasible.some(Boolean),all=feasible.every(Boolean);
   const natalPremise=k==='natalToName'?left.state:k==='nameToNatal'?right.state:null;
   const namePremise=k==='natalToName'?b:k==='nameToNatal'?a:null;
   const checkedAbsent=natalPremise==='checked-absent'||(namePremise&&!unresolved.length&&!masks.some(m=>m&namePremise));
   const uncertain=!checkedAbsent&&(natalPremise==='withheld'||unresolved.length);
   const state=confirmed[k]?'declared':all?'all-declared-hypotheses':may?'some-declared-hypotheses':uncertain?'unconfirmed':'no-observed-pair';
   return [k,{state}];
  }));
  return {id:r.id,natalState:r.state,fromFamily:r.fromFamily,toFamily:r.toFamily,groups,
   natalFamilyStates:{from:left.state,to:right.state},natalWitnesses:{from:left.witnessIds,to:right.witnessIds},nameOptions:{from:occurrences.filter(o=>o.options.some(p=>p.family===r.fromFamily)).map(o=>o.index),to:occurrences.filter(o=>o.options.some(p=>p.family===r.toFamily)).map(o=>o.index)}};
 });
 return {status:'compared',occurrences,unresolved,routes};
}
export function namingBalance(natal,review){
 const alternatives=new Map((review.sounds.conditional?.onsets??[]).map(o=>[o.index,o.phases]));
 return {anchor:natal.anchor,natalBasis:{slots:natal.slots,witnesses:natal.witnesses},sound:channel(natal,review.sounds.entries,alternatives),meaning:channel(natal,review.meanings.entries,new Map())};
}
/** Couple phase-role presence to the same spoken-sequence hypothesis, without
 * enumerating exponentially many alternative names. Gap resets the prior
 * phase, so observed adjacency never borrows a neighbor across a missing sound. */
export function orderedRoleFlowStates(occurrences){
 let states=[{last:null,mask:0,hasForward:false,hasOther:false}];
 for(const entry of occurrences){
  const opts=entry.options?.length?entry.options:[null],next=new Map();
  for(const state of states)for(const o of opts){
   const relation=state.last&&o?namingPhaseRelation(state.last,o.phase):null;
   const row={last:o?.phase??null,mask:o?state.mask|bit(o.family):state.mask,
    hasForward:state.hasForward||relation==='forward-generation',
    hasOther:state.hasOther||Boolean(relation&&relation!=='forward-generation')};
   const key=JSON.stringify(row);next.set(key,row);
  }
  states=[...next.values()];
 }
 const complete=occurrences.every(x=>x.options?.length);
 const unresolved=occurrences.some(x=>!x.options?.length&&x.status!=='neutral');
 return {complete,unresolved,states};
}
export function orderedRouteCompatibility(view){
 if(view?.status!=='compared')return null;
 const {complete,unresolved,states}=orderedRoleFlowStates(view.occurrences);
 return {complete,routes:view.routes.map(r=>{
  const a=bit(r.fromFamily),b=bit(r.toFamily),route=s=>Boolean(s.mask&a)&&Boolean(s.mask&b);
  const check=criterion=>{
   const routePossible=states.some(route),flowPossible=states.some(criterion),together=states.some(s=>route(s)&&criterion(s));
   return {routePossible,flowPossible,together,status:together?'coexists':unresolved?'unconfirmed':routePossible&&flowPossible?'separate-only':'not-observed'};
  };
  return {id:r.id,withForwardEdge:check(s=>s.hasForward),
   allEdgesForward:complete?check(s=>s.hasForward&&!s.hasOther):{status:unresolved?'unconfirmed':'not-applicable',routePossible:states.some(route),flowPossible:null,together:null}};
 })};
}

/** Each mapped sound/meaning is a symbolic Five-Phase hypothesis, not an
 * actual stem or Ten God. Keep all real whole-chart candidates separate. */
function dictionary(){
 const values=[],index=new Map();
 return {values,intern(value){const key=JSON.stringify(value);if(!index.has(key)){index.set(key,values.length);values.push(value);}return index.get(key);}};
}
export function namingBalanceReview(basis,review){
 const confirmed=namingBalance(basis.confirmed,review);
 const soundFlow=orderedRouteCompatibility(confirmed.sound);
 const groups=new Map(),channels=dictionary(),occurrences=dictionary(),routes=dictionary(),flows=dictionary(),witnesses=dictionary(),slots=dictionary();
 const channelRef=channel=>{
  if(channel.status!=='compared')return channels.intern(channel);
  const {occurrences:items,routes:mechanisms,...rest}=channel;
  return channels.intern({...rest,occurrenceRef:occurrences.intern(items),routeRefs:mechanisms.map(r=>routes.intern(r))});
 };
 const cases=(basis.candidates??[]).map(({chart,natal},index)=>{
  const result=namingBalance(natal,review),flow=orderedRouteCompatibility(result.sound);
  const signature=JSON.stringify([result.anchor?.phase??null,...['sound','meaning'].map(key=>result[key].routes?.map(r=>[r.id,r.natalState,...Object.values(r.groups).map(g=>g.state)])??null)]);
  let group=groups.get(signature);if(!group){group={anchorPhase:result.anchor?.phase??null,chartIndices:[]};groups.set(signature,group);}
  group.chartIndices.push(index);
  return {chart,anchor:result.anchor,slotsRef:slots.intern(result.natalBasis.slots),
   witnessRefs:Object.fromEntries(Object.entries(result.natalBasis.witnesses).map(([id,w])=>[id,witnesses.intern(w)])),
   soundRef:channelRef(result.sound),meaningRef:channelRef(result.meaning),flowRef:flows.intern(flow)};
 });
 return {profile:NAMING_BALANCE_ROUTE_PROFILE,confirmed:{...confirmed,soundFlow},candidates:basis.candidates?{totalCases:cases.length,groups:[...groups.values()],cases,tables:{slots:slots.values,witnesses:witnesses.values,channels:channels.values,occurrences:occurrences.values,routes:routes.values,flows:flows.values}}:null};
}
/** A physical candidate can be expanded without borrowing a witness from any other candidate. */
export function namingBalanceCandidateAt(view,index){
 const c=view?.cases?.[index],t=view?.tables;
 if(!c||!t)return null;
 const unpack=ref=>{
  const channel=t.channels[ref];if(channel.status!=='compared')return channel;
  const {occurrenceRef,routeRefs,...rest}=channel;return {...rest,occurrences:t.occurrences[occurrenceRef],routes:routeRefs.map(i=>t.routes[i])};
 };
 return {chart:c.chart,anchor:c.anchor,natalBasis:{slots:t.slots[c.slotsRef],witnesses:Object.fromEntries(Object.entries(c.witnessRefs).map(([id,ref])=>[id,t.witnesses[ref]]))},sound:unpack(c.soundRef),meaning:unpack(c.meaningRef),soundFlow:t.flows[c.flowRef]};
}
