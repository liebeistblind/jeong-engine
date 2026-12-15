// The calendar conversion models elapsed time, not civil birthday age.
export const DAEUN_ELAPSED_YEAR_DAYS=365.2425;
export const DAEUN_ELAPSED_YEAR_MS=DAEUN_ELAPSED_YEAR_DAYS*86400000;

function modeledDaeunInstant(age,birthUtcMs){
 if(!Number.isFinite(birthUtcMs)||!Number.isFinite(age))return null;
 // Match the modeled age comparison on integer-millisecond instants.
 let elapsed=Math.ceil(age*DAEUN_ELAPSED_YEAR_MS);
 if((elapsed-1)/DAEUN_ELAPSED_YEAR_MS>=age)elapsed--;
 if(elapsed/DAEUN_ELAPSED_YEAR_MS<age)elapsed++;
 return new Date(birthUtcMs+elapsed).toISOString();
}

export function modeledDaeunCalendarWindow(period,birthUtcMs){
 if(!Number.isFinite(birthUtcMs)||period?.status!=='active')return null;
 return {kind:'modeled-elapsed-window',order:period.order,yearDays:DAEUN_ELAPSED_YEAR_DAYS,
  startUtc:modeledDaeunInstant(period.startAgeYears,birthUtcMs),
  endExclusiveUtc:modeledDaeunInstant(period.endAgeYearsExclusive,birthUtcMs)};
}

/** An exact edge of coverage, not a comparison with an invented adjacent period. */
export function modeledDaeunCoverageEdge(period,birthUtcMs){
 const kind=period?.status==='before-first'?'first-start':period?.status==='after-coverage'?'coverage-end':null;
 if(!kind)return null;
 const utc=modeledDaeunInstant(kind==='first-start'?period.startAgeYears:period.endAgeYearsExclusive,birthUtcMs);
 return utc?{kind,utc}:null;
}
