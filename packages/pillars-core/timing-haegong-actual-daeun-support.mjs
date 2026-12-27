import {timingHaegongFromPhysicalDomain} from './timing-haegong.mjs';
import {resolveTimingPhysicalDomain,timingPhysicalDomainInputs} from './timing-physical-domain.mjs';
import {daeunStableRecordedMinuteIntervals as stable} from './index.mjs';
import {queryHaegongSingleOpenPeriod} from './haegong-conditional-domain.mjs';
/** A modeled subdomain of the relaxed physical period support. No chronological
 * assumption is introduced by combining another caller's view or chart. */
const preparedByBasis=new WeakMap();
const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const signatureKey=q=>JSON.stringify([q.anchor,q.target,q.scope,[...q.required].sort()]);
const intersection=(sets,universe)=>universe.filter(x=>sets.every(s=>s.has(x)));
function minimalConflict(sets){
 if(!sets.every(s=>s.size>0)||intersection(sets,branches).length)return null;
 // Increasing subset cardinality; result uses 1-based question positions.
 for(let k=2;k<=sets.length;k++)for(let mask=1;mask<1<<sets.length;mask++){
  const ids=sets.map((_,i)=>i).filter(i=>mask>>i&1);if(ids.length!==k)continue;
  if(intersection(ids.map(i=>sets[i]),branches).length===0)return ids.map(i=>i+1);
 }
 return null;
}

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
 },
 queryMultiple(questions){
  if(!Array.isArray(questions)||questions.length<2||questions.length>4)return {status:'withheld',reason:'two-to-four-questions-required'};
  const answers=questions.map(q=>prepared.query(q));
  if(answers.some(q=>q.status!=='conditional-evidence-only'))return {status:'withheld',reason:'valid-questions-required'};
  if(new Set(answers.map(signatureKey)).size!==answers.length)return {status:'withheld',reason:'distinct-questions-required'};
  const signatures=answers[0].rows.map(r=>r.signature);
  if(answers.some(q=>JSON.stringify(q.rows.map(r=>r.signature))!==JSON.stringify(signatures)))throw Error('disagreement in same-candidate roster');
  const rows=signatures.map((signature,i)=>{
   const individual=answers.map(a=>a.rows[i].joint);
   const supports=individual.map(x=>new Set(x.relaxedHypotheses)),jointBranches=intersection(supports,branches);
   const periods=(modeledRows.get(signature)?.periods??[]).filter(p=>p.status==='active');
   const samples=(sampledRows.get(signature)??[]).filter(p=>p.status==='active');
   const exactSets=individual.map(x=>new Set(x.retainedModeledMatched));
   const jointPeriods=periods.filter(p=>jointBranches.includes(p.pillar.split(' ')[1])&&exactSets.every(s=>s.has(p.pillar)));
   // Every actual matched item belongs to one shared physical occupied period.
   if(periods.some(p=>jointBranches.includes(p.pillar.split(' ')[1])!==exactSets.every(s=>s.has(p.pillar))))throw Error('branch/actual-pillar support disagreement');
   const sampledSets=individual.map(x=>new Set(x.sampledActiveMatched));
   const jointSamples=samples.filter(p=>jointBranches.includes(p.pillar.split(' ')[1])&&sampledSets.every(s=>s.has(p.pillar)));
   if(samples.some(p=>jointBranches.includes(p.pillar.split(' ')[1])!==sampledSets.every(s=>s.has(p.pillar))))throw Error('branch/sampled-pillar support disagreement');
   const modeledMs=jointPeriods.reduce((n,p)=>n+p.modeledMs,0);
   const allObserved=individual.every(x=>x.state==='observed-existing');
   const state=allObserved?'observed-existing':jointBranches.length===0?'excluded-in-relaxed-domain':modeledMs>0?'retained-model-support':'no-support-in-retained-model-unresolved-outside';
   return {signature,individual:individual.map(x=>({state:x.state,relaxedHypotheses:[...x.relaxedHypotheses],retainedModeledMatched:[...x.retainedModeledMatched],retainedModeledMs:x.retainedModeledMs,sampledActiveMatched:[...x.sampledActiveMatched],sampledActiveOccurrences:x.sampledActiveOccurrences})),joint:{state,relaxedHypotheses:jointBranches,retainedModeledMatched:unique(jointPeriods.map(p=>p.pillar)),retainedModeledMs:modeledMs,sampledActiveMatched:unique(jointSamples.map(p=>p.pillar)),sampledActiveOccurrences:jointSamples.reduce((n,p)=>n+p.occurrences,0),minimalRelaxedConflict:minimalConflict(supports),fullContinuousConclusion:'not-asserted'}};
  });
  const jointSummary=Object.fromEntries(['observed-existing','excluded-in-relaxed-domain','retained-model-support','no-support-in-retained-model-unresolved-outside'].map(state=>[state,rows.filter(r=>r.joint.state===state).length]));
  return {status:'multiple-conditional-evidence-only',rows,jointSummary,questions:answers.map(q=>({anchor:q.anchor,target:q.target,scope:q.scope,required:[...q.required]})),candidateCount:rows.length,countsAreProbabilities:false,actualVoidRemoval:'unresolved'};

 }});preparedByBasis.set(basis,prepared);return prepared;
}
