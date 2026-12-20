import {hiddenStemsFor} from './index.mjs';
import {LIFE_QUESTIONS} from './timing-life-questions.mjs';
import {readingRoleRecurrence} from './reading-role-recurrence.mjs';
import {occupiedLifeQuestionEvidence} from './timing-question-occupied-evidence.mjs';

const positions=['year','month','day','hour'];
const levels=['seun','wolun','ilun'];
const patternKey=({grouping,tension})=>JSON.stringify([grouping.id,grouping.signs,tension.id,tension.signs]);
const traceKey=p=>JSON.stringify(p);

/** Reuse verified calendar paths, but assess roots separately for each entire
 * feasible chart. An empty match for a checked chart is never an unknown chart. */
export function conditionalRootPatterns(candidates,paths,id){
 if(!Object.hasOwn(LIFE_QUESTIONS,id)||!candidates?.length||candidates.length>32)return null;
 const seen=new Set(),caseTraces=[],defs=new Map();
 let frame=null;
 for(const candidate of candidates){
  const key=positions.map(pos=>candidate[pos]?.pillar);
  if(key.some(x=>!x)||seen.has(key.join('/')))return null;
  seen.add(key.join('/'));
  const path=paths.get(candidate.day?.stem);
  if(!path?.spans.length||path.spans.some(row=>levels.some(level=>{
   const roles=row.roles?.[level];
   return roles?.dayStem!==candidate.day.stem||!roles.visible||!roles.principal;
  })))return null;
  const elapsedMs=Date.parse(path.endUtc)-Date.parse(path.startUtc);
  if(!Number.isSafeInteger(elapsedMs)||elapsedMs<=0)return null;
  if(!frame)frame={startUtc:path.startUtc,endExclusiveUtc:path.endUtc,elapsedMs};
  if(frame.startUtc!==path.startUtc||frame.endExclusiveUtc!==path.endUtc)return null;
  const roster={positions:positions.map(position=>({
   position,branch:candidate[position].branch,stems:hiddenStemsFor(candidate[position].branch),
  }))};
  const report=occupiedLifeQuestionEvidence(path,id);
  const recurrence=readingRoleRecurrence(report.spans,LIFE_QUESTIONS[id],roster,path.spans);
  const thisCase=new Map();
  for(const {factor,lane,intervals} of recurrence.factors)
   for(const {startUtc,endExclusiveUtc,elapsedMs,shared} of intervals)
    for(const row of shared)for(const pair of row.rootGroups.pairings){
     const match=JSON.stringify([factor,lane,row.roleId,row.stem,patternKey(pair)]);
     defs.set(match,{factor,lane,roleId:row.roleId,stem:row.stem,grouping:pair.grouping,tension:pair.tension});
     const r=thisCase.get(match)??[];
     const before=r.at(-1);
     if(before?.endExclusiveUtc===startUtc&&traceKey(before.pair)===traceKey(pair)){
      before.endExclusiveUtc=endExclusiveUtc;before.elapsedMs+=elapsedMs;
     }else r.push({startUtc,endExclusiveUtc,elapsedMs,pair});
     thisCase.set(match,r);
    }
  caseTraces.push(thisCase);
 }
 const patterns=[...defs].map(([key,meta])=>{
  const groups=new Map();
  for(const one of caseTraces){
   const intervals=one.get(key)??[];
   const k=traceKey(intervals);
   const state=groups.get(k)??{cases:0,elapsedMs:intervals.reduce((n,r)=>n+r.elapsedMs,0),intervals};
   state.cases++;groups.set(k,state);
  }
  const cohorts=[...groups.values()].sort((a,b)=>b.elapsedMs-a.elapsedMs||b.cases-a.cases);
  return {...meta,cohorts,matchedCases:cohorts.filter(row=>row.elapsedMs).reduce((n,r)=>n+r.cases,0)};
 });
 return {status:'checked-cases',scope:'without-daeun',cases:caseTraces.length,...frame,patterns};
}
