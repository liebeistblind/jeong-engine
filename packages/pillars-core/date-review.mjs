export {occupiedGroupNecessityFor} from './date-occupied-group-necessity.mjs';
import {compareOccupiedDateDualContacts,compareConditionalDateDualContacts,compareConditionalDateStemSwaps} from './date-window-dual-contacts.mjs';
import {compareOccupiedDateRuleDurations,compareEqualCheckedDateRuleOffsets,compareUnequalCheckedDateRuleOffsets,DATE_WINDOW_LEVELS} from './date-occupied-rule-duration.mjs';
import {pairedRuleDuration,pairedRuleWindowShares} from './date-paired-rule-duration.mjs';
import {exactDateDurationShareContrast} from './date-rule-window-fractions.mjs';
import {dateBalanceCollector} from './date-balance-routes.mjs';
import {bindOccupiedPhysicalBasis,occupiedRootExposure} from './date-root-exposure.mjs';
import {createOccupiedGroupCollector} from './date-occupied-group-collector.mjs';
import {timingNatalRoleContextFor} from './timing-natal-role-context.mjs';
import {ilunPillarAtInstant,solarTimingAtInstant} from './index.mjs';
import {birthSolarMinuteBoundary,chart,civilClockAt,natalClockCoverageFor,natalBalanceRoutesFor,natalRootExposureFor,readCivil,timingAt,utcOptions,ZONES} from './index.mjs';
import {natalInteractionRulesFor} from './natal-interactions.mjs';
import {timingPeriodEvidenceFor,timingRoleTrace} from './timing-analysis.mjs';
import {timingOutlookForLayer} from './timing-outlook.mjs';
import {currentDaeun} from './current-calendar-periods.mjs';
import {checkedDateDaeunWindow,dateDaeunMinuteModel,dateDaeunMinuteSensitivity} from './date-daeun-window.mjs';

import {datePlanFor,assessDateFit,dateFitAtClock,dateFitForDuration,dateFitForWindowDates,checklistForDatePurpose,dateDurationThreshold} from './date-plan.mjs';

import {resolvePlannerReadyClock,dateFitForClockReadiness,dateReadyThreshold} from './date-ready-clock.mjs';

import {dateWindowEnd,compareDateWindow,occupiedDateExtent} from './date-window.mjs';
import {viewerEndFits,viewerEndWindowFor,viewerStartFits,viewerStartWindowFor} from './viewer-start-window.mjs';

export const DATE_REVIEW_PROFILE='jeong-candidate-dates@4';
const DAY=86400000;
export const MAX_CANDIDATE_DATES=14;
const purposes=Object.freeze({
 conversation:Object.freeze({label:'A planned conversation',question:'What time gives everyone enough privacy, time to talk and room to say no?'}),
 meeting:Object.freeze({label:'A group meeting',question:'Check shared availability, travel and preparation time before choosing a date.'}),
 project:Object.freeze({label:'A flexible project start',question:'What needs to be ready before the first session, and which dates leave time for that?'}),
});

function candidateDates(start,end,reference){
 const first=readCivil(start,reference),last=readCivil(end,reference);
 if(first>last)throw RangeError('The last date cannot be before the first date.');
 const count=(last-first)/DAY+1;
 if(count>MAX_CANDIDATE_DATES)throw RangeError('Review at most '+MAX_CANDIDATE_DATES+' dates at a time.');
 return Array.from({length:count},(_,index)=>new Date(first+index*DAY));
}

/** Exact repeated instants in an editable candidate date range, not a selected occurrence. */
export function candidateRepeatScope({start,end,time,zone,dayOffset=0}){
 if(!time)return '';
 try{
  if(![0,1].includes(dayOffset))return null;
  return candidateDates(start,end,'12:00').flatMap(civil=>{
   const date=new Date(civil.getTime()+dayOffset*DAY).toISOString().slice(0,10);
   if(date>'2099-12-31')return [];
   const clocks=utcOptions(date,time,zone);
   return clocks.length>1?[clocks.join(',')]:[];
  }).join(';');
 }catch{return null;}
}

const shortlistLanes=['preferred-fit','possible','confirm-clock','outside-plan','viewer-start','viewer-end','viewer-both'];

/** Practical buckets are exclusive. A second-zone check never changes the natal reading. */
export function dateShortlistLane(row){
 if(row.fit.status==='confirm-clock'||row.fit.status==='outside-plan')return row.fit.status;
 const start=row.viewerStartFit?.status==='outside-start-window',end=row.viewerEndFit?.status==='outside-end-window';
 return start&&end?'viewer-both':start?'viewer-start':end?'viewer-end':row.fit.status;
}

/** Describe the two selectable local occurrences, without choosing a window or a date. */
function repeatedLocalClocks(endpoint,clocks,zone,chosenOther=null){
 if(clocks.length<2)return null;
 return {endpoint,choices:[['earlier',clocks[0]],['later',clocks.at(-1)]].map(([occurrence,ms])=>{
  const elapsed=endpoint==='end'?ms-chosenOther:chosenOther-ms;
  return {occurrence,...civilClockAt(ms,zone),...(Number.isFinite(chosenOther)?{
   startsBeforeFinish:elapsed>0,
   elapsedMinutes:elapsed>0?elapsed/60000:null,
  }:{})};
 })};
}

function finishOptions(date,{windowEnd,zone,endDayOffset}){
 if(!windowEnd)return [];
 const endDate=new Date(readCivil(date)+endDayOffset*DAY).toISOString().slice(0,10);
 return endDate>'2099-12-31'?[]:utcOptions(endDate,windowEnd,zone);
}

function resolvedFinishForStartOptions(date,options){
 const finishes=finishOptions(date,options);
 if(!finishes.length||finishes.length>1&&!options.endFold)return null;
 return options.endFold==='later'?finishes.at(-1):finishes[0];
}

/** Keep checks attached to one actual UTC interval without selecting an unresolved clock. */
function repeatedWindowPairs(starts,finishes,zone,{startFold='',endFold='',minimumMinutes,ready,viewerZone,visitorWindow,visitorEnd,plan,date,endDate,fit,personalDaeunPath=null,calendarWindowPath=null}){
 if(!starts.length||!finishes.length||!(starts.length>1&&!startFold||finishes.length>1&&!endFold))return null;
 const choices=(clocks,fold)=>clocks.length===1?[[null,clocks[0]]]:fold?
  [[fold,fold==='later'?clocks.at(-1):clocks[0]]]:[['earlier',clocks[0]],['later',clocks.at(-1)]];
 return choices(starts,startFold).flatMap(([startOccurrence,start])=>choices(finishes,endFold).map(([endOccurrence,end])=>{
  const elapsedMinutes=end>start?(end-start)/60000:null;
  const durationCheck=dateDurationThreshold(minimumMinutes,elapsedMinutes);
  const readyCheck=elapsedMinutes!==null?dateReadyThreshold(ready,new Date(start).toISOString()):null;
  const viewerClock=viewerZone&&elapsedMinutes!==null?
   {zone:viewerZone,start:civilClockAt(start,viewerZone),end:civilClockAt(end,viewerZone)}:null;
  const viewerStartCheck=viewerClock?viewerStartFits(visitorWindow,viewerClock.start):null;
  const viewerEndCheck=viewerClock?viewerEndFits(visitorEnd,viewerClock.end):null;
  // Readiness and duration do not say whether either extra local date is
  // allowed. Inspect the same exact interval as the later resolved review.
  const considerDates=elapsedMinutes!==null&&(plan.availability!=='any'||plan.unavailableDates.length>0);
  const checkedDates=considerDates?dateFitForWindowDates(fit,plan,date,{
   status:'checked',date:endDate,...occupiedDateExtent(date,endDate,zone,start,end,finishes),
  }):null;
  const dateBlocks=checkedDates?.needs.slice(fit.needs.length);
  const occupiedDateCheck=dateBlocks?{status:dateBlocks.length?'blocked':'clear',reasons:dateBlocks.map(x=>x.id)}:null;
  // Every positive real pairing has its own conditional occupied Daeun; never infer the fold.
  const conditionalPersonalDaeun=elapsedMinutes!==null&&personalDaeunPath?personalDaeunPath(new Date(start).toISOString(),new Date(end).toISOString()):null;
  const conditionalCalendarWindow=elapsedMinutes!==null&&calendarWindowPath?
   readyCheck?.status==='before-ready'?{status:'excluded-before-ready',reason:'readiness-before-time'}:
   calendarWindowPath(date,startOccurrence,endOccurrence,start,end):null;
  return {
   start:{occurrence:startOccurrence,...civilClockAt(start,zone)},
   end:{occurrence:endOccurrence,...civilClockAt(end,zone)},
   elapsedMinutes,...(durationCheck?{durationCheck}:{}),...(readyCheck?{readyCheck}:{}),
   ...(viewerClock?{viewerClock}:{}),
   ...(viewerStartCheck?{viewerStartCheck}:{}),...(viewerEndCheck?{viewerEndCheck}:{}),
   ...(occupiedDateCheck?{occupiedDateCheck}:{}),...(conditionalPersonalDaeun?{conditionalPersonalDaeun}:{}),
   ...(conditionalCalendarWindow?{conditionalCalendarWindow}:{}),
  };
 }));
}

/** Each unresolved clock pairing has its own elapsed denominator. Compare
 * exact structural sign witnesses across the real positive intervals without
 * adding their durations, assigning probabilities or selecting an occurrence.
 * A missing birth sign or unverified period is not a negative match. */
function summarizeRepeatedCalendarRuleEvidence(alternatives){
 if(!alternatives?.some(pair=>pair.conditionalCalendarWindow?.occupiedContext))return null;
 const empty={status:'not-checked',withheld:DATE_WINDOW_LEVELS,slices:[],changed:[]};
 const checked=alternatives.map(pair=>{
  const id=(pair.start.occurrence??'fixed')+'-'+(pair.end.occurrence??'fixed');
  const elapsedMs=pair.elapsedMinutes===null?null:Math.round(pair.elapsedMinutes*60000);
  const calendar=pair.conditionalCalendarWindow;
  const base={id,elapsedMs};
  if(elapsedMs===null)return {...base,status:'nonpositive-interval',rows:[],unresolved:null};
  if(calendar?.status==='excluded-before-ready')return {...base,status:'excluded-before-ready',rows:[],unresolved:null};
  const window=calendar?.occupiedContext?concurrentWindowSnapshot(calendar.occupiedContext):empty;
  const comparison={first:window,second:empty};
  const summary=compareOccupiedDateRuleDurations(comparison);
  const symbolic=compareOccupiedDateRuleDurations(comparison,{category:'symbolic-marker'});
  if(!summary?.first||summary.first.elapsedMs!==elapsedMs)return {...base,status:'unconfirmed',rows:[],unresolved:null};
  const {unresolved}=summary.first;
  return {...base,status:summary.first.status==='checked'&&!Object.values(unresolved).some(x=>x>0)?'checked':'partial',unresolved,
   rows:[['structural-relation',summary.rules],['symbolic-marker',symbolic?.rules??[]]].flatMap(([category,rules])=>rules.map(rule=>({category,axis:rule.axis,natal:rule.natal,observed:rule.observed,id:rule.id,label:rule.label,
    matchedMs:rule.first.elapsedMs,unresolvedMs:rule.first.unresolvedMs})))};
 });
 const key=(r)=>JSON.stringify([r.category,r.axis,r.natal,r.observed,r.id]);
 const identities=new Map();
 for(const candidate of checked)for(const r of candidate.rows){const {matchedMs,unresolvedMs,...identity}=r;identities.set(key(r),identity);}
 const included=checked.filter(x=>!['nonpositive-interval','excluded-before-ready'].includes(x.status));
 const rules=[...identities.values()].map(rule=>{
  const cases=checked.map(c=>{
   const base={pair:c.id,windowMs:c.elapsedMs};
   if(['nonpositive-interval','excluded-before-ready','unconfirmed'].includes(c.status))return {...base,status:c.status,matchedMs:null,unresolvedMs:null};
   const r=c.rows.find(x=>key(x)===key(rule)),matchedMs=r?.matchedMs??0,unresolvedMs=r?.unresolvedMs??c.unresolved[rule.axis];
   return {...base,matchedMs,unresolvedMs,status:matchedMs?'observed':unresolvedMs?'unconfirmed':'checked-no-match'};
  });
  const active=cases.filter(c=>!['nonpositive-interval','excluded-before-ready'].includes(c.status));
  const all=active.every(c=>c.status==='observed'),some=active.some(c=>c.status==='checked-no-match');
  return {...rule,status:active.length<2?'one-candidate':all?'observed-in-all':some?'varies-by-candidate':'unconfirmed-in-other-candidates',cases};
 });
 return {status:included.length<2?'one-candidate':included.every(x=>x.status==='checked')?'checked':'partial',
  candidates:checked.map(({rows,...item})=>item),rules};
}

/** Summarize declared readiness and duration together, not the full plan or the Saju reading. */
function summarizeRepeatedPairPlan(alternatives,{minimumMinutes,ready}){
 if(!alternatives||minimumMinutes===null||!ready)return null;
 const usable=alternatives.filter(row=>row.elapsedMinutes!==null);
 const readyCount=usable.filter(row=>row.readyCheck?.status==='at-or-after-ready').length;
 const durationCount=usable.filter(row=>row.durationCheck?.status==='meets-minimum').length;
 const both=usable.filter(row=>row.readyCheck?.status==='at-or-after-ready'&&row.durationCheck?.status==='meets-minimum').length;
 return {usable:usable.length,ready:readyCount,duration:durationCount,both};
}

/** Test hard scheduling constraints together on each real alternative.
 * Do not combine the longest option with a different option's open date. */
function summarizeRepeatedSchedulingFit(alternatives,{minimumMinutes,ready,visitorWindow,visitorEnd}){
 const usable=alternatives?.filter(row=>row.elapsedMinutes!==null);
 if(!usable?.length)return null;
 const blockedDates=usable.some(row=>row.occupiedDateCheck?.status==='blocked');
 const hasPlannerLimit=Number.isFinite(minimumMinutes)||!!ready;
 const hasViewerLimit=!!(visitorWindow||visitorEnd);
 // Readiness with duration and the two viewer windows already have
 // their own summaries. Add this one when it tests constraints across groups,
 // or when an actual occupied date blocks an otherwise possible clock.
 if(!blockedDates&&!(hasPlannerLimit&&hasViewerLimit))return null;
 const conditions=[
  ...(blockedDates?[['occupied-dates','occupiedDateCheck','clear','blocked']]:[]),
  ...(Number.isFinite(minimumMinutes)?[['duration','durationCheck','meets-minimum','below-minimum']]:[]),
  ...(ready?[['ready','readyCheck','at-or-after-ready','before-ready']]:[]),
  ...(visitorWindow?[['viewer-start','viewerStartCheck','inside-start-window','outside-start-window']]:[]),
  ...(visitorEnd?[['viewer-end','viewerEndCheck','inside-end-window','outside-end-window']]:[]),
 ];
 if(conditions.length<2||usable.some(row=>conditions.some(([,key,yes,no])=>![yes,no].includes(row[key]?.status))))return null;
 const pass=(row,[,key,yes])=>row[key].status===yes;
 const counts=Object.fromEntries(conditions.map(condition=>[condition[0],usable.filter(row=>pass(row,condition)).length]));
 return {usable:usable.length,counts,all:usable.filter(row=>conditions.every(condition=>pass(row,condition))).length};
}

/** Compare two optional viewer windows on each single hypothetical interval, without choosing it. */
function summarizeRepeatedViewerWindows(alternatives,visitorWindow,visitorEnd){
 if(!alternatives||!visitorWindow||!visitorEnd)return null;
 const usable=alternatives.filter(row=>row.viewerClock);
 const count=usable.filter(row=>row.viewerStartCheck?.status==='inside-start-window'&&row.viewerEndCheck?.status==='inside-end-window').length;
 return {usable:usable.length,both:count};
}

/** Hour evidence is conditional. Preserve the bounds supplied by actual
 * possible birth charts without moving any feasible chart into the confirmed result. */
function possibleBirthBranches(reading,birth,position,candidates){
 if(!reading||birth.birthTime||reading.pillars?.[position]?.branch||
  reading.candidateAgreement?.signs?.[position]?.branch?.value)return null;
 const {charts,clockBasis}=candidates??natalClockCoverageFor(birth);
 const corrected=clockBasis==='mean-solar';
 const positions=['year','month','day'];
 const consistent=charts.length&&charts.every(chart=>positions.every(position=>['stem','branch'].every(axis=>{
  const confirmed=reading.pillars?.[position]?.[axis]??reading.candidateAgreement?.signs?.[position]?.[axis]?.value;
  return !confirmed||chart[position]?.[axis]===confirmed;
 })));
 if(!consistent)return {status:'withheld',reason:charts.length?(corrected?'longitude-correction-unresolved':'confirmed-signs-disagree'):'no-supported-clock'};
 const branches=[...new Set(charts.map(chart=>chart[position]?.branch).filter(Boolean))];
 return branches.length?{status:'conditional',branches,...(corrected?{clockBasis}:{})}:{status:'withheld',reason:position+'-branch-unavailable'};
}

function possibleDateStemCases(reading,{charts}){
 const consistent=charts.length&&charts.every(candidate=>['year','month','day'].every(position=>['stem','branch'].every(axis=>{
  const observed=reading.pillars?.[position]?.[axis]??reading.candidateAgreement?.signs?.[position]?.[axis]?.value;
  return !observed||candidate[position]?.[axis]===observed;
 })));
 if(!consistent)return null;
 const groups=new Map();
 for(const candidate of charts){
  const stem=candidate.day?.stem;
  if(!stem)return null;
  groups.set(stem,(groups.get(stem)??0)+1);
 }
 if(groups.size<2)return null;
 return {status:'conditional',totalCases:charts.length,groups:[...groups].map(([stem,cases])=>({stem,cases}))};
}

/** Compare a short range of candidate dates, in calendar order, at an explicit reference clock. */
function occupiedTimingContext(reading,position,clock,startUtc,endUtc,checkedChanges=[],dayBoundaries=[]){
 const start=Date.parse(startUtc),finish=Date.parse(endUtc);
 if(!reading||!Number.isFinite(start)||!Number.isFinite(finish)||finish<=start)return null;
 const sample=ms=>{
  const day=ilunPillarAtInstant(ms,clock),{seun,wolun}=solarTimingAtInstant(ms);
  const periodEvidence={ilun:timingPeriodEvidenceFor(reading,day)[position],
   seun:seun?timingPeriodEvidenceFor(reading,seun.pillar)[position]:null,
   wolun:wolun?timingPeriodEvidenceFor(reading,wolun.pillar)[position]:null};
  return {utc:new Date(ms).toISOString(),pillars:{ilun:day.pillar,seun:seun?.pillar.pillar??null,wolun:wolun?.pillar.pillar??null},
   dayEvidence:periodEvidence.ilun,periodEvidence};
 };
 const byUtc=new Map();
 for(const change of [...checkedChanges.filter(change=>change.level!=='ilun'),{level:'ilun',earlierBoundaries:dayBoundaries}]){
  const points=[...(change.earlierBoundaries??[]),...(change.boundary?[change.boundary]:[])];
  for(const point of points){
   const ms=Date.parse(point.utc);
   // A boundary at the finish is never part of the window, while one exactly
   // at the start has no earlier side in that window.
   if(!Number.isFinite(ms)||ms<=start||ms>=finish)continue;
   const item=byUtc.get(ms)??{utc:point.utc,names:new Set(),levels:new Set()};
   item.names.add(point.name);item.levels.add(change.level);byUtc.set(ms,item);
  }
 }
 const cutovers=[...byUtc].sort(([a],[b])=>a-b).flatMap(([ms,event])=>{
  const before=sample(ms-1),after=sample(ms);
  const levels=[...event.levels].filter(level=>before.pillars[level]&&after.pillars[level]&&before.pillars[level]!==after.pillars[level]);
  if(!levels.length)return [];
  const solarEvidence=Object.fromEntries(levels.filter(level=>level!=='ilun').map(level=>[level,{
   before:before.periodEvidence[level],after:after.periodEvidence[level],
  }]));
  return [{utc:event.utc,names:[...event.names],levels,before,after,
   ...(Object.keys(solarEvidence).length?{solarEvidence}:{})}];
 });
 return {start:sample(start),lastOccupied:sample(finish-1),finish:sample(finish),cutovers};
}

// Shared checked calendar evidence for a resolved booking and a conditional
// real clock pairing. Neither its end instant nor its local clock label is
// taken as a continuous match over the occupied half-open interval.
function checkedCalendarWindow(reading,position,date,clock,timing,utc,window){
 const contextualWindow=compareDateWindow(date,clock,timing,window);
 const occupiedContext=occupiedTimingContext(reading,position,clock,utc,window?.utc,contextualWindow?.changed,contextualWindow?.dayBoundaries);
 const daySpans=checkedOccupiedPillarSpans(occupiedContext);
 return occupiedContext?{...contextualWindow,occupiedContext,
  ...(daySpans?.spans.length>1?{occupiedDaySpans:{...daySpans,visitTotals:occupiedPillarVisits(daySpans.spans)}}:{})}:contextualWindow;
}

export function reviewCandidateDates(birth,options={}){
 const {start,end,time='',zone=birth?.zone??'Asia/Seoul',dayRule=birth?.dayRule??'midnight',
  fold='',position='day',purpose='meeting',availability='any',readyFrom='',readyTime='',readyFold='',preferredWeekdays=[],unavailableDates=[],windowEnd='',endFold=fold,minimumMinutes='',endDayOffset=0,viewerZone='',viewerStartFrom='',viewerStartUntil='',viewerEndFrom='',viewerEndUntil=''}=options;
 if(![0,1].includes(endDayOffset))throw RangeError('Choose same date or next date for the end time.');
 if(endDayOffset===1&&(!time||!windowEnd))throw RangeError('Enter both times to review a window that ends the next day.');
 if(viewerZone!==''&&!ZONES.includes(viewerZone))throw RangeError('Select a supported second time zone.');
 if(viewerZone&&!time)throw RangeError('Enter a start time before showing a second time zone.');
 const visitorWindow=viewerStartWindowFor(viewerStartFrom,viewerStartUntil,viewerZone);
 const visitorEnd=viewerEndWindowFor(viewerEndFrom,viewerEndUntil,viewerZone);
 if(visitorEnd&&!windowEnd)throw RangeError('Enter an event end time before checking the second-zone end window.');
 const reference=time||'12:00';
 if(!Object.hasOwn(purposes,purpose))throw RangeError('Choose a supported purpose.');
 if(!['year','month','day','hour'].includes(position))throw RangeError('Choose a supported birth position.');
 const plan=datePlanFor({availability,readyFrom,preferredWeekdays,unavailableDates,minimumMinutes});
 if(readyTime&&!time)throw RangeError('Enter a candidate start time to check the earliest ready time.');
 const ready=resolvePlannerReadyClock({date:plan.readyFrom,time:readyTime,fold:readyFold,zone});
 if(ready)plan.readyClock=ready;
 if(plan.minimumMinutes!==null&&(!time||!windowEnd))throw RangeError('Enter a start and end time to check the minimum duration.');
 if(windowEnd&&!time)throw RangeError('Enter a start time before adding an end time. Leave both blank for a local-noon comparison.');
 if(windowEnd!=='')readCivil(start,windowEnd);
 if(!['midnight','late-rat'].includes(dayRule)||!['','earlier','later'].includes(fold)||!['','earlier','later'].includes(endFold))throw RangeError('Choose a supported date-review clock setting.');
 const dates=candidateDates(start,end,reference);
 utcOptions('2000-01-01','12:00',zone);
 if(windowEnd&&endDayOffset===0&&windowEnd<=reference){
  // The displayed finish may be earlier during a rollback, while its instant is later.
  // Admit the range only if at least one actual permitted pairing works; do not select it.
  const anyFeasibleRepeat=dates.some(civil=>{
   const date=civil.toISOString().slice(0,10);
   const starts=utcOptions(date,reference,zone),finishes=utcOptions(date,windowEnd,zone);
   const earliest=fold==='later'?starts.at(-1):starts[0];
   const latest=endFold==='earlier'?finishes[0]:finishes.at(-1);
   return Number.isFinite(earliest)&&Number.isFinite(latest)&&latest>earliest;
  });
  if(!anyFeasibleRepeat)throw RangeError('Choose an end time on the same date after the start time.');
 }
 const {birthDate,birthTime,zone:birthZone,dayRule:birthRule,fold:birthFold,birthLongitude,daeunDirection='',daeunSex=''}=birth??{};
 const reading=birth?chart({birthDate,birthTime,zone:birthZone,dayRule:birthRule,fold:birthFold,birthLongitude,daeunDirection,daeunSex}):null;
 const usePersonalDaeun=!!(reading&&(daeunDirection||daeunSex));
 const daeunMinute=usePersonalDaeun&&windowEnd?dateDaeunMinuteModel(reading.daeun,reading.birthClock):null;
  const readLevel=(level,pillar,bounds=null)=>{
   const positions=timingPeriodEvidenceFor(reading,pillar),roleTrace=timingRoleTrace(reading,pillar);
   const active={pillar,positions,roleTrace,status:'at-candidate',...(bounds?{bounds}:{})};
   const rolePairs=timingNatalRoleContextFor(reading,{[level]:active},level==='daeun'?active:null).contextualRolePairs[level];
   const contextualRoles=rolePairs?.filter(pair=>pair.position===position)??null;
   return {layer:{pillar,evidence:positions[position],contextualRoles},outlook:timingOutlookForLayer(level,active)};
  };
 const personalDaeunPath=usePersonalDaeun?(utc,endUtc)=>{
  const occupiedDaeun=checkedDateDaeunWindow(reading.daeun,reading.birthClock,utc,endUtc);
  const minuteSensitivity=dateDaeunMinuteSensitivity(daeunMinute,occupiedDaeun);
  return occupiedDaeun?{...occupiedDaeun,...(minuteSensitivity?{minuteSensitivity}:{}),spans:occupiedDaeun.spans.map(span=>{
   const period=span.period;
   if(period.status!=='current')return span;
   const {layer,outlook}=readLevel('daeun',period.pillar,{kind:'modeled-elapsed-window',startUtc:period.startUtc,endExclusiveUtc:period.endExclusiveUtc});
   return {...span,layer,outlook};
  })}:null;
 }:null;
 const calendarWindowPath=reading?(date,startOccurrence,endOccurrence,start,end)=>{
  const appliedFold=startOccurrence??'',appliedEndFold=endOccurrence??'';
  const utc=new Date(start).toISOString(),expectedEnd=new Date(end).toISOString();
  const clock={time:reference,windowEnd,zone,dayRule,endFold:appliedEndFold,endDayOffset};
  const window=dateWindowEnd(date,clock,utc);
  if(window?.status!=='checked'||window.utc!==expectedEnd)return {status:'unconfirmed'};
  const timing=timingAt({date,time:reference,zone,dayRule,fold:appliedFold,allowPartialSolarRange:true});
  if(timing?.observationUtc!==utc)return {status:'unconfirmed'};
  return checkedCalendarWindow(reading,position,date,clock,timing,utc,window);
 }:null;
 const rows=dates.map(civil=>{
  const date=civil.toISOString().slice(0,10),weekday=civil.getUTCDay();
  let fit=assessDateFit(plan,date,weekday);
  const base={date,weekday,utc:null,layers:null,fit,window:null,viewerClock:null,
   ...(visitorWindow?{viewerStartFit:viewerStartFits(visitorWindow,null)}:{}),
   ...(visitorEnd?{viewerEndFit:viewerEndFits(visitorEnd,null)}:{})};
  if(fit.status==='outside-plan')return {...base,status:'excluded',reason:fit.needs[0].id};
  const clocks=utcOptions(date,reference,zone);
  const clockIssue=!clocks.length?'clock-gap':clocks.length>1&&!fold?'clock-ambiguous':null;
  if(clockIssue){
   const finish={windowEnd,zone,endFold,endDayOffset};
   const ambiguous=clockIssue==='clock-ambiguous';
   const alternatives=ambiguous?repeatedWindowPairs(clocks,finishOptions(date,finish),zone,
    {endFold,minimumMinutes:plan.minimumMinutes,ready,viewerZone,visitorWindow,visitorEnd,plan,date,
     endDate:new Date(civil.getTime()+endDayOffset*DAY).toISOString().slice(0,10),fit,personalDaeunPath,calendarWindowPath}):null;
   const repeatedPairPlan=summarizeRepeatedPairPlan(alternatives,{minimumMinutes:plan.minimumMinutes,ready});
   const repeatedSchedulingFit=summarizeRepeatedSchedulingFit(alternatives,{minimumMinutes:plan.minimumMinutes,ready,visitorWindow,visitorEnd});
   const repeatedViewerWindows=summarizeRepeatedViewerWindows(alternatives,visitorWindow,visitorEnd);
   const repeatedCalendarRules=summarizeRepeatedCalendarRuleEvidence(alternatives);
   return {...base,status:'unavailable',reason:clockIssue,fit:dateFitAtClock(fit,clockIssue),
    ...(ambiguous?{repeatedLocalClocks:repeatedLocalClocks('start',clocks,zone,resolvedFinishForStartOptions(date,finish))}:{}),
    ...(alternatives?{repeatedWindowPairs:alternatives}:{}),...(repeatedPairPlan?{repeatedPairPlan}:{}),
    ...(repeatedSchedulingFit?{repeatedSchedulingFit}:{}),...(repeatedViewerWindows?{repeatedViewerWindows}:{}),...(repeatedCalendarRules?{repeatedCalendarRules}:{})};
  }
  const utc=new Date(fold==='later'?clocks.at(-1):clocks[0]).toISOString();
  fit=dateFitForClockReadiness(fit,ready,utc);
  if(fit.status==='outside-plan')return {...base,utc,status:'excluded',reason:fit.needs[0].id,fit,
   excludedStartClock:civilClockAt(Date.parse(utc),zone)};
  const clock={time:reference,windowEnd,zone,dayRule,endFold,endDayOffset};
  const window=dateWindowEnd(date,clock,utc);
  // Project only resolved UTC endpoints; the second clock does not change review evidence.
  const viewerClock=viewerZone?{
   start:civilClockAt(Date.parse(utc),viewerZone),
   end:window?.utc?civilClockAt(Date.parse(window.utc),viewerZone):null,
  }:null;
  const endChoices=window?.clockIssue==='end-clock-ambiguous'?utcOptions(window.date,window.time,zone):[];
  const finishChoices=endChoices.length?
   repeatedLocalClocks('end',endChoices,zone,Date.parse(utc)):null;
  const alternatives=endChoices.length?repeatedWindowPairs(clocks,endChoices,zone,
   {startFold:fold,minimumMinutes:plan.minimumMinutes,ready,viewerZone,visitorWindow,visitorEnd,plan,date,endDate:window.date,fit,personalDaeunPath,calendarWindowPath}):null;
  const repeatedPairPlan=summarizeRepeatedPairPlan(alternatives,{minimumMinutes:plan.minimumMinutes,ready});
  const repeatedSchedulingFit=summarizeRepeatedSchedulingFit(alternatives,{minimumMinutes:plan.minimumMinutes,ready,visitorWindow,visitorEnd});
  const repeatedViewerWindows=summarizeRepeatedViewerWindows(alternatives,visitorWindow,visitorEnd);
   const repeatedCalendarRules=summarizeRepeatedCalendarRuleEvidence(alternatives);
  const dated={...base,utc,viewerClock,...(finishChoices?{repeatedLocalClocks:finishChoices}:{}),
   ...(alternatives?{repeatedWindowPairs:alternatives}:{}),...(repeatedPairPlan?{repeatedPairPlan}:{}),
   ...(repeatedSchedulingFit?{repeatedSchedulingFit}:{}),...(repeatedViewerWindows?{repeatedViewerWindows}:{}),...(repeatedCalendarRules?{repeatedCalendarRules}:{}),
   ...(visitorWindow?{viewerStartFit:viewerStartFits(visitorWindow,viewerClock?.start)}:{}),
   ...(visitorEnd?{viewerEndFit:viewerEndFits(visitorEnd,viewerClock?.end)}:{}),selectedOccurrence:clocks.length>1?fold:null,window,fit:window?.clockIssue?dateFitAtClock(fit,window.clockIssue):dateFitForDuration(dateFitForWindowDates(fit,plan,date,window),plan.minimumMinutes,window?.elapsedMinutes)};
  if(!reading)return {...dated,status:'reviewed'};
  // The selected birth rule supplies a personal decade only at the exact
  // candidate reference instant. Never use the reference sequence order
  // or a guessed hour, or treat this as evidence for an entire booking.
  let personalDaeun=null;
  if(usePersonalDaeun){
   const selected=currentDaeun(reading.daeun,reading.birthClock,Date.parse(utc));
   personalDaeun={...selected,observationUtc:utc};
   if(selected.status==='current'){
    const {layer,outlook}=readLevel('daeun',selected.pillar,{kind:'modeled-elapsed-window',startUtc:selected.startUtc,endExclusiveUtc:selected.endExclusiveUtc});
    personalDaeun={...personalDaeun,layer,outlook};
   }
  }
  const personalDaeunWindow=usePersonalDaeun&&window?.utc&&!window.clockIssue?personalDaeunPath(utc,window.utc):null;
  const personalContext=personalDaeun?{personalDaeun,...(personalDaeunWindow?{personalDaeunWindow}:{})}:{};
  const timing=timingAt({date,time,zone,dayRule,fold,allowPartialSolarRange:true});
  const reviewedWindow=checkedCalendarWindow(reading,position,date,clock,timing,utc,window);
  if(!timing.seun){
   const {layer,outlook}=readLevel('ilun',timing.ilun.pillar);
   return {...dated,...personalContext,status:'partial-timing',reason:'solar-cycle-range',
    layers:{ilun:layer},saju:{day:outlook,month:null,year:null},window:reviewedWindow};
  }
  const layers={},saju={};
  for(const [level,key] of [['seun','year'],['wolun','month'],['ilun','day']]){
   const {layer,outlook}=readLevel(level,timing[level].pillar);
   layers[level]=layer;saju[key]=outlook;
  }
  return {...dated,...personalContext,status:'reviewed',layers,saju,window:reviewedWindow};
 });
 const birthInput={birthDate,birthTime,zone:birthZone,dayRule:birthRule,birthLongitude};
 const candidateStem=reading?.candidateAgreement?.signs?.day?.stem;
 const dayCoverage=windowEnd&&position==='day'&&!birthTime&&candidateStem?.status==='ambiguous'?natalClockCoverageFor(birthInput):null;
 const dayStemCases=dayCoverage?possibleDateStemCases(reading,dayCoverage):null;
 const confirmedDayStem=reading?.pillars?.day?.stem??(candidateStem?.status==='confirmed'?candidateStem.value:null);
 const edge=birthSolarMinuteBoundary(reading?.birthClock);
 // Use only the existing checked calendar intervals, not freshly calculated
 // or guessed clocks. The compact dictionary is shared across reviewed rows.
 const balance=reading&&windowEnd?dateBalanceCollector(natalBalanceRoutesFor(reading),usePersonalDaeun):null;
 if(balance)for(const row of rows)row.balanceWindow=balance.forRow(row,concurrentWindowSnapshot,Boolean(edge));
 const balanceEvidence=balance?.evidence();
 // Bind physical evidence to this exact reading before projecting occupied slices.
 // A missing Day Stem does not erase confirmed Year and Month physical contacts.
 const physical=balance?natalRootExposureFor(reading):null;
 const rootExposure=physical?occupiedRootExposure(physical,bindOccupiedPhysicalBasis(physical,balanceEvidence)):null;
 if(rootExposure)for(const row of rows)row.rootExposureWindow=rootExposure.row(row.balanceWindow);
 const rootExposureEvidence=rootExposure?.evidence();
 // The group collector receives the exact same internally bound chart/period records
 // already used for root windows; it neither reads another chart nor calculates time.
 const occupiedGroups=rootExposureEvidence?.natalWitnesses===physical?.witnesses&&physical?createOccupiedGroupCollector({rootExposureEvidence,balanceEvidence}):null;
 if(occupiedGroups)for(const row of rows)row.occupiedGroupWindow=occupiedGroups.row(row.rootExposureWindow);
 const shortlist=Object.fromEntries(shortlistLanes.map(lane=>[lane,[]]));
 for(const row of rows)shortlist[dateShortlistLane(row)].push(row.date);
 return {profile:DATE_REVIEW_PROFILE,shortlist,...(balance?{balanceEvidence}:{}),...(rootExposureEvidence?{rootExposureEvidence}:{}),...(occupiedGroups?{occupiedGroupEvidence:occupiedGroups.evidence()}:{}),mode:reading?'with-birth-evidence':'schedule-only',purpose:{id:purpose,...purposes[purpose],checklist:checklistForDatePurpose(purpose)},position,availability,plan,
  ...(reading&&position==='hour'?{hourBranches:possibleBirthBranches(reading,{birthDate,birthTime,zone:birthZone,dayRule:birthRule,birthLongitude},'hour')}:{}),
  ...(reading&&position==='day'&&reading.candidateAgreement?.signs?.day?.branch?.status==='ambiguous'?
   {dayBranches:possibleBirthBranches(reading,birthInput,'day',dayCoverage)}:{}),
  ...(dayStemCases?{dayStemCases}:{}),
  ...(confirmedDayStem?{confirmedDayStem}:{}),
  ...(edge?{natalSolarMinute:{...edge,zone:reading.birthClock.zone,civilTime:reading.birthClock.civilTime,
   ...(usePersonalDaeun?{daeunMode:daeunDirection?'manual':'birth-rule',
    directionMayDiffer:!daeunDirection&&edge.before.year!==edge.after.year}:{}),
  }}:{}),
  clock:{zone,dayRule,fold,reference,windowEnd:windowEnd||null,endDayOffset,viewerZone:viewerZone||null,...(visitorWindow?{viewerStartWindow:visitorWindow}:{}),...(visitorEnd?{viewerEndWindow:visitorEnd}:{}),timeMode:time?'entered':'local-noon'},rows};
}


export const DATE_REVIEW_COMPARISON_PROFILE='jeong-paired-date-evidence@1';


/** Keep an unchanged sign/rule pair intact across timing levels. Refusing a
 * practical schedule does not prove absence of a chart match on that date. */
function compareDateCueCoverage(first,second){
 const levels=['seun','wolun','ilun'],axes=['stem','branch'];
 const sideFor=candidate=>{
  const evidence=new Map(),unchecked=[];
  for(const level of levels)for(const axis of axes){
   const row=candidate.layers?.[level]?.evidence?.[axis];
   if(!row?.natal){unchecked.push({level,axis});continue;}
   for(const rule of row.matches){
    const key=JSON.stringify([axis,rule.id,rule.category,row.natal,row.observed]);
    const previous=evidence.get(key)??{axis,id:rule.id,category:rule.category,label:rule.label,natal:row.natal,observed:row.observed,levels:[]};
    previous.levels.push(level);
    evidence.set(key,previous);
   }
  }
  return {evidence,unchecked};
 };
 const a=sideFor(first),b=sideFor(second);
 const cues=[...new Set([...a.evidence.keys(),...b.evidence.keys()])].map(key=>{
  const left=a.evidence.get(key),right=b.evidence.get(key);
  const {axis,id,category,label,natal,observed}=left??right;
  const firstLevels=left?.levels??[],secondLevels=right?.levels??[];
  const uncheckedFirst=a.unchecked.filter(x=>x.axis===axis).map(x=>x.level);
  const uncheckedSecond=b.unchecked.filter(x=>x.axis===axis).map(x=>x.level);
  const difference=firstLevels.some(l=>!secondLevels.includes(l)&&!uncheckedSecond.includes(l))||
   secondLevels.some(l=>!firstLevels.includes(l)&&!uncheckedFirst.includes(l));
  const status=left&&right?(difference?'retained-levels-changed':
   uncheckedFirst.length||uncheckedSecond.length?'retained-partial':'retained'):
   left?(uncheckedSecond.length?'first-observed-second-partial':'first-only'):
    (uncheckedFirst.length?'second-observed-first-partial':'second-only');
  return {axis,id,category,label,natal,observed,status,firstLevels,secondLevels,uncheckedFirst,uncheckedSecond};
 });
 return {firstUnchecked:a.unchecked,secondUnchecked:b.unchecked,cues};
}

// Both reviewed windows are half-open. Sum disjoint elapsed visits without
// treating the two end times, the net pillar change or the wall clock as duration.
function checkedOccupiedPillarSpans(snapshot,level='ilun'){
 if(!snapshot)return null;
 const first=Date.parse(snapshot.start.utc),end=Date.parse(snapshot.finish.utc);
 if(!(end>first)||Date.parse(snapshot.lastOccupied.utc)!==end-1)return null;
 const boundaries=snapshot.cutovers.filter(edge=>edge.levels.includes(level));
 const spans=[];
 let sign=snapshot.start.pillars[level],from=first;
 if(!sign)return null;
 const add=(to)=>spans.push({pillar:sign,startUtc:new Date(from).toISOString(),
  endExclusiveUtc:new Date(to).toISOString(),elapsedMs:to-from});
 for(const edge of boundaries){
  const at=Date.parse(edge.utc);
  if(!(at>from&&at<end)||edge.before.pillars[level]!==sign||!edge.after.pillars[level])return null;
  add(at);sign=edge.after.pillars[level];from=at;
 }
 if(!sign||snapshot.lastOccupied.pillars[level]!==sign)return null;
 add(end);
 return {elapsedMs:end-first,spans};
}
function occupiedPillarVisits(spans){
 const ledger=new Map();
 for(const {pillar,elapsedMs} of spans){
  const item=ledger.get(pillar)??{pillar,elapsedMs:0,visits:0,longestMs:0};
  item.elapsedMs+=elapsedMs;
  item.visits++;
  item.longestMs=Math.max(item.longestMs,elapsedMs);
  ledger.set(pillar,item);
 }
 return [...ledger.values()];
}
function occupiedElapsedByPillar(snapshot,level='ilun'){
 const checked=checkedOccupiedPillarSpans(snapshot,level);
 if(!checked)return null;
 return {elapsedMs:checked.elapsedMs,byPillar:occupiedPillarVisits(checked.spans).map(({pillar,elapsedMs})=>({pillar,elapsedMs}))};
}

/** Compare witnessed time inside two scheduled windows, not their excluded finishes. */
function compareOccupiedDays(first,second){
 if(!first.window&&!second.window)return null;
 function collect(row){
  const snapshot=row.window?.occupiedContext;
  if(!snapshot){
   if(row.status==='excluded')return {status:'outside-plan',sequence:[]};
   if(['clock-gap','clock-ambiguous'].includes(row.reason))
    return {status:'start-clock-unresolved',clockIssue:row.reason,sequence:[]};
   const issue=row.window?.clockIssue;
   if(issue)return {status:'clock-unresolved',clockIssue:issue,sequence:[]};
   return {status:'not-checked',sequence:[]};
  }
  const observations=[{where:'start',sample:snapshot.start},...snapshot.cutovers
   .filter(cut=>cut.levels.includes('ilun')).map(cut=>({where:'boundary',sample:cut.after})),
   {where:'last-occupied',sample:snapshot.lastOccupied}];
  const sequence=[];
  for(const {where,sample} of observations){
   if(sequence.at(-1)?.pillar===sample.pillars.ilun)continue;
   sequence.push({pillar:sample.pillars.ilun,where,utc:sample.utc,evidence:sample.dayEvidence});
  }
  return {status:'checked',sequence};
 }
 const a=collect(first),b=collect(second);
 const indices=side=>{
  const found=new Map();
  for(const [i,row] of side.sequence.entries()){
   const slots=found.get(row.pillar)??[];slots.push(i);found.set(row.pillar,slots);
  }
  return found;
 };
 const left=indices(a),right=indices(b);
 const observed=[...new Set([...left.keys(),...right.keys()])].map(pillar=>{
  const firstVisits=left.get(pillar)??[],secondVisits=right.get(pillar)??[];
  const status=firstVisits.length&&secondVisits.length?'witnessed-in-both':
   firstVisits.length?(b.status==='checked'?'witnessed-in-first-only':'second-window-unchecked'):
   a.status==='checked'?'witnessed-in-second-only':'first-window-unchecked';
  return {pillar,status,firstVisits,secondVisits};
 });
 const elapsed={
  first:occupiedElapsedByPillar(first.window?.occupiedContext),
  second:occupiedElapsedByPillar(second.window?.occupiedContext),
 };
 return {first:a,second:b,observed,elapsed};
}

function compareOccupiedSolarPeriods(first,second){
 if(!first.window&&!second.window)return null;
 const levels=Object.fromEntries(['seun','wolun'].map(level=>{
  const measure=row=>{
   const snapshot=row.window?.occupiedContext;
   if(!snapshot)return {status:row.status==='excluded'?'outside-plan':row.window?.clockIssue?'clock-unresolved':row.reason==='clock-gap'||row.reason==='clock-ambiguous'?'start-clock-unresolved':'not-checked',elapsed:null};
   const elapsed=occupiedElapsedByPillar(snapshot,level);
   if(elapsed)return {status:'checked',elapsed};
   return {status:!snapshot.start.pillars[level]||!snapshot.lastOccupied.pillars[level]?'outside-supported-range':'transition-unresolved',elapsed:null};
  };
  return [level,{first:measure(first),second:measure(second)}];
 }));
 const changesInside=Object.keys(levels).filter(level=>['first','second'].some(side=>levels[level][side].elapsed?.byPillar.length>1));
 return {levels,changesInside};
}

function concurrentWindowPeriods(row){
 const snapshot=row.window?.occupiedContext;
 if(!snapshot)return {status:row.status==='excluded'?'outside-plan':
  row.window?.clockIssue?'finish-clock-unresolved':row.reason==='clock-gap'||row.reason==='clock-ambiguous'?'start-clock-unresolved':'not-checked',
  withheld:DATE_WINDOW_LEVELS,slices:[],changed:[]};
 return concurrentWindowSnapshot(snapshot);
}

function concurrentWindowSnapshot(snapshot){
 const start=Date.parse(snapshot.start.utc),end=Date.parse(snapshot.finish.utc);
 if(!(end>start)||Date.parse(snapshot.lastOccupied.utc)!==end-1)
  return {status:'not-checked',withheld:DATE_WINDOW_LEVELS,slices:[],changed:[]};
 const coverage=Object.fromEntries(DATE_WINDOW_LEVELS.map(level=>[level,occupiedElapsedByPillar(snapshot,level)]));
 const withheld=DATE_WINDOW_LEVELS.filter(level=>!coverage[level]);
 if(withheld.length===DATE_WINDOW_LEVELS.length)return {status:'not-checked',withheld,slices:[],changed:[]};
 // Keep each rule attached to the natal anchor, sampled instant and occupied level.
 // Never borrow the entered window's excluded finish or a different level's evidence.
 const observed=sample=>({
  pillars:Object.fromEntries(DATE_WINDOW_LEVELS.map(level=>[level,coverage[level]?sample.pillars[level]:null])),
  natalEvidence:Object.fromEntries(DATE_WINDOW_LEVELS.map(level=>[level,coverage[level]?sample.periodEvidence[level]:null])),
 });
 const periods=[{utc:snapshot.start.utc,from:start,...observed(snapshot.start),changes:[]}];
 const allChanged=new Set();
 for(const edge of snapshot.cutovers){
  const changes=DATE_WINDOW_LEVELS.filter(level=>coverage[level]&&edge.levels.includes(level));
  if(!changes.length)continue;
  const from=Date.parse(edge.utc);
  if(!(from>periods.at(-1).from&&from<end))continue;
  changes.forEach(level=>allChanged.add(level));
  periods.push({utc:edge.utc,from,...observed(edge.after),changes});
 }
 const slices=periods.map(({utc,from,pillars,natalEvidence,changes},i)=>{
  const next=periods[i+1]?.from??end;
  return {startUtc:utc,endExclusiveUtc:new Date(next).toISOString(),elapsedMs:next-from,pillars,natalEvidence,changes};
 });
 return {status:withheld.length?'partial':'checked',withheld,slices,changed:DATE_WINDOW_LEVELS.filter(level=>allChanged.has(level))};
}

/** Read the observed pillars together on the same elapsed interval, never as a cross-product. */
function compareConcurrentWindowPeriods(first,second){
 if(!first.window&&!second.window)return null;
 return {first:concurrentWindowPeriods(first),second:concurrentWindowPeriods(second)};
}

/** The inputs must come from the same candidate natal branch. */
export function dateBranchRuleBucket(first,second){
 return first?(second?'shared':'firstOnly'):(second?'secondOnly':'neither');
}

function comparePossibleBirthBranchRules(coverage,first,second,position){
 if(!coverage)return null;
 if(coverage.status!=='conditional')return {...coverage,rules:[]};
 const earlier=first.layers?.ilun?.pillar.branch,later=second.layers?.ilun?.pillar.branch;
 if(!earlier||!later)return {status:'withheld',reason:'observation-clock-unresolved',rules:[]};
 const compareByRule=new Map();
 for(const [index,at] of [earlier,later].entries()){
  for(const branch of coverage.branches){
   const rules=natalInteractionRulesFor('branch',branch,at).filter(rule=>rule.category==='structural-relation'&&rule.id!=='hidden-combination');
   for(const {id,label} of rules){
    const item=compareByRule.get(id)??{id,label,first:[],second:[]};
    item[index===0?'first':'second'].push(branch);compareByRule.set(id,item);
   }
  }
 }
 const rules=Array.from(compareByRule.values(),row=>{
  const shared=row.first.filter(branch=>row.second.includes(branch));
  const status=shared.length?'shared-'+position+'-branch':row.first.length&&row.second.length?'different-'+position+'-branches':
   row.first.length?'possible-first-only':'possible-second-only';
  return {...row,shared,status};
 });
 // Fix one possible natal branch across the two clocks. This distinguishes
 // two different rule sets from independent matches that need different birth branches.
 const branchTransitions=coverage.branches.map(natalBranch=>{
  const buckets={shared:[],firstOnly:[],secondOnly:[]};
  for(const row of rules){
   const key=dateBranchRuleBucket(row.first.includes(natalBranch),row.second.includes(natalBranch));
   if(key!=='neither')buckets[key].push({id:row.id,label:row.label});
  }
  return {natalBranch,...buckets};
 });
 return {status:'conditional',firstIlun:earlier,secondIlun:later,rules,branchTransitions,...(coverage.clockBasis?{clockBasis:coverage.clockBasis}:{})};
}

/** Keep each feasible natal branch fixed through both reviewed windows.
 * This sums occupied time for each rule independently, not across possible
 * birth charts or across different rules that can apply to the same time. */
function comparePossibleBranchWindows(coverage,first,second){
 if(coverage?.status!=='conditional')return null;
 const read=row=>{
  const snapshot=row.window?.occupiedContext;
  const elapsed=checkedOccupiedPillarSpans(snapshot);
  if(!elapsed)return null;
  const samples=[snapshot.start,...snapshot.cutovers.map(item=>item.after),snapshot.lastOccupied];
  const branches=new Map();
  for(const sample of samples){
   const pillar=sample.pillars.ilun,branch=sample.dayEvidence?.branch?.observed;
   if(!pillar||!branch||branches.has(pillar)&&branches.get(pillar)!==branch)return null;
   branches.set(pillar,branch);
  }
  if(elapsed.spans.some(item=>!branches.has(item.pillar)))return null;
  return {...elapsed,startUtc:snapshot.start.utc,endExclusiveUtc:snapshot.finish.utc,
   spans:elapsed.spans.map(row=>({...row,branch:branches.get(row.pillar)}))};
 };
 const a=read(first),b=read(second);
 const clockIssue=row=>{
  if(row.status==='reviewed'&&['end-clock-gap','end-clock-ambiguous'].includes(row.window?.clockIssue))return row.window.clockIssue;
  if(row.status==='unavailable'&&['clock-gap','clock-ambiguous'].includes(row.reason))return row.reason;
  return null;
 };
 if(!a&&!b||!a&&!clockIssue(first)||!b&&!clockIssue(second))return null;
 const partial=!a||!b;
 const alternatives=coverage.branches.map(natalBranch=>{
  const collection=new Map();
  for(const [side,window] of [['first',a],['second',b]])for(const span of window?.spans??[]){
   const rules=natalInteractionRulesFor('branch',natalBranch,span.branch)
    .filter(rule=>rule.category==='structural-relation'&&rule.id!=='hidden-combination');
   for(const {id,label} of rules){
    const rule=collection.get(id)??{id,label,firstMs:a?0:null,secondMs:b?0:null,firstSigns:[],secondSigns:[]};
    rule[side+'Ms']+=span.elapsedMs;
    if(!rule[side+'Signs'].includes(span.branch))rule[side+'Signs'].push(span.branch);
    collection.set(id,rule);
   }
  }
  return {natalBranch,rules:[...collection.values()]};
 });
 const uniqueRules=new Map();
 for(const alt of alternatives)for(const {id,label} of alt.rules)uniqueRules.set(id,label);
 const bySide=(id,side)=>new Map(alternatives.map(({natalBranch,rules})=>[
  // Both occupied intervals were read in full above. A rule missing from
  // a fully observed candidate case is zero; unavailable windows return null.
  natalBranch,rules.find(rule=>rule.id===id)?.[side+'Ms']??0,
 ]));
 const pairedComparisons=partial?[]:[...uniqueRules].flatMap(([id,label])=>{
  const firstCases=bySide(id,'first'),secondCases=bySide(id,'second');
  const summary=pairedRuleDuration(firstCases,secondCases);
  if(!summary)return [];
  const branchCases=[...firstCases].map(([natalBranch,firstMs])=>{
   const secondMs=secondCases.get(natalBranch);
   return {natalBranch,firstMs,secondMs,differenceMs:firstMs-secondMs};
  });
  const windowShares=pairedRuleWindowShares(branchCases,a.elapsedMs,b.elapsedMs);
  const windowShareContrasts=windowShares?.cases.flatMap(({natalBranch,firstMs,secondMs})=>{
   const exact=(observedMs,windowMs)=>({observedMs,upperMs:observedMs,windowMs});
   const contrast=exactDateDurationShareContrast(exact(firstMs,a.elapsedMs),exact(secondMs,b.elapsedMs));
   return contrast?[{natalBranch,...contrast}]:[];
  })??[];
  const matchingSpans=(window,natalBranch)=>window.spans.filter(({branch})=>
   natalInteractionRulesFor('branch',natalBranch,branch).some(rule=>rule.id===id&&rule.category==='structural-relation'));
  const windowOffsetContrasts=a.elapsedMs!==b.elapsedMs?[]:branchCases.flatMap(({natalBranch,firstMs,secondMs})=>{
   if(!firstMs||firstMs!==secondMs)return [];
   const contrast=compareEqualCheckedDateRuleOffsets(a,b,matchingSpans(a,natalBranch),matchingSpans(b,natalBranch));
   return contrast&&contrast.commonMs+contrast.eachOnlyMs===firstMs?[{natalBranch,...contrast}]:[];
  });
  // These are two checked bookings with the same hypothesized natal branch.
  // A positive tail in the longer booking cannot count against the shorter one.
  const windowTailContrasts=a.elapsedMs===b.elapsedMs?[]:branchCases.flatMap(({natalBranch,firstMs,secondMs})=>{
   if(!firstMs||!secondMs)return [];
   const contrast=compareUnequalCheckedDateRuleOffsets(a,b,matchingSpans(a,natalBranch),matchingSpans(b,natalBranch));
   if(!contrast)return [];
   const {commonMs,firstOnlyMs,secondOnlyMs,longer,tailMatchedMs}=contrast;
   if(commonMs+firstOnlyMs+(longer==='first'?tailMatchedMs:0)!==firstMs||
    commonMs+secondOnlyMs+(longer==='second'?tailMatchedMs:0)!==secondMs)return [];
   return [{natalBranch,...contrast}];
  });
  return [{id,label,...summary,branchCases,windowShares,...(windowShareContrasts.length?{windowShareContrasts}:{}),
   ...(windowOffsetContrasts.length?{windowOffsetContrasts}:{}),...(windowTailContrasts.length?{windowTailContrasts}:{})}];
 });
 return {status:partial?'partial':'checked',firstElapsedMs:a?.elapsedMs??null,secondElapsedMs:b?.elapsedMs??null,alternatives,pairedComparisons,
  ...(coverage.clockBasis?{clockBasis:coverage.clockBasis}:{}),
  ...(partial?{clockIssues:{first:a?null:clockIssue(first),second:b?null:clockIssue(second)}}:{})};
}

/** Compare only rows produced by one review: same birth position and clock convention.
 * Unreviewed candidates never acquire a traditional match or a negative match.
 */
export function compareReviewedDateEvidence(review,firstDate,secondDate){
 if(firstDate===secondDate)throw RangeError('Choose two different reviewed dates.');
 const first=review?.rows?.find(row=>row.date===firstDate),second=review?.rows?.find(row=>row.date===secondDate);
 if(!first||!second)throw RangeError('Both dates must belong to the same review.');
 const profile=DATE_REVIEW_COMPARISON_PROFILE;
 const minimal=row=>({date:row.date,utc:row.utc,status:row.status,reason:row.reason??null,planStatus:row.fit.status});
 const base={profile,position:review.position,mode:review.mode,first:minimal(first),second:minimal(second)};
 if(review.mode!=='with-birth-evidence')return {...base,status:'schedule-only',layers:null};
 const key=row=>JSON.stringify([row.id,row.category,row.natal,row.observed]);
 const meet=(a,b)=>{
  const snapshot=row=>row?{status:row.status,natal:row.natal??null,observed:row.observed,
   matches:row.matches.map(rule=>({...rule,natal:row.natal,observed:row.observed}))}:null;
  const left=snapshot(a),right=snapshot(b);
  if(!left||!right)return {status:'period-not-available',first:left,second:right,
   shared:[],firstOnly:[],secondOnly:[],sameRuleDifferentSign:[]};
  if(!left.natal||!right.natal||left.natal!==right.natal)return {status:'unconfirmed-birth-sign',
   first:left,second:right,shared:[],firstOnly:[],secondOnly:[],sameRuleDifferentSign:[]};
  const firstKeys=new Set(left.matches.map(key)),secondKeys=new Set(right.matches.map(key));
  const firstOnly=left.matches.filter(item=>!secondKeys.has(key(item))),secondOnly=right.matches.filter(item=>!firstKeys.has(key(item)));
  const sameRuleDifferentSign=[];
  for(const early of firstOnly)for(const late of secondOnly)if(early.id===late.id&&early.category===late.category)
   sameRuleDifferentSign.push({id:early.id,label:early.label,first:early.observed,second:late.observed});
  return {status:'checked',first:left,second:right,shared:left.matches.filter(item=>secondKeys.has(key(item))),
   firstOnly,secondOnly,sameRuleDifferentSign};
 };
 const layers=Object.fromEntries(['seun','wolun','ilun'].map(level=>{
  const a=first.layers?.[level],b=second.layers?.[level];
  return [level,{firstPillar:a?.pillar.pillar??null,secondPillar:b?.pillar.pillar??null,
   stem:meet(a?.evidence.stem,b?.evidence.stem),branch:meet(a?.evidence.branch,b?.evidence.branch)}];
 }));
 const checked=Object.values(layers).flatMap(layer=>[layer.stem,layer.branch]).filter(row=>row.status==='checked').length;
 const concurrentWindowPeriods=compareConcurrentWindowPeriods(first,second);
 const conditionalDualContacts=compareConditionalDateDualContacts(concurrentWindowPeriods,review.position==='hour'?review.hourBranches:review.dayBranches);
 const conditionalStemSwaps=compareConditionalDateStemSwaps(concurrentWindowPeriods,review.dayStemCases);
 return {...base,status:checked===6?'compared':checked?'partial':'withheld',layers,cueCoverage:compareDateCueCoverage(first,second),occupiedDays:compareOccupiedDays(first,second),occupiedSolarPeriods:compareOccupiedSolarPeriods(first,second),concurrentWindowPeriods,occupiedDateRuleDurations:compareOccupiedDateRuleDurations(concurrentWindowPeriods),occupiedDualContacts:compareOccupiedDateDualContacts(concurrentWindowPeriods,review.confirmedDayStem),possibleHourBranchRules:comparePossibleBirthBranchRules(review.hourBranches,first,second,'hour'),
  ...(review.dayBranches?{possibleDayBranchRules:comparePossibleBirthBranchRules(review.dayBranches,first,second,'day'),possibleDayBranchWindowEvidence:comparePossibleBranchWindows(review.dayBranches,first,second)}:{}),
  ...(review.hourBranches?{possibleHourBranchWindowEvidence:comparePossibleBranchWindows(review.hourBranches,first,second)}:{}),
  ...(conditionalDualContacts?{conditionalDualContacts}:{}),...(conditionalStemSwaps?{conditionalStemSwaps}:{})};
}

export {createOccupiedNamedRolePaths} from './date-occupied-named-role-paths.mjs';
