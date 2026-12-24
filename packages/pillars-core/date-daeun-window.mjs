import {currentDaeun} from './current-calendar-periods.mjs';
import {daeunPeriodAtAge} from './index.mjs';
import {DAEUN_ELAPSED_YEAR_MS,modeledDaeunCoverageEdge} from './daeun-windows.mjs';

const stamp=ms=>new Date(ms).toISOString();
const same=(a,b)=>a.status===b.status&&a.order===b.order&&a.pillar?.pillar===b.pillar?.pillar;

/** Partition the resolved half-open booking interval at modeled Daeun edges.
 * The finish is an observation, not occupied time. No missing clock is guessed.
 * Keep a nonactive or unavailable portion rather than inventing a period. */
export function checkedDateDaeunWindow(daeun,birthClock,startUtc,endUtc){
 const start=Date.parse(startUtc),end=Date.parse(endUtc);
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||end<=start)return null;
 const birth=birthClock?.status==='resolved'?Date.parse(birthClock.utc):NaN;
 const at=ms=>currentDaeun(daeun,birthClock,ms);
 const spans=[],boundaries=[];
 for(let cursor=start,checks=0;cursor<end;){
  if(++checks>32)return null;
  const period=at(cursor);
  let next=end,modelEdge=null;
  if(period.status==='current')modelEdge=Date.parse(period.endExclusiveUtc);
  else if(period.status==='before-birth'&&Number.isFinite(birth))modelEdge=birth;
  else if(period.status==='before-first'&&Number.isFinite(birth)){
   const age=(cursor-birth)/DAEUN_ELAPSED_YEAR_MS;
   const edge=modeledDaeunCoverageEdge(daeunPeriodAtAge(daeun,age),birth);
   if(edge?.kind==='first-start')modelEdge=Date.parse(edge.utc);
  }
  if(modelEdge!==null){
   // Refuse a missing/malformed bound rather than assume continuity.
   if(!Number.isSafeInteger(modelEdge)||modelEdge<=cursor)return null;
   next=Math.min(end,modelEdge);
  }
  if(!same(period,at(next-1)))return null;
  spans.push({period,startUtc:stamp(cursor),endExclusiveUtc:stamp(next),elapsedMs:next-cursor});
  if(modelEdge!==null&&modelEdge===next){
   const incoming=at(next);
   if(same(period,incoming))return null;
   boundaries.push({utc:stamp(next),before:period,after:incoming,atEnd:next===end});
  }
  cursor=next;
 }
 if(spans.reduce((n,row)=>n+row.elapsedMs,0)!==end-start)return null;
 const activeMs=spans.filter(row=>row.period.status==='current').reduce((n,row)=>n+row.elapsedMs,0);
 return {status:activeMs===end-start?'checked':activeMs?'partial':'unconfirmed',startUtc:stamp(start),endExclusiveUtc:stamp(end),elapsedMs:end-start,activeMs,
  spans,boundaries,endObservation:at(end)};
}
