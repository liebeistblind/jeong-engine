import {readCivil} from './index.mjs';

export const DATE_PLAN_PROFILE='jeong-date-plan-fit@3';
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const CHECKLIST=Object.freeze({
 conversation:Object.freeze(['Confirm both people can talk without being rushed.', 'Choose a private setting with a way to pause.', 'Keep another time available if either person wants more time.']),
 meeting:Object.freeze(['Confirm the people who need to be there can attend.', 'Leave time for travel, setup and any pre-reading.', 'Agree on a backup time or remote option.']),
 project:Object.freeze(['Confirm the first task has what it needs to begin.', 'Leave time for one dependency to slip.', 'Keep the first step reversible if a prerequisite changes.']),
});

function checkedMinimum(value){
 if(value==='')return null;
 if(!['number','string'].includes(typeof value)||!/^\d+$/.test(String(value))||Number(value)<1||Number(value)>1440){
  throw RangeError('Enter a minimum duration from 1 to 1440 whole minutes.');
 }
 return Number(value);
}

export function datePlanFor({availability='any',readyFrom='',preferredWeekdays=[],unavailableDates=[],minimumMinutes=''}={}){
 if(!['any','weekdays','weekend'].includes(availability))throw RangeError('Choose a supported availability constraint.');
 if(readyFrom!=='')readCivil(readyFrom);
 if(!Array.isArray(preferredWeekdays)||preferredWeekdays.some(v=>!Number.isInteger(v)||v<0||v>6)){
  throw RangeError('Choose supported preferred weekdays.');
 }
 if(!Array.isArray(unavailableDates)||unavailableDates.length>31||unavailableDates.some(date=>typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date))){
  throw RangeError('Enter up to 31 unavailable dates as YYYY-MM-DD.');
 }
 unavailableDates.forEach(date=>readCivil(date));
 return {profile:DATE_PLAN_PROFILE,availability,readyFrom:readyFrom||null,preferredWeekdays:[...new Set(preferredWeekdays)],
  unavailableDates:[...new Set(unavailableDates)].sort(),minimumMinutes:checkedMinimum(minimumMinutes)};
}

export function checklistForDatePurpose(purpose){
 if(!Object.hasOwn(CHECKLIST,purpose))throw RangeError('Choose a supported purpose.');
 return [...CHECKLIST[purpose]];
}

function outsideWeekdayAvailability(availability,weekday){
 const weekend=weekday===0||weekday===6;
 return availability==='weekdays'&&weekend || availability==='weekend'&&!weekend;
}

export function assessDateFit(plan,date,weekday){
 const needs=[];
 const reasons=[];
 if(outsideWeekdayAvailability(plan.availability,weekday)){
  needs.push({id:'availability',text:'Outside your chosen days of the week.'});
 }else if(plan.availability!=='any'){
  reasons.push({id:'availability',text:plan.availability==='weekdays'?'Fits your Monday–Friday availability.':'Fits your weekend availability.'});
 }
 if(!plan.readyClock&&plan.readyFrom&&date<plan.readyFrom){
  needs.push({id:'readiness',text:'Before your earliest ready date of '+plan.readyFrom+'.'});
 }else if(!plan.readyClock&&plan.readyFrom){
  reasons.push({id:'readiness',text:'On or after your ready-by date of '+plan.readyFrom+'.'});
 }
 if(plan.unavailableDates?.includes(date)){
  needs.push({id:'unavailable-date',text:'Marked unavailable in your plan.'});
 }
 const preferred=plan.preferredWeekdays.includes(weekday);
 if(preferred)reasons.push({id:'preferred-weekday',text:'Falls on your preferred '+DAYS[weekday]+'.'});
 return {status:needs.length?'outside-plan':preferred?'preferred-fit':'possible',reasons,needs};
}

export function dateFitAtClock(fit,clockStatus){
 if(fit.status==='outside-plan'||clockStatus==='resolved')return fit;
 return {...fit,status:'confirm-clock',needs:[...fit.needs,
    {id:clockStatus,text:({
   'clock-gap':'The selected local time did not occur. Try a different time.',
   'clock-ambiguous':'The selected local time occurred twice. Pick the earlier or later occurrence.',
   'end-date-range':'The next date is outside the supported calendar range. Choose an earlier candidate date.',
   'end-clock-gap':'The local end time did not occur. Try a different end time.',
   'end-clock-ambiguous':'The local end time occurred twice. Pick the earlier or later occurrence.',
   'clock-order':'The resolved end instant is not after the start. Check the selected times.',
  })[clockStatus]},
 ]};
}


/** Hard availability covers occupied local dates, not an end exactly at the start of a date. */
export function dateFitForWindowDates(fit,plan,date,window){
 if(window?.status!=='checked')return fit;
 const needs=[];
 const occupied=[];
 if(window.rollbackDate){
  occupied.push({date:window.rollbackDate,kind:'rollback',text:'The clock moves back into '+window.rollbackDate});
 }
 if(window.date!==date&&window.occupiesEndDate&&!occupied.some(day=>day.date===window.date)){
  occupied.push({date:window.date,kind:'end',text:'This window continues into '+window.date});
 }
 for(const day of occupied){
  if(plan.unavailableDates.includes(day.date))needs.push({id:'unavailable-'+day.kind+'-date',text:day.text+', which is marked unavailable.'});
  else if(outsideWeekdayAvailability(plan.availability,new Date(readCivil(day.date)).getUTCDay())){
   needs.push({id:'availability-'+day.kind+'-date',text:day.text+', outside your chosen days of the week.'});
  }
 }
 return needs.length?{...fit,status:'outside-plan',needs:[...fit.needs,...needs]}:fit;
}
/** Duration is a practical condition, based on resolved instants only. */
/** Check only elapsed duration, independently of clock selection or other requirements. */
export function dateDurationThreshold(required,elapsed){
 if(!Number.isFinite(required)||!Number.isFinite(elapsed))return null;
 const status=elapsed>=required?'meets-minimum':'below-minimum';
 // Windows are measured in UTC milliseconds; recover that exact unit from
 // elapsed minutes instead of rounding a historical offset to whole minutes.
 return {requiredMinutes:required,status,...(status==='below-minimum'?{shortfallMs:Math.round((required-elapsed)*60000)}:{})};
}

export function dateFitForDuration(fit,required,elapsed){
 const threshold=dateDurationThreshold(required,elapsed);
 if(!threshold||fit.status==='outside-plan'||fit.status==='confirm-clock')return fit;
 if(threshold.status==='below-minimum'){
  return {...fit,status:'outside-plan',needs:[...fit.needs,{id:'duration-short',
   text:'Only '+elapsed+' elapsed minutes are available; you need at least '+required+'.'}]};
 }
 return {...fit,reasons:[...fit.reasons,{id:'duration-fit',text:'Meets your minimum of '+required+' elapsed minutes.'}]};
}