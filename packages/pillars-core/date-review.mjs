import {dateRuleWindowFractions} from './date-rule-window-fractions.mjs';
import {pairedRuleDuration,pairedRuleWindowShares} from './date-paired-rule-duration.mjs';
import {timingNatalRoleContextFor} from './timing-natal-role-context.mjs';
import {ilunPillarAtInstant,solarTimingAtInstant} from './index.mjs';
import {chart,civilClockAt,natalClockCoverageFor,readCivil,timingAt,utcOptions,ZONES} from './index.mjs';
import {natalInteractionRulesFor} from './natal-interactions.mjs';
import {timingPeriodEvidenceFor,timingRoleTrace} from './timing-analysis.mjs';
import {timingOutlookForLayer} from './timing-outlook.mjs';

import {datePlanFor,assessDateFit,dateFitAtClock,dateFitForDuration,dateFitForWindowDates,checklistForDatePurpose,dateDurationThreshold} from './date-plan.mjs';

import {resolvePlannerReadyClock,dateFitForClockReadiness,dateReadyThreshold} from './date-ready-clock.mjs';

import {dateWindowEnd,compareDateWindow} from './date-window.mjs';
import {viewerEndFits,viewerEndWindowFor,viewerStartFits,viewerStartWindowFor} from './viewer-start-window.mjs';

export const DATE_REVIEW_PROFILE='jeong-candidate-dates@3';
const DAY=86400000;
const MAX_DAYS=14;
const purposes=Object.freeze({
 conversation:Object.freeze({label:'A planned conversation',question:'What time gives everyone enough privacy, time to talk and room to say no?'}),
 meeting:Object.freeze({label:'A group meeting',question:'Check shared availability, travel and preparation time before choosing a date.'}),
 project:Object.freeze({label:'A flexible project start',question:'What needs to be ready before the first session, and which dates leave time for that?'}),
});

function candidateDates(start,end,reference){
 const first=readCivil(start,reference),last=readCivil(end,reference);
 if(first>last)throw RangeError('The last date cannot be before the first date.');
 const count=(last-first)/DAY+1;
 if(count>MAX_DAYS)throw RangeError('Review at most '+MAX_DAYS+' dates at a time.');
 return Array.from({length:count},(_,index)=>new Date(first+index*DAY));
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

/** Keep the start and finish on the same hypothetical UTC interval; select neither. */
function repeatedWindowPairs(starts,finishes,zone,{minimumMinutes,ready,viewerZone,visitorWindow,visitorEnd}){
 if(starts.length<2||finishes.length<2)return null;
 const choices=clocks=>[['earlier',clocks[0]],['later',clocks.at(-1)]];
 return choices(starts).flatMap(([startOccurrence,start])=>choices(finishes).map(([endOccurrence,end])=>{
  const elapsedMinutes=end>start?(end-start)/60000:null;
  const durationCheck=dateDurationThreshold(minimumMinutes,elapsedMinutes);
  const readyCheck=elapsedMinutes!==null?dateReadyThreshold(ready,new Date(start).toISOString()):null;
  const viewerClock=viewerZone&&elapsedMinutes!==null?
   {zone:viewerZone,start:civilClockAt(start,viewerZone),end:civilClockAt(end,viewerZone)}:null;
  const viewerStartCheck=viewerClock?viewerStartFits(visitorWindow,viewerClock.start):null;
  const viewerEndCheck=viewerClock?viewerEndFits(visitorEnd,viewerClock.end):null;
  return {
   start:{occurrence:startOccurrence,...civilClockAt(start,zone)},
   end:{occurrence:endOccurrence,...civilClockAt(end,zone)},
   elapsedMinutes,...(durationCheck?{durationCheck}:{}),...(readyCheck?{readyCheck}:{}),
   ...(viewerClock?{viewerClock}:{}),
   ...(viewerStartCheck?{viewerStartCheck}:{}),...(viewerEndCheck?{viewerEndCheck}:{}),
  };
 }));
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

/** Compare two optional viewer windows on each single hypothetical interval, without choosing it. */
function summarizeRepeatedViewerWindows(alternatives,visitorWindow,visitorEnd){
 if(!alternatives||!visitorWindow||!visitorEnd)return null;
 const usable=alternatives.filter(row=>row.viewerClock);
 const count=usable.filter(row=>row.viewerStartCheck?.status==='inside-start-window'&&row.viewerEndCheck?.status==='inside-end-window').length;
 return {usable:usable.length,both:count};
}

/** Hour evidence is conditional. Preserve the bounds supplied by actual
 * possible birth charts without moving any feasible chart into the confirmed result. */
function possibleBirthBranches(reading,birth,position){
 if(!reading||birth.birthTime||reading.pillars?.[position]?.branch||
  reading.candidateAgreement?.signs?.[position]?.branch?.value)return null;
 if(birth.birthLongitude!=null&&birth.birthLongitude!=='')return {status:'withheld',reason:'longitude-correction-unresolved'};
 const {charts}=natalClockCoverageFor(birth);
 const positions=['year','month','day'];
 const consistent=charts.length&&charts.every(chart=>positions.every(position=>['stem','branch'].every(axis=>{
  const confirmed=reading.pillars?.[position]?.[axis]??reading.candidateAgreement?.signs?.[position]?.[axis]?.value;
  return !confirmed||chart[position]?.[axis]===confirmed;
 })));
 if(!consistent)return {status:'withheld',reason:charts.length?'confirmed-signs-disagree':'no-supported-clock'};
 const branches=[...new Set(charts.map(chart=>chart[position]?.branch).filter(Boolean))];
 return branches.length?{status:'conditional',branches}:{status:'withheld',reason:position+'-branch-unavailable'};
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
 if(windowEnd&&endDayOffset===0&&windowEnd<=reference&&!(fold==='earlier'&&endFold==='later')){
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
 const {birthDate,birthTime,zone:birthZone,dayRule:birthRule,fold:birthFold,birthLongitude}=birth??{};
 const reading=birth?chart({birthDate,birthTime,zone:birthZone,dayRule:birthRule,fold:birthFold,birthLongitude}):null;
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
   const alternatives=ambiguous&&!endFold?repeatedWindowPairs(clocks,finishOptions(date,finish),zone,{minimumMinutes:plan.minimumMinutes,ready,viewerZone,visitorWindow,visitorEnd}):null;
   const repeatedPairPlan=summarizeRepeatedPairPlan(alternatives,{minimumMinutes:plan.minimumMinutes,ready});
   const repeatedViewerWindows=summarizeRepeatedViewerWindows(alternatives,visitorWindow,visitorEnd);
   return {...base,status:'unavailable',reason:clockIssue,fit:dateFitAtClock(fit,clockIssue),
    ...(ambiguous?{repeatedLocalClocks:repeatedLocalClocks('start',clocks,zone,resolvedFinishForStartOptions(date,finish))}:{}),
    ...(alternatives?{repeatedWindowPairs:alternatives}:{}),...(repeatedPairPlan?{repeatedPairPlan}:{}),
    ...(repeatedViewerWindows?{repeatedViewerWindows}:{})};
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
  const finishChoices=window?.clockIssue==='end-clock-ambiguous'?
   repeatedLocalClocks('end',utcOptions(window.date,window.time,zone),zone,Date.parse(utc)):null;
  const dated={...base,utc,viewerClock,...(finishChoices?{repeatedLocalClocks:finishChoices}:{}),
   ...(visitorWindow?{viewerStartFit:viewerStartFits(visitorWindow,viewerClock?.start)}:{}),
   ...(visitorEnd?{viewerEndFit:viewerEndFits(visitorEnd,viewerClock?.end)}:{}),selectedOccurrence:clocks.length>1?fold:null,window,fit:window?.clockIssue?dateFitAtClock(fit,window.clockIssue):dateFitForDuration(dateFitForWindowDates(fit,plan,date,window),plan.minimumMinutes,window?.elapsedMinutes)};
  if(!reading)return {...dated,status:'reviewed'};
  const readLevel=(level,pillar)=>{
   const positions=timingPeriodEvidenceFor(reading,pillar),roleTrace=timingRoleTrace(reading,pillar);
   const active={pillar,positions,roleTrace,status:'at-candidate'};
   const rolePairs=timingNatalRoleContextFor(reading,{[level]:active},null).contextualRolePairs[level];
   const contextualRoles=rolePairs?.filter(pair=>pair.position===position)??null;
   return {layer:{pillar,evidence:positions[position],contextualRoles},outlook:timingOutlookForLayer(level,active)};
  };
  const timing=timingAt({date,time,zone,dayRule,fold,allowPartialSolarRange:true});
  const contextualWindow=compareDateWindow(date,clock,timing,window);
  const occupiedContext=occupiedTimingContext(reading,position,clock,utc,window?.utc,contextualWindow?.changed,contextualWindow?.dayBoundaries);
  const reviewedWindow=occupiedContext?{...contextualWindow,occupiedContext}:contextualWindow;
  if(!timing.seun){
   const {layer,outlook}=readLevel('ilun',timing.ilun.pillar);
   return {...dated,status:'partial-timing',reason:'solar-cycle-range',
    layers:{ilun:layer},saju:{day:outlook,month:null,year:null},window:reviewedWindow};
  }
  const layers={},saju={};
  for(const [level,key] of [['seun','year'],['wolun','month'],['ilun','day']]){
   const {layer,outlook}=readLevel(level,timing[level].pillar);
   layers[level]=layer;saju[key]=outlook;
  }
  return {...dated,status:'reviewed',layers,saju,window:reviewedWindow};
 });
 const shortlist=Object.fromEntries(shortlistLanes.map(lane=>[lane,[]]));
 for(const row of rows)shortlist[dateShortlistLane(row)].push(row.date);
 return {profile:DATE_REVIEW_PROFILE,shortlist,mode:reading?'with-birth-evidence':'schedule-only',purpose:{id:purpose,...purposes[purpose],checklist:checklistForDatePurpose(purpose)},position,availability,plan,
  ...(reading&&position==='hour'?{hourBranches:possibleBirthBranches(reading,{birthDate,birthTime,zone:birthZone,dayRule:birthRule,birthLongitude},'hour')}:{}),
  ...(reading&&position==='day'&&reading.candidateAgreement?.signs?.day?.branch?.status==='ambiguous'?
   {dayBranches:possibleBirthBranches(reading,{birthDate,birthTime,zone:birthZone,dayRule:birthRule,birthLongitude},'day')}:{}),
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
function occupiedElapsedByPillar(snapshot,level='ilun'){
 if(!snapshot)return null;
 const first=Date.parse(snapshot.start.utc),end=Date.parse(snapshot.finish.utc);
 if(!(end>first)||Date.parse(snapshot.lastOccupied.utc)!==end-1)return null;
 const boundaries=snapshot.cutovers.filter(edge=>edge.levels.includes(level));
 const elapsed=new Map();
 let sign=snapshot.start.pillars[level],from=first;
 if(!sign)return null;
 const add=(key,ms)=>elapsed.set(key,(elapsed.get(key)??0)+ms);
 for(const edge of boundaries){
  const at=Date.parse(edge.utc);
  if(!(at>from&&at<end)||edge.before.pillars[level]!==sign||!edge.after.pillars[level])return null;
  add(sign,at-from);sign=edge.after.pillars[level];from=at;
 }
 if(!sign||snapshot.lastOccupied.pillars[level]!==sign)return null;
 add(sign,end-from);
 return {elapsedMs:end-first,byPillar:[...elapsed].map(([pillar,elapsedMs])=>({pillar,elapsedMs}))};
}

/** Compare witnessed time inside two scheduled windows, not their excluded finishes. */
function compareOccupiedDays(first,second){
 if(!first.window&&!second.window)return null;
 function collect(row){
  const snapshot=row.window?.occupiedContext;
  if(!snapshot)return {status:row.status==='excluded'?'outside-plan':
   row.window?.clockIssue?'clock-unresolved':'not-checked',sequence:[]};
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

const concurrentDateLevels=['seun','wolun','ilun'];

function concurrentWindowPeriods(row){
 const snapshot=row.window?.occupiedContext;
 if(!snapshot)return {status:row.status==='excluded'?'outside-plan':
  row.window?.clockIssue?'finish-clock-unresolved':row.reason==='clock-gap'||row.reason==='clock-ambiguous'?'start-clock-unresolved':'not-checked',
  withheld:concurrentDateLevels,slices:[],changed:[]};
 const start=Date.parse(snapshot.start.utc),end=Date.parse(snapshot.finish.utc);
 if(!(end>start)||Date.parse(snapshot.lastOccupied.utc)!==end-1)
  return {status:'not-checked',withheld:concurrentDateLevels,slices:[],changed:[]};
 const coverage=Object.fromEntries(concurrentDateLevels.map(level=>[level,occupiedElapsedByPillar(snapshot,level)]));
 const withheld=concurrentDateLevels.filter(level=>!coverage[level]);
 if(withheld.length===concurrentDateLevels.length)return {status:'not-checked',withheld,slices:[],changed:[]};
 // Keep each rule attached to the natal anchor, sampled instant and occupied level.
 // Never borrow the entered window's excluded finish or a different level's evidence.
 const observed=sample=>({
  pillars:Object.fromEntries(concurrentDateLevels.map(level=>[level,coverage[level]?sample.pillars[level]:null])),
  natalEvidence:Object.fromEntries(concurrentDateLevels.map(level=>[level,coverage[level]?sample.periodEvidence[level]:null])),
 });
 const periods=[{utc:snapshot.start.utc,from:start,...observed(snapshot.start),changes:[]}];
 const allChanged=new Set();
 for(const edge of snapshot.cutovers){
  const changes=concurrentDateLevels.filter(level=>coverage[level]&&edge.levels.includes(level));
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
 return {status:withheld.length?'partial':'checked',withheld,slices,changed:concurrentDateLevels.filter(level=>allChanged.has(level))};
}

/** Read the observed pillars together on the same elapsed interval, never as a cross-product. */
function compareConcurrentWindowPeriods(first,second){
 if(!first.window&&!second.window)return null;
 return {first:concurrentWindowPeriods(first),second:concurrentWindowPeriods(second)};
}

/** Compare observed exact natal-rule duration, not the number of levels
 * showing that rule. A date with missing clock or anchor has no negative. */
function compareOccupiedDateRuleDurations(windows){
 if(!windows)return null;
 const axes=['stem','branch'];
 const read=window=>{
  const rows=new Map(),families=new Map();
  const unresolved=Object.fromEntries(axes.map(axis=>[axis,0]));
  const elapsedMs=window.slices.reduce((total,slice)=>total+slice.elapsedMs,0);
  for(const slice of window.slices)for(const axis of axes){
   const layers=concurrentDateLevels.map(level=>[level,slice.natalEvidence[level]?.[axis]]);
   const partial=layers.some(([,basis])=>!basis?.natal||!basis.observed);
   if(partial)unresolved[axis]+=slice.elapsedMs;
   const observed=new Map();
   for(const [level,basis] of layers){
    if(!basis?.natal||!basis.observed)continue;
    for(const rule of basis.matches){
     if(rule.category!=='structural-relation'||rule.id==='hidden-combination')continue;
     const key=JSON.stringify([axis,basis.natal,basis.observed,rule.id]);
     const item=observed.get(key)??{axis,natal:basis.natal,observed:basis.observed,id:rule.id,label:rule.label,levels:[]};
     item.levels.push(level);observed.set(key,item);
    }
   }
   const duringSlice=new Map();
   for(const [key,item] of observed){
    const familyKey=JSON.stringify([item.axis,item.natal,item.id]);
    const matched=duringSlice.get(familyKey)??{axis:item.axis,natal:item.natal,id:item.id,label:item.label,signs:new Set()};
    matched.signs.add(item.observed);duringSlice.set(familyKey,matched);
    const row=rows.get(key)??{...item,elapsedMs:0,partlyCheckedWhenPresentMs:0,spans:[]};
    row.elapsedMs+=slice.elapsedMs;
    if(partial)row.partlyCheckedWhenPresentMs+=slice.elapsedMs;
    row.spans.push({startUtc:slice.startUtc,endExclusiveUtc:slice.endExclusiveUtc,elapsedMs:slice.elapsedMs,levels:item.levels});
    rows.set(key,row);
   }
   // A rule family may match different signs on two occupied levels at once.
   // Count each elapsed slice only once, and keep the separate sign set.
   for(const [key,{signs,...identity}] of duringSlice){
    const family=families.get(key)??{...identity,signs:new Set(),elapsedMs:0,partlyCheckedWhenPresentMs:0,spans:[]};
    family.elapsedMs+=slice.elapsedMs;
    if(partial)family.partlyCheckedWhenPresentMs+=slice.elapsedMs;
    for(const sign of signs)family.signs.add(sign);
    families.set(key,family);
   }
  }
  return {status:window.status,elapsedMs:elapsedMs||null,unresolved,rows,families};
 };
 const a=read(windows.first),b=read(windows.second);
 const info=({status,elapsedMs,unresolved})=>({status,elapsedMs,unresolved});
 const side=(window,key,axis,lane)=>{
  if(window.elapsedMs===null)return {status:window.status,elapsedMs:null,unresolvedMs:null,spans:[]};
  const row=window[lane].get(key),elapsedMs=row?.elapsedMs??0;
  const unresolvedMs=window.unresolved[axis]-(row?.partlyCheckedWhenPresentMs??0);
  return {status:unresolvedMs?'partial':'checked',elapsedMs,unresolvedMs,spans:row?.spans??[]};
 };
 const compareRows=(key,axis,lane)=>{
  const first=side(a,key,axis,lane),second=side(b,key,axis,lane);
  // A known match already covers its slice even if a layer is missing.
  // Only the remaining unidentified time can extend the checked duration.
  const limits=entry=>entry.elapsedMs===null?null:{
   observedMs:entry.elapsedMs,upperMs:entry.elapsedMs+entry.unresolvedMs,
  };
  const left=limits(first),right=limits(second);
  const comparison=!left||!right?'not-comparable':
   left.observedMs>right.upperMs?'first-longer':
   right.observedMs>left.upperMs?'second-longer':
   first.unresolvedMs||second.unresolvedMs?'ordering-unresolved':'equal-checked';
  const fractions=dateRuleWindowFractions(left&&{...left,windowMs:a.elapsedMs},right&&{...right,windowMs:b.elapsedMs});
  return {first,second,durationBounds:{first:left,second:right,comparison},windowFractions:fractions};
 };
 const rules=[...new Set([...a.rows.keys(),...b.rows.keys()])].map(key=>{
  const {axis,natal,observed,id,label}=a.rows.get(key)??b.rows.get(key);
  return {axis,natal,observed,id,label,...compareRows(key,axis,'rows')};
 });
 const ruleFamilies=[...new Set([...a.families.keys(),...b.families.keys()])].flatMap(key=>{
  const left=a.families.get(key),right=b.families.get(key);
  const {axis,natal,id,label}=left??right;
  const signs={first:[...left?.signs??[]],second:[...right?.signs??[]]};
  if(new Set([...signs.first,...signs.second]).size<2)return [];
  return [{axis,natal,id,label,signs,...compareRows(key,axis,'families')}];
 });
 return {first:info(a),second:info(b),rules,ruleFamilies};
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
 return {status:'conditional',firstIlun:earlier,secondIlun:later,rules};
}

/** Keep each feasible natal branch fixed through both reviewed windows.
 * This sums occupied time for each rule independently, not across possible
 * birth charts or across different rules that can apply to the same time. */
function comparePossibleBranchWindows(coverage,first,second){
 if(coverage?.status!=='conditional')return null;
 const read=row=>{
  const snapshot=row.window?.occupiedContext;
  const elapsed=occupiedElapsedByPillar(snapshot);
  if(!elapsed)return null;
  const samples=[snapshot.start,...snapshot.cutovers.map(item=>item.after),snapshot.lastOccupied];
  const branches=new Map();
  for(const sample of samples){
   const pillar=sample.pillars.ilun,branch=sample.dayEvidence?.branch?.observed;
   if(!pillar||!branch||branches.has(pillar)&&branches.get(pillar)!==branch)return null;
   branches.set(pillar,branch);
  }
  if(elapsed.byPillar.some(item=>!branches.has(item.pillar)))return null;
  return {...elapsed,byPillar:elapsed.byPillar.map(row=>({...row,branch:branches.get(row.pillar)}))};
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
  for(const [side,window] of [['first',a],['second',b]])for(const span of window?.byPillar??[]){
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
  return [{id,label,...summary,branchCases,windowShares}];
 });
 return {status:partial?'partial':'checked',firstElapsedMs:a?.elapsedMs??null,secondElapsedMs:b?.elapsedMs??null,alternatives,pairedComparisons,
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
 return {...base,status:checked===6?'compared':checked?'partial':'withheld',layers,cueCoverage:compareDateCueCoverage(first,second),occupiedDays:compareOccupiedDays(first,second),occupiedSolarPeriods:compareOccupiedSolarPeriods(first,second),concurrentWindowPeriods,occupiedDateRuleDurations:compareOccupiedDateRuleDurations(concurrentWindowPeriods),possibleHourBranchRules:comparePossibleBirthBranchRules(review.hourBranches,first,second,'hour'),
  ...(review.dayBranches?{possibleDayBranchRules:comparePossibleBirthBranchRules(review.dayBranches,first,second,'day'),possibleDayBranchWindowEvidence:comparePossibleBranchWindows(review.dayBranches,first,second)}:{}),
  ...(review.hourBranches?{possibleHourBranchWindowEvidence:comparePossibleBranchWindows(review.hourBranches,first,second)}:{})};
}
