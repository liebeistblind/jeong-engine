import {dateRuleWindowFractions,exactDateDurationShareContrast} from './date-rule-window-fractions.mjs';

export const DATE_WINDOW_LEVELS=Object.freeze(['seun','wolun','ilun']);

/** Compare observed exact natal-rule duration, not the number of levels
 * showing that rule. A date with missing clock or anchor has no negative. */
export function compareOccupiedDateRuleDurations(windows){
 if(!windows)return null;
 const axes=['stem','branch'];
 const read=window=>{
  const rows=new Map(),families=new Map();
  const unresolved=Object.fromEntries(axes.map(axis=>[axis,0]));
  const elapsedMs=window.slices.reduce((total,slice)=>total+slice.elapsedMs,0);
  for(const slice of window.slices)for(const axis of axes){
   const layers=DATE_WINDOW_LEVELS.map(level=>[level,slice.natalEvidence[level]?.[axis]]);
   const partial=layers.some(([,basis])=>!basis?.natal||!basis.observed);
   if(partial)unresolved[axis]+=slice.elapsedMs;
   const observed=new Map();
   for(const [level,basis] of layers){
    if(!basis?.natal||!basis.observed)continue;
    for(const rule of basis.matches){
     if(rule.category!=='structural-relation'||rule.id==='hidden-combination')continue;
     const key=JSON.stringify([axis,basis.natal,basis.observed,rule.id]);
     const item=observed.get(key)??{axis,natal:basis.natal,observed:basis.observed,id:rule.id,label:rule.label,levels:[]};
     item.levels.push(level);observed.set(key,item);
    }
   }
   const duringSlice=new Map();
   for(const [key,item] of observed){
    const familyKey=JSON.stringify([item.axis,item.natal,item.id]);
    const matched=duringSlice.get(familyKey)??{axis:item.axis,natal:item.natal,id:item.id,label:item.label,sources:[]};
    matched.sources.push({sign:item.observed,levels:item.levels});duringSlice.set(familyKey,matched);
    const row=rows.get(key)??{...item,elapsedMs:0,partlyCheckedWhenPresentMs:0,spans:[]};
    row.elapsedMs+=slice.elapsedMs;
    if(partial)row.partlyCheckedWhenPresentMs+=slice.elapsedMs;
    row.spans.push({startUtc:slice.startUtc,endExclusiveUtc:slice.endExclusiveUtc,elapsedMs:slice.elapsedMs,levels:item.levels});
    rows.set(key,row);
   }
   // A rule family may match different signs on two occupied levels at once.
   // Count each elapsed slice only once, and keep the separate sign set.
   for(const [key,{sources,...identity}] of duringSlice){
    const family=families.get(key)??{...identity,signs:new Set(),elapsedMs:0,partlyCheckedWhenPresentMs:0,spans:[]};
    family.elapsedMs+=slice.elapsedMs;
    if(partial)family.partlyCheckedWhenPresentMs+=slice.elapsedMs;
    for(const {sign} of sources)family.signs.add(sign);
    const ordered=sources.slice().sort((a,b)=>a.sign<b.sign?-1:a.sign>b.sign?1:0);
    const previous=family.spans.at(-1);
    const same=previous?.sources.length===ordered.length&&previous.sources.every((item,i)=>
     item.sign===ordered[i].sign&&item.levels.length===ordered[i].levels.length&&item.levels.every((level,j)=>level===ordered[i].levels[j]));
    if(previous?.endExclusiveUtc===slice.startUtc&&previous.partial===partial&&same){
     previous.endExclusiveUtc=slice.endExclusiveUtc;
     previous.elapsedMs+=slice.elapsedMs;
    }else family.spans.push({startUtc:slice.startUtc,endExclusiveUtc:slice.endExclusiveUtc,elapsedMs:slice.elapsedMs,partial,sources:ordered});
    families.set(key,family);
   }
  }
  return {status:window.status,elapsedMs:elapsedMs||null,unresolved,rows,families};
 };
 const a=read(windows.first),b=read(windows.second);
 const info=({status,elapsedMs,unresolved})=>({status,elapsedMs,unresolved});
 const side=(window,key,axis,lane)=>{
  if(window.elapsedMs===null)return {status:window.status,elapsedMs:null,unresolvedMs:null,spans:[]};
  const row=window[lane].get(key),elapsedMs=row?.elapsedMs??0;
  const unresolvedMs=window.unresolved[axis]-(row?.partlyCheckedWhenPresentMs??0);
  return {status:unresolvedMs?'partial':'checked',elapsedMs,unresolvedMs,spans:row?.spans??[]};
 };
 const compareRows=(key,axis,lane)=>{
  const first=side(a,key,axis,lane),second=side(b,key,axis,lane);
  // A known match already covers its slice even if a layer is missing.
  // Only the remaining unidentified time can extend the checked duration.
  const limits=entry=>entry.elapsedMs===null?null:{
   observedMs:entry.elapsedMs,upperMs:entry.elapsedMs+entry.unresolvedMs,
  };
  const left=limits(first),right=limits(second);
  const comparison=!left||!right?'not-comparable':
   left.observedMs>right.upperMs?'first-longer':
   right.observedMs>left.upperMs?'second-longer':
   first.unresolvedMs||second.unresolvedMs?'ordering-unresolved':'equal-checked';
  const baselines=[left&&{...left,windowMs:a.elapsedMs},right&&{...right,windowMs:b.elapsedMs}];
  const fractions=dateRuleWindowFractions(...baselines);
  const contrast=exactDateDurationShareContrast(...baselines);
  return {first,second,durationBounds:{first:left,second:right,comparison},windowFractions:fractions,
   ...(contrast?{durationShareContrast:contrast}:{})};
 };
 const rules=[...new Set([...a.rows.keys(),...b.rows.keys()])].map(key=>{
  const {axis,natal,observed,id,label}=a.rows.get(key)??b.rows.get(key);
  return {axis,natal,observed,id,label,...compareRows(key,axis,'rows')};
 });
 const ruleFamilies=[...new Set([...a.families.keys(),...b.families.keys()])].flatMap(key=>{
  const left=a.families.get(key),right=b.families.get(key);
  const {axis,natal,id,label}=left??right;
  const signs={first:[...left?.signs??[]],second:[...right?.signs??[]]};
  if(new Set([...signs.first,...signs.second]).size<2)return [];
  return [{axis,natal,id,label,signs,...compareRows(key,axis,'families')}];
 });
 return {first:info(a),second:info(b),rules,ruleFamilies};
}
