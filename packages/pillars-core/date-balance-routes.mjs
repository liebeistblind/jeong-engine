import {timingBalanceContextFor} from './timing-balance-routes.mjs';
export const DATE_BALANCE_ROUTE_PROFILE='jeong-occupied-conditional-elemental-routes@1';
const levels=['daeun','seun','wolun','ilun'];
const calendarLevels=levels.slice(1),ms=s=>Date.parse(s),stamp=t=>new Date(t).toISOString();
function dictionary(){
 const values=[],index=new Map();
 return {values,intern(value){const key=JSON.stringify(value);
  if(!index.has(key)){index.set(key,values.length);values.push(value);}
  return index.get(key);
 }};
}
function personalPath(path,start,end,solarMinute,requested){
 if(!requested)return {status:'not-selected',spans:null};
 if(solarMinute||path?.minuteSensitivity?.occupiedMayDiffer)return {status:'birth-minute-conditional',spans:null};
 if(!path)return {status:'unconfirmed',spans:null};
 if(ms(path.startUtc)!==start||ms(path.endExclusiveUtc)!==end)return {status:'unconfirmed',spans:null};
 let cursor=start;const spans=[];
 for(const span of path.spans??[]){
  const a=ms(span.startUtc),b=ms(span.endExclusiveUtc),p=span.period;
  if(a!==cursor||!(b>a&&b<=end))return {status:'unconfirmed',spans:null};
  spans.push({start:a,end:b,pillar:p.status==='current'?p.pillar.pillar:null,status:p.status});cursor=b;
 }
 return cursor===end?{status:path.status,spans}:{status:'unconfirmed',spans:null};
}
const view=pillar=>{
 if(!pillar)return {status:'withheld',pillar:null};
 const [stem,branch]=pillar.split(' ');return {status:'at-observation',pillar:{stem,branch,pillar}};
};
/** Intern exact evidence once per date review. Time slices retain actual order
 * and denominators separately; equal route activity does not merge witnesses. */
export function dateBalanceCollector(natal,requestedDaeun=false){
 const periods=dictionary(),routes=dictionary(),pairs=dictionary();
 const evidence=()=>({profile:DATE_BALANCE_ROUTE_PROFILE,natalBasis:{anchor:natal.anchor,slots:natal.slots,witnesses:natal.witnesses,routes:natal.routes.map(r=>({id:r.id,state:r.state,fromFamily:r.fromFamily,toFamily:r.toFamily,via:r.via,relation:r.relation}))},periods:periods.values,routes:routes.values,pairs:pairs.values});
 function occupied(calendar,daeunWindow,solarMinute=false){
  const segments=calendar?.slices??[];
  if(!segments.length)return {status:'unconfirmed',slices:[],routes:null};
  const start=ms(segments[0].startUtc),end=ms(segments.at(-1).endExclusiveUtc);
  if(!(end>start))return {status:'unconfirmed',slices:[],routes:null};
  let cursor=start;
  for(const s of segments){
   const a=ms(s.startUtc),b=ms(s.endExclusiveUtc);
   if(a!==cursor||!(b>a&&b<=end)||s.elapsedMs!==b-a)return {status:'unconfirmed',slices:[],routes:null};
   cursor=b;
  }
  const personal=personalPath(daeunWindow,start,end,solarMinute,requestedDaeun);
  const boundaries=[...new Set([start,end,...segments.flatMap(s=>[ms(s.startUtc),ms(s.endExclusiveUtc)]),...(personal.spans??[]).flatMap(s=>[s.start,s.end])])].sort((a,b)=>a-b);
  const slices=[],durations=new Map(natal.routes.map(r=>[r.id,{}]));
  for(let i=0;i<boundaries.length-1;i++){
   const a=boundaries[i],b=boundaries[i+1],segment=segments.find(s=>ms(s.startUtc)<=a&&ms(s.endExclusiveUtc)>=b);
   if(!segment)return {status:'unconfirmed',slices:[],routes:null};
   const layer=Object.fromEntries(calendarLevels.map(l=>[l,view(segment.pillars[l])]));
   const d=personal.spans?.find(s=>s.start<=a&&s.end>=b);
   const active=d?.pillar?view(d.pillar):{status:d?.status??personal.status,pillar:null};
   const trace=timingBalanceContextFor(natal,layer,active);
   const periodRefs=levels.map(l=>periods.intern(trace.at[l]));
   const routeRefs=trace.routes.map(r=>{
    const total=durations.get(r.id);total[r.activation]=(total[r.activation]??0)+b-a;
    const {sourcePairs,...rest}=r;
    return routes.intern({...rest,sourcePairRefs:sourcePairs.map(pair=>pairs.intern(pair))});
   });
   slices.push({startUtc:stamp(a),endExclusiveUtc:stamp(b),elapsedMs:b-a,periodRefs,routeRefs});
  }
  return {status:'compared',startUtc:stamp(start),endExclusiveUtc:stamp(end),elapsedMs:end-start,withheldCalendar:calendar.withheld,daeunStatus:personal.status,slices,
   routes:natal.routes.map(r=>({id:r.id,natalState:r.state,durations:durations.get(r.id)}))};
 }
 function forRow(row,calendarFor,solarMinute=false){
  if(row.repeatedWindowPairs?.length)return {status:'conditional-clocks',selected:null,alternatives:row.repeatedWindowPairs.map(pair=>{
   const base={id:(pair.start.occurrence??'fixed')+'-'+(pair.end.occurrence??'fixed'),elapsedMs:pair.elapsedMinutes===null?null:Math.round(pair.elapsedMinutes*60000)};
   if(base.elapsedMs===null)return {...base,status:'nonpositive-interval',window:null};
   if(pair.conditionalCalendarWindow?.status==='excluded-before-ready')return {...base,status:'excluded-before-ready',window:null};
   if(!pair.conditionalCalendarWindow?.occupiedContext)return {...base,status:'unconfirmed',window:null};
   const window=occupied(calendarFor(pair.conditionalCalendarWindow.occupiedContext),pair.conditionalPersonalDaeun,solarMinute);
   return {...base,status:window.status==='compared'?'calendar-checked':'unconfirmed',window};
  })};
  if(!row.window?.occupiedContext)return {status:row.status==='excluded'?'outside-plan':'unconfirmed',slices:[],routes:null};
  return occupied(calendarFor(row.window.occupiedContext),row.personalDaeunWindow,solarMinute);
 }
 return {forRow,evidence};
}
