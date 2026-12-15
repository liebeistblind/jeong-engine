import {natalInteractionRulesFor} from './natal-interactions.mjs';

const positions=['year','month','day','hour'];
const horizonOrder=['daeun','seun','wolun','ilun'];

/** A route assigns one real, simultaneously observed layer to each missing sign.
 * Duplicate observed signs are interchangeable sources, not two missing signs.
 */
export function minimumObservedBranchRoutes(known,candidates,observed){
 const sources=horizonOrder.flatMap(level=>observed[level]?[{level,sign:observed[level]}]:[]);
 const available=Object.fromEntries(sources.map(({level,sign})=>[level,sign]));
 const base={available,missingLevels:horizonOrder.filter(level=>!(level in available)),groups:[]};
 if(!known.length||!candidates.length)return {...base,status:'withheld'};
 const staticSigns=new Set(known.map(({sign})=>sign));
 if(!candidates.every(chart=>known.every(({position,sign})=>chart[position]?.branch===sign)))
  return {...base,status:'withheld'};
 const observedSigns=new Set(sources.map(row=>row.sign));
 const candidateSigns=candidates.map(chart=>new Set(positions.map(position=>chart[position]?.branch).filter(Boolean)));
 const rules=new Map();
 for(const natalSigns of candidateSigns){
  const union=[...new Set([...natalSigns,...observedSigns])];
  for(let i=0;i<union.length;i++)for(let j=i+1;j<union.length;j++)for(let k=j+1;k<union.length;k++){
   const signs=[union[i],union[j],union[k]];
   if(!signs.some(sign=>staticSigns.has(sign))||!signs.some(sign=>!staticSigns.has(sign)&&observedSigns.has(sign)))continue;
   for(const rule of natalInteractionRulesFor('branch',...signs)){
    if(rule.category!=='structural-relation')continue;
    const key=JSON.stringify([rule.id,[...rule.signs].sort()]);
    rules.set(key,{id:rule.id,label:rule.label,signs:rule.signs});
   }
  }
 }
 const groupPatterns=group=>{
  const patterns=new Map();
  for(const natalSigns of candidateSigns){
   let routes=[[]];
   for(const sign of group.signs.filter(sign=>!natalSigns.has(sign))){
    routes=routes.flatMap(route=>sources.filter(source=>source.sign===sign).map(source=>[...route,source]));
   }
   const pattern=routes.length?routes.map(route=>route.sort((a,b)=>horizonOrder.indexOf(a.level)-horizonOrder.indexOf(b.level))):[];
   const key=JSON.stringify(pattern);
   if(!patterns.has(key))patterns.set(key,{status:pattern.length===0?'not-established':pattern[0].length===0?'already-natal':'observed-routes',routes:pattern});
  }
  return {...group,anchors:known.filter(row=>group.signs.includes(row.sign)),patterns:[...patterns.values()]};
 };
 return {...base,status:'checked',groups:[...rules.values()].map(groupPatterns)};
}
