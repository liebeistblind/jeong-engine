// Integrated symbolic inference IR. Same physical A chart/profile is mandatory
// across timing, relationship and symbolic naming. B remains a separate owner.
// No personal dates, raw chart signatures, name text, prediction or odds.
import {prepareTimingMediationDirection} from './timing-mediation-direction.mjs';
import {prepareRelationshipMediationDirection} from './relationship-mediation-direction.mjs';
import {prepareNamingMediationDirection} from './naming-mediation-direction.mjs';
const trusted=new WeakMap(),indexes=new WeakMap(),meta={countsAreProbabilities:false,actualMediationEffect:'not-established',actualNameEffect:'not-established',actualRelationshipEffect:'not-established',actualUsefulGod:'not-established',actualOutcome:'not-established',rankingAltered:false,trainingUsed:false};
const rejected=reason=>({status:'rejected',reason,...meta}),withheld=reason=>({status:'withheld',reason,...meta}),join=ss=>ss.includes('excluded')?'excluded':ss.every(s=>s==='supported')?'supported':'unresolved';
const tally=ss=>Object.fromEntries(['supported','excluded','unresolved'].map(s=>[s,ss.filter(x=>x===s).length]));
const physical=/^(year|month|day|hour)\/(stem|hidden\/(carryover|intermediate|principal))$/u,owned=/^[AB]\/(year|month|day|hour)\/(stem|hidden\/(carryover|intermediate|principal))$/u;
const idx=(list,value,kind)=>{let i=list.indexOf(value);if(i<0){i=list.length;list.push(value);}return kind+'-'+(i+1);};
const key=(signature,profile)=>JSON.stringify([signature,profile]),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),same=(a,b)=>Array.isArray(a)&&a.length===b.length&&new Set(a).size===a.length&&b.every(x=>a.includes(x));
function index(rows){const m=new Map(rows.map(r=>[key(r.signature,r.profile),r]));return m.size===rows.length?m:null;}
function projectionCondition(c,id,domain){
 const b=c.bridge;if(!b||!Array.isArray(b.pairs)||!Array.isArray(b.triples))throw Error('missing-bridge');
 const isRel=domain==='relationship',rule=isRel?owned:physical;let incoming=null,source=null;
 if(domain==='timing'){const s=b.source;if(s){incoming=s.period+'/'+s.slot;source={kind:'actual-period',period:s.period,slot:s.slot,stem:s.stem,coverage:s.coverage};}}
 else if(isRel){const s=b.source;if(s){incoming=s.witness;source={kind:'actual-counterpart',owner:s.owner,recipient:s.recipient,position:s.position,slot:s.slot,stem:s.stem,coverage:s.coverage,witness:s.witness};if(source.owner===source.recipient||b.pairs.some(p=>p.some(w=>!w.startsWith(source.recipient+'/')))||incoming&&!incoming.startsWith(source.owner+'/'))throw Error('cross-owner-witness');}}
 else if(domain==='name'&&b.source){const s=b.source;if(s.physical!==false)throw Error('name-is-not-physical');incoming='name/'+s.channel+'/'+s.occurrence+'/'+s.phase+'/'+s.hypotheticalStem;source={kind:'symbolic-name',channel:s.channel,occurrence:s.occurrence,phase:s.phase,hypotheticalStem:s.hypotheticalStem,physical:false};}
 if(b.pairs.some(p=>p.length!==2||p.some(x=>!rule.test(x))))throw Error('invalid-natal-pair');
 const available=['incoming-bridge-witnessed','counterpart-bridge-witnessed','symbolic-bridge-hypothesis'].includes(b.state);if(available&&!incoming)throw Error('unbound-source');
 const expected=available?b.pairs.map(([a,z])=>[a,incoming,z]):[];if(!eq(expected,b.triples))throw Error('inconsistent-triples');
 return {id,domain,state:c.state,bridgeState:b.state,directionState:c.directionState,middle:b.middle,source,pairs:b.pairs.map(([a,z],i)=>({id:id+'/pair-'+(i+1),from:a,to:z,bridge:available?incoming:null}))};
}
export function projectCommonMediation({birth,counterpart,observation,timingOptions,parts,timingConditions,namingConditions,relationshipConditions}){
 let t,n,r;try{
  t=prepareTimingMediationDirection(birth,observation,timingOptions).query?.(timingConditions);
  n=prepareNamingMediationDirection(birth,parts).query?.(namingConditions);
  r=prepareRelationshipMediationDirection(birth,counterpart).query?.(relationshipConditions);
 }catch{return withheld('checked-domain-required');}
 if(t?.status!=='compared-timing-mediation-direction'||n?.status!=='compared-naming-mediation-direction'||r?.status!=='compared-relationship-mediation-direction')return withheld('checked-three-domains-required');
 const ti=index(t.rows),ni=index(n.rows);if(!ti||!ni||ti.size!==ni.size||[...ti.keys()].some(x=>!ni.has(x)))return withheld('same-natal-chart-and-profile-required');
 const A=[],B=[],profiles=[],cells=[],witnesses=[],keys=new Set(),seenA=new Set();try{
  for(const row of r.rows){const k=key(row.a,row.profile),otherKey=JSON.stringify([row.a,row.b,row.profile]);if(keys.has(otherKey)||!ti.has(k)||!ni.has(k))throw Error('inconsistent-domain');keys.add(otherKey);seenA.add(k);
   const ra=ti.get(k),rn=ni.get(k),a=idx(A,row.a,'a'),b=idx(B,row.b,'b'),profile=idx(profiles,row.profile,'profile'),cell=a+'/'+b+'/'+profile,domains=[];
   for(const [domain,source] of [['timing',ra],['relationship',row]]){const ids=[];for(const [i,c] of source.conditions.entries()){const id=cell+'/'+domain+'/condition-'+(i+1),w=projectionCondition(c,id,domain);witnesses.push(w);ids.push(id);}if(source.status!==join(source.conditions.map(c=>c.state)))throw Error('inconsistent-domain-state');domains.push({domain,state:source.status,witnessIds:ids});}
   const nameGroups=[],nameIds=[];for(const g of rn.groups){const gid=cell+'/name/'+g.channel+'-'+(g.occurrence+1),wids=[],options=[];
    for(const [j,o] of g.options.entries()){const ids=[];for(const [i,c] of o.conditions.entries()){const id=gid+'/option-'+(j+1)+'/condition-'+(i+1),w=projectionCondition(c,id,'name');if(!w.source||w.source.phase!==o.phase||w.source.hypotheticalStem!==o.hypotheticalStem)throw Error('mixed-name-option');witnesses.push(w);ids.push(id);}if(o.state!==join(o.conditions.map(c=>c.state)))throw Error('inconsistent-name-option');wids.push(...ids);options.push({id:gid+'/option-'+(j+1),phase:o.phase,hypotheticalStem:o.hypotheticalStem,state:o.state,witnessIds:ids});}
    for(const [i,c] of g.missing.entries()){const id=gid+'/missing-'+(i+1),w=projectionCondition(c,id,'name');witnesses.push(w);wids.push(id);}
    const states=options.map(x=>x.state),derived=states.length?states.every(x=>x==='supported')?'supported':states.every(x=>x==='excluded')?'excluded':'unresolved':join(g.missing.map(c=>c.state));
    if(g.state!==derived)throw Error('inconsistent-name-group');
    nameGroups.push({id:gid,channel:g.channel,occurrence:g.occurrence,sourceStatus:g.sourceStatus,state:g.state,options,witnessIds:wids});nameIds.push(...wids);
   }
   if(rn.status!==join(nameGroups.map(g=>g.state)))throw Error('inconsistent-name-domain');
   domains.push({domain:'name',state:rn.status,witnessIds:nameIds});cells.push({id:cell,a,b,profile,status:join(domains.map(d=>d.state)),domains,nameGroups,witnessIds:domains.flatMap(d=>d.witnessIds)});
  }
 }catch{return withheld('inconsistent-structured-evidence');}
 if(seenA.size!==ti.size||cells.length!==r.cellCount||new Set(witnesses.map(w=>w.id)).size!==witnesses.length)return withheld('incomplete-shared-domain');
 const canonical={status:'checked-common-mediation-projection',kind:'Jeong-common-mediation-ir-v0',aCount:A.length,bCount:B.length,profileCount:profiles.length,cellCount:cells.length,summary:tally(cells.map(c=>c.status)),cells,witnesses,...meta};
 const output=structuredClone(canonical);trusted.set(output,canonical);indexes.set(output,makeIndex(canonical));return output;
}
export function validateCommonMediationClaim(bundle,claim){
 const p=trusted.get(bundle);if(!p||!claim||typeof claim!=='object'||!Object.keys(claim).every(k=>['kind','cell','domain','state','witnessIds','pairIds','option'].includes(k)))return rejected('trusted-structured-claim-required');
 const cell=indexes.get(bundle).cells.get(claim.cell);if(!cell||!Array.isArray(claim.witnessIds)||!Array.isArray(claim.pairIds))return rejected('unknown-cell-or-malformed-ids');
 if(claim.kind==='joint'){
  if(Object.hasOwn(claim,'domain')||Object.hasOwn(claim,'option')||claim.state!==cell.status||!same(claim.witnessIds,cell.witnessIds)||claim.pairIds.length)return rejected('unsupported-joint');
 }else if(claim.kind==='domain'){
  const d=cell.domains.find(x=>x.domain===claim.domain);if(!d||Object.hasOwn(claim,'option')||claim.state!==d.state||!same(claim.witnessIds,d.witnessIds)||claim.pairIds.length)return rejected('unsupported-domain');
 }else if(claim.kind==='name-option'){
  const o=cell.nameGroups.flatMap(g=>g.options).find(o=>o.id===claim.option);if(!o||claim.domain!=='name'||claim.state!==o.state||!same(claim.witnessIds,o.witnessIds)||claim.pairIds.length)return rejected('unsupported-symbolic-option');
 }else if(claim.kind==='witness'){
  const w=indexedWitness(bundle,claim.witnessIds[0],cell);if(!w||Object.hasOwn(claim,'option')||w.domain!==claim.domain||claim.state!==w.state||!same(claim.witnessIds,[w.id])||!same(claim.pairIds,w.pairs.map(p=>p.id)))return rejected('unsupported-mediation-witness');
 }else return rejected('unsupported-claim-type');
 return {status:'accepted',scope:'common-mediation-model',kind:claim.kind,...meta};
}

// Read only the canonical evidence underlying an accepted claim. Callers
// must never render from a mutable projection or trust a copied bundle.
export function readCommonMediationClaim(bundle,claim){
 const result=validateCommonMediationClaim(bundle,claim);if(result.status!=='accepted')return result;
 const p=trusted.get(bundle),c=indexes.get(bundle).cells.get(claim.cell),ws=canonicalWitnesses(bundle,claim.witnessIds);
 const scope=claim.kind==='joint'?{domains:c.domains,nameGroups:c.nameGroups}:claim.kind==='domain'?{domains:c.domains.filter(d=>d.domain===claim.domain),nameGroups:claim.domain==='name'?c.nameGroups:[]}:claim.kind==='name-option'?{nameGroups:c.nameGroups.filter(g=>g.options.some(o=>o.id===claim.option)).map(g=>({...g,options:g.options.filter(o=>o.id===claim.option),witnessIds:claim.witnessIds}))}:{};
 return structuredClone({status:'checked-canonical-mediation-claim',kind:claim.kind,cell:c.id,state:claim.state,scope,witnesses:ws,...meta});
}

function makeIndex(p){return {cells:new Map(p.cells.map(c=>[c.id,c])),witnesses:new Map(p.witnesses.map((w,order)=>[w.id,{w,order}]))};}
function indexedWitness(bundle,id,cell){return cell.witnessIds.includes(id)?indexes.get(bundle).witnesses.get(id)?.w:undefined;}
function canonicalWitnesses(bundle,ids){return ids.map(id=>indexes.get(bundle).witnesses.get(id)).sort((a,b)=>a.order-b.order).map(w=>w.w);}
