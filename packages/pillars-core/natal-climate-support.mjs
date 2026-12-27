import {rootExposureFromBasics} from './natal-root-exposure.mjs';
import {natalInteractionsForChart} from './natal-interactions.mjs';
import {candidateVectorClaim,verifyClimateClaim} from './climate-candidate-claim.mjs';
// Proposed symbolic model: distinguish numerical direction and actual physical evidence;
// structural contacts are detected only, never interpreted as effective damage.
export const CLIMATE_BALANCE_EVIDENCE_PROFILE='jeong-climate-support-evidence-beta@1';
const val={cold:-1,warm:1,dry:-1,moist:1};
const direction=m=>({T:val[m.thermal]??0,M:val[m.moisture]??0});
const classify=(t,m)=>t===0&&m===0?'neutral':t>=0&&m>=0?'moderates':t<=0&&m<=0?'intensifies':'mixed';
export function removalEffect(total,contribution){
 if(!total||!contribution)return null;
 const T=Math.abs(total.T-contribution.T)-Math.abs(total.T);
 const M=Math.abs(total.M-contribution.M)-Math.abs(total.M);
 return {thermalDistanceReduction:T,moistureDistanceReduction:M,netDistanceReduction:T+M,kind:classify(T,M)};
}
export function hypotheticalAdditionEffect(total,contribution){
 if(!total||!contribution)return null;
 const T=Math.abs(total.T)-Math.abs(total.T+contribution.T);
 const M=Math.abs(total.M)-Math.abs(total.M+contribution.M);
 return {thermalDistanceReduction:T,moistureDistanceReduction:M,netDistanceReduction:T+M,kind:classify(T,M)};
}
export function climateSupportEvidence(vector,roots,events,stemMembership){
 const ws=roots.witnesses,total=vector.result;
 const visible=new Map(vector.contributions.filter(c=>c.status==='checked').map(c=>[c.id,c]));
 const contacts=[];
 for(const f of events??[]){
  if(f.category!=='structural-relation'||!['stem','branch'].includes(f.kind))continue;
  const ids=f.participants.map(p=>p.position+'/'+f.kind);
  if(ids.some((id,i)=>!visible.has(id)||visible.get(id).sign!==f.participants[i].sign))continue;
  const key=f.kind+'/'+f.id+'/'+[...ids].sort().join('|');
  if(!contacts.some(x=>x.id===key))contacts.push({id:key,rule:f.id,positions:ids,status:'detected-only',adjacent:f.adjacent??null});
 }
 const visibleStems=roots.roots.flatMap(r=>{
  const witness=ws[r.reference],component=visible.get(r.reference);
  if(!witness||!component)return [];
  const rootSlots=r.byBranch.flatMap(b=>(b.hidden??[]).filter(h=>['exact-stem-root','same-phase-root'].includes(h.kind))
   .map(h=>({witness:h.id,branchWitness:b.branch,kind:h.kind,role:ws[h.id]?.role})));
  const direct=contacts.filter(e=>e.positions.includes(r.reference)).map(e=>e.id);
  const rootedPositions=new Set(rootSlots.map(x=>x.branchWitness));
  const rootContacts=contacts.filter(e=>e.positions.some(p=>rootedPositions.has(p))).map(e=>e.id);
  return [{witness:r.reference,stem:witness.stem,direction:component.vector,
    existingEffect:removalEffect(total,component.vector),rootSlots,withheldRootBranches:r.byBranch.filter(b=>b.hidden===null).map(b=>b.position+'/branch'),directContacts:direct,rootContacts,
    efficacy:'not-established'}];
 });
 const hiddenStems=Object.entries(ws).filter(([,w])=>w.axis==='hidden').map(([id,w])=>{
  const unit=direction(stemMembership('stem',w.stem));
  const exposure=visibleStems.filter(s=>s.stem===w.stem).map(s=>s.witness);
  return {witness:id,stem:w.stem,role:w.role,direction:unit,unitHypothesis:hypotheticalAdditionEffect(total,unit),
    matchingExposures:exposure,actualVectorContribution:null,efficacy:'not-established'};
 });
 return {profile:CLIMATE_BALANCE_EVIDENCE_PROFILE,vectorStatus:vector.status,visibleStems,hiddenStems,contacts,
  reasonTrace:{noDoubleCounting:'hidden or root evidence is not added to the current visible vector',contacts:'detected-only; no root loss or transformation inferred',efficacy:'not-modeled',prediction:'not-established'}};
}

// Experimental counterfactuals. A detected combination/clash is not a
// transformation, actual root loss, or prescribed balancing element.
export const CLIMATE_SENSITIVITY_PROFILE='jeong-climate-conditional-contact-sensitivity@1';
const unique=xs=>[...new Set(xs)];
const abs=v=>Math.abs(v.T)+Math.abs(v.M);
function rootExposureState(known,contacted,unknown){
 if(known.length===0)return unknown.length?'withheld':'none-observed';
 if(contacted.length===0)return unknown.length?'no-known-contact-open-coverage':'no-contact';
 return contacted.length===known.length?(unknown.length?'all-known-contacted-open-coverage':'all-known-contacted'):'some-contacted';
}
export function climateContactSensitivity(vector,support){
 const out=[];
 for(const stem of support.visibleStems){
  const exact=stem.rootSlots.filter(x=>x.kind==='exact-stem-root'),phase=stem.rootSlots.filter(x=>x.kind==='same-phase-root');
  const clashContacts=support.contacts.filter(c=>c.rule==='six-clash'&&stem.rootContacts.includes(c.id));
  const test=(roster)=>{
   const contacted=roster.filter(root=>clashContacts.some(c=>c.positions.includes(root.branchWitness)));
   const retained=roster.filter(root=>!contacted.some(x=>x.witness===root.witness));
   const unknown=stem.withheldRootBranches;
   return {observed:unique(roster.map(x=>x.witness)),contacted:unique(contacted.map(x=>x.witness)),
    hypotheticalRetained:unique(retained.map(x=>x.witness)),coverage:unknown.length?'partial':'complete',
    state:rootExposureState(roster,contacted,unknown)};
  };
  const binding=support.contacts.filter(c=>c.rule==='stem-combination'&&stem.directContacts.includes(c.id));
  const clash=support.contacts.filter(c=>c.rule==='stem-clash'&&stem.directContacts.includes(c.id));
  // One physical contribution hypothetically unavailable at most once;
  // repeated qualifying contacts never multiply its symbolic change.
  const eligible=unique([...binding,...clash].map(x=>x.id));
  let suppression=null;
  if(vector.result&&eligible.length){
   const before=vector.result;
   const after={T:before.T-stem.direction.T,M:before.M-stem.direction.M};
   suppression={before:{T:before.T,M:before.M,distance:before.distance},after:{...after,distance:abs(after)},
    deltaDistance:abs(after)-before.distance,triggerIds:eligible,assumption:'one-visible-stem-unit-unavailable',status:'counterfactual-only'};
  }
  out.push({witness:stem.witness,stem:stem.stem,rootContactIds:unique(clashContacts.map(c=>c.id)),
   exactRoots:test(exact),samePhaseRoots:test(phase),withheldRootBranches:stem.withheldRootBranches,
   directBindingIds:binding.map(c=>c.id),directClashIds:clash.map(c=>c.id),suppression,actualEfficacy:'not-established'});
 }
 return {profile:CLIMATE_SENSITIVITY_PROFILE,vectorStatus:vector.status,stems:out,scope:'conditional evidence only',noScore:'root contacts are not numerical penalties'};
}

/** Remaining observed contributors under one explicit hypothetical suppression.
 * These signs were already included in the model. Never add them again,
 * never announce that a traditional rescue mechanism was actually activated.
 */
export function remainingClimateSupport(sensitivity,support){
 const output=[];
 for(const primary of sensitivity.stems){
  if(!primary.suppression)continue;
  const {before,after}=primary.suppression;
  const worsenedAxes=['T','M'].filter(k=>Math.abs(after[k])>Math.abs(before[k]));
  if(!worsenedAxes.length)continue;
  const alternatives=[];
  for(const other of support.visibleStems){
   if(other.witness===primary.witness)continue;
   const contribution=other.direction;
   const moderation=Object.fromEntries(['T','M'].map(k=>[k,Math.abs(after[k]-contribution[k])-Math.abs(after[k])]));
   const supported=worsenedAxes.filter(k=>moderation[k]>0);
   if(!supported.length)continue;
   const adverse=['T','M'].filter(k=>moderation[k]<0);
   alternatives.push({witness:other.witness,stem:other.stem,supportedAxes:supported,adverseAxes:adverse,
    coversEveryWorsenedAxis:worsenedAxes.every(k=>supported.includes(k)),moderation,
    exactRoots:other.rootSlots.filter(x=>x.kind==='exact-stem-root').map(x=>x.witness),
    samePhaseRoots:other.rootSlots.filter(x=>x.kind==='same-phase-root').map(x=>x.witness),contactIds:unique([...other.directContacts,...other.rootContacts]),
    alreadyCounted:true,actualRescue:'not-established'});
  }
  output.push({primaryWitness:primary.witness,worsenedAxes,alternatives,status:'counterfactual-only',actualRescue:'not-established'});
 }
 return output;
}

const positions=['year','month','day','hour'];
const signature=p=>positions.map(k=>p[k].pillar).join('|');
/** Exact raw candidate domain, presentation grouping only. No root or contact is unioned across different charts. */
export function climateSupportFromCoverage(climate,coverage,{hiddenStemsFor,stemMembership}){
 const map=new Map(climate.candidates.map(c=>[c.signature,c]));
 if(map.size!==coverage.charts.length||map.size!==climate.candidates.length)throw Error('Candidate domain mismatch');
 const candidates=coverage.charts.map(p=>{
  const key=signature(p),candidate=map.get(key);
  if(!candidate||!verifyClimateClaim(climate.candidates,candidateVectorClaim(candidate)))throw Error('Unverified whole vector');
  const rows=positions.map(position=>({position,stem:{stem:p[position].stem,element:p[position].stemElement,polarity:p[position].stemPolarity},
   branch:{branch:p[position].branch,element:p[position].branchElement},hiddenStems:hiddenStemsFor(p[position].branch)}));
  const roots=rootExposureFromBasics(rows,{hiddenStemsFor});
  for(const c of candidate.vector.contributions){const w=roots.witnesses[c.id];if(!w||(w.stem??w.branch)!==c.sign)throw Error('Cross-chart witness');}
  const support=climateSupportEvidence(candidate.vector,roots,natalInteractionsForChart(p).events,stemMembership);
  const sensitivity=climateContactSensitivity(candidate.vector,support);
  return {signature:key,vector:candidate.vector.result,support,sensitivity,remainingSupport:remainingClimateSupport(sensitivity,support)};
 });
 return {profile:'jeong-candidate-climate-support-beta@1',status:candidates.length?'candidate-set':'withheld',candidates,
 byVector:climate.outcomes.map(g=>({T:g.T,M:g.M,distance:g.distance,chartSignatures:g.chartSignatures})),
 scope:'feasible recorded-minute charts, no probability',efficacy:'not-established'};
}
export function candidateRootClaim(view,{stemWitness,stem,rootWitness,kind}){
 const chartSignatures=view.candidates.filter(candidate=>candidate.support.visibleStems.some(r=>r.witness===stemWitness&&r.stem===stem&&r.rootSlots.some(root=>root.witness===rootWitness&&root.kind===kind))).map(c=>c.signature);
 return {scope:view.candidates.length===0?'withheld':chartSignatures.length===0?'none':chartSignatures.length===view.candidates.length?'all':'some',chartSignatures,total:view.candidates.length};
}
