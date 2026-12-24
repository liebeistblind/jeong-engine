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
 const add=(row,source,rootContext)=>{
  if(!row.factor||!row.lane)return;
  const k=roleIdentity(row),item=groups.get(k)??{lane:row.lane,factor:row.factor,roleId:row.roleId,stem:row.stem,sources:[]};
  if(!item.sources.some(old=>sourceIdentity(old)===sourceIdentity(source))){item.sources.push(source);item.rootSources??=[];item.rootSources.push({source,context:rootContext});}
  groups.set(k,item);
 };
 for(const row of primarySources)if(primaryGrades.has(row.slot)&&byLevel.some(x=>x.level===row.level&&x.status==='checked'&&x.pillar===row.pillar))
  add(row,{level:row.level,grade:row.slot,pillar:row.pillar,kind:'primary'},row.rootContext);
 for(const row of byLevel)if(row.status==='checked')for(const role of row.roles)
  add(role,{level:row.level,grade:role.grade,pillar:row.pillar,kind:'secondary'},role.natalRootContext);
 return [...groups.values()].map(item=>{
  item.sources.sort(sourceOrder);
  const all=levels.filter(level=>item.sources.some(x=>x.level===level));
  const primary=all.filter(level=>item.sources.some(x=>x.level===level&&x.kind==='primary'));
  const secondary=all.filter(level=>item.sources.some(x=>x.level===level&&x.kind==='secondary'));
  const additional=secondary.filter(level=>!primary.includes(level));
  const {rootSources,...publicItem}=item;
  const crossLevel=all.length>1&&secondary.length>0;
  return {...publicItem,levels:all,primaryLevels:primary,secondaryLevels:secondary,secondaryOnlyLevels:additional,crossLevel,
   rootContactEvidence:secondaryCrossRootEvidence(rootSources,all)};
 }).filter(item=>item.secondaryLevels.length||item.primaryLevels.length);
}

/** Group contacts by physical natal root and actual observed branch/rule.
 * Visible and hidden occurrences in one period may cite the same contact:
 * preserve both source grades, but never treat them as two distinct contacts.
 * A different natal position or observed branch remains a separate witness. */
function secondaryCrossRootEvidence(inputs,expectedLevels){
 const roots=new Map(),unresolved=new Set(),missing=new Set();
 for(const {source,context} of inputs){
  if(!context){missing.add(source.level);continue;}
  for(const position of context.unresolved??[])unresolved.add(position);
  for(const root of context.sources??[]){
   const key=[root.position,root.branch,...root.roles].join('/');
   const current=roots.get(key)??{position:root.position,branch:root.branch,roles:root.roles,observations:new Map()};
   const prior=current.observations.get(source.level);
   const grade=source.grade;
   const checked=!!root.observed&&Array.isArray(root.rules);
   const rules=checked?root.rules:[];
   const identity=JSON.stringify([root.observed,checked,rules.map(rule=>rule.id).sort()]);
   if(!prior)current.observations.set(source.level,{level:source.level,pillar:source.pillar,observed:root.observed??null,checked,rules,grades:[grade],identity});
   else if(prior.identity===identity&&prior.pillar===source.pillar){if(!prior.grades.includes(grade))prior.grades.push(grade);}
   else current.observations.set(source.level,{...prior,observed:null,checked:false,rules:[],grades:[...new Set([...prior.grades,grade])],identity:null});
   roots.set(key,current);
  }
 }
 const witnesses=[...roots.values()].map(({observations,...root})=>{
  const byLevel=expectedLevels.map(level=>{
   const row=observations.get(level);
   if(!row)return {level,status:'unconfirmed',observed:null,rules:[],grades:[]};
   const {checked,identity,...rest}=row;
   return {...rest,grades:rest.grades.sort((a,b)=>sourceRank.indexOf(a)-sourceRank.indexOf(b)),status:checked?(rest.rules.length?'matched':'checked-no-rule'):'unconfirmed'};
  });
  const grouped=new Map();
  for(const row of byLevel)if(row.status==='matched')for(const rule of row.rules){
   const key=[row.observed,rule.id].join('/');
   const item=grouped.get(key)??{observed:row.observed,ruleId:rule.id,label:rule.label,lane:rule.lane,levels:[]};
   if(!item.levels.includes(row.level))item.levels.push(row.level);
   grouped.set(key,item);
  }
  const contacts=[...grouped.values()];
  return {...root,byLevel:byLevel.map(({rules,pillar,...row})=>row),contacts};
 });
 return {status:missing.size||unresolved.size||witnesses.some(r=>r.byLevel.some(x=>x.status==='unconfirmed'))?'partial':'checked',
  unresolvedPositions:['year','month','day','hour'].filter(p=>unresolved.has(p)),missingLevels:expectedLevels.filter(l=>missing.has(l)),witnesses};
}

function compareCrossRootContacts(before,after,firstUnchecked,secondUnchecked){
 const flatten=group=>(group?.rootContactEvidence?.witnesses??[]).flatMap(root=>root.contacts.flatMap(contact=>contact.levels.map(level=>({
  position:root.position,branch:root.branch,roles:root.roles,observed:contact.observed,ruleId:contact.ruleId,label:contact.label,lane:contact.lane,level
 }))));
 const identity=row=>JSON.stringify([row.position,row.branch,row.roles,row.observed,row.ruleId,row.level]);
 const a=flatten(before),b=flatten(after),from=new Set(a.map(identity)),to=new Set(b.map(identity));
 const absent=(group,row,unchecked)=>{
  if(unchecked.includes(row.level))return 'period-unconfirmed';
  // The exact role is not carried by this checked period at this endpoint.
  if(!group?.levels.includes(row.level))return 'role-source-not-present';
  const data=group.rootContactEvidence;
  if(!data||data.missingLevels.includes(row.level)||data.unresolvedPositions.includes(row.position))return 'root-contact-unconfirmed';
  const root=data.witnesses.find(x=>x.position===row.position&&x.branch===row.branch&&JSON.stringify(x.roles)===JSON.stringify(row.roles));
  const level=root?.byLevel.find(x=>x.level===row.level);
  return level&&level.status!=='unconfirmed'?'no-matching-contact-in-checked-role-source':'root-contact-unconfirmed';
 };
 return {removed:a.filter(x=>!to.has(identity(x))).map(x=>({...x,otherStatus:absent(after,x,secondUnchecked)})),
  added:b.filter(x=>!from.has(identity(x))).map(x=>({...x,otherStatus:absent(before,x,firstUnchecked)}))};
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
  const rootContactChanges=compareCrossRootContacts(before,after,firstUnchecked,secondUnchecked);
  if(!removed.length&&!added.length&&!rootContactChanges.removed.length&&!rootContactChanges.added.length&&JSON.stringify(firstUnchecked)===JSON.stringify(secondUnchecked))return [];
  const status=before?.crossLevel&&after?.crossLevel?'retained-cross-level':
   before?.crossLevel?(secondUnchecked.length?'later-cross-level-unconfirmed':'later-no-checked-cross-level'):
   firstUnchecked.length?'earlier-cross-level-unconfirmed':'earlier-no-checked-cross-level';
  const {lane,factor,roleId,stem}=before??after;
  return [{lane,factor,roleId,stem,status,before,after,removed,added,firstUnchecked,secondUnchecked,...(rootContactChanges.removed.length||rootContactChanges.added.length?{rootContactChanges}:{})}];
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
