import {timingHaegongFromPhysicalDomain} from './timing-haegong.mjs';
import {resolveTimingPhysicalDomain,timingPhysicalDomainInputs} from './timing-physical-domain.mjs';
import {daeunStableRecordedMinuteIntervals as stable} from './index.mjs';
import {queryHaegongSingleOpenPeriod} from './haegong-conditional-domain.mjs';
/** A modeled subdomain of the relaxed physical period support. No chronological
 * assumption is introduced by combining another caller's view or chart. */
const preparedByBasis=new WeakMap();
export function prepareHaegongActualDaeunSupport(birth,obs,{direction=''}={}){
 if(birth?.birthTime||!['forward','reverse','birth-rule'].includes(direction))return {status:'withheld',reason:'unknown-birth-clock-and-explicit-direction-required'};
 return prepareHaegongActualDaeunSupportFromPhysicalDomain(resolveTimingPhysicalDomain(birth,obs,{direction}));
}
export function prepareHaegongActualDaeunSupportFromPhysicalDomain(basis){
 const input=timingPhysicalDomainInputs(basis);
 if(!input)return {status:'withheld',reason:'trusted-physical-domain-required'};
 const {birth,direction}=input;
 if(birth.birthTime||!['forward','reverse','birth-rule'].includes(direction))return {status:'withheld',reason:'unknown-birth-clock-and-explicit-direction-required'};
 if(preparedByBasis.has(basis))return preparedByBasis.get(basis);
 const view=timingHaegongFromPhysicalDomain(basis);
 if(view.status!=='evidence-only'||view.unavailable.length!==1||view.unavailable[0]!=='daeun')return {status:'withheld',reason:'exactly-one-open-daeun-required'};
 const m=stable(birth,view.observationUtc,direction);
 if(!m||m.sampledOptions.reduce((n,r)=>n+r.occurrences,0)!==m.occurrences)return {status:'withheld',reason:'same-observation-roster-required'};
 const unique=x=>[...new Set(x)].sort();
 if(JSON.stringify(unique(m.sampledOptions.map(r=>r.signature)))!==JSON.stringify(unique(view.candidates.map(r=>r.signature))))return {status:'withheld',reason:'same-whole-chart-domain-required'};
 const sampledRows=new Map(),modeledRows=new Map();
 for(const r of m.sampledOptions){const rows=sampledRows.get(r.signature)??[];rows.push(r);sampledRows.set(r.signature,rows);}
 for(const r of m.rows)modeledRows.set(r.signature,r);
 const prepared=Object.freeze({status:'prepared-conditional-daeun-support',observationUtc:view.observationUtc,modeledCoverage:Object.freeze({coveredMs:m.coveredMs,withheldMinutes:m.withheld.length,continuousDateCoverage:m.continuousDateCoverage}),candidateCount:view.candidates.length,
 query(question){
  const q=queryHaegongSingleOpenPeriod(view,question);
  if(q.status!=='conditional-evidence-only')return q;
  const summarize=(sig,e)=>{
   const ss=sampledRows.get(sig),mm=modeledRows.get(sig),activeSamples=ss.filter(r=>r.status==='active'),activePeriods=(mm?.periods??[]).filter(r=>r.status==='active');
   const branch=r=>r.pillar.split(' ')[1],matchSamples=activeSamples.filter(r=>e.hypotheses.includes(branch(r))),matchPeriods=activePeriods.filter(r=>e.hypotheses.includes(branch(r)));
   return {baseline:e.baseline,relaxedState:e.state,relaxedHypotheses:e.hypotheses,
    sampledActiveMatched:unique(matchSamples.map(r=>r.pillar)),sampledActiveOccurrences:matchSamples.reduce((n,r)=>n+r.occurrences,0),
    retainedModeledMatched:unique(matchPeriods.map(r=>r.pillar)),retainedModeledMs:matchPeriods.reduce((n,r)=>n+r.modeledMs,0),
    inactiveSampleOccurrences:ss.filter(r=>r.status!=='active').reduce((n,r)=>n+r.occurrences,0),
    inactiveModeledMs:(mm?.periods??[]).filter(r=>r.status!=='active').reduce((n,r)=>n+r.modeledMs,0),
    state:e.baseline==='observed'?'observed-existing':e.state==='excluded-in-relaxed-domain'?'excluded-in-relaxed-domain':matchPeriods.length?'retained-model-support':'no-support-in-retained-model-unresolved-outside',
    fullContinuousConclusion:'not-asserted'};
  };
  const rows=q.rows.map(r=>({signature:r.signature,individual:r.individual.map(i=>({family:i.family,...summarize(r.signature,i)})),joint:summarize(r.signature,r.joint)}));
  return {status:'conditional-evidence-only',rows,anchor:q.anchor,target:q.target,scope:q.scope,required:q.required,withheldMinutes:m.withheld.length,countsAreProbabilities:false,actualVoidRemoval:'unresolved'};
 }});preparedByBasis.set(basis,prepared);return prepared;
}
