import {currentDaeun} from './current-calendar-periods.mjs';
import {civilClockAt,daeunPeriodAtInstant,solarTimingAtInstant} from './index.mjs';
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
   const term=daeun?.boundary?.utc?Date.parse(daeun.boundary.utc):null;
   const edge=modeledDaeunCoverageEdge(daeunPeriodAtInstant(daeun,birth,cursor),birth,term);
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


// Under one resolved recorded civil minute and one directed reference term,
// the modeled Daeun edges are monotone in the hypothetical birth instant.
// The last millisecond is a sensitivity bound, not a guessed birth time.
// If the minute crosses a term or a clock offset, defer to the separate
// natal-boundary caveat rather than combining different anchors.
export function dateDaeunMinuteModel(daeun,clock){
 if(daeun?.status!=='estimated'||!['forward','reverse'].includes(daeun.direction)||clock?.status!=='resolved'||!clock.civilTime)return null;
 const start=Date.parse(clock.utc),last=start+59999,term=Date.parse(daeun.boundary?.utc);
 if(!Number.isSafeInteger(start)||!Number.isSafeInteger(term)||!Number.isFinite(daeun.firstAgeYears))return null;
 const finalClock=civilClockAt(last,clock.zone);
 if(finalClock.date!==clock.civilDate||finalClock.time.slice(0,5)!==clock.civilTime||finalClock.offsetSeconds!==clock.utcOffsetSeconds)return null;
 const firstSolar=solarTimingAtInstant(start),lastSolar=solarTimingAtInstant(last);
 const a=firstSolar.wolun,b=lastSolar.wolun;
 if(!a||!b||a.startUtc!==b.startUtc||a.endExclusiveUtc!==b.endExclusiveUtc)return null;
 const place=daeun.direction==='forward'?'endExclusiveUtc':'startUtc';
 if(Date.parse(a[place])!==term)return null;
 const firstAgeYears=Math.abs(term-last)/86400000/3;
 const lateDaeun={...daeun,firstAgeYears,periods:daeun.periods.map((row,i)=>({...row,startsAtAgeYears:firstAgeYears+10*i}))};
 return {termUtc:stamp(term),earliestUtc:stamp(start),latestUtc:stamp(last),lateDaeun,lateClock:{...clock,utc:stamp(last)}};
}

/** Distinguish a changed occupied partition from an observation at the finish.
 * With one checked anchor, monotone Daeun edges and the same retained minute,
 * equality of endpoint partitions excludes an intervening occupied change.
 * Retain the original partition, not an alternative period or a probability. */
export function dateDaeunMinuteSensitivity(model,nominal){
 if(!model||!nominal)return null;
 const latest=checkedDateDaeunWindow(model.lateDaeun,model.lateClock,nominal.startUtc,nominal.endExclusiveUtc);
 if(!latest)return null;
 const track=path=>path.spans.map(x=>[x.period.status,x.period.order??null,x.period.pillar?.pillar??null,x.startUtc,x.endExclusiveUtc]);
 const occupiedMayDiffer=JSON.stringify(track(nominal))!==JSON.stringify(track(latest));
 const finishMayDiffer=!same(nominal.endObservation,latest.endObservation);
 if(!occupiedMayDiffer&&!finishMayDiffer)return null;
 return {status:'conditional-within-recorded-minute',earliestBirthUtc:model.earliestUtc,latestBirthUtc:model.latestUtc,termUtc:model.termUtc,occupiedMayDiffer,finishMayDiffer};
}
