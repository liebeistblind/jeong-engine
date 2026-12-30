import {readRecordedMinutePatternTimingSummary} from './pattern-recorded-minute-timing.mjs';
import {readUnknownClockPatternTimingSummary} from './pattern-unknown-clock-timing.mjs';
const states=['supported','excluded','unresolved'],meta={actualPattern:'not-established',actualUsefulGod:'not-established',actualEventEffect:'not-established',countsAreProbabilities:false,selectedBirthSecond:null,rank:null};
const fail=reason=>({status:'withheld',reason,...meta}),key=r=>r.sliceId??r.signature;
const all=xs=>xs.includes('excluded')?'excluded':xs.every(x=>x==='supported')?'supported':'unresolved';
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
/** Only an engine-produced query may establish a statement about actual
 * possible birth candidates. Its intersection is a model result, not a
 * probability of a life event. */
export function explainPatternTimingJointCause(source,result,request){
 const read=source==='recorded-minute'?readRecordedMinutePatternTimingSummary:source==='unknown-clock'?readUnknownClockPatternTimingSummary:null;
 if(!read)return fail('timing-domain-required');const x=read(result,request);if(x.status!=='checked-pattern-timing-query-summary')return fail(x.reason);
 try{
  const recorded=source==='recorded-minute',rows=x.rows,n=x.requirements.length;
  if(!rows.length||new Set(rows.map(key)).size!==rows.length||rows.some(r=>r.parts.length!==n||!states.includes(r.state)||r.parts.some(p=>!states.includes(p.state))||all(r.parts.map(p=>p.state))!==r.state))throw Error('incomplete-canonical-timing-domain');
  const measure=r=>recorded?r.elapsedMs:1,total=rows.reduce((v,r)=>v+measure(r),0);
  if(recorded){const ordered=[...rows].sort((a,b)=>Date.parse(a.startUtc)-Date.parse(b.startUtc));let end=Date.parse(ordered[0].startUtc);for(const r of ordered){const lo=Date.parse(r.startUtc),hi=Date.parse(r.endExclusiveUtc);if(lo!==end||!Number.isSafeInteger(hi)||hi<=lo||hi-lo!==r.elapsedMs)throw Error('noncanonical-minute-slice');end=hi;}if(total!==60000)throw Error('incomplete-minute');}
  const tally=fn=>Object.fromEntries(states.map(state=>[state,rows.filter(r=>fn(r)===state).reduce((v,r)=>v+measure(r),0)]));
  const joint=tally(r=>r.state),individual=x.requirements.map((_,i)=>tally(r=>r.parts[i].state));
  // Independent check against canonical published (private immutable) totals.
  const normalize=e=>recorded?Object.fromEntries(states.map(k=>[k,e[k].totalMs])):e;
  if(!same(joint,normalize(x.joint))||individual.some((v,i)=>!same(v,normalize(recorded?x.individual[i].coverage:x.individual[i].counts))))throw Error('canonical-tally-mismatch');
  const signatures=[...new Set(rows.map(r=>r.signature))],sharedSignatures=signatures.filter(sig=>individual.every((_,i)=>rows.some(r=>r.signature===sig&&r.parts[i].state==='supported'))),supportedRows=rows.filter(r=>r.state==='supported').map(key),unresolvedRows=rows.filter(r=>r.state==='unresolved').map(key);
  const cause=joint.supported>0?'shared-witness':joint.unresolved>0?'joint-unresolved':individual.some(v=>v.excluded===total)?'individual-condition-excluded':individual.some(v=>v.supported===0)?'individual-evidence-withheld':sharedSignatures.length?'same-chart-different-period-slices':'different-chart-candidates';
  return structuredClone({status:'checked-pattern-timing-joint-cause',...meta,source,unit:recorded?'birth-millisecond':'whole-chart-candidate',elapsedMs:recorded?total:null,candidateCount:signatures.length,completeJointDomain:true,profile:x.profile,observationUtc:x.observationUtc,requirements:x.requirements,joint,individual,cause,state:joint.supported>0?'supported':joint.unresolved>0?'unresolved':'excluded',sharedIndividualSignatures:sharedSignatures,supportedRows,unresolvedRows,rows:rows.map(r=>({key:key(r),signature:r.signature,interval:recorded?{kind:'birth-time',startUtc:r.startUtc,endExclusiveUtc:r.endExclusiveUtc,elapsedMs:r.elapsedMs}:null,state:r.state,conditions:r.parts.map((p,i)=>({index:i,state:p.state,level:p.incoming.level,slot:p.incoming.slot,stem:p.incoming.stem,pillar:p.incoming.pillar,sourceCoverage:p.incoming.coverage,observedRelation:p.incoming.observedRelation,requiredRelation:p.incoming.requiredRelation,patternState:p.pattern.state,reserveState:p.reserve.state,incomingState:p.incoming.state,directionState:p.direction.state}))}))});
 }catch{return fail('complete-exact-timing-joint-evidence-required');}
}
