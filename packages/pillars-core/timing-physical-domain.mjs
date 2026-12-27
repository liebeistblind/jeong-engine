// Use the existing calendar
// kernel; avoid the selected reference decade and never choose a missing clock.
import {chart,civilClockAt,natalClockCoverageFor,birthSolarMinuteBoundary,timingAt} from './index.mjs';
import {currentDaeun} from './current-calendar-periods.mjs';
import {dateDaeunMinuteModel} from './date-daeun-window.mjs';
import {requireDaeunBirthRuleSex} from './daeun-birth-rule-basis.mjs';
const withheld=reason=>({status:'withheld',reason,charts:[]});
const admitted=new WeakSet(),inputs=new WeakMap(),freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
export function isTimingPhysicalDomain(value){return admitted.has(value);}
// The original sanitized request is tied to the immutable trusted basis only.
export function timingPhysicalDomainInputs(value){return inputs.get(value)??null;}
const DAY=86400000,HOUR=3600000;
function localKey(wall,dayRule){return [Math.floor((wall+(dayRule==='late-rat'?HOUR:0))/DAY),Math.floor((wall+HOUR)/(2*HOUR))];}
function knownBirthMinuteStable(reading){
 const clock=reading.birthClock,start=Date.parse(clock?.utc),last=start+59999;
 if(clock?.status!=='resolved'||!Number.isSafeInteger(start)||!Number.isSafeInteger(clock.pillarWall)||birthSolarMinuteBoundary(clock))return false;
 const end=civilClockAt(last,clock.zone);
 if(end.date!==clock.civilDate||end.time.slice(0,5)!==clock.civilTime||end.offsetSeconds!==clock.utcOffsetSeconds)return false;
 return localKey(clock.pillarWall,reading.dayRule).every((v,i)=>v===localKey(clock.pillarWall+59999,reading.dayRule)[i]);
}
export function resolveTimingPhysicalDomain(birth,observation,{direction='',order=null}={}){
 const automatic=direction==='birth-rule';
 if(!['','forward','reverse','birth-rule'].includes(direction)||order!==null&&(!Number.isInteger(order)||order<1||order>10||!direction))throw RangeError('Choose a valid Daeun mode and reference');
 if(automatic)requireDaeunBirthRuleSex(birth.daeunSex);
 const {birthDate,birthTime,zone,dayRule,fold,birthLongitude,daeunSex}=birth;
 const input={birthDate,birthTime,zone,dayRule,fold,birthLongitude};
 const reading=chart({...input,...(automatic?{daeunSex}:{daeunDirection:direction})});
 const clock=reading.birthClock;
 const observedAt=timingAt({date:observation.date,time:observation.time??'',zone:observation.zone||reading.zone,dayRule:reading.dayRule,fold:observation.fold??'',allowPartialSolarRange:true});
 if(birthTime&&!knownBirthMinuteStable(reading))return withheld('recorded-minute-chart-unverified');
 const charts=birthTime?[reading.pillars]:natalClockCoverageFor(input).charts;
 const observed={},unavailable=[],inactive=[];
 for(const p of ['seun','wolun','ilun']){const s=observedAt[p]?.pillar;if(s?.stem&&s?.branch)observed[p]=s;else unavailable.push(p);}
 const now=Date.parse(observedAt.observationUtc);
 if(!birthTime)unavailable.push('daeun');
 else {
  const first=currentDaeun(reading.daeun,clock,now),late=dateDaeunMinuteModel(reading.daeun,clock);
  if(first.status==='before-birth')inactive.push('daeun'); // before the earliest occurrence of this minute
  else if(late){
   const final=currentDaeun(late.lateDaeun,late.lateClock,now);
   if(first.status==='current'&&final.status==='current'&&first.order===final.order&&first.pillar.pillar===final.pillar.pillar)observed.daeun=first.pillar;
   else if(first.status==='before-first'&&final.status==='before-first')inactive.push('daeun');
   else unavailable.push('daeun');
  }else unavailable.push('daeun');
 }
 const basis=freeze(structuredClone({status:'checked',charts,observed,unavailable,inactive,observationUtc:observedAt.observationUtc,timeMode:observedAt.timeMode}));
 admitted.add(basis);inputs.set(basis,freeze(structuredClone({birth:{...input,daeunSex},direction})));return basis;
}
