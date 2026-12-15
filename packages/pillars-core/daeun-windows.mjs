// The calendar conversion models elapsed time, not civil birthday age.
export const DAEUN_ELAPSED_YEAR_DAYS=365.2425;
export const DAEUN_ELAPSED_YEAR_MS=DAEUN_ELAPSED_YEAR_DAYS*86400000;

export function modeledDaeunCalendarWindow(period,birthUtcMs){
 if(!Number.isFinite(birthUtcMs)||period?.status!=='active')return null;
 const boundary=age=>{
  // Match the modeled age comparison on integer-millisecond instants.
  let elapsed=Math.ceil(age*DAEUN_ELAPSED_YEAR_MS);
  if((elapsed-1)/DAEUN_ELAPSED_YEAR_MS>=age)elapsed--;
  if(elapsed/DAEUN_ELAPSED_YEAR_MS<age)elapsed++;
  return new Date(birthUtcMs+elapsed).toISOString();
 };
 return {kind:'modeled-elapsed-window',order:period.order,yearDays:DAEUN_ELAPSED_YEAR_DAYS,
  startUtc:boundary(period.startAgeYears),endExclusiveUtc:boundary(period.endAgeYearsExclusive)};
}
