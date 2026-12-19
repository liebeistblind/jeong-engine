const people=['a','b'],solarLevels=['seun','wolun'];
const exact='same-sign-and-rule';
const states=new Set([exact,'same-rule-different-sign','different-rule','no-supported-match']);

function elapsedCollector(){
 const buckets={both:0,aOnly:0,bOnly:0,neither:0},spans=[];
 let checkedMs=0;
 function add(start,end,origins){
  const kind=origins.a.length?(origins.b.length?'both':'aOnly'):(origins.b.length?'bOnly':'neither');
  const elapsedMs=end-start;
  const startUtc=new Date(start).toISOString(),endExclusiveUtc=new Date(end).toISOString();
  const previous=spans.at(-1);
  if(previous?.endExclusiveUtc===startUtc&&people.every(p=>previous.origins[p].join(',')===origins[p].join(','))){
   previous.endExclusiveUtc=endExclusiveUtc;previous.elapsedMs+=elapsedMs;
  }else spans.push({startUtc,endExclusiveUtc,elapsedMs,kind,origins});
  checkedMs+=elapsedMs;buckets[kind]+=elapsedMs;
 }
 return {add,spans,report:(startUtc,endUtc,observedMs)=>({
  status:'checked',startUtc,endUtc,checkedMs,uncheckedMs:observedMs-checkedMs,buckets,spans,
 })};
}

export function solarAndDaily(solar,daily){
 if(!daily||daily.startUtc!==solar.startUtc||daily.endUtc!==solar.endUtc)return null;
 const spans=[];
 let i=0,j=0;
 while(i<solar.spans.length&&j<daily.spans.length){
  const a=solar.spans[i],b=daily.spans[j],aEnd=Date.parse(a.endExclusiveUtc),bEnd=Date.parse(b.endExclusiveUtc);
  const start=Math.max(Date.parse(a.startUtc),Date.parse(b.startUtc)),end=Math.min(aEnd,bEnd);
  if(!(start<end))return null;
  spans.push({startUtc:new Date(start).toISOString(),endExclusiveUtc:new Date(end).toISOString(),
   elapsedMs:end-start,evidence:{...a.evidence,ilun:b.evidence}});
  if(aEnd<=bEnd)i++;
  if(bEnd<=aEnd)j++;
 }
 if(i!==solar.spans.length||j!==daily.spans.length||spans[0]?.startUtc!==solar.startUtc||
    spans.at(-1)?.endExclusiveUtc!==solar.endUtc||
    spans.some((span,k)=>k>0&&span.startUtc!==spans[k-1].endExclusiveUtc))return null;
 return spans;
}

/** Clip the exact selected-pair evidence to time jointly verified in both
 * decades and the annual/monthly interval. Different period labels are not
 * extra time; an unresolved decade never becomes an absent repeat. */
export function relationshipJointPeriodEvidence(decades,solar,daily=undefined){
 if(solar?.status!=='checked'||!decades?.exactCueElapsed||!decades.concurrent?.length)return null;
 const {startUtc,endUtc}=solar,observedMs=Date.parse(endUtc)-Date.parse(startUtc);
 if(!(observedMs>0))return null;
 const date=(utc)=>Date.parse(utc),a=decades.concurrent,b=daily===undefined?solar.spans:solarAndDaily(solar,daily);
 if(!b)return null;
 const levels=daily===undefined?solarLevels:[...solarLevels,'ilun'];
 const {add,spans,report}=elapsedCollector();
 let i=0,j=0;
 while(i<a.length&&j<b.length){
  const left=a[i],right=b[j];
  const aEnd=date(left.endExclusiveUtc),bEnd=date(right.endExclusiveUtc);
  const lo=Math.max(date(left.startUtc),date(right.startUtc)),hi=Math.min(aEnd,bEnd);
  if(!Number.isFinite(lo)||!Number.isFinite(hi))return null;
  if(lo<hi){
   if(lo<date(startUtc)||hi>date(endUtc)||date(spans.at(-1)?.endExclusiveUtc)>lo)return null;
   const origins={};
   for(const p of people){
    const status=[left.cueEvidence?.[p]?.status,...levels.map(level=>right.evidence?.[level]?.[p]?.status)];
    if(status.some(s=>!states.has(s)))return null;
    origins[p]=['daeun',...levels].filter((_,k)=>status[k]===exact);
   }
   add(lo,hi,origins);
  }
  if(aEnd<=bEnd)i++;
  if(bEnd<=aEnd)j++;
 }
 const result=report(startUtc,endUtc,observedMs),{checkedMs}=result;
 if(!checkedMs||checkedMs>observedMs||checkedMs!==decades.exactCueElapsed.checkedMs||solar.checkedMs!==observedMs)return null;
 return result;
}

/** A narrower comparison: both charts are checked on the same solar and daily
 * clocks. Daeun is outside scope even if either chart has a usable decade. */
export function relationshipSolarDailyEvidence(solar,daily){
 if(solar?.status!=='checked')return null;
 const {startUtc,endUtc}=solar,observedMs=Date.parse(endUtc)-Date.parse(startUtc);
 if(!(observedMs>0)||solar.checkedMs!==observedMs)return null;
 const aligned=solarAndDaily(solar,daily);
 if(!aligned)return null;
 const {add,report}=elapsedCollector(),levels=[...solarLevels,'ilun'];
 for(const row of aligned){
  const origins={};
  for(const p of people){
   const status=levels.map(level=>row.evidence?.[level]?.[p]?.status);
   if(status.some(s=>!states.has(s)))return null;
   origins[p]=levels.filter((_,i)=>status[i]===exact);
  }
  add(Date.parse(row.startUtc),Date.parse(row.endExclusiveUtc),origins);
 }
 const result=report(startUtc,endUtc,observedMs);
 return result.checkedMs===observedMs?{...result,scope:'without-daeun'}:null;
}

/** Verify elapsed evidence for Ilun alone when the solar range is unavailable.
 * No missing annual, monthly or decade coverage counts as a non-match. */
export function relationshipDailyOnlyEvidence(daily){
 if(!daily?.spans?.length)return null;
 const {startUtc,endUtc}=daily,start=Date.parse(startUtc),end=Date.parse(endUtc);
 if(!(end>start))return null;
 const {add,report}=elapsedCollector();
 let cursor=start;
 for(const row of daily.spans){
  const a=Date.parse(row.startUtc),b=Date.parse(row.endExclusiveUtc);
  if(a!==cursor||!(b>a)||b>end)return null;
  const origins={};
  for(const p of people){
   const status=row.evidence?.[p]?.status;
   if(!states.has(status))return null;
   origins[p]=status===exact?['ilun']:[];
  }
  add(a,b,origins);cursor=b;
 }
 return cursor===end?{...report(startUtc,endUtc,end-start),scope:'ilun-only'}:null;
}
