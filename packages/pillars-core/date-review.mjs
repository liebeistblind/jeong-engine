import {chart,readCivil,timingAt,utcOptions} from './index.mjs';
import {timingPeriodEvidenceFor} from './timing-analysis.mjs';

import {datePlanFor,assessDateFit,dateFitAtClock,checklistForDatePurpose} from './date-plan.mjs';

export const DATE_REVIEW_PROFILE='jeong-candidate-dates@2';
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

/** Compare a short range of candidate dates, in calendar order, at an explicit reference clock. */
export function reviewCandidateDates(birth,options={}){
 const {start,end,time='',zone=birth?.zone??'Asia/Seoul',dayRule=birth?.dayRule??'midnight',
  fold='',position='day',purpose='meeting',availability='any',readyFrom='',preferredWeekdays=[]}=options;
 const reference=time||'12:00';
 if(!Object.hasOwn(purposes,purpose))throw RangeError('Choose a supported purpose.');
 if(!['year','month','day','hour'].includes(position))throw RangeError('Choose a supported birth position.');
 const plan=datePlanFor({availability,readyFrom,preferredWeekdays});
 if(!['midnight','late-rat'].includes(dayRule)||!['','earlier','later'].includes(fold))throw RangeError('Choose a supported date-review clock setting.');
 const dates=candidateDates(start,end,reference);
 utcOptions('2000-01-01','12:00',zone);
 const {birthDate,birthTime,zone:birthZone,dayRule:birthRule,fold:birthFold,birthLongitude}=birth??{};
 const reading=chart({birthDate,birthTime,zone:birthZone,dayRule:birthRule,fold:birthFold,birthLongitude});
 const rows=dates.map(civil=>{
  const date=civil.toISOString().slice(0,10),weekday=civil.getUTCDay();
  const fit=assessDateFit(plan,date,weekday);
  const base={date,weekday,utc:null,layers:null,fit};
  if(fit.status==='outside-plan')return {...base,status:'excluded',reason:fit.needs[0].id};
  const clocks=utcOptions(date,reference,zone);
  const clockIssue=!clocks.length?'clock-gap':clocks.length>1&&!fold?'clock-ambiguous':null;
  if(clockIssue)return {...base,status:'unavailable',reason:clockIssue,fit:dateFitAtClock(fit,clockIssue)};
  let timing;
  try{timing=timingAt({date,time,zone,dayRule,fold});}
  catch(error){
   if(error.message!=='Year and month overlays are unavailable outside solar-cycle years 1901 through 2099.')throw error;
   return {...base,status:'unavailable',reason:'solar-cycle-range',utc:new Date(fold==='later'?clocks.at(-1):clocks[0]).toISOString()};
  }
  const layers=Object.fromEntries(['seun','wolun','ilun'].map(level=>[level,{
   pillar:timing[level].pillar,evidence:timingPeriodEvidenceFor(reading,timing[level].pillar)[position],
  }]));
  return {...base,status:'reviewed',utc:timing.observationUtc,layers};
 });
 return {profile:DATE_REVIEW_PROFILE,purpose:{id:purpose,...purposes[purpose],checklist:checklistForDatePurpose(purpose)},position,availability,plan,
  clock:{zone,dayRule,fold,reference,timeMode:time?'entered':'local-noon'},rows};
}
