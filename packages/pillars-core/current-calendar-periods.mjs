import {civilClockAt, compareDaeunObservationPossibilities, daeunObservationPossibilities, daeunPeriodAtAge, ilunPillarAtInstant, solarTimingAtInstant} from './index.mjs';
import {DAEUN_ELAPSED_YEAR_MS, modeledDaeunCalendarWindow} from './daeun-windows.mjs';

const FIRST_CIVIL_DATE='1901-01-01';
const LAST_CIVIL_DATE='2099-12-31';
const SOLAR_SEARCH_START=Date.UTC(1900,11,30);
const SOLAR_SEARCH_END=Date.UTC(2100,2,1);
const unresolved=(status)=>Object.freeze({status,pillar:null});
const current=({pillar,...details})=>Object.freeze({
 status:'current',
 pillar:Object.freeze({...pillar}),
 ...details,
});

function currentDaeun(daeun,birthClock,instantMs){
 const birthUtcMs=typeof birthClock?.utc==='string'&&birthClock.status==='resolved'
  ?Date.parse(birthClock.utc):NaN;
 if(Number.isFinite(birthUtcMs)&&instantMs<birthUtcMs)return unresolved('before-birth');
 if(daeun?.status==='chart-unresolved')return unresolved('birth-month-unresolved');
 if(!['forward','reverse'].includes(daeun?.direction))return unresolved('direction-not-selected');
 if(!Number.isFinite(birthUtcMs))return unresolved('birth-time-required');

 const period=daeunPeriodAtAge(daeun,(instantMs-birthUtcMs)/DAEUN_ELAPSED_YEAR_MS);
 if(period.status!=='active')return unresolved(period.status);
 const window=modeledDaeunCalendarWindow(period,birthUtcMs);
 return current({pillar:period.pillar,order:period.order,...(window?{
  startUtc:window.startUtc,endExclusiveUtc:window.endExclusiveUtc,
 }:{}),direction:daeun.direction});
}

/**
 * Inspect the feasible birth-minute outcomes on demand, separately from an
 * exact current Daeun. No occurrence, direction or probability is guessed.
 */
export function currentDaeunOptions(birth,periods){
 if(birth?.birthTime||!['birth-month-unresolved','birth-time-required'].includes(periods?.daeun?.status))return null;
 const utc=periods.observationUtc;
 const manual=['forward','reverse'].includes(birth?.daeunDirection)?birth.daeunDirection:null;
 if(manual){
  const checked=daeunObservationPossibilities(birth,utc,manual);
  if(!checked)return null;
  return {status:checked.status,observationUtc:utc,options:checked.options.map(({month,status,order,pillar})=>
   ({month,direction:manual,status,order,pillar}))};
 }
 if(!['male','female'].includes(birth?.daeunSex))return null;
 const checked=compareDaeunObservationPossibilities(birth,utc,utc,'birth-rule');
 if(!checked)return null;
 return {status:checked.status,observationUtc:utc,options:checked.options.map(({month,direction,first})=>({month,direction,...first}))};
}

/**
 * Four current periods for an already-calculated chart and one exact UTC instant.
 * This view never fills in manual overlay inputs or reinterprets the birth clock.
 * Seun/Wolun follow solar-cycle bounds; Ilun follows the chart zone and day boundary.
 */
export function currentCalendarPeriods({birthClock,daeun,zone,dayRule}={},instantMs){
 if(!Number.isSafeInteger(instantMs)||Math.abs(instantMs)>8.64e15-86400000)
  throw new RangeError('Use an exact UTC observation instant in milliseconds.');
 if(typeof zone!=='string'||!['midnight','late-rat'].includes(dayRule))
  throw new RangeError('Use the zone and day boundary from a calculated chart.');

 const clock=Object.freeze(civilClockAt(instantMs,zone));
 // The last supported solar year has a January in the following Gregorian year.
 // Leave that decision to the solar kernel independently of Ilun's civil bounds.
 const solar=instantMs>=SOLAR_SEARCH_START&&instantMs<SOLAR_SEARCH_END
  ?solarTimingAtInstant(instantMs):null;
 const seun=solar?.seun;
 const wolun=solar?.wolun;
 const daySupported=clock.date>=FIRST_CIVIL_DATE&&clock.date<=LAST_CIVIL_DATE;
 // The civil date and the date used for the day pillar can differ after Late Rat.
 const dayPillarDate=daySupported&&dayRule==='late-rat'&&clock.time>='23:00:00'
  ?new Date(Date.parse(clock.date+'T00:00:00Z')+86400000).toISOString().slice(0,10):clock.date;
 return Object.freeze({
  observationUtc:new Date(instantMs).toISOString(),zone,clock,
  daeun:currentDaeun(daeun,birthClock,instantMs),
  seun:seun?current({pillar:seun.pillar,year:seun.year,startUtc:seun.startUtc,endExclusiveUtc:seun.endExclusiveUtc})
   :unresolved('outside-supported-range'),
  wolun:wolun?current({pillar:wolun.pillar,cycleYear:wolun.cycleYear,ordinal:wolun.ordinal,startUtc:wolun.startUtc,endExclusiveUtc:wolun.endExclusiveUtc})
   :unresolved('outside-supported-range'),
  ilun:daySupported?current({pillar:ilunPillarAtInstant(instantMs,{zone,dayRule}),date:clock.date,pillarDate:dayPillarDate})
   :unresolved('outside-supported-range'),
 });
}
