// Private versioned interchange format for canonical rule evidence. It is
// deliberately not a language-model prompt, score, or inference of an event.
import {readRecordedMinutePatternTimingCell,readRecordedMinutePatternTimingSummary} from './pattern-recorded-minute-timing.mjs';
import {readUnknownClockPatternTimingCell,readUnknownClockPatternTimingSummary} from './pattern-unknown-clock-timing.mjs';
import {readPatternRelationshipDirectionCell} from './pattern-relationship-direction.mjs';
import {readPatternNamingDirectionCell,readPatternNamingDirectionSummary} from './pattern-naming-direction.mjs';
import {explainPatternNamingJointCause} from './pattern-naming-joint-cause.mjs';
const readNamingDomain=(result,request)=>{const summary=readPatternNamingDirectionSummary(result,request);if(summary.status!=='checked-pattern-naming-direction-summary')return summary;const cause=explainPatternNamingJointCause(result,request);if(cause.status!=='checked-pattern-naming-joint-cause'||summary.profile!==cause.profile||summary.rows.length!==cause.candidateCount)return {status:'withheld',reason:'canonical-symbolic-joint-domain-required'};return {status:'checked-canonical-naming-joint-domain',profile:summary.profile,summary,cause};};
import {readCanonicalPatternBookingWitness,readCanonicalPatternBookingCohort,readCanonicalPatternBookingCrossSummary} from './pattern-booking-canonical.mjs';
import {readRecordedMinuteRelationshipBranchSummary} from './recorded-minute-relationship-branch.mjs';
import {explainRecordedMinuteRelationshipJoint} from './joint-condition-cause.mjs';
const readJointDomain=(result,request)=>{const summary=readRecordedMinuteRelationshipBranchSummary(result);if(summary.status!=='checked-recorded-minute-relationship-branch-summary')return summary;const cause=explainRecordedMinuteRelationshipJoint(result);if(cause.status!=='checked-recorded-minute-relationship-joint-cause'||request?.scope!==summary.scope||!Array.isArray(request?.questions)||request.questions.length!==summary.questions.length||Array.from(request.questions).some((q,i)=>q?.kind!==summary.questions[i].kind||q?.id!==summary.questions[i].id))return {status:'withheld',reason:'canonical-pair-domain-request-required'};return {status:'checked-canonical-pair-joint-domain',summary,cause};};
import {explainPatternTimingJointCause} from './pattern-timing-joint-cause.mjs';
const timingDomain=(domain,result,request)=>{const summary=(domain==='recorded-minute'?readRecordedMinutePatternTimingSummary:readUnknownClockPatternTimingSummary)(result,request);if(summary.status!=='checked-pattern-timing-query-summary')return summary;const cause=explainPatternTimingJointCause(domain,result,request);if(cause.status!=='checked-pattern-timing-joint-cause'||cause.source!==domain||cause.profile!==summary.profile)return {status:'withheld',reason:'canonical-timing-domain-proof-required'};return {status:'checked-canonical-timing-joint-domain',profile:summary.profile,summary,cause};};
import {explainPatternBookingJointCause} from './pattern-booking-joint-cause.mjs';
const readBookingDomain=(result,request)=>{const summary=readCanonicalPatternBookingCrossSummary(result,request);if(summary.status!=='checked-canonical-pattern-booking-cross-summary')return summary;const cause=explainPatternBookingJointCause(result,request);if(cause.status!=='checked-pattern-booking-joint-cause'||cause.profile!==summary.profile)return {status:'withheld',reason:'canonical-booking-domain-proof-required'};return {status:'checked-canonical-booking-joint-domain',profile:summary.profile,summary,cause};};
const readers={
 'naming-joint':readNamingDomain,
 'booking-cross-joint':readBookingDomain,
 'timing-recorded-joint':(r,q)=>timingDomain('recorded-minute',r,q),
 'timing-unknown-joint':(r,q)=>timingDomain('unknown-clock',r,q),
 'relationship-joint-cause':readJointDomain,
 'timing-recorded':readRecordedMinutePatternTimingCell,
 'timing-unknown':readUnknownClockPatternTimingCell,
 relationship:readPatternRelationshipDirectionCell,
 naming:readPatternNamingDirectionCell,
 'booking-witness':readCanonicalPatternBookingWitness,
 'booking-cohort':readCanonicalPatternBookingCohort
};
const meta={schema:'jeong-pattern-evidence-ir@1',actualPattern:'not-established',actualUsefulGod:'not-established',actualEventEffect:'not-established',countsAreProbabilities:false,selectedBirthSecond:null,rank:null};
const reject=reason=>({status:'withheld',reason,...meta});
const states=['supported','excluded','unresolved'];
function interval(a,b,elapsed,kind){
 const ms=Date.parse(b)-Date.parse(a);if(!Number.isSafeInteger(ms)||ms<=0||ms!==elapsed)throw Error('invalid-canonical-interval');
 return {kind,startUtc:a,endExclusiveUtc:b,elapsedMs:ms};
}
function intervals(xs,kind){return xs===null?null:xs.map(x=>interval(x.startUtc,x.endExclusiveUtc,x.elapsedMs,kind));}
function physical(part,owner,sourceOwner=owner){
 const p=part.pattern,r=part.reserve,i=part.incoming,d=part.direction;
 if(!states.includes(part.state)||!p||!r||!i||!d)throw Error('canonical-physical-part-required');
 return {state:part.state,natal:{owner,from:p.from,to:p.to,target:p.selectedCandidate?.targetId??null,observedGeneration:p.observedGeneration,proposal:p.proposal},allocation:{mode:r.mode,requirement:r.requirement,joint:r.joint,possibilities:r.allocationCount,externalRoots:r.externalRoots,sourceOutsideExact:r.sourceOutsideExact,targetOutsideExact:r.targetOutsideExact,state:r.state},incoming:{kind:sourceOwner===owner?'period-physical-slot':'counterpart-physical-slot',owner:sourceOwner,level:i.level,position:i.position??null,slot:i.slot,stem:i.stem,pillar:i.pillar,physicalWitness:i.physicalWitness??null,coverage:i.coverage,observedRelation:i.observedRelation,requiredRelation:i.requiredRelation,state:i.state},axes:d.axes,stateBreakdown:{pattern:p.state,reserve:r.state,incoming:i.state,direction:d.state}};
}
function symbolic(row){
 return row.occurrences.map(o=>({kind:'symbolic-name-occurrence',channel:o.channel,index:o.occurrence,part:o.part,sourceStatus:o.sourceStatus,state:o.state,conditions:o.conditions,alternatives:o.options.map(x=>({phase:x.phase,hypotheticalStem:x.hypotheticalStem,physicalStem:false,state:x.state,conditions:x.conditions})),individual:o.individual}));
}
export function readPatternEvidenceIR(source,result,request){
 const read=Object.hasOwn(readers,source)?readers[source]:null;if(!read)return reject('recognized-canonical-reasoning-source-required');
 let x;try{x=read(result,request);if(x.status==='withheld')return reject(x.reason);}catch{return reject('canonical-evidence-required');}
 try{
  let charts,scope,records,state=null;
  if(source==='naming-joint'){
   const {summary:c,cause}=x,recorded=cause.unit==='birth-millisecond';
   if(!cause.completeCoverage||recorded!==(c.basis==='recorded-minute')||c.rows.length!==cause.rows.length||new Set(c.rows.map(r=>r.signature)).size!==c.rows.length)throw Error('incomplete-canonical-symbolic-domain');
   records=c.rows.map(r=>{
    const proof=cause.rows.find(v=>v.signature===r.signature);
    if(!proof||r.state!==proof.state||JSON.stringify(r.sharedAllocation)!==JSON.stringify(proof.sharedAllocation)||JSON.stringify(r.intervals)!==JSON.stringify(proof.intervals)||r.occurrences.length!==proof.occurrences.length)throw Error('canonical-name-candidate-mismatch');
    const occurrences=symbolic(r).map((o,i)=>{const a=proof.occurrences[i];if(o.channel!==a.channel||o.index!==a.occurrence||o.state!==a.state||JSON.stringify(o.conditions)!==JSON.stringify(a.conditions)||a.options.length!==o.alternatives.length||o.alternatives.some((h,j)=>h.phase!==a.options[j].phase||h.hypotheticalStem!==a.options[j].hypotheticalStem||h.state!==a.options[j].state||JSON.stringify(h.conditions)!==JSON.stringify(a.options[j].conditions)))throw Error('canonical-symbolic-options-disagree');
     return {...o,individual:a.individual,reasons:a.reasons,sharedSupportingHypotheses:a.sharedSupportingHypotheses};});
    return {kind:'whole-chart-symbolic-name-domain',signature:r.signature,intervals:intervals(r.intervals,'birth-time'),state:r.state,allocation:r.sharedAllocation,natalBasis:r.basis,occurrences,individual:proof.individual,reasons:proof.reasons};
   });
   if(recorded!==records.every(r=>Array.isArray(r.intervals)))throw Error('invalid-symbolic-time-unit');
   charts=records.map(r=>({owner:'subject',signature:r.signature,intervals:r.intervals}));
   scope={kind:'complete-whole-chart-symbolic-occurrence-domain',unit:cause.unit,elapsedMs:cause.elapsedMs,requirements:c.requirements,completeCoverage:true,candidateCount:cause.candidateCount,joint:cause.joint,individual:cause.individual,reasonCoverage:cause.reasonCoverage,reasonCoverageMayOverlap:true,sharedIndividualSignatures:cause.sharedIndividualSignatures,cause:cause.cause,polaritySelected:false,namePhasesArePhysicalStems:false,rankingAltered:false};
   state=cause.state;
  }else if(source==='booking-cross-joint'){
   const {summary:c,cause}=x;if(!cause.completeCoverage||c.birthOffsets!==60000||cause.elapsedBirthMs!==60000||cause.unit!=='birth-millisecond'||c.conditionCohorts.length!==cause.conditionCohorts.length)throw Error('incomplete-canonical-booking-domain');
   const birthDomain=c.birthDomain,origin=Date.parse(birthDomain.startUtc);if(JSON.stringify(birthDomain)!==JSON.stringify(cause.birthDomain)||birthDomain.kind!=='absolute-recorded-birth-minute'||Date.parse(birthDomain.endExclusiveUtc)-origin!==60000)throw Error('invalid-absolute-birth-domain');
   records=c.conditionCohorts.map((r,i)=>{const z=cause.conditionCohorts[i];if(JSON.stringify(r)!==JSON.stringify(z)||r.individual.length!==c.bookingCriteria.length)throw Error('inconsistent-booking-offset-cohort');return {kind:'fixed-birth-offset-cohort',signature:r.signature,offsetInterval:{kind:'birth-offset',startOffsetMs:r.startOffsetMs,endOffsetExclusiveMs:r.endOffsetExclusiveMs,elapsedBirthMs:r.endOffsetExclusiveMs-r.startOffsetMs},absoluteBirthInterval:interval(new Date(origin+r.startOffsetMs).toISOString(),new Date(origin+r.endOffsetExclusiveMs).toISOString(),r.endOffsetExclusiveMs-r.startOffsetMs,'birth-time'),state:r.state,bookingStates:r.individual.map((state,j)=>({bookingIndex:c.bookingCriteria[j].index,criterionIndex:j,state}))};});
   charts=[...new Set(records.map(r=>r.signature))].map(signature=>({owner:'subject',signature,intervals:records.filter(r=>r.signature===signature).map(r=>r.offsetInterval)}));
   scope={kind:'complete-same-birth-offset-across-bookings',unit:'birth-millisecond',elapsedBirthMs:60000,absoluteBirthDomain:birthDomain,completeCoverage:true,bookingCriteria:c.bookingCriteria,bookings:cause.bookings,joint:cause.joint,candidateCount:cause.candidateCount,sharedIndividualSignatures:cause.sharedIndividualSignatures,cause:cause.cause,selectedClock:null,selectedBirthSecond:null,rankingAltered:false};
   state=cause.state;
  }else if(source==='timing-recorded-joint'||source==='timing-unknown-joint'){
   const {summary:c,cause}=x,recorded=source==='timing-recorded-joint',key=r=>r.sliceId??r.signature;
   if(c.rows.length!==cause.rows.length||new Set(c.rows.map(key)).size!==c.rows.length||!cause.completeJointDomain||cause.unit!==(recorded?'birth-millisecond':'whole-chart-candidate'))throw Error('incomplete-canonical-timing-joint-domain');
   records=c.rows.map(r=>{const z=cause.rows.find(v=>v.key===key(r)&&v.signature===r.signature);if(!z||z.state!==r.state||!r.parts.length||z.conditions.length!==r.parts.length)throw Error('canonical-timing-joint-row-mismatch');const i=recorded?interval(r.startUtc,r.endExclusiveUtc,r.elapsedMs,'birth-time'):null;if(JSON.stringify(i)!==JSON.stringify(z.interval))throw Error('canonical-timing-interval-mismatch');return {kind:recorded?'whole-chart-period-birth-slice':'whole-chart-period-candidate',key:key(r),signature:r.signature,interval:i,daeun:recorded?r.daeun:null,state:r.state,parts:r.parts.map(p=>physical(p,'subject'))};});
   charts=records.map(r=>({owner:'subject',signature:r.signature,interval:r.interval,key:r.key}));
   scope={kind:recorded?'complete-recorded-birth-minute-timing-domain':'complete-unknown-clock-timing-candidate-domain',unit:cause.unit,elapsedMs:cause.elapsedMs,actualObservationUtc:c.observationUtc,requirements:c.requirements,completeCoverage:true,candidateCount:cause.candidateCount,joint:cause.joint,individual:cause.individual,sharedIndividualSignatures:cause.sharedIndividualSignatures,cause:cause.cause};
   state=cause.state;
  }else if(source==='relationship-joint-cause'){
   const {summary:c,cause}=x,domain=c.coverage,pairKey=(a,b)=>JSON.stringify([a,b]),rowKeys=new Set(c.rows.map(r=>pairKey(r.a,r.b)));
   if(c.rows.length!==domain.pairCount||rowKeys.size!==domain.pairCount||!cause.completeCoverage||cause.expectedCount!==domain.pairCount)throw Error('incomplete-joint-pair-domain');
   const axes=(owner,field)=>[...new Map(domain.rectangles.map(r=>{const v=r[field];return [v.signature+'|'+v.startUtc+'|'+v.endExclusiveUtc,{owner,signature:v.signature,interval:interval(v.startUtc,v.endExclusiveUtc,v.elapsedMs,'birth-time')}];})).values()];
   const aAxis=axes('A','a'),bAxis=axes('B','b');if(aAxis.reduce((n,r)=>n+r.interval.elapsedMs,0)!==60000||bAxis.reduce((n,r)=>n+r.interval.elapsedMs,0)!==60000)throw Error('invalid-independent-minute-axes');
   charts=[...aAxis,...bAxis];scope={kind:'independent-whole-chart-pair-domain',relationshipScope:c.scope,questions:c.questions,axesAreIndependent:true,selectedBirthSecondA:null,selectedBirthSecondB:null,completeCoverage:true,pairCount:domain.pairCount,candidateCountA:domain.candidateCountA,candidateCountB:domain.candidateCountB,individualSupportedCounts:cause.individualSupportedKeys.map(v=>v.length),commonIndividualCount:cause.commonIndividualKeys.length,jointSupportedCount:cause.jointSupportedKeys.length,cause:cause.cause,conditionedA:domain.conditionedA,conditionedB:domain.conditionedB};
   state=cause.state;
   records=c.rows.map(r=>{const key=pairKey(r.a,r.b),rects=domain.rectangles.filter(v=>pairKey(v.a.signature,v.b.signature)===key);if(!rects.length||rects.some(v=>v.state!==(r.joint?'supported':'excluded')))throw Error('inconsistent-pair-rectangle');const individual=r.individual.map((v,i)=>({index:i,state:v.count!=='0'?'supported':'excluded',matchedId:v.matchedId,compatibleOptima:v.count,witness:v.example}));return {kind:'whole-chart-pair-allocation',a:r.a,b:r.b,individual,state:r.joint?'supported':'excluded',optimalAllocationCount:r.optimalAllocationCount,compatibleJointOptima:r.jointCount,jointWitness:r.jointExample,competingSlots:cause.sharedCandidateWitnesses.find(v=>v.a===r.a&&v.b===r.b)?.competingSlots??[],rectangles:rects.map(v=>({a:interval(v.a.startUtc,v.a.endExclusiveUtc,v.a.elapsedMs,'birth-time'),b:interval(v.b.startUtc,v.b.endExclusiveUtc,v.b.elapsedMs,'birth-time')}))};});
  }else if(source==='timing-recorded'){
   charts=[{owner:'subject',signature:x.signature}];scope={kind:'recorded-birth-minute-slice',sliceId:x.sliceId,interval:interval(x.startUtc,x.endExclusiveUtc,x.elapsedMs,'birth-time'),daeun:x.daeun};records=x.parts.map(p=>physical(p,'subject'));state=x.state;
  }else if(source==='timing-unknown'){
   charts=[{owner:'subject',signature:x.signature}];scope={kind:'unknown-birth-clock-candidate',interval:null};records=x.parts.map(p=>physical(p,'subject'));state=x.state;
  }else if(source==='relationship'){
   charts=[{owner:'A',signature:x.a,intervals:intervals(x.intervalsA,'birth-time')},{owner:'B',signature:x.b,intervals:intervals(x.intervalsB,'birth-time')}];scope={kind:'independent-whole-chart-pair'};records=x.parts.map(p=>physical(p,p.recipient,p.owner));state=x.state;
  }else if(source==='naming'){
   charts=[{owner:'subject',signature:x.signature,intervals:intervals(x.intervals,'birth-time')}];scope={kind:'symbolic-name-hypotheses',allocation:x.sharedAllocation};records=symbolic(x);state=x.state;
  }else if(source==='booking-witness'){
   const w=x.witness;charts=[{owner:'subject',signature:w.signature}];scope={kind:'explicit-hypothetical-birth-offset',offsetMs:w.offsetMs,clockAlternative:x.alternative,elapsedMs:x.elapsedMs,individual:w.individual,joint:w.joint};
   records=w.slices.map(s=>({kind:'occupied-time-slice',interval:interval(s.startUtc,s.endExclusiveUtc,s.elapsedMs,'occupied-time'),state:s.jointState,daeunStatus:s.daeunStatus,parts:s.parts.map(p=>physical(p,'subject'))}));
   if(records.reduce((n,r)=>n+r.interval.elapsedMs,0)!==x.elapsedMs)throw Error('incomplete-occupied-witness');
  }else{
   charts=[{owner:'subject',signature:x.cohort.signature}];scope={kind:'same-birth-offset-cohort',startOffsetMs:x.cohort.startOffsetMs,endOffsetExclusiveMs:x.cohort.endOffsetExclusiveMs,individual:x.individual,joint:x.joint};records=[];state=x.cohort.state;
  }
  if(!charts.length||charts.some(c=>typeof c.signature!=='string')||state!==null&&!states.includes(state))return reject('canonical-reasoning-domain-required');
  // Keep raw evidence so a consumer never needs to reconstruct or exaggerate
  // a missing field from the normalized view. The canonical reader, not UI
  // strings or public result mutation, is the source for both views.
  return structuredClone({status:'checked-pattern-evidence-ir',...meta,source,profile:x.profile??null,charts,scope,state,records,canonicalEvidence:x});
 }catch{return reject('complete-canonical-reasoning-trace-required');}
}
