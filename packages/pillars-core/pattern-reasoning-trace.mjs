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
  if(source==='naming-joint'){
   const sc=ir.scope,recorded=sc.unit==='birth-millisecond',same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
   records=ir.records.map(r=>{
    const occurrences=r.occurrences.map(o=>{
     const v=symbolic(o),alternatives=v.alternatives;
     const independent=o.conditions.map(i=>{const supported=alternatives.filter(h=>h.requirements.some(q=>q.index===i&&q.state==='supported')).map(h=>h.hypotheticalStem),pending=alternatives.filter(h=>h.requirements.some(q=>q.index===i&&q.state==='unresolved')).map(h=>h.hypotheticalStem),state=alternatives.length?(supported.length===alternatives.length?'supported':supported.length||pending.length?'unresolved':'excluded'):o.individual.find(a=>a.index===i)?.state;return {index:i,state,supportingHypotheses:supported,unresolvedHypotheses:pending};});
     const shared=alternatives.filter(h=>h.state==='supported').map(h=>h.hypotheticalStem);
     if(!same(independent,o.individual)||!same(shared,o.sharedSupportingHypotheses))throw Error('symbolic-hypothesis-proof-disagrees');
     const split=v.state==='excluded'&&independent.length>1&&independent.every(i=>i.supportingHypotheses.length)&&alternatives.every(h=>h.state==='excluded');
     if(split!==o.reasons.includes('different-symbolic-hypotheses'))throw Error('invalid-symbolic-conflict-reason');
     return {...v,individual:independent,sharedSupportingHypotheses:shared,reasons:o.reasons};
    });
    if(all([r.allocation.state,...occurrences.map(o=>o.state)])!==r.state)throw Error('invalid-symbolic-candidate-conjunction');
    const individual=sc.requirements.map((_,i)=>occurrences.flatMap(o=>o.individual).find(v=>v.index===i));if(!same(individual,r.individual))throw Error('invalid-symbolic-condition-owner');
    return {...r,occurrences,individual};
   });
   if(!records.length||records.length!==sc.candidateCount||new Set(records.map(r=>r.signature)).size!==records.length)throw Error('invalid-complete-symbolic-candidate-domain');
   const weight=r=>recorded?r.intervals.reduce((n,v)=>n+v.elapsedMs,0):1,total=records.reduce((n,r)=>n+weight(r),0);
   if(recorded){const spans=records.flatMap(r=>r.intervals).sort((a,b)=>Date.parse(a.startUtc)-Date.parse(b.startUtc));let end=Date.parse(spans[0].startUtc);for(const t of spans){if(t.kind!=='birth-time'||Date.parse(t.startUtc)!==end||Date.parse(t.endExclusiveUtc)-end!==t.elapsedMs||t.elapsedMs<=0)throw Error('invalid-symbolic-minute-cover');end=Date.parse(t.endExclusiveUtc);}if(total!==60000||sc.elapsedMs!==total)throw Error('invalid-minute-total');}
   else if(sc.elapsedMs!==null||records.some(r=>r.intervals!==null))throw Error('invalid-unknown-symbolic-time');
   const tally=fn=>Object.fromEntries(states.map(s=>[s,records.filter(r=>fn(r)===s).reduce((n,r)=>n+weight(r),0)])),joint=tally(r=>r.state),individual=sc.requirements.map((_,i)=>tally(r=>r.individual[i].state)),common=records.filter(r=>r.individual.every(i=>i.state==='supported')).map(r=>r.signature);
   const reasons=[...new Set(records.flatMap(r=>r.reasons))],coverage=Object.fromEntries(reasons.map(s=>[s,records.filter(r=>r.reasons.includes(s)).reduce((n,r)=>n+weight(r),0)]));
   if(!same(joint,sc.joint)||!same(individual,sc.individual)||!same(common,sc.sharedIndividualSignatures)||!same(coverage,sc.reasonCoverage))throw Error('invalid-symbolic-domain-tallies');
   const cause=joint.supported?'shared-symbolic-witness':joint.unresolved?'joint-unresolved':common.length?'same-chart-no-shared-allocation':individual.every(v=>v.supported>0)?'different-chart-candidates':'no-joint-symbolic-witness';
   if(cause!==sc.cause||ir.state!==(joint.supported?'supported':joint.unresolved?'unresolved':'excluded'))throw Error('invalid-symbolic-joint-cause');
   conjunction={kind:'same-chart-shared-allocation-per-occurrence-hypotheses',state:ir.state,cause,unit:sc.unit,elapsedMs:sc.elapsedMs,candidateCount:sc.candidateCount,joint,individual,sharedIndividualSignatures:common,reasonCoverage:coverage,reasonCoverageMayOverlap:true,completeCoverage:true,polaritySelected:false,namePhasesArePhysicalStems:false,rankingAltered:false,countsAreProbabilities:false};
  }else if(source==='booking-cross-joint'){
   const sc=ir.scope,origin=Date.parse(sc.absoluteBirthDomain?.startUtc);let cursor=0;
   if(!Number.isSafeInteger(origin)||Date.parse(sc.absoluteBirthDomain.endExclusiveUtc)-origin!==60000)throw Error('invalid-absolute-booking-birth-minute');
   records=ir.records.map(r=>{const v=r.offsetInterval,absolute=r.absoluteBirthInterval;if(absolute.kind!=='birth-time'||Date.parse(absolute.startUtc)!==origin+v.startOffsetMs||Date.parse(absolute.endExclusiveUtc)!==origin+v.endOffsetExclusiveMs||absolute.elapsedMs!==v.elapsedBirthMs)throw Error('invalid-absolute-booking-offset');const criteria=r.bookingStates.map((b,i)=>{if(b.bookingIndex!==sc.bookingCriteria[i].index||b.criterionIndex!==i)throw Error('invalid-booking-criterion-owner');return {code:'booking-'+(i+1),state:b.state};});if(v.kind!=='birth-offset'||v.startOffsetMs!==cursor||v.endOffsetExclusiveMs-v.startOffsetMs!==v.elapsedBirthMs||v.elapsedBirthMs<=0||all(criteria.map(c=>c.state))!==r.state)throw Error('invalid-canonical-booking-offset-conjunction');cursor=v.endOffsetExclusiveMs;return {...r,conditions:describeChecks(criteria,r.state)};});
   if(cursor!==60000||sc.elapsedBirthMs!==60000)throw Error('invalid-complete-booking-offset-domain');
   const tally=fn=>Object.fromEntries(states.map(k=>[k,records.filter(r=>fn(r)===k).reduce((n,r)=>n+r.offsetInterval.elapsedBirthMs,0)])),joint=tally(r=>r.state),individual=sc.bookingCriteria.map((_,i)=>tally(r=>r.bookingStates[i].state)),signatures=[...new Set(records.map(r=>r.signature))],common=signatures.filter(s=>individual.every((_,i)=>records.some(r=>r.signature===s&&r.bookingStates[i].state==='supported')));
   if(JSON.stringify(joint)!==JSON.stringify(sc.joint)||JSON.stringify(individual)!==JSON.stringify(sc.bookings.map(b=>b.counts))||JSON.stringify(common)!==JSON.stringify(sc.sharedIndividualSignatures)||signatures.length!==sc.candidateCount)throw Error('invalid-exact-cross-booking-counts');
   const cause=joint.supported?'shared-fixed-birth-offset':joint.unresolved?'joint-unresolved':individual.some(v=>v.excluded===60000)?'individual-booking-excluded':individual.some(v=>v.supported===0)?'individual-evidence-withheld':common.length?'same-chart-different-birth-offsets':'different-natal-candidates';
   if(cause!==sc.cause||ir.state!==(joint.supported?'supported':joint.unresolved?'unresolved':'excluded'))throw Error('invalid-booking-joint-cause');
   conjunction={kind:'existential-one-fixed-birth-offset-across-bookings',state:ir.state,cause,unit:sc.unit,elapsedBirthMs:sc.elapsedBirthMs,absoluteBirthDomain:sc.absoluteBirthDomain,joint,individual,sharedIndividualSignatures:common,candidateCount:sc.candidateCount,completeCoverage:true,bookings:sc.bookings,selectedBirthSecond:null,selectedClock:null,rankingAltered:false,countsAreProbabilities:false};
  }else if(source==='timing-recorded-joint'||source==='timing-unknown-joint'){
   const sc=ir.scope,recorded=source==='timing-recorded-joint';
   records=ir.records.map(r=>{const parts=r.parts.map((p,index)=>({...physical(p),index,incomingStem:p.incoming.stem,incomingPillar:p.incoming.pillar,sourceCoverage:p.incoming.coverage}));if(all(parts.map(p=>p.state))!==r.state)throw Error('invalid-timing-joint-row');if(recorded!==(r.interval!==null))throw Error('invalid-timing-unit');return {kind:r.kind,key:r.key,signature:r.signature,interval:r.interval,daeun:r.daeun,state:r.state,parts};});
   const weight=r=>recorded?r.interval.elapsedMs:1,total=records.reduce((n,r)=>n+weight(r),0),tally=fn=>Object.fromEntries(states.map(k=>[k,records.filter(r=>fn(r)===k).reduce((n,r)=>n+weight(r),0)]));
   if(recorded?total!==60000||sc.elapsedMs!==60000:sc.elapsedMs!==null)throw Error('invalid-complete-timing-joint-domain');
   const joint=tally(r=>r.state),individual=sc.requirements.map((_,i)=>tally(r=>r.parts[i].state)),signatures=[...new Set(records.map(r=>r.signature))],common=signatures.filter(s=>individual.every((_,i)=>records.some(r=>r.signature===s&&r.parts[i].state==='supported')));
   if(JSON.stringify(joint)!==JSON.stringify(sc.joint)||JSON.stringify(individual)!==JSON.stringify(sc.individual)||JSON.stringify(common)!==JSON.stringify(sc.sharedIndividualSignatures)||signatures.length!==sc.candidateCount)throw Error('invalid-timing-joint-metric');
   const cause=joint.supported?'shared-witness':joint.unresolved?'joint-unresolved':individual.some(v=>v.excluded===total)?'individual-condition-excluded':individual.some(v=>v.supported===0)?'individual-evidence-withheld':common.length?'same-chart-different-period-slices':'different-chart-candidates';
   if(cause!==sc.cause||ir.state!==(joint.supported?'supported':joint.unresolved?'unresolved':'excluded'))throw Error('invalid-timing-joint-cause');
   conjunction={kind:'existential-same-chart-same-period-slice',state:ir.state,cause,unit:sc.unit,candidateCount:signatures.length,elapsedMs:sc.elapsedMs,joint,individual,sharedIndividualSignatures:common,completeCoverage:true,countsAreProbabilities:false};
  }else if(source==='relationship-joint-cause'){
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
