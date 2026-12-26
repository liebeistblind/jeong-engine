export {jointNameGroupCondition} from './naming-joint-group.mjs';
import {BRANCH_LABELS,birthSolarMinuteBoundary,chart,hiddenStemsFor,natalBasicsFor,natalBalanceRoutesFor,natalClockCoverageFor,natalRootExposureFor} from './index.mjs';
import {namingBalanceReview} from './naming-balance-routes.mjs';
import {groundedNamingCandidates,namingGroundingBasisFor} from './naming-grounding.mjs';
import {namingGroupBasisFor} from './naming-group-context.mjs';
import {compactNameGroupComparison} from './naming-group-compact.mjs';
import {namingPhaseRelation} from './naming-review.mjs';
import {prepareNamingStructuralPaths} from './naming-structural-paths.mjs';
export {namingStructuralPathAt} from './naming-structural-paths.mjs';

export const NAMING_NATAL_CONTEXT_PROFILE='jeong-naming-birth-chart-context@3';
export const NAMING_PHASE_CLOCK_PROFILE='jeong-naming-feasible-phase-presence@1';
const phases=['Wood','Fire','Earth','Metal','Water'];

// Compare complete possible charts and preserve confirmed evidence as a separate layer.
function namingPhaseClockCoverage(input,known,balanceCandidates,physicalCandidates){
 const {charts,clockBasis}=natalClockCoverageFor(input);
 const staysKnown=record=>known.every(row=>['stem','branch'].every(axis=>
  !row[axis]||record[row.position]?.[axis]===row[axis].sign));
 const base={profile:NAMING_PHASE_CLOCK_PROFILE,clockBasis};
 if(!charts.length||!charts.every(staysKnown))
  return {...base,status:'withheld',reason:charts.length?'confirmed-signs-disagree':'no-supported-clock'};
 const checked=charts.map(record=>{
  const basics=natalBasicsFor({pillars:record});
  const rosters=basics.map(({position,branch})=>({position,branch:branch.branch,stems:hiddenStemsFor(branch.branch)}));
  const chart=Object.fromEntries(basics.map(({position,pillar})=>[position,pillar.pillar]));
  // Reuse this exact candidate and its known rosters; never recalculate a clock
  // or use a nominal partial chart to fill unavailable birth evidence.
  const wholeChart={pillars:record,hiddenStems:{byPillar:Object.fromEntries(rosters.map(r=>[r.position,r.stems]))}};
  balanceCandidates.push({chart,natal:natalBalanceRoutesFor(wholeChart)});
  physicalCandidates.push({chart,physical:natalRootExposureFor(wholeChart)});
  return {
   chart,
   visible:new Set(basics.flatMap(({stem,branch})=>[stem.element,branch.element])),
   hidden:new Set(rosters.flatMap(({stems})=>stems.map(stem=>stem.element))),
   basics,rosters,
  };
 });
 const stateAt=(row,phase)=>row.visible.has(phase)?'visible':row.hidden.has(phase)?'hidden-only':'not-found';
 const vectors=new Map();
 const placements=[];
 for(const row of checked){
  const states=Object.fromEntries(phases.map(phase=>[phase,stateAt(row,phase)]));
  const key=JSON.stringify(states);
  const locations=Object.fromEntries(phases.map(phase=>{
   const state=states[phase];
   const slots=state==='visible'?row.basics.flatMap(({position,stem,branch})=>[
    ...(stem.element===phase?[{position,axis:'stem',sign:stem.stem}]:[]),
    ...(branch.element===phase?[{position,axis:'branch',sign:branch.branch}]:[]),
   ]):state==='hidden-only'?row.rosters.flatMap(({position,branch,stems})=>stems.filter(stem=>stem.element===phase)
    .map(({stem,role})=>({position,axis:'hidden',sign:stem,branch,role}))):[];
   return [phase,slots];
  }));
  // Each named sign is taken from the whole possible chart that supplied it.
  const example={states,example:row.chart,locations};
  if(!vectors.has(key))vectors.set(key,example);
  placements.push(example);
 }
 const byPhase=Object.fromEntries(phases.map(phase=>{
  const groups=new Map();
  for(const row of checked){
   const state=stateAt(row,phase);
   if(!groups.has(state))groups.set(state,{state,example:row.chart});
  }
  return [phase,[...groups.values()]];
 }));
 return {...base,status:'checked',byPhase,vectors:[...vectors.values()],placements};
}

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
 const balanceCandidates=[],physicalCandidates=[];
 const phaseClockCoverage=input.birthTime?null:namingPhaseClockCoverage(input,positions,balanceCandidates,physicalCandidates);
 const balanceBasis={confirmed:natalBalanceRoutesFor(reading),candidates:phaseClockCoverage?.status==='checked'?[...new Map(balanceCandidates.map(x=>[JSON.stringify(x.chart),x])).values()]:null};
 const groundingBasis=namingGroundingBasisFor(reading,phaseClockCoverage?.status==='checked'?[...new Map(physicalCandidates.map(x=>[JSON.stringify(x.chart),x])).values()]:null);
 const groupBasis=namingGroupBasisFor({balanceBasis,groundingBasis});
 return {profile:NAMING_NATAL_CONTEXT_PROFILE,status:confirmedSigns===8?'complete':'partial',balanceBasis,groundingBasis,groupBasis,structuralBasis:prepareNamingStructuralPaths(groundingBasis),
  dayStem,monthBranch,birthBasis,positions,confirmedSigns,totalSigns:8,visibleLocations,hiddenLocations,hiddenPositionsChecked,birthClock:reading.birthClock,
  solarMinuteBoundary:birthSolarMinuteBoundary(reading.birthClock),
  ...(phaseClockCoverage?{phaseClockCoverage}:{})};
}

/** Compare only recorded name phases against separate birth anchors; never rank a name. */
export function namingComparisonToNatal(natal,review){
 const align=row=>{
  const phase=row.phase;
  return {part:row.part,...(Number.isInteger(row.syllable)?{syllable:row.syllable}:{}),
   phase,sourceStatus:row.status,
   ...(Number.isInteger(row.syllable)?{declaredOnset:row.symbol??null}:{declaredMeaning:row.label??null}),
   dayStemRelation:phase&&natal.dayStem?namingPhaseRelation(phase,natal.dayStem.phase):null,
   monthBranchRelation:phase&&natal.monthBranch?namingPhaseRelation(phase,natal.monthBranch.phase):null,
   visibleInChart:phase?natal.visibleLocations[phase]:null,hiddenInChart:phase?natal.hiddenLocations[phase]:null};
 };
 const balance=natal.balanceBasis?namingBalanceReview(natal.balanceBasis,review):null;
 return {profile:NAMING_NATAL_CONTEXT_PROFILE,chartStatus:natal.status,dayStem:natal.dayStem,monthBranch:natal.monthBranch,birthBasis:natal.birthBasis,
  confirmedSigns:natal.confirmedSigns,totalSigns:natal.totalSigns,hiddenPositionsChecked:natal.hiddenPositionsChecked,
  ...(natal.phaseClockCoverage?{phaseClockCoverage:natal.phaseClockCoverage}:{}),
  ...(natal.birthClock?.status==='resolved'&&natal.status==='complete'&&natal.hiddenPositionsChecked===4?{resolvedMeaningChart:{
   clock:natal.birthClock,positions:natal.positions,visible:natal.visibleLocations,hidden:natal.hiddenLocations}}:{}),
  sounds:review.sounds.entries.map(align),meanings:review.meanings.entries.map(align),
  ...(balance?{balanceContext:balance}:{}),
  ...(balance&&natal.groundingBasis?{groundingContext:groundedNamingCandidates(natal.groundingBasis,balance)}:{}),
  ...(natal.groupBasis?{groupContext:compactNameGroupComparison(natal.groupBasis,review)}:{}),
  ...(review.sounds.conditional?{conditionalSounds:review.sounds.conditional.onsets.map(row=>({
   index:row.index,part:row.part,kind:row.kind,syllable:row.syllable,symbol:row.symbol,
   options:row.phases.map(phase=>align({...row,phase,status:'experimental-alternative'})),
  }))}:{})};
}

// Canonical Hangul syllables and conjoining jamo represent the same
// spelling. Normalize only the Hangul runs in the identity key: full NFC
// can also fold registered Hanja glyph variants. Keep every display label.
const namingPartIdentity=parts=>parts.map(({kind,label})=>[kind,
 typeof label==='string'?label.replace(/\p{Script=Hangul}+/gu,run=>run.normalize('NFC')):label]);

/** Distinguish actual declared inputs, even when their derived phase rows match. */
export function keptNamingEvidenceKey(parts,view,otherRows){
 const source=rows=>rows.map(({part,syllable,phase,sourceStatus,declaredOnset,declaredMeaning})=>
  [part,syllable??null,phase,sourceStatus,declaredOnset??null,declaredMeaning??null]);
 return JSON.stringify([namingPartIdentity(parts),source(view.sounds),source(view.meanings),
  otherRows?source(otherRows):null]);
}

/** Contrast recorded evidence only. Keep sound, meaning and alternative readings separate. */
export function keptNamePhaseContrast(entries){
 return ['sounds','meanings'].map(channel=>{
  const sets=entries.map(entry=>new Set((entry.view?.[channel]??[]).map(row=>row.phase).filter(phase=>phases.includes(phase))));
  const comparable=sets.flatMap((set,i)=>set.size?[i]:[]);
  const skipped=sets.flatMap((set,i)=>set.size?[]:[i]);
  if(comparable.length<2)return {channel,comparable,skipped,shared:[],only:[]};
  const support=phases.map(phase=>({phase,options:comparable.filter(i=>sets[i].has(phase))}));
  const incompleteSounds=channel==='sounds'?comparable.filter(i=>entries[i].view.sounds.some(row=>
   !phases.includes(row.phase)&&row.sourceStatus!=='no-consonant-onset')):[];
  const groups=new Map();
  for(const {phase,options} of support){
   if(options.length<2||options.length===comparable.length)continue;
   const key=options.join(',');
   if(!groups.has(key))groups.set(key,{options,phases:[]});
   groups.get(key).phases.push(phase);
  }
  return {channel,comparable,skipped,shared:support.filter(row=>row.options.length===comparable.length).map(row=>row.phase),
   only:comparable.map(index=>{
    const unresolvedOptions=incompleteSounds.filter(i=>i!==index);
    return {index,phases:support.filter(row=>row.options.length===1&&row.options[0]===index).map(row=>row.phase),
     ...(unresolvedOptions.length?{unresolvedOptions}:{})};
   }).filter(row=>row.phases.length),...(groups.size?{partlyShared:[...groups.values()]}:{})};
 });
}

/** Shared sound phases do not necessarily come from the same part of each
 * saved name. Only the first declared pronunciation supplies evidence. */
export function keptSoundPhasePlacements(entries){
 const kinds=['given','additional','family'];
 const evidence=entries.map(({parts,view})=>{
  const slots=new Map();
  for(const [i,part] of (parts??[]).entries()){
   if(!kinds.includes(part.kind))continue;
   const rows=(view?.sounds??[]).filter(row=>row.part===i);
   const info=slots.get(part.kind)??{recorded:new Set(),unresolved:false};
   for(const row of rows)if(phases.includes(row.phase))info.recorded.add(row.phase);
   info.unresolved ||= !rows.length||rows.some(row=>!phases.includes(row.phase)&&row.sourceStatus!=='no-consonant-onset');
   slots.set(part.kind,info);
  }
  return slots;
 });
 const result=[];
 for(const [i,a] of evidence.entries())for(let j=i+1;j<evidence.length;j++){
  const b=evidence[j],items=[];
  for(const phase of phases){
   const known=source=>kinds.filter(kind=>source.get(kind)?.recorded.has(phase));
   const left=known(a),right=known(b);
   if(!left.length||!right.length||left.some(kind=>right.includes(kind)))continue;
   const couldMatch=(source,kind)=>source.get(kind)?.recorded.has(phase)||source.get(kind)?.unresolved;
   const unresolved=kinds.filter(kind=>couldMatch(a,kind)&&couldMatch(b,kind));
   items.push({phase,left,right,unresolved,status:unresolved.length?'same-part-unresolved':'different-parts'});
  }
  if(items.length)result.push({options:[i,j],items});
 }
 return result;
}

// Only compare complete first pronunciations with the same name-part structure.
// Meanings or an alternate pronunciation cannot fill a missing first sound.
export function keptNamingOrderContrast(entries){
 const paths=entries.map(({parts,view})=>{
  const rows=view?.sounds??[];
  if(rows.length<2||rows.some(row=>!phases.includes(row.phase)))return null;
  const shape=rows.map(row=>[parts[row.part].kind,row.syllable]);
  const trace=rows.map(row=>row.phase);
  const roster=phases.filter(phase=>trace.includes(phase));
  const counts=roster.map(phase=>trace.filter(item=>phase===item).length);
  const edges=trace.slice(1).map((phase,i)=>namingPhaseRelation(trace[i],phase));
  return {shape,trace,roster,counts,edges};
 });
 const results=[];
 for(const [i,a] of paths.entries()){
  if(!a)continue;
  for(const [j,b] of paths.entries()){
   if(!b||j<=i||JSON.stringify(a.shape)!==JSON.stringify(b.shape)||
    a.roster.join()!==b.roster.join()||a.trace.join()===b.trace.join())continue;
   const sameCounts=a.counts.every((count,k)=>count===b.counts[k]);
   const firstRelationChange=a.edges.findIndex((edge,k)=>edge!==b.edges[k]);
   results.push({options:[i,j],roster:a.roster,counts:[a.counts,b.counts],
    status:sameCounts?'same-counts-different-order':'same-phases-different-counts',
    traces:[a.trace,b.trace],firstRelationChange:firstRelationChange<0?null:{
     from:firstRelationChange,to:firstRelationChange+1,
     relations:[a.edges[firstRelationChange],b.edges[firstRelationChange]],
    }});
  }
 }
 return results;
}

/** Compare the fully mapped given parts when an unmapped outside sound
 * prevents a whole-name comparison. Never use a meaning or alternate sound. */
export function keptGivenNameOrderContrast(entries){
 const given=entries.map(entry=>{
  const sounds=entry.view?.sounds??[];
  const known=sounds.filter(row=>entry.parts[row.part]?.kind==='given');
  return {
   parts:entry.parts,view:{sounds:known},
   outsideUnknown:sounds.some(row=>entry.parts[row.part]?.kind!=='given'&&!phases.includes(row.phase)),
  };
 });
 return keptNamingOrderContrast(given).filter(row=>row.options.some(i=>given[i].outsideUnknown));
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

/** Project simultaneous phase evidence from whole candidate charts, never
 * combining phases from separate clock examples or weighting a witness. */
export function namingJointPhasePresence(view,rows,{includePlacementAlternates=false,includeSignAlternates=false,includeConstantPlacements=false}={}){
 const coverage=view.phaseClockCoverage;
 const requested=new Set(rows.map(row=>row.phase).filter(phase=>phases.includes(phase)));
 if(coverage?.status!=='checked'||requested.size<2||!coverage.vectors?.length)return null;
 const selected=phases.filter(phase=>requested.has(phase));
 const variable=selected.filter(phase=>coverage.byPhase[phase]?.length>1);
 if(!variable.length&&!includeConstantPlacements)return null;
 const constant=Object.fromEntries(selected.filter(phase=>!variable.includes(phase)).map(phase=>[phase,coverage.byPhase[phase][0].state]));
 const examples=new Map();
 for(const vector of coverage.vectors){
  const states=Object.fromEntries(selected.map(phase=>[phase,vector.states[phase]]));
  const key=JSON.stringify(states);
  if(!examples.has(key))examples.set(key,{states,example:vector.example,
   locations:Object.fromEntries(selected.map(phase=>[phase,vector.locations[phase]??[]]))});
 }
 if(includePlacementAlternates||includeSignAlternates){
  const signature=(locations,encode)=>JSON.stringify(selected.map(phase=>[...new Set((locations[phase]??[])
   .map(encode))].sort()));
  const footprint=locations=>signature(locations,({position,axis})=>position+'/'+axis);
  const signs=locations=>signature(locations,({position,axis,sign,branch,role})=>
   [position,axis,sign,branch??'',role??''].join('/'));
  for(const row of coverage.placements??coverage.vectors){
   const key=JSON.stringify(Object.fromEntries(selected.map(phase=>[phase,row.states[phase]])));
   const primary=examples.get(key);
   if(!primary)continue;
   const sameSlots=footprint(primary.locations)===footprint(row.locations);
   const exemplar=()=>({example:row.example,locations:Object.fromEntries(selected.map(phase=>[phase,row.locations[phase]??[]]))});
   if(includePlacementAlternates&&!sameSlots&&!primary.alternatePlacement)primary.alternatePlacement=exemplar();
   if(includeSignAlternates&&sameSlots&&!primary.alternateSigns&&signs(primary.locations)!==signs(row.locations))
    primary.alternateSigns=exemplar();
  }
 }
 const records=[...examples.values()];
 // Constant visibility is not a fixed location. Do not show a constant
 // comparison unless at least two whole charts produce distinct evidence.
 if(!variable.length&&!records.some(row=>row.alternatePlacement||row.alternateSigns))return null;
 const separatelyVisible=variable.filter(phase=>records.some(row=>row.states[phase]==='visible'));
 const jointVisible=separatelyVisible.length>1&&records.some(row=>separatelyVisible.every(phase=>row.states[phase]==='visible'));
 return {selected,variable,constant,separatelyVisible,jointVisible,records};
}

/** Compare each declared meaning only with sound evidence for that same part.
 * Keep pronunciation paths separate, and keep unclassified syllables unknown. */
export function namingPartSoundMeaning(view,alternateRows=null){
 const sources=[{kind:'primary',sounds:view.sounds},
  ...(Array.isArray(alternateRows)?[{kind:'alternate',sounds:alternateRows}]:[])];
 return view.meanings.filter(row=>phases.includes(row.phase)).map(meaning=>{
  const channels=sources.map(({kind,sounds})=>{
   const rows=sounds.filter(row=>row.part===meaning.part);
   const byPhase=new Map();
   const unclassified=[];
   for(const row of rows){
    if(!phases.includes(row.phase)){
     unclassified.push({syllable:row.syllable,status:row.sourceStatus});
     continue;
    }
    const items=byPhase.get(row.phase)??[];
    items.push(row.syllable);
    byPhase.set(row.phase,items);
   }
   const checked=[...byPhase].map(([phase,syllables])=>({phase,syllables,relation:namingPhaseRelation(phase,meaning.phase)}));
   const overlap=byPhase.has(meaning.phase);
   const status=!checked.length?'no-classified-sounds':overlap?
    (checked.length>1?'meaning-and-other-sound-phases':'same-checked-phase'):
    'different-checked-phases';
   return {kind,status,checked,unclassified};
  });
  return {part:meaning.part,meaning:meaning.declaredMeaning,phase:meaning.phase,channels};
 });
}

/** A sound and a meaning can each be visible in different feasible charts.
 * Only compare one part and one pronunciation at a time. */
export function namingPartClockContrast(view,alternateRows=null){
 const coverage=view.phaseClockCoverage;
 const charts=checkedWholePartCharts(view);
 if(!charts)return [];
 return namingPartSoundMeaning(view,alternateRows).flatMap(({part,phase:meaning,channels})=>
  channels.flatMap(({kind,checked})=>checked.flatMap(({phase:sound,syllables})=>{
   if(sound===meaning||![sound,meaning].some(phase=>coverage.byPhase[phase]?.length>1))return [];
   const pairs=new Map();
   // Group distinct whole-chart placements, not deduplicated status vectors.
   for(const {states,example,locations} of charts.values()){
    const a=states[sound],b=states[meaning];
    const key=JSON.stringify([a,b]);
    const row=pairs.get(key)??{sound:a,meaning:b,example,cases:0,
     soundLocations:locations?.[sound]??[],meaningLocations:locations?.[meaning]??[]};
    row.cases++;pairs.set(key,row);
   }
   const records=[...pairs.values()];
   return [{part,kind,sound,meaning,syllables,records,totalCases:charts.size,
    eachVisible:records.some(x=>x.sound==='visible')&&records.some(x=>x.meaning==='visible'),
    visibleTogether:records.some(x=>x.sound==='visible'&&x.meaning==='visible')}];
  })));
}

function checkedWholePartCharts(view){
 const coverage=view.phaseClockCoverage;
 if(coverage?.status!=='checked'||!coverage.placements?.length)return null;
 const positions=['year','month','day','hour'],status=new Set(['visible','hidden-only','not-found']);
 const charts=new Map();
 for(const row of coverage.placements){
  const exact=positions.map(position=>row.example?.[position]);
  const values=phases.map(phase=>row.states?.[phase]);
  if(exact.some(p=>typeof p!=='string'||!p)||values.some(s=>!status.has(s)))return null;
  const key=JSON.stringify(exact),signature=values.join('/');
  if(charts.has(key)&&charts.get(key).signature!==signature)return null;
  if(!charts.has(key))charts.set(key,{...row,signature});
 }
 return charts;
}
/** Compare the two experimental phases of the same declared affricate on
 * every distinct feasible natal chart. Preserve the paired witness and never
 * translate candidate counts into a birth-time probability or select a phase. */
export function namingConditionalPhaseClockEvidence(view){
 const charts=checkedWholePartCharts(view);
 if(!charts||!view.conditionalSounds?.length)return null;
 const valid=view.conditionalSounds.filter(row=>row.options?.length===2&&
  row.options.every(option=>option.sourceStatus==='experimental-alternative')&&
  row.options.map(option=>option.phase).sort().join('/')==='Fire/Metal');
 if(!valid.length)return null;
 const hypotheses=['Fire','Metal'],groups=new Map();
 for(const {states:observed,example,locations} of charts.values()){
  const states=Object.fromEntries(hypotheses.map(phase=>[phase,observed[phase]]));
  const key=hypotheses.map(phase=>states[phase]).join('/');
  const row=groups.get(key)??{states,cases:0,example,
   locations:Object.fromEntries(hypotheses.map(phase=>[phase,locations[phase]??[]]))};
  row.cases++;groups.set(key,row);
 }
 return {phases:hypotheses,occurrences:valid.map(row=>row.index),totalCases:charts.size,patterns:[...groups.values()]};
}

function namingWholePartPresence(roster,states){
 return roster.every(phase=>states[phase]==='visible')?'visible':
  roster.every(phase=>states[phase]!=='not-found')?'hidden-included':'missing';
}
function wholePartRoster(channel,meaning,minSoundPhases=2){
 if(!channel||channel.checked.length<minSoundPhases||channel.unclassified.some(x=>x.status!=='no-consonant-onset'))return null;
 const sounds=phases.filter(phase=>channel.checked.some(row=>row.phase===phase));
 return {sounds,roster:phases.filter(phase=>phase===meaning||sounds.includes(phase))};
}

/** Pairwise sound–meaning witnesses need not agree on one chart. Verify the
 * entire declared pronunciation and meaning for the same name part at once.
 * Counts are distinct whole charts; they are not clock likelihood. */
export function namingWholePartClockEvidence(view,alternateRows=null){
 const charts=checkedWholePartCharts(view);if(!charts)return [];
 return namingPartSoundMeaning(view,alternateRows).flatMap(({part,phase:meaning,channels})=>
  channels.flatMap(({kind,checked,unclassified})=>{
   const path=wholePartRoster({checked,unclassified},meaning);if(!path)return [];
   const {sounds,roster}=path;
   const pairwiseVisible=Object.fromEntries(sounds.map(phase=>[phase,false]));
   const counts={visible:0,'hidden-included':0,missing:0},examples={};
   for(const {states,example} of charts.values()){
    for(const phase of sounds)if(states[phase]==='visible'&&states[meaning]==='visible')pairwiseVisible[phase]=true;
    const group=namingWholePartPresence(roster,states);
    counts[group]++;
    examples[group]??={example,states:Object.fromEntries(roster.map(phase=>[phase,states[phase]]))};
   }
   return [{part,kind,sounds,meaning,pairwiseVisible,counts,examples,totalCases:charts.size,
    separatelySupported:Object.values(pairwiseVisible).every(Boolean)&&counts.visible===0}];
  }));
}

/** A given name and family name can each have visible sound-and-meaning
 * evidence in different charts. A whole-name statement must use one chart.
 * This is only a split-evidence note for the primary declared pronunciation. */
export function namingAcrossNamePartsClockEvidence(view){
 const charts=checkedWholePartCharts(view);
 if(!charts)return null;
 const sounds=new Set(view.sounds.map(row=>row.part)),parts=namingPartSoundMeaning(view);
 if(sounds.size<2||parts.length!==sounds.size||new Set(parts.map(row=>row.part)).size!==sounds.size||
    parts.some(row=>!sounds.has(row.part)))return null;
 const paths=parts.map(({part,phase,channels})=>({part,path:wholePartRoster(channels[0],phase,1)}));
 if(paths.some(row=>!row.path))return null;
 const union=phases.filter(phase=>paths.some(({path})=>path.roster.includes(phase)));
 const partCounts=paths.map(({part})=>({part,visible:0}));
 let visible=0,withHidden=0,missing=0;
 for(const {states} of charts.values()){
  for(const [i,{path}] of paths.entries())
   if(namingWholePartPresence(path.roster,states)==='visible')partCounts[i].visible++;
  const whole=namingWholePartPresence(union,states);
  if(whole==='visible')visible++;
  else if(whole==='hidden-included')withHidden++;
  else missing++;
 }
 if(visible||partCounts.some(row=>row.visible===0))return null;
 return {totalCases:charts.size,partCounts,visible,withHidden,missing};
}

/** Compare both pronunciations and the same declared meaning on one actual
 * candidate at a time. Equal aggregate counts may hide different charts. */
export function namingWholePartPronunciationPairs(view,alternateRows){
 if(!Array.isArray(alternateRows))return [];
 const charts=checkedWholePartCharts(view);if(!charts)return [];
 return namingPartSoundMeaning(view,alternateRows).flatMap(({part,phase:meaning,channels})=>{
  // A complete one-phase pronunciation still has evidence to contrast
  // with another pronunciation under the same declared meaning. The
  // standalone multi-phase panel keeps its stricter threshold.
  const paths=channels.map(channel=>wholePartRoster(channel,meaning,1));
  if(paths.some(path=>!path)||paths[0].roster.join()===paths[1].roster.join())return [];
  const groups=new Map(),totals=paths.map(()=>({'visible':0,'hidden-included':0,'missing':0}));
  const union=phases.filter(phase=>paths.some(path=>path.roster.includes(phase)));
  for(const {states,example} of charts.values()){
   const results=paths.map(({roster},index)=>{
    const result=namingWholePartPresence(roster,states);totals[index][result]++;return result;
   });
   const key=results.join('/');
   const group=groups.get(key)??{results,cases:0,example,states:Object.fromEntries(union.map(phase=>[phase,states[phase]])),
    examplePhaseEvidence:paths.map(({roster})=>roster.map(phase=>({phase,status:states[phase]})))};
   group.cases++;groups.set(key,group);
  }
  const pairs=[...groups.values()];
  if(pairs.every(x=>x.results[0]===x.results[1]))return [];
  return [{part,meaning,sounds:paths.map(x=>x.sounds),totalCases:charts.size,totals,pairs,
   equalTotals:Object.keys(totals[0]).every(key=>totals[0][key]===totals[1][key])}];
 });
}

/** Hold the recorded meanings fixed, but compare two complete pronunciations
 * of a multipart name by their union of phases on each same candidate chart. */
export function namingWholeNamePronunciationPairs(view,alternateRows){
 if(!Array.isArray(alternateRows))return null;
 const charts=checkedWholePartCharts(view);
 if(!charts)return null;
 const firstParts=new Set(view.sounds.map(row=>row.part)),otherParts=new Set(alternateRows.map(row=>row.part));
 const meanings=namingPartSoundMeaning(view,alternateRows);
 const count=firstParts.size;
 if(count<2||otherParts.size!==count||[...firstParts].some(part=>!otherParts.has(part))||
    meanings.length!==count||new Set(meanings.map(row=>row.part)).size!==count||meanings.some(row=>!firstParts.has(row.part)))return null;
 const paths=meanings.map(({phase,channels})=>channels.map(channel=>wholePartRoster(channel,phase,1)));
 if(paths.some(row=>row.length!==2||row.some(path=>!path)))return null;
 const rosters=[0,1].map(side=>phases.filter(phase=>paths.some(row=>row[side].roster.includes(phase))));
 if(rosters[0].join('/')===rosters[1].join('/'))return null;
 const totals=rosters.map(()=>({visible:0,'hidden-included':0,missing:0})),groups=new Map();
 const separatelyVisible=[0,1].map(()=>meanings.map(({part})=>({part,visible:0})));
 for(const {states,example} of charts.values()){
  for(const [part,perSide] of paths.entries())for(const [side,path] of perSide.entries())
   if(namingWholePartPresence(path.roster,states)==='visible')separatelyVisible[side][part].visible++;
  const results=rosters.map((roster,i)=>{
   const state=namingWholePartPresence(roster,states);totals[i][state]++;return state;
  });
  const key=results.join('/');
  const row=groups.get(key)??{results,cases:0,example,hiddenPatterns:new Map(),missingPatterns:new Map(),
   examplePhaseEvidence:rosters.map(roster=>roster.map(phase=>({phase,status:states[phase]})))};
  // A matching summary need not mean both pronunciations rely on the same
  // hidden-only phases. Count unlike patterns on each intact chart.
  if(results.every(value=>value==='hidden-included')){
   const bySide=rosters.map(roster=>roster.filter(phase=>states[phase]==='hidden-only'));
   const pattern=JSON.stringify(bySide),entry=row.hiddenPatterns.get(pattern)??{bySide,cases:0};
   entry.cases++;row.hiddenPatterns.set(pattern,entry);
  }
  if(results.every(value=>value==='missing')){
   const bySide=rosters.map(roster=>roster.filter(phase=>states[phase]==='not-found'));
   const pattern=JSON.stringify(bySide),entry=row.missingPatterns.get(pattern)??{bySide,cases:0};
   entry.cases++;row.missingPatterns.set(pattern,entry);
  }
  row.cases++;groups.set(key,row);
 }
 const differsBySide=({bySide})=>bySide[0].join('/')!==bySide[1].join('/');
 const grouped=[...groups.values()];
 const sameSummaries=grouped.every(row=>row.results[0]===row.results[1]);
 const pairs=grouped.map(({hiddenPatterns,missingPatterns,...row})=>{
  const hidden=[...hiddenPatterns.values()],missing=[...missingPatterns.values()];
  return {...row,
   ...(hidden.length>1||sameSummaries&&hidden.some(differsBySide)?{hiddenPatterns:hidden}:{}),
   ...(missing.some(differsBySide)?{missingPatterns:missing}:{}),
  };
 });
 // Keep exact phase contrasts even if broad summaries always agree. Hidden
 // support and missing evidence are separate; the latter is never a ranking.
 const hiddenContrast=pairs.some(row=>row.hiddenPatterns?.some(differsBySide));
 const missingContrast=pairs.some(row=>row.missingPatterns?.some(differsBySide));
 if(sameSummaries&&!hiddenContrast&&!missingContrast)return null;
 const splitSide=totals.findIndex((row,side)=>row.visible===0&&separatelyVisible[side].every(part=>part.visible>0));
 const jointSide=splitSide===-1?-1:1-splitSide;
 // A part-level witness does not prove that every part can occur visibly
 // on one chart. Only compare opposite outcomes with complete sound paths.
 const partVisibilityContrast=jointSide>=0&&totals[jointSide].visible>0?
  {splitSide,jointSide,partCounts:separatelyVisible[splitSide],jointVisible:totals[jointSide].visible}:null;
 return {rosters,totals,pairs,totalCases:charts.size,
  equalTotals:Object.keys(totals[0]).every(status=>totals[0][status]===totals[1][status]),
  ...(partVisibilityContrast?{partVisibilityContrast}:{}),
  ...(sameSummaries&&hiddenContrast?{hiddenContrastWithSameSummaries:true}:{}),
  ...(sameSummaries&&missingContrast?{missingContrastWithSameSummaries:true}:{})};
}

/** Compare two complete declared sound paths on the same possible natal
 * chart. This is about visible phase evidence, not a pronunciation grade. */
export function namingPronunciationClockContrast(view,alternateRows){
 const coverage=view.phaseClockCoverage,first=view.sounds;
 if(coverage?.status!=='checked'||!coverage.placements?.length||
  !Array.isArray(alternateRows)||!first?.length||!alternateRows.length||
  [first,alternateRows].some(rows=>rows.some(row=>!phases.includes(row.phase)&&row.sourceStatus!=='no-consonant-onset')))return null;
 const parts=rows=>[...new Set(rows.map(row=>row.part))].sort((a,b)=>a-b).join(',');
 if(parts(first)!==parts(alternateRows))return null;
 const roster=rows=>phases.filter(phase=>rows.some(row=>row.phase===phase));
 const primary=roster(first),alternate=roster(alternateRows);
 // A declared vowel-initial syllable contributes no onset phase. A wholly
 // vowel-initial path provides no phase evidence to compare.
 if(!primary.length||!alternate.length||primary.join()===alternate.join())return null;
 const neutralOnsets={primary:first.filter(r=>r.sourceStatus==='no-consonant-onset').length,
  alternate:alternateRows.filter(r=>r.sourceStatus==='no-consonant-onset').length};
 const selected=phases.filter(phase=>primary.includes(phase)||alternate.includes(phase));
 const records=new Map(),charts=new Map();
 // A placement includes its exact sign and, for a hidden stem, its containing
 // branch and role. Two signs in the same position are not the same evidence.
 const slotKey=slot=>JSON.stringify([slot.position,slot.axis,slot.sign,slot.branch??null,slot.role??null]);
 for(const {states,example,locations} of coverage.placements){
  const pillars=['year','month','day','hour'].map(position=>example?.[position]);
  if(pillars.some(sign=>typeof sign!=='string'||!sign))return null;
  const values=selected.map(phase=>states?.[phase]);
  if(values.some(state=>!['visible','hidden-only','not-found'].includes(state)))return null;
  const summary=Object.fromEntries(selected.map((phase,i)=>[phase,values[i]]));
  const key=values.join(','),chartKey=JSON.stringify(pillars);
  const exact=Object.fromEntries(selected.map(phase=>[phase,new Map((locations?.[phase]??[]).map(slot=>[slotKey(slot),slot]))]));
  const fingerprint=JSON.stringify([key,selected.map(phase=>[...exact[phase].keys()].sort())]);
  if(charts.has(chartKey)){
   if(charts.get(chartKey)!==fingerprint)return null;
   continue;
  }
  charts.set(chartKey,fingerprint);
  if(records.has(key)){
   const row=records.get(key);row.cases++;
   for(const phase of selected) for(const [signature,entry] of exact[phase]){
    const count=row.slotCounts[phase].get(signature);
    if(count)count.cases++;
    else row.slotCounts[phase].set(signature,{slot:entry,cases:1});
   }
   continue;
  }
  records.set(key,{states:summary,example,cases:1,
   locations:Object.fromEntries(selected.map(phase=>[phase,[...exact[phase].values()]])),
   slotCounts:Object.fromEntries(selected.map(phase=>[phase,new Map([...exact[phase]].map(([signature,slot])=>[signature,{slot,cases:1}]))])),
   allVisible:{primary:primary.every(phase=>summary[phase]==='visible'),
    alternate:alternate.every(phase=>summary[phase]==='visible')},
   allFound:{primary:primary.every(phase=>['visible','hidden-only'].includes(summary[phase])),
    alternate:alternate.every(phase=>['visible','hidden-only'].includes(summary[phase]))}});
 }
 const result=[...records.values()].map(({slotCounts,...row})=>({...row,
  locationCoverage:Object.fromEntries(selected.map(phase=>{
   const counted=[...slotCounts[phase].values()];
   return [phase,{shared:counted.filter(x=>x.cases===row.cases).map(x=>x.slot),
    varies:counted.some(x=>x.cases<row.cases)}];
  })),
 }));
 const contrast=row=>row.allVisible.primary!==row.allVisible.alternate||row.allFound.primary!==row.allFound.alternate;
 return result.some(contrast)?
   {primary,alternate,totalCases:charts.size,records:result,...(neutralOnsets.primary||neutralOnsets.alternate?{neutralOnsets}:{})}:null;
}

function keptWholeMeaningOverlap(first,second,edit){
 const profiles=[first,second];
 if(profiles.some(x=>x.meanings.length<2||x.byPart.size!==x.meanings.length))return null;
 const rows=profiles.map(x=>x.meanings.map((_,part)=>{
  const data=x.byPart.get(part);
  if(!data)return null;
  const path=wholePartRoster(data.channels[0],data.phase,1);
  return path?{part,phase:data.phase,...path}:null;
 }));
 if(rows.some(parts=>parts.some(row=>!row)))return null;
 const rosters=rows.map(parts=>phases.filter(phase=>parts.some(row=>row.roster.includes(phase))));
 if(rosters[0].join('/')!==rosters[1].join('/'))return null;
 // Require a verified unchanged part to carry each of the changed meaning
 // phases. A partly specified name cannot establish whole-name invariance.
 const changedPhases=[rows[0][edit].phase,rows[1][edit].phase];
 const phaseSources=changedPhases.map(phase=>({phase,sources:rows[0].flatMap(row=>{
  if(row.part===edit)return [];
  const sources=[];
  if(row.sounds.includes(phase))sources.push({part:row.part,channel:'sound'});
  if(row.phase===phase)sources.push({part:row.part,channel:'meaning'});
  return sources;
 })}));
 if(phaseSources.some(row=>!row.sources.length))return null;
 if(first.basis&&second.basis&&first.charts.size===1&&second.charts.size===1){
  const [chart]=first.charts.values();
  return {roster:rosters[0],phaseSources,state:namingWholePartPresence(rosters[0],chart.states)};
 }
 const totals={visible:0,'hidden-included':0,missing:0};
 for(const {states} of first.charts.values())totals[namingWholePartPresence(rosters[0],states)]++;
 return {roster:rosters[0],phaseSources,totals};
}

// Compare hidden-stem locations only when the pronunciation and both
// meanings are complete and all three phases are hidden-only in one chart.
function hiddenMeaningPillarContrast(chartRows,otherCharts,sounds,meanings){
 if(sounds.length!==1||new Set([...sounds,...meanings]).size!==3)return [];
 const phaseSet=[...sounds,...meanings],positions=['year','month','day','hour'],found=new Map();
 const signature=s=>JSON.stringify([s.position,s.axis,s.sign,s.branch,s.role]);
 for(const [chartKey,row] of chartRows){
  if(!phaseSet.every(phase=>row.states[phase]==='hidden-only'))continue;
  const all=positions.map(position=>{
   const branch=row.example[position].split(' ')[1];
   if(!Object.hasOwn(BRANCH_LABELS,branch))return null;
   const stems=hiddenStemsFor(branch);
   return stems.length?stems.map(({stem,role,element})=>({position,axis:'hidden',sign:stem,branch,role,phase:element})):null;
  });
  if(all.some(x=>!x))continue;
  const perPhase=phaseSet.map(phase=>{
   const expected=all.flat().filter(x=>x.phase===phase);
   const key=JSON.stringify(expected.map(signature).sort());
   if(!expected.length||[row,otherCharts.get(chartKey)].some(candidate=>{
    const stated=candidate?.locations?.[phase];
    return !Array.isArray(stated)||stated.length!==expected.length||stated.some(x=>!x)||
     JSON.stringify(stated.map(signature).sort())!==key;
   }))return null;
   return new Set(expected.map(x=>x.position));
  });
  if(perPhase.some(x=>!x))continue;
  const [sound,first,second]=perPhase;
  const shared=[first,second].map(active=>positions.filter(position=>sound.has(position)&&active.has(position)));
  if(Boolean(shared[0].length)===Boolean(shared[1].length))continue;
  const key=JSON.stringify(shared);
  const group=found.get(key)??{shared,cases:0,example:row.example};group.cases++;found.set(key,group);
 }
 return [...found.values()];
}

// A resolved birth clock supplies one actual input chart, not a candidate cohort.
function checkedResolvedMeaningChart(view){
 const resolved=view.resolvedMeaningChart;
 if(view.profile!==NAMING_NATAL_CONTEXT_PROFILE||view.phaseClockCoverage||!resolved)return null;
 const {clock,positions,visible,hidden}=resolved;
 const order=['year','month','day','hour'];
 if(clock?.status!=='resolved'||!Number.isFinite(clock.pillarWall)||
    ['civilDate','civilTime','zone','thresholdLocal','clockBasis','utc'].some(key=>!clock[key])||
    !Array.isArray(positions)||positions.length!==4||
    positions.some((p,i)=>p?.position!==order[i]||p.stemStatus!=='confirmed'||p.branchStatus!=='confirmed'||
     !p.stem?.sign||!Object.hasOwn(BRANCH_LABELS,p.branch?.sign)))return null;
 const basis=JSON.stringify([clock.civilDate,clock.civilTime,clock.zone,clock.thresholdLocal,
  clock.clockBasis,clock.utc,clock.selectedOccurrence,clock.birthLongitude,clock.pillarWall]);
 const example=Object.fromEntries(positions.map(({position,stem,branch})=>[position,stem.sign+' '+branch.sign]));
 const states={},locations={};
 for(const phase of phases){
  const v=visible?.[phase],h=hidden?.[phase];
  if(!Array.isArray(v)||!Array.isArray(h))return null;
  const expectedVisible=positions.flatMap(p=>['stem','branch'].flatMap(axis=>p[axis].phase===phase?
   [{position:p.position,axis,sign:p[axis].sign}]:[]));
  const expectedHidden=positions.flatMap(({position,branch})=>hiddenStemsFor(branch.sign).flatMap(({stem,role,element})=>
   element===phase?[{position,stem,role}]:[]));
  if(JSON.stringify(v)!==JSON.stringify(expectedVisible)||JSON.stringify(h)!==JSON.stringify(expectedHidden))return null;
  states[phase]=v.length?'visible':h.length?'hidden-only':'not-found';
  locations[phase]=states[phase]==='hidden-only'?h.map(({position,stem,role})=>({
   position,axis:'hidden',sign:stem,role,branch:positions.find(p=>p.position===position)?.branch.sign})):v;
 }
 const key=JSON.stringify(order.map(p=>example[p]));
 return {basis,charts:new Map([[key,{example,states,locations,signature:phases.map(p=>states[p]).join('/')} ]])};
}

/** Compare two saved meanings on the same complete charts, holding the
 * written name and declared pronunciations fixed. Evaluate the changed part
 * only: another part or an alternate pronunciation cannot supply a phase. */
export function keptNamingMeaningClockComparison(entries){
 const soundKey=rows=>JSON.stringify((rows??[]).map(({part,syllable,phase,sourceStatus,declaredOnset})=>
  [part,syllable,phase,sourceStatus,declaredOnset]));
 const meaningKey=({phase,sourceStatus,declaredMeaning})=>JSON.stringify([phase,sourceStatus,declaredMeaning]);
 const profiles=entries.map(entry=>{
  const view=entry.view,parts=entry.parts;
  if(!Array.isArray(parts)||!parts.length||view?.meanings?.length!==parts.length||!view.sounds?.length)return null;
  if(parts.some(row=>typeof row.label!=='string'||!row.label)||
    view.meanings.some((row,i)=>row.part!==i))return null;
  const resolved=checkedResolvedMeaningChart(view);
  const charts=resolved?.charts??checkedWholePartCharts(view);
  if(!charts)return null;
  const keys=[JSON.stringify(namingPartIdentity(parts)),soundKey(view.sounds),soundKey(entry.otherRows)];
  const byPart=new Map(namingPartSoundMeaning(view).map(row=>[row.part,row]));
  return {key:JSON.stringify(keys),charts,byPart,basis:resolved?.basis,meanings:view.meanings};
 });
 const out=[];
 for(const [i,a] of profiles.entries()){
  if(!a)continue;
  for(let j=i+1;j<profiles.length;j++){
   const b=profiles[j];
   if(!b||a.key!==b.key||a.basis!==b.basis||a.meanings.length!==b.meanings.length||a.charts.size!==b.charts.size||
      [...a.charts].some(([key,row])=>b.charts.get(key)?.signature!==row.signature))continue;
   const edits=a.meanings.filter((row,index)=>meaningKey(row)!==meaningKey(b.meanings[index]));
   if(edits.length!==1)continue;
   const part=edits[0].part,items=[a.byPart.get(part),b.byPart.get(part)];
   if(items.some(row=>!row)||items[0].phase===items[1].phase)continue;
   const paired=items.map(row=>wholePartRoster(row.channels[0],row.phase,1));
   if(paired.some(path=>!path)||paired[0].roster.join()===paired[1].roster.join())continue;
   const selected=phases.filter(phase=>paired.some(({roster})=>roster.includes(phase)));
   const groups=new Map();
   for(const {states:observed,example} of a.charts.values()){
    const evidence=paired.map(({roster})=>namingWholePartPresence(roster,observed));
    const key=evidence.join('/');
    const row=groups.get(key)??{evidence,cases:0,patterns:new Map()};
    const states=Object.fromEntries(selected.map(phase=>[phase,observed[phase]]));
    const signature=Object.values(states).join('/');
    const pattern=row.patterns.get(signature)??{states,cases:0,example};
    pattern.cases++;row.patterns.set(signature,pattern);
    row.cases++;groups.set(key,row);
   }
   const candidates=[...groups.values()].map(({patterns,...row})=>({...row,phasePatterns:[...patterns.values()]}));
   const broadDifference=candidates.some(row=>row.evidence[0]!==row.evidence[1]);
   const tiedMeanings=new Map();
   let missingMeaningCases=0;
   for(const {evidence,phasePatterns} of candidates){
    // A tied incomplete name part is not an established same result:
    // do not count different meaning witnesses when a required phase is missing.
    if(evidence[0]!==evidence[1])continue;
    if(evidence[0]==='missing'){
     // A missing sound is not evidence that meaning caused the tie.
     // Only attribute this contrast to meaning if all unchanged sounds
     // are found and both distinct meaning phases are absent.
     for(const pattern of phasePatterns)if(paired[0].sounds.every(p=>['visible','hidden-only'].includes(pattern.states[p]))&&
       items.every(({phase})=>pattern.states[phase]==='not-found'))missingMeaningCases+=pattern.cases;
     continue;
    }
    for(const pattern of phasePatterns){
     const states=items.map(({phase})=>pattern.states[phase]);
     if(!states.every(s=>s==='visible'||s==='hidden-only')||states[0]===states[1])continue;
     const key=states.join('/');
     const row=tiedMeanings.get(key)??{states,cases:0};
     row.cases+=pattern.cases;tiedMeanings.set(key,row);
    }
   }
   const meaningWitnessTies=[...tiedMeanings.values()];
   const hiddenPillarTies=hiddenMeaningPillarContrast(a.charts,b.charts,paired[0].sounds,items.map(x=>x.phase));
   // A tied part summary can conceal distinct visible/hidden evidence or
   // a different natal location. Whole-name composition can remain fixed
   // in either case, provided the two phases have unchanged name sources.
   const wholeUnchanged=(broadDifference||meaningWitnessTies.length||hiddenPillarTies.length)
    ?keptWholeMeaningOverlap(a,b,part):null;
   if(a.basis){
    const [row]=candidates;
    const state=row?.phasePatterns[0]?.states;
    // The entered clock can resolve the same visibility contrast that a
    // feasible chart already showed. Do not turn that chart into a count.
    const resolvedContrast=(broadDifference||meaningWitnessTies.length||missingMeaningCases)&&state?{evidence:row.evidence,
     meaningStates:items.map(({phase})=>state[phase]),soundStates:paired[0].sounds.map(phase=>({phase,state:state[phase]}))}:null;
    if(hiddenPillarTies.length||resolvedContrast)out.push({options:[i,j],part,sounds:paired[0].sounds,
     meanings:items.map(({phase,meaning})=>({phase,label:meaning})),chartScope:'resolved',
     ...(hiddenPillarTies.length?{hiddenPillarTies}:{}),...(resolvedContrast?{resolvedContrast}:{}),
     ...(wholeUnchanged?{wholeUnchanged}:{})});
    continue;
   }
   if(!broadDifference&&!meaningWitnessTies.length&&!hiddenPillarTies.length&&!missingMeaningCases)continue;
   out.push({options:[i,j],part,sounds:paired[0].sounds,
    meanings:items.map(({phase,meaning})=>({phase,label:meaning})),totalCases:a.charts.size,candidates,
    ...(meaningWitnessTies.length?{meaningWitnessTies}:{}),...(hiddenPillarTies.length?{hiddenPillarTies}:{}),
    ...(missingMeaningCases?{missingMeaningCases}:{}),
    ...(wholeUnchanged?{wholeUnchanged}:{})});
  }
 }
 return out;
}

/** Compare saved first pronunciations on one independently validated
 * applied chart. Do not present the recorded clock as a candidate count. */
export function keptResolvedNamingSoundComparison(entries){
 const prepare=entry=>{
  const view=entry.view,rows=view?.sounds??[];
  if(!rows.length||rows.some(row=>!phases.includes(row.phase)&&row.sourceStatus!=='no-consonant-onset'))return null;
  const roster=phases.filter(phase=>rows.some(row=>row.phase===phase));
  if(!roster.length)return null;
  const resolved=checkedResolvedMeaningChart(view);
  if(!resolved)return null;
  const [[key,chart]]=resolved.charts;
  return {basis:resolved.basis,key,signature:chart.signature,roster,states:chart.states};
 };
 const profiles=entries.map(prepare),out=[];
 for(const [i,a] of profiles.entries()){
  if(!a)continue;
  for(let j=i+1;j<profiles.length;j++){
   const b=profiles[j];
   if(!b||a.basis!==b.basis||a.key!==b.key||a.signature!==b.signature||a.roster.join()===b.roster.join())continue;
   const read=p=>({phases:p.roster.map(phase=>({phase,state:p.states[phase]})),hidden:p.roster.filter(x=>p.states[x]==='hidden-only'),
    missing:p.roster.filter(x=>p.states[x]==='not-found')});
   const sides=[read(a),read(b)];
   const summaries=sides.map(x=>x.missing.length?'missing':x.hidden.length?'hidden-included':'visible');
   const reason=summaries[0]!==summaries[1]?'different-summary':
    summaries[0]==='missing'&&sides[0].missing.join()!==sides[1].missing.join()?'different-missing':
    summaries[0]==='hidden-included'&&sides[0].hidden.join()!==sides[1].hidden.join()?'different-hidden':null;
   if(reason)out.push({options:[i,j],reason,summaries,sides});
  }
 }
 return out;
}

/** Compare saved first pronunciations on the same whole-chart candidates.
 * No alternate pronunciation, spelling, meaning or unknown sound may complete
 * a phonetic roster. The two names do not have to be the same length. */
export function keptNamingClockComparison(entries){
 const positions=['year','month','day','hour'];
 const states=['visible','hidden-only','not-found'];
 const prepare=entry=>{
  const sounds=entry.view?.sounds??[],coverage=entry.view?.phaseClockCoverage;
  if(coverage?.status!=='checked'||!coverage.placements?.length||!sounds.length||
   sounds.some(row=>!phases.includes(row.phase)&&row.sourceStatus!=='no-consonant-onset'))return null;
  const roster=phases.filter(phase=>sounds.some(row=>row.phase===phase));
  if(!roster.length)return null;
  const charts=new Map();
  for(const row of coverage.placements){
   const positionsKey=positions.map(position=>row.example?.[position]);
   const phaseKey=phases.map(phase=>row.states?.[phase]);
   if(positionsKey.some(x=>typeof x!=='string'||!x)||phaseKey.some(x=>!states.includes(x)))return null;
   const key=JSON.stringify(positionsKey),signature=phaseKey.join('/');
   if(charts.has(key)&&charts.get(key).signature!==signature)return null;
   charts.set(key,{...row,signature});
  }
  return {roster,charts};
 };
 const classify=(roster,observed)=>roster.every(phase=>observed[phase]==='visible')?'visible':
  roster.every(phase=>observed[phase]!=='not-found')?'hidden-included':'missing';
 const profiles=entries.map(prepare),out=[];
 for(const [i,a] of profiles.entries()){
  if(!a)continue;
  for(let j=i+1;j<profiles.length;j++){
   const b=profiles[j];
   if(!b||a.roster.join()===b.roster.join()||a.charts.size!==b.charts.size||
    [...a.charts].some(([key,v])=>b.charts.get(key)?.signature!==v.signature))continue;
   const selected=phases.filter(phase=>a.roster.includes(phase)||b.roster.includes(phase));
   const groups=new Map();
   for(const {example,states:observed} of a.charts.values()){
    const evidence=[classify(a.roster,observed),classify(b.roster,observed)],key=evidence.join('/');
    const group=groups.get(key)??{evidence,cases:0,example,patterns:new Map()};
    const states=Object.fromEntries(selected.map(phase=>[phase,observed[phase]]));
    const signature=Object.values(states).join('/');
    const pattern=group.patterns.get(signature)??{states,cases:0,example};
    pattern.cases++;group.patterns.set(signature,pattern);
    group.cases++;groups.set(key,group);
   }
   const candidates=[...groups.values()].map(({patterns,...group})=>({...group,phasePatterns:[...patterns.values()]}));
   const differentSummaryCases=candidates.reduce((sum,{evidence,cases})=>sum+(evidence[0]!==evidence[1]?cases:0),0);
   // Equal summaries can still require different hidden stems on the same chart.
   // Missing or all-visible rows cannot establish that kind of reliance.
   const hiddenCases=candidates.reduce((sum,row)=>sum+(!row.evidence.every(status=>status==='hidden-included')?0:
    row.phasePatterns.reduce((count,{states,cases})=>{
     const hidden=[a,b].map(({roster})=>roster.filter(phase=>states[phase]==='hidden-only').join('/'));
     return count+(hidden[0]!==hidden[1]?cases:0);
    },0)),0);
   // Both names may lack a required phase on the very same chart, but
   // not lack the same phase. Count the chart once, not each missing phase.
   const missingCases=candidates.reduce((sum,row)=>sum+(!row.evidence.every(status=>status==='missing')?0:
    row.phasePatterns.reduce((count,{states,cases})=>{
     const missing=[a,b].map(({roster})=>roster.filter(phase=>states[phase]==='not-found').join('/'));
     return count+(missing[0]!==missing[1]?cases:0);
    },0)),0);
   if(!differentSummaryCases&&!hiddenCases&&!missingCases)continue;
   out.push({options:[i,j],rosters:[a.roster,b.roster],totalCases:a.charts.size,candidates,
    ...(hiddenCases?{sameSummaryHiddenCases:hiddenCases,differentSummaryCases}:{}),
    ...(missingCases?{sameSummaryMissingCases:missingCases}:{})});
  }
 }
 return out;
}

/** Compare changed syllable positions on the same feasible chart when both
 * spoken alternatives use the same complete set of symbolic phases. The
 * counts distinguish a redistribution from a substitution in a sound slot. */
export function namingPronunciationPositionContrast(view,alternate,alternateView=null){
 const coverage=view.phaseClockCoverage,primary=view.sounds;
 if(!Array.isArray(alternate)||!primary.length||primary.length!==alternate.length)return null;
 let placements=coverage?.status==='checked'?coverage.placements:null,resolved=false;
 if(!placements?.length){
  if(alternateView?.sounds!==alternate)return null;
  const a=checkedResolvedMeaningChart(view),b=checkedResolvedMeaningChart(alternateView);
  if(!a||!b||a.basis!==b.basis||JSON.stringify([...a.charts])!==JSON.stringify([...b.charts]))return null;
  const [row]=a.charts.values();
  // Confirm the hidden roster rather than treating missing positions as absent.
  const hidden=phase=>Object.entries(row.example).flatMap(([position,signs])=>{
   const branch=signs.split(' ')[1];
   return hiddenStemsFor(branch).filter(x=>x.element===phase).map(({stem,role})=>({position,axis:'hidden',sign:stem,branch,role}));
  });
  const signatures=items=>JSON.stringify(items.map(({position,axis,sign,branch,role})=>
   JSON.stringify([position,axis,sign,branch,role])).sort());
  if(phases.some(phase=>row.states[phase]!=='visible'&&
   signatures(row.locations[phase])!==signatures(hidden(phase))))return null;
  placements=[row];resolved=true;
 }
 const slots=new Set();
 const aligned=primary.every((row,i)=>{
  const key=row.part+'/'+row.syllable;
  if(slots.has(key)||!Number.isInteger(row.part)||row.part<0||!Number.isInteger(row.syllable)||row.syllable<0||
   row.part!==alternate[i].part||row.syllable!==alternate[i].syllable||
   !phases.includes(row.phase)||!phases.includes(alternate[i].phase))return false;
  slots.add(key);return true;
 });
 if(!aligned)return null;
 const roster=rows=>phases.filter(phase=>rows.some(row=>row.phase===phase));
 const shared=roster(primary);
 if(shared.length<2||shared.join('/')!==roster(alternate).join('/'))return null;
 const count=(rows,phase)=>rows.filter(row=>row.phase===phase).length;
 const countChanges=shared.map(phase=>({phase,first:count(primary,phase),alternate:count(alternate,phase)}))
  .filter(row=>row.first!==row.alternate);
 const changed=primary.flatMap((row,i)=>row.phase===alternate[i].phase?[]:[{
  part:row.part,syllable:row.syllable,first:row.phase,alternate:alternate[i].phase,
 }]);
 if(!changed.length)return null;
 const keys=new Set(),grouped=new Map();
 let differing=false;
 for(const placement of placements){
  const whole=['year','month','day','hour'].map(pos=>placement.example?.[pos]);
  if(whole.some(x=>!x))return null;
  const chartKey=whole.join('/');
  if(keys.has(chartKey))continue;
  keys.add(chartKey);
  const evidence=changed.map(slot=>[placement.states[slot.first],placement.states[slot.alternate]]);
  if(evidence.flat().some(s=>!['visible','hidden-only','not-found'].includes(s)))return null;
  differing||=evidence.some(([a,b])=>a!==b);
  const key=JSON.stringify(evidence);
  const row=grouped.get(key)??{cases:0,evidence,example:placement.example,
   locations:Object.fromEntries(shared.map(phase=>[phase,placement.locations[phase]??[]]))};
  row.cases++;
  grouped.set(key,row);
 }
 if(!differing)return null;
 if(resolved){
  const [row]=grouped.values();
  const {cases,...chart}=row;
  return {scope:'resolved',shared,changed,countChanges,chart};
 }
 return {shared,changed,countChanges,caseCount:keys.size,cohorts:[...grouped.values()]};
}
