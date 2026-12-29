// The calendar conversion models elapsed time, not civil birthday age.
export const DAEUN_ELAPSED_YEAR_DAYS=365.2425;
export const DAEUN_ELAPSED_YEAR_MS=DAEUN_ELAPSED_YEAR_DAYS*86400000;

// Physical UTC instants use exact integer term distance. The displayed
// fractional age remains a Number and is not the authority for an edge.
const DAEUN_TERM_DIVISOR=259200000n;
const DAEUN_YEAR_INTEGER=BigInt(DAEUN_ELAPSED_YEAR_MS);
const DAEUN_DECADE_MS=10*DAEUN_ELAPSED_YEAR_MS;
const exactClocks=new WeakSet();
const validUtcMs=t=>Number.isSafeInteger(t)&&Math.abs(t)<=8640000000000000;
export function exactDaeunElapsedClock(birthUtcMs,termUtcMs,periodCount=10){
 if(!validUtcMs(birthUtcMs)||!validUtcMs(termUtcMs)||!Number.isSafeInteger(periodCount)||periodCount<1||periodCount>10)return null;
 const born=BigInt(birthUtcMs),term=BigInt(termUtcMs),distance=term>=born?term-born:born-term;
 // First occupied millisecond at or after the exact rational boundary.
 const first=born+(distance*DAEUN_YEAR_INTEGER+DAEUN_TERM_DIVISOR-1n)/DAEUN_TERM_DIVISOR;
 const end=first+BigInt(periodCount)*BigInt(DAEUN_DECADE_MS);
 const firstStartMs=Number(first),coverageEndMs=Number(end);
 if(!validUtcMs(firstStartMs)||!validUtcMs(coverageEndMs)||BigInt(firstStartMs)!==first||BigInt(coverageEndMs)!==end)return null;
 const clock=Object.freeze({birthUtcMs,termUtcMs,firstStartMs,coverageEndMs,periodCount,decadeMs:DAEUN_DECADE_MS});exactClocks.add(clock);return clock;
}
export function exactDaeunOrderAt(clock,instantMs){
 if(!clock||!exactClocks.has(clock)||!validUtcMs(instantMs))return null;
 if(instantMs<clock.birthUtcMs)return -1;
 if(instantMs<clock.firstStartMs)return 0;
 if(instantMs>=clock.coverageEndMs)return clock.periodCount+1;
 return Math.floor((instantMs-clock.firstStartMs)/clock.decadeMs)+1;
}

function modeledDaeunInstant(age,birthUtcMs){
 if(!Number.isFinite(birthUtcMs)||!Number.isFinite(age))return null;
 // Match the modeled age comparison on integer-millisecond instants.
 let elapsed=Math.ceil(age*DAEUN_ELAPSED_YEAR_MS);
 if((elapsed-1)/DAEUN_ELAPSED_YEAR_MS>=age)elapsed--;
 if(elapsed/DAEUN_ELAPSED_YEAR_MS<age)elapsed++;
 return new Date(birthUtcMs+elapsed).toISOString();
}

export function modeledDaeunCalendarWindow(period,birthUtcMs,termUtcMs=null){
 if(!Number.isFinite(birthUtcMs)||period?.status!=='active')return null;
 if(termUtcMs!==null&&termUtcMs!==undefined){
  const c=exactDaeunElapsedClock(birthUtcMs,termUtcMs);if(!c||!Number.isSafeInteger(period.order)||period.order<1||period.order>c.periodCount)return null;
  return {kind:'modeled-elapsed-window',order:period.order,yearDays:DAEUN_ELAPSED_YEAR_DAYS,startUtc:new Date(c.firstStartMs+(period.order-1)*c.decadeMs).toISOString(),endExclusiveUtc:new Date(c.firstStartMs+period.order*c.decadeMs).toISOString()};
 }
 return {kind:'modeled-elapsed-window',order:period.order,yearDays:DAEUN_ELAPSED_YEAR_DAYS,
  startUtc:modeledDaeunInstant(period.startAgeYears,birthUtcMs),
  endExclusiveUtc:modeledDaeunInstant(period.endAgeYearsExclusive,birthUtcMs)};
}

/** An exact edge of coverage, not a comparison with an invented adjacent period. */
export function modeledDaeunCoverageEdge(period,birthUtcMs,termUtcMs=null){
 const kind=period?.status==='before-first'?'first-start':period?.status==='after-coverage'?'coverage-end':null;
 if(!kind)return null;
 if(termUtcMs!==null&&termUtcMs!==undefined){const c=exactDaeunElapsedClock(birthUtcMs,termUtcMs);if(!c)return null;return {kind,utc:new Date(kind==='first-start'?c.firstStartMs:c.coverageEndMs).toISOString()};}
 const utc=modeledDaeunInstant(kind==='first-start'?period.startAgeYears:period.endAgeYearsExclusive,birthUtcMs);
 return utc?{kind,utc}:null;
}
