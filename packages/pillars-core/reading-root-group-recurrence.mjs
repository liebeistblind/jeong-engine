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
 return {natalComplete,uncheckedLevels,groups};
}
