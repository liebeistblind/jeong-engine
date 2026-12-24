import {sharedRelationshipPairSources,relationshipSharedPairScopeComparison,relationshipDaeunScopeWindows,relationshipExactScopeNarrowing,relationshipDecadeRoleTransitions} from './relationship-pair-source-evidence.mjs';
import {relationshipTimedSourceRoles} from './relationship-timed-source-roles.mjs';
import {timingCueLane} from './timing-outlook.mjs';

export const RELATIONSHIP_READING_BALANCE_PROFILE='jeong-reciprocal-reading-balance@1';
const people=['a','b'],lanes=['coordination','adjustment'];
const buckets=['same-pair','same-person-different-pairs','across-people','coordination-only','adjustment-only','neither','unresolved'];
const empty=()=>Object.fromEntries(buckets.map(key=>[key,0]));
const reciprocalPairBuckets=['both-same-pair','both-different-pairs','a-only','b-only','neither','unresolved'];
const emptyReciprocal=()=>Object.fromEntries(reciprocalPairBuckets.map(key=>[key,0]));
const originKey=({axis,aPosition,bPosition})=>[axis,aPosition,bPosition].join('/');
const stateFor=(support,adjustment,samePair,samePerson,unknown)=>
 support&&adjustment?samePair?'same-pair':samePerson?'same-person-different-pairs':'across-people':
 unknown?'unresolved':support?'coordination-only':adjustment?'adjustment-only':'neither';

// Establish a boundary only when both already have checked pairs and
// one person's entire witnessed pair set stays put. A newly shared pair
// need not replace something that person was already using.
function retainedPersonPairTransitions(intervals,natalRoutesUnconfirmed){
 const key=p=>JSON.stringify([p.axis,p.aPosition,p.bPosition,p.left,p.right]);
 const index=(alignment,side)=>new Map(alignment[side+'Pairs'].map(row=>[key(row),row]));
 const output=[];
 for(let i=1;i<intervals.length;i++){
  const from=intervals[i-1],to=intervals[i];
  if(from.endExclusiveUtc!==to.startUtc)continue;
  const a=from.pairAlignment,b=to.pairAlignment;
  const entering=a.state==='both-different-pairs'&&b.state==='both-same-pair';
  const leaving=a.state==='both-same-pair'&&b.state==='both-different-pairs';
  const sharedAtBoth=!natalRoutesUnconfirmed&&a.state==='both-same-pair'&&b.state==='both-same-pair';
  if(!entering&&!leaving&&!sharedAtBoth)continue;
  for(const unchanged of people){
   const changing=unchanged==='a'?'b':'a';
   const earlier=index(a,unchanged),later=index(b,unchanged);
   if(!earlier.size||earlier.size!==later.size||[...earlier.keys()].some(x=>!later.has(x)))continue;
   const expands=entering||(sharedAtBoth&&a[changing+'Pairs'].length<b[changing+'Pairs'].length);
   const smaller=expands?a:b,larger=expands?b:a;
   const sparse=index(smaller,changing),dense=index(larger,changing);
   if(!sparse.size||[...sparse.keys()].some(x=>!dense.has(x)))continue;
   const changed=[...dense].filter(([x])=>!sparse.has(x));
   const shared=new Set(larger.sharedPairs.map(key));
   if(!changed.length||changed.some(([x])=>!shared.has(x)))continue;
   const retained=smaller.sharedPairs.filter(p=>shared.has(key(p)));
   if(sharedAtBoth&&retained.length!==smaller.sharedPairs.length)continue;
   output.push({utc:to.startUtc,kind:expands?'added-shared':'removed-shared',unchanged,changing,
    unchangedPairs:[...earlier.values()],retainedOtherPairs:[...sparse.values()],sharedPairs:changed.map(([,p])=>p),
    ...(sharedAtBoth?{retainedSharedPairs:retained}:{})});
  }
 }
 return output;
}

// Explain the edge of a shared run only when one person's exact witnesses
// stay the same and the other's checked daily evidence enters or leaves.
function oneSidePairEdges(intervals,natalRoutesUnconfirmed){
 if(natalRoutesUnconfirmed)return [];
 const same=(a,b)=>originKey(a)===originKey(b)&&a.left===b.left&&a.right===b.right;
 const pick=(row,side,pair)=>lanes.flatMap(lane=>row.witnesses[side][lane]
  .filter(x=>same(x,pair)).map(({rule,periods})=>({lane,rule,periods:[...periods].sort()})));
 const both=ws=>lanes.every(lane=>ws.some(w=>w.lane===lane));
 const output=[];
 for(let i=1;i<intervals.length;i++){
  const a=intervals[i-1],b=intervals[i];
  if(a.endExclusiveUtc!==b.startUtc)continue;
  const enters=b.pairAlignment.state==='both-same-pair',ends=a.pairAlignment.state==='both-same-pair';
  if(enters===ends)continue;
  const outside=enters?a:b,inside=enters?b:a;
  const state=outside.pairAlignment.state;
  if(state!=='a-only'&&state!=='b-only')continue;
  const steady=state[0],other=steady==='a'?'b':'a';
  const pairs=inside.pairAlignment.sharedPairs;
  if(pairs.length!==1||inside.sourceTrace.details.length!==1||
    inside.sourceTrace.details[0].status!=='checked')continue;
  const [pair]=pairs;
  if([inside,outside].some(x=>x.pairAlignment[steady+'Pairs'].length!==1||
   !same(x.pairAlignment[steady+'Pairs'][0],pair)))continue;
  if(inside.pairAlignment[other+'Pairs'].length!==1||outside.pairAlignment[other+'Pairs'].length)continue;
  const daily=pick(inside,other,pair),retain=pick(inside,steady,pair);
  if(!both(daily)||!both(retain)||daily.some(x=>x.periods.length!==1||x.periods[0]!=='ilun')||
    retain.some(x=>!x.periods.length||x.periods.includes('ilun'))||pick(outside,other,pair).length||
    JSON.stringify(pick(outside,steady,pair))!==JSON.stringify(retain))continue;
  output.push({utc:b.startUtc,kind:enters?'joins':'ends',steady,other,pair,retain,daily});
 }
 return output;
}

// The same verified signs may appear at one or more placements.
// Multiple placements never multiply elapsed time; a singleton needs
// a fully checked natal frame before a summary can be shown.
function sharedRoleReadingRuns(intervals,natalRoutesUnconfirmed){
 const result=[];
 for(const interval of intervals){
  const details=interval.sourceTrace.details;
  if(!details.length||details.length!==interval.pairAlignment.sharedPairs.length||
     (details.length===1&&natalRoutesUnconfirmed))continue;
  const [first]=details;
  const one=pair=>{
   if(pair.status!=='checked'||pair.axis!=='branch'||!pair.differentCalendarOrigins||pair.sharedCalendar.length)return null;
   const actual=people.map(side=>{
    const r=pair.roleSources?.[side];
    if(r?.status!=='checked'||r.sources.length!==1||pair.checked[side].personalDecade||pair.checked[side].calendar.length!==1)return null;
    const [source]=r.sources;
    if(source.level!==pair.checked[side].calendar[0]||!source.visible?.id||!source.principal?.id)return null;
    return {level:source.level,visible:source.visible.id,principal:source.principal.id};
   });
   if(actual.some(x=>!x)||actual[0].level===actual[1].level)return null;
   const sameVisible=actual[0].visible===actual[1].visible,samePrincipal=actual[0].principal===actual[1].principal;
   // One slot agrees while the other changes between the two people's
   // independently derived roles. Do not infer sameness across slots.
   if(sameVisible===samePrincipal)return null;
   return {a:actual[0],b:actual[1]};
  };
  const sources=one(first);
  if(!sources||details.some(p=>p.left!==first.left||p.right!==first.right||JSON.stringify(one(p))!==JSON.stringify(sources)))continue;
  const placements=details.map(({aPosition,bPosition})=>({aPosition,bPosition}));
  const state={left:first.left,right:first.right,placements,sources,
   ...(sources.a.principal===sources.b.principal?{sharedSlot:'principal'}:{})};
  const last=result.at(-1);
  if(last?.endExclusiveUtc===interval.startUtc&&JSON.stringify(last.state)===JSON.stringify(state)){
   last.endExclusiveUtc=interval.endExclusiveUtc;last.elapsedMs+=interval.elapsedMs;
  }else result.push({startUtc:interval.startUtc,endExclusiveUtc:interval.endExclusiveUtc,elapsedMs:interval.elapsedMs,state});
 }
 return result;
}

// An optional daily source can establish visible agreement or add a
// different role without erasing the existing longer-period agreement.
// Compare the full exact-pair roster on both sides of a real boundary.
function dailyRoleAgreementTransitions(intervals,natalRoutesUnconfirmed){
 if(natalRoutesUnconfirmed)return [];
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const rows=span=>{
  const {details}=span.sourceTrace;
  return details.length&&details.length===span.pairAlignment.sharedPairs.length&&
   details.every(p=>p.status==='checked'&&p.axis==='branch'&&!p.sharedCalendar.length&&p.differentCalendarOrigins&&
    people.every(k=>!p.checked[k].personalDecade&&p.roleSources?.[k]?.status==='checked'))?details:null;
 };
 const compact=s=>({level:s.level,visible:s.visible.id,principal:s.principal.id});
 const explain=(base,withDaily,steady,other)=>{
  const stable=base.roleSources[steady].sources.map(compact);
  const usual=base.roleSources[other].sources.map(compact);
  const added=withDaily.roleSources[other].sources.map(compact);
  if(stable.length!==1||usual.length!==1||[stable[0],usual[0]].some(r=>r.level==='ilun'||r.level==='daeun')||
    !eq(stable,withDaily.roleSources[steady].sources.map(compact))||
    added.length!==2||!eq(usual,added.filter(r=>r.level!=='ilun')))return null;
  const daily=added.find(r=>r.level==='ilun');
  if(!daily||usual[0].visible===daily.visible||daily.principal!==usual[0].principal)return null;
  const joiningAgreement=stable[0].visible===daily.visible;
  const retainingAgreement=stable[0].visible===usual[0].visible;
  // Common principal roles may survive a daily expansion in visible
  // roles. Retain the two independent natal anchors and source periods;
  // equal Ten God IDs alone do not mean equal supplying stems.
  if(stable[0].principal===daily.principal){
   if(joiningAgreement||retainingAgreement)return null;
   return {steady,other,stable:stable[0],usual:usual[0],daily,retainedPrincipal:true};
  }
  if(!joiningAgreement&&!retainingAgreement){
   // The exact branch contact can persist even when neither of the two
   // corresponding Ten God slots agrees between the charts. Explain the
   // temporary extra role without treating the shared contact as role agreement.
   const steadyBefore=base.roleSources[steady],steadyAfter=withDaily.roleSources[steady];
   const otherBefore=base.roleSources[other],otherAfter=withDaily.roleSources[other];
   if(!steadyBefore.anchor||!otherBefore.anchor||steadyBefore.anchor!==steadyAfter.anchor||
     otherBefore.anchor!==otherAfter.anchor||!eq(steadyBefore.sources,steadyAfter.sources)||
     !eq(otherBefore.sources,otherAfter.sources.filter(s=>s.level!=='ilun')))return null;
   return {steady,other,stable:stable[0],usual:usual[0],daily,retainedIndependent:true,
    pillars:{stable:steadyBefore.sources[0].pillar,usual:otherBefore.sources[0].pillar,
     daily:otherAfter.sources.find(s=>s.level==='ilun').pillar}};
  }
  return {steady,other,stable:stable[0],usual:usual[0],daily,...(retainingAgreement?{retainedAgreement:true}:{})};
 };
 const out=[];
 for(let i=1;i<intervals.length;i++){
  const from=intervals[i-1],to=intervals[i];
  if(from.endExclusiveUtc!==to.startUtc)continue;
  const a=rows(from),b=rows(to);
  if(!a||!b||a.length!==b.length)continue;
  const id=p=>JSON.stringify([p.axis,p.aPosition,p.bPosition,p.left,p.right]);
  const at=new Map(b.map(p=>[id(p),p]));
  if(at.size!==a.length||a.some(p=>!at.has(id(p))||p.left!==a[0].left||p.right!==a[0].right))continue;
  for(const kind of ['joins','ends'])for(const steady of people){
   const other=steady==='a'?'b':'a';
   const parts=a.map(p=>kind==='joins'?explain(p,at.get(id(p)),steady,other):explain(at.get(id(p)),p,steady,other));
   if(!parts[0]||parts.some(p=>!eq(p,parts[0])))continue;
   out.push({utc:to.startUtc,kind,left:a[0].left,right:a[0].right,
    placements:a.map(({aPosition,bPosition})=>({aPosition,bPosition})),...parts[0]});
  }
 }
 return out;
}

/** Join aligned exact-repeat traces for a stated relationship lens.
 * A checked simultaneous pair never becomes a unit of compatibility. */
export function relationshipReadingBalance(frame,dayStems=null,rolePosition=null){
 if(!frame)return null;
 const base={profile:RELATIONSHIP_READING_BALANCE_PROFILE,lens:frame.lens,scales:frame.scales};
 const start=frame.startUtc,end=frame.endUtc,ms=frame.checkedMs;
 if(!Number.isSafeInteger(ms)||ms<=0||Date.parse(end)-Date.parse(start)!==ms)return {...base,status:'unavailable'};
 const knownRows=new Map(),knownCoordinates=new Map(),unconfirmed=frame.blocks.some(x=>x.unconfirmed>0);
 for(const block of frame.blocks)for(const row of block.rows){
  const lane=timingCueLane(row.rule.id);
  if(!lanes.includes(lane))continue;
  const coordinate=originKey(row);
  const signs=JSON.stringify([row.left,row.right]);
  if(knownCoordinates.has(coordinate)&&knownCoordinates.get(coordinate)!==signs)return {...base,status:'unavailable'};
  knownCoordinates.set(coordinate,signs);
  const key=coordinate+'/'+row.rule.id;
  const previous=knownRows.get(key);
  if(previous&&JSON.stringify(previous.events)!==JSON.stringify(row.events))return {...base,status:'unavailable'};
  if(!previous)knownRows.set(key,{...row,lane});
 }
 const rows=[...knownRows.values()];
 const fallback={startUtc:start,endExclusiveUtc:end,elapsedMs:ms};
 const frameRows=rows[0]?.events??[fallback];
 const aligned=(events)=>events.length===frameRows.length&&events.every((x,i)=>
  ['startUtc','endExclusiveUtc','elapsedMs'].every(field=>x[field]===frameRows[i][field]));
 if(!frameRows.length||rows.some(row=>!aligned(row.events)))return {...base,status:'unavailable'};
 const totals=empty(),perPerson=Object.fromEntries(people.map(side=>[side,empty()]));
 const pairedTotals=emptyReciprocal();
 let unresolvedWithBothSidesMs=0;
 const sourceElapsed={sharedCalendar:0,bothPersonalDecades:0,differentCalendarOrigins:0,unconfirmed:0};
 const decadeDependencyElapsed=frame.scales.includes('daeun')?{a:0,b:0,'a-b':0,neither:0}:null;
 let cursor=start,elapsedMs=0;
 const intervals=[],roleIntervals=rolePosition?[]:null;
 for(const [i,item] of frameRows.entries()){
  const {startUtc,endExclusiveUtc,elapsedMs:duration}=item;
  if(startUtc!==cursor||Date.parse(endExclusiveUtc)-Date.parse(startUtc)!==duration||!(duration>0))
   return {...base,status:'unavailable'};
  cursor=endExclusiveUtc;elapsedMs+=duration;
  const witnesses=Object.fromEntries(people.map(side=>[side,Object.fromEntries(lanes.map(lane=>[lane,[]]))]));
  for(const row of rows)for(const side of people){
   const periods=row.events[i].origins?.[side];
   if(!Array.isArray(periods)||periods.some(level=>!frame.scales.includes(level)))return {...base,status:'unavailable'};
   if(!periods.length)continue;
   const {axis,aPosition,bPosition,left,right,rule}=row;
   witnesses[side][row.lane].push({axis,aPosition,bPosition,left,right,rule,periods});
  }
  const pairsBySide=Object.fromEntries(people.map(side=>{
   const checks=new Set(witnesses[side].adjustment.map(originKey));
   const pairs=new Map();
   for(const {axis,aPosition,bPosition,left,right} of witnesses[side].coordination){
    const row={axis,aPosition,bPosition,left,right};
    const key=originKey(row);
    if(checks.has(key))pairs.set(key,row);
   }
   return [side,pairs];
  }));
  const samePair=side=>pairsBySide[side].size>0;
  const sharedPairs=[...pairsBySide.a.entries()].filter(([key])=>pairsBySide.b.has(key)).map(([,row])=>row);
  const alignmentState=sharedPairs.length?'both-same-pair':
   unconfirmed?'unresolved':samePair('a')&&samePair('b')?'both-different-pairs':
   samePair('a')?'a-only':samePair('b')?'b-only':'neither';
  const bothSidesConfirmed=alignmentState==='unresolved'&&samePair('a')&&samePair('b');
  pairedTotals[alignmentState]+=duration;
  if(bothSidesConfirmed)unresolvedWithBothSidesMs+=duration;
  const sourceTrace=sharedRelationshipPairSources(sharedPairs,witnesses,frame.scales);
  const occupiedRoles=frame.rolePeriods?.[i];
  if(dayStems&&occupiedRoles?.startUtc===startUtc&&occupiedRoles?.endExclusiveUtc===endExclusiveUtc)
   for(const pair of sourceTrace.details){
    if(rolePosition&&(pair.axis!==rolePosition.axis||pair.aPosition!==rolePosition.aPosition||pair.bPosition!==rolePosition.bPosition))continue;
    const roleSources=relationshipTimedSourceRoles(pair,dayStems,occupiedRoles.periods);
    if(roleSources)pair.roleSources=roleSources;
   }
  const available=sourceTrace.details.filter(p=>p.status==='checked');
  if(decadeDependencyElapsed)for(const dependence of new Set(available.map(p=>p.decadeDependency)))
   if(dependence!==null)decadeDependencyElapsed[dependence]+=duration;
  if(available.some(p=>p.sharedCalendar.length))sourceElapsed.sharedCalendar+=duration;
  if(available.some(p=>p.bothPersonalDecades))sourceElapsed.bothPersonalDecades+=duration;
  if(available.some(p=>p.differentCalendarOrigins))sourceElapsed.differentCalendarOrigins+=duration;
  if(sourceTrace.details.some(p=>p.status!=='checked'))sourceElapsed.unconfirmed+=duration;
  const pairAlignment={state:alignmentState,sharedPairs,
   aPairs:[...pairsBySide.a.values()],bPairs:[...pairsBySide.b.values()],
   ...(bothSidesConfirmed?{bothSidesConfirmed}:{}),};
  const states=Object.fromEntries(people.map(side=>{
   const a=witnesses[side].coordination.length>0,b=witnesses[side].adjustment.length>0;
   const state=stateFor(a,b,samePair(side),true,unconfirmed);
   perPerson[side][state]+=duration;
   return [side,state];
  }));
  const supports=new Set(people.filter(side=>witnesses[side].coordination.length));
  const adjustments=new Set(people.filter(side=>witnesses[side].adjustment.length));
  const state=stateFor(supports.size>0,adjustments.size>0,people.some(samePair),people.some(side=>supports.has(side)&&adjustments.has(side)),unconfirmed);
  totals[state]+=duration;
  const current={startUtc,endExclusiveUtc,elapsedMs:duration,state,states,witnesses,pairAlignment,sourceTrace};
  if(roleIntervals)roleIntervals.push({...current});
  const last=intervals.at(-1);
  if(last?.endExclusiveUtc===startUtc&&last.state===state&&JSON.stringify(last.witnesses)===JSON.stringify(witnesses)&&
   (!dayStems||rolePosition||JSON.stringify(last.sourceTrace.details.map(x=>x.roleSources??null))===
    JSON.stringify(sourceTrace.details.map(x=>x.roleSources??null)))){
   last.endExclusiveUtc=endExclusiveUtc;last.elapsedMs+=duration;
  }else intervals.push(current);
 }
 if(cursor!==end||elapsedMs!==ms)return {...base,status:'unavailable'};
 const retainedPairTransitions=retainedPersonPairTransitions(intervals,unconfirmed);
 const sharedRoleReading=sharedRoleReadingRuns(intervals,unconfirmed);
 const retainedDailyPairEdges=oneSidePairEdges(intervals,unconfirmed);
 const decadeRoleTransitions=frame.scales.includes('daeun')?relationshipDecadeRoleTransitions(intervals,{someNatalRoutesUnconfirmed:unconfirmed}):[];
 const daily=dailyRoleAgreementTransitions(intervals,unconfirmed);
 const dailyVisibleAgreement=daily.filter(row=>!row.retainedAgreement&&!row.retainedPrincipal&&!row.retainedIndependent);
 const dailyVisibleContrast=daily.filter(row=>row.retainedAgreement).map(({retainedAgreement,...row})=>row);
 const dailyPrincipalAgreement=daily.filter(row=>row.retainedPrincipal).map(({retainedPrincipal,...row})=>row);
 const dailyIndependentRoles=daily.filter(row=>row.retainedIndependent).map(({retainedIndependent,...row})=>row);
 return {...base,status:'checked-evidence',...(retainedPairTransitions.length?{retainedPairTransitions}:{}),
  ...(dailyVisibleAgreement.length?{dailyVisibleAgreement}:{}),
  ...(dailyVisibleContrast.length?{dailyVisibleContrast}:{}),
  ...(dailyPrincipalAgreement.length?{dailyPrincipalAgreement}:{}),
  ...(dailyIndependentRoles.length?{dailyIndependentRoles}:{}),
  ...(sharedRoleReading.length?{sharedRoleReading}:{}),...(retainedDailyPairEdges.length?{retainedDailyPairEdges}:{}),startUtc:start,endExclusiveUtc:end,elapsedMs,totals,perPerson,intervals,...(roleIntervals?{roleIntervals}:{}),
  exactPairAlignment:{totals:pairedTotals,...(unresolvedWithBothSidesMs?{unresolvedWithBothSidesMs}:{})},exactPairSources:{elapsed:sourceElapsed,decadeDependencyElapsed,
   ...(frame.scales.includes('daeun')?{scopeComparison:relationshipSharedPairScopeComparison(intervals,{someNatalRoutesUnconfirmed:unconfirmed}),
    scopeNarrowing:relationshipExactScopeNarrowing(intervals),
    scopeWindows:relationshipDaeunScopeWindows(intervals,{someNatalRoutesUnconfirmed:unconfirmed})}:{}),
   ...(decadeRoleTransitions.length?{decadeRoleTransitions}:{}),
   personalDecadeScope:frame.scales.includes('daeun')?'both-personal-decades-checked':'not-in-checked-frame'},someNatalRoutesUnconfirmed:unconfirmed};
}
