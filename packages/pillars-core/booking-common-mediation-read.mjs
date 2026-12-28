// Integrated occupied-window inference. Unlike point-in-time Daeun evidence,
// the occupied window retains one physical sampled natal path per cell and an
// explicitly selected clock occurrence. Name and counterpart evidence are
// static on the exact same A chart and declared common weight profile.
import {prepareBookingMediationDirection} from './booking-mediation-direction.mjs';
import {prepareNamingMediationDirection} from './naming-mediation-direction.mjs';
import {prepareRelationshipMediationDirection} from './relationship-mediation-direction.mjs';
const trusted=new WeakMap(),indexes=new WeakMap(),meta={countsAreProbabilities:false,continuousBirthSeconds:'not-inferred',actualMediationEffect:'not-established',actualNameEffect:'not-established',actualRelationshipEffect:'not-established',actualOutcome:'not-established',rankingAltered:false,trainingUsed:false};
const withheld=reason=>({status:'withheld',reason,...meta}),reject=reason=>({status:'rejected',reason,...meta}),joint=ss=>ss.includes('excluded')?'excluded':ss.every(s=>s==='supported')?'supported':'unresolved',key=(a,p)=>JSON.stringify([a,p]),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const ordinal=(a,x,p)=>{let i=a.indexOf(x);if(i<0){i=a.length;a.push(x);}return p+'-'+(i+1);};
const isMs=x=>Number.isSafeInteger(x)&&x>=0;
const native=/^(year|month|day|hour)\/(stem|hidden\/(carryover|intermediate|principal))$/u,owned=/^[AB]\/(year|month|day|hour)\/(stem|hidden\/(carryover|intermediate|principal))$/u;
function duration(slices){let lo=0,hi=0,ll=0,lh=0,a=0,b=0;for(const s of slices){const ms=s.elapsedMs;a=s.state==='supported'?a+ms:0;b=s.state!=='excluded'?b+ms:0;if(s.state==='supported')lo+=ms;if(s.state!=='excluded')hi+=ms;ll=Math.max(ll,a);lh=Math.max(lh,b);}return {lowerMs:lo,upperMs:hi,longestLowerMs:ll,longestUpperMs:lh};}
function witness(c,id,domain){
 const b=c.bridge,rel=domain==='relationship',sy=domain==='name',rule=rel?owned:native;let source=null,incoming=null;
 if(!b||!Array.isArray(b.pairs)||b.pairs.some(p=>p.length!==2||p.some(x=>!rule.test(x))))throw Error('bad-pair');
 if(rel&&b.source){const s=b.source;if(s.owner===s.recipient||b.pairs.some(p=>p.some(x=>!x.startsWith(s.recipient+'/')))||s.witness&&!s.witness.startsWith(s.owner+'/'))throw Error('bad-owner');source={kind:'actual-counterpart',recipient:s.recipient,owner:s.owner,position:s.position,slot:s.slot,stem:s.stem,coverage:s.coverage,witness:s.witness};incoming=s.witness;}
 else if(sy&&b.source){const s=b.source;if(s.physical!==false)throw Error('not-symbolic');source={kind:'symbolic-name',channel:s.channel,occurrence:s.occurrence,phase:s.phase,hypotheticalStem:s.hypotheticalStem,physical:false};incoming='name/'+s.channel+'/'+s.occurrence+'/'+s.phase+'/'+s.hypotheticalStem;}
 else if(!sy&&!rel&&b.source){const s=b.source;source={kind:'actual-occupied-period',level:s.level,slot:s.slot,stem:s.stem,coverage:s.coverage};incoming=s.level+'/'+s.slot;}
 const bridged=['incoming-bridge-witnessed','counterpart-bridge-witnessed','symbolic-bridge-hypothesis'].includes(b.state);if(bridged&&!incoming)throw Error('unbound-source');
 if(!eq(b.triples,bridged?b.pairs.map(([a,z])=>[a,incoming,z]):[]))throw Error('bad-triples');
 const state=domain==='booking'?c.status:c.state;if(!['supported','excluded','unresolved'].includes(state))throw Error('bad-state');
 return {id,domain,state,bridgeState:b.state,directionState:c.directionState,middle:b.middle,source,pairs:b.pairs.map(([a,z],i)=>({id:id+'/pair-'+(i+1),from:a,to:z,bridge:bridged?incoming:null}))};
}
function nameProjection(row,cell,add){
 const groups=[],ids=[];for(const g of row.groups){const gid=cell+'/name/'+g.channel+'-'+(g.occurrence+1),gIds=[],options=[];
  for(const [i,o] of g.options.entries()){const oid=gid+'/option-'+(i+1),xs=[];for(const [j,c] of o.conditions.entries()){const w=witness(c,oid+'/condition-'+(j+1),'name');if(w.source?.phase!==o.phase||w.source?.hypotheticalStem!==o.hypotheticalStem)throw Error('mixed-option');add(w);xs.push(w.id);}if(o.state!==joint(o.conditions.map(c=>c.state)))throw Error('bad-option-state');options.push({id:oid,phase:o.phase,hypotheticalStem:o.hypotheticalStem,state:o.state,witnessIds:xs});gIds.push(...xs);}
  for(const [i,c] of g.missing.entries()){const w=witness(c,gid+'/missing-'+(i+1),'name');add(w);gIds.push(w.id);}
  const states=options.map(o=>o.state),state=states.length?(states.every(s=>s==='supported')?'supported':states.every(s=>s==='excluded')?'excluded':'unresolved'):joint(g.missing.map(c=>c.state));if(state!==g.state)throw Error('bad-group-state');
  groups.push({id:gid,channel:g.channel,occurrence:g.occurrence,sourceStatus:g.sourceStatus,state,options,witnessIds:gIds});ids.push(...gIds);
 }
 if(row.status!==joint(groups.map(g=>g.state)))throw Error('bad-name-state');return {groups,state:row.status,witnessIds:ids};
}
export function projectBookingCommonMediation({birth,counterpart,parts,bookingOptions,bookingIndex=0,clockId=null,bookingConditions,namingConditions,relationshipConditions}){
 let booking,naming,relationship;try{
  booking=prepareBookingMediationDirection(birth,bookingOptions).query?.(bookingIndex,bookingConditions);
  naming=prepareNamingMediationDirection(birth,parts).query?.(namingConditions);
  relationship=prepareRelationshipMediationDirection(birth,counterpart).query?.(relationshipConditions);
 }catch{return withheld('checked-domain-required');}
 if(naming?.status!=='compared-naming-mediation-direction'||relationship?.status!=='compared-relationship-mediation-direction')return withheld('checked-natal-domains-required');
 let selected=null,clockMeta=null;
 if(booking?.status==='conditional-clocks'){
  // Even equal elapsed times do not make offset alternatives interchangeable.
  const alternatives=booking.alternatives.map(a=>({id:a.id,status:a.status,elapsedMs:a.elapsedMs,minimumStatus:a.durationCheck?.status??null}));
  if(!clockId)return {...withheld('explicit-clock-required'),alternatives,selectedClock:null};
  selected=booking.alternatives.find(a=>a.id===clockId);if(!selected||selected.window?.status!=='compared-fixed-booking-mediation')return withheld('unchecked-clock');
  booking=selected.window;clockMeta={id:clockId,elapsedMs:selected.elapsedMs,minimumStatus:selected.durationCheck?.status??null,requiredMinutes:selected.durationCheck?.requiredMinutes??null};
 }else {if(clockId!==null)return withheld('clock-not-applicable');clockMeta={id:'fixed',elapsedMs:booking?.elapsedMs??null,minimumStatus:null,requiredMinutes:null};}
 if(booking?.status!=='compared-fixed-booking-mediation'||!isMs(booking.elapsedMs)||clockMeta.elapsedMs!==booking.elapsedMs||!booking.rows.length)return withheld('checked-booking-domain-required');
 const nm=new Map(naming.rows.map(r=>[key(r.signature,r.profile),r])),rel=new Map();for(const r of relationship.rows){const k=key(r.a,r.profile),rs=rel.get(k)??[];rs.push(r);rel.set(k,rs);}
 if(nm.size!==naming.cellCount||nm.size!==rel.size||[...nm.keys()].some(k=>!rel.has(k)))return withheld('shared-natal-profile-required');
 const A=[],B=[],profiles=[],paths=[],cells=[],witnesses=[],ids=new Set(),seen=new Set(),pathRoster=new Map(),keys=new Set();
 const add=w=>{if(ids.has(w.id))throw Error('duplicate-witness');ids.add(w.id);witnesses.push(w);};
 try{for(const row of booking.rows){
  const k=key(row.signature,row.profile),ns=nm.get(k),rr=rel.get(k);if(!ns||!rr?.length)throw Error('shared-domain-missing');seen.add(k);
  const a=ordinal(A,row.signature,'a'),profile=ordinal(profiles,row.profile,'profile'),path=ordinal(paths,row.path,'path'),pre=pathRoster.get(path);
  const pathRecord={a,path,sampledOccurrences:row.occurrences};if(pre&&!eq(pre,pathRecord))throw Error('incompatible-path');pathRoster.set(path,pathRecord);
  if(!Number.isSafeInteger(row.occurrences)||row.occurrences<=0||row.slices.length===0)throw Error('invalid-path');
  const total=row.slices.reduce((n,s)=>n+s.elapsedMs,0);if(total!==booking.elapsedMs||!eq(duration(row.slices.map(s=>({elapsedMs:s.elapsedMs,state:s.status}))),row.joint))throw Error('inconsistent-booking-duration');
  for(const r of rr){
   const b=ordinal(B,r.b,'b'),cell=clockMeta.id+'/'+path+'/'+b+'/'+profile;if(keys.has(cell))throw Error('duplicate-cell');keys.add(cell);
   const n=nameProjection(ns,cell,add),relIds=[];for(const [i,c] of r.conditions.entries()){const w=witness(c,cell+'/relationship/condition-'+(i+1),'relationship');add(w);relIds.push(w.id);}if(joint(r.conditions.map(c=>c.state))!==r.status)throw Error('bad-relationship-state');
   const staticState=joint([n.state,r.status]),staticIds=[...n.witnessIds,...relIds];let offset=0,previous=null;const segments=[];
   for(const [i,s] of row.slices.entries()){
    const start=Date.parse(s.startUtc),end=Date.parse(s.endExclusiveUtc);if(!isMs(s.elapsedMs)||s.elapsedMs<=0||end-start!==s.elapsedMs||previous!==null&&start!==previous)throw Error('noncontiguous-physical-slices');previous=end;
    const id=cell+'/segment-'+(i+1),ws=[];for(const [j,c] of s.conditions.entries()){const w=witness(c,id+'/booking/condition-'+(j+1),'booking');add(w);ws.push(w.id);}if(s.status!==joint(s.conditions.map(c=>c.status)))throw Error('bad-booking-state');
    segments.push({id,offsetStartMs:offset,offsetEndMs:offset+s.elapsedMs,elapsedMs:s.elapsedMs,bookingState:s.status,state:joint([staticState,s.status]),bookingWitnessIds:ws,witnessIds:[...staticIds,...ws]});offset+=s.elapsedMs;
   }
   if(offset!==booking.elapsedMs)throw Error('incomplete-window');cells.push({id:cell,a,b,profile,path,sampledOccurrences:row.occurrences,name:n,relationship:{state:r.status,witnessIds:relIds},staticState,segments,bookingOnly:row.joint,joint:duration(segments),witnessIds:[...staticIds,...segments.flatMap(s=>s.bookingWitnessIds)]});
  }
 }}catch{return withheld('inconsistent-structured-evidence');}
 if(seen.size!==nm.size||pathRoster.size!==booking.pathCount)return withheld('incomplete-shared-domain');
 const bounds=profiles.map(profile=>{const rs=cells.filter(c=>c.profile===profile);return {profile,minLowerMs:Math.min(...rs.map(c=>c.joint.lowerMs)),maxUpperMs:Math.max(...rs.map(c=>c.joint.upperMs)),minLongestLowerMs:Math.min(...rs.map(c=>c.joint.longestLowerMs)),maxLongestUpperMs:Math.max(...rs.map(c=>c.joint.longestUpperMs))};});
 const p={status:'checked-booking-common-mediation-projection',kind:'Jeong-booking-common-mediation-ir-v0',selectedClock:clockMeta,elapsedMs:booking.elapsedMs,aCount:A.length,bCount:B.length,profileCount:profiles.length,pathCount:paths.length,cellCount:cells.length,pathRoster:[...pathRoster.values()],cells,witnesses,bounds,...meta},output=structuredClone(p);trusted.set(output,p);indexes.set(output,makeIndex(p));return output;
}
const same=(a,b)=>Array.isArray(a)&&a.length===b.length&&new Set(a).size===a.length&&b.every(x=>a.includes(x));
export function validateBookingCommonMediationClaim(bundle,claim){
 const p=trusted.get(bundle);if(!p||!claim||typeof claim!=='object'||!Object.keys(claim).every(k=>['kind','cell','clock','segment','state','durations','witnessIds','pairIds'].includes(k)))return reject('trusted-structured-claim-required');
 const c=indexes.get(bundle).cells.get(claim.cell);if(!c||claim.clock!==p.selectedClock.id||!Array.isArray(claim.witnessIds)||!Array.isArray(claim.pairIds))return reject('unknown-clock-cell-or-malformed-ids');
 if(claim.kind==='duration'){if(Object.hasOwn(claim,'segment')||Object.hasOwn(claim,'state')||!eq(claim.durations,c.joint)||!same(claim.witnessIds,c.witnessIds)||claim.pairIds.length)return reject('unsupported-duration');}
 else if(claim.kind==='segment'){const s=c.segments.find(x=>x.id===claim.segment);if(!s||claim.state!==s.state||Object.hasOwn(claim,'durations')||!same(claim.witnessIds,s.witnessIds)||claim.pairIds.length)return reject('unsupported-segment');}
 else if(claim.kind==='witness'){const w=indexedWitness(bundle,claim.witnessIds[0],c);if(!w||Object.hasOwn(claim,'segment')||Object.hasOwn(claim,'durations')||claim.state!==w.state||!same(claim.witnessIds,[w.id])||!same(claim.pairIds,w.pairs.map(p=>p.id)))return reject('unsupported-witness');}
 else return reject('unsupported-claim-type');return {status:'accepted',scope:'booking-common-mediation-model',kind:claim.kind,...meta};
}

// Canonical output is recovered from the trusted projection, not a caller's
// editable result. Duration and segment scopes are distinct and clock-specific.
export function readBookingCommonMediationClaim(bundle,claim){
 const validation=validateBookingCommonMediationClaim(bundle,claim);if(validation.status!=='accepted')return validation;
 const p=trusted.get(bundle),c=indexes.get(bundle).cells.get(claim.cell),w=canonicalWitnesses(bundle,claim.witnessIds);
 const scope=claim.kind==='duration'?{joint:c.joint,bookingOnly:c.bookingOnly,staticState:c.staticState,name:c.name,relationship:c.relationship,segments:c.segments}:claim.kind==='segment'?{segment:c.segments.find(s=>s.id===claim.segment),staticState:c.staticState,name:c.name,relationship:c.relationship}:{};
 return structuredClone({status:'checked-canonical-booking-mediation-claim',kind:claim.kind,cell:c.id,clock:p.selectedClock,scope,witnesses:w,...meta});
}

function makeIndex(p){return {cells:new Map(p.cells.map(c=>[c.id,c])),witnesses:new Map(p.witnesses.map((w,order)=>[w.id,{w,order}]))};}
function indexedWitness(bundle,id,cell){return cell.witnessIds.includes(id)?indexes.get(bundle).witnesses.get(id)?.w:undefined;}
function canonicalWitnesses(bundle,ids){return ids.map(id=>indexes.get(bundle).witnesses.get(id)).sort((a,b)=>a.order-b.order).map(w=>w.w);}
