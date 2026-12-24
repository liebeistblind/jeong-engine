import {hiddenStemsFor,tenGodFor} from './index.mjs';

const levels=['daeun','seun','wolun','ilun'];
const grades=['carryover','intermediate'];
const roleKey=row=>[row.stem,row.roleId,row.lane,row.factor].join('/');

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
   return {grade:item.role,stem:item.stem,roleId:role.id,lane,factor,
    primaryConnection:!factor?'not-a-question-factor':exact.length?(different.length?'exact-and-different':'exact'):
     different.length?'different-role':primaryComplete?'supplemental-factor':'primary-unconfirmed',
    primaryExact:exact,primaryDifferent:different,
    natalRootStatus:roots.length?'root-confirmed':rootChecked?'no-exact-root-in-checked-chart':'root-unconfirmed',
    natalRoots:roots};
  });
  return {level,pillar,branch,status:'checked',roles};
 });
 return {byLevel,complete:byLevel.every(row=>row.status==='checked')};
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
   if(status==='retained-role'){
    const context=row=>JSON.stringify([row.primaryConnection,row.primaryExact,row.primaryDifferent]);
    if(context(before)===context(after))return [];
    status='retained-role-primary-context-changed';
   }
   return [{grade,status,before,after}];
  });
  return changes.length?[{level:a.level,status:'checked',beforePillar:a.pillar,afterPillar:b.pillar,changes}]:[];
 });
}
