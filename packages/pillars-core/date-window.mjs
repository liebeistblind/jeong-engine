import {civilClockAt,civilDateAt,ilunPillarAtInstant,readCivil,timingAt,utcOptions} from './index.mjs';

const DAY=86400000;
const levels=['seun','wolun','ilun'];
// Combined timing checks still preserve Ilun when a solar layer cannot be compared.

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
 return {...base,status:'checked',utc:new Date(end).toISOString(),selectedOccurrence:candidates.length>1?endFold:null,occupiesEndDate,rollbackDate,
  elapsedMinutes:(end-start)/60000,wallMinutes:(readCivil(endDate,windowEnd)-readCivil(date,time))/60000};
}

// A calendar window can enter a local day, roll back, then enter it again.
// Check actual cutovers rather than inferring that equal endpoint signs mean
// one unbroken day. Keep candidate timestamps only if the day pillar changes.
function checkedIlunBoundaries(clock,start,finish){
 const first=Date.parse(start.observationUtc),last=Date.parse(finish.observationUtc);
 const offset=ms=>civilClockAt(ms,clock.zone).offsetSeconds;
 const day=ms=>ilunPillarAtInstant(ms,clock).pillar;
 const points=new Map();
 const add=(ms,point)=>{
  if(ms>first&&ms<=last&&day(ms-1)!==day(ms)){
   points.set(ms,{...point,utc:new Date(ms).toISOString()});
  }
 };
 const late=clock.dayRule==='late-rat',threshold=late?'23:00':'00:00';
 const low=Math.min(readCivil(start.ilun.date),readCivil(finish.ilun.date));
 const high=Math.max(readCivil(start.ilun.date),readCivil(finish.ilun.date));
 for(let d=low-DAY;d<=high+DAY;d+=DAY){
  const localDate=new Date(d).toISOString().slice(0,10);
  if(localDate<'1901-01-01'||localDate>'2099-12-31')continue;
  for(const ms of utcOptions(localDate,threshold,clock.zone)){
   add(ms,{kind:'civil',name:late?'Late Rat':'Local midnight'});
  }
 }
 // Civil labels around a discontinuity can be skipped or repeated. Check
 // the clock offset at both ends of each short bracket, then locate a change
 // to the exact instant before checking whether it changes this day's rule.
 let previous=first,previousOffset=offset(first);
 while(previous<last){
  const step=Math.min(previous+1800000,last);
  const value=offset(step);
  if(value!==previousOffset){
   let lo=previous,hi=step;
   while(hi-lo>1){
    const mid=lo+Math.floor((hi-lo)/2);
    if(offset(mid)===previousOffset)lo=mid;else hi=mid;
   }
   add(hi,{kind:'clock-change',name:value<previousOffset?'Local clock rolls back':'Local clock moves forward'});
  }
  previous=step;previousOffset=value;
 }
 return [...points].sort(([a],[b])=>a-b).map(([,point])=>point);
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
 const dayBoundaries=checkedIlunBoundaries(clock,start,finish);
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
