import {natalInteractionRulesFor} from './natal-interactions.mjs';
import {BRANCH_LABELS} from './index.mjs';


/** Compare one already established natal root through different supplied
 * horizon/slot sources. A missing pillar cannot become a negative result. */
export function compareRecurrenceRootContacts(roots,longer,daily,checkedPillars){
 const lookup=origin=>{
  const period=checkedPillars?.[origin.level];
  const branch=typeof period==='string'?period.split(' ')[1]:null;
  return Object.hasOwn(BRANCH_LABELS,branch)?{...origin,period,branch}:null;
 };
 return roots.map(root=>{
  const calculate=origins=>origins.map(origin=>{
   const target=lookup(origin);
   if(!target)return {...origin,status:'period-branch-unconfirmed'};
   const rules=natalInteractionRulesFor('branch',root.branch,target.branch)
    .filter(row=>row.category==='structural-relation')
    .map(({id,label})=>({id,label})).sort((a,b)=>a.id.localeCompare(b.id));
   return {...target,status:'checked',rules};
  });
  const a=calculate(longer),b=calculate(daily);
  const pairs=a.flatMap(background=>b.map(short=>{
   if(background.status!=='checked'||short.status!=='checked')return {background,short,status:'unconfirmed'};
   const before=new Set(background.rules.map(r=>r.id)),after=new Set(short.rules.map(r=>r.id));
   const inBoth=background.rules.filter(r=>after.has(r.id)),backgroundOnly=background.rules.filter(r=>!after.has(r.id));
   const dailyOnly=short.rules.filter(r=>!before.has(r.id));
   const status=!before.size&&!after.size?'no-structural-rule-in-both':
    backgroundOnly.length||dailyOnly.length?'different-structural-rules':
    background.branch===short.branch?'same-sign-and-rule':'same-rule-different-branch';
   return {background,short,status,inBoth,backgroundOnly,dailyOnly};
  }));
  return {...root,pairs};
 });
}
