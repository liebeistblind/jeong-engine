// Stable, compact explanation for canonical cross-feature rule evidence.
// This is evidence of modeled condition satisfaction, not event accuracy,
// personal identification, a compatibility score, or learned prediction.
import {compareFourFeatureMinute} from './cross-feature-minute-reasoning.mjs';
const features=['timing','naming','booking','relationship'],states=['supported','excluded','unresolved'],schema='jeong-four-feature-explanation@1',meta={schema,actualEventEffect:'not-established',predictionAccuracy:'not-established',selectedBirthSecond:null,countsAreProbabilities:false,temperatureAltered:false,rankingAltered:false,ruleEvidenceOnly:true};
const fail=reason=>({status:'withheld',reason,...meta}),same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const and=xs=>xs.includes('excluded')?'excluded':xs.every(x=>x==='supported')?'supported':'unresolved';
function period(r){
 return {conditions:r.parts.map((p,i)=>({index:i,state:p.state,level:p.level,slot:p.slot,stem:p.incomingStem,pillar:p.incomingPillar,checkedCoverage:p.sourceCoverage,confirmed:p.confirmed,blocking:p.blocking,withheld:p.withheld}))};
}
function symbolic(r){
 return {allocation:{state:r.allocation.state,available:r.allocation.joint,possible:r.allocation.allocationCount},occurrences:r.occurrences.map(o=>({channel:o.channel,index:o.index,state:o.state,reasons:o.reasons,conditions:o.individual.map(q=>({index:q.index,state:q.state,supportingHypotheses:q.supportingHypotheses,unresolvedHypotheses:q.unresolvedHypotheses})),sharedSupportingHypotheses:o.sharedSupportingHypotheses,physicalStem:false})),reasons:r.reasons};
}
function booking(r){
 return {conditions:r.bookingStates.map(v=>({bookingIndex:v.bookingIndex,criterionIndex:v.criterionIndex,state:v.state})),confirmed:r.conditions.confirmed,blocking:r.conditions.blocking,withheld:r.conditions.withheld};
}
function relationship(r){
 return {quantifier:'all-counterpart-charts',reasons:r.reasons,counterpartCounts:r.counterpartCounts,counterpartCandidates:r.counterpartPairs.map(p=>({signature:p.signature,state:p.state,conditions:p.parts.map((x,i)=>({index:i,state:x.state,recipient:x.recipient,owner:x.owner,position:x.incoming.position,slot:x.incoming.slot,stem:x.incoming.stem,pillar:x.incoming.pillar,physicalWitness:x.incoming.physicalWitness,coverage:x.incoming.coverage,axes:x.direction.axes.map(a=>({axis:a.axis,state:a.state}))}))}))};
}
const detail={timing:period,naming:symbolic,booking,relationship};
export function explainFourFeatureMinute(queries){
 const result=compareFourFeatureMinute(queries);if(result.status!=='checked-four-feature-minute-comparison')return fail(result.reason);
 try{
  const segments=result.rows.map((r,i)=>{
   const records=features.map(feature=>({id:'segment-'+(i+1)+'/'+feature,feature,state:r[feature].state,detail:detail[feature](r[feature].record)}));
   if(records.some(x=>!states.includes(x.state))||and(records.map(v=>v.state))!==r.state)throw Error('invalid-compact-condition-conjunction');
   return {id:'segment-'+(i+1),signature:r.signature,interval:r.interval,state:r.state,confirmed:records.filter(x=>x.state==='supported').map(v=>v.feature),blocking:records.filter(x=>x.state==='excluded').map(v=>v.feature),withheld:records.filter(x=>x.state==='unresolved').map(v=>v.feature),records};
  });
  const total=segments.reduce((n,r)=>n+r.interval.elapsedMs,0);if(total!==60000)throw Error('invalid-compact-minute');
  const tally=fn=>Object.fromEntries(states.map(s=>[s,segments.filter(r=>fn(r)===s).reduce((n,r)=>n+r.interval.elapsedMs,0)])),joint=tally(r=>r.state),individual=Object.fromEntries(features.map(f=>[f,tally(r=>r.records.find(v=>v.feature===f).state)]));
  if(!same(joint,result.joint)||features.some(f=>!same(individual[f],result[f+'Coverage'])))throw Error('compact-coverage-mismatch');
  const groups={};
  for(const r of segments){const key=JSON.stringify([r.blocking,r.withheld]);const v=groups[key]??{blocking:r.blocking,withheld:r.withheld,segmentIds:[],elapsedMs:0,state:r.state};if(v.state!==r.state)throw Error('inconsistent-compact-conflict-group');v.elapsedMs+=r.interval.elapsedMs;v.segmentIds.push(r.id);groups[key]=v;}
  const explanationGroups=Object.values(groups);
  if(explanationGroups.reduce((n,v)=>n+v.elapsedMs,0)!==total)throw Error('incomplete-explanation-groups');
  const supportedSegments=segments.filter(r=>r.state==='supported').map(r=>r.id),unresolvedSegments=segments.filter(r=>r.state==='unresolved').map(r=>r.id);
  return structuredClone({status:'checked-four-feature-explanation',...meta,profile:result.profile,unit:'birth-millisecond',elapsedMs:total,completeCoverage:true,relationship:{owner:result.relationshipOwner,counterpart:result.counterpart,quantifier:result.relationshipQuantifier,counterpartUnit:result.counterpartUnit,counterpartElapsedMs:result.counterpartElapsedMs,counterpartCandidateCount:result.counterpartCandidateCount,independentAxes:true},state:result.state,cause:result.cause,joint,individual,explanationGroups,supportedSegments,unresolvedSegments,relationshipReasonCoverageOnThreeSupported:result.relationshipReasonCoverageOnThreeSupported,bookingScheduleChecks:result.bookingScheduleChecks,segments});
 }catch{return fail('complete-compact-four-feature-evidence-required');}
}
