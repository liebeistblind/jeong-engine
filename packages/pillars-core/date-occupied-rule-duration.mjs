import {dateRuleWindowFractions,exactDateDurationShareContrast} from './date-rule-window-fractions.mjs';

export const DATE_WINDOW_LEVELS=Object.freeze(['seun','wolun','ilun']);

/** Classify when the confirmed matches fall inside the occupied booking.
 * Two touching slices are one run even if their supporting horizons differ.
 * A partly checked booking cannot establish "only at an edge". */
function placement(side,window){
 if(side.elapsedMs===null)return null;
 const start=window.startUtc,end=window.endExclusiveUtc;
 const runs=[];
 for(const {startUtc,endExclusiveUtc,elapsedMs} of side.spans){
  const last=runs.at(-1);
  if(last?.endExclusiveUtc===startUtc){last.endExclusiveUtc=endExclusiveUtc;last.elapsedMs+=elapsedMs;}
  else runs.push({startUtc,endExclusiveUtc,elapsedMs});
 }
 const begins=Boolean(runs.length&&runs[0].startUtc===start);
 const finishes=Boolean(runs.length&&runs.at(-1).endExclusiveUtc===end);
 const status=side.unresolvedMs?'partial':!runs.length?'none':runs.length>1?'split':
  begins&&finishes?'throughout':begins?'start':finishes?'finish':'inside';
 return {status,runs,begins,finishes};
}

function offsets(window,runs){
 const start=Date.parse(window.startUtc),end=Date.parse(window.endExclusiveUtc);
 if(!Number.isSafeInteger(start)||end-start!==window.elapsedMs||window.elapsedMs<=0)return null;
 const raw=runs.map(({startUtc,endExclusiveUtc})=>[Date.parse(startUtc)-start,Date.parse(endExclusiveUtc)-start]);
 if(raw.some(([x,y])=>!Number.isSafeInteger(x)||!Number.isSafeInteger(y)||x<0||y<=x||y>window.elapsedMs))return null;
 const merged=[];
 for(const [x,y] of raw.sort(([one],[two])=>one-two)){
  const last=merged.at(-1);
  if(last&&x<=last[1])last[1]=Math.max(last[1],y);
  else merged.push([x,y]);
 }
 return merged;
}
function intersectOffsets(left,right){
 const runs=[];
 for(let i=0,j=0;i<left.length&&j<right.length;){
  const [p,q]=left[i],[r,s]=right[j];
  const startOffsetMs=Math.max(p,r),endOffsetMs=Math.min(q,s);
  if(startOffsetMs<endOffsetMs)runs.push({startOffsetMs,endOffsetMs,elapsedMs:endOffsetMs-startOffsetMs});
  if(q<=s)i++;
  if(s<=q)j++;
 }
 return {total:runs.reduce((sum,row)=>sum+row.elapsedMs,0),runs};
}

/** Accept only verified occupied intervals with equal booking and match
 * lengths. Absolute dates are separate; all offsets are elapsed from the
 * start of their own half-open booking. */
export function compareEqualCheckedDateRuleOffsets(a,b,firstRuns,secondRuns){
 if(a.elapsedMs!==b.elapsedMs)return null;
 const left=offsets(a,firstRuns),right=offsets(b,secondRuns);
 if(!left||!right)return null;
 const elapsed=runs=>runs.reduce((sum,[start,end])=>sum+end-start,0);
 const firstMs=elapsed(left),secondMs=elapsed(right);
 if(!firstMs||firstMs!==secondMs)return null;
 const {total:commonMs,runs:common}=intersectOffsets(left,right);
 if(commonMs===firstMs)return null;
 const ranges=runs=>runs.map(([startOffsetMs,endOffsetMs])=>({startOffsetMs,endOffsetMs,elapsedMs:endOffsetMs-startOffsetMs}));
 return {commonMs,eachOnlyMs:firstMs-commonMs,common,first:ranges(left),second:ranges(right)};
}

/** Only compare equally long, fully checked bookings with equally much
 * matched time. Alignment uses elapsed time from each own start. */
function alignedPlacement(a,b,first,second,placed){
 if(a.elapsedMs!==b.elapsedMs||!first.elapsedMs||first.elapsedMs!==second.elapsedMs||
  first.unresolvedMs!==0||second.unresolvedMs!==0||!placed.first||!placed.second)return null;
 const alignment=compareEqualCheckedDateRuleOffsets(a,b,placed.first.runs,placed.second.runs);
 if(!alignment||alignment.commonMs+alignment.eachOnlyMs!==first.elapsedMs)return null;
 const {commonMs,eachOnlyMs,common}=alignment;
 return {commonMs,eachOnlyMs,common};
}

/** Two equally long checked bookings can differ in total match time. Keep
 * containment separate from a longer match that leaves distinct usable offsets
 * in the other booking. This compares matching offsets, not clock timestamps. */
function alignedUnequalMatch(a,b,first,second,placed){
 if(a.elapsedMs!==b.elapsedMs||!first.elapsedMs||!second.elapsedMs||first.elapsedMs===second.elapsedMs||
  first.unresolvedMs!==0||second.unresolvedMs!==0||!placed.first||!placed.second)return null;
 const left=offsets(a,placed.first.runs),right=offsets(b,placed.second.runs);
 if(!left||!right)return null;
 const {total:commonMs,runs:common}=intersectOffsets(left,right);
 const firstOnlyMs=first.elapsedMs-commonMs,secondOnlyMs=second.elapsedMs-commonMs;
 return {status:firstOnlyMs===0?'first-contained':secondOnlyMs===0?'second-contained':'both-exclusive',
  commonMs,firstOnlyMs,secondOnlyMs,common};
}

/** Compare only elapsed offsets both fully checked bookings actually had.
 * A longer booking's tail is evidence only for that booking, not a failed
 * match in the shorter one. Boundary-touching intervals never overlap. */
export function compareUnequalCheckedDateRuleOffsets(a,b,firstRuns,secondRuns){
 if(a.elapsedMs===b.elapsedMs)return null;
 const left=offsets(a,firstRuns),right=offsets(b,secondRuns);
 if(!left||!right)return null;
 const prefixMs=Math.min(a.elapsedMs,b.elapsedMs),longer=a.elapsedMs>b.elapsedMs?'first':'second';
 const longerMs=Math.max(a.elapsedMs,b.elapsedMs);
 const tailMatchedMs=intersectOffsets(longer==='first'?left:right,[[prefixMs,longerMs]]).total;
 const {total:commonMs}=intersectOffsets(left,right);
 const only=(runs)=>intersectOffsets(runs,[[0,prefixMs]]).total-commonMs;
 const firstOnlyMs=only(left),secondOnlyMs=only(right);
 if(!tailMatchedMs&&!firstOnlyMs&&!secondOnlyMs)return null;
 return {prefixMs,commonMs,firstOnlyMs,secondOnlyMs,longer,tailMs:longerMs-prefixMs,tailMatchedMs};
}

function alignedUnequalPlacement(a,b,first,second,placed){
 if(first.unresolvedMs!==0||second.unresolvedMs!==0||!placed.first||!placed.second)return null;
 return compareUnequalCheckedDateRuleOffsets(a,b,placed.first.runs,placed.second.runs);
}

/** A match must be possible in both at the same offset. An unchecked
 * slice can increase the upper bound, never the confirmed intersection. */
function partialAlignedPlacement(a,b,first,second,placed,axis){
 if(a.elapsedMs!==b.elapsedMs||!placed.first||!placed.second||
  (!first.unresolvedMs&&!second.unresolvedMs)||(!first.elapsedMs&&!second.elapsedMs)||
  first.status==='outside-plan'||second.status==='outside-plan')return null;
 const left=offsets(a,placed.first.runs),right=offsets(b,placed.second.runs);
 const possibleLeft=offsets(a,[...placed.first.runs,...a.unknown[axis]]);
 const possibleRight=offsets(b,[...placed.second.runs,...b.unknown[axis]]);
 if(!left||!right||!possibleLeft||!possibleRight)return null;
 const limitingTotal=Math.min(first.elapsedMs+first.unresolvedMs,second.elapsedMs+second.unresolvedMs);
 if(!limitingTotal)return null; // no supported or unresolved evidence on one side
 const confirmed=intersectOffsets(left,right),possible=intersectOffsets(possibleLeft,possibleRight);
 if(!confirmed.total&&possible.total>=limitingTotal)return null;
 return {observedMs:confirmed.total,upperMs:possible.total,confirmed:confirmed.runs};
}

/** The upper limit may join through adjacent unchecked time, never across a
 * confirmed break. It is a limit, not an assertion that any gap matches. */
function continuityBounds(placed,unknown){
 if(!placed)return null;
 const longest=runs=>runs.reduce((max,row)=>Math.max(max,row.elapsedMs),0);
 const observedMs=longest(placed.runs);
 const possible=[];
 for(const {startUtc,endExclusiveUtc} of [...placed.runs,...unknown].sort((a,b)=>a.startUtc.localeCompare(b.startUtc))){
  const tail=possible.at(-1);
  if(tail&&startUtc<=tail.endExclusiveUtc){
   if(endExclusiveUtc>tail.endExclusiveUtc){
    tail.endExclusiveUtc=endExclusiveUtc;tail.elapsedMs=Date.parse(endExclusiveUtc)-Date.parse(tail.startUtc);
   }
  }else possible.push({startUtc,endExclusiveUtc,elapsedMs:Date.parse(endExclusiveUtc)-Date.parse(startUtc)});
 }
 return {observedMs,upperMs:longest(possible),runCount:placed.runs.length};
}

/** Compare observed exact natal-rule duration, not the number of levels
 * showing that rule. A date with missing clock or anchor has no negative. */
export function compareOccupiedDateRuleDurations(windows,{category='structural-relation'}={}){
 if(!windows||!['structural-relation','symbolic-marker'].includes(category))return null;
 const axes=['stem','branch'];
 const read=window=>{
  const rows=new Map(),families=new Map();
  const unresolved=Object.fromEntries(axes.map(axis=>[axis,0]));
  const unknown=Object.fromEntries(axes.map(axis=>[axis,[]]));
  const elapsedMs=window.slices.reduce((total,slice)=>total+slice.elapsedMs,0);
  for(const slice of window.slices)for(const axis of axes){
   const layers=DATE_WINDOW_LEVELS.map(level=>[level,slice.natalEvidence[level]?.[axis]]);
   const partial=layers.some(([,basis])=>!basis?.natal||!basis.observed);
   if(partial){
    unresolved[axis]+=slice.elapsedMs;
    unknown[axis].push({startUtc:slice.startUtc,endExclusiveUtc:slice.endExclusiveUtc});
   }
   const observed=new Map();
   for(const [level,basis] of layers){
    if(!basis?.natal||!basis.observed)continue;
    for(const rule of basis.matches){
     if(rule.category!==category||rule.id==='hidden-combination')continue;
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
  return {status:window.status,elapsedMs:elapsedMs||null,unresolved,unknown,rows,families,
   startUtc:window.slices[0]?.startUtc,endExclusiveUtc:window.slices.at(-1)?.endExclusiveUtc};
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
  // Touching ranges can leave equality undecided while ruling out one
  // strict order. Do not treat their common endpoint as a verified tie.
  const durationCannotBeLonger=comparison!=='ordering-unresolved'?null:
   left.upperMs===right.observedMs?'first':right.upperMs===left.observedMs?'second':null;
  const baselines=[left&&{...left,windowMs:a.elapsedMs},right&&{...right,windowMs:b.elapsedMs}];
  const fractions=dateRuleWindowFractions(...baselines);
  const contrast=exactDateDurationShareContrast(...baselines);
  const placements={first:placement(first,a),second:placement(second,b)};
  const aligned=alignedPlacement(a,b,first,second,placements);
  const uneven=alignedUnequalMatch(a,b,first,second,placements);
  const alignedPrefix=alignedUnequalPlacement(a,b,first,second,placements);
  const alignedBounds=partialAlignedPlacement(a,b,first,second,placements,axis);
  const uninterruptedFirst=continuityBounds(placements.first,a.unknown[axis]);
  const uninterruptedSecond=continuityBounds(placements.second,b.unknown[axis]);
  const u=uninterruptedFirst,v=uninterruptedSecond;
  const uninterruptedOrder=!u||!v?'not-comparable':u.observedMs>v.upperMs?'first-longer':
   v.observedMs>u.upperMs?'second-longer':
   u.observedMs===u.upperMs&&v.observedMs===v.upperMs?'equal-checked':'ordering-unresolved';
  // Overlap need not mean either side can finish ahead. If one upper
  // limit is already no greater than the other side's verified minimum,
  // only that side's strictly longer result is ruled out.
  const cannotBeLonger=uninterruptedOrder!=='ordering-unresolved'?null:
   u.upperMs<=v.observedMs?'first':v.upperMs<=u.observedMs?'second':null;
  const continuity={first:u,second:v,comparison:uninterruptedOrder,...(cannotBeLonger?{cannotBeLonger}:{})};
  return {first,second,durationBounds:{first:left,second:right,comparison},windowFractions:fractions,
   ...(durationCannotBeLonger?{durationCannotBeLonger}:{}),
   placement:placements,continuity,...(aligned?{alignedPlacement:aligned}:{}),
   ...(uneven?{alignedUnequalMatch:uneven}:{}),
   ...(alignedBounds?{alignedPlacementBounds:alignedBounds}:{}),
   ...(alignedPrefix?{alignedComparablePrefix:alignedPrefix}:{}),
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
