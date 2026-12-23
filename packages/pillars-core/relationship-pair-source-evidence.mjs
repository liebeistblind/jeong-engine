import {hiddenStemsFor,tenGodFor,ChartInputError} from './index.mjs';

const levels=['daeun','seun','wolun','ilun'];
const calendar=levels.slice(1);
const sides=['a','b'];
const masks={calendar:0,'a-only':1,'b-only':2,both:3};
const dependency={neither:0,a:1,b:2,'a-b':3};
const checkedDependency=row=>row.status==='checked'&&Object.hasOwn(dependency,row.decadeDependency);
const within=(row,mask)=>(mask&dependency[row.decadeDependency])===dependency[row.decadeDependency];
const same=(x,y)=>['axis','aPosition','bPosition','left','right'].every(k=>x[k]===y[k]);

/** A shared calendar level supplies one sign to both people; separately
 * checked personal decades can supply two different signs at the same time.
 * All exact rules on one given sign pair must agree on their source levels. */
export function sharedRelationshipPairSources(pairs,witnesses,scopes){
 const verified=levels.filter(level=>scopes.includes(level));
 const normalize=origins=>verified.filter(level=>origins.includes(level));
 const status=verified.includes('daeun')?'checked-personal-decades':'calendar-only';
 const details=pairs.map(pair=>{
  const checked={};
  for(const side of sides){
   const lanes=['coordination','adjustment'].map(lane=>witnesses[side]?.[lane]?.filter(row=>same(pair,row))??[]);
   if(lanes.some(rows=>!rows.length))return {...pair,status:'origins-unconfirmed'};
   const comparable=lanes.flat();
   if(comparable.some(row=>!Array.isArray(row.periods)||!row.periods.length||
    row.periods.some(level=>!verified.includes(level))))return {...pair,status:'origins-unconfirmed'};
   const first=normalize(comparable[0].periods);
   if(comparable.some(row=>normalize(row.periods).join('/')!==first.join('/')))
    return {...pair,status:'origins-unconfirmed'};
   checked[side]={calendar:calendar.filter(level=>first.includes(level)),personalDecade:first.includes('daeun')};
  }
  const sharedCalendar=checked.a.calendar.filter(level=>checked.b.calendar.includes(level));
  if(pair.left!==pair.right&&sharedCalendar.length)return {...pair,status:'origins-unconfirmed'};
  const bothPersonalDecades=checked.a.personalDecade&&checked.b.personalDecade;
  // This is necessity of an exact pair in the tested source frame, not of
  // the relationship reading. Other coordinates may have independent evidence.
  const decadeDependency=verified.includes('daeun')
   ? sides.filter(side=>checked[side].personalDecade&&!checked[side].calendar.length).join('-')||'neither'
   : null;
  return {...pair,status:'checked',checked,sharedCalendar,bothPersonalDecades,decadeDependency,
   differentCalendarOrigins:checked.a.calendar.length>0&&checked.b.calendar.length>0&&!sharedCalendar.length};
 });
 return {status,details};
}

/** Hold the chart, periods and question fixed while including or excluding
 * only the already checked personal Daeun as evidence. A case is satisfied
 * by one exact shared pair, even when several qualify. */
export function relationshipSharedPairScopeComparison(intervals,{someNatalRoutesUnconfirmed=false}={}){
 const groups=Object.fromEntries(Object.keys(masks).map(key=>[key,{confirmed:0,notObserved:0,unresolved:0}]));
 for(const {elapsedMs,pairAlignment,sourceTrace} of intervals){
  const details=sourceTrace.details;
  const unknown=someNatalRoutesUnconfirmed||pairAlignment.state==='unresolved'||details.some(row=>
   row.status!=='checked'||!Object.hasOwn(dependency,row.decadeDependency));
  const available=details.filter(checkedDependency);
  for(const [scope,mask] of Object.entries(masks)){
   const confirmed=available.some(row=>within(row,mask));
   const state=confirmed?'confirmed':unknown?'unresolved':'notObserved';
   groups[scope][state]+=elapsedMs;
  }
 }
 return groups;
}

/** Locate the verified intervals where dropping a decade changes the
 * existence of shared evidence. A narrow positive is still verified if
 * other routes are unknown, but an unknown route cannot prove necessity. */
export function relationshipDaeunScopeWindows(intervals,{someNatalRoutesUnconfirmed=false}={}){
 const rows=[];
 for(const {startUtc,endExclusiveUtc,elapsedMs,pairAlignment,sourceTrace} of intervals){
  const details=sourceTrace.details;
  const available=details.filter(checkedDependency);
  if(!available.length)continue;
  const enough=mask=>available.some(row=>within(row,mask));
  const unknown=someNatalRoutesUnconfirmed||pairAlignment.state==='unresolved'||
   details.some(row=>!checkedDependency(row));
  const a=enough(masks['a-only']),b=enough(masks['b-only']);
  if(!enough(masks.calendar)&&unknown)continue;
  const kind=enough(masks.calendar)?'calendar':a&&b?'either':a?'a-only':b?'b-only':'both';
  const last=rows.at(-1);
  if(last?.endExclusiveUtc===startUtc&&last.kind===kind){last.endExclusiveUtc=endExclusiveUtc;last.elapsedMs+=elapsedMs;}
  else rows.push({startUtc,endExclusiveUtc,elapsedMs,kind});
 }
 return rows.some(row=>row.kind!=='calendar')?rows:[];
}

/** A shared pair may require a Daeun after a calendar branch stops
 * reinforcing it. Separate a repeat of the entire pillar from a repeat
 * of its principal hidden role with a distinct visible role. */
export function relationshipDecadeRoleTransitions(intervals,{someNatalRoutesUnconfirmed=false}={}){
 if(someNatalRoutesUnconfirmed)return [];
 const result=[],eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const signature=source=>source&&[source.pillar,source.visible,source.principal];
 const valid=(s,anchor,branch)=>{
  if(s?.branch!==branch||s.pillar!==s.visible?.stem+' '+branch)return false;
  try{
   const principal=hiddenStemsFor(branch).find(x=>x.role==='principal')?.stem;
   if(!principal)return false;
   const role=stem=>{const {id,relation}=tenGodFor(anchor,stem);return {id,relation,stem};};
   return eq(role(s.visible.stem),s.visible)&&eq(role(principal),s.principal);
  }catch(err){if(!(err instanceof ChartInputError))throw err;return false;}
 };
 for(let i=1;i<intervals.length;i++){
  const a=intervals[i-1],b=intervals[i];
  if(a.endExclusiveUtc!==b.startUtc)continue;
  for(const first of a.sourceTrace.details){
   const second=b.sourceTrace.details.find(p=>same(first,p));
   if(!second||!checkedDependency(first)||!checkedDependency(second)||!first.bothPersonalDecades||!second.bothPersonalDecades||
      first.decadeDependency===second.decadeDependency||first.axis!=='branch')continue;
   for(const side of sides){
    const other=side==='a'?'b':'a';
    const fd=first.checked[side],sd=second.checked[side];
    if(!eq(first.checked[other],second.checked[other])||fd.calendar.length+sd.calendar.length!==1)continue;
    const joins=sd.calendar.length===1,level=(joins?sd:fd).calendar[0];
    const r0=first.roleSources?.[side],r1=second.roleSources?.[side],o0=first.roleSources?.[other],o1=second.roleSources?.[other];
    if([r0,r1,o0,o1].some(x=>x?.status!=='checked')||r0.anchor!==r1.anchor||!eq(o0,o1))continue;
    const short=joins?r0:r1,long=joins?r1:r0;
    const d0=short.sources.find(x=>x.level==='daeun'),d1=long.sources.find(x=>x.level==='daeun');
    const extra=long.sources.find(x=>x.level===level);
    if(short.sources.length!==1||long.sources.length!==2||!d0||!d1||!extra||
      !eq(signature(d0),signature(d1)))continue;
    const expected=side==='a'?first.right:first.left;
    if(![d0,d1,extra].every(s=>valid(s,r0.anchor,expected))||!eq(d0.principal,extra.principal))continue;
    const identical=eq(signature(d0),signature(extra));
    if(!identical&&(d0.pillar===extra.pillar||d0.visible.id===extra.visible.id))continue;
    // The other side can retain a checked calendar route, so the
    // departing period may make just one personal decade necessary.
    const otherLevels=first.checked[other].calendar;
    const withBoth=otherLevels.length===0;
    if((joins?first:second).decadeDependency!==(withBoth?'a-b':side)||
       (joins?second:first).decadeDependency!==(withBoth?other:'neither'))continue;
    const otherCalendar=otherLevels.map(k=>o0.sources.find(x=>x.level===k));
    const otherBranch=other==='a'?first.right:first.left;
    if(otherCalendar.some(x=>!x||!valid(x,o0.anchor,otherBranch)))continue;
    const {axis,aPosition,bPosition,left,right}=first;
    result.push({utc:b.startUtc,kind:joins?'joins':'ends',side,level,pair:{axis,aPosition,bPosition,left,right},
     before:first.decadeDependency,after:second.decadeDependency,role:{pillar:d0.pillar,visible:d0.visible.id,principal:d0.principal.id},
     ...(!identical?{calendarRole:{pillar:extra.pillar,visible:extra.visible.id,principal:extra.principal.id}}:{}),
     ...(otherCalendar.length?{otherCalendar:otherCalendar.map(x=>({level:x.level,pillar:x.pillar,visible:x.visible.id,principal:x.principal.id}))}:{})});
   }
  }
 }
 return result;
}

/** Some checked witness pairs may be removed without reducing the elapsed
 * time that still has another witness. Compare physical coordinates and signs,
 * never promote an unconfirmed route to a removed or retained pair. */
export function relationshipExactScopeNarrowing(intervals){
 const variants=[];
 for(const [scope,mask] of Object.entries(masks)){
  if(scope==='both')continue;
  const runs=[];
  let total=0;
  for(const {startUtc,endExclusiveUtc,elapsedMs,sourceTrace} of intervals){
   const rows=sourceTrace.details.filter(checkedDependency);
   const keys=row=>JSON.stringify([row.axis,row.aPosition,row.bPosition,row.left,row.right]);
   const witnesses=group=>[...new Map(group.map(({axis,aPosition,bPosition,left,right})=>{
    const value={axis,aPosition,bPosition,left,right};return [keys(value),value];
   })).values()].sort((a,b)=>keys(a).localeCompare(keys(b)));
   const kept=witnesses(rows.filter(row=>within(row,mask)));
   const omitted=witnesses(rows.filter(row=>!within(row,mask)));
   if(!kept.length||!omitted.length||kept.some(x=>omitted.some(y=>same(x,y))))continue;
   total+=elapsedMs;
   const last=runs.at(-1);
   if(last?.endExclusiveUtc===startUtc&&JSON.stringify(last.kept)===JSON.stringify(kept)&&
      JSON.stringify(last.omitted)===JSON.stringify(omitted)){
    last.endExclusiveUtc=endExclusiveUtc;last.elapsedMs+=elapsedMs;
   }else runs.push({startUtc,endExclusiveUtc,elapsedMs,kept,omitted});
  }
  if(runs.length)variants.push({scope,elapsedMs:total,runs});
 }
 return variants;
}
