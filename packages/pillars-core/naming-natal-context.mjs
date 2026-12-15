import {chart,natalBasicsFor} from './index.mjs';
import {namingPhaseRelation} from './naming-review.mjs';

export const NAMING_NATAL_CONTEXT_PROFILE='jeong-naming-birth-chart-context@3';
const phases=['Wood','Fire','Earth','Metal','Water'];

/** Keep the signs the birth calculation actually confirmed. No missing sign is guessed. */
export function namingNatalContext(input){
 const reading=chart(input);
 const evidence=natalBasicsFor(reading);
 const day=evidence.find(row=>row.position==='day');
 const month=evidence.find(row=>row.position==='month');
 const dayStem=day.stem?{stem:day.stem.stem,character:day.stem.character,phase:day.stem.element}:null;
 const monthBranch=month.branch?{branch:month.branch.branch,character:month.branch.character,phase:month.branch.element}:null;
 const rootInfo=reading.dayStemRoots;
 const monthRoot=rootInfo?.monthContext;
 const birthBasis={
  monthToDay:monthBranch&&dayStem?namingPhaseRelation(monthBranch.phase,dayStem.phase):null,
  monthPrincipal:monthRoot?.principal?{stem:monthRoot.principal.stem,phase:monthRoot.principal.element}:null,
  monthRootStatus:monthRoot?.rosterStatus??'withheld',
  monthExactRoots:(rootInfo?.byPillar?.month?.matches??[]).filter(row=>row.relation==='same-stem')
   .map(({stem,role})=>({stem,role})),
 };
 const positions=evidence.map(row=>{
  const compact=(s,key)=>s?{sign:s[key],character:s.character,phase:s.element}:null;
  return {position:row.position,stem:compact(row.stem,'stem'),branch:compact(row.branch,'branch'),
   stemStatus:row.stemStatus,branchStatus:row.branchStatus};
 });
 const visibleLocations=Object.fromEntries(phases.map(phase=>[phase,positions.flatMap(row=>
  ['stem','branch'].flatMap(axis=>row[axis]?.phase===phase?[{position:row.position,axis,sign:row[axis].sign}]:[]))]));
 const hiddenLocations=Object.fromEntries(phases.map(phase=>[phase,evidence.flatMap(row=>
  (row.hiddenStems??[]).filter(stem=>stem.element===phase).map(stem=>({position:row.position,stem:stem.stem,role:stem.role})))]));
 const hiddenPositionsChecked=evidence.filter(row=>Array.isArray(row.hiddenStems)).length;
 const confirmedSigns=Object.values(visibleLocations).reduce((total,entries)=>total+entries.length,0);
 return {profile:NAMING_NATAL_CONTEXT_PROFILE,status:confirmedSigns===8?'complete':'partial',
  dayStem,monthBranch,birthBasis,positions,confirmedSigns,totalSigns:8,visibleLocations,hiddenLocations,hiddenPositionsChecked};
}

/** Compare only recorded name phases against separate birth anchors; never rank a name. */
export function namingComparisonToNatal(natal,review){
 const align=row=>{
  const phase=row.phase;
  return {part:row.part,...(Number.isInteger(row.syllable)?{syllable:row.syllable}:{}),
   phase,sourceStatus:row.status,
   dayStemRelation:phase&&natal.dayStem?namingPhaseRelation(phase,natal.dayStem.phase):null,
   monthBranchRelation:phase&&natal.monthBranch?namingPhaseRelation(phase,natal.monthBranch.phase):null,
   visibleInChart:phase?natal.visibleLocations[phase]:null,hiddenInChart:phase?natal.hiddenLocations[phase]:null};
 };
 return {profile:NAMING_NATAL_CONTEXT_PROFILE,chartStatus:natal.status,dayStem:natal.dayStem,monthBranch:natal.monthBranch,birthBasis:natal.birthBasis,
  confirmedSigns:natal.confirmedSigns,totalSigns:natal.totalSigns,hiddenPositionsChecked:natal.hiddenPositionsChecked,
  sounds:review.sounds.entries.map(align),meanings:review.meanings.entries.map(align)};
}

/** Contrast recorded evidence only. Keep sound, meaning and alternative readings separate. */
export function keptNamePhaseContrast(entries){
 return ['sounds','meanings'].map(channel=>{
  const sets=entries.map(entry=>new Set((entry.view?.[channel]??[]).map(row=>row.phase).filter(phase=>phases.includes(phase))));
  const comparable=sets.flatMap((set,i)=>set.size?[i]:[]);
  const skipped=sets.flatMap((set,i)=>set.size?[]:[i]);
  if(comparable.length<2)return {channel,comparable,skipped,shared:[],only:[]};
  return {channel,comparable,skipped,shared:phases.filter(phase=>comparable.every(i=>sets[i].has(phase))),
   only:comparable.map(index=>({index,phases:phases.filter(phase=>sets[index].has(phase)&&comparable.every(i=>i===index||!sets[i].has(phase)))}))
    .filter(row=>row.phases.length)};
 });
}

/** Classify recorded name phases against confirmed chart slots, never choose a favorable phase. */
export function summarizeNamingPhasePresence(view,rows){
 const first=new Map();
 for(const row of rows)if(phases.includes(row.phase)&&!first.has(row.phase))first.set(row.phase,row);
 return [...first.values()].map(({phase,visibleInChart,hiddenInChart})=>({
  phase,visible:visibleInChart.length,hidden:hiddenInChart.length,
  status:visibleInChart.length?'visible':hiddenInChart.length?'hidden-only':
   view.confirmedSigns===view.totalSigns&&view.hiddenPositionsChecked===4?'not-found':'unconfirmed',
 }));
}
