// Research-only extension: use checked contiguous short windows, not guessed daily values.
import {observedIlunCutovers} from './civil-ilun-cutovers.mjs';
import {civilClockAt,ilunPillarAtInstant} from './index.mjs';
const H=3600000,D=24*H;
const withheld=reason=>({status:'withheld',reason});
export function extendedIlunCalendarWindow(clock,start,end,chunkHours=48){
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||end<=start||end-start>32*D)return withheld('invalid-or-unbounded-interval');
 if(!['midnight','late-rat'].includes(clock?.dayRule)||!Number.isSafeInteger(chunkHours)||chunkHours<=0||chunkHours>72)return withheld('unsupported-clock-or-chunk');
 try{
  if([start,end].some(ms=>{const date=civilClockAt(ms,clock.zone).date;return date<'1901-01-01'||date>'2099-12-31'}))return withheld('civil-date-out-of-range');
  const pillarAt=t=>ilunPillarAtInstant(t,clock).pillar;
  const events=[];let cursor=start,expected=pillarAt(start);
  while(cursor<end){const finish=Math.min(cursor+chunkHours*H,end);
   for(const m of observedIlunCutovers(clock,cursor,finish)){
    const t=Date.parse(m.utc),before=pillarAt(t-1),after=pillarAt(t);if(t<=cursor||t>finish||before!==expected||before===after)return withheld('inconsistent-cutover');events.push({...m,before,after});expected=after;
   }
   if(pillarAt(finish)!==expected)return withheld('inconsistent-chunk');cursor=finish;
  }
  const boundaries=[start,...events.map(e=>Date.parse(e.utc)),end],segments=[];
  for(let i=0;i+1<boundaries.length;i++){const lo=boundaries[i],hi=boundaries[i+1];if(hi<=lo)continue;segments.push({startUtc:new Date(lo).toISOString(),endExclusiveUtc:new Date(hi).toISOString(),elapsedMs:hi-lo,pillar:pillarAt(lo)});}
  if(!segments.length||segments.reduce((a,b)=>a+b.elapsedMs,0)!==end-start)return withheld('incomplete-segments');
  return {status:'checked',startUtc:new Date(start).toISOString(),endExclusiveUtc:new Date(end).toISOString(),elapsedMs:end-start,events,segments,endPillar:pillarAt(end)};
 }catch{return withheld('clock-or-calendar-unavailable');}
}
