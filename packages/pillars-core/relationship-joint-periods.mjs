const people=['a','b'],solarLevels=['seun','wolun'];
const exact='same-sign-and-rule';
const states=new Set([exact,'same-rule-different-sign','different-rule','no-supported-match']);

/** Clip the exact selected-pair evidence to time jointly verified in both
 * decades and the annual/monthly interval. Different period labels are not
 * extra time; an unresolved decade never becomes an absent repeat. */
export function relationshipJointPeriodEvidence(decades,solar){
 if(solar?.status!=='checked'||!decades?.exactCueElapsed||!decades.concurrent?.length)return null;
 const {startUtc,endUtc}=solar,observedMs=Date.parse(endUtc)-Date.parse(startUtc);
 if(!(observedMs>0))return null;
 const date=(utc)=>Date.parse(utc),a=decades.concurrent,b=solar.spans;
 const buckets={both:0,aOnly:0,bOnly:0,neither:0},spans=[];
 let checkedMs=0,i=0,j=0;
 while(i<a.length&&j<b.length){
  const left=a[i],right=b[j];
  const aEnd=date(left.endExclusiveUtc),bEnd=date(right.endExclusiveUtc);
  const lo=Math.max(date(left.startUtc),date(right.startUtc)),hi=Math.min(aEnd,bEnd);
  if(!Number.isFinite(lo)||!Number.isFinite(hi))return null;
  if(lo<hi){
   if(lo<date(startUtc)||hi>date(endUtc)||date(spans.at(-1)?.endExclusiveUtc)>lo)return null;
   const origins={};
   for(const p of people){
    const status=[left.cueEvidence?.[p]?.status,...solarLevels.map(level=>right.evidence?.[level]?.[p]?.status)];
    if(status.some(s=>!states.has(s)))return null;
    origins[p]=['daeun',...solarLevels].filter((_,k)=>status[k]===exact);
   }
   const kind=origins.a.length?(origins.b.length?'both':'aOnly'):(origins.b.length?'bOnly':'neither');
   const elapsedMs=hi-lo;
   const before=new Date(lo).toISOString(),after=new Date(hi).toISOString();
   const previous=spans.at(-1);
   if(previous?.endExclusiveUtc===before&&people.every(p=>previous.origins[p].join(',')===origins[p].join(','))){
    previous.endExclusiveUtc=after;previous.elapsedMs+=elapsedMs;
   }else spans.push({startUtc:before,endExclusiveUtc:after,elapsedMs,kind,origins});
   checkedMs+=elapsedMs;buckets[kind]+=elapsedMs;
  }
  if(aEnd<=bEnd)i++;
  if(bEnd<=aEnd)j++;
 }
 if(!checkedMs||checkedMs>observedMs||checkedMs!==decades.exactCueElapsed.checkedMs||solar.checkedMs!==observedMs)return null;
 return {status:'checked',startUtc,endUtc,checkedMs,uncheckedMs:observedMs-checkedMs,buckets,spans};
}
