import {minimumObservedBranchRoutes} from './timing-branch-routes.mjs';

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
  return {id,label,signs,comparison,before:a?.patterns??null,after:b?.patterns??null,jointCoverage:jointCoverageFor(a??b,candidates,first,second)};
 });
 return {status:'checked',...context,groups};
}