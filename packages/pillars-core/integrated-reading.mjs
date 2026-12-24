import {timedSecondaryContext,compareTimedSecondaryContext,compareSecondaryCrossLevelContext} from './reading-timed-secondary-context.mjs';
import {natalRoleRootRoster,readingNatalRootContext} from './reading-natal-root-context.mjs';
import {tenGodFor} from './index.mjs';
import {LIFE_QUESTIONS} from './timing-life-questions.mjs';
import {compareReadingRootBranchGroups,readingRootBranchGroups} from './reading-root-branch-groups.mjs';

export const INTEGRATED_READING_PROFILE='jeong-integrated-reading@1';
const positions=['year','month','day','hour'];
const slots=['visible','principal'];
const levels=['daeun','seun','wolun','ilun'];
const laneFor=(lens,relation)=>lens.leads[relation]?['lead',lens.leads[relation]]:
 lens.checks[relation]?['caution',lens.checks[relation]]:null;
const cellKey=({position,slot})=>position+'/'+slot;
const periodSourceKey=({level,slot,roleId,stem})=>[level,slot,roleId,stem].join('/');
const branchSignature=context=>[context.position,context.natal,context.observed,...context.rules.map(rule=>rule.id).sort()].join('/');

// Assess the context of a retained question source at its own anchor.
// A separate position or a missing observed sign cannot substitute for it.
function compareExactAnchorContext(before,after,anchor,dayStem){
 const from=before.branchContext,to=after.branchContext;
 if(!from?.observed||!to?.observed||!anchor?.branch||
    ![from,to].every(row=>row.position===anchor.position&&row.natal===anchor.branch))return null;
 const classify=context=>{
  const lanes=new Set(context.rules.map(rule=>rule.lane));
  return lanes.has('adjustment')?(lanes.has('coordination')?'both':'adjustment'):
    lanes.has('coordination')?'coordination':'no-mapped-cue';
 };
 const first=classify(from),second=classify(to);
 if(!dayStem)return null;
 // Equal broad lanes do not mean equal evidence. An unchanged rule name
 // with a different sign is not the same exact witness or a time interval.
 let sameLaneChange=null;
 if(first===second){
  if(first==='no-mapped-cue')return null;
  const key=row=>[...new Set(row.rules.map(rule=>rule.id))].sort().join('/');
  sameLaneChange=key(from)!==key(to)?'rules-replaced':
   from.observed!==to.observed?'witness-replaced':null;
  if(!sameLaneChange)return null;
 }
 const role=tenGodFor(dayStem,before.stem);
 if(role.id!==before.roleId)return null;
 const explain=(row,state)=>({state,observed:row.observed,rules:row.rules.map(({id,label,lane})=>({id,label,lane}))});
 return {level:before.level,slot:before.slot,stem:before.stem,roleId:before.roleId,roleLabel:role.label,position:anchor.position,natal:anchor.branch,
  before:explain(from,first),after:explain(to,second),...(sameLaneChange?{sameLaneChange}:{})};
}

// Secondary hidden stems are part of the natal basis, but not additional
// visible or principal slots. Retain their actual position and roster grade.
function secondaryNatalBasis(roster,dayStem,lens){
 const coverage=[],roles=[];
 for(const {position,branch,stems} of roster.positions){
  const checked=Boolean(roster.profile&&dayStem&&branch&&Array.isArray(stems)&&stems.length);
  coverage.push({position,branch,status:checked?'checked':'unconfirmed'});
  if(!checked)continue;
  for(const row of stems){
   if(!['carryover','intermediate'].includes(row.role))continue;
   const role=tenGodFor(dayStem,row.stem),bucket=laneFor(lens,role.relation);
   roles.push({position,branch,hiddenRole:row.role,stem:row.stem,roleId:role.id,
    lane:bucket?.[0]??null,factor:bucket?.[1]??null});
  }
 }
 return {coverage,roles,complete:coverage.every(row=>row.status==='checked')};
}

// Use the confirmed secondary roster to identify an exact or different
// Ten God under the same question factor. The outcome is a source trace,
// not an extra occurrence in the primary interpretation.
function secondaryRoleConnection(row,secondary,complete){
 const exact=secondary.filter(origin=>origin.stem===row.stem&&origin.roleId===row.roleId);
 const other=secondary.filter(origin=>origin.stem!==row.stem||origin.roleId!==row.roleId);
 return {status:exact.length?(other.length?'exact-and-other':'exact'):
  other.length?'different-role':complete?'not-in-checked-roster':'unconfirmed',
  exact,other,complete};
}

/** A baseline for the question, not a rating of the birth chart. */
function natalQuestionBasis(reading,lens){
 const table=reading.tenGods??reading.confirmedTenGods;
 const shape=reading.pillars??reading.candidateAgreement?.pillars;
 const coverage=[],roles=[],rootRoster=natalRoleRootRoster(reading);
 for(const position of positions)for(const slot of slots){
  if(position==='day'&&slot==='visible')continue;
  const role=slot==='visible'?table?.byPillar?.[position]?.visible:table?.byPillar?.[position]?.principal?.role;
  const source={position,slot};
  coverage.push({...source,status:role?'checked':'unconfirmed'});
  if(!role)continue;
  const bucket=laneFor(lens,role.relation);
  if(bucket)roles.push({...source,roleId:role.id,stem:role.target.stem,lane:bucket[0],factor:bucket[1]});
 }
 const dayStem=table?.anchor?.stem??null;
 return {dayStem,questionAnchor:{position:lens.anchor,branch:shape?.[lens.anchor]?.branch??reading.candidateAgreement?.signs?.[lens.anchor]?.branch?.value??null},coverage,roles,rootRoster,secondary:secondaryNatalBasis(rootRoster,dayStem,lens)};
}

function factorDefinitions(lens){
 return [...new Set(Object.values(lens.leads))].map(id=>({id,lane:'lead'}))
  .concat([...new Set(Object.values(lens.checks))].map(id=>({id,lane:'caution'})));
}

function groupedEvidence(defs,precedents,sources,coverage,secondary){
 const complete=coverage.every(cell=>cell.status==='checked');
 return defs.map(def=>{
  const natal=precedents.filter(row=>row.lane===def.lane&&row.factor===def.id);
  const secondaryNatal=secondary.roles.filter(row=>row.lane===def.lane&&row.factor===def.id);
  const at=sources.filter(row=>row.lane===def.lane&&row.factor===def.id).map(row=>{
   const same=natal.filter(x=>x.roleId===row.roleId&&x.stem===row.stem);
   const rooted=row.rootContext?.status==='root-confirmed';
   const absentExactRoot=row.rootContext?.status==='no-exact-root-in-checked-chart';
   const phaseOnly=row.rootContext?.phaseCounterparts?.length>0;
   return {...row,natalConnection:same.length?'exact-role-in-natal':rooted?'hidden-natal-root':natal.length?'same-theme-other-role':phaseOnly?'hidden-phase-other-role':
    complete&&absentExactRoot?'not-in-checked-natal':'unconfirmed-natal-precedent',natalSources:same.length?same:natal,secondaryContext:secondaryRoleConnection(row,secondaryNatal,secondary.complete)};
  });
  return {...def,natal,secondaryNatal,background:at.filter(row=>row.level!=='ilun'),nearTerm:at.filter(row=>row.level==='ilun')};
 });
}

/** Separate what the birth chart supports from how actual observed periods
 * echo it. An optional reference Daeun is never used as a reading source. */
export function integratedQuestionReading(reading,observedQuestion,observedDecade,observedLayers={}){
 if(!Object.hasOwn(LIFE_QUESTIONS,observedQuestion?.id))throw RangeError('Choose a supported reading question.');
 const lens=LIFE_QUESTIONS[observedQuestion.id],natal=natalQuestionBasis(reading,lens),defs=factorDefinitions(lens);
 const availableBranches=Object.fromEntries(levels.map(level=>[
  level,(level==='daeun'?(observedDecade?.status==='at-observation'?observedDecade:null):observedLayers[level])?.pillar?.branch??null,
 ]));
 const coverage=[],sources=[];
 for(const level of levels){
  const row=observedQuestion.byLevel.find(x=>x.level===level);
  const used=level!=='daeun'||observedDecade?.status==='at-observation';
  const available=!!(used&&row?.pillar);
  const sameAnchor=available&&!!natal.dayStem&&row.dayStem===natal.dayStem;
  const slotsChecked=sameAnchor?row.checkedSlots:[];
  const reason=available&&!sameAnchor?'unconfirmed-day-stem':!available?(level==='daeun'?observedDecade?.status??'not-selected':row?.status??'period-unavailable'):null;
  coverage.push({level,pillar:available?row.pillar:null,slotsChecked,status:slotsChecked.length===slots.length?'checked':
   available?'partial':'unavailable',reason});
  for(const [field,lane] of [['leads','lead'],['checks','caution']])for(const part of sameAnchor?row[field]:[]){
   const rules=row.anchor?.position===natal.questionAnchor.position&&row.anchor?.natal===natal.questionAnchor.branch?
    row.anchor.rules.filter(rule=>rule.lane==='coordination'||rule.lane==='adjustment'):null;
   const branchContext=rules?{position:row.anchor.position,natal:row.anchor.natal,observed:row.anchor.observed,rules}:null;
   const period=level==='daeun'?observedDecade:observedLayers[level];
   const rootContext=natal.rootRoster.profile?readingNatalRootContext(natal.rootRoster,part.stem,period):null;
   if(rootContext?.phaseCounterparts)rootContext.phaseCounterparts=rootContext.phaseCounterparts.map(row=>({...row,roleId:tenGodFor(natal.dayStem,row.stem).id}));
   if(rootContext?.status==='root-confirmed')
    rootContext.branchGroups=readingRootBranchGroups(natal.rootRoster,rootContext,level,availableBranches);
   sources.push({level,slot:part.slot,pillar:row.pillar,lane,factor:part.factor,roleId:part.roleId,stem:part.stem,
    ...(branchContext?{branchContext}:{}),...(rootContext?{rootContext}:{})});
  }
 }
 const factors=groupedEvidence(defs,natal.roles,sources,natal.coverage,natal.secondary);
 const summarize=(key,complete)=>{
  const supporting=factors.filter(x=>x.lane==='lead'&&x[key].length).map(x=>x.id);
  const cautions=factors.filter(x=>x.lane==='caution'&&x[key].length).map(x=>x.id);
  return {supporting,cautions,complete,state:supporting.length&&cautions.length?'support-and-caution':
   supporting.length?'support-only-seen':cautions.length?'caution-only-seen':complete?'no-focused-evidence':'not-established'};
 };
 const interpretation={natal:summarize('natal',natal.coverage.every(x=>x.status==='checked')),
  background:summarize('background',coverage.slice(0,3).every(x=>x.status==='checked')),
  nearTerm:summarize('nearTerm',coverage[3].status==='checked')};
 const secondarySummary={
  supporting:factors.filter(x=>x.lane==='lead'&&x.secondaryNatal.length&&!x.natal.length).map(x=>x.id),
  cautions:factors.filter(x=>x.lane==='caution'&&x.secondaryNatal.length&&!x.natal.length).map(x=>x.id),
  complete:natal.secondary.complete,
 };
 const threads=factors.map(({id,lane,natal,background,nearTerm})=>{
  const exactNatalEcho=background.some(source=>source.natalConnection==='exact-role-in-natal');
  const hiddenNatalEcho=background.some(source=>source.natalConnection==='hidden-natal-root');
  const phaseContextLevels=levels.slice(0,3).filter(level=>background.some(source=>source.level===level&&source.natalConnection==='hidden-phase-other-role'));
  const phaseNatalContext=phaseContextLevels.length>0;
  const confirmedMonthRoot=background.some(source=>['month-principal','month-nonprincipal'].includes(source.rootContext?.month));
  const longer=background.length>0,immediate=nearTerm.length>0;
  const reach=longer&&immediate?'background-and-day':longer?'background':
   immediate?(interpretation.background.complete?'observed-only-today':'day-with-background-unconfirmed'):
   natal.length?(interpretation.background.complete&&interpretation.nearTerm.complete?'natal-with-no-timed-support':'natal-with-timing-unconfirmed'):
   interpretation.background.complete&&interpretation.nearTerm.complete?'not-seen':'timing-unresolved';
  return {id,lane,reach,natalBasis:exactNatalEcho?'exact-role-echo':hiddenNatalEcho?'hidden-root-echo':longer&&natal.length?'natal-theme':phaseNatalContext?'hidden-phase-context':
   longer?(interpretation.natal.complete?'no-checked-natal-basis':'natal-basis-unconfirmed'):
   natal.length?'natal-only-in-checked-evidence':null,
   longerLevels:levels.slice(0,3).filter(level=>background.some(source=>source.level===level)),
   ...(phaseNatalContext?{phaseContextLevels}:{}),...(confirmedMonthRoot?{confirmedMonthRoot:true}:{})};
 });
 const concurrentCaution=level=>{
  const reported=sources.filter(source=>source.level===level);
  const support=[...new Set(reported.filter(source=>source.lane==='lead').map(source=>source.factor))];
  const caution=[...new Set(reported.filter(source=>source.lane==='caution').map(source=>source.factor))];
  return support.length&&caution.length?{level,support,caution}:null;
 };
 return {profile:INTEGRATED_READING_PROFILE,id:observedQuestion.id,natal,coverage,factors,interpretation,threads,
  secondarySummary,secondaryTiming:timedSecondaryContext({lens,natal,observedQuestion,observedDecade,observedLayers,primarySources:sources}),
  concurrentCautions:levels.map(concurrentCaution).filter(Boolean)};
}

/** Only call a change absent on a side whose relevant periods were checked. */
export function compareIntegratedQuestionReadings(first,second){
 if(first.profile!==INTEGRATED_READING_PROFILE||second.profile!==INTEGRATED_READING_PROFILE||first.id!==second.id)return null;
 const sameBaseline=first.natal.dayStem===second.natal.dayStem&&first.natal.questionAnchor.position===second.natal.questionAnchor.position&&
  first.natal.questionAnchor.branch===second.natal.questionAnchor.branch&&
  JSON.stringify(first.natal.coverage.map(c=>[cellKey(c),c.status]))===JSON.stringify(second.natal.coverage.map(c=>[cellKey(c),c.status]))&&
  JSON.stringify(first.natal.roles)===JSON.stringify(second.natal.roles)&&
  JSON.stringify(first.natal.rootRoster)===JSON.stringify(second.natal.rootRoster);
 if(!sameBaseline)return {status:'natal-basis-changed',factors:[]};
 const delta=(before,after,scope)=>{
  const firstComplete=first.interpretation[scope].complete,secondComplete=second.interpretation[scope].complete;
  const a=new Map(before.map(row=>[periodSourceKey(row),row])),b=new Map(after.map(row=>[periodSourceKey(row),row]));
  const same=a.size&&a.size===b.size&&[...a.keys()].every(value=>b.has(value));
  const anchorChanges=same?[...a].map(([key,row])=>{
   const from=row.branchContext,to=b.get(key).branchContext;
   return {level:row.level,slot:row.slot,status:!from||!to?'withheld':
    branchSignature(from)===branchSignature(to)?'retained':'changed'};
  }):[];
  // A missing period limits the aggregate finding, not a separate, checked slot.
  // Factor changes are evaluated at the same level AND slot on both dates.
  const slotChanges=levels.filter(level=>(level==='ilun')===(scope==='nearTerm')).flatMap(level=>slots.flatMap(slot=>{
   const from=before.find(row=>row.level===level&&row.slot===slot);
   const to=after.find(row=>row.level===level&&row.slot===slot);
   if(Boolean(from)===Boolean(to))return [];
   const checked=reading=>reading.coverage.some(row=>row.level===level&&row.slotsChecked.includes(slot));
   return [{level,slot,status:checked(first)&&checked(second)?(to?'appeared':'ended'):(to?'earlier-unchecked':'later-unchecked')}];
  }));
  const retainedAnchorContextChanges=[...a].flatMap(([key,earlier])=>{
   const later=b.get(key);
   if(!later)return [];
   const change=compareExactAnchorContext(earlier,later,first.natal.questionAnchor,first.natal.dayStem);
   return change?[change]:[];
  });
  const rootChanges=[...a].flatMap(([key,earlier])=>{
   const later=b.get(key);
   if(!later?.rootContext||!earlier.rootContext)return [];
   return earlier.rootContext.sources.flatMap(root=>{
    const next=later.rootContext.sources.find(x=>x.position===root.position&&x.branch===root.branch);
    if(!next)return [];
    const ruleIds=side=>(side.rules??[]).map(x=>x.id).sort().join('/');
    const state=!root.rules||!next.rules?'withheld':
     ruleIds(root)!==ruleIds(next)?'rules-changed':root.observed!==next.observed?'sign-changed':'retained';
    return [{level:earlier.level,slot:earlier.slot,stem:earlier.stem,position:root.position,branch:root.branch,state,
     before:{observed:root.observed??null,rules:root.rules??null},after:{observed:next.observed??null,rules:next.rules??null}}];
   });
  });
  const rootGroupChanges=[...a].flatMap(([key,prior])=>{
   const later=b.get(key);
   return compareReadingRootBranchGroups(prior.rootContext?.branchGroups,later?.rootContext?.branchGroups)
    .map(change=>({level:prior.level,slot:prior.slot,...change}));
  });
  return {status:a.size&&b.size?(same?'retained-source':'changed-sources'):
   a.size?(secondComplete?'no-longer-seen':'after-unconfirmed'):
   b.size?(firstComplete?'newly-seen':'before-unconfirmed'):(firstComplete&&secondComplete?'not-seen':'unresolved'),
   before,after,slotChanges,anchorChanges,retainedAnchorContextChanges,rootChanges,rootGroupChanges};
 };
 return {status:'comparable',id:first.id,secondaryTimingChanges:compareTimedSecondaryContext(first.secondaryTiming,second.secondaryTiming),secondaryCrossLevelChanges:compareSecondaryCrossLevelContext(first.secondaryTiming,second.secondaryTiming),factors:first.factors.map(a=>{
  const b=second.factors.find(row=>row.id===a.id&&row.lane===a.lane);
  return {id:a.id,lane:a.lane,natal:a.natal,secondaryNatal:a.secondaryNatal,
   background:delta(a.background,b.background,'background'),nearTerm:delta(a.nearTerm,b.nearTerm,'nearTerm')};
 })};
}
