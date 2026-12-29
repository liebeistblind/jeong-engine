// Private versioned interchange format for canonical rule evidence. It is
// deliberately not a language-model prompt, score, or inference of an event.
import {readRecordedMinutePatternTimingCell} from './pattern-recorded-minute-timing.mjs';
import {readUnknownClockPatternTimingCell} from './pattern-unknown-clock-timing.mjs';
import {readPatternRelationshipDirectionCell} from './pattern-relationship-direction.mjs';
import {readPatternNamingDirectionCell} from './pattern-naming-direction.mjs';
import {readCanonicalPatternBookingWitness,readCanonicalPatternBookingCohort} from './pattern-booking-canonical.mjs';
const readers={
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
  if(source==='timing-recorded'){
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
  return structuredClone({status:'checked-pattern-evidence-ir',...meta,source,profile:x.profile,charts,scope,state,records,canonicalEvidence:x});
 }catch{return reject('complete-canonical-reasoning-trace-required');}
}
