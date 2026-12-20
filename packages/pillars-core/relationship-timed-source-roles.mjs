import {BRANCH_LABELS,ChartInputError,hiddenStemsFor,tenGodFor} from './index.mjs';

const sides=['a','b'];
const mode=(rows,slot)=>rows.length<2?'one-source':
 new Set(rows.map(row=>row[slot].id)).size>1?'different-roles':'same-role';

/** Verify the exact repeated branch first. Then read both stems on each
 * actual source pillar from that person's own Day Stem. */
export function relationshipTimedSourceRoles(pair,anchors,periods){
 if(pair.status!=='checked'||pair.axis!=='branch'||!periods)return null;
 return Object.fromEntries(sides.map(side=>{
  const anchor=anchors?.[side]??null;
  if(!anchor)return [side,{status:'day-stem-unconfirmed',sources:[]}];
  const basis=pair.checked[side];
  const expected=side==='a'?pair.right:pair.left;
  const levels=[...(basis.personalDecade?['daeun']:[]),...basis.calendar];
  const sources=[];
  for(const level of levels){
   const p=(level==='daeun'?periods.daeun?.[side]:periods[level])?.pillar;
   if(p?.branch!==expected||!p?.stem||p.pillar!==p.stem+" "+expected||!Object.hasOwn(BRANCH_LABELS,expected))
    return [side,{status:'source-unconfirmed',anchor,sources:[]}];
   const principal=hiddenStemsFor(p.branch).find(row=>row.role==='principal')?.stem;
   if(!principal)return [side,{status:'source-unconfirmed',anchor,sources:[]}];
   try{
    const role=stem=>{const {id,relation}=tenGodFor(anchor,stem);return {id,relation,stem};};
    sources.push({level,branch:expected,pillar:p.pillar,visible:role(p.stem),principal:role(principal)});
   }catch(err){
    if(!(err instanceof ChartInputError))throw err;
    return [side,{status:'source-unconfirmed',anchor,sources:[]}];
   }
  }
  return [side,{status:'checked',anchor,sources,visible:mode(sources,'visible'),principal:mode(sources,'principal')}];
 }));
}
