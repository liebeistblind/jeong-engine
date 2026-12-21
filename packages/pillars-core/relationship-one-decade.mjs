const known=new Set(['same-sign-and-rule','same-rule-different-sign','different-rule','no-supported-match']);
const exact='same-sign-and-rule',people=['a','b'],solar=['seun','wolun'];
const ms=value=>Date.parse(value),stamp=value=>new Date(value).toISOString();

/** Clip one person's modeled windows and verify each occupied end
 * independently through the active-at-instant calculation. */
export function checkedOneDecadeSpans(model,begin,end,check){
 const from=ms(begin),to=ms(end),windows=model?.windows?.()??[];
 if(!(to>from)||!windows.length||windows.some((row,i)=>
  !row.pillar||!(ms(row.end)>ms(row.start))||
  (i&&(windows[i-1].order+1!==row.order||windows[i-1].end!==row.start))))return [];
 const clipped=[];
 for(const row of windows){
  const lo=Math.max(from,ms(row.start)),hi=Math.min(to,ms(row.end));
  if(!(hi>lo))continue;
  const a=model.at(stamp(lo)),b=model.at(stamp(hi-1));
  if([a,b].some(v=>v.status!=='active'||v.order!==row.order||v.pillar?.pillar!==row.pillar||
    v.window?.startUtc!==row.start||v.window?.endExclusiveUtc!==row.end))return [];
  const status=check(a);
  if(!known.has(status)||check(b)!==status)return [];
  clipped.push({from:lo,to:hi,match:status===exact});
 }
 return clipped;
}

/** All included shared clocks are checked. A missing Daeun is not a
 * negative and cannot rule out overlap. Count wall time once. */
export function partialRelationshipOverlap(clock,decades,begin,end,{includeDay=true}={}){
 const levels=includeDay?[...solar,'ilun']:solar;
 const start=ms(begin),finish=ms(end);
 if(!(finish>start)||!clock?.length||clock[0].startUtc!==begin||clock.at(-1).endExclusiveUtc!==end)return null;
 const common=clock.map(r=>({from:ms(r.startUtc),to:ms(r.endExclusiveUtc),evidence:r.evidence}));
 if(common.some((r,i)=>!(r.to>r.from)||(i&&r.from!==common[i-1].to)||
    people.some(p=>levels.some(level=>!known.has(r.evidence?.[level]?.[p]?.status)))))return null;
 for(const p of people){
  const rows=decades[p]??[];
  if(rows.some((r,i)=>!(finish>=r.to&&r.to>r.from&&r.from>=start)||
    typeof r.match!=='boolean'||(i&&r.from<rows[i-1].to)))return null;
 }
 const cuts=[...new Set([start,finish,...[common,...people.map(p=>decades[p]??[])].flatMap(rows=>rows.flatMap(r=>[r.from,r.to]))])].sort((a,b)=>a-b);
 const spans=[],totals={confirmed:0,ruledOut:0,unresolved:0};
 const confirmedSources={calendar:0,a:0,b:0,'a-b':0};
 const unresolvedDecades={a:0,b:0,'a-b':0};
 for(let i=0;i<cuts.length-1;i++){
  const from=cuts[i],to=cuts[i+1],shared=common.find(r=>r.from<=from&&r.to>=to);
  if(!shared)return null;
  const byPerson=Object.fromEntries(people.map(p=>{
   const own=(decades[p]??[]).find(r=>r.from<=from&&r.to>=to);
   const sources=[...(own?.match?['daeun']:[]),...levels.filter(level=>shared.evidence[level][p].status===exact)];
   return [p,{decade:own?'checked':'unverified',sources}];
  }));
  const {a,b}=byPerson;
  const noMatch=[a,b].some(p=>p.decade==='checked'&&!p.sources.length);
  const status=a.sources.length&&b.sources.length?'confirmed':noMatch?'ruledOut':'unresolved';
  const elapsedMs=to-from;
  totals[status]+=elapsedMs;
  // An unverified Daeun is never necessary evidence. This partitions only
  // already-confirmed overlap; the other buckets keep their own status.
  const basis=status==='confirmed'?(people.filter(p=>byPerson[p].sources.every(level=>level==='daeun')).join('-')||'calendar'):null;
  if(basis)confirmedSources[basis]+=elapsedMs;
  // Only unresolved overlap can need another checked decade. In a
  // ruled-out span, checking the other person's decade cannot undo the
  // independently checked absence. Positive calendar evidence also means
  // that person's missing decade is not needed for this exact rule.
  const pending=status==='unresolved'?people.filter(p=>byPerson[p].decade==='unverified'&&!byPerson[p].sources.length).join('-'):null;
  if(pending)unresolvedDecades[pending]+=elapsedMs;
  spans.push({startUtc:stamp(from),endExclusiveUtc:stamp(to),elapsedMs,status,byPerson,
   ...(basis?{confirmedBasis:basis}:{}),...(pending?{unresolvedDecades:pending}:{})});
 }
 return {scope:includeDay?'one-independently-checked-decade':'one-decade-with-solar-periods',totals,confirmedSources,unresolvedDecades,spans};
}
