// Distill the independent group conditions. The exact supporting witnesses
// remain in the existing grounding view; no extra copy of the physical roster.
import {synthesizeRouteConditions} from './condition-synthesis.mjs';
import {timingGroupSourceNecessity} from './source-necessity.mjs';
const key=(r)=>r.map(x=>x.level+'/'+x.sign).join('|');
function compactRoute(group,route){
 const full=synthesizeRouteConditions(group,route);
 if(full.status!=='checked-conditions')return {status:'withheld',routeKey:key(route.route??[])};
 const find=id=>full.findings.find(g=>g.id===id);
 const root=find('aligned-physical-root'),clash=find('center-clash'),aligned=find('aligned-visible-phase');
 return {status:full.status,routeKey:key(route.route),contrast:full.contrast,
  membership:find('structural-membership').state,
  alignedPhase:aligned.state,exactRoot:root.state,samePhaseRoot:find('aligned-same-phase-root').state,generatingResource:find('aligned-generating-resource').state,centerClash:clash.state,
  alignedStemSources:aligned.witnesses.map(x=>x.source),exactRootWitnesses:root.witnesses.map(x=>[x.visible,x.hidden]),centerClashPairs:clash.witnesses.map(x=>x.pair),
  visibleRelationSources:Object.fromEntries(Object.entries(full.visibleRelations).map(([kind,rows])=>[kind,rows.map(w=>[w.source,w.stem])])),
  transformation:'not-determined'};
}
export function timingGroupReasoning(timing,grounding){
 if(grounding?.status!=='checked')return {status:'withheld',groups:[]};
 const sourceView=timingGroupSourceNecessity(timing,grounding.groups);
 if(sourceView.status!=='checked')return {status:'withheld',groups:[]};
 return {status:'checked',scope:'actual-branch-conditions-and-checked-source-alternatives',groups:grounding.groups.map(group=>{
  const source=sourceView.groups.find(g=>g.id===group.id&&g.phase===group.phase);
  const requirements=source?{
   status:source.status,minimumCountAmongChecked:source.minimumCountAmongChecked,requiredAmongChecked:source.requiredAmongChecked,
   requiredAcrossAllLevels:source.requiredAcrossAllLevels,individuallySufficientAmongChecked:source.individuallySufficientAmongChecked,
   suppliers:source.suppliers,unknownNatal:source.unknownNatal,uncheckedLevels:source.uncheckedLevels,
   missingDespiteAllChecked:source.missingDespiteAllChecked,
  }:null;
  return {id:group.id,phase:group.phase,signs:group.signs,requirements,
   patterns:group.patterns.map(p=>({status:p.status,routes:p.routes.map(r=>compactRoute(group,r))})),transformation:'not-determined'};
 })};
}
