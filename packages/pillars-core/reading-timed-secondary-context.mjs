import {hiddenStemsFor,tenGodFor} from './index.mjs';
import {readingNatalRootContext} from './reading-natal-root-context.mjs';

const levels=['daeun','seun','wolun','ilun'];
const grades=['carryover','intermediate'];
const roleKey=row=>[row.stem,row.roleId,row.lane,row.factor].join('/');

const primaryGrades=new Set(['visible','principal']);
const roleIdentity=row=>JSON.stringify([row.lane,row.factor,row.roleId,row.stem]);
const sourceIdentity=row=>JSON.stringify([row.level,row.grade,row.pillar]);
const sourceRank=['visible','principal','carryover','intermediate'];
const sourceOrder=(a,b)=>levels.indexOf(a.level)-levels.indexOf(b.level)||sourceRank.indexOf(a.grade)-sourceRank.indexOf(b.grade);

/** Group the exact role only; slots and source levels remain distinct.
 * A secondary occurrence alongside a primary occurrence of the same role
 * in one period is not an additional period. No count contributes a score. */
function crossLevelSecondaryRoles(byLevel,primarySources){
 const groups=new Map();
 const add=(row,source)=>{
  if(!row.factor||!row.lane)return;
  const k=roleIdentity(row),item=groups.get(k)??{lane:row.lane,factor:row.factor,roleId:row.roleId,stem:row.stem,sources:[]};
  if(!item.sources.some(old=>sourceIdentity(old)===sourceIdentity(source)))item.sources.push(source);
  groups.set(k,item);
 };
 for(const row of primarySources)if(primaryGrades.has(row.slot)&&byLevel.some(x=>x.level===row.level&&x.status==='checked'&&x.pillar===row.pillar))
  add(row,{level:row.level,grade:row.slot,pillar:row.pillar,kind:'primary'});
 for(const row of byLevel)if(row.status==='checked')for(const role of row.roles)
  add(role,{level:row.level,grade:role.grade,pillar:row.pillar,kind:'secondary'});
 return [...groups.values()].map(item=>{
  item.sources.sort(sourceOrder);
  const all=levels.filter(level=>item.sources.some(x=>x.level===level));
  const primary=all.filter(level=>item.sources.some(x=>x.level===level&&x.kind==='primary'));
  const secondary=all.filter(level=>item.sources.some(x=>x.level===level&&x.kind==='secondary'));
  const additional=secondary.filter(level=>!primary.includes(level));
  return {...item,levels:all,primaryLevels:primary,secondaryLevels:secondary,secondaryOnlyLevels:additional,
   crossLevel:all.length>1&&secondary.length>0};
 }).filter(item=>item.secondaryLevels.length||item.primaryLevels.length);
}

/** Compare observed endpoints only. Preserve known evidence even if other
 * periods are unchecked; an unchecked period cannot prove an absent echo. */
export function compareSecondaryCrossLevelContext(first,second){
 if(!Array.isArray(first?.roleGroups)||!Array.isArray(second?.roleGroups))return null;
 const a=new Map(first.roleGroups.map(r=>[roleIdentity(r),r])),b=new Map(second.roleGroups.map(r=>[roleIdentity(r),r]));
 const unchecked=context=>context.byLevel.filter(row=>row.status!=='checked').map(row=>row.level);
 const firstUnchecked=unchecked(first),secondUnchecked=unchecked(second);
 return [...new Set([...a.keys(),...b.keys()])].flatMap(k=>{
  const before=a.get(k)??null,after=b.get(k)??null;
  if(!before?.crossLevel&&!after?.crossLevel)return [];
  const beforeSources=before?.sources??[],afterSources=after?.sources??[];
  const from=new Set(beforeSources.map(sourceIdentity)),to=new Set(afterSources.map(sourceIdentity));
  const removed=beforeSources.filter(x=>!to.has(sourceIdentity(x))).map(x=>({...x,change:secondUnchecked.includes(x.level)?'later-unconfirmed':'not-at-later-observation'}));
  const added=afterSources.filter(x=>!from.has(sourceIdentity(x))).map(x=>({...x,change:firstUnchecked.includes(x.level)?'earlier-unconfirmed':'not-at-earlier-observation'}));
  if(!removed.length&&!added.length&&JSON.stringify(firstUnchecked)===JSON.stringify(secondUnchecked))return [];
  const status=before?.crossLevel&&after?.crossLevel?'retained-cross-level':
   before?.crossLevel?(secondUnchecked.length?'later-cross-level-unconfirmed':'later-no-checked-cross-level'):
   firstUnchecked.length?'earlier-cross-level-unconfirmed':'earlier-no-checked-cross-level';
  const {lane,factor,roleId,stem}=before??after;
  return [{lane,factor,roleId,stem,status,before,after,removed,added,firstUnchecked,secondUnchecked}];
 });
}

/** Actual nonprincipal timing-branch evidence, not additional primary occurrences.
 * A selected reference Daeun is deliberately excluded. */
export function timedSecondaryContext({lens,natal,observedQuestion,observedDecade,observedLayers,primarySources}){
 const dayStem=natal.dayStem,roster=natal.rootRoster;
 const rootChecked=Boolean(roster.profile)&&roster.positions.every(row=>row.branch&&row.stems?.length);
 const byLevel=levels.map(level=>{
  const period=level==='daeun'?(observedDecade?.status==='at-observation'?observedDecade:null):observedLayers[level];
  const question=observedQuestion.byLevel.find(row=>row.level===level);
  const branch=period?.pillar?.branch??null,pillar=period?.pillar?.pillar??null;
  if(!branch||!pillar||question?.pillar!==pillar)return {level,pillar:null,branch:null,status:'period-unavailable',roles:[]};
  if(!dayStem||question.dayStem!==dayStem)return {level,pillar,branch,status:'day-stem-unconfirmed',roles:[]};
  const primary=primarySources.filter(source=>source.level===level);
  const primaryComplete=['visible','principal'].every(slot=>question.checkedSlots.includes(slot));
  const roles=hiddenStemsFor(branch).filter(item=>grades.includes(item.role)).map(item=>{
   const role=tenGodFor(dayStem,item.stem);
   const lane=lens.leads[role.relation]?'lead':lens.checks[role.relation]?'caution':null;
   const factor=lane==='lead'?lens.leads[role.relation]:lane==='caution'?lens.checks[role.relation]:null;
   const matches=factor?primary.filter(row=>row.lane===lane&&row.factor===factor):[];
   const identity=row=>({slot:row.slot,stem:row.stem,roleId:row.roleId});
   const exact=matches.filter(row=>row.stem===item.stem&&row.roleId===role.id).map(identity);
   const different=matches.filter(row=>row.stem!==item.stem||row.roleId!==role.id).map(identity);
   const roots=roster.profile?roster.positions.flatMap(row=>(row.stems??[]).filter(stem=>stem.stem===item.stem)
    .map(stem=>({position:row.position,branch:row.branch,grade:stem.role}))):[];
   // Use the same confirmed hidden-stem roster as the primary context.
   // A related phase of the other polarity is not an exact root.
   const natalRootContext=roster.profile?readingNatalRootContext(roster,item.stem,period):null;
   if(natalRootContext)natalRootContext.phaseCounterparts=natalRootContext.phaseCounterparts.map(row=>({...row,roleId:tenGodFor(dayStem,row.stem).id}));
   return {grade:item.role,stem:item.stem,roleId:role.id,lane,factor,
    ...(natalRootContext?{natalRootContext}:{}),
    primaryConnection:!factor?'not-a-question-factor':exact.length?(different.length?'exact-and-different':'exact'):
     different.length?'different-role':primaryComplete?'supplemental-factor':'primary-unconfirmed',
    primaryExact:exact,primaryDifferent:different,
    natalRootStatus:roots.length?'root-confirmed':rootChecked?'no-exact-root-in-checked-chart':'root-unconfirmed',
    natalRoots:roots};
  });
  return {level,pillar,branch,status:'checked',roles};
 });
 const roleGroups=crossLevelSecondaryRoles(byLevel,primarySources);
 return {byLevel,complete:byLevel.every(row=>row.status==='checked'),roleGroups,crossLevelRoles:roleGroups.filter(x=>x.crossLevel)};
}

// Only a retained exact role at the same actual root may be compared.
// A checked empty relation list is distinct from an unconfirmed anchor;
// neither endpoint alone establishes what happened between observations.
function retainedSecondaryRootContacts(before,after){
 if(!before||!after||roleKey(before)!==roleKey(after))return [];
 const a=before.natalRootContext?.sources??[],b=after.natalRootContext?.sources??[];
 return a.flatMap(x=>{
  const y=b.find(other=>other.position===x.position&&other.branch===x.branch&&JSON.stringify(other.roles)===JSON.stringify(x.roles));
  if(!y||!x.observed||!y.observed||!Array.isArray(x.rules)||!Array.isArray(y.rules))return [];
  if(!x.rules.length&&!y.rules.length)return [];
  const key=row=>JSON.stringify([row.observed,[...new Set(row.rules.map(rule=>rule.id))].sort()]);
  if(key(x)===key(y))return [];
  const side=row=>({observed:row.observed,status:row.rules.length?'matched':'checked-no-rule',rules:row.rules});
  return [{position:x.position,branch:x.branch,roles:x.roles,before:side(x),after:side(y)}];
 });
}

/** A changed hidden grade is meaningful only on checked endpoints.
 * Comparing two observations cannot assert continuity between them. */
export function compareTimedSecondaryContext(first,second){
 if(!Array.isArray(first?.byLevel)||!Array.isArray(second?.byLevel))return null;
 return first.byLevel.flatMap(a=>{
  const b=second.byLevel.find(row=>row.level===a.level);
  if(!b)return [];
  if(a.status!=='checked'||b.status!=='checked'){
   if(a.status===b.status&&a.pillar===b.pillar)return [];
   return [{level:a.level,status:'unresolved',beforeStatus:a.status,afterStatus:b.status,beforePillar:a.pillar,afterPillar:b.pillar,changes:[]}];
  }
  const changes=grades.flatMap(grade=>{
   const before=a.roles.find(row=>row.grade===grade)??null,after=b.roles.find(row=>row.grade===grade)??null;
   if(!before&&!after)return [];
   // A mapped vs unmapped grade is a real transition, not a missing period.
   if(!before?.factor&&!after?.factor)return [];
   let status=!before?'grade-added':!after?'grade-removed':roleKey(before)===roleKey(after)?
    a.branch===b.branch?'retained-role':'retained-role-different-branch':
    before.factor!==after.factor||before.lane!==after.lane?'changed-factor':'changed-role';
   const rootContactChanges=retainedSecondaryRootContacts(before,after);
   if(status==='retained-role'){
    const context=row=>JSON.stringify([row.primaryConnection,row.primaryExact,row.primaryDifferent]);
    if(context(before)!==context(after))status='retained-role-primary-context-changed';
    else if(rootContactChanges.length)status='retained-role-root-context-changed';
    else return [];
   }
   return [{grade,status,before,after,...(rootContactChanges.length?{rootContactChanges}:{})}];
  });
  return changes.length?[{level:a.level,status:'checked',beforePillar:a.pillar,afterPillar:b.pillar,changes}]:[];
 });
}
