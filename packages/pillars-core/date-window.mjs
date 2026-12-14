import {readCivil,timingAt,utcOptions} from './index.mjs';

const levels=['seun','wolun','ilun'];
const unavailableRange='Year and month overlays are unavailable outside solar-cycle years 1901 through 2099.';

export function dateWindowEnd(date,{time,windowEnd,zone,endFold},startUtc){
 if(!windowEnd)return null;
 const candidates=utcOptions(date,windowEnd,zone);
 const base={time:windowEnd,utc:null,elapsedMinutes:null,wallMinutes:null,selectedOccurrence:null,clockIssue:null,status:'unresolved',changed:[]};
 if(!candidates.length)return {...base,clockIssue:'end-clock-gap'};
 if(candidates.length>1&&!endFold)return {...base,clockIssue:'end-clock-ambiguous'};
 const end=endFold==='later'?candidates.at(-1):candidates[0];
 const start=Date.parse(startUtc);
 if(end<=start)return {...base,clockIssue:'clock-order'};
 return {...base,status:'checked',utc:new Date(end).toISOString(),selectedOccurrence:candidates.length>1?endFold:null,
  elapsedMinutes:(end-start)/60000,wallMinutes:(readCivil(date,windowEnd)-readCivil(date,time))/60000};
}

function checkedBoundary(level,date,clock,start,finish){
 const within=ms=>ms>Date.parse(start.observationUtc)&&ms<=Date.parse(finish.observationUtc);
 if(level==='ilun'){
  if(clock.dayRule!=='late-rat')return null;
  const matches=utcOptions(date,'23:00',clock.zone);
  return matches.length===1&&within(matches[0])?{kind:'civil',name:'Late Rat',utc:new Date(matches[0]).toISOString()}:null;
 }
 const {startUtc,startTerm}=finish[level];
 return within(Date.parse(startUtc))?{kind:'solar-term',name:startTerm??'Start of Spring',utc:startUtc}:null;
}

/** Show agreement or disagreement at two timestamps, not an assumption about the whole day. */
export function compareDateWindow(date,clock,start,end){
 if(!end||end.status!=='checked')return end;
 let finish;
 try{finish=timingAt({date,time:end.time,zone:clock.zone,dayRule:clock.dayRule,fold:clock.endFold});}
 catch(error){
  if(error.message!==unavailableRange)throw error;
  return {...end,status:'timing-unavailable'};
 }
 if(!start)return {...end,status:'timing-unavailable'};
 const changed=levels.flatMap(level=>{
  const before=start[level].pillar.pillar,after=finish[level].pillar.pillar;
  return before===after?[]:[{level,before,after,boundary:checkedBoundary(level,date,clock,start,finish)}];
 });
 return {...end,status:changed.length?'different-at-endpoints':'same-at-endpoints',changed};
}
