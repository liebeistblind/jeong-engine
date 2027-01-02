import {rememberTimingNamedRoleBasis} from './timing-occupied-named-role-paths.mjs';
import {HIDDEN_STEM_PROFILE} from './hidden-stems.mjs';
import {timingClimateContextFor,compareTimingClimateContexts} from './timing-climate-context.mjs';
import {timingBalanceContextFor,compareTimingBalanceContexts} from './timing-balance-routes.mjs';
import {periodRootExposure,comparePeriodRootExposure} from './timing-root-exposure.mjs';
import {summarizeQuestionBirthCases} from './reading-birth-case-agreement.mjs';
import {integratedQuestionTimeline} from './integrated-reading-timeline.mjs';
import {conditionalRootPatterns} from './reading-conditional-root-groups.mjs';
import {integratedQuestionReading,compareIntegratedQuestionReadings} from './integrated-reading.mjs';
import {checkedSolarInterval} from './checked-solar-interval.mjs';
import {LIFE_QUESTIONS,compareLifeQuestions,lifeQuestionAtObservation} from './timing-life-questions.mjs';
import {occupiedLifeQuestionEvidence} from './timing-question-occupied-evidence.mjs';
import {occupiedQuestionBranchEvidence} from './timing-question-branch-coexistence.mjs';
import {observedIlunCutovers} from './civil-ilun-cutovers.mjs';
import {daeunBirthRuleBasis,requireDaeunBirthRuleSex} from './daeun-birth-rule-basis.mjs';
import {compareObservedTimingBranchGroups} from './timing-branch-group-comparison.mjs';
import {compareContextualRolePairs,compareTimingNatalRoleContexts,timingNatalRoleContextFor} from './timing-natal-role-context.mjs';
import {DAEUN_ELAPSED_YEAR_DAYS,DAEUN_ELAPSED_YEAR_MS,modeledDaeunCalendarWindow,modeledDaeunCoverageEdge} from './daeun-windows.mjs';
import {birthSolarMinuteBoundary,chart,civilClockAt,daeunPeriodAtInstant,hiddenStemsFor,ilunClockBoundaries,ilunPillarAtInstant,natalClockCoverageFor,natalClimateObservationsFor,natalBalanceRoutesFor,natalRootExposureFor,solarTimingAtInstant,tenGodFor,timingAt,utcOptions,wolunFor} from './index.mjs';
import {NATAL_INTERACTION_PROFILE,natalInteractionRulesFor} from './natal-interactions.mjs';
import {structuralContextContrasts,timingOutlookBoundaryFor,timingOutlookFor,timingOutlookForLayer} from './timing-outlook.mjs';
import {namedNeedsForClockCandidates} from './timing-named-needs.mjs';
import {minimumObservedBranchRoutes} from './timing-branch-routes.mjs';
import {prepareJointGroupEvidence,stableJointGroupDaeun} from './timing-joint-group-evidence.mjs';
export {queryJointGroupEvidence} from './timing-joint-group-evidence.mjs';
import {timingGroupGrounding} from './timing-group-grounding.mjs';
import {timingGroupReasoning} from './group-reasoning.mjs';
import {compareObservedBranchRoutes} from './timing-branch-route-change.mjs';
import {timingBoundaryTimeline} from './timing-boundary-timeline.mjs';
import {observedClassicalOfficerCase} from './timing-classical-officer-case.mjs';
import {compareClassicalOfficerPlacement} from './classical-natal-placement.mjs';
import {compareDailySignals,dailyCountsAcrossCivilCandidates,dailyDetailsAcrossClocks,dailySignalFor} from './daily-signal.mjs';

export const TIMING_ANALYSIS_PROFILE='jeong-layered-timing-evidence@7';
// These integrated lenses have explicit natal positions and verified role evidence.
const integratedQuestionIds=['career-transition','resource-commitment','family-boundaries'];
const positions=['year','month','day','hour'];
const axes=['stem','branch'];

export function timingRoleTrace(reading,period){
 const candidate=reading.candidateAgreement?.signs?.day?.stem;
 const dayStem=reading.pillars?.day?.stem??candidate?.value??null;
 const principal=hiddenStemsFor(period.branch).find(row=>row.role==='principal');
 const base={dayStem,visibleStem:period.stem,principalStem:principal?.stem??null,visible:null,principal:null};
 if(!dayStem)return {...base,status:candidate?.status==='ambiguous'?'ambiguous-day-stem':'unknown-day-stem'};
 return {...base,status:'confirmed-day-stem',visible:tenGodFor(dayStem,period.stem),
  principal:principal?tenGodFor(dayStem,principal.stem):null};
}

const reflectionPrompts=Object.freeze({
 'same-phase':Object.freeze({id:'participation',question:'Whose perspective could help you notice what you take for granted?'}),
 'day-generates-target':Object.freeze({id:'expression',question:'What are you ready to make, explain or pass on?'}),
 'day-restrains-target':Object.freeze({id:'allocation',question:'Where would choosing one priority make better use of your time and energy?'}),
 'target-restrains-day':Object.freeze({id:'constraints',question:'Which expectation needs clarification, and which limit can you actually negotiate?'}),
 'target-generates-day':Object.freeze({id:'support',question:'What support is available, and what would make it easier to ask for it?'}),
});
const horizonFocus=Object.freeze({
 daeun:'Look for habits and commitments that take years to build or change.',
 seun:'Pick one sustained priority you can revisit through the year.',
 wolun:'Choose an adjustment you can realistically make this month.',
});

/** Traditional roles suggest questions; the horizon supplies their time scale, not a prediction. */
function longerQuestions(layers){
 return Object.fromEntries(Object.entries(horizonFocus).map(([level,horizon])=>{
  const layer=layers[level],trace=layer.roleTrace;
  if(!trace)return [level,{status:layer.status,horizon,questions:[]}];
  if(!trace.dayStem)return [level,{status:trace.status,horizon,questions:[]}];
  const questions=new Map();
  for(const slot of ['visible','principal']){
   const role=trace[slot],prompt=reflectionPrompts[role?.relation];
   if(!prompt)continue;
   const group=questions.get(prompt.id)??{...prompt,basis:[]};
   group.basis.push({slot,roleId:role.id,roleLabel:role.label,natalStem:trace.dayStem,observedStem:role.target.stem});
   questions.set(prompt.id,group);
  }
  return [level,{status:'available',horizon,questions:[...questions.values()]}];
 }));
}

/** Match longer-horizon role evidence only within the same placement. */
function longerRolePatterns(layers){
 const horizons=Object.keys(horizonFocus);
 const available=horizons.filter(level=>layers[level].roleTrace?.dayStem);
 const withheld=horizons.filter(level=>!available.includes(level)).map(level=>({
  level,status:layers[level].roleTrace?.status??layers[level].status,
 }));
 const sameRole=[],sameRelation=[];
 for(const slot of ['visible','principal']){
  const byRelation=new Map();
  for(const level of available){
   const trace=layers[level].roleTrace,role=trace[slot];
   if(!role)continue;
   const rows=byRelation.get(role.relation)??[];
   rows.push({level,natalStem:trace.dayStem,observedStem:role.target.stem,roleId:role.id,label:role.label});
   byRelation.set(role.relation,rows);
  }
  for(const [relation,rows] of byRelation){
   if(rows.length<2)continue;
   const roles=new Map();
   for(const row of rows){
    const group=roles.get(row.roleId)??[];
    group.push(row);roles.set(row.roleId,group);
   }
   for(const group of roles.values())if(group.length>1)sameRole.push({slot,relation,evidence:group});
   if(roles.size>1)sameRelation.push({slot,relation,evidence:rows});
  }
 }
 return {sameRole,sameRelation,available,withheld};
}

/** Compare each shorter horizon with the decade actually covering the observation.
 * A reference column never substitutes for a missing decade or natal Day Stem. */
function observedDecadeRoles(layers){
 const decade=layers.daeun,anchor=decade.roleTrace?.dayStem??null;
 const describe=role=>role?{id:role.id,label:role.label,relation:role.relation,stem:role.target.stem,
  phase:role.target.element,polarity:role.target.polarity}:null;
 const periods=Object.fromEntries(['seun','wolun'].map(level=>{
  const shorter=layers[level];
  const slots=Object.fromEntries(['visible','principal'].map(slot=>{
   const from=describe(decade.roleTrace?.[slot]),to=describe(shorter.roleTrace?.[slot]);
   const status=!from||!to?'withheld':from.id===to.id?'same-ten-god':
    from.relation===to.relation?'same-phase-relation':'different-phase-relation';
   const reason=status!=='withheld'?null:!decade.pillar?decade.status:
    !shorter.pillar?shorter.status:!anchor?'birth-day-stem-unresolved':'role-unavailable';
   return [slot,{status,reason,decade:from,observed:to}];
  }));
  return [level,{pillar:shorter.pillar?.pillar??null,slots}];
 }));
 return {status:!decade.pillar?decade.status:!anchor?'birth-day-stem-unresolved':'checked',
  anchor,decade:decade.pillar?.pillar??null,periods};
}

function timingBranchAnchors(reading){
 const known=[],unsettled=[];
 for(const position of positions){
  const candidate=reading.candidateAgreement?.signs?.[position]?.branch;
  const sign=reading.pillars?.[position]?.branch??candidate?.value??null;
  if(sign)known.push({position,sign});
  else unsettled.push({position,status:candidate?.status==='ambiguous'?'ambiguous':'unknown'});
 }
 return {known,unsettled};
}
const branchGroupKey=group=>group.id+':'+group.signs.join(' ');

/** Inspect one period plus two confirmed birth branches, never two periods together. */
function branchGroupsFor({known,unsettled},observed){
 const groups=new Map();
 for(let i=0;i<known.length;i++)for(let j=i+1;j<known.length;j++){
  const pair=[known[i],known[j]];
  for(const rule of natalInteractionRulesFor('branch',pair[0].sign,pair[1].sign,observed)){
   if(rule.category!=='structural-relation')continue;
   const key=branchGroupKey(rule);
   const status=known.some(x=>x.sign===observed)?'already-natal':unsettled.length?'natal-completeness-unknown':'period-provides-branch';
   const entry=groups.get(key)??{id:rule.id,label:rule.label,signs:rule.signs,observed,status,natalPairs:[]};
   entry.natalPairs.push(pair);groups.set(key,entry);
  }
 }
 return [...groups.values()];
}

function longerBranchGroups(layers,anchors){
 const byHorizon=Object.fromEntries(Object.keys(horizonFocus).map(level=>{
  const layer=layers[level];
  if(!layer.pillar)return [level,{status:layer.status,groups:[]}];
  return [level,{status:'checked',groups:branchGroupsFor(anchors,layer.pillar.branch)}];
 }));
 return {byHorizon,unsettled:anchors.unsettled};
}

/** Inspect two distinct period signs and one confirmed birth branch at a named observation. */
function branchGroupsAcrossPeriods(observed,{known,unsettled},mode,getCandidates){
 const [first,second]=Object.values(observed);
 const natal=new Set(known.map(x=>x.sign));
 const groups=new Map();
 for(const anchor of known){
  for(const rule of natalInteractionRulesFor('branch',anchor.sign,first,second)){
   if(rule.category!=='structural-relation')continue;
   const key=branchGroupKey(rule);
   const notConfirmedAtBirth=rule.signs.filter(sign=>!natal.has(sign));
   const addedBy=Object.keys(observed).filter(level=>notConfirmedAtBirth.includes(observed[level]));
   const status=!addedBy.length?'already-natal':unsettled.length?'natal-completeness-unknown':
    addedBy.length===1?'one-'+mode+'-layer-suffices':'both-'+mode+'-layers-needed';
   // Each unchecked birth position could account for at most one distinct missing branch.
   // These are bounds only; they do not assert all birth-clock completions are possible.
   const neededPeriodSigns={minimum:Math.max(0,addedBy.length-unsettled.length),maximum:addedBy.length};
   let item=groups.get(key);
   if(!item){
    item={id:rule.id,label:rule.label,signs:rule.signs,status,addedBy,neededPeriodSigns,anchors:[]};
    if(getCandidates&&status==='natal-completeness-unknown'){
     const named=namedNeedsForClockCandidates(getCandidates(),known,observed,rule.signs);
     if(named)item.namedPeriodNeeds=named;
    }
   }
   item.anchors.push(anchor);groups.set(key,item);
  }
 }
 return {observed,groups:[...groups.values()],unsettled,coverage:{checked:known.length,total:positions.length}};
}

function concurrentSolarBranchGroups(layers,anchors,getCandidates){
 return branchGroupsAcrossPeriods({seun:layers.seun.pillar.branch,wolun:layers.wolun.pillar.branch},anchors,'solar',getCandidates);
}

/** Compare Ilun with one observed solar layer at a time; never add to the daily score. */
function dailySolarBranchGroups(layers,anchors,getCandidates){
 return Object.fromEntries(['seun','wolun'].map(level=>[level,
  branchGroupsAcrossPeriods({[level]:layers[level].pillar.branch,ilun:layers.ilun.pillar.branch},anchors,'daily-context',getCandidates)]));
}
function observedDaeunBranchGroups(layers,anchors){
 const {direction,order,observationPeriod}=layers.daeun;
 const base={direction,referenceOrder:order,period:null,comparisons:null};
 if(!direction)return {...base,status:layers.daeun.directionBasis?.status==='unresolved'?'birth-rule-unresolved':'not-selected'};
 if(!observationPeriod||observationPeriod.status!=='active')return {...base,status:observationPeriod?.status??'birth-time-required'};
 const period={order:observationPeriod.order,branch:observationPeriod.pillar.branch};
 const comparisons=Object.fromEntries(['seun','wolun'].map(level=>[level,
  branchGroupsAcrossPeriods({daeun:period.branch,[level]:layers[level].pillar.branch},anchors,'modeled')]));
 return {...base,status:'compared',period,comparisons};
}

/** Track a period's contribution, leaving any group already in the birth chart intact. */
function branchGroupTransition(anchors,before,after){
 const a=branchGroupsFor(anchors,before.branch),b=branchGroupsFor(anchors,after.branch);
 const existing=new Map();
 for(const g of [...a,...b])if(g.status==='already-natal'){
  existing.set(branchGroupKey(g),{id:g.id,label:g.label,signs:g.signs});
 }
 const eligible=group=>group.status!=='already-natal';
 const left=a.filter(eligible),right=b.filter(eligible);
 const evidenceKey=group=>branchGroupKey(group)+':'+group.observed;
 const leftKeys=new Set(left.map(evidenceKey)),rightKeys=new Set(right.map(evidenceKey));
 return {onlyBefore:left.filter(g=>!rightKeys.has(evidenceKey(g))),
  onlyAfter:right.filter(g=>!leftKeys.has(evidenceKey(g))),
  alreadyNatal:[...existing.values()],unsettled:anchors.unsettled};
}

function daeunReferenceBounds(daeun,period){
 if(!period)return null;
 const start=period.startsAtAgeYears;
 if(Number.isFinite(start)){
  const next=daeun.periods[period.order]?.startsAtAgeYears??daeun.periods[0].startsAtAgeYears+10*daeun.periods.length;
  return {kind:'modeled-age',startAgeYears:start,endAgeYearsExclusive:next};
 }
 const range=daeun.firstAgeRange;
 if(!range)return {kind:'sequence-only'};
 const offset=(period.order-1)*10;
 return {kind:'modeled-age-range',startAgeYears:{min:range.minYears+offset,max:range.maxYears+offset},
  endAgeYearsExclusive:{min:range.minYears+offset+10,max:range.maxYears+offset+10}};
}

function daeunObservationFit(bounds,birthUtc,observationUtc,order,term){
 if(!bounds)return null;
 if(!birthUtc||bounds.kind!=='modeled-age')return {status:'withheld',modeledAgeYears:null};
 const age=(Date.parse(observationUtc)-Date.parse(birthUtc))/DAEUN_ELAPSED_YEAR_MS;
 const common={modeledAgeYears:age,yearDays:DAEUN_ELAPSED_YEAR_DAYS};
 if(age<0)return {...common,status:'before-birth'};
 if(Number.isSafeInteger(term)&&Number.isInteger(order)){
  const w=modeledDaeunCalendarWindow({status:'active',order,...bounds},Date.parse(birthUtc),term),at=Date.parse(observationUtc);
  if(w)return {...common,status:at<Date.parse(w.startUtc)?'before-reference':at>=Date.parse(w.endExclusiveUtc)?'after-reference':'within-reference'};
 }
 if(age<bounds.startAgeYears)return {...common,status:'before-reference'};
 if(age>=bounds.endAgeYearsExclusive)return {...common,status:'after-reference'};
 return {...common,status:'within-reference'};
}

function compareAxis(reading,position,axis,period){
 const pillar=reading.pillars?.[position];
 const candidate=reading.candidateAgreement?.signs?.[position]?.[axis];
 const natal=pillar?.[axis]??candidate?.value??null;
 if(!natal)return {status:candidate?.status==='ambiguous'?'ambiguous':'unknown',natal:null,observed:period[axis],matches:[]};
 const matches=natalInteractionRulesFor(axis,natal,period[axis]).filter(r=>r.id!=='hidden-combination')
  .map(({id,label,category})=>({id,label,category}));
 return {status:matches.length?'matched':'no-supported-match',natal,observed:period[axis],matches};
}

export function timingPeriodEvidenceFor(reading,period){
 return Object.fromEntries(positions.map(position=>[position,
  Object.fromEntries(axes.map(axis=>[axis,compareAxis(reading,position,axis,period)]))]));
}

function crossLayerEvidence(layers,position,axis){
 const rows=Object.entries(layers).flatMap(([level,layer])=>layer.positions?
  [[level,layer.positions[position][axis]]]:[]);
 const grouped=new Map();
 for(const [level,row] of rows){
  for(const match of row.matches){
   const key=match.id;
   const group=grouped.get(key)??{...match,byObservedSign:new Map()};
   const signGroup=group.byObservedSign.get(row.observed)??{observed:row.observed,levels:[]};
   signGroup.levels.push(level);
   group.byObservedSign.set(row.observed,signGroup);
   grouped.set(key,group);
  }
 }
 return {
  checks:Object.fromEntries(Object.entries(layers).flatMap(([level,layer])=>layer.positions?
   [[level,layer.positions[position][axis].status]]:layer.status==='outside-supported-range'?[[level,layer.status]]:[])),
  rules:[...grouped.values()].map(({byObservedSign,...rule})=>({...rule,evidence:[...byObservedSign.values()]})),
 };
}

/** Group only the three longer horizons; a daily match cannot create long-flow recurrence. */
function summarizeLongFlow(byPosition,layers){
 const horizons=['daeun','seun','wolun'];
 const available=horizons.filter(level=>!!layers[level].positions);
 const recurring=[],differentPairs=[],singleHorizon=[];
 for(const [position,axisData] of Object.entries(byPosition))for(const [axis,trace] of Object.entries(axisData)){
  for(const {id,label,category,evidence} of trace.rules){
   if(category!=='structural-relation')continue;
   const longer=evidence.flatMap(entry=>{
    const levels=entry.levels.filter(level=>available.includes(level));
    return levels.length?[{...entry,levels}]:[];
   });
   if(!longer.length)continue;
   const natal=layers[longer[0].levels[0]].positions[position][axis].natal;
   const base={position,axis,natal,id,label};
   const repeated=longer.filter(entry=>entry.levels.length>1);
   if(repeated.length)recurring.push({...base,evidence:repeated});
   if(longer.length>1)differentPairs.push({...base,evidence:longer});
   if(longer.length===1&&!repeated.length)singleHorizon.push({...base,evidence:longer});
  }
 }
 return {available,withheld:horizons.filter(level=>!available.includes(level)),recurring,differentPairs,singleHorizon};
}

function structuralChange(before,after){
 if(['ambiguous','unknown'].includes(before.status))return {status:before.status};
 const events=entry=>entry.matches.filter(rule=>rule.category==='structural-relation')
  .map(({id,label})=>({id,label,natal:entry.natal,observed:entry.observed}));
 const a=events(before),b=events(after);
 const key=entry=>entry.id+':'+entry.natal+':'+entry.observed;
 const atA=new Set(a.map(key)),atB=new Set(b.map(key));
 return {status:'checked',retained:a.filter(x=>atB.has(key(x))),
  onlyBefore:a.filter(x=>!atB.has(key(x))),onlyAfter:b.filter(x=>!atA.has(key(x)))};
}

function structuralPeriodChange(reading,before,after){
 const first=timingPeriodEvidenceFor(reading,before),second=timingPeriodEvidenceFor(reading,after);
 return Object.fromEntries(positions.map(position=>[position,
  Object.fromEntries(axes.map(axis=>[axis,structuralChange(first[position][axis],second[position][axis])]))]));
}

// Group changed evidence by rule, not as a one-to-one movement or a new prediction.
export function summarizeStructuralCutover(positions){
 const retained=[],onlyBefore=[],onlyAfter=[],withheld=[];
 if(positions)for(const [position,axes] of Object.entries(positions))for(const [axis,row] of Object.entries(axes)){
  if(row.status!=='checked'){withheld.push({position,axis,status:row.status});continue;}
  for(const [key,group] of [['retained',retained],['onlyBefore',onlyBefore],['onlyAfter',onlyAfter]]){
   for(const match of row[key])group.push({position,axis,...match});
  }
 }
 const byRule=new Map();
 for(const [rows,side] of [[onlyBefore,'before'],[onlyAfter,'after']]){
  for(const row of rows){
   if(!byRule.has(row.id))byRule.set(row.id,{id:row.id,label:row.label,before:[],after:[]});
   byRule.get(row.id)[side].push(row);
  }
 }
 const sameRuleDifferentPair=[...byRule.values()].filter(row=>row.before.length&&row.after.length);
 return {retained,onlyBefore,onlyAfter,withheld,sameRuleDifferentPair};
}

/** Compare like-for-like role slots against the same confirmed natal Day Stem. */
function periodRoleTransition(reading,before,after){
 const a=timingRoleTrace(reading,before),b=timingRoleTrace(reading,after);
 if(!a.dayStem)return {status:a.status,dayStem:null,slots:null};
 return {status:'compared',dayStem:a.dayStem,slots:Object.fromEntries(['visible','principal'].map(slot=>{
  const first=a[slot],second=b[slot];
  if(!first||!second)return [slot,{status:'unavailable',before:null,after:null}];
  const item=role=>({id:role.id,label:role.label,stem:role.target.stem,relation:role.relation});
  return [slot,{status:first.id===second.id?'same-role':first.relation===second.relation?'same-relation-new-role':'new-relation',
   before:item(first),after:item(second)}];
 }))};
}
function concurrentSolarTransition(anchors,beforeLayers,afterLayers){
 const before=concurrentSolarBranchGroups(beforeLayers,anchors),after=concurrentSolarBranchGroups(afterLayers,anchors);
 const a=new Map(before.groups.map(group=>[branchGroupKey(group),group]));
 const b=new Map(after.groups.map(group=>[branchGroupKey(group),group]));
 return {before:before.observed,after:after.observed,coverage:before.coverage,
  onlyBefore:[...a].filter(([key])=>!b.has(key)).map(([,group])=>group),
  onlyAfter:[...b].filter(([key])=>!a.has(key)).map(([,group])=>group),
  retained:[...a].filter(([key])=>b.has(key)).map(([key,group])=>{
   const retained=b.get(key);
   const anchorKey=anchors=>anchors.map(({position,sign})=>position+':'+sign).sort().join('/');
   const periodKey=(item,view)=>item.addedBy.map(level=>level+':'+view.observed[level]).sort().join('/');
   return {before:group,after:retained,evidenceChanged:{
    natalAnchors:anchorKey(group.anchors)!==anchorKey(retained.anchors),
    periodSigns:periodKey(group,before)!==periodKey(retained,after),
   }};
  }),
 };
}

// Compare exactly the same stem slot in the two solar horizons. A retained
// relation can be supported by a different Ten God; do not equate that with
// either a repeated exact role or a change of the broader relation.
function annualMonthlyRoleContext(reading,before,after){
 const get=(clock)=>Object.fromEntries(['seun','wolun'].map(level=>[level,timingRoleTrace(reading,clock[level].pillar)]));
 const a=get(before),b=get(after);
 const {dayStem,status}=a.seun;
 if(!dayStem)return {status,dayStem:null,slots:null};
 const describe=(pair,slot)=>{
  const roles=Object.fromEntries(['seun','wolun'].map(level=>{
   const role=pair[level][slot];
   return [level,role?{id:role.id,label:role.label,relation:role.relation,stem:role.target.stem}:null];
  }));
  const {seun,wolun}=roles;
  if(!seun||!wolun)return {status:'unavailable',roles};
  return {status:seun.id===wolun.id?'same-role':seun.relation===wolun.relation?'same-relation':'different-relations',roles};
 };
 const slots=Object.fromEntries(['visible','principal'].map(slot=>{
  const first=describe(a,slot),second=describe(b,slot);
  const changedHorizons=['seun','wolun'].filter(level=>first.roles[level]?.id!==second.roles[level]?.id);
  const compare=({roles},field)=>['seun','wolun'].map(level=>roles[level]?.[field]);
  const changesInRelations=compare(first,'relation').some((value,index)=>value!==compare(second,'relation')[index]);
  const change=first.status==='unavailable'||second.status==='unavailable'?'unavailable':
   first.status!==second.status?'alignment-changed':changesInRelations?'relation-basis-changed':
   changedHorizons.length?'exact-role-basis-changed':'retained';
  return [slot,{before:first,after:second,changedHorizons,change}];
 }));
 return {status:'compared',dayStem,slots};
}

/** Compare the chronologically earlier and later sides of one solar boundary. */
function solarTransitionAt(reading,anchors,level,atUtc,beforeClock,afterClock){
 const a=beforeClock?.[level],b=afterClock?.[level];
 if(!a||!b)return {status:'outside-supported-range',atUtc,before:a?.pillar??null,after:b?.pillar??null,positions:null};
 if(a.endExclusiveUtc!==atUtc||b.startUtc!==atUtc)throw Error('Inconsistent solar-period boundary for '+level+'.');
 if(beforeClock.wolun.endExclusiveUtc!==atUtc||afterClock.wolun.startUtc!==atUtc){
  throw Error('Inconsistent month alignment at '+level+' boundary.');
 }
 const changes=structuralPeriodChange(reading,a.pillar,b.pillar);
 const annualContext=level==='wolun'?{
  status:beforeClock.seun.year===afterClock.seun.year?'unchanged':'changes-together',
  before:beforeClock.seun.pillar,after:afterClock.seun.pillar,
 }:null;
 const roleTransition=periodRoleTransition(reading,a.pillar,b.pillar);
 return {status:'compared',atUtc,before:a.pillar,after:b.pillar,positions:changes,annualContext,
  roleTransition,outlookTransition:timingOutlookBoundaryFor(roleTransition),
  annualMonthlyRoleContext:annualMonthlyRoleContext(reading,beforeClock,afterClock),
  branchGroupTransition:branchGroupTransition(anchors,a.pillar,b.pillar),
  concurrentSolarTransition:concurrentSolarTransition(anchors,beforeClock,afterClock)};
}

function nextSolarTransitions(input,reading,current,anchors){
 const year=current.seun.year+1;
 const atLast=current.wolun.ordinal===12;
 const monthYear=current.wolun.cycleYear+(atLast?1:0);
 const next=chart({...input,seunYear:year<=2099?year:'',
  wolunYear:monthYear<=2099?monthYear:'',wolunOrdinal:monthYear<=2099?(atLast?1:current.wolun.ordinal+1):''});
 return {
  seun:solarTransitionAt(reading,anchors,'seun',current.seun.endExclusiveUtc,
   {seun:current.seun,wolun:wolunFor(current.seun.year,12)},
   next.seun?{seun:next.seun,wolun:wolunFor(year,1)}:null),
  wolun:solarTransitionAt(reading,anchors,'wolun',current.wolun.endExclusiveUtc,current,
   next.wolun?{seun:atLast?next.seun:current.seun,wolun:next.wolun}:null),
 };
}

/** Show the boundary already crossed to enter each current period. */
function enteredSolarTransitions(input,reading,current,anchors){
 const year=current.seun.year-1;
 const previousSeun=year>=1901?chart({...input,seunYear:year}).seun:null;
 const previousYear=previousSeun?{seun:previousSeun,wolun:wolunFor(year,12)}:null;
 const previousMonth=current.wolun.ordinal===1?previousYear:{
  seun:current.seun,wolun:wolunFor(current.wolun.cycleYear,current.wolun.ordinal-1),
 };
 return {
  seun:solarTransitionAt(reading,anchors,'seun',current.seun.startUtc,previousYear,
   {seun:current.seun,wolun:wolunFor(current.seun.year,1)}),
  wolun:solarTransitionAt(reading,anchors,'wolun',current.wolun.startUtc,previousMonth,current),
 };
}

/** Only compare adjacent orders from the active observation's modeled interval. */
function observedDaeunTransitions(reading,period,window,direction){
 const withheld=status=>({status,entered:null,next:null});
 if(!window)return withheld(period?.status??(direction?'birth-time-required':'not-selected'));
 const periods=reading.daeun.periods;
 const index=periods.findIndex(row=>row.order===period.order);
 const compare=(a,b,atUtc)=>{
  const roleTransition=periodRoleTransition(reading,a.pillar,b.pillar);
  return {atUtc,before:{order:a.order,pillar:a.pillar},after:{order:b.order,pillar:b.pillar},
   positions:structuralPeriodChange(reading,a.pillar,b.pillar),roleTransition,outlookTransition:timingOutlookBoundaryFor(roleTransition)};
 };
 return {status:'compared',entered:index>0?compare(periods[index-1],period,window.startUtc):null,
  next:index<periods.length-1?compare(period,periods[index+1],window.endExclusiveUtc):null};
}

/** Separate stable longer horizons, simultaneous changes and missing periods. */
export function timingCutoffCoverageFor(before,after){
 const horizonLevels=['daeun','seun','wolun'];
 const unchanged=[],changed=[],withheld=[];
 for(const level of horizonLevels){
  if(!before[level]||!after[level])withheld.push(level);
  else if(before[level]===after[level])unchanged.push(level);
  else changed.push(level);
 }
 return {status:changed.length?'changes-together':withheld.length?'partially-checked':'daily-only',unchanged,changed,withheld};
}

function compareStructuralContextSides(before,after){
 const key=({position,axis,natal})=>JSON.stringify([position,axis,natal]);
 const map=places=>new Map(places.map(place=>[key(place),place]));
 const a=map(before),b=map(after),rows=[];
 const evidence=place=>place.contrasts.map(({daily,longer})=>JSON.stringify([
  [daily.lane,daily.id,daily.observed],
  longer.map(row=>JSON.stringify([row.lane,row.id,row.observed,[...row.levels].sort()])).sort(),
 ])).sort().join('|');
 for(const [id,x] of a){
  const y=b.get(id);
  const {position,axis,natal}=x;
  rows.push({position,axis,natal,before:x.reading,after:y?.reading??null,status:!y?'removed':
   x.reading!==y.reading?'changes-reading':evidence(x)!==evidence(y)?'same-reading-new-evidence':'unchanged'});
 }
 for(const [id,y] of b)if(!a.has(id))rows.push({
  position:y.position,axis:y.axis,natal:y.natal,before:null,after:y.reading,status:'added',
 });
 return rows;
}

function ilunStructuralContextTransition(reading,{atUtc,before,after}){
 const edge=Date.parse(atUtc);
 const birth=Date.parse(reading.birthClock?.utc);
 const nativeRelations=reading.natalInteractions??reading.confirmedNatalInteractions;
 const snapshot=(ms,day)=>{
  const {seun,wolun}=solarTimingAtInstant(ms);
  const decade=reading.daeun&&Number.isFinite(birth)&&ms>=birth
   ?daeunPeriodAtInstant(reading.daeun,birth,ms):null;
  const pillars={daeun:decade?.pillar??null,seun:seun?.pillar??null,wolun:wolun?.pillar??null,ilun:day};
  const basis={daeun:decade?.status==='active'?String(decade.order):null,seun:seun?.startUtc??null,wolun:wolun?.startUtc??null};
  const at=Object.fromEntries(Object.entries(pillars).map(([key,pillar])=>[key,timingOutlookForLayer(key,{
   pillar,positions:pillar?timingPeriodEvidenceFor(reading,pillar):null,status:pillar?'checked':'unavailable',
  })]));
  return {basis,pillars,contrasts:structuralContextContrasts(at,nativeRelations)};
 };
 const a=snapshot(edge-1,before),b=snapshot(edge,after);
 return {coverage:timingCutoffCoverageFor(a.basis,b.basis),changes:compareStructuralContextSides(a.contrasts,b.contrasts),
  before:{...a,utc:new Date(edge-1).toISOString()},after:{...b,utc:atUtc}};
}

function ilunOutlookTransitions(reading,observation,zone,dayRule){
 const boundaries=ilunClockBoundaries({...observation,zone,dayRule});
 return Object.fromEntries(Object.entries(boundaries).map(([side,row])=>{
  if(row.status!=='resolved')return [side,{...row,positions:null,roleTransition:null,outlookTransition:null}];
  const roleTransition=periodRoleTransition(reading,row.before,row.after);
  const positions=structuralPeriodChange(reading,row.before,row.after);
  return [side,{...row,positions,roleTransition,outlookTransition:timingOutlookBoundaryFor(roleTransition),structuralContextTransition:ilunStructuralContextTransition(reading,row)}];
 }));
}

/** Keep the nominal convention separate from witnessed clock changes near
 * an actual observation. No wall-clock occurrence is selected here. */
function ilunCivilObservation(reading,timing,zone,dayRule,nominal){
 const at=Date.parse(timing.observationUtc),radius=36*60*60*1000;
 const clock={zone,dayRule};
 const first=at-radius,last=at+radius;
 const startDate=civilClockAt(first,zone).date,endDate=civilClockAt(last,zone).date;
 if(startDate<'1901-01-01'||endDate>'2099-12-31')return null;
 const marks=observedIlunCutovers(clock,first,last);
 const checkpoint=mark=>{
  if(!mark)return null;
  const ms=Date.parse(mark.utc);
  const before=ilunPillarAtInstant(ms-1,clock),after=ilunPillarAtInstant(ms,clock);
  return {...mark,before,after,roleTransition:periodRoleTransition(reading,before,after)};
 };
 // A local cutoff can appear twice without a daily change at both
 // occurrences. Check each exact instant independently of its label.
 const repeatedCutoffs=timing.timeMode==='entered'?Object.values(nominal).flatMap(row=>{
  if(row.status!=='clock-repeated')return [];
  const choices=utcOptions(row.date,row.time,zone);
  if(choices.length!==2||choices.some(ms=>!(ms>first&&ms<=last)))return [];
  const occurrences=choices.map(ms=>{
   const before=ilunPillarAtInstant(ms-1,clock).pillar,after=ilunPillarAtInstant(ms,clock).pillar;
   return {utc:new Date(ms).toISOString(),changed:before!==after};
  });
  if(occurrences.filter(x=>x.changed).length!==1||
   !occurrences.every(x=>marks.some(mark=>mark.utc===x.utc)===x.changed))return [];
  return [{date:row.date,time:row.time,occurrences}];
 }):[];
 if(!repeatedCutoffs.length&&!marks.some(mark=>mark.kind==='clock-change'))return null;
 const prior=checkpoint(marks.findLast(mark=>Date.parse(mark.utc)<=at));
 const next=checkpoint(marks.find(mark=>Date.parse(mark.utc)>at));
 const current=timing.ilun.pillar.pillar;
 const entered=prior?.after.pillar===current?prior:null;
 const departure=next?.before.pillar===current?next:null;
 return {current,entered,next:departure,status:entered&&departure?'bracketed':'partially-witnessed',
  elapsedMs:entered&&departure?Date.parse(departure.utc)-Date.parse(entered.utc):null,
  ...(repeatedCutoffs.length?{repeatedCutoffs}:{})};
}

function resolvedIlunWindow(transitions){
 const {entered,next}=transitions;
 if(entered.status!=='resolved'||next.status!=='resolved'||entered.after.pillar!==next.before.pillar)return null;
 const elapsedMs=Date.parse(next.atUtc)-Date.parse(entered.atUtc);
 if(!Number.isFinite(elapsedMs)||elapsedMs<=0)return null;
 return {startUtc:entered.atUtc,endExclusiveUtc:next.atUtc,elapsedMs};
}

// Keep all birth preparation local to one comparison. No cache survives a
// call or combines different birth inputs, time zones, or Daeun profiles.
function prepareTimingBirth(birth,requestedDirection,order){
 const birthRule=requestedDirection==='birth-rule';
 const manual=['forward','reverse'].includes(requestedDirection);
 if(requestedDirection!==''&&!manual&&!birthRule||
  order!==null&&(!(manual||birthRule)||!Number.isInteger(order)||order<1||order>10)){
  throw RangeError('Choose a valid Daeun direction and an order from 1 to 10 if you include a reference.');
 }
 const {birthDate,birthTime,zone,dayRule,fold,birthLongitude,daeunSex}=birth??{};
 if(birthRule)requireDaeunBirthRuleSex(daeunSex);
 const input={birthDate,birthTime,zone,dayRule,fold,birthLongitude};
 const reading=chart({...input,...(birthRule?{daeunSex}:{daeunDirection:requestedDirection})});
 const direction=birthRule?(reading.daeun?.direction??''):requestedDirection;
 const directed=['forward','reverse'].includes(direction);
 const directionUnavailable=birthRule&&!directed;
 if(order!==null&&birthRule&&(!directed||reading.daeun?.status==='chart-unresolved')){
  throw RangeError('Resolve the birth month and Daeun direction before choosing a reference period.');
 }
 const directionBasis=birthRule?daeunBirthRuleBasis(reading,daeunSex):null;
 const branchAnchors=timingBranchAnchors(reading);
 const edge=birthSolarMinuteBoundary(reading.birthClock);
 const natalSolarMinute=edge?{...edge,zone:reading.birthClock.zone,civilTime:reading.birthClock.civilTime,
  daeunMode:birthRule?'birth-rule':manual?'manual':'none',directionMayDiffer:birthRule&&edge.before.year!==edge.after.year}:null;
 // Lazy and shared by the current-observation comparisons only. The untimed chart
 // does not apply longitude correction, so do not mix it with corrected candidates.
 let civilCoverage;
 const getCivilCoverage=()=>{
  if(civilCoverage!==undefined)return civilCoverage;
  if(birthTime||birthLongitude!=null&&birthLongitude!=='')return civilCoverage=null;
  return civilCoverage=natalClockCoverageFor(input);
 };
 const getCandidates=()=>getCivilCoverage()?.charts??null;
 // Daily pairing can evaluate fully corrected charts independently; the other
 // timing comparisons still use only the civil candidates matching their anchors.
 const getDailyClockCoverage=()=>birthTime?null:
  birthLongitude!=null&&birthLongitude!==''?natalClockCoverageFor(input):getCivilCoverage();
 return {input,reading,order,direction,directed,directionUnavailable,directionBasis,natalSolarMinute,branchAnchors,natalClimate:natalClimateObservationsFor(reading),natalBalance:natalBalanceRoutesFor(reading),natalRootExposure:natalRootExposureFor(reading),getCandidates,getDailyClockCoverage};
}

/** Compare a chosen Daeun reference and the three shorter levels at one clock. */
export function analyzeTimingLayers(birth,observation,{direction='',order=null}={}){
 if(!observation?.date)throw RangeError('Choose an observation date.');
 return analyzePreparedTimingLayers(prepareTimingBirth(birth,direction,order),observation);
}

function analyzePreparedTimingLayers(prepared,observation){
 if(!observation?.date)throw RangeError('Choose an observation date.');
 const {input,reading,order,direction,directed,directionUnavailable,directionBasis,natalSolarMinute,branchAnchors,natalClimate,natalBalance,natalRootExposure,getCandidates}=prepared;
 const observationZone=observation.zone||reading.zone;
 const timing=timingAt({date:observation.date,time:observation.time??'',zone:observationZone,dayRule:reading.dayRule,fold:observation.fold??'',allowPartialSolarRange:true});
 const solarAvailable=!!timing.seun;
 const chosen=reading.daeun?.periods.find(r=>r.order===order);
 const chosenBounds=daeunReferenceBounds(reading.daeun,chosen);
 const observationFit=daeunObservationFit(chosenBounds,reading.birthClock?.utc,timing.observationUtc,order,Date.parse(reading.daeun?.boundary?.utc));
 const birthUtc=reading.birthClock?.utc;
 const age=directed&&birthUtc?(Date.parse(timing.observationUtc)-Date.parse(birthUtc))/DAEUN_ELAPSED_YEAR_MS:null;
 const observationPeriod=Number.isFinite(age)?
  daeunPeriodAtInstant(reading.daeun,Date.parse(birthUtc),Date.parse(timing.observationUtc)):null;
 const layers={
  daeun:{
   status:!directed?(directionUnavailable?'birth-rule-unresolved':'not-selected'):order===null?'observation-only':chosen?'selected-reference':'withheld',
   direction:direction||null,...(directionBasis?{directionBasis}:{}),order,pillar:chosen?.pillar??null,bounds:chosenBounds,observationFit,observationPeriod,observationWindow:modeledDaeunCalendarWindow(observationPeriod,Date.parse(reading.birthClock?.utc),reading.daeun?.boundary?.utc?Date.parse(reading.daeun.boundary.utc):null),
   coverageEdge:modeledDaeunCoverageEdge(observationPeriod,Date.parse(birthUtc),reading.daeun?.boundary?.utc?Date.parse(reading.daeun.boundary.utc):null),
   positions:chosen?timingPeriodEvidenceFor(reading,chosen.pillar):null, roleTrace:chosen?timingRoleTrace(reading,chosen.pillar):null,
  },
  ...Object.fromEntries(['seun','wolun','ilun'].map(level=>{
   const period=timing[level];
   if(!period)return [level,{status:'outside-supported-range',pillar:null,bounds:null,positions:null,roleTrace:null}];
   const bounds=level==='ilun'?{kind:'civil-day-rule',date:period.date,rule:period.dayRule,zone:period.zone}:
    {kind:'solar-term-interval',startUtc:period.startUtc,endExclusiveUtc:period.endExclusiveUtc};
   return [level,{status:'at-observation',pillar:period.pillar,bounds,
    positions:timingPeriodEvidenceFor(reading,period.pillar),roleTrace:timingRoleTrace(reading,period.pillar)}];
  })),
 };
 const activeDaeun=observationPeriod?.status==='active'
  ?{status:'at-observation',pillar:observationPeriod.pillar,bounds:layers.daeun.observationWindow,
   roleTrace:timingRoleTrace(reading,observationPeriod.pillar),positions:timingPeriodEvidenceFor(reading,observationPeriod.pillar)}
  : {status:observationPeriod?.status??(direction?'birth-time-required':directionUnavailable?'birth-rule-unresolved':'not-selected')};
 const byPosition=Object.fromEntries(positions.map(position=>[position,
  Object.fromEntries(axes.map(axis=>[axis,crossLayerEvidence(layers,position,axis)]))]));
 const observedLongerLayers={daeun:activeDaeun,seun:layers.seun,wolun:layers.wolun};
 const observedLongerPositions=Object.fromEntries(positions.map(position=>[position,
  Object.fromEntries(axes.map(axis=>[axis,crossLayerEvidence(observedLongerLayers,position,axis)]))]));
 const observedLongFlow={decade:{status:activeDaeun.status,order:observationPeriod?.order??null,
  pillar:activeDaeun.pillar?.pillar??null,bounds:activeDaeun.bounds??null},
  ...summarizeLongFlow(observedLongerPositions,observedLongerLayers),
  decadeRoles:observedDecadeRoles(observedLongerLayers)};
 const observedBirthSigns=Object.fromEntries(positions.map(position=>[position,
  Object.fromEntries(axes.map(axis=>[axis,layers.ilun.positions[position][axis].natal]))]));
 const dailyActivation=dailySignalFor(observedBirthSigns,layers.ilun.pillar);
 const dailyCandidates=dailyActivation.status==='partial'?
  dailyCountsAcrossCivilCandidates(dailyActivation,getCandidates(),layers.ilun.pillar,{includeExamples:true}):null;
 const {examples:dailyActivationExamples,...dailyCandidateCounts}=dailyCandidates??{};
 const dailyActivationPossibilities=dailyCandidates?dailyCandidateCounts:null;
 const ilunTransitions=ilunOutlookTransitions(reading,observation,observationZone,reading.dayRule);
 const daeunTransitions=directionUnavailable?{status:'birth-rule-unresolved',entered:null,next:null}:
  observedDaeunTransitions(reading,observationPeriod,layers.daeun.observationWindow,direction);
 const unavailable=Object.fromEntries(['seun','wolun'].map(level=>[level,{status:'outside-supported-range',atUtc:null,before:null,after:null,positions:null}]));
 const solar=solarAvailable?
  {next:nextSolarTransitions(input,reading,timing,branchAnchors),entered:enteredSolarTransitions(input,reading,timing,branchAnchors)}:
  {next:unavailable,entered:unavailable};
 const civilIlun=ilunCivilObservation(reading,timing,observationZone,reading.dayRule,ilunTransitions);
 const witnessedIlun=timing.timeMode==='entered'&&civilIlun?Object.fromEntries(['entered','next'].flatMap(side=>{
  const row=civilIlun[side];
  if(!row)return [];
  const {date,time}=civilClockAt(Date.parse(row.utc),observationZone);
  return [[side,{status:'resolved',atUtc:row.utc,before:row.before,after:row.after,date,time,zone:observationZone,
   ...(row.kind==='clock-change'?{clockChange:row.name==='Local clock rolls back'?'back':'ahead'}:{})}]];
 })):null;
 const boundaryTimeline=timingBoundaryTimeline({observationUtc:timing.observationUtc,daeun:daeunTransitions,ilun:ilunTransitions,witnessedIlun,solar});
 const lifeQuestions=Object.keys(LIFE_QUESTIONS).map(id=>lifeQuestionAtObservation(layers,activeDaeun,id));
 const questionReadings=Object.fromEntries(integratedQuestionIds.map(id=>[
  id,integratedQuestionReading(reading,lifeQuestions.find(q=>q.id===id),activeDaeun,layers),
 ]));
 const careerReading=questionReadings['career-transition'];
 const balanceContext=timingBalanceContextFor(natalBalance,layers,natalSolarMinute&&activeDaeun.pillar?{status:'birth-minute-conditional'}:activeDaeun);
 const rootExposure=periodRootExposure(natalRootExposure,balanceContext);
 const wholeBranchCandidates=branchAnchors.unsettled.length?(getCandidates()??[]):[reading.pillars];
 const observedBranchRoutes=minimumObservedBranchRoutes(branchAnchors.known,wholeBranchCandidates,
  Object.fromEntries(Object.entries({...observedLongerLayers,ilun:layers.ilun}).map(([level,view])=>[level,view.pillar?.branch??null])));
 const groupGrounding=timingGroupGrounding({longFlow:{observedBranchRoutes},balanceContext,rootExposure,observation:{timeMode:timing.timeMode}});
 const groupReasoning=timingGroupReasoning({rootExposure},groupGrounding);
 const excludeDaeun=!!activeDaeun.pillar&&(!stableJointGroupDaeun(reading.daeun,reading.birthClock,timing.observationUtc));
 const jointGroupEvidence=prepareJointGroupEvidence({natalSolarMinute,rootExposure,longFlow:{observedBranchRoutes}},wholeBranchCandidates,{excludeDaeun});
 return {profile:TIMING_ANALYSIS_PROFILE,ruleProfile:NATAL_INTERACTION_PROFILE,
  ...(natalSolarMinute?{natalSolarMinute}:{}),observation:{
  utc:timing.observationUtc,timeMode:timing.timeMode,date:observation.date,zone:observationZone,dayRule:reading.dayRule,
 },layers,byPosition,lifeQuestions,careerReading,questionReadings,
 natalRoleContext:timingNatalRoleContextFor(reading,layers,activeDaeun),climateContext:timingClimateContextFor(natalClimate,layers,natalSolarMinute&&activeDaeun.pillar?{status:'birth-minute-conditional'}:activeDaeun),balanceContext,rootExposure:{...rootExposure,clockMode:timing.timeMode},classicalOfficerCase:observedClassicalOfficerCase(reading,observationPeriod),classicalNatalPlacement:compareClassicalOfficerPlacement(reading),outlook:timingOutlookFor(layers,activeDaeun,reading.natalInteractions??reading.confirmedNatalInteractions),dailyActivation,dailyActivationPossibilities,dailyActivationExamples:dailyActivationExamples??null,ilunTransitions,ilunWindow:resolvedIlunWindow(ilunTransitions),ilunCivilObservation:civilIlun,daeunTransitions,boundaryTimeline,
 solarCoverage:solarAvailable?'available':'outside-supported-range',
 longFlow:{...summarizeLongFlow(byPosition,layers),referenceOrder:order,atObservation:observedLongFlow,questions:longerQuestions(layers),rolePatterns:longerRolePatterns(layers),branchGroups:longerBranchGroups(layers,branchAnchors),
  concurrentSolarGroups:solarAvailable?concurrentSolarBranchGroups(layers,branchAnchors,getCandidates):null,
  observedDaeunGroups:solarAvailable?observedDaeunBranchGroups(layers,branchAnchors):null,
  observedBranchRoutes,groupGrounding,groupReasoning,jointGroupEvidence},
 dailySolarGroups:solarAvailable?dailySolarBranchGroups(layers,branchAnchors,getCandidates):null,
 nextSolarTransitions:solar.next,enteredSolarTransitions:solar.entered};
}

export const PERSONAL_TIMING_COMPARISON_PROFILE='jeong-personal-timing-observation-comparison@5';

/** An edge of the modeled coverage is not a transition between two
 * observed pillars. Keep it separate and deduplicate matching endpoint reports. */
function knownDaeunCoverageEdges(first,second,start,end){
 const collected=new Map();
 for(const [side,view] of [['first',first],['second',second]]){
  const {coverageEdge,observationWindow}=view.layers.daeun;
  const candidates=[coverageEdge,
   ...(observationWindow?.order===1?[{kind:'first-start',utc:observationWindow.startUtc}]:[]),
   ...(observationWindow?.order===10?[{kind:'coverage-end',utc:observationWindow.endExclusiveUtc}]:[])];
  for(const edge of candidates){
   if(!edge?.utc)continue;
   const at=Date.parse(edge.utc);
   if(!(at>start&&at<=end))continue;
   const key=edge.kind+':'+edge.utc;
   const row=collected.get(key)??{...edge,witnessedBy:[]};
   if(!row.witnessedBy.includes(side))row.witnessedBy.push(side);
   collected.set(key,row);
  }
 }
 return [...collected.values()].sort((a,b)=>Date.parse(a.utc)-Date.parse(b.utc));
}

// The first observation's next boundary and the second's most recently entered
// boundary can be independently verified. This is not an enumeration of all
// intervening changes, particularly across long intervals or local clock gaps.
function knownPersonalCutoversBetween(first,second){
 const a=Date.parse(first.observation.utc),b=Date.parse(second.observation.utc);
 const horizons=['daeun','seun','wolun','ilun'];
 const events=new Map();
 const status=Object.fromEntries(horizons.map(level=>[level,{firstNext:null,secondEntered:null}]));
 for(const [key,timeline,side] of [['firstNext',first.boundaryTimeline,'next'],['secondEntered',second.boundaryTimeline,'entered']]){
  for(const row of timeline.withheld.filter(row=>row.side===side))status[row.level][key]={
   status:'withheld',reason:row.reason,local:row.local,
  };
  for(const group of timeline.groups.filter(row=>row.side===side)){
   const time=Date.parse(group.utc),inside=time>a&&time<=b;
   for(const event of group.events){
    status[event.level][key]={status:inside?'in-interval':'outside-interval',utc:group.utc};
    if(!inside)continue;
    const stamp=events.get(time)??{utc:group.utc,events:new Map()};
    const index=JSON.stringify([event.level,event.before?.pillar,event.after?.pillar]);
    const existing=stamp.events.get(index)??{...event,witnessedBy:[]};
    existing.witnessedBy.push(key);stamp.events.set(index,existing);events.set(time,stamp);
   }
  }
 }
 return {scope:'endpoint-adjacent-only',status,daeunCoverageEdges:knownDaeunCoverageEdges(first,second,a,b),groups:[...events.entries()].sort(([a],[b])=>a-b)
  .map(([,value])=>({utc:value.utc,events:[...value.events.values()]}))};
}


// Unlike endpoint-adjacent events, scan the short intervening span itself.
const MAX_ILUN_CUTOVER_HOURS=72;
function checkedIlunChangesBetween({reading,getCandidates},first,second){
 const start=Date.parse(first.observation.utc),end=Date.parse(second.observation.utc);
 const base={startUtc:first.observation.utc,endUtc:second.observation.utc,maxHours:MAX_ILUN_CUTOVER_HOURS};
 if(first.observation.timeMode!=='entered'||second.observation.timeMode!=='entered')
  return {...base,status:'withheld',reason:'observation-time-not-entered'};
 if(end-start>MAX_ILUN_CUTOVER_HOURS*3600000)
  return {...base,status:'withheld',reason:'span-too-long'};
 const clock={zone:first.observation.zone,dayRule:first.observation.dayRule};
 const boundaryDates=[start,end].map(ms=>civilClockAt(ms,clock.zone).date);
 if(boundaryDates.some(date=>date<'1901-01-01'||date>'2099-12-31'))
  return {...base,status:'withheld',reason:'civil-date-out-of-range'};
 const pillarAt=ms=>ilunPillarAtInstant(ms,clock).pillar;
 const startPillar=pillarAt(start),endPillar=pillarAt(end);
 if(startPillar!==first.layers.ilun.pillar?.pillar||endPillar!==second.layers.ilun.pillar?.pillar)
  return {...base,status:'withheld',reason:'observation-evidence-disagrees'};
 const events=observedIlunCutovers(clock,start,end).map(mark=>{
  const t=Date.parse(mark.utc);
  return {...mark,before:pillarAt(t-1),after:pillarAt(t)};
 });
 const continuous=events.every((event,i)=>event.before===(events[i-1]?.after??startPillar))&&
  (events.at(-1)?.after??startPillar)===endPillar;
 if(!continuous)return {...base,status:'withheld',reason:'interval-evidence-disagrees'};
 const boundaries=[start,...events.map(({utc})=>Date.parse(utc)),end];
 const trace=timingRoleTrace(reading,ilunPillarAtInstant(start,clock));
 const compact=role=>role?{id:role.id,label:role.label,stem:role.target.stem}:null;
 const checkedPillars=new Map();
 const segments=boundaries.slice(0,-1).flatMap((from,i)=>{
  const to=boundaries[i+1];
  if(to<=from)return [];
  const pillar=ilunPillarAtInstant(from,clock);
  const {visible,principal}=timingRoleTrace(reading,pillar);
  const startUtc=new Date(from).toISOString();
  checkedPillars.set(startUtc,pillar);
  return [{startUtc,endExclusiveUtc:new Date(to).toISOString(),elapsedMs:to-from,
   pillar:pillar.pillar,visible:compact(visible),principal:compact(principal)}];
 });
 const conditionalRoles=[];
 if(!trace.dayStem&&trace.status==='ambiguous-day-stem'&&segments.length){
  const charts=getCandidates()??[];
  const known=reading.candidateAgreement?.signs;
  const complete=charts.length&&charts.every(candidate=>positions.every(position=>axes.every(axis=>{
   const expected=known?.[position]?.[axis]?.value;
   return !expected||candidate[position]?.[axis]===expected;
  })));
  if(complete){
   const alternatives=[...new Set(charts.map(row=>row.day?.stem).filter(Boolean))];
   // One feasible natal stem is held fixed along the entire elapsed path.
   // No option becomes a confirmed role, and spans are not reweighted.
   if(alternatives.length>1)for(const dayStem of alternatives){
    const assumed={pillars:{day:{stem:dayStem}}};
    const periods=segments.map(({startUtc})=>{
     const {visible,principal}=timingRoleTrace(assumed,checkedPillars.get(startUtc));
     return {startUtc,visible:compact(visible),principal:compact(principal)};
    });
    conditionalRoles.push({dayStem,periods});
   }
  }
 }
 return {...base,status:'checked',startPillar,endPillar,events,
  occupied:{dayStem:trace.dayStem,roleStatus:trace.status,segments,
   ...(conditionalRoles.length?{conditionalRoles}:{})}};
}

// Follow exact solar-month edges, keeping personal interpretation outside
// the calendar verification shared with Relationship.
function checkedSolarPathBetween({reading},first,second){
 const levels=['seun','wolun'];
 const endpoint=observation=>Object.fromEntries(levels.map(level=>[level,observation.layers[level].pillar?.pillar]));
 const path=checkedSolarInterval(solarTimingAtInstant,{
  startUtc:first.observation.utc,endUtc:second.observation.utc,
  entered:first.observation.timeMode==='entered'&&second.observation.timeMode==='entered',
  firstPillars:endpoint(first),lastPillars:endpoint(second),
 });
 if(path.status!=='checked')return path;
 const compact=role=>role?{id:role.id,label:role.label,stem:role.target.stem}:null;
 const mini=row=>({seun:row.seun.pillar.pillar,wolun:row.wolun.pillar.pillar});
 return {...path,spans:path.spans.map(({periods,...span})=>({...span,pillars:mini(periods),
  roles:Object.fromEntries(levels.map(level=>{
   const {dayStem,visible,principal}=timingRoleTrace(reading,periods[level].pillar);
   return [level,{dayStem,visible:compact(visible),principal:compact(principal)}];
  }))})),events:path.events.map(({utc,before,after,changed})=>({
   utc,before:mini(before),after:mini(after),changed,transitions:Object.fromEntries(changed.map(level=>{
    const roles=periodRoleTransition(reading,before[level].pillar,after[level].pillar);
    return [level,{roles,outlook:timingOutlookBoundaryFor(roles)}];
   })),
  }))};
}

/** Replay one exact modeled decade sequence, not the numbered study reference. */
function verifiedDaeunPathBetween({reading,direction},first,second){
 if(first.observation.timeMode!=='entered'||second.observation.timeMode!=='entered')return null;
 const left=first.layers.daeun.observationPeriod,right=second.layers.daeun.observationPeriod;
 const birthMs=Date.parse(reading.birthClock?.utc),from=Date.parse(first.observation.utc),to=Date.parse(second.observation.utc);
 if(!direction||!Number.isFinite(birthMs)||!(to>from)||left?.status!=='active'||right?.status!=='active'||right.order<left.order)return null;
 const periods=reading.daeun.periods.slice(left.order-1,right.order);
 if(periods.length!==right.order-left.order+1)return null;
 const modelAt=instant=>daeunPeriodAtInstant(reading.daeun,birthMs,instant);
 const same=(observed,expected)=>observed?.status==='active'&&observed.order===expected.order&&observed.pillar.pillar===expected.pillar;
 const compact=role=>role?{id:role.id,label:role.label,stem:role.target.stem}:null;
 const spans=[],boundaries=[];
 let previous=null;
 for(const [i,period] of periods.entries()){
  const order=left.order+i;
  if(period.order!==order||!period.pillar?.pillar||!Number.isFinite(period.startsAtAgeYears))return null;
  const bounds=daeunReferenceBounds(reading.daeun,period);
  if(bounds?.kind!=='modeled-age'||!Number.isFinite(bounds.endAgeYearsExclusive))return null;
  const window=modeledDaeunCalendarWindow({status:'active',order,...bounds},birthMs,Date.parse(reading.daeun?.boundary?.utc));
  const a=Date.parse(window.startUtc),b=Date.parse(window.endExclusiveUtc);
  if(!(a<b))return null;
  const current={order,pillar:period.pillar.pillar};
  if(i===0&&(!same(left,current)||window.startUtc!==first.layers.daeun.observationWindow?.startUtc||
    !(from>=a&&from<b)))return null;
  if(i===periods.length-1&&(!same(right,current)||window.startUtc!==second.layers.daeun.observationWindow?.startUtc||
    !(to>=a&&to<b)))return null;
  if(previous){
   if(previous.end!==a||a<=from||a>to||!same(modelAt(a-1),previous)||!same(modelAt(a),current))return null;
   const roleTransition=periodRoleTransition(reading,previous.periodPillar,period.pillar);
   boundaries.push({utc:window.startUtc,before:{order:previous.order,pillar:previous.pillar},after:current,
    roleTransition,outlookTransition:timingOutlookBoundaryFor(roleTransition)});
  }
  const start=Math.max(a,from),end=Math.min(b,to);
  if(start<end){
   const {dayStem,visible,principal}=timingRoleTrace(reading,period.pillar);
   spans.push({...current,startUtc:new Date(start).toISOString(),endExclusiveUtc:new Date(end).toISOString(),
    elapsedMs:end-start,roles:{dayStem,visible:compact(visible),principal:compact(principal)}});
  }
  previous={...current,end:b,periodPillar:period.pillar};
 }
 if(spans.reduce((sum,row)=>sum+row.elapsedMs,0)!==to-from)return null;
 return {status:'checked',direction,startUtc:first.observation.utc,endUtc:second.observation.utc,boundaries,spans};
}

/** Keep the solar clock across either exact edge of modeled Daeun coverage.
 * Attach decade roles only where the active period is independently verified. */
function edgeDaeunTimingPath({reading,direction},first,second,solar){
 if(!direction||solar?.status!=='checked'||first.observation.timeMode!=='entered'||second.observation.timeMode!=='entered')return null;
 const left=first.layers.daeun,right=second.layers.daeun;
 const entering=left.coverageEdge?.kind==='first-start'&&left.observationPeriod?.status==='before-first';
 const exiting=right.coverageEdge?.kind==='coverage-end'&&right.observationPeriod?.status==='after-coverage';
 if(entering===exiting)return null;
 const edge=entering?left.coverageEdge:right.coverageEdge;
 const {observationPeriod:active,observationWindow:window}=entering?right:left;
 if(active?.status!=='active'||active.order!==(entering?1:reading.daeun.periods.length)||
  (entering?window?.startUtc:window?.endExclusiveUtc)!==edge.utc)return null;
 const birth=Date.parse(reading.birthClock?.utc),from=Date.parse(solar.startUtc),to=Date.parse(solar.endUtc),split=Date.parse(edge.utc);
 if(!Number.isFinite(birth)||!(from<split&&split<to)||
  !(entering?to<Date.parse(window.endExclusiveUtc):from>=Date.parse(window.startUtc)))return null;
 const modelAt=ms=>daeunPeriodAtInstant(reading.daeun,birth,ms);
 const [firstChecked,lastChecked]=entering?[split,to-1]:[from,split-1];
 if(modelAt(entering?split-1:split).status!==(entering?'before-first':'after-coverage')||
  [modelAt(firstChecked),modelAt(lastChecked)].some(x=>
   x.status!=='active'||x.order!==active.order||x.pillar.pillar!==active.pillar.pillar))return null;
 const {dayStem,visible,principal}=timingRoleTrace(reading,active.pillar);
 if(!dayStem||!visible||!principal)return null;
 const compact=x=>({id:x.id,label:x.label,stem:x.target.stem});
 const {startUtc,endUtc}=solar;
 const earlier={startUtc,endExclusiveUtc:edge.utc,elapsedMs:split-from};
 const later={startUtc:edge.utc,endExclusiveUtc:endUtc,elapsedMs:to-split};
 const checked={order:active.order,pillar:active.pillar.pillar,roles:{dayStem,visible:compact(visible),principal:compact(principal)}};
 const unchecked={order:null,pillar:null,roles:undefined};
 const coverage={startUtc,endUtc,boundaries:[{utc:edge.utc}],spans:[
  {...earlier,...(entering?unchecked:checked)},{...later,...(entering?checked:unchecked)},
 ]};
 const aligned=jointLongTimingPath(coverage,solar);
 const coverageMetadata=entering?{firstDaeunEntryUtc:edge.utc}:{lastDaeunCoverageUtc:edge.utc};
 return aligned?{...aligned,coverageMetadata}:null;
}

/** Intersect verified UTC paths. A solar cutover does not create a Daeun
 * change; a decade cutover does not create a new solar period. */
function jointLongTimingPath(daeun,solar,{includeHeld=false}={}){
 if(!daeun||(!includeHeld&&!daeun.boundaries.length)||solar?.status!=='checked'||
  daeun.startUtc!==solar.startUtc||daeun.endUtc!==solar.endUtc)return null;
 const spans=[],events=[];
 let i=0,j=0;
 while(i<daeun.spans.length&&j<solar.spans.length){
  const a=daeun.spans[i],b=solar.spans[j];
  const aEnd=Date.parse(a.endExclusiveUtc),bEnd=Date.parse(b.endExclusiveUtc);
  const lo=Math.max(Date.parse(a.startUtc),Date.parse(b.startUtc)),hi=Math.min(aEnd,bEnd);
  if(!(hi>lo))return null;
  spans.push({startUtc:new Date(lo).toISOString(),endExclusiveUtc:new Date(hi).toISOString(),elapsedMs:hi-lo,
   daeun:{order:a.order,pillar:a.pillar},seun:b.pillars.seun,wolun:b.pillars.wolun,
   roles:{daeun:a.roles,...b.roles}});
  if(aEnd<=bEnd)i++;
  if(bEnd<=aEnd)j++;
 }
 if(i!==daeun.spans.length||j!==solar.spans.length||spans[0]?.startUtc!==daeun.startUtc||
  spans.at(-1)?.endExclusiveUtc!==daeun.endUtc||spans.some((row,k)=>k>0&&row.startUtc!==spans[k-1].endExclusiveUtc))return null;
 const changed=new Map();
 for(const e of daeun.boundaries)changed.set(e.utc,['daeun']);
 for(const e of solar.events)changed.set(e.utc,[...(changed.get(e.utc)??[]),...e.changed]);
 for(const [utc,levels] of [...changed].sort(([a],[b])=>Date.parse(a)-Date.parse(b))){
  const before=spans.find(x=>x.endExclusiveUtc===utc);
  const after=spans.find(x=>x.startUtc===utc);
  if(!before||(!after&&utc!==daeun.endUtc))return null;
  events.push({utc,levels,terminal:!after});
 }
 return {startUtc:daeun.startUtc,endUtc:daeun.endUtc,spans,events};
}

/** Align a short, verified Ilun path to the actual running long periods.
 * The numbered Daeun study reference is not calendar coverage. */
function jointPersonalTimingPath(daeun,solar,ilun){
 if(ilun?.status!=='checked'||!ilun.occupied.dayStem||
  (!ilun.events.length&&!daeun?.boundaries.length&&!solar?.events?.length))return null;
 const longer=jointLongTimingPath(daeun,solar,{includeHeld:true});
 return alignDailyTimingPath(longer,ilun);
}

/** A branch may be checked inside one complete Day Stem case, without
 * becoming a globally confirmed birth sign. Never combine two birth cases. */
function conditionalQuestionEvidence(path,id,prepared,dayStem){
 const position=LIFE_QUESTIONS[id].anchor;
 const known=prepared.branchAnchors.known;
 const global=occupiedQuestionBranchEvidence(path,position,known);
 const base={...occupiedLifeQuestionEvidence(path,id),conditionalBranchEvidence:true};
 if(position!=='day'||global?.status!=='anchor-unconfirmed')return {...base,branchEvidence:global};
 const charts=(prepared.getCandidates()??[]).filter(row=>row.day?.stem===dayStem);
 const sign=charts[0]?.[position]?.branch;
 if(!sign||!charts.every(row=>row[position]?.branch===sign))return {...base,branchEvidence:global};
 return {...base,conditionalBranchAnchor:true,
  branchEvidence:occupiedQuestionBranchEvidence(path,position,[{position,sign}])};
}

/** Observe the same annual, monthly and daily clock under each feasible
 * natal Day Stem. No case is chosen, counted as more likely, or given Daeun. */
function conditionalShortTimingPath(solar,ilun,prepared){
 if(solar?.status!=='checked'||ilun?.status!=='checked'||
    ilun.occupied.roleStatus!=='ambiguous-day-stem'||!ilun.occupied.conditionalRoles?.length)return null;
 const held=solar.events.length===0&&ilun.events.length===0;
 if(held&&(solar.spans.length!==1||ilun.occupied.segments.length!==1))return null;
 const compact=role=>role?{id:role.id,label:role.label,stem:role.target.stem}:null;
 const alternatives=[];
 for(const {dayStem,periods} of ilun.occupied.conditionalRoles){
  const chart={pillars:{day:{stem:dayStem}}};
  const frame={...solar,events:solar.events.map(({utc,changed:levels})=>({utc,levels})),spans:solar.spans.map(span=>{
   const roles=Object.fromEntries(Object.entries(span.pillars).map(([level,pillar])=>{
    const [stem,branch]=pillar.split(' ');
    const {visible,principal}=timingRoleTrace(chart,{stem,branch});
    return [level,{dayStem,visible:compact(visible),principal:compact(principal)}];
   }));
   return {...span,...span.pillars,roles};
  })};
  const daily={...ilun,occupied:{dayStem,segments:ilun.occupied.segments.map((span,i)=>{
   const data=periods[i];
   if(!data||data.startUtc!==span.startUtc)return null;
   return {...span,visible:data.visible,principal:data.principal};
  })}};
  if(daily.occupied.segments.some(row=>!row)||
     frame.spans.some(row=>Object.values(row.roles).some(roles=>!roles.visible||!roles.principal)))return null;
  const path=alignDailyTimingPath(frame,daily);
  if(!path)return null;
  alternatives.push({dayStem,spans:path.spans,questions:Object.keys(LIFE_QUESTIONS).map(id=>conditionalQuestionEvidence(path,id,prepared,dayStem))});
 }
 return {startUtc:solar.startUtc,endUtc:solar.endUtc,scope:'without-daeun',alternatives,...(held?{held:true}:{})};
}

/** Only compare verified solar windows with each complete civil-clock Day Stem candidate.
 * The long comparison supplies neither Daeun nor Ilun. */
function calendarPathsForRootCases(solar,ilun,charts,conditional){
 if(!charts?.length||solar?.status!=='checked'||ilun?.status!=='checked')return null;
 const borrowed=new Map((conditional?.alternatives??[]).map(a=>[a.dayStem,{startUtc:conditional.startUtc,endUtc:conditional.endUtc,spans:a.spans}]));
 const knownStem=ilun.occupied.dayStem;
 if(knownStem&&!borrowed.size){
  const solarFrame={...solar,events:solar.events.map(({utc,changed:levels})=>({utc,levels}))};
  const common=alignDailyTimingPath(solarFrame,ilun);
  if(common)borrowed.set(knownStem,common);
 }
 return charts.every(c=>borrowed.has(c.day?.stem))?borrowed:null;
}

function conditionalLongSolarTimingPath(solar,ilun,prepared){
 if(solar?.status!=='checked'||!solar.spans.length||ilun?.reason!=='span-too-long')return null;
 const {reading,getCandidates}=prepared,agreement=reading.candidateAgreement?.signs;
 if(reading.pillars?.day?.stem||agreement?.day.stem.value)return null;
 const charts=getCandidates()??[];
 if(!charts.length||!charts.every(candidate=>candidate.day?.stem&&positions.every(position=>axes.every(axis=>{
  const known=agreement?.[position]?.[axis]?.value;
  return !known||candidate[position]?.[axis]===known;
 }))))return null;
 const dayStems=[...new Set(charts.map(chart=>chart.day.stem))];
 if(dayStems.length<2)return null;
 const compact=role=>role?{id:role.id,label:role.label,stem:role.target.stem}:null;
 const alternatives=[];
 for(const dayStem of dayStems){
  const assumed={pillars:{day:{stem:dayStem}}};
  const spans=solar.spans.map(span=>{
   const roles=Object.fromEntries(['seun','wolun'].map(level=>{
    const [stem,branch]=span.pillars[level].split(' ');
    const {visible,principal}=timingRoleTrace(assumed,{stem,branch});
    return [level,{dayStem,visible:compact(visible),principal:compact(principal)}];
   }));
   return {...span,roles};
  });
  if(spans.some(r=>Object.values(r.roles).some(v=>!v.visible||!v.principal)))return null;
  const path={startUtc:solar.startUtc,endUtc:solar.endUtc,spans};
  alternatives.push({dayStem,spans,questions:Object.keys(LIFE_QUESTIONS).map(id=>conditionalQuestionEvidence(path,id,prepared,dayStem))});
 }
 return {startUtc:solar.startUtc,endUtc:solar.endUtc,scope:'solar-only',alternatives};
}

function alignDailyTimingPath(longer,ilun){
 if(!longer||longer.startUtc!==ilun.startUtc||longer.endUtc!==ilun.endUtc)return null;
 const daily=ilun.occupied.segments,spans=[];
 let i=0,j=0;
 while(i<longer.spans.length&&j<daily.length){
  const long=longer.spans[i],day=daily[j];
  const finishLong=Date.parse(long.endExclusiveUtc),finishDay=Date.parse(day.endExclusiveUtc);
  const from=Math.max(Date.parse(long.startUtc),Date.parse(day.startUtc)),to=Math.min(finishLong,finishDay);
  if(!(to>from))return null;
  spans.push({...long,startUtc:new Date(from).toISOString(),endExclusiveUtc:new Date(to).toISOString(),elapsedMs:to-from,
   ilun:day.pillar,roles:{...long.roles,ilun:{dayStem:ilun.occupied.dayStem,visible:day.visible,principal:day.principal}}});
  if(finishLong<=finishDay)i++;
  if(finishDay<=finishLong)j++;
 }
 if(i!==longer.spans.length||j!==daily.length||spans[0]?.startUtc!==longer.startUtc||
  spans.at(-1)?.endExclusiveUtc!==longer.endUtc||
  spans.some((row,index)=>index>0&&row.startUtc!==spans[index-1].endExclusiveUtc))return null;
 const changes=new Map(longer.events.map(({utc,levels})=>[utc,[...levels]]));
 for(const {utc} of ilun.events)changes.set(utc,[...(changes.get(utc)??[]),'ilun']);
 const events=[];
 for(const [utc,levels] of [...changes].sort(([a],[b])=>Date.parse(a)-Date.parse(b))){
  const before=spans.find(span=>span.endExclusiveUtc===utc),after=spans.find(span=>span.startUtc===utc);
  if(!before||(!after&&utc!==longer.endUtc))return null;
  events.push({utc,levels,terminal:!after});
 }
 return {startUtc:longer.startUtc,endUtc:longer.endUtc,spans,events};
}

function personalStructuralChanges(first,second,omitted){
 const horizons=['daeun','seun','wolun','ilun'];
 const seens={before:first.outlook.at,after:second.outlook.at};
 const coverage=Object.fromEntries(Object.entries(seens).map(([side,view])=>[
  side,{checked:horizons.filter(level=>view[level].structure&&!omitted.includes(level)),withheld:horizons.filter(level=>!view[level].structure&&!omitted.includes(level))},
 ]));
 const groups=new Map();
 for(const [side,view] of Object.entries(seens))for(const level of horizons){
  const summary=view[level].structure;
  if(!summary)continue;
  for(const lane of ['coordination','adjustment','other'])for(const r of summary[lane]){
   if(r.category!=='structural-relation')continue;
   const key=JSON.stringify([r.position,r.axis,r.natal,r.id]);
   const group=groups.get(key)??{id:r.id,label:r.label,position:r.position,axis:r.axis,natal:r.natal,lane,before:[],after:[]};
   group[side].push({level,observed:r.observed});groups.set(key,group);
  }
 }
 const results=[...groups.values()].map(group=>{
  const {before,after}=group;
  const atSide=(list,level)=>list.find(row=>row.level===level);
  const byLevel=Object.fromEntries(horizons.map(level=>{
   const a=atSide(before,level),b=atSide(after,level);
   const checked=coverage.before.checked.includes(level)&&coverage.after.checked.includes(level);
   const status=omitted.includes(level)?'not-selected':!checked?'unchecked':
    a&&b?(a.observed===b.observed?'same-sign-pair':'same-rule-different-sign'):
    a?'only-before':b?'only-after':'no-match-in-checked-periods';
   return [level,{status,before:a?.observed??null,after:b?.observed??null}];
  }));
  const exactKey=item=>JSON.stringify([item.level,item.observed]);
  const left=new Set(before.map(exactKey)),right=new Set(after.map(exactKey));
  const previousSigns=new Set(before.map(item=>item.observed)),nextSigns=new Set(after.map(item=>item.observed));
  const sameSignsDifferentLevels=[...previousSigns].filter(sign=>nextSigns.has(sign)).flatMap(observed=>{
   const from=before.filter(item=>item.observed===observed).map(item=>item.level);
   const to=after.filter(item=>item.observed===observed).map(item=>item.level);
   return from.join(':')===to.join(':')?[]:[{
    observed,lost:from.filter(level=>!to.includes(level)&&coverage.after.checked.includes(level)),
    gained:to.filter(level=>!from.includes(level)&&coverage.before.checked.includes(level)),
    unknownBefore:to.filter(level=>coverage.before.withheld.includes(level)),
    unknownAfter:from.filter(level=>coverage.after.withheld.includes(level)),
   }];
  });
  const exactRemovals=before.filter(item=>!right.has(exactKey(item))&&coverage.after.checked.includes(item.level));
  const exactAdditions=after.filter(item=>!left.has(exactKey(item))&&coverage.before.checked.includes(item.level));
  const state=before.length&&after.length?(exactRemovals.length||exactAdditions.length?'retained-with-different-basis':
   Object.values(byLevel).some(row=>row.status==='unchecked')?'retained-partial':'retained'):
   before.length?(coverage.after.withheld.length?'checked-before-other-side-partial':'only-before'):
   coverage.before.withheld.length?'checked-after-other-side-partial':'only-after';
  return {...group,state,byLevel,sameSignsDifferentLevels};
 });
 const uncheckedBirth=[];
 for(const [position,parts] of Object.entries(first.layers.ilun.positions))for(const [axis,row] of Object.entries(parts)){
  if(['unknown','ambiguous'].includes(row.status))uncheckedBirth.push({position,axis,status:row.status});
 }
 return {coverage,omitted,uncheckedBirth,groups:results};
}


const unmodeledTimingPeriodStates=new Set(['before-birth','before-first','after-coverage']);

/** Period availability depends on a computed pillar, not on the separate
 * availability of a confirmed natal Day Stem for interpretation. */
function observationPeriodCoverage(view){
 if(view.pillar)return {state:'available',reason:null};
 return {state:unmodeledTimingPeriodStates.has(view.status)?'outside-modeled-period':
  view.status==='not-selected'?'not-selected':'unresolved',reason:view.status};
}

function compareKnownBranchRoutesAcrossClocks(prepared,before,after){
 const first=before.longFlow.observedBranchRoutes;
 const second=after.longFlow.observedBranchRoutes;
 if(first?.status!=='checked'||second?.status!=='checked')return {status:'withheld',groups:[]};
 const {reading,branchAnchors:{known,unsettled},getCandidates}=prepared;
 const candidates=unsettled.length?(getCandidates()??[]):[reading.pillars];
 return compareObservedBranchRoutes(known,candidates,first.available,second.available);
}

/** Compare two actual clocks against the same input chart. Each slot remains
 * attached to its one period. A missing slot is not evidence of disappearance.
 */
export function comparePersonalTimingObservations(birth,first,second,{direction='',order=null}={}){
 const profile=PERSONAL_TIMING_COMPARISON_PROFILE;
 if(!first?.date)throw RangeError('Choose an observation date.');
 const prepared=prepareTimingBirth(birth,direction,order);
 const a=analyzePreparedTimingLayers(prepared,first);
 const b=analyzePreparedTimingLayers(prepared,second);
 if(a.observation.zone!==b.observation.zone)throw RangeError('Use one observation time zone for this timing comparison.');
 if(Date.parse(a.observation.utc)>Date.parse(b.observation.utc))throw RangeError('The second observation cannot precede the first.');
 const horizons=['daeun','seun','wolun','ilun'];
 const slotNames=['visible','principal'];
 const index=layer=>Object.fromEntries(layer.emphases.flatMap(theme=>theme.basis.map(item=>[
  item.slot,{themeId:theme.id,themeLabel:theme.label,...item},
 ])));
 const layers=Object.fromEntries(horizons.map(level=>{
  const before=a.outlook.at[level],after=b.outlook.at[level];
  const left=index(before),right=index(after);
  const periodStatus=before.pillar&&after.pillar?(before.pillar.pillar===after.pillar.pillar?'same-signs':'changed-signs'):'withheld';
  const slots=Object.fromEntries(slotNames.map(slot=>{
   const d=left[slot]??null,e=right[slot]??null;
   const status=!d||!e?'withheld':d.roleId===e.roleId?'same-role':
    d.themeId===e.themeId?'same-theme-new-role':'different-theme';
   return [slot,{status,before:d,after:e}];
  }));
  const intervalStatus=before.bounds&&after.bounds?
   (JSON.stringify(before.bounds)===JSON.stringify(after.bounds)?'same-window':'different-windows'):'withheld';
  const periodCoverage={before:observationPeriodCoverage(before),after:observationPeriodCoverage(after)};
  return [level,{periodStatus,intervalStatus,beforePillar:before.pillar?.pillar??null,
   afterPillar:after.pillar?.pillar??null,beforeStatus:before.status,afterStatus:after.status,periodCoverage,slots}];
 }));
 const mapFor=side=>{
  const byTheme=new Map();
  for(const level of horizons)for(const slot of slotNames){
   const evidence=layers[level].slots[slot][side];
   if(!evidence)continue;
   const list=byTheme.get(evidence.themeId)??[];
   list.push({level,slot,...evidence});byTheme.set(evidence.themeId,list);
  }
  return byTheme;
 };
 const left=mapFor('before'),right=mapFor('after');
 const omitted=horizons.filter(level=>['before','after'].every(side=>layers[level].periodCoverage[side].state==='not-selected'));
 const scope=horizons.filter(level=>!omitted.includes(level));
 const unresolvedFor=side=>scope.filter(level=>slotNames.some(slot=>!layers[level].slots[slot][side]));
 const themeCoverage={scope,omitted,unresolved:{before:unresolvedFor('before'),after:unresolvedFor('after')}};
 const absenceAt=(side,extra)=>themeCoverage.unresolved[side].length?extra:
  side==='before'?(omitted.length?'only-after-in-scope':'only-after'):(omitted.length?'only-before-in-scope':'only-before');
 const themes=[...new Set([...left.keys(),...right.keys()])].map(id=>{
  const first=left.get(id)??[],second=right.get(id)??[];
  const key=({level,slot,roleId,dayStem,observedStem})=>[level,slot,roleId,dayStem,observedStem].join(':');
  const earlier=new Set(first.map(key)),later=new Set(second.map(key));
  const removed=first.filter(item=>!later.has(key(item))&&layers[item.level].slots[item.slot].after);
  const added=second.filter(item=>!earlier.has(key(item))&&layers[item.level].slots[item.slot].before);
  const withheld=first.some(item=>!layers[item.level].slots[item.slot].after)||second.some(item=>!layers[item.level].slots[item.slot].before);
  const status=first.length&&second.length?(removed.length||added.length?'retained-basis-changed':withheld?'retained-partial':'retained'):
   first.length?absenceAt('after','seen-before-other-side-partial'):
   absenceAt('before','seen-after-other-side-partial');
  return {id,label:(first[0]??second[0]).themeLabel,status,before:first,after:second,removed,added};
 });
 const daeunPathBetween=verifiedDaeunPathBetween(prepared,a,b);
 const solarPathBetween=checkedSolarPathBetween(prepared,a,b);
 const ilunBetween=checkedIlunChangesBetween(prepared,a,b);
 const jointPersonalPath=jointPersonalTimingPath(daeunPathBetween,solarPathBetween,ilunBetween);
 const daeunCoverageEdgePath=edgeDaeunTimingPath(prepared,a,b,solarPathBetween);
 const daeunCoverageEdgeDaily=daeunCoverageEdgePath&&ilunBetween?.status==='checked'&&ilunBetween.occupied.dayStem?
  alignDailyTimingPath(daeunCoverageEdgePath,ilunBetween):null;
 const verifiedSolarRoles=solarPathBetween?.status==='checked'&&solarPathBetween.spans.length&&
  solarPathBetween.spans.every(span=>span.roles.seun?.dayStem&&span.roles.wolun?.dayStem);
 // The shorter question can use the verified daily series and solar roles
 // without claiming that the four-period calendar path exists.
 const withoutDaeun=!jointPersonalPath&&!daeunPathBetween&&verifiedSolarRoles&&
  ilunBetween?.status==='checked'&&ilunBetween.occupied.dayStem&&(solarPathBetween.events.length||ilunBetween.events.length)?
  alignDailyTimingPath({...solarPathBetween,events:solarPathBetween.events.map(({utc,changed:levels})=>({utc,levels}))},ilunBetween):null;
 // An interval with no modeled cutover can still hold known roles. Keep
 // this separate from the transition path so it cannot invent a cutover.
 const heldQuestions=!jointPersonalPath&&!withoutDaeun&&verifiedSolarRoles&&
  solarPathBetween.spans.length===1&&!solarPathBetween.events.length&&
  ilunBetween?.status==='checked'&&!ilunBetween.events.length&&
  ilunBetween.occupied.dayStem&&ilunBetween.occupied.segments.length===1&&
  (!daeunPathBetween||(!daeunPathBetween.boundaries.length&&daeunPathBetween.spans.length===1))?
  alignDailyTimingPath(daeunPathBetween?jointLongTimingPath(daeunPathBetween,solarPathBetween,{includeHeld:true}):
   {...solarPathBetween,events:[]},ilunBetween):null;
 // A long comparison cannot claim daily evidence. A separately proved long
 // path can still carry the known decade, annual and monthly role evidence.
 const longQuestionPath=ilunBetween?.reason==='span-too-long'?
  (jointLongTimingPath(daeunPathBetween,solarPathBetween,{includeHeld:true})??daeunCoverageEdgePath):null;
 // A skipped or unavailable decade need not hide a separately verified solar
 // path with a confirmed Day Stem. Do not fill missing role slots with zeros.
 const solarQuestionPath=!longQuestionPath&&ilunBetween?.reason==='span-too-long'&&
  verifiedSolarRoles?solarPathBetween:null;
 const longerQuestionPath=longQuestionPath??solarQuestionPath;
 const occupiedLongLifeQuestions=longerQuestionPath?Object.keys(LIFE_QUESTIONS).map(id=>({
  ...occupiedLifeQuestionEvidence(longerQuestionPath,id),scope:longQuestionPath?'without-ilun':'solar-only',
  branchEvidence:occupiedQuestionBranchEvidence(longerQuestionPath,LIFE_QUESTIONS[id].anchor,prepared.branchAnchors.known),
  ...longQuestionPath?.coverageMetadata,
 })):[];
 const dailyActivationChange=compareDailySignals(a.dailyActivation,b.dailyActivation);
 if(dailyActivationChange.delta===null){
  const coverage=prepared.getDailyClockCoverage();
  if(coverage){
   const paired=dailyDetailsAcrossClocks(coverage,a.layers.ilun.pillar,b.layers.ilun.pillar,a.dailyActivation.checks,b.dailyActivation.checks,{includeWitnesses:true});
   if(paired.clockSensitivity)Object.assign(dailyActivationChange,paired);
  }
 }
 const conditionalUnavailable=prepared.input.birthTime?'recorded-birth-time':
  prepared.input.birthLongitude!=null&&prepared.input.birthLongitude!==''?'longitude-corrected-cases-not-checked':null;
 const conditionalShortTiming=conditionalShortTimingPath(solarPathBetween,ilunBetween,prepared);
 const candidateCharts=conditionalUnavailable?null:prepared.getCandidates();
 const perQuestionCases=conditionalUnavailable?null:compareIntegratedBirthCases(candidateCharts,a.layers,b.layers);
 const rootCasePaths=calendarPathsForRootCases(solarPathBetween,ilunBetween,candidateCharts,conditionalShortTiming);
 const shortQuestionPath=jointPersonalPath??daeunCoverageEdgeDaily??withoutDaeun??heldQuestions;
 const occupiedLifeQuestions=Object.keys(LIFE_QUESTIONS).map(id=>({
   ...occupiedLifeQuestionEvidence(shortQuestionPath,id),
   branchEvidence:occupiedQuestionBranchEvidence(shortQuestionPath,LIFE_QUESTIONS[id].anchor,prepared.branchAnchors.known),
   ...(daeunCoverageEdgeDaily?daeunCoverageEdgePath.coverageMetadata:
    withoutDaeun||(heldQuestions&&!daeunPathBetween)?{scope:'without-daeun'}:{}),
   ...(heldQuestions&&!daeunCoverageEdgeDaily?{held:true}:{}),
  }));
 const questionReadings=Object.fromEntries(integratedQuestionIds.map(id=>{
  const before=a.questionReadings[id],after=b.questionReadings[id];
  return [id,{before,after,changes:compareIntegratedQuestionReadings(before,after),
   conditional:perQuestionCases?.[id]??null,conditionalUnavailable,
   conditionalRootGroups:rootCasePaths?conditionalRootPatterns(candidateCharts,rootCasePaths,id):null,
   timeline:integratedQuestionTimeline(occupiedLifeQuestions.find(row=>row.id===id),before,shortQuestionPath?.spans)}];
 }));
 const comparison={profile,before:a.observation,after:b.observation,layers,themeCoverage,themes,
  questionReadings,careerReading:questionReadings['career-transition'],
  dailyActivationChange,lifeQuestionChanges:compareLifeQuestions(a.lifeQuestions,b.lifeQuestions,{
   compareEndpointPeriods:a.observation.timeMode==='entered'&&b.observation.timeMode==='entered',
  }),natalRoleChanges:compareTimingNatalRoleContexts(a.natalRoleContext,b.natalRoleContext),climateChanges:compareTimingClimateContexts(a.climateContext,b.climateContext),balanceChanges:compareTimingBalanceContexts(a.balanceContext,b.balanceContext),rootExposureChanges:{...comparePeriodRootExposure(a.rootExposure,b.rootExposure),beforeClockMode:a.observation.timeMode,afterClockMode:b.observation.timeMode},contextualRoleChanges:compareContextualRolePairs(a.natalRoleContext,b.natalRoleContext),branchGroupChanges:compareObservedTimingBranchGroups(a,b),structural:personalStructuralChanges(a,b,omitted),cutovers:knownPersonalCutoversBetween(a,b),
  branchRoutesAcrossObservations:compareKnownBranchRoutesAcrossClocks(prepared,a,b),
  daeunPathBetween,solarPathBetween,jointLongPath:jointLongTimingPath(daeunPathBetween,solarPathBetween),
  ilunBetween,jointPersonalPath,conditionalShortTiming,conditionalLongSolarTiming:conditionalLongSolarTimingPath(solarPathBetween,ilunBetween,prepared),occupiedLongLifeQuestions,occupiedLifeQuestions,
  changedHorizons:horizons.filter(level=>layers[level].periodStatus==='changed-signs'),
  uncheckedHorizons:horizons.filter(level=>layers[level].periodStatus==='withheld')};
 rememberTimingNamedRoleBasis(comparison,{...prepared,daeunCoverageEdgePath});return comparison;
}

function compareIntegratedBirthCases(candidates,first,second){
 const cases=(candidates??[]).map(pillars=>{
  const dayStem=pillars.day.stem;
  const hiddenByPillar=Object.fromEntries(positions.map(position=>[position,hiddenStemsFor(pillars[position].branch)]));
  const reading={pillars,hiddenStems:{profile:HIDDEN_STEM_PROFILE,
   branches:Object.fromEntries(positions.map(position=>[position,pillars[position].branch])),byPillar:hiddenByPillar},
   tenGods:{anchor:{stem:dayStem},byPillar:Object.fromEntries(positions.map(position=>{
    const p=pillars[position],principal=hiddenByPillar[position].find(row=>row.role==='principal');
    return [position,{visible:position==='day'?null:tenGodFor(dayStem,p.stem),
     principal:principal?{role:tenGodFor(dayStem,principal.stem)}:null}];
   }))}};
  const read=observations=>{
   const layers=Object.fromEntries(['seun','wolun','ilun'].map(level=>{
    const period=observations[level];
    if(!period?.pillar)return [level,period];
    return [level,{...period,positions:timingPeriodEvidenceFor(reading,period.pillar),
     roleTrace:timingRoleTrace(reading,period.pillar)}];
   }));
   return Object.fromEntries(integratedQuestionIds.map(id=>[id,
    integratedQuestionReading(reading,lifeQuestionAtObservation(layers,null,id),null,layers),
   ]));
  };
  return {before:read(first),after:read(second)};
 });
 return Object.fromEntries(integratedQuestionIds.map(id=>[id,
  summarizeQuestionBirthCases(cases.map(c=>({before:c.before[id],after:c.after[id]})),id),
 ]));
}

export const FEASIBLE_TIMING_ROLE_COMPARISON_PROFILE='jeong-conditional-timing-role-observations@1';

/** The two observations are evaluated against each actual feasible Day Stem,
 * without selecting a birth clock or pretending to confirm an active decade.
 */
export function compareFeasibleTimingRoleObservations(birth,first,second){
 const profile=FEASIBLE_TIMING_ROLE_COMPARISON_PROFILE;
 const natal=chart(birth);
 if(birth.birthTime||natal.pillars?.day?.stem||natal.candidateAgreement?.signs?.day?.stem?.value)
  return {profile,status:'confirmed-day-stem',charts:null,options:[]};
 const coverage=natalClockCoverageFor(birth);
 const stems=new Set(coverage.charts.map(candidate=>candidate.day.stem));
 const hinted=natal.candidateAgreement?.signs;
 const consistent=coverage.charts.every(candidate=>['year','month','day'].every(position=>['stem','branch'].every(axis=>{
  const known=hinted?.[position]?.[axis]?.value;
  return !known||candidate[position][axis]===known;
 })));
 if(!stems.size||!consistent)return {profile,status:'withheld',charts:null,options:[]};
 const dayRule=birth.dayRule??'midnight';
 const at=(input)=>timingAt({...input,zone:input?.zone||natal.zone,dayRule,allowPartialSolarRange:true});
 const a=at(first),b=at(second);
 if(a.zone!==b.zone)throw RangeError('Use one observation time zone for this timing comparison.');
 if(Date.parse(a.observationUtc)>Date.parse(b.observationUtc))throw RangeError('The second observation cannot precede the first.');
 const levels=['seun','wolun','ilun'];
 const calc=(clock,stem)=>Object.fromEntries(levels.map(level=>{
  const p=clock[level]?.pillar;
  const view=p?timingOutlookForLayer(level,{status:'at-observation',pillar:p,roleTrace:timingRoleTrace({pillars:{day:{stem}}},p)}):null;
  return [level,view?.emphases??null];
 }));
 const options=[...stems].map(dayStem=>{
  const before=calc(a,dayStem),after=calc(b,dayStem);
  return {dayStem,before,after,changes:Object.fromEntries(levels.map(level=>{
   if(!before[level]||!after[level])return [level,null];
   const summary=(source)=>Object.fromEntries(source.flatMap(theme=>theme.basis.map(piece=>[piece.slot,piece.roleId])));
   const x=summary(before[level]),y=summary(after[level]);
   return [level,['visible','principal'].filter(slot=>x[slot]&&y[slot]&&x[slot]!==y[slot])];
  }))};
 });
 return {profile,status:'conditional',charts:coverage.charts.length,clockBasis:coverage.clockBasis,options,
  coverage:{daeun:'birth-time-required',before:a.observationUtc,after:b.observationUtc}};
}

export {conditionalGroupPatternCoverage} from './timing-conditional-group-coverage.mjs';
