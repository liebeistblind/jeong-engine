import {civilDateAt,readCivil,timingAt,utcOptions} from './index.mjs';
import {observedIlunCutovers} from './civil-ilun-cutovers.mjs';

const DAY=86400000;
const levels=['seun','wolun','ilun'];
// Combined timing checks still preserve Ilun when a solar layer cannot be compared.

/** Extra civil dates visited by one exact, positive, half-open booking. */
export function occupiedDateExtent(date,endDate,zone,start,end,candidates){
 // An event occupies [start, end). A gap can make the date begin after 00:00.
 // An earlier repeat inside that interval also counts if the clock left and re-entered the end date.
 const occupiesEndDate=endDate===date||civilDateAt(end-1,zone)===endDate||
  candidates.some(candidate=>candidate>=start&&candidate<end);
 // A repeated midnight may re-enter the start date after a return to the day before it.
 // Check the instant just before the later midnight, but only inside the booked interval.
 const midnightClocks=utcOptions(date,'00:00',zone);
 const reentry=midnightClocks.length>1?midnightClocks.at(-1):null;
 const previousAtReentry=reentry!==null&&start<reentry&&reentry<=end?civilDateAt(reentry-1,zone):null;
 const rollbackDate=previousAtReentry&&previousAtReentry<date?previousAtReentry:null;
 return {occupiesEndDate,rollbackDate};
}

export function dateWindowEnd(date,{time,windowEnd,zone,endFold,endDayOffset=0},startUtc){
 if(!windowEnd)return null;
 const endDate=new Date(readCivil(date)+endDayOffset*DAY).toISOString().slice(0,10);
 const base={date:endDate,time:windowEnd,utc:null,elapsedMinutes:null,wallMinutes:null,selectedOccurrence:null,occupiesEndDate:null,rollbackDate:null,clockIssue:null,status:'unresolved',changed:[]};
 if(endDate>'2099-12-31')return {...base,clockIssue:'end-date-range'};
 const candidates=utcOptions(endDate,windowEnd,zone);
 if(!candidates.length)return {...base,clockIssue:'end-clock-gap'};
 if(candidates.length>1&&!endFold)return {...base,clockIssue:'end-clock-ambiguous'};
 const end=endFold==='later'?candidates.at(-1):candidates[0];
 const start=Date.parse(startUtc);
 if(end<=start)return {...base,clockIssue:'clock-order'};
 const {occupiesEndDate,rollbackDate}=occupiedDateExtent(date,endDate,zone,start,end,candidates);
 return {...base,status:'checked',utc:new Date(end).toISOString(),selectedOccurrence:candidates.length>1?endFold:null,occupiesEndDate,rollbackDate,
  elapsedMinutes:(end-start)/60000,wallMinutes:(readCivil(endDate,windowEnd)-readCivil(date,time))/60000};
}

function checkedBoundaries(level,start,finish){
 const within=ms=>ms>Date.parse(start.observationUtc)&&ms<=Date.parse(finish.observationUtc);
 const {startUtc,startTerm}=finish[level];
 return within(Date.parse(startUtc))?[{kind:'solar-term',name:startTerm??'Start of Spring',utc:startUtc}]:[];
}

/** Show agreement or disagreement at two timestamps, not an assumption about the whole day. */
export function compareDateWindow(date,clock,start,end){
 if(!end||end.status!=='checked')return end;
 if(!start)return {...end,status:'timing-unavailable'};
 const finish=timingAt({date:end.date,time:end.time,zone:clock.zone,dayRule:clock.dayRule,fold:clock.endFold,allowPartialSolarRange:true});
 const available=levels.filter(level=>start[level]&&finish[level]);
 const dayBoundaries=observedIlunCutovers(clock,Date.parse(start.observationUtc),Date.parse(finish.observationUtc));
 const witness=dayBoundaries.length?{dayBoundaries}:{};
 const changed=available.flatMap(level=>{
  const before=start[level].pillar.pillar,after=finish[level].pillar.pillar;
  if(before===after)return [];
  const boundaries=level==='ilun'?dayBoundaries:checkedBoundaries(level,start,finish);
  const boundary=boundaries.at(-1)??null;
  const boundaryPosition=!boundary?null:boundary.utc===end.utc?'at-end':'within';
  return [{level,before,after,boundary,boundaryPosition,
   ...(boundaries.length>1?{earlierBoundaries:boundaries.slice(0,-1)}:{})}];
 });
 if(available.length!==levels.length)return {...end,...witness,status:'timing-unavailable',changed,
  dayEndpoints:{before:start.ilun.pillar.pillar,after:finish.ilun.pillar.pillar}};
 return {...end,...witness,status:changed.length?'different-at-endpoints':'same-at-endpoints',changed};
}
