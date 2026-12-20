import {BRANCH_LABELS} from './index.mjs';
import {NATAL_INTERACTION_RULES} from './natal-interactions.mjs';
import {observedBranchAssignments} from './timing-branch-routes.mjs';

const levels=['daeun','seun','wolun','ilun'];
const ids=new Set(['three-harmony','seasonal-meeting','punishment-trio']);
const valid=branch=>typeof branch==='string'&&Object.hasOwn(BRANCH_LABELS,branch);

/** Join a repeated role to complete structural traces at its confirmed natal
 * roots in this actual interval. Source alternatives are routes, not votes. */
export function recurringRootGroupRoutes(roster,roots,checkedPillars){
 const positions=(roster?.positions??[]).filter(x=>valid(x.branch));
 const natalSigns=new Set(positions.map(x=>x.branch));
 const natalComplete=positions.length===4;
 const observed=Object.fromEntries(levels.flatMap(level=>{
  const sig=checkedPillars?.[level];
  const branch=typeof sig==='string'?sig.split(' ')[1]:null;
  return valid(branch)?[[level,branch]]:[];
 }));
 const uncheckedLevels=levels.filter(level=>!observed[level]);
 const groups=[];
 for(const rule of NATAL_INTERACTION_RULES){
  if(!ids.has(rule.id))continue;
  const anchors=roots.filter(row=>rule.signs.includes(row.branch)&&positions.some(p=>p.position===row.position&&p.branch===row.branch));
  if(!anchors.length||rule.signs.every(sign=>natalSigns.has(sign)))continue;
  const routes=observedBranchAssignments(rule.signs,natalSigns,observed);
  if(!routes.length)continue;
  const daily=routes.filter(route=>route.some(x=>x.level==='ilun')).length;
  const dailySupply=!natalComplete||!observed.ilun?'unconfirmed':
   daily===routes.length?'required':daily?'alternative':'not-a-source';
  const {id,label,signs}=rule;
  const natalMembers=positions.filter(p=>signs.includes(p.branch)).map(({position,branch})=>({
   position,branch,exactRoot:anchors.some(anchor=>anchor.position===position),
  }));
  groups.push({rule:{id,label,signs},anchors,natalMembers,routes,dailySupply});
 }
 return {natalComplete,uncheckedLevels,groups,pairings:pairRecurringRootPatterns(groups,natalComplete?Object.keys(observed):null)};
}

const coord=({position,branch})=>position+'/'+branch;
const periodKey=({level,sign})=>level+'/'+sign;

// A minimal set keeps both paths possible. Being a shared source on some
// paths is not the same as being indispensable in the checked time frame.
function jointPeriodRequirements(grouping,tension,checkedLevels){
 const order=new Map(checkedLevels.map((level,index)=>[level,index]));
 const union=new Map();
 for(const a of grouping.routes)for(const b of tension.routes){
  const periods=[...new Set([...a,...b].map(x=>x.level))].sort((a,b)=>order.get(a)-order.get(b));
  if(periods.some(x=>!order.has(x)))return null;
  union.set(periods.join('/'),periods);
 }
 const choices=[...union.values()];
 const minimal=choices.filter(row=>!choices.some(other=>other.length<row.length&&other.every(level=>row.includes(level))));
 const needs=(routes,level)=>routes.every(route=>route.some(s=>s.level===level));
 const needed=checkedLevels.flatMap(level=>{
  const a=needs(grouping.routes,level),b=needs(tension.routes,level);
  return a||b?[{level,scope:a?(b?'both':'grouping'):'tension'}]:[];
 });
 return {checkedLevels,minimal,needed};
}

/** A complete grouping and a complete punishment may coexist without sharing
 * a natal position. Reused calendar signs are evidence for both, not two votes. */
export function pairRecurringRootPatterns(groups,checkedLevels=null){
 const pairings=[];
 for(const grouping of groups.filter(x=>x.rule.id==='three-harmony'||x.rule.id==='seasonal-meeting')){
  for(const tension of groups.filter(x=>x.rule.id==='punishment-trio')){
   const sharedRoots=grouping.anchors.filter(a=>tension.anchors.some(b=>coord(a)===coord(b)));
   const sourceOptions=new Map();
   let routeCount=0, sharedCount=0;
   for(const a of grouping.routes)for(const b of tension.routes){
    if(!a.length||!b.length)continue;
    routeCount++;
    const inB=new Set(b.map(periodKey));
    const shared=a.filter(x=>inB.has(periodKey(x)));
    if(!shared.length)continue;
    sharedCount++;
    for(const source of shared)sourceOptions.set(periodKey(source),source);
   }
   if(!routeCount)continue;
   pairings.push({
    grouping:grouping.rule,tension:tension.rule,
    groupingRoots:grouping.anchors,tensionRoots:tension.anchors,sharedRoots,
    jointBasis:sharedCount===routeCount?'shared-source-in-every-route':
     sharedCount?'shared-source-in-some-routes':'distinct-checked-sources',
    sharedSources:[...sourceOptions.values()],
    ...(checkedLevels?{periodRequirements:jointPeriodRequirements(grouping,tension,checkedLevels)}:{}),
   });
  }
 }
 return pairings;
}
