const LEVELS=['seun','wolun'];
const MAX_SOLAR_PATH_DAYS=400;

/** Verify calendar coverage at each occupied millisecond boundary. This
 * allocates no duration to the incoming period at the final observation. */
export function checkedSolarInterval(at,{startUtc,endUtc,entered,firstPillars,lastPillars}){
 const start=Date.parse(startUtc),end=Date.parse(endUtc);
 const base={startUtc,endUtc,maxDays:MAX_SOLAR_PATH_DAYS};
 const withheld=reason=>({...base,status:'withheld',reason});
 if(!entered)return withheld('observation-time-not-entered');
 if(!(end>start))return withheld('no-elapsed-time');
 if(end-start>MAX_SOLAR_PATH_DAYS*86400000)return withheld('span-too-long');
 const initial=at(start),terminal=at(end);
 if([initial,terminal].some(row=>LEVELS.some(level=>!row[level])))return withheld('solar-period-out-of-range');
 const matches=(value,expected)=>LEVELS.every(level=>value[level]?.pillar?.pillar===expected[level]);
 if(!matches(initial,firstPillars)||!matches(terminal,lastPillars))return withheld('observation-evidence-disagrees');
 const same=(a,b)=>LEVELS.every(level=>a[level]?.startUtc===b[level]?.startUtc&&
  a[level]?.endExclusiveUtc===b[level]?.endExclusiveUtc&&a[level]?.pillar?.pillar===b[level]?.pillar?.pillar);
 const spans=[],events=[];
 let cursor=start,active=initial;
 while(cursor<end){
  const edge=Date.parse(active.wolun.endExclusiveUtc);
  if(!(edge>cursor)||events.length>=16)return withheld('interval-evidence-disagrees');
  const finish=Math.min(edge,end),prior=at(finish-1);
  if(!same(prior,active))return withheld('interval-evidence-disagrees');
  spans.push({startUtc:new Date(cursor).toISOString(),endExclusiveUtc:new Date(finish).toISOString(),
   elapsedMs:finish-cursor,periods:active});
  if(edge<=end){
   const next=at(edge),utc=new Date(edge).toISOString();
   if(!next.seun||!next.wolun||next.wolun.startUtc!==utc||
    (next.seun.year!==active.seun.year&&(active.seun.endExclusiveUtc!==utc||next.seun.startUtc!==utc)))
    return withheld('interval-evidence-disagrees');
   const changed=next.seun.year===active.seun.year?['wolun']:[...LEVELS];
   events.push({utc,before:active,after:next,changed});active=next;
  }
  cursor=finish;
 }
 if(!same(active,terminal)||spans.reduce((ms,span)=>ms+span.elapsedMs,0)!==end-start)
  return withheld('interval-evidence-disagrees');
 return {...base,status:'checked',spans,events};
}
