import {solarTimingAtInstant} from './index.mjs';

// The day cell belongs to a civil zone. Both sides of its boundary refer to
// the same UTC event even when it falls on different dates across zones.
export function calendarPillarChange(term){
 if(term.kind!=='month-boundary')return null;
 const at=Date.parse(term.utc);
 function pillars(instant){
  const {seun,wolun}=solarTimingAtInstant(instant);
  return seun&&wolun?{year:seun.pillar,month:wolun.pillar}:null;
 }
 return {before:pillars(at-1),after:pillars(at)};
}
