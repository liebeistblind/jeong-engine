import {minimumObservedBranchRoutes,observedBranchAssignments} from './timing-branch-routes.mjs';

const key=group=>JSON.stringify([group.id,group.signs.toSorted()]);
const signature=(group,detail)=>[...new Set(group.patterns.map(pattern=>{
 if(!detail)return pattern.status;
 return JSON.stringify([pattern.status,pattern.routes.map(route=>route.map(({level,sign})=>level+':'+sign).sort().join('/')).sort()]);
}))].sort().join('|');

const positions=['year','month','day','hour'];
function jointCoverageFor(group,candidates,first,second){
 const left=new Set(Object.values(first.available));
 const right=new Set(Object.values(second.available));
 const outcomes=new Map();
 for(const chart of candidates){
  const natal=new Set(positions.map(position=>chart[position]?.branch).filter(Boolean));
  const missing=group.signs.filter(sign=>!natal.has(sign));
  const outcome=available=>!missing.length?'already-natal':missing.every(sign=>available.has(sign))?'observed-routes':'not-established';
  const before=outcome(left),after=outcome(right);
  outcomes.set(JSON.stringify([before,after]),{before,after});
 }
 const possible=[...outcomes.values()];
 const joint=possible.some(x=>x.before==='observed-routes'&&x.after==='observed-routes');
 const eachButSeparate=!joint&&possible.some(x=>x.before==='observed-routes')&&possible.some(x=>x.after==='observed-routes');
 return {possible,joint,eachButSeparate};
}
const routeKey=steps=>JSON.stringify(steps.map(({level,sign})=>[level,sign]));
function exactCandidateKey(chart){
 const pillars=positions.map(position=>chart[position]);
 if(pillars.some(p=>typeof p?.pillar!=='string'||!p.pillar.endsWith(' '+p.branch)))return null;
 return JSON.stringify(pillars.map(p=>p.pillar));
}
function comparableRetainedRoutes(group,candidates,first,second){
 const possible=[];
 const seen=new Set();
 const checkedKeys=new Set();
 const examples=new Map();
 const changedRows=new Map();
 const retainedRows=new Map();
 const routeOrder=(a,b)=>a.length-b.length||(routeKey(a)<routeKey(b)?-1:routeKey(a)>routeKey(b)?1:0);
 const shortest=routes=>routes.toSorted(routeOrder)[0];
 let completeCandidates=true;
 const coverage={retained:0,different:0,incomplete:0,outsideComparison:0};
 const contradicted=(steps,other)=>steps.some(({level,sign})=>Object.hasOwn(other.available,level)&&other.available[level]!==sign);
 const split=(ours,theirs,other)=>({
  present:[...ours].filter(([k])=>theirs.has(k)).map(([,steps])=>steps),
  different:[...ours].filter(([k,steps])=>!theirs.has(k)&&contradicted(steps,other)).map(([,steps])=>steps),
  unresolved:[...ours].filter(([k,steps])=>!theirs.has(k)&&!contradicted(steps,other)&&steps.some(({level})=>!Object.hasOwn(other.available,level))).map(([,steps])=>steps),
 });
 for(const chart of candidates){
  const candidateKey=exactCandidateKey(chart);
  if(candidateKey===null)completeCandidates=false;
  const countThis=candidateKey!==null&&!checkedKeys.has(candidateKey);
  if(countThis)checkedKeys.add(candidateKey);
  const natal=new Set(positions.map(position=>chart[position]?.branch).filter(Boolean));
  const observed=which=>new Map(observedBranchAssignments(group.signs,natal,which.available).filter(route=>route.length).map(route=>[routeKey(route),route]));
  const left=observed(first),right=observed(second);
  if(!left.size||!right.size){if(countThis)coverage.outsideComparison++;continue;}
  const earlier=split(left,right,second),later=split(right,left,first);
  const retained=earlier.present;
  const beforeOnly=earlier.different,afterOnly=later.different;
  const beforeUnresolved=earlier.unresolved,afterUnresolved=later.unresolved;
  const status=retained.length?(beforeOnly.length||afterOnly.length?'retained-with-changed-alternatives':
   beforeUnresolved.length||afterUnresolved.length?'retained-with-incomplete-comparison':'same-checked-assignments'):
   beforeUnresolved.length||afterUnresolved.length?'no-shared-assignment-with-incomplete-comparison':'different-checked-assignments';
  const category=retained.length?'retained':beforeUnresolved.length||afterUnresolved.length?'incomplete':'different';
  if(countThis){
   coverage[category]++;
   // Capture a witness within one complete chart, never across date-specific
   // candidates. Prefer short checked routes, then the stable chart key.
   const before=category==='retained'?shortest(retained):shortest(beforeOnly);
   const after=category==='retained'?before:shortest(afterOnly);
   if(before&&after&&category!=='incomplete'){
    const cost=before.length+after.length;
    const existing=examples.get(category);
    if(!existing||cost<existing.cost||cost===existing.cost&&candidateKey<existing.candidateKey)
     examples.set(category,{cost,candidateKey,chart:Object.fromEntries(positions.map(p=>[p,chart[p].pillar])),before,after});
   }
  }
  const record={status,retained,beforeOnly,afterOnly,beforeUnresolved,afterUnresolved};
  const k=JSON.stringify(record);
  if(!seen.has(k)){seen.add(k);possible.push(record);}
  if(countThis&&category==='retained'){
   const ordered=retained.toSorted(routeOrder);
   const key=JSON.stringify(ordered.map(routeKey));
   const found=retainedRows.get(key),total=(found?.total??0)+1;
   if(!found||candidateKey<found.candidateKey)
    retainedRows.set(key,{total,candidateKey,chart:Object.fromEntries(positions.map(p=>[p,chart[p].pillar])),routes:ordered});
   else found.total=total;
  }
  if(countThis&&category==='different'&&beforeOnly.length&&afterOnly.length){
   // Count each exact whole chart once. Keep one real chart within each
   // identical pair of checked route sets, not one chart per observation.
   const found=changedRows.get(k);
   const total=(found?.total??0)+1;
   if(!found||candidateKey<found.candidateKey)
    changedRows.set(k,{total,candidateKey,chart:Object.fromEntries(positions.map(p=>[p,chart[p].pillar])),
      before:shortest(beforeOnly),after:shortest(afterOnly)});
   else found.total=total;
  }
 }
 const mixed=completeCandidates&&coverage.retained>0&&(coverage.different>0||coverage.incomplete>0);
 const witnesses=mixed?['retained','different'].flatMap(status=>{
  const found=examples.get(status);
  return found?[{status,chart:found.chart,before:found.before,after:found.after}]:[];
 }):[];
 const homogeneousChange=completeCandidates&&coverage.different===checkedKeys.size&&
  changedRows.size>1&&[...changedRows.values()].reduce((n,x)=>n+x.total,0)===checkedKeys.size;
 const allChanged=homogeneousChange?{total:checkedKeys.size,examples:[...changedRows.values()]
  .toSorted((a,b)=>b.total-a.total||(a.candidateKey<b.candidateKey?-1:a.candidateKey>b.candidateKey?1:0))
  .map(({candidateKey,...row})=>row)}:null;
 const retainedByChart=[...retainedRows.values()];
 const allHaveRetained=completeCandidates&&coverage.retained===checkedKeys.size&&retainedByChart.length>1;
 const hasUniversalRoute=allHaveRetained&&retainedByChart[0].routes.some(route=>{
  const key=routeKey(route);
  return retainedByChart.every(row=>row.routes.some(candidate=>routeKey(candidate)===key));
 });
 const individuallyRetained=allHaveRetained&&!hasUniversalRoute?{
  total:checkedKeys.size,examples:retainedByChart
   .toSorted((a,b)=>b.total-a.total||(a.candidateKey<b.candidateKey?-1:a.candidateKey>b.candidateKey?1:0))
   .map(({candidateKey,...row})=>row),
 }:null;
 return {possible,coverage:mixed?{total:checkedKeys.size,...coverage}:null,witnesses,allChanged,individuallyRetained};
}

/** Use the same natal chart (or same set of feasible whole charts) on both sides.
 * Compare possible route shapes without claiming that a source caused an event
 * or that a feasible pattern represents the same unresolved hour on both dates.
 */
export function compareObservedBranchRoutes(known,candidates,before,after){
 const first=minimumObservedBranchRoutes(known,candidates,before);
 const second=minimumObservedBranchRoutes(known,candidates,after);
 const context={before:{available:first.available,missingLevels:first.missingLevels},after:{available:second.available,missingLevels:second.missingLevels}};
 if(first.status!=='checked'||second.status!=='checked')return {status:'withheld',...context,groups:[]};
 const left=new Map(first.groups.map(g=>[key(g),g]));
 const right=new Map(second.groups.map(g=>[key(g),g]));
 const groups=[...new Set([...left.keys(),...right.keys()])].sort().map(k=>{
  const a=left.get(k),b=right.get(k);
  const {id,label,signs}=a??b;
  const comparison=!a?'listed-only-after':!b?'listed-only-before':
   signature(a,false)!==signature(b,false)?'coverage-changed':signature(a,true)!==signature(b,true)?'available-routes-changed':'same-route-shapes';
  const {possible,coverage,witnesses,allChanged,individuallyRetained}=comparableRetainedRoutes(a??b,candidates,first,second);
  return {id,label,signs,comparison,before:a?.patterns??null,after:b?.patterns??null,jointCoverage:jointCoverageFor(a??b,candidates,first,second),
   routesInSameCandidate:possible,...(coverage?{mixedRouteCoverage:coverage,mixedRouteWitnesses:witnesses}:{}),
   ...(allChanged?{allChangedRouteCoverage:allChanged}:{}),
   ...(individuallyRetained?{individuallyRetainedRouteCoverage:individuallyRetained}:{})};
 });
 return {status:'checked',...context,groups};
}