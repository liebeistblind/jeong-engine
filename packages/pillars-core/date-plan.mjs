import {readCivil} from './index.mjs';

export const DATE_PLAN_PROFILE='jeong-date-plan-fit@2';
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

export function assessDateFit(plan,date,weekday){
 const weekend=weekday===0||weekday===6;
 const needs=[];
 const reasons=[];
 if(plan.availability==='weekdays'&&weekend || plan.availability==='weekend'&&!weekend){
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


/** A blackout covers time spent on that date, not an end exactly when it begins. */
export function dateFitForWindowDates(fit,plan,date,window){
 if(window?.status!=='checked')return fit;
 const needs=[];
 if(window.rollbackDate&&plan.unavailableDates.includes(window.rollbackDate)){
  needs.push({id:'unavailable-rollback-date',text:'The clock moves back into '+window.rollbackDate+', which is marked unavailable.'});
 }
 if(window.date!==date&&window.occupiesEndDate&&plan.unavailableDates.includes(window.date)){
  needs.push({id:'unavailable-end-date',text:'This window continues into '+window.date+', which is marked unavailable.'});
 }
 return needs.length?{...fit,status:'outside-plan',needs:[...fit.needs,...needs]}:fit;
}
/** Duration is a practical condition, based on resolved instants only. */
export function dateFitForDuration(fit,required,elapsed){
 if(required===null||!Number.isFinite(elapsed)||fit.status==='outside-plan'||fit.status==='confirm-clock')return fit;
 if(elapsed<required){
  return {...fit,status:'outside-plan',needs:[...fit.needs,{id:'duration-short',
   text:'Only '+elapsed+' elapsed minutes are available; you need at least '+required+'.'}]};
 }
 return {...fit,reasons:[...fit.reasons,{id:'duration-fit',text:'Meets your minimum of '+required+' elapsed minutes.'}]};
}