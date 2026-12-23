import {tenGodFor} from './index.mjs';
import {LIFE_QUESTIONS} from './timing-life-questions.mjs';

export const OCCUPIED_LIFE_QUESTION_PROFILE='jeong-occupied-question-roles@1';
const horizons=['daeun','seun','wolun','ilun'];
const slots=['visible','principal'];

// A same-slot handoff requires positive evidence on both sides and the
// same natal Day Stem. Missing time or a different chart cannot bridge it.
function questionRoleHandoffs(spans){
 const index=span=>new Map(span.evidence.flatMap(item=>item.origins.map(
  origin=>[[origin.level,origin.slot].join(':'),{...origin,item}])));
 const changes=[];
 for(let i=1;i<spans.length;i++){
  const before=spans[i-1],after=spans[i];
  if(before.endExclusiveUtc!==after.startUtc)continue;
  const next=index(after),previousByRole=new Map(before.evidence.map(item=>[occupiedRoleIdentity(item),item]));
  const nextByRole=new Map(after.evidence.map(item=>[occupiedRoleIdentity(item),item]));
  for(const [position,{level,slot,item:left}] of index(before)){
   const right=next.get(position)?.item;
   if(!right||left.lane!==right.lane||left.id!==right.id||
    left.role.dayStem!==right.role.dayStem||left.role.id===right.role.id)continue;
   // The receiving slot changes; the incoming stem and role may still
   // have been carried by the same checked slot at a different level.
   const incoming=occupiedRoleIdentity(right);
   const prior=new Set((previousByRole.get(incoming)?.origins??[]).map(occupiedOriginKey));
   const retainedOtherLevels=right.origins.filter(origin=>origin.level!==level&&prior.has(occupiedOriginKey(origin)));
   // Losing a position does not erase the outgoing role if the same
   // exact stem and role still occupy a checked position in another level.
   const later=new Set((nextByRole.get(occupiedRoleIdentity(left))?.origins??[]).map(occupiedOriginKey));
   const outgoingRetainedOtherLevels=left.origins.filter(origin=>origin.level!==level&&later.has(occupiedOriginKey(origin)));
   changes.push({utc:after.startUtc,level,slot,factorId:left.id,lane:left.lane,before:left.role,after:right.role,
    ...(retainedOtherLevels.length?{retainedOtherLevels}:{}),
    ...(outgoingRetainedOtherLevels.length?{outgoingRetainedOtherLevels}:{})});
  }
 }
 return changes;
}

const occupiedRoleIdentity=e=>JSON.stringify([e.lane,e.id,e.role.id,e.role.dayStem,e.role.stem]);
const occupiedOriginKey=o=>o.level+':'+o.slot;

// A retained position proves continuity; extra support can still change.
// Call an added or lost position checked only if the other side was known.
function questionRetainedSourceChanges(spans){
 const rows=[];
 for(let i=1;i<spans.length;i++){
  const left=spans[i-1],right=spans[i];
  if(left.endExclusiveUtc!==right.startUtc)continue;
  const later=new Map(right.evidence.map(e=>[occupiedRoleIdentity(e),e]));
  const unknownBefore=new Set(left.unknown.map(occupiedOriginKey)),unknownAfter=new Set(right.unknown.map(occupiedOriginKey));
  for(const before of left.evidence){
   const after=later.get(occupiedRoleIdentity(before));
   if(!after)continue;
   const earlier=new Set(before.origins.map(occupiedOriginKey)),next=new Set(after.origins.map(occupiedOriginKey));
   const retained=before.origins.filter(o=>next.has(occupiedOriginKey(o)));
   if(!retained.length)continue;
   const gains=after.origins.filter(o=>!earlier.has(occupiedOriginKey(o)));
   const losses=before.origins.filter(o=>!next.has(occupiedOriginKey(o)));
   if(!gains.length&&!losses.length)continue;
   const gained=gains.filter(o=>!unknownBefore.has(occupiedOriginKey(o)));
   const lost=losses.filter(o=>!unknownAfter.has(occupiedOriginKey(o)));
   const unresolvedBefore=gains.filter(o=>unknownBefore.has(occupiedOriginKey(o)));
   const unresolvedAfter=losses.filter(o=>unknownAfter.has(occupiedOriginKey(o)));
   rows.push({utc:right.startUtc,factorId:before.id,lane:before.lane,role:before.role,
    retained,gained,lost,unresolvedBefore,unresolvedAfter});
  }
 }
 return rows;
}

// A role continues only when the same natal stem and the same supplying
// stem were verified on both sides. An overlapping slot is not a handoff.
function questionSourceHandoffs(spans){
 const identity=occupiedRoleIdentity,position=occupiedOriginKey;
 const changes=[];
 for(let i=1;i<spans.length;i++){
  const left=spans[i-1],right=spans[i];
  if(left.endExclusiveUtc!==right.startUtc)continue;
  const later=new Map(right.evidence.map(e=>[identity(e),e]));
  for(const evidence of left.evidence){
   const after=later.get(identity(evidence));
   if(!after?.origins.length||!evidence.origins.length)continue;
   const retained=new Set(after.origins.map(position));
   if(evidence.origins.some(o=>retained.has(position(o))))continue;
   changes.push({utc:right.startUtc,factorId:evidence.id,lane:evidence.lane,role:evidence.role,
    before:evidence.origins,after:after.origins,partial:Boolean(left.unknown.length||right.unknown.length)});
  }
 }
 return changes;
}

// A role that looks new in one slot can already exist in the other
// slot at the same timing level. Join the two traces at the same instant,
// with the same chart anchor, same factor and exact incoming stem/role.
function questionRoleRelocations(handoffs,sources){
 const byIncoming=new Map(sources.filter(x=>x.before.length===1&&x.after.length===1&&
  x.before[0].level===x.after[0].level&&x.before[0].slot!==x.after[0].slot
 ).map(row=>{
  const [to]=row.after,{utc,factorId,lane,role}=row;
  return [JSON.stringify([utc,factorId,lane,to.level,to.slot,role.dayStem,role.id,role.stem]),row];
 }));
 return handoffs.flatMap(({utc,level,slot,factorId,lane,after})=>{
  const source=byIncoming.get(JSON.stringify([utc,factorId,lane,level,slot,after.dayStem,after.id,after.stem]));
  return source?[{utc,level,slot,factorId,lane,fromSlot:source.before[0].slot,role:after,partial:source.partial}]:[];
 });
}

// A break (including either edge of the entered range) is not proof of
// absence when any role slot was unchecked. Never extend it beyond that range.
function occupiedRoleAbsence(startUtc,endExclusiveUtc,spans){
 const elapsedMs=Date.parse(endExclusiveUtc)-Date.parse(startUtc);
 if(elapsedMs<=0)return null;
 let checkedWithoutRoleMs=0,unresolvedMs=0;
 const uncheckedLevels=new Set();
 for(const span of spans){
  if(span.startUtc<startUtc||span.endExclusiveUtc>endExclusiveUtc)continue;
  if(span.unknown.length){
   unresolvedMs+=span.elapsedMs;
   for(const {level} of span.unknown)uncheckedLevels.add(level);
  }else checkedWithoutRoleMs+=span.elapsedMs;
 }
 // Name the period only if all unchecked slots on the unresolved part
 // belong to one level. Sharing the label never establishes a match.
 const soleLevel=uncheckedLevels.size===1?[...uncheckedLevels][0]:null;
 return checkedWithoutRoleMs+unresolvedMs===elapsedMs?{startUtc,endExclusiveUtc,elapsedMs,checkedWithoutRoleMs,unresolvedMs,
  ...(soleLevel?{unresolvedLevel:soleLevel}:{})}:null;
}
function occupiedRoleGaps(runs,spans){
 return runs.slice(1).flatMap((run,i)=>{
  const gap=occupiedRoleAbsence(runs[i].endExclusiveUtc,run.startUtc,spans);
  return gap?[gap]:[];
 });
}
function occupiedRoleEdges(runs,spans){
 const before=occupiedRoleAbsence(spans[0].startUtc,runs[0].startUtc,spans);
 const after=occupiedRoleAbsence(runs.at(-1).endExclusiveUtc,spans.at(-1).endExclusiveUtc,spans);
 return before||after?{...(before?{before}:{}),...(after?{after}:{})}:null;
}

/** Only inspect already verified, elapsed segments. Evidence has a union
 * of elapsed milliseconds, not one duration for every matching horizon. */
export function occupiedLifeQuestionEvidence(path,id){
 if(!Object.hasOwn(LIFE_QUESTIONS,id))throw RangeError('Choose a supported life question.');
 if(!path?.spans.length)return {profile:OCCUPIED_LIFE_QUESTION_PROFILE,id,status:'path-unavailable',spans:[],factors:[]};
 const lens=LIFE_QUESTIONS[id],factors=new Map();
 let previous=path.startUtc;
 const spans=path.spans.map(row=>{
  if(row.startUtc!==previous||row.elapsedMs<=0||Date.parse(row.endExclusiveUtc)-Date.parse(row.startUtc)!==row.elapsedMs)
   throw RangeError('Verified elapsed timing spans must be consecutive.');
  previous=row.endExclusiveUtc;
  const evidence=new Map(),unknown=[];
  for(const level of horizons){
   const bases=row.roles[level];
   for(const slot of slots){
    const role=bases?.[slot];
    if(!bases?.dayStem||!role?.stem){unknown.push({level,slot});continue;}
    const calculated=tenGodFor(bases.dayStem,role.stem);
    if(calculated.id!==role.id)throw RangeError('Checked role does not agree with its stems.');
    const relation=calculated.relation;
    const lead=lens.leads[relation],check=lens.checks[relation];
    if(!lead&&!check)continue;
    const id=lead??check,lane=lead?'relevant':'check';
    const key=JSON.stringify([lane,id,role.id,bases.dayStem,role.stem]);
    const entry=evidence.get(key)??{id,lane,role:{id:role.id,label:role.label,dayStem:bases.dayStem,stem:role.stem},origins:[]};
    entry.origins.push({level,slot});evidence.set(key,entry);
   }
  }
  for(const [key,item] of evidence){
   const data=factors.get(key)??{id:item.id,lane:item.lane,role:item.role,elapsedMs:0,origins:new Set(),runs:[],originIntervals:[]};
   data.elapsedMs+=row.elapsedMs;
   const last=data.runs.at(-1);
   if(last?.endExclusiveUtc===row.startUtc){
    last.endExclusiveUtc=row.endExclusiveUtc;
    last.elapsedMs+=row.elapsedMs;
   }else data.runs.push({startUtc:row.startUtc,endExclusiveUtc:row.endExclusiveUtc,elapsedMs:row.elapsedMs});
   const prior=data.originIntervals.at(-1);
   const sameOrigins=prior?.origins.length===item.origins.length&&
    prior.origins.every((origin,i)=>origin.level===item.origins[i].level&&origin.slot===item.origins[i].slot);
   if(prior?.endExclusiveUtc===row.startUtc&&sameOrigins){
    prior.endExclusiveUtc=row.endExclusiveUtc;
    prior.elapsedMs+=row.elapsedMs;
   }else data.originIntervals.push({startUtc:row.startUtc,endExclusiveUtc:row.endExclusiveUtc,elapsedMs:row.elapsedMs,origins:item.origins});
   for(const {level} of item.origins)data.origins.add(level);
   factors.set(key,data);
  }
  return {startUtc:row.startUtc,endExclusiveUtc:row.endExclusiveUtc,elapsedMs:row.elapsedMs,
   status:unknown.length?'partial':evidence.size?'evidence':'no-focused-role',evidence:[...evidence.values()],unknown};
 });
 if(previous!==path.endUtc)throw RangeError('Verified elapsed timing spans must end at the observation.');
 const status=spans.some(row=>row.unknown.length)?'partial':'checked';
 const roleHandoffs=questionRoleHandoffs(spans),sourceHandoffs=questionSourceHandoffs(spans);
 const roleRelocations=questionRoleRelocations(roleHandoffs,sourceHandoffs);
 return {profile:OCCUPIED_LIFE_QUESTION_PROFILE,id,status,spans,roleHandoffs,sourceHandoffs,
  ...(roleRelocations.length?{roleRelocations}:{}),
  retainedSourceChanges:questionRetainedSourceChanges(spans),
  factors:[...factors.values()].map(row=>{
   const gaps=occupiedRoleGaps(row.runs,spans),edges=occupiedRoleEdges(row.runs,spans);
   return {...row,origins:[...row.origins],...(gaps.length?{gaps}:{}),...(edges?{edges}:{})};
  })};
}

// Same-period support can come from a visible stem and a hidden stem.
// An unverified slot cannot stand in for both disjoint factors.
function coexistingPeriodSources(focus,check,unknown){
 const levels=items=>new Set(items.flatMap(item=>(item.origins??[]).map(origin=>origin.level)));
 const a=levels(focus),b=levels(check);
 const commonPeriods=horizons.filter(level=>a.has(level)&&b.has(level));
 const missing=new Map(horizons.map(level=>[level,new Set()]));
 for(const {level,slot} of unknown)if(slots.includes(slot))missing.get(level)?.add(slot);
 // Each missing slot can support at most one of the two disjoint factors.
 const possiblePeriods=horizons.filter(level=>missing.get(level).size>=Number(!a.has(level))+Number(!b.has(level)));
 return {status:commonPeriods.length?'same-period':possiblePeriods.length?'period-unresolved':'different-periods-only',
  commonPeriods,possiblePeriods};
}

// A broad coexistence interval may hide a change in how the same two
// exact roles are supplied. The retained pair itself must witness the new
// common period, rather than borrowing a common period from another role.
function retainedCoexistenceSources(spans,checkedSpans){
 const result=[];
 function retained(before,after){
  const next=new Map(after.evidence.filter(e=>e.role?.dayStem&&e.role.stem&&e.role.id)
   .map(e=>[occupiedRoleIdentity(e),e]));
  return before.evidence.filter(e=>e.role?.dayStem&&e.role.stem&&e.role.id).flatMap(e=>{
   const match=next.get(occupiedRoleIdentity(e));
   return match?.origins?.length&&e.origins?.length?[[e,match]]:[];
  });
 }
 for(let i=1;i<spans.length;i++){
  const earlier=spans[i-1],later=spans[i];
  if(earlier.endExclusiveUtc!==later.startUtc)continue;
  const from=earlier.origins?.status,to=later.origins?.status;
  const becameShared=from==='different-periods-only'&&to==='same-period';
  const leftShared=earlier.origins?.commonPeriods??[],rightShared=later.origins?.commonPeriods??[];
  const changingDaily=from==='same-period'&&to==='same-period'&&leftShared.includes('ilun')!==rightShared.includes('ilun');
  const [beforeLevel]=leftShared,[afterLevel]=rightShared;
  const solarSwap=leftShared.length===1&&rightShared.length===1&&beforeLevel!==afterLevel&&
   [beforeLevel,afterLevel].every(level=>level==='seun'||level==='wolun');
  if(solarSwap){
   // Evidence for the pair must actually move between these two checked
   // horizons. A different role that shares one of them cannot stand in.
   const watched=[beforeLevel,afterLevel];
   if([checkedSpans[i-1],checkedSpans[i]].some(span=>
    !span||span.unknown.some(({level})=>watched.includes(level))))continue;
   const crossing=lane=>retained(earlier[lane],later[lane]).filter(([before,after])=>
    before.origins.some(o=>o.level===beforeLevel)&&after.origins.some(o=>o.level===afterLevel));
   const a=crossing('focus'),b=crossing('check');
   if(a.length!==1||b.length!==1||a[0][0].role.dayStem!==b[0][0].role.dayStem)continue;
   const describe=([[first,last]])=>({role:first.role,before:first.origins,after:last.origins});
   result.push({utc:later.startUtc,level:afterLevel,priorLevel:beforeLevel,direction:'shared-period-handoff',
    focus:describe(a),check:describe(b)});
   continue;
  }
  const annualOnly=levels=>levels.length===1&&levels[0]==='seun';
  const annualAndMonthly=levels=>levels.length===2&&levels.includes('seun')&&levels.includes('wolun');
  const changingMonthly=from==='same-period'&&to==='same-period'&&
   (annualOnly(leftShared)&&annualAndMonthly(rightShared)||annualAndMonthly(leftShared)&&annualOnly(rightShared));
  if(!becameShared&&!changingDaily&&!changingMonthly&&!(from==='same-period'&&to==='different-periods-only'))continue;
  const work=retained(earlier.focus,later.focus),check=retained(earlier.check,later.check);
  if(work.length!==1||check.length!==1||work[0][0].role.dayStem!==check[0][0].role.dayStem)continue;
  const describe=([[a,b]])=>({role:a.role,before:a.origins,after:b.origins});
  if(changingDaily||changingMonthly){
   const extraLevel=changingDaily?'ilun':'wolun';
   const added=rightShared.includes(extraLevel);
   const narrow=added?leftShared:rightShared,broad=added?rightShared:leftShared;
   // Each retained period must independently supply this same exact pair,
   // in the same slots. A broader interval can have more than one such period.
   if(!narrow.length||broad.length!==narrow.length+1||!narrow.every(level=>broad.includes(level)))continue;
   if([checkedSpans[i-1],checkedSpans[i]].some(span=>
    !span||span.unknown.some(({level})=>level===extraLevel||narrow.includes(level))))continue;
   const [focusRecord,checkRecord]=[work,check].map(describe);
   if([focusRecord,checkRecord].some(({before,after})=>{
    if(!(added?after:before).some(o=>o.level===extraLevel))return true;
    return narrow.some(level=>{
     const first=before.filter(o=>o.level===level).map(o=>o.slot);
     const second=after.filter(o=>o.level===level).map(o=>o.slot);
     return !first.length||JSON.stringify(first)!==JSON.stringify(second);
    });
   }))continue;
   const direction=changingDaily?(added?'daily-added':'daily-ended'):(added?'monthly-added':'monthly-ended');
   const retention=narrow.length===1?{retainedLevel:narrow[0]}:{retainedLevels:[...narrow]};
   result.push({utc:later.startUtc,level:extraLevel,direction,...retention,focus:focusRecord,check:checkRecord});
   continue;
  }
  const side=Number(becameShared);
  const shared=(becameShared?later:earlier).origins.commonPeriods.filter(level=>
   [work,check].every(entries=>entries[0][side].origins.some(origin=>origin.level===level)));
  if(shared.length!==1)continue;
  result.push({utc:later.startUtc,level:shared[0],direction:becameShared?'converged':'separated',
   focus:describe(work),check:describe(check)});
 }
 return result;
}

/** Compare one focus factor and one point to check on the same verified
 * chart timeline. Missing role slots never supply a checked absence. */
export function coexistingQuestionFactors(report,supportId,checkId){
 const lens=Object.hasOwn(LIFE_QUESTIONS,report?.id)?LIFE_QUESTIONS[report.id]:null;
 if(!lens||!Object.values(lens.leads).includes(supportId)||!Object.values(lens.checks).includes(checkId))
  throw RangeError('Choose one focus factor and one point to check for this question.');
 const keys=['together','focus-only','check-only','not-observed','unresolved'];
 const totals=Object.fromEntries(keys.map(key=>[key,0]));
 const periodSources={'same-period':0,'different-periods-only':0,'period-unresolved':0};
 const sourceIntervals=[];
 const base={question:report.id,supportId,checkId,totals,periodSources,sourceIntervals,retainedSourceTransitions:[]};
 if(report.status==='path-unavailable'||!report.spans.length)return {...base,status:'path-unavailable',spans:[],intervals:[],coverage:null};
 const coverage={elapsedMs:0,focus:{observedMs:0,ruledOutMs:0,unresolvedMs:0},
  check:{observedMs:0,ruledOutMs:0,unresolvedMs:0},together:{observedMs:0,ruledOutMs:0,unresolvedMs:0}};
 const count=(lane,state,ms)=>{coverage[lane][state==='present'?'observedMs':state==='not-observed'?'ruledOutMs':'unresolvedMs']+=ms;};
 const spans=report.spans.map(row=>{
  const focus=row.evidence.filter(item=>item.lane==='relevant'&&item.id===supportId);
  const check=row.evidence.filter(item=>item.lane==='check'&&item.id===checkId);
  const state=items=>items.length?'present':row.unknown.length?'unresolved':'not-observed';
  const focusState=state(focus),checkState=state(check);
  const status=focusState==='unresolved'||checkState==='unresolved'?'unresolved':
   focus.length?(check.length?'together':'focus-only'):(check.length?'check-only':'not-observed');
  totals[status]+=row.elapsedMs;
  coverage.elapsedMs+=row.elapsedMs;
  count('focus',focusState,row.elapsedMs);
  count('check',checkState,row.elapsedMs);
  // One unverified role slot cannot satisfy two disjoint factor lanes.
  // Two or more unverified slots leave coexistence unresolved, not confirmed.
  const together=focusState==='not-observed'||checkState==='not-observed'||
   (focusState==='unresolved'&&checkState==='unresolved'&&row.unknown.length===1)?'not-observed':
   focusState==='present'&&checkState==='present'?'present':'unresolved';
  count('together',together,row.elapsedMs);
  const origins=together==='present'?coexistingPeriodSources(focus,check,row.unknown):null;
  if(origins){
   periodSources[origins.status]+=row.elapsedMs;
   const {status,commonPeriods}=origins, last=sourceIntervals.at(-1);
   if(last?.endExclusiveUtc===row.startUtc&&last.status===status&&
      last.commonPeriods.length===commonPeriods.length&&last.commonPeriods.every((level,i)=>level===commonPeriods[i])){
    last.endExclusiveUtc=row.endExclusiveUtc;
    last.elapsedMs+=row.elapsedMs;
   }else sourceIntervals.push({startUtc:row.startUtc,endExclusiveUtc:row.endExclusiveUtc,elapsedMs:row.elapsedMs,status,commonPeriods});
  }
  return {startUtc:row.startUtc,endExclusiveUtc:row.endExclusiveUtc,elapsedMs:row.elapsedMs,status,
   focus:{status:focusState,evidence:focus},check:{status:checkState,evidence:check},together,...(origins?{origins}:{})};
 });
 // Merge adjacent spans only while what is known about both factors stays
 // the same. A change in the contributing slot alone is not a new interval.
 const intervals=[];
 for(const {startUtc,endExclusiveUtc,elapsedMs,status,focus,check,together} of spans){
  const earlier=intervals.at(-1);
  if(earlier?.endExclusiveUtc===startUtc&&earlier.status===status&&
     earlier.focus===focus.status&&earlier.check===check.status&&earlier.together===together){
   earlier.endExclusiveUtc=endExclusiveUtc;earlier.elapsedMs+=elapsedMs;
  }else intervals.push({startUtc,endExclusiveUtc,elapsedMs,status,focus:focus.status,check:check.status,together});
 }
 return {...base,status:totals.unresolved?'partial':'checked',spans,intervals,coverage,retainedSourceTransitions:retainedCoexistenceSources(spans,report.spans)};
}

/** Compare one named question across complete alternatives on the same
 * Seun/Wolun/Ilun clock. Agreement on a factor is not agreement on its stem,
 * slot or rule, and the uncomputed Daeun is outside the comparison. */
export function conditionalLifeQuestionAgreement(alternatives,id,{scope='year-month-day'}={}){
 const lens=LIFE_QUESTIONS[id];
 if(!Object.hasOwn(LIFE_QUESTIONS,id)||alternatives.length<2||
    new Set(alternatives.map(x=>x.dayStem)).size!==alternatives.length)return null;
 const cases=alternatives.map(({dayStem,questions})=>({dayStem,report:questions.find(q=>q.id===id)}));
 const frame=cases[0].report?.spans;
 if(!frame?.length||cases.some(({report})=>report?.spans.length!==frame.length))return null;
 const levels=scope==='year-month'?['seun','wolun']:scope==='year-month-day'?['seun','wolun','ilun']:null;
 if(!levels)return null;
 const horizon=new Set(levels);
 const factors=[...new Set(Object.values(lens.leads))].map(id=>({id,lane:'relevant'}))
  .concat([...new Set(Object.values(lens.checks))].map(id=>({id,lane:'check'})));
 const result=factors.map(item=>({...item,allMs:0,someMs:0,noneMs:0,unresolvedMs:0,intervals:[],sharedSourceRuns:[],
  originAgreement:{sharedSlotMs:0,differentSlotMs:0,unresolvedSlotMs:0},
  periodAgreement:{sharedPeriodMs:0,differentPeriodMs:0,unresolvedPeriodMs:0}}));
 let elapsedMs=0;
 for(const [i,span] of frame.entries()){
  const aligned=cases.map(({dayStem,report})=>({dayStem,row:report.spans[i]}));
  if(aligned.some(({row})=>row.startUtc!==span.startUtc||row.endExclusiveUtc!==span.endExclusiveUtc||row.elapsedMs!==span.elapsedMs))return null;
  elapsedMs+=span.elapsedMs;
  for(const factor of result){
   const byStem=aligned.map(({dayStem,row})=>{
    const evidence=row.evidence.filter(x=>x.id===factor.id&&x.lane===factor.lane).flatMap(x=>{
     const origins=x.origins.filter(o=>horizon.has(o.level));
     return origins.length?[{role:x.role,origins}]:[];
    });
    const state=evidence.length?'observed':row.unknown.some(x=>horizon.has(x.level))?'unresolved':'not-observed';
    return {dayStem,state,evidence};
   });
   const observed=byStem.filter(x=>x.state==='observed').length;
   const status=observed===byStem.length?'all':byStem.some(x=>x.state==='unresolved')?'unresolved':observed?'some':'none';
   factor[status+'Ms']+=span.elapsedMs;
   let origins=null;
   if(status==='all'){
    const positions=levels.flatMap(level=>slots.map(slot=>({level,slot})));
    const key=({level,slot})=>level+':'+slot;
    const availability=byStem.map(item=>new Set(item.evidence.flatMap(({origins})=>origins.map(key))));
    const unknown=aligned.map(({row})=>new Set(row.unknown.map(key)));
    const match=(known,index,slot,allowUnknown)=>known.has(key(slot))||allowUnknown&&unknown[index].has(key(slot));
    const shared=positions.filter(slot=>availability.every((known,index)=>match(known,index,slot,false)));
    // Only a slot that can supply the factor for every candidate can leave
    // common support unresolved. Uncertainty at unrelated slots does not.
    const possiblyShared=positions.some(slot=>availability.every((known,index)=>match(known,index,slot,true)));
    const state=shared.length?'sharedSlot':possiblyShared?'unresolvedSlot':'differentSlot';
    factor.originAgreement[state+'Ms']+=span.elapsedMs;
    // Period agreement allows each candidate to draw from a different position
    // in the same period. Do not require the visible or hidden stem to agree.
    const supplies=(level,allowUnknown)=>availability.every((known,index)=>
     slots.some(slot=>match(known,index,{level,slot},allowUnknown)));
    const commonPeriods=levels.filter(level=>supplies(level,false));
    const maybePeriod=levels.some(level=>supplies(level,true));
    const periodState=commonPeriods.length?'sharedPeriod':maybePeriod?'unresolvedPeriod':'differentPeriod';
    factor.periodAgreement[periodState+'Ms']+=span.elapsedMs;
    origins={state,shared,periods:{state:periodState,shared:commonPeriods}};
    const {startUtc,endExclusiveUtc,elapsedMs}=span,last=factor.sharedSourceRuns.at(-1);
    // Only the checked overlap contributes. Keep an unchecked or nonmatching
    // gap out of both source runs even if the sources on either side agree.
    const same=last?.endExclusiveUtc===startUtc&&JSON.stringify(last.origins)===JSON.stringify(origins);
    if(same){last.endExclusiveUtc=endExclusiveUtc;last.elapsedMs+=elapsedMs;}
    else factor.sharedSourceRuns.push({startUtc,endExclusiveUtc,elapsedMs,origins});
   }
   factor.intervals.push({startUtc:span.startUtc,endExclusiveUtc:span.endExclusiveUtc,elapsedMs:span.elapsedMs,status,byStem,origins});
  }
 }
 const scoped=cases.map(({dayStem,report})=>({dayStem,report:{...report,spans:report.spans.map(row=>({...row,
  evidence:row.evidence.flatMap(item=>{
   const origins=item.origins.filter(o=>horizon.has(o.level));
   return origins.length?[{...item,origins}]:[];
  }),unknown:row.unknown.filter(o=>horizon.has(o.level)),
 }))}}));
 const pairs=[];
 for(const focus of result.filter(row=>row.lane==='relevant')){
  for(const check of result.filter(row=>row.lane==='check')){
   const views=scoped.map(({dayStem,report})=>({dayStem,spans:coexistingQuestionFactors(report,focus.id,check.id).spans}));
   const totals={all:0,some:0,split:0,absent:0,unresolved:0};
   const intervals=frame.map(({startUtc,endExclusiveUtc,elapsedMs},i)=>{
    const present=views.filter(x=>x.spans[i].together==='present').map(x=>x.dayStem);
    const unresolved=views.filter(x=>x.spans[i].together==='unresolved').map(x=>x.dayStem);
    const focusCases=views.filter(x=>x.spans[i].focus.status==='present').map(x=>x.dayStem);
    const checkCases=views.filter(x=>x.spans[i].check.status==='present').map(x=>x.dayStem);
    const status=present.length===views.length?'all':present.length?'some':unresolved.length?'unresolved':
     focusCases.length&&checkCases.length?'split':'absent';
    totals[status]+=elapsedMs;
    // Count whole birth cases, not positive slots or combinations of
    // separate cases. Missing evidence can extend the upper count only.
    const caseCounts={confirmed:present.length,excluded:views.length-present.length-unresolved.length,
     unresolved:unresolved.length};
    // Even when both factors occur in every birth case, they can draw
    // from different time scales. Retain each checked case's sources.
    const periodCases=views.flatMap(({dayStem,spans})=>{
     const row=spans[i];
     return row.together==='present'&&row.origins?[{dayStem,...row.origins}]:[];
    });
    // A named period must supply both factors in every feasible case. This
    // is stricter than finding a same-period match separately in each case.
    // Leave this comparison unset unless both factors are verified in all.
    let acrossCasePeriods=null;
    if(status==='all'&&periodCases.length===views.length){
     const shared=levels.filter(level=>periodCases.every(row=>row.commonPeriods.includes(level)));
     const unchecked=levels.filter(level=>!shared.includes(level)&&periodCases.every(row=>row.possiblePeriods.includes(level)));
     acrossCasePeriods={status:shared.length?'shared':unchecked.length?'unresolved':'none',shared,unchecked};
    }
    // Hold each feasible chart fixed. Only a verified daily witness can
    // establish a need for Ilun, and unchecked annual/monthly evidence
    // prevents a claim that those periods cannot provide the same factor.
    const dayBasis=levels.includes('ilun')?views.flatMap(({dayStem,spans},index)=>{
     const row=spans[i];
     if(row.together!=='present')return [];
     const missing=lane=>!row[lane].evidence.some(entry=>entry.origins?.some(
      origin=>origin.level==='seun'||origin.level==='wolun'));
     const a=missing('focus'),b=missing('check');
     const longerUnchecked=scoped[index].report.spans[i].unknown.some(
      ({level})=>level==='seun'||level==='wolun');
     const status=!a&&!b?'without-day':longerUnchecked?'unverified':
      a&&b?'both-need-day':a?'focus-needs-day':'check-needs-day';
     // Keep the exact daily positions and roles within this same birth case.
     // If longer evidence is unknown, do not present these as necessary.
     const daily=(factorId,lane)=>row[lane].evidence.flatMap(({role,origins})=>
      origins.filter(({level})=>level==='ilun').map(({slot})=>({factorId,slot,role})));
     const witnesses=longerUnchecked?[]:[
      ...(a?daily(focus.id,'focus'):[]),...(b?daily(check.id,'check'):[]),
     ];
     return [{dayStem,status,...(witnesses.length?{witnesses}:{})}];
    }):[];
    return {startUtc,endExclusiveUtc,elapsedMs,status,present,unresolved,focusCases,checkCases,caseCounts,periodCases,acrossCasePeriods,dayBasis};
   });
   pairs.push({focusId:focus.id,checkId:check.id,totals,intervals});
  }
 }
 return {id,scope:levels,elapsedMs,factors:result,pairs};
}
