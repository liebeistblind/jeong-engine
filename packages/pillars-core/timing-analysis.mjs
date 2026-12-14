import {alignedNatalPeriods,chart,hiddenStemsFor,tenGodFor} from './index.mjs';
import {NATAL_INTERACTION_PROFILE,natalInteractionRulesFor} from './natal-interactions.mjs';

export const TIMING_ANALYSIS_PROFILE='jeong-layered-timing-evidence@1';
const positions=['year','month','day','hour'];
const axes=['stem','branch'];

function timingRoleTrace(reading,period){
 const candidate=reading.candidateAgreement?.signs?.day?.stem;
 const dayStem=reading.pillars?.day?.stem??candidate?.value??null;
 const principal=hiddenStemsFor(period.branch).find(row=>row.role==='principal');
 const base={dayStem,visibleStem:period.stem,principalStem:principal?.stem??null,visible:null,principal:null};
 if(!dayStem)return {...base,status:candidate?.status==='ambiguous'?'ambiguous-day-stem':'unknown-day-stem'};
 return {...base,status:'confirmed-day-stem',visible:tenGodFor(dayStem,period.stem),
  principal:principal?tenGodFor(dayStem,principal.stem):null};
}

function daeunReferenceBounds(daeun,period){
 if(!period)return null;
 const start=period.startsAtAgeYears;
 if(Number.isFinite(start))return {kind:'modeled-age',startAgeYears:start,endAgeYearsExclusive:start+10};
 const range=daeun.firstAgeRange;
 if(!range)return {kind:'sequence-only'};
 const offset=(period.order-1)*10;
 return {kind:'modeled-age-range',startAgeYears:{min:range.minYears+offset,max:range.maxYears+offset},
  endAgeYearsExclusive:{min:range.minYears+offset+10,max:range.maxYears+offset+10}};
}

function compareAxis(reading,position,axis,period){
 const pillar=reading.pillars?.[position];
 const candidate=reading.candidateAgreement?.signs?.[position]?.[axis];
 const natal=pillar?.[axis]??candidate?.value??null;
 if(!natal)return {status:candidate?.status==='ambiguous'?'ambiguous':'unknown',natal:null,observed:period[axis],matches:[]};
 const matches=natalInteractionRulesFor(axis,natal,period[axis]).filter(r=>r.id!=='hidden-combination')
  .map(({id,label,category})=>({id,label,category}));
 return {status:matches.length?'matched':'no-supported-match',natal,observed:period[axis],matches};
}

export function timingPeriodEvidenceFor(reading,period){
 return Object.fromEntries(positions.map(position=>[position,
  Object.fromEntries(axes.map(axis=>[axis,compareAxis(reading,position,axis,period)]))]));
}

function crossLayerEvidence(layers,position,axis){
 const rows=Object.entries(layers).flatMap(([level,layer])=>layer.positions?
  [[level,layer.positions[position][axis]]]:[]);
 const grouped=new Map();
 for(const [level,row] of rows){
  for(const match of row.matches){
   const key=match.id;
   const group=grouped.get(key)??{...match,byObservedSign:new Map()};
   const signGroup=group.byObservedSign.get(row.observed)??{observed:row.observed,levels:[]};
   signGroup.levels.push(level);
   group.byObservedSign.set(row.observed,signGroup);
   grouped.set(key,group);
  }
 }
 return {
  checks:Object.fromEntries(rows.map(([level,row])=>[level,row.status])),
  rules:[...grouped.values()].map(({byObservedSign,...rule})=>({...rule,evidence:[...byObservedSign.values()]})),
 };
}

/** Group only the three longer horizons; a daily match cannot create long-flow recurrence. */
function summarizeLongFlow(byPosition,layers){
 const horizons=['daeun','seun','wolun'];
 const available=horizons.filter(level=>!!layers[level].positions);
 const recurring=[],differentPairs=[],singleHorizon=[];
 for(const [position,axisData] of Object.entries(byPosition))for(const [axis,trace] of Object.entries(axisData)){
  for(const {id,label,category,evidence} of trace.rules){
   if(category!=='structural-relation')continue;
   const longer=evidence.flatMap(entry=>{
    const levels=entry.levels.filter(level=>available.includes(level));
    return levels.length?[{...entry,levels}]:[];
   });
   if(!longer.length)continue;
   const natal=layers[longer[0].levels[0]].positions[position][axis].natal;
   const base={position,axis,natal,id,label};
   const repeated=longer.filter(entry=>entry.levels.length>1);
   if(repeated.length)recurring.push({...base,evidence:repeated});
   if(longer.length>1)differentPairs.push({...base,evidence:longer});
   if(longer.length===1&&!repeated.length)singleHorizon.push({...base,evidence:longer});
  }
 }
 return {available,withheld:horizons.filter(level=>!available.includes(level)),recurring,differentPairs,singleHorizon};
}

/** Compare a chosen Daeun reference and the three shorter levels at one clock. */
export function analyzeTimingLayers(birth,observation,{direction='',order=null}={}){
 if(!observation?.date)throw RangeError('Choose an observation date.');
 const selected=direction!==''||order!==null;
 if(selected&&(!['forward','reverse'].includes(direction)||!Number.isInteger(order)||order<1||order>10)){
  throw RangeError('Choose a Daeun direction and an order from 1 to 10 together.');
 }
 const {birthDate,birthTime,zone,dayRule,fold,birthLongitude}=birth??{};
 const input={birthDate,birthTime,zone,dayRule,fold,birthLongitude};
 const reading=chart({...input,daeunDirection:direction});
 const timing=alignedNatalPeriods({...input,ilunDate:observation.date,ilunTime:observation.time??'',ilunFold:observation.fold??''});
 const chosen=reading.daeun?.periods.find(r=>r.order===order);
 const layers={
  daeun:{
   status:!selected?'not-selected':chosen?'selected-reference':'withheld',
   direction:direction||null,order,pillar:chosen?.pillar??null,bounds:daeunReferenceBounds(reading.daeun,chosen),
   positions:chosen?timingPeriodEvidenceFor(reading,chosen.pillar):null, roleTrace:chosen?timingRoleTrace(reading,chosen.pillar):null,
  },
  ...Object.fromEntries(['seun','wolun','ilun'].map(level=>{
   const period=timing[level];
   const bounds=level==='ilun'?{kind:'civil-day-rule',date:period.date,rule:period.dayRule,zone:period.zone}:
    {kind:'solar-term-interval',startUtc:period.startUtc,endExclusiveUtc:period.endExclusiveUtc};
   return [level,{status:'at-observation',pillar:period.pillar,bounds,
    positions:timingPeriodEvidenceFor(reading,period.pillar),roleTrace:timingRoleTrace(reading,period.pillar)}];
  })),
 };
 const byPosition=Object.fromEntries(positions.map(position=>[position,
  Object.fromEntries(axes.map(axis=>[axis,crossLayerEvidence(layers,position,axis)]))]));
 return {profile:TIMING_ANALYSIS_PROFILE,ruleProfile:NATAL_INTERACTION_PROFILE,observation:{
  utc:timing.observationUtc,timeMode:timing.timeMode,date:observation.date,zone:reading.zone,dayRule:reading.dayRule,
 },layers,byPosition,longFlow:summarizeLongFlow(byPosition,layers)};
}
