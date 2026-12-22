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

// Display-only synthesis: retain raw visible/principal evidence and do not
// turn two point observations into a claim about the time between them.
export function readingSharedRootRouteSummaries(state){
 const changes=Array.isArray(state?.rootGroupChanges)?state.rootGroupChanges:[];
 const slots=['visible','principal'];
 const comparisons=new Map(),certified=new Set();
 const witness=(rows,level,slot)=>{
  if(!Array.isArray(rows))return null;
  const candidates=rows.filter(r=>r.level===level&&r.slot===slot);
  if(candidates.length!==1)return null;
  const [r]=candidates;
  if(typeof r.stem!=='string'||!r.stem||typeof r.roleId!=='string'||!r.roleId||
    typeof r.pillar!=='string'||!r.pillar||!r.rootContext?.sources?.length||
    !Array.isArray(r.rootContext.branchGroups?.checkedLevels)||
    !Array.isArray(r.rootContext.branchGroups?.uncheckedLevels))return null;
  // Require equality of actual role, period pillar, and complete root evidence
  // in each observation; matching just the rule caption is insufficient.
  return {stem:r.stem,roleId:r.roleId,pillar:r.pillar,root:r.rootContext};
 };
 for(const [index,raw] of changes.entries()){
  if(!raw?.retainedRouteChange?.retained?.length||raw.status!=='route-basis-changed'||!slots.includes(raw.slot))continue;
  const {slot,...comparison}=raw;
  if(!comparison.before?.anchors?.length||!comparison.after?.anchors?.length||
    !Array.isArray(comparison.checkedLevels)||!comparison.checkedLevels.length)continue;
  const before=witness(state.before,raw.level,slot),after=witness(state.after,raw.level,slot);
  if(!before||!after||before.stem!==after.stem||before.roleId!==after.roleId)continue;
  const signature=JSON.stringify({comparison,before,after});
  const entry=comparisons.get(signature)??[];
  entry.push({index,slot,before});
  comparisons.set(signature,entry);
 }
 const grouped=new Map();
 for(const list of comparisons.values()){
  if(list.length!==2||list[0].slot===list[1].slot)continue;
  const [first,second]=list;
  grouped.set(first.index,{group:changes[first.index],slots,
   witness:{stem:first.before.stem,roleId:first.before.roleId},
   sourceChanges:list.map(({index})=>changes[index])});
  certified.add(second.index);
 }
 return changes.flatMap((group,index)=>certified.has(index)?[]:
  [grouped.get(index)??{group,slots:[group.slot],sourceChanges:[group]}]);
}
