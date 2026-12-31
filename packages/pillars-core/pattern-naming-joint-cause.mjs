import {readPatternNamingDirectionSummary} from './pattern-naming-direction.mjs';
const states=['supported','excluded','unresolved'],meta={actualNameEffect:'not-established',actualPattern:'not-established',actualUsefulGod:'not-established',countsAreProbabilities:false,namePhasesArePhysicalStems:false,polaritySelected:false,selectedBirthSecond:null,rankingAltered:false};
const fail=reason=>({status:'withheld',reason,...meta}),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const and=xs=>xs.includes('excluded')?'excluded':xs.every(x=>x==='supported')?'supported':'unresolved';
const across=xs=>xs.length&&xs.every(x=>x==='supported')?'supported':xs.length&&xs.every(x=>x==='excluded')?'excluded':'unresolved';
// Reasons are per exact chart/occurrence, not guessed from aggregate time.
function inspectOccurrence(o,basis){
 const indices=o.conditions;
 if(!indices.length||o.individual.length!==indices.length||o.options.some(a=>a.conditions.length!==indices.length||a.conditions.some((c,i)=>c.index!==indices[i]||!states.includes(c.state))||and(a.conditions.map(c=>c.state))!==a.state))throw Error('invalid-symbolic-condition-vector');
 const individual=indices.map(i=>{
  const original=o.individual.find(v=>v.index===i);
  const state=o.options.length?across(o.options.map(a=>a.conditions.find(c=>c.index===i).state)):and([basis[i].basis,basis[i].capacity,o.sourceStatus==='neutral'?'excluded':'unresolved']);
  if(!original||state!==original.state)throw Error('invalid-individual-symbolic-state');
  return {index:i,state,supportingHypotheses:o.options.filter(a=>a.conditions.find(c=>c.index===i).state==='supported').map(a=>a.hypotheticalStem),unresolvedHypotheses:o.options.filter(a=>a.conditions.find(c=>c.index===i).state==='unresolved').map(a=>a.hypotheticalStem)};
 });
 const state=o.options.length?across(o.options.map(a=>a.state)):and(individual.map(i=>i.state));
 if(state!==o.state||new Set(o.options.map(a=>a.hypotheticalStem)).size!==o.options.length)throw Error('symbolic-aggregate-disagrees');
 const reasons=[];
 if(!o.options.length)reasons.push(o.sourceStatus==='neutral'?'neutral-no-onset':'no-symbolic-hypothesis');
 if(individual.some(i=>basis[i.index].basis==='excluded'))reasons.push('natal-pattern-absent');
 if(individual.some(i=>basis[i.index].capacity==='excluded'))reasons.push('individual-allocation-excluded');
 if(o.options.length&&state==='excluded'&&indices.length>1&&individual.every(i=>i.supportingHypotheses.length)&&o.options.every(a=>a.state==='excluded'))reasons.push('different-symbolic-hypotheses');
 if(state==='unresolved'){
  if(o.options.some(a=>a.state==='supported')&&o.options.some(a=>a.state!=='supported'))reasons.push('symbolic-alternatives-disagree');
  const unresolved=o.options.flatMap(a=>a.conditions.filter(c=>c.state==='unresolved').flatMap(c=>c.axes));
  if(unresolved.some(d=>d.state==='not-directional'))reasons.push('evaluated-middle-band');
  if(unresolved.some(d=>d.state==='withheld'))reasons.push('direction-evidence-withheld');
 }
 if(state==='excluded'&&!reasons.length)reasons.push('checked-symbolic-condition-excluded');
 if(state==='supported')reasons.push('all-symbolic-hypotheses-supported');
 return {...o,individual,reasons,sharedSupportingHypotheses:o.options.filter(a=>a.state==='supported').map(a=>a.hypotheticalStem)};
}
export function explainPatternNamingJointCause(result,request){
 const x=readPatternNamingDirectionSummary(result,request);if(x.status!=='checked-pattern-naming-direction-summary')return fail(x.reason);
 try{
  const recorded=x.basis==='recorded-minute',rows=x.rows;
  if(!rows.length||new Set(rows.map(r=>r.signature)).size!==rows.length)throw Error('incomplete-naming-candidates');
  const measure=r=>recorded?r.intervals.reduce((s,t)=>s+t.elapsedMs,0):1,total=rows.reduce((s,r)=>s+measure(r),0);
  if(recorded){const spans=rows.flatMap(r=>r.intervals).sort((a,b)=>Date.parse(a.startUtc)-Date.parse(b.startUtc));let end=Date.parse(spans[0].startUtc);for(const t of spans){const lo=Date.parse(t.startUtc),hi=Date.parse(t.endExclusiveUtc);if(lo!==end||hi-lo!==t.elapsedMs||!Number.isSafeInteger(hi)||hi<=lo)throw Error('invalid-birth-minute-cover');end=hi;}if(total!==60000)throw Error('incomplete-birth-minute');}
  const detail=rows.map(r=>{
   const indices=r.occurrences.flatMap(o=>o.conditions).sort((a,b)=>a-b);
   if(!same(indices,x.requirements.map((_,i)=>i))||r.profile!==x.profile||r.basis.length!==x.requirements.length)throw Error('incomplete-occurrence-coverage');
   const occurrences=r.occurrences.map(o=>inspectOccurrence(o,r.basis)),individual=x.requirements.map((_,i)=>occurrences.find(o=>o.conditions.includes(i)).individual.find(v=>v.index===i));
   if(and([r.sharedAllocation.state,...occurrences.map(o=>o.state)])!==r.state)throw Error('joint-state-disagrees');
   const reasons=[...new Set(occurrences.flatMap(o=>o.reasons))];
   if(r.sharedAllocation.state==='excluded'&&r.basis.every((b,i)=>x.requirements[i].requireReserve==='ignore'||b.basis==='supported'&&b.capacity==='supported'))reasons.push('no-shared-physical-allocation');
   return {...r,occurrences,individual,reasons};
  });
  const tally=(fn,by=measure)=>Object.fromEntries(states.map(s=>[s,detail.filter(r=>fn(r)===s).reduce((n,r)=>n+by(r),0)]));
  const joint=tally(r=>r.state),individual=x.requirements.map((_,i)=>tally(r=>r.individual[i].state));
  if(!same(joint,recorded?x.joint.elapsedMs:x.joint.counts)||!same(tally(r=>r.state,()=>1),x.joint.counts)||individual.some((v,i)=>!same(v,recorded?x.individual[i].elapsedMs:x.individual[i].counts)||!same(tally(r=>r.individual[i].state,()=>1),x.individual[i].counts)))throw Error('canonical-naming-tallies-disagree');
  const reasons=[...new Set(detail.flatMap(r=>r.reasons))];
  const reasonCoverage=Object.fromEntries(reasons.map(s=>[s,detail.filter(r=>r.reasons.includes(s)).reduce((a,r)=>a+measure(r),0)]));
  const common=detail.filter(r=>r.individual.every(i=>i.state==='supported')).map(r=>r.signature);
  // Mixed intervals keep their separate rows/reasons; no single causal
  // label is inferred from a duration alone.
  const state=joint.supported?'supported':joint.unresolved?'unresolved':'excluded';
  const cause=joint.supported?'shared-symbolic-witness':joint.unresolved?'joint-unresolved':common.length?'same-chart-no-shared-allocation':individual.every(v=>v.supported>0)?'different-chart-candidates':'no-joint-symbolic-witness';
  return structuredClone({status:'checked-pattern-naming-joint-cause',...meta,profile:x.profile,requirements:x.requirements,unit:recorded?'birth-millisecond':'whole-chart-candidate',elapsedMs:recorded?total:null,candidateCount:detail.length,completeCoverage:true,joint,individual,state,cause,reasonCoverage,reasonCoverageMayOverlap:true,sharedIndividualSignatures:common,rows:detail});
 }catch{return fail('complete-canonical-naming-joint-evidence-required');}
}
