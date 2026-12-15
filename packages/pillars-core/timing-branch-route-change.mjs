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
function comparableRetainedRoutes(group,candidates,first,second){
 const possible=[];
 const seen=new Set();
 const contradicted=(steps,other)=>steps.some(({level,sign})=>Object.hasOwn(other.available,level)&&other.available[level]!==sign);
 const split=(ours,theirs,other)=>({
  present:[...ours].filter(([k])=>theirs.has(k)).map(([,steps])=>steps),
  different:[...ours].filter(([k,steps])=>!theirs.has(k)&&contradicted(steps,other)).map(([,steps])=>steps),
  unresolved:[...ours].filter(([k,steps])=>!theirs.has(k)&&!contradicted(steps,other)&&steps.some(({level})=>!Object.hasOwn(other.available,level))).map(([,steps])=>steps),
 });
 for(const chart of candidates){
  const natal=new Set(positions.map(position=>chart[position]?.branch).filter(Boolean));
  const observed=which=>new Map(observedBranchAssignments(group.signs,natal,which.available).filter(route=>route.length).map(route=>[routeKey(route),route]));
  const left=observed(first),right=observed(second);
  if(!left.size||!right.size)continue;
  const earlier=split(left,right,second),later=split(right,left,first);
  const retained=earlier.present;
  const beforeOnly=earlier.different,afterOnly=later.different;
  const beforeUnresolved=earlier.unresolved,afterUnresolved=later.unresolved;
  const status=retained.length?(beforeOnly.length||afterOnly.length?'retained-with-changed-alternatives':
   beforeUnresolved.length||afterUnresolved.length?'retained-with-incomplete-comparison':'same-checked-assignments'):
   beforeUnresolved.length||afterUnresolved.length?'no-shared-assignment-with-incomplete-comparison':'different-checked-assignments';
  const record={status,retained,beforeOnly,afterOnly,beforeUnresolved,afterUnresolved};
  const k=JSON.stringify(record);
  if(!seen.has(k)){seen.add(k);possible.push(record);}
 }
 return possible;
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
  return {id,label,signs,comparison,before:a?.patterns??null,after:b?.patterns??null,jointCoverage:jointCoverageFor(a??b,candidates,first,second),routesInSameCandidate:comparableRetainedRoutes(a??b,candidates,first,second)};
 });
 return {status:'checked',...context,groups};
}