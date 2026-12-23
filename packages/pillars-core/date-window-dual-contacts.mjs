import {tenGodFor,hiddenStemsFor,dayPillarReferenceFor} from './index.mjs';
import {DATE_WINDOW_LEVELS,compareEqualCheckedDateRuleOffsets,compareUnequalCheckedDateRuleOffsets} from './date-occupied-rule-duration.mjs';
import {timingCueLane} from './timing-outlook.mjs';
import {natalInteractionRulesFor} from './natal-interactions.mjs';

const axes=['stem','branch'];
const states=['same-contact','different-contacts','both-contact-unresolved','coordination-only','adjustment-only','neither','unresolved'];
const pairKey=({natal,observed})=>JSON.stringify([natal,observed]);

function summarizeAxis(slices,axis){
 const totals=Object.fromEntries(states.map(id=>[id,0]));
 const intervals=[];
 let anchor=null;
 for(const {startUtc,endExclusiveUtc,elapsedMs,natalEvidence} of slices){
  const occupied=new Map(),unchecked=[];
  for(const level of DATE_WINDOW_LEVELS){
   const basis=natalEvidence?.[level]?.[axis];
   if(!basis?.natal||!basis.observed||!Array.isArray(basis.matches)){unchecked.push(level);continue;}
   if(anchor!==null&&basis.natal!==anchor)return {status:'anchor-disagrees'};
   anchor=basis.natal;
   const key=pairKey(basis);
   const found=occupied.get(key)??{natal:basis.natal,observed:basis.observed,coordination:[],adjustment:[]};
   for(const rule of basis.matches){
    if(rule.category!=='structural-relation')continue;
    const lane=timingCueLane(rule.id);
    if(!['coordination','adjustment'].includes(lane)||found[lane].some(r=>r.level===level&&r.id===rule.id))continue;
    found[lane].push({id:rule.id,label:rule.label,level});
   }
   occupied.set(key,found);
  }
  const contacts=[...occupied.values()].filter(p=>p.coordination.length||p.adjustment.length);
  const same=contacts.some(p=>p.coordination.length&&p.adjustment.length);
  const support=contacts.some(p=>p.coordination.length),adjustment=contacts.some(p=>p.adjustment.length);
  const state=same?'same-contact':support&&adjustment?(unchecked.length?'both-contact-unresolved':'different-contacts'):
   unchecked.length?'unresolved':support?'coordination-only':adjustment?'adjustment-only':'neither';
  totals[state]+=elapsedMs;
  const row={startUtc,endExclusiveUtc,elapsedMs,state,contacts,unchecked};
  const previous=intervals.at(-1);
  if(previous?.endExclusiveUtc===startUtc&&previous.state===state&&
   JSON.stringify([previous.contacts,previous.unchecked])===JSON.stringify([contacts,unchecked])){
   previous.endExclusiveUtc=endExclusiveUtc;previous.elapsedMs+=elapsedMs;
  }else intervals.push(row);
 }
 return {status:'checked-intersections',natal:anchor,totals,intervals};
}

// Pair each booking's elapsed offsets, not its calendar timestamps.
function crossedContactOffsets(first,second){
 const states=new Set(['same-contact','different-contacts']);
 const byOffset=({intervals})=>{
  const base=Date.parse(intervals[0].startUtc);
  return intervals.filter(row=>states.has(row.state)).map(row=>({
   start:Date.parse(row.startUtc)-base,end:Date.parse(row.endExclusiveUtc)-base,state:row.state,
  }));
 };
 const a=byOffset(first),b=byOffset(second),intervals=[];
 for(let i=0,j=0;i<a.length&&j<b.length;){
  const x=a[i],y=b[j],startOffsetMs=Math.max(x.start,y.start),endOffsetMs=Math.min(x.end,y.end);
  if(startOffsetMs<endOffsetMs&&x.state!==y.state){
   const last=intervals.at(-1),elapsedMs=endOffsetMs-startOffsetMs;
   if(last?.endOffsetMs===startOffsetMs&&last.first===x.state&&last.second===y.state){
    last.endOffsetMs=endOffsetMs;last.elapsedMs+=elapsedMs;
   }else intervals.push({startOffsetMs,endOffsetMs,elapsedMs,first:x.state,second:y.state});
  }
  if(x.end<=y.end)i++;
  if(y.end<=x.end)j++;
 }
 return intervals.length?{elapsedMs:intervals.reduce((sum,row)=>sum+row.elapsedMs,0),intervals}:null;
}

// One exact coordination contact and one exact adjustment contact can
// exchange their source periods without changing either sign pair or rule.
function swappedDualPeriods(first,second){
 const offsets=({intervals})=>{
  const base=Date.parse(intervals[0].startUtc);
  return intervals.flatMap(row=>{
   if(row.state!=='different-contacts'||row.unchecked.length)return [];
   const witnesses=['coordination','adjustment'].map(lane=>row.contacts.flatMap(contact=>contact[lane].map(rule=>
    ({lane,natal:contact.natal,observed:contact.observed,id:rule.id,label:rule.label,level:rule.level}))));
   if(witnesses.some(rows=>rows.length!==1)||witnesses[0][0].level===witnesses[1][0].level)return [];
   return [{start:Date.parse(row.startUtc)-base,end:Date.parse(row.endExclusiveUtc)-base,witnesses:witnesses.flat()}];
  });
 };
 const a=offsets(first),b=offsets(second),intervals=[];
 const key=({lane,natal,observed,id})=>JSON.stringify([lane,natal,observed,id]);
 for(let i=0,j=0;i<a.length&&j<b.length;){
  const left=a[i],right=b[j],startOffsetMs=Math.max(left.start,right.start),endOffsetMs=Math.min(left.end,right.end);
  if(startOffsetMs<endOffsetMs&&left.witnesses.every((w,k)=>key(w)===key(right.witnesses[k]))&&
     left.witnesses.every((w,k)=>w.level===right.witnesses[1-k].level)){
   const rules=left.witnesses.map(({level,...w},k)=>({...w,first:level,second:right.witnesses[k].level}));
   const last=intervals.at(-1),elapsedMs=endOffsetMs-startOffsetMs;
   if(last?.endOffsetMs===startOffsetMs&&JSON.stringify(last.rules)===JSON.stringify(rules)){
    last.endOffsetMs=endOffsetMs;last.elapsedMs+=elapsedMs;
   }else intervals.push({startOffsetMs,endOffsetMs,elapsedMs,rules});
  }
  if(left.end<=right.end)i++;
  if(right.end<=left.end)j++;
 }
 return intervals.length?{elapsedMs:intervals.reduce((sum,row)=>sum+row.elapsedMs,0),intervals}:null;
}

// Compare only aligned, jointly occupied offsets where both lanes are
// independently supported by exactly the same non-daily rule witnesses.
function compareDailyOnSharedBase(first,second,sharedPair=false){
 const lanes=['coordination','adjustment'];
 const signature=w=>JSON.stringify([w.lane,w.natal,w.observed,w.id,w.level]);
 const sort=ws=>ws.sort((a,b)=>{const x=signature(a),y=signature(b);return x<y?-1:x>y?1:0;});
 const keys=ws=>JSON.stringify(ws.map(signature));
 const periodless=w=>JSON.stringify([w.lane,w.natal,w.observed,w.id]);
 const offsets=({intervals})=>{
  const start=Date.parse(intervals[0].startUtc);
  return intervals.flatMap(row=>{
   if(row.state!==(sharedPair?'same-contact':'different-contacts')||row.unchecked.length)return [];
   const all=sort(lanes.flatMap(lane=>row.contacts.flatMap(({natal,observed,...rules})=>
    rules[lane].map(rule=>({lane,natal,observed,id:rule.id,label:rule.label,level:rule.level})))));
   const base=all.filter(w=>w.level!=='ilun'),daily=all.filter(w=>w.level==='ilun');
   if(lanes.some(lane=>!base.some(w=>w.lane===lane)))return [];
   // In the same-pair view, a non-daily pair must already carry both kinds
   // of evidence. Do not turn a daily completion into retained support.
   if(sharedPair&&!base.some(w=>w.lane==='coordination'&&base.some(other=>
    other.lane==='adjustment'&&other.natal===w.natal&&other.observed===w.observed)))return [];
   return [{start:Date.parse(row.startUtc)-start,end:Date.parse(row.endExclusiveUtc)-start,base,daily}];
  });
 };
 const left=offsets(first),right=offsets(second),intervals=[];
 for(let i=0,j=0;i<left.length&&j<right.length;){
  const a=left[i],b=right[j],startOffsetMs=Math.max(a.start,b.start),endOffsetMs=Math.min(a.end,b.end);
  if(startOffsetMs<endOffsetMs&&keys(a.base)===keys(b.base)&&keys(a.daily)!==keys(b.daily)){
   const describe=row=>row.daily.map(w=>({...w,repeatsBase:row.base.some(x=>periodless(w)===periodless(x))}));
   const base=a.base,first=describe(a),second=describe(b),elapsedMs=endOffsetMs-startOffsetMs;
   const last=intervals.at(-1);
   if(last?.endOffsetMs===startOffsetMs&&keys(last.base)===keys(base)&&keys(last.first)===keys(first)&&keys(last.second)===keys(second)){
    last.endOffsetMs=endOffsetMs;last.elapsedMs+=elapsedMs;
   }else intervals.push({startOffsetMs,endOffsetMs,elapsedMs,base,first,second});
  }
  if(a.end<=b.end)i++;
  if(b.end<=a.end)j++;
 }
 return intervals.length?{elapsedMs:intervals.reduce((sum,row)=>sum+row.elapsedMs,0),intervals}:null;
}

// Compare a specific mixed contact, not the whole booking. Equal sign
// pair and complete rule set may be supplied by different sole levels.
function samePairSourceChanges(first,second,solarRetention=false){
 const offsets=({intervals})=>{
  const base=Date.parse(intervals[0].startUtc);
  return intervals.flatMap(row=>{
   if(row.state!=='same-contact'||row.unchecked.length)return [];
   const pairs=row.contacts.flatMap(c=>{
    if(!c.coordination.length||!c.adjustment.length)return [];
    const all=['coordination','adjustment'].flatMap(lane=>c[lane].map(w=>({lane,...w})));
    const levels=new Set(all.map(x=>x.level));
    const sorted=items=>items.map(({level,...w})=>w).sort((a,b)=>(a.lane+':'+a.id).localeCompare(b.lane+':'+b.id,'en'));
    if(solarRetention){
     // Each contributing period itself must support the full mixed
     // contact. A partial extra rule cannot stand in for the whole pair.
     if(!levels.has('seun')||[...levels].some(x=>x!=='seun'&&x!=='wolun'))return [];
     const rules=sorted(all.filter(w=>w.level==='seun'));
     if(!['coordination','adjustment'].every(lane=>rules.some(w=>w.lane===lane)))return [];
     const monthly=levels.has('wolun');
     if(monthly&&JSON.stringify(sorted(all.filter(w=>w.level==='wolun'))) !== JSON.stringify(rules))return [];
     return [{natal:c.natal,observed:c.observed,level:monthly?'wolun':'seun',rules}];
    }
    if(levels.size!==1)return [];
    return [{natal:c.natal,observed:c.observed,level:[...levels][0],rules:sorted(all)}];
   });
   return pairs.length?[{start:Date.parse(row.startUtc)-base,end:Date.parse(row.endExclusiveUtc)-base,pairs}]:[];
  });
 };
 const key=p=>JSON.stringify([p.natal,p.observed,p.rules.map(({lane,id})=>[lane,id])]);
 const a=offsets(first),b=offsets(second),intervals=[];
 for(let i=0,j=0;i<a.length&&j<b.length;){
  const x=a[i],y=b[j],startOffsetMs=Math.max(x.start,y.start),endOffsetMs=Math.min(x.end,y.end);
  if(startOffsetMs<endOffsetMs){
   const byIdentity=new Map(y.pairs.map(p=>[key(p),p]));
   const changes=x.pairs.flatMap(({level,...p})=>{
    const later=byIdentity.get(key(p));
    return later&&later.level!==level?[solarRetention?{...p,retained:'seun',monthlyOn:level==='wolun'?'first':'second'}:
     {...p,first:level,second:later.level}]:[];
   }).sort((a,b)=>key(a).localeCompare(key(b),'en'));
   if(changes.length){
    const last=intervals.at(-1),elapsedMs=endOffsetMs-startOffsetMs;
    if(last?.endOffsetMs===startOffsetMs&&JSON.stringify(last.changes)===JSON.stringify(changes)){
     last.endOffsetMs=endOffsetMs;last.elapsedMs+=elapsedMs;
    }else intervals.push({startOffsetMs,endOffsetMs,elapsedMs,changes});
   }
  }
  if(x.end<=y.end)i++;
  if(y.end<=x.end)j++;
 }
 return intervals.length?{elapsedMs:intervals.reduce((n,x)=>n+x.elapsedMs,0),intervals}:null;
}

// A repeated branch need not repeat the visible role. Inspect the actual
// cycle pillars over the entire aligned offset interval. Withhold a role
// contrast if any covering slice is missing or changes its supplying pillar.
function dateWindowRoleReaders(anchor){
 const onePillar=(window,level,startOffset,endOffset)=>{
  const origin=Date.parse(window.slices[0]?.startUtc);
  const start=origin+startOffset,end=origin+endOffset;
  let covered=0,value=null;
  for(const slice of window.slices){
   const amount=Math.min(end,Date.parse(slice.endExclusiveUtc))-Math.max(start,Date.parse(slice.startUtc));
   if(amount<=0)continue;
   const p=slice.pillars?.[level];
   if(typeof p!=='string'||value!==null&&p!==value)return null;
   value=p;covered+=amount;
  }
  return covered===end-start?value:null;
 };
 const roles=(p,branch)=>{
  const [stem,sign,extra]=String(p??'').split(' ');
  const verified=dayPillarReferenceFor(stem,sign);
  if(!verified||extra||branch!==sign)return null;
  const hidden=hiddenStemsFor(sign).find(x=>x.role==='principal')?.stem;
  if(!hidden)return null;
  try{return {pillar:p,visible:tenGodFor(anchor,stem).id,principal:tenGodFor(anchor,hidden).id};}
  catch{return null;}
 };
 return {onePillar,roles};
}

function movedRoleContrast(moved,windows,anchor){
 if(!moved||!anchor)return moved;
 const {onePillar,roles}=dateWindowRoleReaders(anchor);
 return {...moved,intervals:moved.intervals.map(part=>({...part,changes:part.changes.map(change=>{
  const {startOffsetMs:s,endOffsetMs:e}=part;
  const first=roles(onePillar(windows.first,change.first,s,e),change.observed);
  const second=roles(onePillar(windows.second,change.second,s,e),change.observed);
  if(!first||!second||first.visible===second.visible||first.principal!==second.principal)return change;
  return {...change,roleContrast:{anchor,first,second}};
 })}))};
}

function yearlyRoleContrast(retained,windows,anchor){
 if(!retained||!anchor)return retained;
 const {onePillar,roles}=dateWindowRoleReaders(anchor);
 return {...retained,intervals:retained.intervals.map(part=>({...part,changes:part.changes.map(change=>{
  const {startOffsetMs:s,endOffsetMs:e}=part;
  const first=onePillar(windows.first,'seun',s,e),second=onePillar(windows.second,'seun',s,e);
  if(!first||first!==second)return change;
  const monthly=onePillar(windows[change.monthlyOn],'wolun',s,e);
  const year=roles(first,change.observed),month=roles(monthly,change.observed);
  if(!year||!month||year.visible===month.visible||year.principal!==month.principal)return change;
  return {...change,roleContrast:{anchor,year,month}};
 })}))};
}

// Explain the longer booking's own confirmed evidence without manufacturing
// a companion interval or counting a rule twice. Input is the existing
// fully checked pairwise prefix calculation for a single axis.
function checkedLongerTailWitnesses(evidence,prefix){
 if(!prefix?.tailMatchedMs||!['first','second'].includes(prefix.longer))return null;
 const axis=evidence[prefix.longer==='first'?0:1];
 const start=Date.parse(axis?.intervals?.[0]?.startUtc);
 if(!Number.isFinite(start))return null;
 const windows=[];
 for(const row of axis.intervals){
  const a=Math.max(prefix.prefixMs,Date.parse(row.startUtc)-start);
  const b=Math.min(prefix.prefixMs+prefix.tailMs,Date.parse(row.endExclusiveUtc)-start);
  if(!(a<b)||!['same-contact','different-contacts'].includes(row.state))continue;
  if(row.unchecked?.length||!Array.isArray(row.contacts))return null;
  const both=row.contacts.filter(p=>p.coordination.length&&p.adjustment.length);
  if((row.state==='same-contact')!==Boolean(both.length))return null;
  const witnesses=row.state==='same-contact'?both:row.contacts.filter(p=>p.coordination.length||p.adjustment.length);
  if(!witnesses.length)return null;
  windows.push({startOffsetMs:a,endOffsetMs:b,elapsedMs:b-a,state:row.state,witnesses,
   startUtc:new Date(start+a).toISOString(),endExclusiveUtc:new Date(start+b).toISOString()});
 }
 if(!windows.length||windows.reduce((n,w)=>n+w.elapsedMs,0)!==prefix.tailMatchedMs)return null;
 return {side:prefix.longer,intervals:windows};
}

/** A balanced date window and its time constraints are separate. Partition
 * actual elapsed time once for each stem/branch axis, never combining them. */
export function compareOccupiedDateDualContacts(windows,confirmedDayStem=null){
 if(!windows)return null;
 const read=window=>{
  if(!window?.slices?.length)return {status:window?.status??'not-checked',elapsedMs:null,axes:null};
  let measured=0,cursor=window.slices[0].startUtc;
  for(const slice of window.slices){
   if(slice.startUtc!==cursor||!Number.isSafeInteger(slice.elapsedMs)||slice.elapsedMs<=0||
    Date.parse(slice.endExclusiveUtc)-Date.parse(slice.startUtc)!==slice.elapsedMs)
    return {status:'interval-evidence-disagrees',elapsedMs:null,axes:null};
   cursor=slice.endExclusiveUtc;measured+=slice.elapsedMs;
  }
  return {status:window.status,elapsedMs:measured,axes:Object.fromEntries(axes.map(axis=>[axis,summarizeAxis(window.slices,axis)]))};
 };
 const result={first:read(windows.first),second:read(windows.second)};
 const windowShares={},coexistenceOffsets={},coexistenceUnequalOffsets={},crossedContacts={},swappedPeriods={},longerTailWitnesses={},dailyOnSharedBase={},dailyOnSharedPairBase={},samePairSource={},retainedYearlyPair={};
 const contrasts=Object.fromEntries(axes.flatMap(axis=>{
  const pair=[result.first,result.second];
  const evidence=pair.map(data=>data.axes?.[axis]);
  if(pair.some(data=>data.status!=='checked')||evidence.some(data=>
   data?.status!=='checked-intersections'||!data.natal||
   data.totals.unresolved||data.totals['both-contact-unresolved'])||evidence[0].natal!==evidence[1].natal)return [];
  const [first,second]=evidence.map(({totals})=>({
   sameMs:totals['same-contact'],separateMs:totals['different-contacts'],
  }));
  const elapsedMs=first.sameMs+first.separateMs,secondMs=second.sameMs+second.separateMs;
  const [firstWindowMs,secondWindowMs]=pair.map(data=>data.elapsedMs);
  if(!elapsedMs&&!secondMs)return [];
  // A fully checked zero still carries information in the common span.
  // An unchecked or partial zero was rejected above; never compare it.
  // Align each booking from its own start without treating the longer
  // booking's tail as a non-match in the shorter booking.
  const runs=evidence.map(({intervals})=>intervals.filter(row=>['same-contact','different-contacts'].includes(row.state)));
  const bounds=evidence.map(({intervals},i)=>({startUtc:intervals[0].startUtc,
   endExclusiveUtc:intervals.at(-1).endExclusiveUtc,elapsedMs:pair[i].elapsedMs}));
  const exchanged=swappedDualPeriods(...evidence);
  if(exchanged&&exchanged.elapsedMs<=Math.min(first.separateMs,second.separateMs))swappedPeriods[axis]=exchanged;
  // The compared prefix is bounded by the shorter booking, even when its
  // counterpart continues. No contact state is assigned to that extra time.
  const sharedPrefixMs=Math.min(firstWindowMs,secondWindowMs);
  const daily=compareDailyOnSharedBase(...evidence);
  if(daily&&daily.elapsedMs<=Math.min(first.separateMs,second.separateMs)&&
     daily.intervals.every(interval=>interval.endOffsetMs<=sharedPrefixMs))dailyOnSharedBase[axis]=daily;
  const dailySame=first.sameMs&&second.sameMs?compareDailyOnSharedBase(...evidence,true):null;
  if(dailySame&&dailySame.elapsedMs<=Math.min(first.sameMs,second.sameMs)&&
     dailySame.intervals.every(interval=>interval.endOffsetMs<=sharedPrefixMs))dailyOnSharedPairBase[axis]=dailySame;
  const moved=samePairSourceChanges(...evidence);
  if(moved&&moved.elapsedMs<=Math.min(first.sameMs,second.sameMs)&&moved.intervals.every(x=>x.endOffsetMs<=sharedPrefixMs))samePairSource[axis]=axis==='branch'?movedRoleContrast(moved,windows,confirmedDayStem):moved;
  const retained=samePairSourceChanges(...evidence,true);
  if(retained&&retained.elapsedMs<=Math.min(first.sameMs,second.sameMs)&&retained.intervals.every(x=>x.endOffsetMs<=sharedPrefixMs))retainedYearlyPair[axis]=axis==='branch'?yearlyRoleContrast(retained,windows,confirmedDayStem):retained;
  const crossed=crossedContactOffsets(...evidence);
  if(crossed&&crossed.elapsedMs<=Math.min(elapsedMs,secondMs)&&
     crossed.intervals.every(interval=>interval.endOffsetMs<=sharedPrefixMs))
   crossedContacts[axis]=firstWindowMs===secondWindowMs?crossed:{...crossed,sharedPrefixMs};
  if(firstWindowMs!==secondWindowMs){
   const x=compareUnequalCheckedDateRuleOffsets(...bounds,...runs);
   if(x&&x.commonMs+x.firstOnlyMs+(x.longer==='first'?x.tailMatchedMs:0)===elapsedMs&&
    x.commonMs+x.secondOnlyMs+(x.longer==='second'?x.tailMatchedMs:0)===secondMs){
    coexistenceUnequalOffsets[axis]=x;
    const tail=checkedLongerTailWitnesses(evidence,x);
    if(tail)longerTailWitnesses[axis]=tail;
   }
  }
  if(elapsedMs!==secondMs)return [];
  if(firstWindowMs===secondWindowMs){
   const offsets=compareEqualCheckedDateRuleOffsets(...bounds,...runs);
   if(offsets&&offsets.commonMs+offsets.eachOnlyMs===elapsedMs)coexistenceOffsets[axis]={elapsedMs,...offsets};
  }
  if(firstWindowMs!==secondWindowMs&&[firstWindowMs,secondWindowMs].every(ms=>Number.isSafeInteger(ms)&&ms>=elapsedMs))
   windowShares[axis]={elapsedMs,firstWindowMs,secondWindowMs,order:firstWindowMs<secondWindowMs?'first':'second'};
  if(first.sameMs===second.sameMs)return [];
  // Equal shared time does not imply equal support. These are exact elapsed
  // times, not percentages of either booking window or a preference ranking.
  return [[axis,{elapsedMs,first,second}]];
 }));
 return {...result,...(Object.keys(contrasts).length?{coexistenceContrast:contrasts}:{}),
  ...(Object.keys(windowShares).length?{coexistenceWindowShare:windowShares}:{}),
  ...(Object.keys(coexistenceOffsets).length?{coexistenceOffsets}:{}),
  ...(Object.keys(coexistenceUnequalOffsets).length?{coexistenceUnequalOffsets}:{}),
  ...(Object.keys(crossedContacts).length?{crossedContacts}:{}),
  ...(Object.keys(longerTailWitnesses).length?{longerTailWitnesses}:{}),
  ...(Object.keys(dailyOnSharedBase).length?{dailyOnSharedBase}:{}),
  ...(Object.keys(dailyOnSharedPairBase).length?{dailyOnSharedPairBase}:{}),
  ...(Object.keys(samePairSource).length?{samePairSource}:{}),
  ...(Object.keys(retainedYearlyPair).length?{retainedYearlyPair}:{}),
  ...(Object.keys(swappedPeriods).length?{swappedPeriods}:{})};
}

/** Branch hypotheses look at the same branch in both verified windows. The
 * observed natal result is never replaced, and an unchecked window is not zero. */
export function compareConditionalDateDualContacts(windows,coverage){
 if(coverage?.status!=='conditional'||!coverage.branches?.length)return null;
 const both=['first','second'];
 const checked=both.filter(key=>windows?.[key]?.status==='checked'&&windows[key].slices?.length&&
  windows[key].slices.every(slice=>DATE_WINDOW_LEVELS.every(level=>{
   const basis=slice.natalEvidence?.[level]?.branch;
   return basis?.natal===null&&basis.observed&&Array.isArray(basis.matches)&&!basis.matches.length;
  })));
 const unresolved=both.find(key=>!checked.includes(key));
 const partial=checked.length===1;
 // An otherwise checked window remains useful when only the other clock
 // needs input. Do not turn a partially calculated interval or an invalid
 // trace into a negative, and do not infer a both-window classification.
 if(checked.length!==2&&(!partial||!['start-clock-unresolved','finish-clock-unresolved'].includes(windows?.[unresolved]?.status)||
   !Array.isArray(windows[unresolved].slices)||windows[unresolved].slices.length))return null;
 const groups=partial?{seen:0,notSeen:0}:{both:0,firstOnly:0,secondOnly:0,neither:0},alternatives=[];
 const seen=new Set();
 const hasBoth=side=>Boolean(side.axes.branch.totals['same-contact']||side.axes.branch.totals['different-contacts']);
 for(const branch of coverage.branches){
  if(seen.has(branch))continue;
  seen.add(branch);
  const hypothesis={...windows,...Object.fromEntries(checked.map(key=>[key,{...windows[key],slices:windows[key].slices.map(slice=>{
   const natalEvidence=Object.fromEntries(DATE_WINDOW_LEVELS.map(level=>{
    const observed=slice.natalEvidence[level].branch.observed;
    return [level,{branch:{natal:branch,observed,matches:natalInteractionRulesFor('branch',branch,observed)
     .filter(rule=>rule.id!=='hidden-combination')}}];
   }));
   return {...slice,natalEvidence};
  })}]))};
  const comparison=compareOccupiedDateDualContacts(hypothesis);
  if(!checked.every(key=>comparison[key].status==='checked'&&comparison[key].axes?.branch?.status==='checked-intersections'))return null;
  let group;
  if(partial)group=hasBoth(comparison[checked[0]])?'seen':'notSeen';
  else{
   const firstMatches=hasBoth(comparison.first),secondMatches=hasBoth(comparison.second);
   group=firstMatches?(secondMatches?'both':'firstOnly'):(secondMatches?'secondOnly':'neither');
  }
  groups[group]++;
  alternatives.push({branch,group,comparison});
 }
 return {groups,alternatives,...(partial?{checkedSide:checked[0],unresolvedSide:unresolved}:{})};
}


/** Reuse the same feasible birth stem for both checked bookings. This is
 * conditional chart evidence only: never replace either original window. */
export function compareConditionalDateStemSwaps(windows,coverage){
 if(coverage?.status!=='conditional'||!Array.isArray(coverage.groups)||coverage.groups.length<2)return null;
 const sides=['first','second'];
 if(!sides.every(side=>windows?.[side]?.status==='checked'&&windows[side].slices?.length&&
  windows[side].slices.every(slice=>DATE_WINDOW_LEVELS.every(level=>{
   const row=slice.natalEvidence?.[level]?.stem;
   return row?.natal===null&&row.observed&&Array.isArray(row.matches)&&!row.matches.length;
  }))))return null;
 const seen=new Set(),groups=[];
 for(const {stem,cases} of coverage.groups){
  if(typeof stem!=='string'||!stem||seen.has(stem)||!Number.isSafeInteger(cases)||cases<=0)return null;
  try{tenGodFor(stem,stem);}catch{return null;}
  seen.add(stem);
  const hypothesis=Object.fromEntries(sides.map(side=>[side,{...windows[side],slices:windows[side].slices.map(slice=>({
   ...slice,natalEvidence:Object.fromEntries(DATE_WINDOW_LEVELS.map(level=>{
    const {observed}=slice.natalEvidence[level].stem;
    return [level,{stem:{natal:stem,observed,matches:natalInteractionRulesFor('stem',stem,observed)}}];
   })),
  }))}]));
  const result=compareOccupiedDateDualContacts(hypothesis);
  if(!sides.every(side=>result[side].status==='checked'&&result[side].axes?.stem?.status==='checked-intersections'&&
   !result[side].axes.stem.totals.unresolved&&!result[side].axes.stem.totals['both-contact-unresolved']))return null;
  const exchange=result.swappedPeriods?.stem??null;
  groups.push({stem,cases,exchange});
 }
 const caseCount=groups.reduce((n,row)=>n+row.cases,0);
 if(caseCount!==coverage.totalCases||!groups.some(row=>row.exchange))return null;
 return {totalCases:caseCount,groups};
}
