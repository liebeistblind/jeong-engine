// Name-grounding evidence: name phases remain symbolic. Only the actual *natal*
// evidence of a name's referenced role family may have a physical root/exposure.
import {natalRootExposureFor} from './index.mjs';
import {namingBalanceCandidateAt} from './naming-balance-routes.mjs';
export function groundedNamingView(physical,view){
 const anchor=physical.witnesses['day/stem'];
 if(!view.anchor)return {status:'anchor-withheld',physicalWitnesses:physical.witnesses,channels:null};
 if(anchor?.stem!==view.anchor.stem||anchor.element!==view.anchor.phase)return {status:'incompatible-natal-basis',channels:null};
 const witnesses={},raw=view.natalBasis.witnesses;
 // Verify the whole available physical role basis, not just a matching Day Stem.
 for(const [id,w] of Object.entries(raw)){
  const physicalId=w.axis==='stem'?w.position+'/stem':w.position+'/hidden/'+w.slot;
  const p=physical.witnesses[physicalId];
  if(!p||p.stem!==w.stem||p.element!==w.phase||p.polarity!==w.polarity||w.axis==='branch'&&p.branch!==w.branch)return {status:'incompatible-natal-basis',channels:null};
  if(w.axis==='stem'){
   const root=physical.roots.find(r=>r.position===w.position);
   if(root?.reference!==physicalId)return {status:'incompatible-natal-basis',channels:null};
   witnesses[id]={physicalId,axis:'stem',byBranch:root.byBranch};
  }else{
   const row=physical.exposures.find(r=>r.position===w.position)?.rows?.find(r=>r.id===physicalId);
   if(!row)return {status:'incompatible-natal-basis',channels:null};
   witnesses[id]={physicalId,axis:'hidden',visible:row.visible,nonDayExactExposure:row.nonDayExactExposure,nonDaySamePhaseExposure:row.nonDaySamePhaseExposure};
  }
 }
 for(const slot of view.natalBasis.slots){
  const ids=slot.axis==='stem'?physical.roots.find(r=>r.position===slot.position)?.reference?[slot.position+'/stem/visible']:null:physical.exposures.find(r=>r.position===slot.position)?.roster?.map(id=>id.replace('/hidden/','/branch/'))??null;
  if(slot.state==='checked'&&JSON.stringify(ids)!==JSON.stringify(slot.witnessIds)||slot.state==='withheld'&&ids!==null)return {status:'incompatible-natal-basis',channels:null};
 }
 const channels=Object.fromEntries(['sound','meaning'].map(key=>{
  const c=view[key];
  if(c.status!=='compared')return [key,{status:c.status,occurrences:null,routeIds:null}];
  return [key,{status:'compared',occurrences:c.occurrences.map(o=>({index:o.index,options:o.options.map(opt=>({phase:opt.phase,family:opt.family,natalWitnessIds:Object.keys(raw).filter(id=>raw[id].family===opt.family)}))})),routeIds:c.routes.map(r=>r.id)}];
 }));
 return {status:'compared',physicalWitnesses:physical.witnesses,groundedWitnesses:witnesses,channels};
}
const positions=['year','month','day','hour'];
const chartKey=c=>positions.every(p=>typeof c?.[p]==='string')?positions.map(p=>c[p]).join('|'):null;
export function exactNamingCandidateKeys(expected,actual){
 const e=new Set(expected),a=new Set(actual);
 return !e.has(null)&&!a.has(null)&&e.size===expected.length&&a.size===actual.length&&a.size===e.size&&actual.every(k=>e.has(k));
}
// Call once alongside the already enumerated real clock-case charts. Reuse this
// basis for each name and each declared pronunciation; no additional clock
// enumeration or chart calculation occurs during name comparison.
export function namingGroundingBasisFor(reading,physicalCandidates=null){
 return {confirmed:natalRootExposureFor(reading),candidates:physicalCandidates};
}
export function groundedNamingCandidates(basis,balance){
 const confirmed=groundedNamingView(basis.confirmed,balance.confirmed);
 if(!balance.candidates)return {confirmed,candidates:null};
 const supplied=basis.candidates??[];
 const expected=new Map(supplied.map(c=>[chartKey(c.chart),c]));
 const actual=balance.candidates.cases.map(c=>chartKey(c.chart));
 // Distinct complete sign tuples must match exactly as a set. A partial
 // overlap is not the same set of possible birth charts.
 if(!exactNamingCandidateKeys(supplied.map(c=>chartKey(c.chart)),actual))
  return {confirmed,candidates:{status:'incompatible-natal-basis',totalCases:null,cases:null}};
 const cases=balance.candidates.cases.map((c,index)=>{
  const record=expected.get(actual[index]),candidate=namingBalanceCandidateAt(balance.candidates,index);
  if(!record||!candidate)return {index,chart:c.chart,status:'incompatible-natal-basis'};
  return {index,chart:c.chart,...groundedNamingView(record.physical,candidate)};
 });
 return {confirmed,candidates:{status:'compared',totalCases:cases.length,cases}};
}
