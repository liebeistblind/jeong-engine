// Private P4 reasoning bridge: only canonical reader output is accepted.
// Explains rule conjunction and withheld evidence; never infers actual events.
import {readPatternEvidenceIR} from './pattern-evidence-ir.mjs';
const states=['supported','excluded','unresolved'];
const meta={schema:'jeong-pattern-reasoning-trace@1',actualPattern:'not-established',actualUsefulGod:'not-established',actualEventEffect:'not-established',countsAreProbabilities:false,selectedBirthSecond:null,rank:null};
const reject=reason=>({status:'withheld',reason,...meta});
const all=xs=>xs.some(x=>x==='excluded')?'excluded':xs.every(x=>x==='supported')?'supported':'unresolved';
function describeChecks(checks,state){
 if(!states.includes(state)||checks.some(x=>!states.includes(x.state)))throw Error('invalid-reasoning-state');
 return {state,confirmed:checks.filter(x=>x.state==='supported').map(x=>x.code),blocking:checks.filter(x=>x.state==='excluded').map(x=>x.code),withheld:checks.filter(x=>x.state==='unresolved').map(x=>x.code)};
}
function physical(r){
 const checks=Object.entries(r.stateBreakdown).map(([code,state])=>({code,state}));
 if(all(checks.map(c=>c.state))!==r.state)throw Error('inconsistent-physical-conjunction');
 return {kind:'physical-rule-conjunction',owner:r.natal.owner,sourceOwner:r.incoming.owner,target:r.natal.target,physicalWitness:r.incoming.physicalWitness,level:r.incoming.level,slot:r.incoming.slot,observedRelation:r.incoming.observedRelation,requiredRelation:r.incoming.requiredRelation,axes:r.axes.map(a=>({axis:a.axis,state:a.state})),...describeChecks(checks,r.state)};
}
function symbolic(o){
 const alternatives=o.alternatives.map(a=>({phase:a.phase,hypotheticalStem:a.hypotheticalStem,physicalStem:false,state:a.state,requirements:a.conditions.map(c=>({index:c.index,state:c.state,observedHypotheticalRelation:c.observedHypotheticalRelation,requiredRelation:c.requiredRelation,axes:c.axes.map(x=>({axis:x.axis,state:x.state}))}))}));
 const state=alternatives.length?alternatives.every(a=>a.state==='supported')?'supported':alternatives.every(a=>a.state==='excluded')?'excluded':'unresolved':o.state;
 if(state!==o.state)throw Error('inconsistent-symbolic-alternatives');
 return {kind:'symbolic-occurrence-alternatives',channel:o.channel,index:o.index,sourceStatus:o.sourceStatus,state,alternatives,individual:o.individual};
}
export function explainPatternEvidence(source,result,request){
 const ir=readPatternEvidenceIR(source,result,request);if(ir.status!=='checked-pattern-evidence-ir')return reject(ir.reason);
 try {
  let records,conjunction;
  if(source==='relationship-joint-cause'){
   const sc=ir.scope;records=ir.records.map(r=>{const checks=r.individual.map(v=>({code:'condition-'+(v.index+1),state:v.state})),individualAggregate=all(checks.map(x=>x.state));if(individualAggregate==='excluded'&&r.state!=='excluded')throw Error('invalid-pair-conjunction');return {...r,individualAggregate,additionalCanonicalAllocationConstraint:individualAggregate!==r.state,conditions:describeChecks(checks,individualAggregate)};});
   const count=sc.questions.map((q,i)=>records.filter(r=>r.individual[i].state==='supported').length),common=records.filter(r=>r.individualAggregate==='supported').length,joint=records.filter(r=>r.state==='supported').length;
   if(count.some((n,i)=>n!==sc.individualSupportedCounts[i])||common!==sc.commonIndividualCount||joint!==sc.jointSupportedCount||records.length!==sc.pairCount)throw Error('invalid-exact-pair-counts');
   const cause=joint?'shared-witness':common?'no-shared-physical-allocation':count.every(n=>n>0)?'different-candidate-bases':'individual-condition-excluded';
   if(cause!==sc.cause||ir.state!==(joint?'supported':'excluded'))throw Error('invalid-joint-cause');
   conjunction={kind:'existential-same-pair-same-allocation',state:ir.state,cause,individualSupportedCounts:count,commonIndividualCount:common,jointSupportedCount:joint,pairCount:sc.pairCount,completeCoverage:true,countsAreProbabilities:false,selectedBirthSecondA:null,selectedBirthSecondB:null,temperatureAltered:false};
  }else if(source==='booking-witness'){
   records=ir.records.map(r=>{const parts=r.parts.map(physical);if(all(parts.map(p=>p.state))!==r.state)throw Error('invalid-occupied-conjunction');return {kind:'occupied-time-slice',interval:r.interval,daeunStatus:r.daeunStatus,state:r.state,parts};});
   const durations=Object.fromEntries(states.map(s=>[s,records.filter(r=>r.state===s).reduce((n,r)=>n+r.interval.elapsedMs,0)]));
   if(durations.supported!==ir.scope.joint.lowerMs||durations.supported+durations.unresolved!==ir.scope.joint.upperMs||Object.values(durations).reduce((a,b)=>a+b,0)!==ir.scope.elapsedMs)throw Error('invalid-occupied-duration-proof');
   conjunction={kind:'occupied-duration-proof',durations};
  }else if(source==='booking-cohort'){
   records=[];conjunction={kind:'single-birth-offset-across-bookings',state:ir.state,cohort:{startOffsetMs:ir.scope.startOffsetMs,endOffsetExclusiveMs:ir.scope.endOffsetExclusiveMs},individual:ir.scope.individual.map(b=>({index:b.index,alternative:b.alternative,minimumMs:b.minimumMs,minimumContinuousMs:b.minimumContinuousMs,counts:b.counts})),joint:ir.scope.joint};
  }else if(source==='naming'){
   records=ir.records.map(symbolic);const shared=ir.scope.allocation.state;
   if(all([shared,...records.map(r=>r.state)])!==ir.state)throw Error('invalid-name-conjunction');
   conjunction={kind:'shared-allocation-and-symbolic-occurrences',state:ir.state,sharedAllocation:{state:shared,joint:ir.scope.allocation.joint,possibilities:ir.scope.allocation.allocationCount}};
  }else{
   records=ir.records.map(physical);const aggregate=all(records.map(r=>r.state));
   // Some engines also require a shared allocation not visible in an
   // individual rule. Do not invent its cause; preserve canonical state.
   if(aggregate==='excluded'&&ir.state!=='excluded')throw Error('invalid-rule-conjunction');
   conjunction={kind:'physical-rule-conjunction',state:ir.state,individualAggregate:aggregate,additionalCanonicalConstraint:aggregate!==ir.state};
  }
  return structuredClone({status:'checked-pattern-reasoning-trace',...meta,source,profile:ir.profile,charts:ir.charts,scope:ir.scope,conjunction,records});
 }catch{return reject('complete-canonical-reasoning-trace-required');}
}
