import {civilClockAt,ilunPillarAtInstant,utcOptions} from './index.mjs';

const DAY=86400000;

// A calendar window can enter a local day, roll back, then enter it again.
// Check actual cutovers rather than inferring that equal endpoint signs mean
// one unbroken day. Keep candidate timestamps only if the day pillar changes.
export function observedIlunCutovers(clock,first,last){
 if(!Number.isFinite(first)||!Number.isFinite(last)||last<=first||last-first>3*DAY)return [];
 const offset=ms=>civilClockAt(ms,clock.zone).offsetSeconds;
 const day=ms=>ilunPillarAtInstant(ms,clock).pillar;
 const points=new Map();
 const add=(ms,point)=>{
  if(ms>first&&ms<=last&&day(ms-1)!==day(ms)){
   points.set(ms,{...point,utc:new Date(ms).toISOString()});
  }
 };
 const late=clock.dayRule==='late-rat',threshold=late?'23:00':'00:00';
 const wallDay=ms=>Date.parse(civilClockAt(ms,clock.zone).date+'T00:00:00Z');
 const low=Math.min(wallDay(first),wallDay(last));
 const high=Math.max(wallDay(first),wallDay(last));
 for(let d=low-DAY;d<=high+DAY;d+=DAY){
  const localDate=new Date(d).toISOString().slice(0,10);
  if(localDate<'1901-01-01'||localDate>'2099-12-31')continue;
  for(const ms of utcOptions(localDate,threshold,clock.zone)){
   add(ms,{kind:'civil',name:late?'Late Rat':'Local midnight'});
  }
 }
 // Civil labels around a discontinuity can be skipped or repeated. Check
 // the clock offset at both ends of each short bracket, then locate a change
 // to the exact instant before checking whether it changes this day's rule.
 let previous=first,previousOffset=offset(first);
 while(previous<last){
  const step=Math.min(previous+1800000,last);
  const value=offset(step);
  if(value!==previousOffset){
   let lo=previous,hi=step;
   while(hi-lo>1){
    const mid=lo+Math.floor((hi-lo)/2);
    if(offset(mid)===previousOffset)lo=mid;else hi=mid;
   }
   add(hi,{kind:'clock-change',name:value<previousOffset?'Local clock rolls back':'Local clock moves forward'});
  }
  previous=step;previousOffset=value;
 }
 return [...points].sort(([a],[b])=>a-b).map(([,point])=>point);
}
