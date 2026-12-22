import {NATAL_INTERACTION_RULES} from './natal-interactions.mjs';
import {observedBranchAssignments} from './timing-branch-routes.mjs';

export const ROOT_BRANCH_GROUP_PROFILE='jeong-exact-root-branch-group@1';
const levels=['daeun','seun','wolun','ilun'];
const relevant=NATAL_INTERACTION_RULES.filter(rule=>['three-harmony','seasonal-meeting'].includes(rule.id));

/** A period stem's exact hidden root and a completed branch group are distinct
 * witnesses. Join only when the exact natal root participates in that group. */
export function readingRootBranchGroups(roster,root,sourceLevel,observed){
 const checkedLevels=levels.filter(level=>observed[level]);
 const uncheckedLevels=levels.filter(level=>!observed[level]);
 const natalBranches=new Set(roster.positions.flatMap(row=>row.branch?[row.branch]:[]));
 const natalComplete=roster.positions.every(row=>row.branch);
 const found=[];
 for(const rule of relevant){
  const anchors=root.sources.filter(row=>rule.signs.includes(row.branch))
   .map(({position,branch,roles})=>({position,branch,roles}));
  if(!anchors.length)continue;
  const routes=observedBranchAssignments(rule.signs,natalBranches,observed);
  if(!routes.length)continue;
  const alreadyNatal=routes[0].length===0;
  const sourceInRoute=routes.map(route=>route.some(row=>row.level===sourceLevel));
  const amount=sourceInRoute.filter(Boolean).length;
  const participation=alreadyNatal?'not-needed-natal':
   !natalComplete?'natal-membership-unresolved':
   amount===routes.length?'needed-in-checked-routes':amount?'alternative-in-checked-routes':'via-other-checked-periods';
  found.push({rule:{id:rule.id,label:rule.label,signs:rule.signs,associatedPhase:rule.associatedPhase},
   anchors,participation,routes});
 }
 return {profile:ROOT_BRANCH_GROUP_PROFILE,checkedLevels,uncheckedLevels,natalComplete,groups:found};
}

/** Compare identical role sources. Unchecked layers may leave additional
 * routes, so all conclusions are limited to the common checked scope. */
export function compareReadingRootBranchGroups(previous,later){
 if(!previous||!later)return [];
 const sameCoverage=previous.natalComplete&&later.natalComplete&&
  previous.checkedLevels.join('/')===later.checkedLevels.join('/');
 const identity=group=>[group.rule.id,...group.rule.signs].join('/');
 const index=context=>new Map(context.groups.map(group=>[identity(group),group]));
 const a=index(previous),b=index(later);
 return [...new Set([...a.keys(),...b.keys()])].flatMap(key=>{
  const before=a.get(key)??null,after=b.get(key)??null;
  const signature=x=>JSON.stringify([x.participation,x.anchors,x.routes]);
  if(before&&after&&signature(before)===signature(after)&&sameCoverage)return [];
  const status=!sameCoverage?'scope-unconfirmed':
   before&&after?'route-basis-changed':before?'ended-in-checked-scope':'appeared-in-checked-scope';
  // Repeated routes at two observations do not prove continuity in-between.
  // Do not merge different natal anchors or rely on an unchecked layer.
  let retainedRouteChange=null;
  if(sameCoverage&&before&&after&&before.anchors.length&&JSON.stringify(before.anchors)===JSON.stringify(after.anchors)&&
     [before,after].every(group=>group.routes.every(route=>route.length))){
   const index=group=>new Map(group.routes.map(route=>[JSON.stringify(route.map(({level,sign})=>[level,sign]).sort()),route]));
   const prior=index(before),next=index(after);
   const retained=[...prior.entries()].filter(([route])=>next.has(route)).map(([,route])=>route);
   const gained=[...next.entries()].filter(([route])=>!prior.has(route)).map(([,route])=>route);
   const ended=[...prior.entries()].filter(([route])=>!next.has(route)).map(([,route])=>route);
   if(retained.length&&(gained.length||ended.length))retainedRouteChange={retained,gained,ended};
  }
  return [{rule:(before??after).rule,status,before,after,checkedLevels:sameCoverage?previous.checkedLevels:null,
   ...(retainedRouteChange?{retainedRouteChange}:{})}];
 });
}
