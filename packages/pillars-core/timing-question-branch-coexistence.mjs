import {natalInteractionRulesFor} from './natal-interactions.mjs';
import {LIFE_QUESTIONS} from './timing-life-questions.mjs';
const horizons=['daeun','seun','wolun','ilun'];
const scopes=new Map([['all-periods',horizons],['year-month-day',horizons.slice(1)],
 ['decade-year-month',horizons.slice(0,3)],['year-month',horizons.slice(1,3)]]);
const states=['same-horizon','both-horizons','other-horizon','factor-only','branch-only','neither','unresolved'];
const branchOf=(span,level)=>{
 const value=level==='daeun'?span.daeun?.pillar:span[level]??span.pillars?.[level];
 return typeof value==='string'?value.split(' ')[1]??null:null;
};
const key=(level,observed,id)=>[level,observed,id].join(':');

/** One question selects a natal position, not an assumed or substitute birth sign. */
export function occupiedQuestionBranchEvidence(path,position,known){
 if(!path?.spans.length)return null;
 const anchor=known.find(row=>row.position===position);
 if(!anchor)return {status:'anchor-unconfirmed',position,spans:[],choices:[]};
 const choices=new Map();
 const spans=path.spans.map(span=>{
  const levels=Object.fromEntries(horizons.map(level=>{
   const branch=branchOf(span,level);
   const rules=branch?natalInteractionRulesFor('branch',anchor.sign,branch)
    .filter(x=>x.category==='structural-relation'&&x.id!=='hidden-combination')
    .map(({id,label})=>({id,label,key:key(level,branch,id)})):[];
   for(const rule of rules)if(!choices.has(rule.key))choices.set(rule.key,{...rule,level,observed:branch});
   return [level,{branch,rules}];
  }));
  return {startUtc:span.startUtc,endExclusiveUtc:span.endExclusiveUtc,elapsedMs:span.elapsedMs,levels};
 });
 return {status:'checked',position,natal:anchor.sign,spans,choices:[...choices.values()]};
}

export function questionBranchFactorChoices(questionId){
 if(!Object.hasOwn(LIFE_QUESTIONS,questionId))return [];
 const {leads,checks}=LIFE_QUESTIONS[questionId];
 return [...new Set([...Object.values(leads),...Object.values(checks)])];
}

// A branch relation can remain exactly the same while the role in one
// slot changes. Identify the two retained roles using the scoped evidence,
// not only the precomputed unscoped handoff or the broad factor name.
function branchRoleHandoffs(spans,handoffs,relation,included,factorId){
 const identity=(item,role)=>item.role?.id===role.id&&item.role.stem===role.stem&&item.role.dayStem===role.dayStem;
 const has=(item,origin)=>item?.origins.some(o=>o.level===origin.level&&o.slot===origin.slot);
 const results=[];
 for(let i=1;i<spans.length;i++){
  const a=spans[i-1],b=spans[i];
  if(a.endExclusiveUtc!==b.startUtc||a.overlapState!=='observed'||b.overlapState!=='observed'||
     a.observed!==relation.observed||b.observed!==relation.observed)continue;
  for(const change of handoffs??[]){
   const {utc,level,slot,before,after,lane}=change;
   if(utc!==b.startUtc||change.factorId!==factorId||!included.includes(level)||
     level===relation.level||before.dayStem!==after.dayStem||before.id===after.id)continue;
   const locate=(span,role)=>span.evidence.find(x=>x.lane===lane&&identity(x,role));
   const first=locate(a,before),second=locate(b,after);
   if(!has(first,{level,slot})||!has(second,{level,slot}))continue;
   const retained=(start,end)=>start.origins.filter(o=>o.level!==level&&has(end,o));
   const outgoing=retained(first,locate(b,before)),incoming=retained(second,locate(a,after));
   if(!outgoing.length||!incoming.length||![...outgoing,...incoming].some(o=>o.level===relation.level))continue;
   results.push({utc,level,slot,before,after,outgoing,incoming});
  }
 }
 return results;
}

/** Overlap is elapsed time on one verified chart, not evidence that one rule causes the other. */
export function coexistingQuestionBranchRule(report,factorId,branchKey,scope='all-periods'){
 const included=scopes.get(scope);
 const b=report?.branchEvidence;
 const relation=b?.choices.find(x=>x.key===branchKey);
 if(!included||!relation||!included.includes(relation.level)||!questionBranchFactorChoices(report.id).includes(factorId)||!report.spans.length||report.spans.length!==b.spans.length)return null;
 const totals=Object.fromEntries(states.map(id=>[id,0]));
 const overlapCoverage={observedMs:0,ruledOutMs:0,unresolvedMs:0};
 let elapsedMs=0,originUnresolvedMs=0;
 const spans=[];
 for(const [i,row] of report.spans.entries()){
  const branch=b.spans[i];
  if(row.startUtc!==branch.startUtc||row.endExclusiveUtc!==branch.endExclusiveUtc||row.elapsedMs!==branch.elapsedMs)return null;
  const observed=branch.levels[relation.level];
  const evidence=row.evidence.filter(x=>x.id===factorId).flatMap(x=>{
   const origins=x.origins.filter(o=>included.includes(o.level));
   return origins.length?[{...x,origins}]:[];
  });
  const relationState=!observed.branch?'unresolved':observed.rules.some(x=>x.key===branchKey)?'observed':'not-observed';
  const factorState=evidence.length?'observed':row.unknown.some(o=>included.includes(o.level))?'unresolved':'not-observed';
  const same=evidence.some(x=>x.origins.some(o=>o.level===relation.level));
  const other=evidence.some(x=>x.origins.some(o=>o.level!==relation.level));
  // In a mixed interval, retain both verified origins without counting elapsed time twice.
  const status=relationState==='unresolved'||factorState==='unresolved'?'unresolved':
   relationState==='observed'?(factorState==='observed'?(same?(other?'both-horizons':'same-horizon'):'other-horizon'):'branch-only'):
   factorState==='observed'?'factor-only':'neither';
  // Verified coexistence does not necessarily settle where all of its
  // sources are. A withheld Daeun slot cannot erase an observed Ilun source,
  // but we cannot say Ilun was the only period contributing it either.
  const unresolvedOrigins=status==='same-horizon'&&row.unknown.some(o=>included.includes(o.level)&&o.level!==relation.level)?'other':
   status==='other-horizon'&&row.unknown.some(o=>included.includes(o.level)&&o.level===relation.level)?'same':null;
  // A missing input can obscure only a conjunction that has not already
  // failed on a confirmed input. Keep individual coverage separate.
  const overlapState=relationState==='not-observed'||factorState==='not-observed'?'ruled-out':
   relationState==='observed'&&factorState==='observed'?'observed':'unresolved';
  overlapCoverage[overlapState==='ruled-out'?'ruledOutMs':overlapState+'Ms']+=row.elapsedMs;
  totals[status]+=row.elapsedMs;
  if(unresolvedOrigins)originUnresolvedMs+=row.elapsedMs;
  elapsedMs+=row.elapsedMs;
  spans.push({startUtc:row.startUtc,endExclusiveUtc:row.endExclusiveUtc,elapsedMs:row.elapsedMs,
   status,relationState,factorState,overlapState,evidence,observed:observed.branch,otherRules:observed.rules.filter(x=>x.key!==branchKey),
   ...(unresolvedOrigins?{unresolvedOrigins}:{})});
 }
 const retainedRoleHandoffs=branchRoleHandoffs(spans,report.roleHandoffs,relation,included,factorId);
 return {position:b.position,natal:b.natal,factorId,relation,scope,levels:[...included],totals,overlapCoverage,elapsedMs,spans,
  ...(originUnresolvedMs?{originUnresolvedMs}:{}),...(retainedRoleHandoffs.length?{retainedRoleHandoffs}:{})};
}
