import {timingCueLane} from './timing-outlook.mjs';

export const TIMING_LIFE_QUESTION_PROFILE='jeong-life-question-reading@2';
const scopes=['daeun','seun','wolun','ilun'];
// Product reading lenses, not diagnostic categories or claims about outcomes.
export const LIFE_QUESTIONS=Object.freeze({
 'shared-commitments':{label:'Relationships: making a shared commitment',anchor:'day',
  leads:{'target-generates-day':'support-available','same-phase':'shared-pace'},checks:{'target-restrains-day':'pressure-or-boundaries'}},
 'career-transition':{label:'Work: considering a different role',anchor:'month',
  leads:{'target-generates-day':'preparation','day-generates-target':'transferable-output'},checks:{'target-restrains-day':'new-requirements','day-restrains-target':'resources-for-transition'}},
 'team-responsibility':{label:'Work: clarifying responsibilities',anchor:'month',
  leads:{'target-restrains-day':'clear-roles','day-generates-target':'visible-contribution'},checks:{'same-phase':'overlapping-roles'}},
 'resource-commitment':{label:'Resources: taking on a new commitment',anchor:'day',
  leads:{'day-restrains-target':'resource-allocation'},checks:{'same-phase':'competing-demands','target-restrains-day':'fixed-obligations'}},
 'study-direction':{label:'Learning: developing a new skill',anchor:'month',
  leads:{'target-generates-day':'learning-support','day-generates-target':'practice-and-output'},checks:{'target-restrains-day':'training-constraints'}},
 'moving-home':{label:'Home: deciding whether to move',anchor:'year',
  leads:{'target-generates-day':'local-support','day-restrains-target':'relocation-capacity'},checks:{'target-restrains-day':'external-conditions','same-phase':'existing-ties'}},
 'creative-project':{label:'Creative life: making time for a project',anchor:'hour',
  leads:{'day-generates-target':'making-and-sharing','target-generates-day':'tools-and-learning'},checks:{'day-restrains-target':'project-resources','target-restrains-day':'schedule-obligations'}},
 'family-boundaries':{label:'Family: sharing responsibilities',anchor:'year',
  leads:{'target-generates-day':'help-and-support','day-generates-target':'active-care'},checks:{'target-restrains-day':'expectations','same-phase':'overlapping-care'}},
});
for(const lens of Object.values(LIFE_QUESTIONS)){
 Object.freeze(lens.leads);Object.freeze(lens.checks);Object.freeze(lens);
}

function checkedQuestionAt(level,layer,lens){
 const base={level,status:'period-unavailable',pillar:layer?.pillar?.pillar??null,dayStem:null,checkedSlots:[],leads:[],checks:[],anchorPosition:lens.anchor,anchor:null};
 if(!layer?.pillar)return base;
 const trace=layer.roleTrace;
 const basis=layer.positions?.[lens.anchor]?.branch;
 const anchor=basis?.natal?{position:lens.anchor,natal:basis.natal,observed:basis.observed,
  rules:basis.matches.filter(row=>row.category==='structural-relation')
   .map(({id,label})=>({id,label,lane:timingCueLane(id)}))}:null;
 if(!trace?.dayStem)return {...base,status:'birth-day-stem-unresolved',anchor};
 const rows=['visible','principal'].flatMap(slot=>{
  const role=trace[slot];
  return role?[{slot,role:role.label,roleId:role.id,relation:role.relation,stem:role.target.stem,dayStem:trace.dayStem}]:[];
 });
 const collect=map=>rows.filter(row=>map[row.relation]).map(row=>({...row,factor:map[row.relation]}));
 const leads=collect(lens.leads),checks=collect(lens.checks);
 const caution=Boolean(checks.length||anchor?.rules.some(row=>row.lane==='adjustment'));
 const supportive=Boolean(leads.length||anchor?.rules.some(row=>row.lane==='coordination'));
 const status=!anchor||rows.length<2?'partial':supportive&&caution?'mixed':supportive?'focus-evidence':caution?'checks-only':'no-focused-match';
 return {...base,status,dayStem:trace.dayStem,checkedSlots:rows.map(row=>row.slot),leads,checks,anchor};
}

/** Compare the current modes only; a selected reference decade is not used. */
export function lifeQuestionAtObservation(layers,activeDaeun,id){
 const lens=Object.hasOwn(LIFE_QUESTIONS,id)?LIFE_QUESTIONS[id]:null;
 if(!lens)throw RangeError('Choose a supported life question.');
 const periods={...layers,daeun:activeDaeun};
 const byLevel=scopes.map(level=>checkedQuestionAt(level,periods[level],lens));
 const recurrent=new Map();
 for(const period of byLevel)for(const lane of ['leads','checks'])for(const role of period[lane]){
  const key=[lane,role.factor,role.roleId,role.stem,role.dayStem].join(':');
  const row=recurrent.get(key)??{lane,factor:role.factor,role:role.role,roleId:role.roleId,stem:role.stem,dayStem:role.dayStem,levels:new Set(),origins:[]};
  row.levels.add(period.level);
  row.origins.push({level:period.level,pillar:period.pillar,slot:role.slot});
  recurrent.set(key,row);
 }
 return {profile:TIMING_LIFE_QUESTION_PROFILE,id,label:lens.label,byLevel,
  sharedOrigins:[...recurrent.values()].filter(row=>row.levels.size>1).map(row=>({...row,levels:[...row.levels]}))};
}

function compareQuestionSlot(before,after,slot){
 const factor=(side)=>['leads','checks'].flatMap(lane=>side[lane].filter(row=>row.slot===slot).map(row=>({...row,lane})))[0]??null;
 const earlier=factor(before),later=factor(after);
 if(!before.checkedSlots.includes(slot)||!after.checkedSlots.includes(slot)||before.dayStem!==after.dayStem)
  return {slot,status:'unresolved',before:earlier,after:later};
 const status=!earlier&&!later?'no-focused-role':
  !earlier?'appeared':!later?'ended':
  earlier.factor!==later.factor||earlier.lane!==later.lane?'changed-factor':
  earlier.roleId!==later.roleId||earlier.stem!==later.stem?'changed-role-basis':'retained-exact';
 return {slot,status,before:earlier,after:later};
}

/** Observing the same question factor at both endpoints is not evidence
 * that it ran continuously between them. Only compare verified slots. */
function questionEndpointPlacementShifts(before,after,factors){
 if(!before.dayStem||before.dayStem!==after.dayStem||factors.some(row=>row.status==='unresolved'))return [];
 const placements=side=>factors.flatMap(row=>row[side]?[row[side]]:[]);
 const first=placements('before'),later=placements('after');
 const sameFactor=(a,b)=>a.lane===b.lane&&a.factor===b.factor;
 return first.flatMap(a=>{
  const matches=later.filter(b=>sameFactor(a,b));
  if(first.filter(x=>sameFactor(a,x)).length!==1||matches.length!==1||matches[0].slot===a.slot)return [];
  const b=matches[0];
  const status=a.stem===b.stem&&a.roleId===b.roleId&&a.relation===b.relation?'same-role-basis':'changed-role-basis';
  return [{factor:a.factor,lane:a.lane,status,before:a,after:b}];
 });
}
// Compare only the three named periods. A missing slot is not evidence
// that the factor was unique, and recurrence alone is not continuity.
function questionEndpointPeriodShifts(rows){
 const scope=['seun','wolun','ilun'];
 const checked=scope.map(level=>rows.find(row=>row.level===level));
 if(checked.some(row=>row?.factors.length!==2||row.factors.some(f=>f.status==='unresolved')))return [];
 const take=side=>checked.flatMap(row=>row.factors.flatMap(f=>f[side]?[{...f[side],level:row.level,pillar:row.pillars[side]}]:[]));
 const first=take('before'),later=take('after');
 const sameFactor=(a,b)=>a.lane===b.lane&&a.factor===b.factor;
 return first.flatMap(a=>{
  const matches=later.filter(b=>sameFactor(a,b));
  if(first.filter(x=>sameFactor(a,x)).length!==1||matches.length!==1)return [];
  const b=matches[0];
  if(a.level===b.level||!a.dayStem||a.dayStem!==b.dayStem)return [];
  const basis=a.stem===b.stem&&a.roleId===b.roleId&&a.relation===b.relation?'same-role-basis':'changed-role-basis';
  return [{factor:a.factor,lane:a.lane,scope:[...scope],before:a,after:b,basis}];
 });
}
function compareQuestionBranches(first,second){
 if(!first||!second||first.position!==second.position||first.natal!==second.natal)return {status:'unresolved',before:first,after:second};
 const exact=(from,to)=>from.observed===to.observed;
 const ids=side=>new Set(side.rules.map(rule=>rule.id));
 const a=ids(first),b=ids(second);
 const repeats=first.rules.filter(rule=>b.has(rule.id));
 const continued=repeats.map(rule=>({...rule,match:exact(first,second)?'same-sign-and-rule':'same-rule-different-sign'}));
 return {status:(!a.size&&!b.size)?'no-structural-match':
  exact(first,second)&&a.size===b.size&&a.size===repeats.length?'retained-exact':'changed',
  before:first,after:second,continued,onlyBefore:first.rules.filter(rule=>!b.has(rule.id)),onlyAfter:second.rules.filter(rule=>!a.has(rule.id))};
}

/** A narrative change requires both evidence slots at the same natal anchor
 * to be observed. Missing or unsupported periods never become a loss. */
export function compareLifeQuestions(first,second,{compareEndpointPeriods=false}={}){
 return first.flatMap(before=>{
  const after=second.find(item=>item.id===before.id);
  if(!after)return [];
  const byLevel=before.byLevel.flatMap(a=>{
   const b=after.byLevel.find(row=>row.level===a.level);
   if(!b)return [];
   const factors=['visible','principal'].map(slot=>compareQuestionSlot(a,b,slot));
   const endpointPlacementShifts=questionEndpointPlacementShifts(a,b,factors);
   return [{level:a.level,pillars:{before:a.pillar,after:b.pillar},factors,
    branch:compareQuestionBranches(a.anchor,b.anchor),...(endpointPlacementShifts.length?{endpointPlacementShifts}:{})}];
  });
  const shifts=compareEndpointPeriods?questionEndpointPeriodShifts(byLevel):[];
  const rows=type=>shifts.filter(x=>x.basis===type).map(({basis,...row})=>row);
  const endpointPeriodShifts=rows('same-role-basis'),endpointPeriodBasisChanges=rows('changed-role-basis');
  return [{id:before.id,label:before.label,byLevel,...(endpointPeriodShifts.length?{endpointPeriodShifts}:{}),
   ...(endpointPeriodBasisChanges.length?{endpointPeriodBasisChanges}:{})}];
 });
}
