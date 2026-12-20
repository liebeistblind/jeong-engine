// Keep the role evidence for a selected pair together across the whole
// calendar for each complete birth-chart pair. Group only identical paths.
export function conditionalRolePaths(frame,position){
 const same=p=>p.axis==='branch'&&p.aPosition===position.aPosition&&p.bPosition===position.bPosition;
 const groups=new Map();
 let count=0;
 function add(view){
  const path=[];
  let cursor=frame.startUtc;
  for(const interval of view.roleIntervals??[]){
   const {startUtc,endExclusiveUtc,elapsedMs}=interval;
   if(startUtc!==cursor||Date.parse(endExclusiveUtc)-Date.parse(startUtc)!==elapsedMs||elapsedMs<=0)return false;
   const detail=interval.sourceTrace.details.find(same);
   const match=interval.pairAlignment.sharedPairs.some(same);
   const available=detail?.roleSources;
   const verified=available&&Object.values(available).every(r=>r.status==='checked'&&r.sources.length);
   const evidence=match?(verified?{status:'checked',signs:[detail.left,detail.right],roles:available}:
    {status:'unconfirmed'}):{status:'not-established'};
   const key=JSON.stringify(evidence),last=path.at(-1);
   if(last?.key===key){
    last.endExclusiveUtc=endExclusiveUtc;
    last.elapsedMs+=elapsedMs;
   }else path.push({key,startUtc,endExclusiveUtc,elapsedMs,...evidence});
   cursor=endExclusiveUtc;
  }
  if(cursor!==frame.endUtc||!path.length)return false;
  const prior=groups.get(JSON.stringify(path));
  if(prior)prior.cases++;
  else groups.set(JSON.stringify(path),{cases:1,intervals:path.map(({key,...row})=>row)});
  count++;
  return true;
 }
 function finish(cases){
  if(count!==cases)return null;
  const paths=[...groups.values()].sort((a,b)=>b.cases-a.cases);
  if(!paths.some(p=>p.intervals.some(r=>r.status==='checked')))return null;
  return {position,cases,pathCount:paths.length,paths:paths.slice(0,8),
   remainingCases:paths.slice(8).reduce((sum,row)=>sum+row.cases,0)};
 }
 return {add,finish};
}
