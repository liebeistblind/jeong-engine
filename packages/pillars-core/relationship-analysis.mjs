import {prepareRelationshipNamedRoleCandidates as prepareNamedDomain} from './relationship-named-role-routes.mjs';
import {crossNatalRootExposure} from './relationship-root-exposure.mjs';
import {relationshipGroupGrounding} from './relationship-group-grounding.mjs';
import {conditionalRolePaths} from './relationship-conditional-source-roles.mjs';
import {conditionalRelationshipTimeline} from './relationship-conditional-timeline.mjs';
import {relationshipReadingBalance} from './relationship-reading-balance.mjs';
import {daeunBirthRuleBasis,requireDaeunBirthRuleSex} from './daeun-birth-rule-basis.mjs';
import {DAEUN_ELAPSED_YEAR_MS,modeledDaeunCalendarWindow} from './daeun-windows.mjs';
import {jointRelationshipGroupOrigins} from './relationship-joint-group-origins.mjs';
import {birthSolarMinuteBoundary,chart,daeunPeriodAtInstant,hiddenStemsFor,natalBasicsFor,natalClimateObservationsFor,natalBalanceRoutesFor,natalRootExposureFor,natalClockCoverageFor,solarTimingAtInstant,tenGodFor,timingAt} from './index.mjs';
import {checkedSolarInterval} from './checked-solar-interval.mjs';
import {relationshipQuestionEvidence} from './relationship-question-evidence.mjs';
import {relationshipNatalRoleRoster} from './relationship-natal-role-echo.mjs';
import {relationshipClimateContextFor} from './relationship-climate-context.mjs';
import {relationshipBalanceContextFor} from './relationship-balance-routes.mjs';
import {HIDDEN_STEM_PROFILE} from './hidden-stems.mjs';
import {NATAL_INTERACTION_PROFILE,hiddenCombinationEvidence,natalInteractionRulesFor} from './natal-interactions.mjs';
import {TEN_GODS_PROFILE} from './ten-gods.mjs';

import {relationshipCueFlags,relationshipTemperature} from './relationship-temperature.mjs';

import {relationshipDailyOnlyEvidence,relationshipJointPeriodEvidence,relationshipSolarDailyEvidence,solarAndDaily} from './relationship-joint-periods.mjs';
import {checkedOneDecadeSpans,partialRelationshipOverlap} from './relationship-one-decade.mjs';
import {observedIlunCutovers} from './civil-ilun-cutovers.mjs';
import {civilClockAt,ilunPillarAtInstant} from './index.mjs';

export const RELATIONSHIP_PROFILE='jeong-interpersonal-evidence@1';
const lenses=Object.freeze({
 communication:Object.freeze({label:'Communication',prompt:'Recall one concrete exchange that went differently than intended. What did each person hear, and what wording could you try next time?'}),
 collaboration:Object.freeze({label:'Working together',prompt:'Name one task you share. Where are responsibilities unclear, and what handoff would make that easier for both people?'}),
 friends:Object.freeze({label:'Friendship',prompt:'Pick a plan that one of you usually initiates. Does that arrangement work for both of you, and how would each person most like to stay in touch?'}),
 family:Object.freeze({label:'Family',prompt:'Choose one family expectation that has gone unspoken. Can you say what you need without making anyone speak for the rest of the family?'}),
 partners:Object.freeze({label:'Partners',prompt:'Recall a recent disagreement. Before solving it, ask whether each of you wants to be understood, to agree on a decision, or to take a break.'}),
 'partners-dating':Object.freeze({label:'Getting to know each other',prompt:'Name one plan you would enjoy making together. What can you ask directly instead of reading too much into the other person’s response?'}),
 'partners-commitment':Object.freeze({label:'Making a commitment',prompt:'Choose a joint decision. What do you want to share, and what should remain each person’s own choice?'}),
 'partners-repair':Object.freeze({label:'Repairing a disagreement',prompt:'Take one disagreement. What did each person expect, and what one change would make the next conversation easier?'}),
 mentoring:Object.freeze({label:'Mentoring and learning',prompt:'Name one skill the learner wants to practice. What feedback would be welcome, and how can either person ask to slow down or change direction?'}),
 care:Object.freeze({label:'Sharing responsibilities',prompt:'Think of a task the two of you share. Who agreed to do what? Is there anything either person wants to handle differently?'}),
});

function visiblePart(a,b,kind){
 const left=a[kind]?.[kind]??null,right=b[kind]?.[kind]??null;
 const leftStatus=a[kind+'Status'],rightStatus=b[kind+'Status'];
 const source={left,right,leftStatus,rightStatus};
 if(!left||!right)return {...source,status:'withheld',structural:[],symbolic:[]};
 const structural=[],symbolic=[];
 for(const {id,label,category} of natalInteractionRulesFor(kind,left,right)){
  if(id==='hidden-combination')continue;
  (category==='symbolic-marker'?symbolic:structural).push({id,label});
 }
 return {...source,status:structural.length||symbolic.length?'matched':'no-supported-match',
  structural,symbolic};
}

function rolesFromDayTo(a,b){
 const from=a.stem?.stem??null,target=b.stem?.stem??null;
 const role=from&&target?tenGodFor(from,target):null;
 const branch=b.branch?.branch??null;
 // Each named hidden slot is a separate directional source; the target's
 // own Ten God must not be reused with the other person's Day Stem.
 const slots=branch?hiddenStemsFor(branch).map(entry=>({slot:entry.role,stem:entry.stem,
  role:from?tenGodFor(from,entry.stem):null})):null;
 const main=slots?.find(entry=>entry.slot==='principal')??null;
 return {status:role?'derived':'withheld',anchor:from,anchorStatus:a.stemStatus,
  target,targetStatus:b.stemStatus,role,
  principal:{status:main?.role?'derived':'withheld',branch,branchStatus:b.branchStatus,stem:main?.stem??null,role:main?.role??null},
  hiddenRoster:{status:from&&slots?'derived':'withheld',branch,branchStatus:b.branchStatus,slots}};
}

function directionalRoles(anchor,targets){
 return Object.fromEntries(targets.map(target=>[target.position,rolesFromDayTo(anchor,target)]));
}
function relationshipChart(record){
 const {birthDate,birthTime,zone,dayRule,fold,birthLongitude}=record??{};
 const reading=chart({birthDate,birthTime,zone,dayRule,fold,birthLongitude});
 const natal=reading.natalInteractions??reading.confirmedNatalInteractions;
 let climate,balance,rootExposure;
 return {positions:natalBasicsFor(reading),clock:reading.birthClock, get climate(){return climate??=natalClimateObservationsFor(reading);},get balance(){return balance??=natalBalanceRoutesFor(reading);},get rootExposure(){return rootExposure??=natalRootExposureFor(reading);},
  natalMarkers:natal?.events.filter(row=>row.category==='symbolic-marker')??[],
  natalContext:{checked:natal?.events.filter(row=>row.category==='structural-relation')??[],withheld:natal?.unknownPositions??[]}};
}

function crossChartBranchGroups(base,other){
 const visible=rows=>rows.flatMap(p=>p.branch?.branch?[{position:p.position,sign:p.branch.branch}]:[]);
 const missing=rows=>rows.filter(p=>!p.branch?.branch).map(p=>({position:p.position,status:p.branchStatus}));
 const natal=visible(base),visiting=visible(other),unsettled={base:missing(base),other:missing(other)};
 const natalSigns=new Set(natal.map(x=>x.sign));
 const groups=new Map();
 for(let i=0;i<natal.length;i++)for(let j=i+1;j<natal.length;j++)for(const contributes of visiting){
  const pair=[natal[i],natal[j]];
  for(const rule of natalInteractionRulesFor('branch',pair[0].sign,pair[1].sign,contributes.sign)){
   if(rule.category!=='structural-relation')continue;
   const status=natalSigns.has(contributes.sign)?'already-in-base':
    unsettled.base.length?'base-completeness-unknown':'other-chart-provides-branch';
   const key=rule.id+':'+rule.signs.join('/');
   const group=groups.get(key)??{id:rule.id,label:rule.label,signs:rule.signs,contributedSigns:[],status,evidence:[]};
   if(!group.contributedSigns.includes(contributes.sign))group.contributedSigns.push(contributes.sign);
   group.evidence.push({base:pair,other:contributes});groups.set(key,group);
  }
 }
 // Coverage counts potential position triples, not the distinct groups that match.
 const chooseTwo=n=>n*(n-1)/2;
 const total=chooseTwo(base.length)*other.length;
 const checked=chooseTwo(natal.length)*visiting.length;
 const unchecked=total-checked;
 const status=checked===0?'unchecked':unchecked?'partially-checked':'fully-checked';
 return {groups:[...groups.values()],unsettled,coverage:{status,total,checked,unchecked}};
}

/** Explain where a single observed group is already complete without double counting directions. */
function compareBranchGroupOrigins(a,b,aWithB,bWithA,birthInputs,clocks){
 const first=a.positions,second=b.positions;
 const charts={a,b};
 const domain=(person,signs)=>{
  const mask=branches=>signs.reduce((value,sign,i)=>value|(branches.includes(sign)?1<<i:0),0);
  const rows=charts[person].positions;
  if(rows.every(row=>row.branch?.branch))return [mask(rows.map(row=>row.branch.branch))];
  const modeled=compatibleOriginClocks(birthInputs[person],charts[person],person,clocks);
  return modeled?[...new Set(modeled.charts.map(row=>mask(pairPositions.map(pos=>row[pos].branch))))]:null;
 };
 const classify=matches=>matches.every(Boolean)?'all-modeled-charts':
  matches.some(Boolean)?'some-modeled-charts':'no-modeled-chart';
 const supportsDirection=(base,other)=>[1,2,4].some(bit=>(other&bit)&&(base&(7^bit))===(7^bit));
 const groups=new Map();
 const directions=[['aWithB',aWithB],['bWithA',bWithA]];
 const keyOf=row=>JSON.stringify([row.id,[...row.signs].sort()]);
 for(const [key,result] of directions)for(const group of result.groups){
  const groupKey=keyOf(group);
  const current=groups.get(groupKey)??{id:group.id,label:group.label,signs:group.signs,found:{}};
  current.found[key]=true;
  groups.set(groupKey,current);
 }
 const inChart=(signs,chart)=>{
  const known=new Set(chart.flatMap(({branch})=>branch?.branch?[branch.branch]:[]));
  const missingSigns=signs.filter(sign=>!known.has(sign));
  const unsettledPositions=chart.filter(({branch})=>!branch?.branch).map(({position})=>position);
  // Each open position can contribute at most one distinct branch to a trio.
  const status=!missingSigns.length?'already-present':!unsettledPositions.length?'not-in-chart':
   missingSigns.length>unsettledPositions.length?'too-few-open-positions':'unresolved';
  return {status,
   knownSigns:signs.filter(sign=>known.has(sign)),missingSigns,unsettledPositions};
 };
 return [...groups.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([,group])=>{
  const {id,label,signs,found}=group;
  const result={id,label,signs,a:inChart(signs,first),b:inChart(signs,second),
   directions:Object.fromEntries(directions.map(([direction,entry])=>[
    direction,found[direction]?'found':entry.coverage.status==='fully-checked'?'not-found':'unresolved',
   ]))};
  const needsDirection=Object.values(result.directions).includes('unresolved');
  const modeled={};
  for(const person of ['a','b']){
   if(result[person].status!=='unresolved'&&!needsDirection)continue;
   modeled[person]=domain(person,signs);
   if(result[person].status==='unresolved'&&modeled[person])
    result[person].clockPossibility=classify(modeled[person].map(value=>value===7));
  }
  if(needsDirection&&modeled.a&&modeled.b){
   const directionPossibilities={};
   for(const [key,base,other] of [['aWithB','a','b'],['bWithA','b','a']]){
    if(result.directions[key]==='unresolved')
     directionPossibilities[key]=classify(modeled[base].flatMap(x=>modeled[other].map(y=>supportsDirection(x,y))));
   }
   result.directionPossibilities=directionPossibilities;
  }
  return result;
 });
}

/** Keep the named branch pattern distinct from a match between two hidden slots. */
function hiddenSlotsAcrossCharts(pairs){
 const findings=[],unsettled=[];
 let checked=0;
 for(const {aPosition,bPosition,branch} of pairs){
  const {left,right,leftStatus,rightStatus}=branch;
  if(branch.status==='withheld'){unsettled.push({aPosition,bPosition,leftStatus,rightStatus});continue;}
  checked++;
  const catalogued=natalInteractionRulesFor('branch',left,right).some(rule=>rule.id==='hidden-combination');
  const evidence=hiddenCombinationEvidence([{position:aPosition,sign:left},{position:bPosition,sign:right}]);
  if(!catalogued&&!evidence.length)continue;
  const status=catalogued?(evidence.length?'catalog-and-slots':'catalog-only'):'slots-only';
  findings.push({aPosition,bPosition,branches:[left,right],status,evidence});
 }
 const total=pairs.length;
 return {profile:'jeong-cross-chart-hidden-stems@1',profiles:{branches:NATAL_INTERACTION_PROFILE,slots:HIDDEN_STEM_PROFILE},
  coverage:{checked,total,unchecked:total-checked},findings,unsettled};
}

/** Account for each position pair once, separately from temperature and rule counts. */
function pairCoverage(pairs){
 const categories={'checked-match':[],'checked-no-match':[],partial:[],unchecked:[]};
 for(const {aPosition:a,bPosition:b,stem,branch} of pairs){
  const axes={stem:stem.status,branch:branch.status};
  const states=Object.values(axes),known=states.filter(state=>state!=='withheld').length;
  const lane=known===0?'unchecked':known===1?'partial':
   states.includes('matched')?'checked-match':'checked-no-match';
  categories[lane].push({a,b,axes});
 }
 return {total:pairs.length,categories};
}
export const RELATIONSHIP_PAIR_POSSIBILITY_PROFILE='jeong-conditional-structural-pair@2';
const pairPositions=['year','month','day','hour'];
const pairAxes=['stem','branch'];

function confirmedSigns(row){
 return Object.fromEntries(pairAxes.map(axis=>[axis,row[axis]?.[axis]??null]));
}

function consistentClockCharts(birth,reading,chartId,blockers){
 const clocks=natalClockCoverageFor(birth).charts;
 const anchors=reading.positions.map(p=>[p.position,confirmedSigns(p)]);
 // Do not reinterpret a confirmed sign using another clock convention.
 const changed=anchors.flatMap(([position,signs])=>pairAxes
  .filter(axis=>signs[axis]&&clocks.some(record=>record[position]?.[axis]!==signs[axis]))
  .map(axis=>({position,axis})));
 if(!clocks.length||changed.length){
  blockers.push({chart:chartId,reason:clocks.length?'confirmed-signs-would-change':'no-supported-clock',
   clockBasis:reading.clock?.birthLongitude!=null?'mean-solar':'civil',changed});
  return null;
 }
 return clocks;
}

function possibleFullPositions(birth,reading,position,chartId,blockers){
 const current=confirmedSigns(reading.positions.find(p=>p.position===position));
 if(current.stem&&current.branch)return [current];
 const clocks=consistentClockCharts(birth,reading,chartId,blockers);
 if(!clocks)return null;
 const unique=new Map();
 for(const record of clocks){
  const candidate=record[position];
  if(!candidate?.stem||!candidate?.branch)return null;
  unique.set(JSON.stringify([candidate.stem,candidate.branch]),candidate);
 }
 return [...unique.values()];
}

export const RELATIONSHIP_JOINT_CUE_PROFILE='jeong-conditional-joint-cue-counts@1';

function fullChartCandidates(birth,reading,chartId,blockers){
 const known=reading.positions.map(row=>({position:row.position,...confirmedSigns(row)}));
 const complete=signs=>pairAxes.every(axis=>signs[axis]);
 const charts=known.every(complete)?[known]:consistentClockCharts(birth,reading,chartId,blockers)?.map(record=>
  pairPositions.map(position=>({position,stem:record[position]?.stem,branch:record[position]?.branch})));
 if(!charts?.length||charts.some(rows=>!rows.every(complete)))return null;
 return charts.map(rows=>rows.map(({position,stem,branch})=>({position,stem:{stem},branch:{branch},
  stemStatus:'known',branchStatus:'known'})));
}

/**
 * Feasible extra locations for one exact natal cue, conditioned on the same confirmed anchor.
 * This reports sets from whole clock candidates, never frequencies or a selected birth time.
 */
export function relationshipNatalCuePossibilities(birth,{position,axis,sign,counterpart,ruleId}={}){
 if(!pairPositions.includes(position)||!pairAxes.includes(axis)||
    !natalInteractionRulesFor(axis,sign,counterpart).some(row=>row.id===ruleId&&row.category==='structural-relation')){
  throw RangeError('Choose a supported structural rule at a natal stem or branch.');
 }
 const reading=relationshipChart(birth);
 const known=reading.positions.map(row=>[row.position,confirmedSigns(row)[axis]]);
 const selected=known.find(([key])=>key===position)?.[1];
 const verified=known.filter(([key,seen])=>key!==position&&seen===counterpart).map(([key])=>key);
 const unchecked=known.filter(([key,seen])=>key!==position&&!seen).map(([key])=>key);
 const base={position,axis,sign,counterpart,ruleId,verified,unchecked,additional:[],blockers:[]};
 if(selected!==sign)return {...base,status:'anchor-not-confirmed',verified:[]};
 if(!unchecked.length)return {...base,status:'confirmed'};
 const blockers=[];
 const clocks=consistentClockCharts(birth,reading,'natal',blockers);
 if(!clocks?.length)return {...base,status:'withheld',blockers};
 const distinct=new Map();
 for(const candidate of clocks){
  const positions=unchecked.filter(key=>candidate[key]?.[axis]===counterpart);
  distinct.set(JSON.stringify(positions),positions);
 }
 const additional=[...distinct.values()].sort((a,b)=>a.length-b.length||a.join(',').localeCompare(b.join(',')));
 return {...base,status:'conditional',additional};
}

/** Whole chart pairs give jointly attainable counts, not weights or probabilities. */
export function relationshipCuePossibilities(birthA,birthB,{includeExamples=false,includeAlternateLocations=false,includeAlternateRules=false,includeOtherRulePairs=false,includeSameRuleSignPairs=false}={}){
 const left=relationshipChart(birthA),right=relationshipChart(birthB);
 const base={profile:RELATIONSHIP_JOINT_CUE_PROFILE,ruleProfile:NATAL_INTERACTION_PROFILE};
 if(left.clock?.status==='resolved'&&right.clock?.status==='resolved'){
  return {...base,status:'already-checked',outcomes:[]};
 }
 const blockers=[];
 const a=fullChartCandidates(birthA,left,'A',blockers),b=fullChartCandidates(birthB,right,'B',blockers);
 if(!a||!b)return {...base,status:'clock-coverage-unavailable',outcomes:[],blockers};
 const outcomes=new Map();
 const examples=includeExamples?new Map():null;
 const present=rows=>rows.map(({position,stem,branch})=>({position,stem:stem.stem,branch:branch.branch}));
 const signature=rows=>rows.map(({stem,branch})=>stem.stem+' '+branch.branch).join('/');
 const compareLocations=includeExamples&&includeAlternateLocations;
 const compareRules=includeExamples&&(includeAlternateRules||includeOtherRulePairs);
 const compareSigns=includeExamples&&includeSameRuleSignPairs;
 const recordRuleIds=compareRules||compareSigns;
 const sameLocationExamples=compareRules?new Map():null;
 const sameRuleExamples=compareSigns?new Map():null;
 const order=examples?new Map([...a,...b].map(rows=>[rows,signature(rows)])):null;
 const comparePairKeys=(u,v)=>u.pairKey<v.pairKey?-1:u.pairKey>v.pairKey?1:0;
 const cache=new Map();
 const cueAt=(x,y,axis)=>{
  const key=axis+':'+x[axis][axis]+':'+y[axis][axis];
  let flags=cache.get(key);
  if(flags===undefined){
   const rules=visiblePart(x,y,axis).structural;
   const count=relationshipCueFlags(rules);
   flags={count,ruleIds:recordRuleIds?rules.filter(rule=>relationshipCueFlags([rule]))
    .map(rule=>rule.id).sort().join(','):''};
   cache.set(key,flags);
  }
  return flags;
 };
 for(const x of a)for(const y of b){
  // Count each position/axis once. Detailed cue traces are needed only for the confirmed reading.
  const tuple={warmth:0,adjustment:0,both:0};
  let locations='',ruleIds='',signTrace='';
  for(const first of x)for(const second of y)for(const axis of pairAxes){
   const {count:flags,ruleIds:cellRules}=cueAt(first,second,axis);
   if(compareLocations||recordRuleIds)locations+=flags;
   if(recordRuleIds)ruleIds+=cellRules+'|';
   // Ignore changed signs at positions where neither check contributes.
   if(compareSigns&&flags)signTrace+=first[axis][axis]+'/'+second[axis][axis]+'|';
   if(flags&1)tuple.warmth++;
   if(flags&2)tuple.adjustment++;
   if(flags===3)tuple.both++;
  }
  const key=JSON.stringify(tuple);
  outcomes.set(key,tuple);
  if(examples){
   const pairKey=[order.get(x),order.get(y)].sort().join(' | ');
   const candidate={pairKey,a:x,b:y,locations,ruleIds,signTrace};
   if(compareSigns){
    const byRule=sameRuleExamples.get(key)??new Map();
    const bucket=JSON.stringify([locations,ruleIds]);
    const best=byRule.get(bucket)??[];
    const prior=best.findIndex(row=>row.signTrace===signTrace);
    if(prior<0)best.push(candidate);
    else if(pairKey<best[prior].pairKey)best[prior]=candidate;
    best.sort(comparePairKeys);
    byRule.set(bucket,best.slice(0,2));
    sameRuleExamples.set(key,byRule);
   }
   if(compareRules){
    const byLocation=sameLocationExamples.get(key)??new Map();
    const best=byLocation.get(locations)??[];
    const prior=best.findIndex(row=>row.ruleIds===ruleIds);
    if(prior<0)best.push(candidate);
    else if(pairKey<best[prior].pairKey)best[prior]=candidate;
    best.sort(comparePairKeys);
    // Only the smallest two distinct rule sets can be needed for the contrast.
    byLocation.set(locations,best.slice(0,2));
    sameLocationExamples.set(key,byLocation);
   }
   const current=examples.get(key);
   if(!current)examples.set(key,{primary:candidate,alternate:null});
   else if(current.primary.pairKey>pairKey){
    if(compareLocations&&current.primary.locations!==locations)current.alternate=current.primary;
    current.primary=candidate;
   }else if(compareLocations&&current.primary.locations!==locations&&
    (!current.alternate||current.alternate.pairKey>pairKey))current.alternate=candidate;
  }
 }
 const sorted=[...outcomes.values()].sort((a,b)=>a.warmth-b.warmth||a.adjustment-b.adjustment||a.both-b.both);
 const rulePairs=compareRules?sorted.map(tuple=>{
  const key=JSON.stringify(tuple),primary=examples.get(key).primary,buckets=sameLocationExamples.get(key);
  const relative=buckets.get(primary.locations).find(row=>row.ruleIds!==primary.ruleIds);
  // A count can still admit a same-location contrast outside the first example's footprint.
  if(relative||!includeOtherRulePairs)return {relative,other:null};
  const other=[...buckets.values()].filter(list=>list.length===2)
   .sort((one,two)=>comparePairKeys(one[0],two[0])||comparePairKeys(one[1],two[1]))[0]??null;
  return {relative,other};
 }):[];
 const presentPair=({a,b})=>({a:present(a),b:present(b)});
 return {...base,status:sorted.length===1?'same-counts-for-all':'multiple-counts',outcomes:sorted,
  ...(examples?{examples:sorted.map(tuple=>{
   const {a,b}=examples.get(JSON.stringify(tuple)).primary;
   return {a:present(a),b:present(b)};
  })}:{}),
  ...(includeExamples&&includeAlternateRules?{alternateRules:rulePairs.map(({relative})=>relative?presentPair(relative):null)}:{}),
  ...(includeExamples&&includeOtherRulePairs?{otherRulePairs:rulePairs.map(({other})=>other?other.map(presentPair):null)}:{}),
  ...(compareSigns?{sameRuleSignPairs:sorted.map(tuple=>{
   const key=JSON.stringify(tuple),primary=examples.get(key).primary,buckets=sameRuleExamples.get(key);
   const sameRule=buckets.get(JSON.stringify([primary.locations,primary.ruleIds]));
   const other=sameRule.find(row=>row.signTrace!==primary.signTrace);
   if(other)return {usesPrimary:true,first:presentPair(primary),second:presentPair(other)};
   const alternative=[...buckets.values()].filter(x=>x.length===2)
    .sort((one,two)=>comparePairKeys(one[0],two[0])||comparePairKeys(one[1],two[1]))[0];
   return alternative?{usesPrimary:false,first:presentPair(alternative[0]),second:presentPair(alternative[1])}:null;
  })}:{}),
  ...(compareLocations?{alternateLocations:sorted.map(tuple=>{
   const alternate=examples.get(JSON.stringify(tuple)).alternate;
   return alternate?{a:present(alternate.a),b:present(alternate.b)}:null;
  })}:{})};
}

/** Replay the individual checks behind one opt-in example, not the original confirmed comparison. */
export function relationshipCueExampleLocations(example){
 const ordered=rows=>{
  if(!Array.isArray(rows)||rows.length!==pairPositions.length)throw RangeError('Supply four positions per example chart.');
  return pairPositions.map(position=>{
   const row=rows.find(entry=>entry?.position===position);
   if(!row||typeof row.stem!=='string'||!row.stem||typeof row.branch!=='string'||!row.branch)
    throw RangeError('Supply both signs at each example position.');
   return row;
  });
 };
 const a=ordered(example?.a),b=ordered(example?.b);
 return a.flatMap(left=>b.flatMap(right=>pairAxes.flatMap(axis=>{
  const leftSign=left[axis],rightSign=right[axis];
  const rules=natalInteractionRulesFor(axis,leftSign,rightSign)
   .filter(rule=>rule.category==='structural-relation'&&rule.id!=='hidden-combination');
  const flags=relationshipCueFlags(rules);
  if(!flags)return [];
  const names=lane=>rules.filter(rule=>relationshipCueFlags([rule])===lane).map(({id,label})=>({id,label}));
  return [{aPosition:left.position,bPosition:right.position,axis,leftSign,rightSign,
   warmth:names(1),adjustment:names(2),track:flags===3?'both':flags===1?'warmth':'adjustment'}];
 })));
}

/** Compare one missing visible pair without assigning a clock, score or temperature. */
export function relationshipPairPossibilities(birthA,birthB,{aPosition,bPosition}={}){
 if(!pairPositions.includes(aPosition)||!pairPositions.includes(bPosition)){
  throw RangeError('Choose a supported position from each chart.');
 }
 const left=relationshipChart(birthA),right=relationshipChart(birthB);
 const first=left.positions.find(p=>p.position===aPosition),second=right.positions.find(p=>p.position===bPosition);
 const existing=Object.fromEntries(pairAxes.map(axis=>[axis,visiblePart(first,second,axis).status]));
 const base={profile:RELATIONSHIP_PAIR_POSSIBILITY_PROFILE,ruleProfile:NATAL_INTERACTION_PROFILE,aPosition,bPosition,existing};
 if(pairAxes.every(axis=>existing[axis]!=='withheld'))return {...base,status:'already-checked',outcomes:[]};
 const blockers=[];
 const a=possibleFullPositions(birthA,left,aPosition,'A',blockers),b=possibleFullPositions(birthB,right,bPosition,'B',blockers);
 if(!a||!b)return {...base,status:'clock-coverage-unavailable',outcomes:[],blockers};
 const results=new Map();
 for(const x of a)for(const y of b){
  // Both axes use the same candidate position from each chart, not independent signs.
  const result=Object.fromEntries(pairAxes.map(axis=>[axis,natalInteractionRulesFor(axis,x[axis],y[axis])
   .filter(rule=>rule.category==='structural-relation'&&rule.id!=='hidden-combination')
   .map(({id,label})=>({id,label})).sort((u,v)=>u.id.localeCompare(v.id))]));
  const key=JSON.stringify(pairAxes.map(axis=>result[axis].map(rule=>rule.id)));
  // Both lists contain unique full sign pairs, not samples weighted by clock duration.
  const example={a:{stem:x.stem,branch:x.branch},b:{stem:y.stem,branch:y.branch}};
  const pattern=results.get(key);
  if(!pattern)results.set(key,{result,example,another:null});
  else if(!pattern.another)pattern.another=example;
 }
 const patterns=[...results.entries()].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([,pattern])=>pattern);
 const outcomes=patterns.map(({result})=>result),examples=patterns.map(({example})=>example);
 const otherExamples=patterns.map(({another})=>another);
 const ruleCoverage=Object.fromEntries(pairAxes.map(axis=>{
  const rules=new Map();
  for(const pattern of outcomes)for(const rule of pattern[axis]){
   const entry=rules.get(rule.id)??{...rule,patterns:0};
   entry.patterns++;rules.set(rule.id,entry);
  }
  return [axis,{
   every:[...rules.values()].filter(rule=>rule.patterns===outcomes.length),
   some:[...rules.values()].filter(rule=>rule.patterns<outcomes.length),
  }];
 }));
 return {...base,status:outcomes.length===1?'same-pattern-for-all':'multiple-patterns',outcomes,examples,otherExamples,ruleCoverage};
}

/** Replay both role slots of one whole target pillar without choosing either clock. */
export function relationshipConditionalRoles(birthA,birthB,{direction,position}={}){
 if(!['aFromB','bFromA'].includes(direction)||!pairPositions.includes(position))throw RangeError('Choose a supported role direction and target position.');
 const reversed=direction==='bFromA';
 const sourceBirth=reversed?birthB:birthA,targetBirth=reversed?birthA:birthB;
 const source=relationshipChart(sourceBirth),target=relationshipChart(targetBirth);
 const day=source.positions.find(row=>row.position==='day'),pos=target.positions.find(row=>row.position===position);
 const known=rolesFromDayTo(day,pos);
 const base={profile:'jeong-conditional-ten-gods@1',direction,position,known};
 if(known.status==='derived'&&known.principal.status==='derived')return {...base,status:'already-checked',examples:[]};
 const blockers=[];
 const clockAnchors=known.anchor?[known.anchor]:consistentClockCharts(sourceBirth,source,reversed?'B':'A',blockers)?.map(x=>x.day?.stem);
 const targets=possibleFullPositions(targetBirth,target,position,reversed?'A':'B',blockers);
 if(!clockAnchors?.length||clockAnchors.some(x=>!x)||!targets?.length)return {...base,status:'clock-coverage-unavailable',examples:[],blockers};
 const anchors=[...new Set(clockAnchors)];
 const examples=new Map();
 for(const anchor of anchors)for(const {stem,branch} of targets){
  const visible=tenGodFor(anchor,stem);
  const principal=hiddenStemsFor(branch).find(entry=>entry.role==='principal')?.stem;
  const hidden=principal?tenGodFor(anchor,principal):null;
  const key=JSON.stringify([anchor,stem,branch,principal]);
  if(!examples.has(key))examples.set(key,{anchor,stem,branch,principal,visible,hidden});
 }
 const results=[...examples.values()];
 const labels=new Set(results.map(x=>JSON.stringify([x.visible.id,x.hidden?.id])));
 return {...base,status:labels.size===1?'same-roles-across-supported-signs':'different-supported-roles',examples:results};
}

/** Keep the exact rule and unordered sign pair together. The same structural
 * match may already belong to either birth chart, or be observable only across
 * the two charts. Unchecked birth signs are not evidence of novelty. */
function possibleNatalPair(group,pillars){
 const same=(a,b)=>a===group.signs[0]&&b===group.signs[1]||b===group.signs[0]&&a===group.signs[1];
 const positions=Object.entries(pillars);
 const matched=[];
 for(let i=0;i<positions.length;i++)for(let j=i+1;j<positions.length;j++){
  const [left,a]=positions[i],[right,b]=positions[j];
  if(same(a[group.axis],b[group.axis]))matched.push([left,right]);
 }
 return matched;
}

function compatibleOriginClocks(input,chart,person,clocks){
 if(input.birthTime)return null;
 if(clocks.has(person))return clocks.get(person);
 const modeled=natalClockCoverageFor(input);
 const verified=modeled.charts.length&&modeled.charts.every(candidate=>chart.positions.every(({position,stem,branch})=>
  candidate[position]&&(!stem||candidate[position].stem===stem.stem)&&(!branch||candidate[position].branch===branch.branch)));
 const result=verified?modeled:null;
 clocks.set(person,result);
 return result;
}

function relationshipPairOrigins(pairs,first,second,birthInputs,clocks,family='structural'){
 const key=(axis,id,signs)=>JSON.stringify([axis,id,[...signs].sort()]);
 const charts={a:first,b:second};
 const indexes=Object.fromEntries(Object.entries(charts).map(([person,chart])=>{
  const byRule=new Map();
  for(const row of family==='symbolic'?chart.natalMarkers:chart.natalContext.checked){
   if(row.participants.length!==2)continue;
   const id=key(row.kind,row.id,row.participants.map(item=>item.sign));
   const refs=byRule.get(id)??[];
   refs.push(row.participants.map(({position,sign})=>({position,sign})));byRule.set(id,refs);
  }
  return [person,byRule];
 }));
 const groups=new Map();
 const chartsByPerson={a:first,b:second};
 function withPossibleClocks(person,group){
  const modeled=compatibleOriginClocks(birthInputs[person],chartsByPerson[person],person,clocks);
  if(!modeled)return null;
  const {charts,clockBasis}=modeled;
  const supported=charts.flatMap(candidate=>{
   const positions=possibleNatalPair(group,candidate);
   const pillars=Object.fromEntries(Object.entries(candidate).map(([position,pillar])=>[position,pillar.pillar]));
   return positions.length?[{pillars,positions}]:[];
  });
  return {status:supported.length===charts.length?'all-modeled-charts':supported.length?'some-modeled-charts':'no-modeled-chart',
   clockBasis,candidateCharts:charts.length,supported};
 }
 for(const {aPosition,bPosition,...pair} of pairs)for(const axis of pairAxes){
  const {left,right,structural}=pair[axis];
  for(const rule of family==='symbolic'?pair[axis].symbolic:structural){
   const signs=[left,right].sort(),id=key(axis,rule.id,signs);
   const group=groups.get(id)??{axis,id:rule.id,label:rule.label,signs,cross:[]};
   group.cross.push({a:{position:aPosition,sign:left},b:{position:bPosition,sign:right}});groups.set(id,group);
  }
 }
 return [...groups.entries()].map(([id,group])=>{
  const natal=Object.fromEntries(Object.entries(charts).map(([person,chart])=>{
   const positions=indexes[person].get(id)??[];
   const unchecked=chart.positions.filter(position=>!position[group.axis]?.[group.axis]).map(position=>position.position);
   const possibility=positions.length||!unchecked.length?null:withPossibleClocks(person,group);
   return [person,{status:positions.length?'observed':unchecked.length?'unchecked':'not-observed',positions,unchecked,possibility}];
  }));
  const known=['a','b'].filter(person=>natal[person].status==='observed');
  const complete=Object.values(natal).every(value=>value.status!=='unchecked');
  const status=known.length===2?'already-in-both':known.length?'already-in-'+known[0]:
   complete?'cross-chart-only':'natal-origin-unresolved';
  return {...group,natal,status};
 });
}

/** Intersect complete feasible birth-chart signatures on each side.
 * Matching an Hour Pillar label alone does not prove the same birth chart. */
export function compareConditionalPairOrigins(groups,first,second){
 const same=(a,b)=>a.axis===b.axis&&a.id===b.id&&a.signs.join('/')===b.signs.join('/');
 if(!groups?.includes(first)||!groups.includes(second)||same(first,second))return null;
 const signature=pillars=>['year','month','day','hour'].map(key=>pillars[key]).join('|');
 return Object.fromEntries(['a','b'].map(person=>{
  const left=first.natal[person],right=second.natal[person];
  const a=left.possibility,b=right.possibility;
  const notCompared={status:'not-compared',witnesses:[]};
  const absent={status:'one-pair-not-modeled',witnesses:[]};
  if(!a||!b){
   const modeled=a??b,known=a?right:left,knownGroup=a?second:first;
   if(!modeled||known.status!=='observed'||!known.positions.length)return [person,notCompared];
   if(!modeled.supported.length)return [person,absent];
   // A confirmed pair constrains no extra clock choice. Reuse only whole
   // supported charts from the conditional pair and verify the known signs
   // at their exact positions before treating either one as a witness.
   const confirmed=known.positions.map(pair=>pair.map(({position})=>position));
   for(const {pillars} of modeled.supported)for(const pair of known.positions){
    if(pair.some(({position,sign})=>pillars[position]?.split(' ')[knownGroup.axis==='stem'?0:1]!==sign))
     return [person,notCompared];
   }
   const witnesses=modeled.supported.map(({pillars,positions})=>({pillars,
    firstPositions:a?positions:confirmed,secondPositions:a?confirmed:positions}));
   return [person,{status:'shared-natal-candidate',clockBasis:modeled.clockBasis,witnesses,
    confirmedPair:a?'second':'first'}];
  }
  if(a.clockBasis!==b.clockBasis||a.candidateCharts!==b.candidateCharts)return [person,notCompared];
  if(!a.supported.length||!b.supported.length)return [person,absent];
  const byChart=new Map(b.supported.map(row=>[signature(row.pillars),row]));
  const witnesses=a.supported.flatMap(row=>{
   const other=byChart.get(signature(row.pillars));
   return other?[{pillars:row.pillars,firstPositions:row.positions,secondPositions:other.positions}]:[];
  });
  return [person,{status:witnesses.length?'shared-natal-candidate':'separate-natal-candidates',
   clockBasis:a.clockBasis,witnesses}];
 }));
}

function relationshipVisiblePairs(a,b){
 return a.flatMap(first=>b.map(second=>({
  aPosition:first.position,bPosition:second.position,
  stem:visiblePart(first,second,'stem'),branch:visiblePart(first,second,'branch'),
 })));
}

/** Compare confirmed visible signs from two charts; reflection prompts never alter the rules. */
export function analyzeRelationship(birthA,birthB,lens='communication'){
 if(!Object.hasOwn(lenses,lens))throw RangeError('Choose a supported relationship context.');
 const first=relationshipChart(birthA),second=relationshipChart(birthB);
 const a=first.positions,b=second.positions;
 const dayA=a.find(p=>p.position==='day'),dayB=b.find(p=>p.position==='day');
 const rolePositions={aFromB:directionalRoles(dayA,b),bFromA:directionalRoles(dayB,a)};
 const pairs=relationshipVisiblePairs(a,b);
 const aWithB=crossChartBranchGroups(a,b),bWithA=crossChartBranchGroups(b,a),clocks=new Map(),birthInputs={a:birthA,b:birthB};
 const rootExposure=crossNatalRootExposure(first.rootExposure,second.rootExposure);
 const branchGroups={aWithB,bWithA,origins:compareBranchGroupOrigins(first,second,aWithB,bWithA,birthInputs,clocks)};
 const branchGroupGrounding=relationshipGroupGrounding({rootExposure,branchGroups});
 const solarMinuteBoundaries={a:birthSolarMinuteBoundary(first.clock),b:birthSolarMinuteBoundary(second.clock)};
 const charts={a:first,b:second};
 // Use the very same whole-chart domain as the existing origin checks;
 // never form a product of independent per-group possible hours.
 const jointGroupOrigins=jointRelationshipGroupOrigins({rootExposure,branchGroups,branchGroupGrounding,solarMinuteBoundaries},
  person=>compatibleOriginClocks(birthInputs[person],charts[person],person,clocks));
 return {profile:RELATIONSHIP_PROFILE,profiles:{pairs:NATAL_INTERACTION_PROFILE,roles:TEN_GODS_PROFILE},
  solarMinuteBoundaries,
  reflection:{id:lens,...lenses[lens]},climateContext:relationshipClimateContextFor(first.climate,second.climate,rolePositions),balanceContext:relationshipBalanceContextFor(first.balance,second.balance,first.climate,second.climate,rolePositions),rootExposure,questionEvidence:relationshipQuestionEvidence(pairs,lens,rolePositions,{a:relationshipNatalRoleRoster(a),b:relationshipNatalRoleRoster(b)}),roles:{aFromB:rolePositions.aFromB.day,bFromA:rolePositions.bFromA.day},rolePositions,birthClocks:{a:first.clock,b:second.clock},natalContext:{a:first.natalContext,b:second.natalContext},coverage:pairCoverage(pairs),pairOrigins:relationshipPairOrigins(pairs,first,second,birthInputs,clocks),markerPairOrigins:relationshipPairOrigins(pairs,first,second,birthInputs,clocks,'symbolic'),temperature:relationshipTemperature(pairs),hiddenSlots:hiddenSlotsAcrossCharts(pairs),branchGroups,branchGroupGrounding,jointGroupOrigins,pairs};
}

export const RELATIONSHIP_TIMING_CONTEXT_PROFILE='jeong-relationship-timing-context@3';

const relationshipPeriodRules=(axis,natal,observed)=>natalInteractionRulesFor(axis,natal,observed)
 .filter(rule=>rule.category==='structural-relation'&&rule.id!=='hidden-combination');
function relationshipPeriodContext(axis,position,natal,other,ruleId,period){
 if(!period)return {position,natal,observed:null,status:'period-unavailable'};
 const observed=period.pillar[axis];
 const rules=relationshipPeriodRules(axis,natal,observed);
 const repeat=rules.some(rule=>rule.id===ruleId);
 const status=repeat?(observed===other?'same-sign-and-rule':'same-rule-different-sign'):
  rules.length?'different-rule':'no-supported-match';
 return {position,natal,observed,status,rules:rules.map(({id,label})=>({id,label}))};
}

// An explicit direction is independent for each person. No reference decade is
// substituted for a missing direction, an unconfirmed birth clock, or a date
// outside the person's modeled periods.
function prepareRelationshipDaeun(birth,requested){
 const birthRule=requested==='birth-rule';
 let direction=birthRule?null:requested||null, basis=null;
 const detail=()=>basis?{directionBasis:basis}:{};
 const withheld=status=>({status,direction,order:null,pillar:null,window:null,...detail()});
 if(!requested)return {at:()=>withheld('direction-not-selected')};
 const {birthDate,birthTime,zone,dayRule,fold,birthLongitude,daeunSex}=birth;
 if(!birthTime&&!birthRule)return {at:()=>withheld('birth-time-required')};
 if(birthRule)requireDaeunBirthRuleSex(daeunSex);
 const input={birthDate,birthTime,zone,dayRule,fold,birthLongitude};
 const reading=chart({...input,...(birthRule?{daeunSex}:{daeunDirection:requested})});
 if(birthRule){
  basis=daeunBirthRuleBasis(reading,daeunSex);
  direction=basis.direction;
  if(!direction)return {at:()=>withheld('birth-rule-unresolved')};
 }
 const birthUtc=Date.parse(reading.birthClock?.utc);
 if(!Number.isFinite(birthUtc))return {at:()=>withheld('birth-time-required')};
 const at=utc=>{
  const age=(Date.parse(utc)-birthUtc)/DAEUN_ELAPSED_YEAR_MS;
  if(age<0)return withheld('before-birth');
  const period=daeunPeriodAtInstant(reading.daeun,birthUtc,Date.parse(utc));
  return period.status==='active'?
   {...period,direction,window:modeledDaeunCalendarWindow(period,birthUtc,Date.parse(reading.daeun?.boundary?.utc)),...detail()}:withheld(period.status);
 };
 const windows=()=> (reading.daeun?.periods??[]).map((period,index,periods)=>{
  const window=modeledDaeunCalendarWindow({status:'active',order:period.order,startAgeYears:period.startsAtAgeYears,
   endAgeYearsExclusive:periods[index+1]?.startsAtAgeYears??periods[0].startsAtAgeYears+10*periods.length},birthUtc,Date.parse(reading.daeun?.boundary?.utc));
  return {order:period.order,pillar:period.pillar?.pillar??null,start:window?.startUtc,end:window?.endExclusiveUtc};
 });
 return {at,windows};
}


/** Group repeats at one birth position by observed sign, without counting a
 * sign again because it appeared at more than one timing scale. */
function relationshipTimingCueCoverage(layers,person){
 const grouped=new Map(),checked=[],withheld=[],notRequested=[];
 for(const level of ['daeun','seun','wolun','ilun']){
  const layer=layers[level],row=layer?.[person];
  if(!layer||(level==='daeun'&&layer.periods?.[person]?.status==='direction-not-selected')){
   notRequested.push(level);continue;
  }
  if(!row||row.status==='period-unavailable'){withheld.push(level);continue;}
  checked.push(level);
  if(row.status!=='same-sign-and-rule'&&row.status!=='same-rule-different-sign')continue;
  const key=row.observed;
  const group=grouped.get(key)??{observed:row.observed,match:row.status,levels:[]};
  group.levels.push(level);
  grouped.set(key,group);
 }
 const groups=[...grouped.values()];
 const exact=groups.filter(g=>g.match==='same-sign-and-rule');
 const alternateSign=groups.filter(g=>g.match==='same-rule-different-sign');
 return {checked,withheld,notRequested,exact,alternateSign,exactCoverage:exact.length?'confirmed':
  !checked.length?'withheld':withheld.length?'not-seen-in-partial-coverage':'not-seen-in-checked-levels'};
}


/** Compare the role of the other chart's actual cue sign with the role of
 * the observed timing sign, from one person's own confirmed Day Stem.
 * Sharing a Ten God does not make two different branch signs an exact match.
 */
function relationshipObservedCueRoles(axis,original,observed){
 const anchor=original?.anchor??null;
 const role=axis==='stem'?original?.role:original?.principal?.role;
 const base={anchor,slot:axis==='stem'?'visible':'principal',originalRole:role?.id??null};
 if(!anchor||!role)return {...base,status:'birth-role-unavailable',observedRole:null};
 if(!observed?.observed)return {...base,status:'period-unavailable',observedRole:null};
 const stem=axis==='stem'?observed.observed:hiddenStemsFor(observed.observed).find(x=>x.role==='principal')?.stem;
 if(!stem)return {...base,status:'period-role-unavailable',observedRole:null};
 const current=tenGodFor(anchor,stem);
 const status=role.id===current.id?'same-ten-god':role.relation===current.relation?'same-phase-direction':'different-phase-direction';
 return {...base,status,originalStem:role.target.stem,observedStem:stem,
  originalRelation:role.relation,observedRelation:current.relation,observedRole:current.id};
}

/** Compare role labels while retaining the two independent natal anchors. */
function observedRolesBetweenPeople({a,b}){
 const basis=row=>({anchor:row.anchor,stem:row.observedStem??null,
  role:row.observedRole,relation:row.observedRelation??null,availability:row.status});
 const left=basis(a),right=basis(b);
 const status=!left.role||!right.role?'withheld':
  left.role===right.role?(left.anchor===right.anchor&&left.stem===right.stem?'same-role-same-basis':'same-role-different-basis'):
  left.relation===right.relation?'same-relation-different-role':'different-relation';
 return {slot:a.slot,status,a:left,b:right};
}

const observationScales=['daeun','seun','wolun','ilun'];

function relationshipExactScaleAlignment(coverage){
 const a=coverage.a.exact.flatMap(entry=>entry.levels);
 const b=coverage.b.exact.flatMap(entry=>entry.levels);
 const aLevels=observationScales.filter(level=>a.includes(level));
 const bLevels=observationScales.filter(level=>b.includes(level));
 const shared=aLevels.filter(level=>bLevels.includes(level));
 const missing=side=>observationScales.filter(level=>coverage[side].withheld.includes(level)||coverage[side].notRequested.includes(level));
 const missingA=missing('a'),missingB=missing('b');
 const checked=aLevels.length&&bLevels.length?shared.length?'same-period-level':'different-checked-levels':
  aLevels.length||bLevels.length?'one-side-in-checked-periods':'neither-side-in-checked-periods';
 return {checked,coverage:missingA.length||missingB.length?'partial':'all-periods-checked',shared,
  a:{levels:aLevels,missing:missingA},b:{levels:bLevels,missing:missingB}};
}

function prepareRelationshipTiming(birthA,birthB,{aPosition,bPosition,axis,ruleId,daeunDirections}={}){
 const aDirection=daeunDirections?.a??'',bDirection=daeunDirections?.b??'';
 if (![aDirection,bDirection].every(direction=>['','forward','reverse','birth-rule'].includes(direction)))throw RangeError('Choose a valid Daeun direction for each chart.');
 const positions=['year','month','day','hour'];
 if(!positions.includes(aPosition)||!positions.includes(bPosition)||!['stem','branch'].includes(axis)||
  typeof ruleId!=='string'||!ruleId)throw RangeError('Select a rule and its two birth positions.');
 const identity={aPosition,bPosition,axis,ruleId};
 const profile=RELATIONSHIP_TIMING_CONTEXT_PROFILE;
 const analysis=analyzeRelationship(birthA,birthB);
 const cross=analysis.pairs.find(row=>row.aPosition===aPosition&&row.bPosition===bPosition)[axis];
 const cue={...identity,aSign:cross.left,bSign:cross.right};
 const withheld=cross.status==='withheld'?'birth-sign-unresolved':
  !cross.structural.some(row=>row.id===ruleId)?'no-confirmed-cross-cue':null;
 let decades;
 const getDecades=()=>decades??={a:prepareRelationshipDaeun(birthA,aDirection),b:prepareRelationshipDaeun(birthB,bDirection)};
 return {profile,cue,withheld,analysis,cross,daeunDirections,getDecades};
}

/** Recheck a confirmed cross-chart cue against one shared observation clock,
 * separately at each person's own natal position. Never modify the natal result.
 */
export function relationshipTimingContext(birthA,birthB,{observation,...cue}={}){
 return evaluateRelationshipTiming(prepareRelationshipTiming(birthA,birthB,cue),observation);
}

function evaluateRelationshipTiming(prepared,observation){
 const {profile,cue,withheld,analysis,cross,daeunDirections,getDecades}=prepared;
 const {aPosition,bPosition,axis,ruleId}=cue;
 if(withheld)return {profile,cue,status:withheld,observation:null,layers:null};
 if(!observation?.date||!observation.zone)throw RangeError('Choose an observation date and time zone.');
 const dayRule=observation.dayRule??'midnight';
 const timing=timingAt({...observation,dayRule,allowPartialSolarRange:true});
 const layers=Object.fromEntries(['seun','wolun','ilun'].map(level=>[
  level,{pillar:timing[level]?.pillar.pillar??null,
   a:relationshipPeriodContext(axis,aPosition,cross.left,cross.right,ruleId,timing[level]),
   b:relationshipPeriodContext(axis,bPosition,cross.right,cross.left,ruleId,timing[level])},
 ]));
 if(daeunDirections){
  const models=getDecades();
  const a=models.a.at(timing.observationUtc);
  const b=models.b.at(timing.observationUtc);
  const meta=({status,direction,order,pillar,window,directionBasis})=>({status,direction,order,pillar:pillar?.pillar??null,window,
   ...(directionBasis?{directionBasis}:{})});
  layers.daeun={periods:{a:meta(a),b:meta(b)},
   a:relationshipPeriodContext(axis,aPosition,cross.left,cross.right,ruleId,a.pillar?a:null),
   b:relationshipPeriodContext(axis,bPosition,cross.right,cross.left,ruleId,b.pillar?b:null)};
 }
 const cueRoleTiming=Object.fromEntries(Object.entries(layers).map(([level,{a,b}])=>[level,{
  a:relationshipObservedCueRoles(axis,analysis.rolePositions.aFromB[bPosition],a),
  b:relationshipObservedCueRoles(axis,analysis.rolePositions.bFromA[aPosition],b),
 }]));
 const roleBetweenPeople=Object.fromEntries(Object.entries(cueRoleTiming).map(([level,roles])=>[level,observedRolesBetweenPeople(roles)]));
 const cueCoverage={a:relationshipTimingCueCoverage(layers,'a'),b:relationshipTimingCueCoverage(layers,'b')};
 return {profile,cue,status:'compared',observation:{utc:timing.observationUtc,zone:timing.zone,dayRule,timeMode:timing.timeMode},layers,cueRoleTiming,roleBetweenPeople,cueCoverage,exactScaleAlignment:relationshipExactScaleAlignment(cueCoverage)};
}


function compareObservedCueRoles(before,after){
 if(!before.anchor||!after.anchor||!before.observedRole||!after.observedRole)
  return {status:'withheld',before,after};
 if(before.anchor!==after.anchor||before.originalRole!==after.originalRole)
  return {status:'different-birth-basis',before,after};
 return {status:before.observedRole===after.observedRole?'same-ten-god':
  before.observedRelation===after.observedRelation?'same-phase-direction':'different-phase-direction',before,after};
}

function compareObservedRolesBetweenPeople(before,after){
 const checked=before.status!=='withheld'&&after.status!=='withheld';
 const evidence=row=>[row.anchor,row.stem,row.role,row.relation];
 // A comparison can be available for one chart even when the joint
 // relation is withheld. An unchecked side is not an unchanged side.
 const sideEvidence=Object.fromEntries(['a','b'].map(side=>{
  const left=before[side],right=after[side];
  const status=!left.role||!right.role?'unconfirmed':
   evidence(left).some((value,index)=>value!==evidence(right)[index])?'changed':'unchanged';
  return [side,status];
 }));
 const changedSides=['a','b'].filter(side=>sideEvidence[side]==='changed');
 const status=!checked?'withheld':before.status!==after.status?'pair-relation-changed':
  changedSides.length?'same-pair-relation-new-evidence':'same-pair-relation-and-evidence';
 return {status,changedSides,sideEvidence,before,after};
}

/** Endpoints must bracket an exact modeled boundary: the first instant is
 * excluded and a change at the later observation is included. */
function compareRelationshipDaeunBoundaries(before,after,firstUtc,secondUtc,models){
 const start=Date.parse(firstUtc),finish=Date.parse(secondUtc);
 const between=utc=>{const ts=Date.parse(utc);return ts>start&&ts<=finish;};
 const sides={},events=new Map();
 for(const person of ['a','b']){
  const left=before[person],right=after[person];
  const model={status:'withheld',first:left.status,later:right.status,orderSpan:null};
  const entry=(status,utc)=>{model.status=status;model.utc=utc;
   const check=events.get(utc)??{utc,changes:[]};
   check.changes.push({person,kind:status,earlier:left.pillar??null,later:right.pillar??null});
   events.set(utc,check);
  };
  if(left.direction&&left.direction===right.direction){
   if(left.status==='active'&&right.status==='active'){
    model.orderSpan=right.order-left.order;
    if(!model.orderSpan&&left.window?.startUtc===right.window?.startUtc)model.status='same-modeled-period';
    else if(model.orderSpan===1&&left.window?.endExclusiveUtc===right.window?.startUtc&&between(right.window.startUtc)){
     entry('changed-period',right.window.startUtc);
    }else if(model.orderSpan>1){
     model.status='multiple-periods-between';
     const sequence=(models[person].windows?.()??[]).filter(row=>row.order>=left.order&&row.order<=right.order);
     // Require one exact sequence with both endpoints and contiguous internal edges.
     const first=sequence[0],last=sequence.at(-1);
     const complete=sequence.length===model.orderSpan+1&&first?.pillar===left.pillar&&last?.pillar===right.pillar&&
      first.start===left.window?.startUtc&&last.start===right.window?.startUtc&&
      sequence.slice(1).every((row,i)=>row.pillar&&row.order===sequence[i].order+1&&row.start===sequence[i].end&&between(row.start));
     if(complete){
      model.status='verified-sequence-between';
      for(const [i,row] of sequence.slice(1).entries()){
       const check=events.get(row.start)??{utc:row.start,changes:[]};
       check.changes.push({person,kind:'changed-period',earlier:sequence[i].pillar,later:row.pillar});
       events.set(row.start,check);
      }
     }
    }
   }else if(['before-birth','before-first'].includes(left.status)&&right.status==='active'&&right.order===1&&between(right.window?.startUtc)){
    entry('entered-coverage',right.window.startUtc);
   }else if(left.status==='active'&&left.order===10&&right.status==='after-coverage'&&between(left.window?.endExclusiveUtc)){
    entry('left-coverage',left.window.endExclusiveUtc);
   }
  }
  sides[person]=model;
 }
 const sorted=[...events.values()].sort((a,b)=>Date.parse(a.utc)-Date.parse(b.utc));
 const concurrent=concurrentRelationshipDaeun(before,after,sides,sorted,firstUtc,secondUtc);
 const coveredMs=concurrent?.reduce((sum,span)=>sum+span.elapsedMs,0)??0;
 const partial=concurrent&&coveredMs<finish-start;
 return {sides,events:sorted,...(concurrent?{concurrent}:{}),
  ...(partial?{concurrentCoverage:{status:'partial-modeled-coverage',coveredMs,observedMs:finish-start}}:{})};
}

/** Apply each validated boundary to one UTC path. A pair of pillars is shown
 * only if both charts held them at the same time, not by matching orders. */
function concurrentRelationshipDaeun(before,after,sides,events,firstUtc,secondUtc){
 const supported=new Set(['same-modeled-period','changed-period','verified-sequence-between','entered-coverage','left-coverage']);
 const people=['a','b'];
 if(Date.parse(firstUtc)>=Date.parse(secondUtc)||people.some(person=>!supported.has(sides[person].status)))return null;
 const state=row=>row.status==='active'&&row.pillar?{order:row.order,pillar:row.pillar}:null;
 let at=firstUtc,active={a:state(before.a),b:state(before.b)};
 const spans=[];
 const add=endExclusiveUtc=>{
  const elapsedMs=Date.parse(endExclusiveUtc)-Date.parse(at);
  if(elapsedMs>0&&active.a&&active.b)spans.push({startUtc:at,endExclusiveUtc,elapsedMs,periods:active});
 };
 for(const event of events){
  if(Date.parse(event.utc)<=Date.parse(at)||Date.parse(event.utc)>Date.parse(secondUtc))return null;
  add(event.utc);
  const next={...active},seen=new Set();
  for(const {person,kind,earlier,later} of event.changes){
   if(!people.includes(person)||seen.has(person))return null;
   const prior=active[person];
   if(kind==='entered-coverage'&&!prior&&!earlier&&later)next[person]={order:1,pillar:later};
   else if(kind==='changed-period'&&prior?.pillar===earlier&&later)next[person]={order:prior.order+1,pillar:later};
   else if(kind==='left-coverage'&&prior?.order===10&&prior.pillar===earlier&&!later)next[person]=null;
   else return null;
   seen.add(person);
  }
  active=next;at=event.utc;
 }
 if(people.some(p=>{
  const last=state(after[p]);return active[p]?.order!==last?.order||active[p]?.pillar!==last?.pillar;
 }))return null;
 add(secondUtc);
 return spans.length?spans:null;
}

/** Recheck the selected cue on the active Daeun of each person, not on
 * every possible combination and not against the other person's period. */
function withSharedDaeunCueEvidence(view,{cue,cross},models){
 if(!view?.concurrent?.length)return view;
 const {axis,aPosition,bPosition,ruleId}=cue;
 const people=['a','b'];
 const concurrent=[];
 for(const span of view.concurrent){
  const first=Date.parse(span.startUtc),end=Date.parse(span.endExclusiveUtc);
  if(end-first!==span.elapsedMs||!(end>first))return view;
  const last=new Date(end-1).toISOString();
  const checked={};
  for(const person of people){
   const expected=span.periods[person];
   const start=models[person].at(span.startUtc),finish=models[person].at(last);
   if([start,finish].some(row=>row.status!=='active'||row.order!==expected.order||row.pillar?.pillar!==expected.pillar))return view;
   const a=person==='a';
   checked[person]=relationshipPeriodContext(axis,a?aPosition:bPosition,a?cross.left:cross.right,a?cross.right:cross.left,ruleId,start);
  }
  concurrent.push({...span,cueEvidence:checked});
 }
 const exact='same-sign-and-rule';
 const buckets={both:0,aOnly:0,bOnly:0,neither:0};
 const valid=new Set([exact,'same-rule-different-sign','different-rule','no-supported-match']);
 if(concurrent.some(row=>people.some(person=>!valid.has(row.cueEvidence[person].status))))return {...view,concurrent};
 for(const {elapsedMs,cueEvidence} of concurrent){
  const a=cueEvidence.a.status===exact,b=cueEvidence.b.status===exact;
  buckets[a?(b?'both':'aOnly'):(b?'bOnly':'neither')]+=elapsedMs;
 }
 const checkedMs=Object.values(buckets).reduce((sum,ms)=>sum+ms,0);
 return {...view,concurrent,exactCueElapsed:{checkedMs,buckets}};
}

/** Distinguish evidence seen together in elapsed time from the two exact
 * endpoints, and do not sum the year and month as independent time. */
/** Use the one already checked interval for all confirmed pairs selected by
 * the context. Across scales, an exact pair's overlapped time counts once. */
function contextualRelationshipCoverage(frame,focus,levels=['seun','wolun'],repeats=null){
 const exact='same-sign-and-rule';
 const blocks=focus.blocks.map(block=>{
  const rows=block.evidence.flatMap(anchor=>anchor.rules.map(rule=>{
   const {axis,aPosition,bPosition,left,right}=anchor;
   const union={aOnly:0,bOnly:0,both:0,neither:0};
   const simultaneousScales={sharedMs:0,disjointMs:0};
   const alternate={a:{elapsedWithoutExact:0,elapsedWithExact:0,spans:[]},b:{elapsedWithoutExact:0,elapsedWithExact:0,spans:[]}};
   const events=frame.spans.map(({periods,startUtc,endExclusiveUtc,elapsedMs})=>{
    const origins={a:[],b:[]};
    const nearby={a:[],b:[]};
    for(const level of levels){
     for(const [side,position,birth,counterpart] of [['a',aPosition,left,right],['b',bPosition,right,left]]){
      const period=level==='daeun'?periods.daeun?.[side]:periods[level];
      if(repeats){
       if(!period)continue;
       const observed=period.pillar[axis];
       if(repeats(axis,birth,observed,rule.id)){
        if(observed===counterpart)origins[side].push(level);
        else nearby[side].push({level,sign:observed});
       }
      }else{
       const cue=relationshipPeriodContext(axis,position,birth,counterpart,rule.id,period);
       if(cue.status===exact)origins[side].push(level);
       if(cue.status==='same-rule-different-sign')nearby[side].push({level,sign:cue.observed});
      }
     }
    }
    for(const side of ['a','b']){
     const cues=nearby[side];if(!cues.length)continue;
     const report=alternate[side],last=report.spans.at(-1);
     const withExact=Boolean(origins[side].length);
     report[withExact?'elapsedWithExact':'elapsedWithoutExact']+=elapsedMs;
     if(last?.endExclusiveUtc===startUtc&&last.withExact===withExact&&
        last.evidence.length===cues.length&&last.evidence.every((x,i)=>x.level===cues[i].level&&x.sign===cues[i].sign)){
      last.endExclusiveUtc=endExclusiveUtc;last.elapsedMs+=elapsedMs;
     }else report.spans.push({startUtc,endExclusiveUtc,elapsedMs,withExact,evidence:cues});
    }
    const status=origins.a.length?(origins.b.length?'both':'aOnly'):(origins.b.length?'bOnly':'neither');
    union[status]+=elapsedMs;
    // Both people may match at the same clock without matching on the same scale.
    const sharedLevels=origins.a.filter(level=>origins.b.includes(level));
    if(status==='both')simultaneousScales[sharedLevels.length?'sharedMs':'disjointMs']+=elapsedMs;
    return {startUtc,endExclusiveUtc,elapsedMs,status,origins,sharedLevels};
   });
   const sourceSpans=[];
   for(const event of events){
    const last=sourceSpans.at(-1);
    const same=(side)=>last.origins[side].length===event.origins[side].length&&
     last.origins[side].every((value,index)=>value===event.origins[side][index]);
    if(last?.endExclusiveUtc===event.startUtc&&same('a')&&same('b')){
     last.endExclusiveUtc=event.endExclusiveUtc;
     last.elapsedMs+=event.elapsedMs;
    }else sourceSpans.push({...event});
   }
   return {axis,aPosition,bPosition,left,right,rule:{id:rule.id,label:rule.label},union,simultaneousScales,events,sourceSpans,alternate};
  }));
  return {id:block.id,label:block.label,rows,unconfirmed:block.evidence.filter(x=>x.status==='unconfirmed').length};
 });
 return {
  lens:focus.lens,profile:focus.profile,blocks,
  status:blocks.some(block=>block.rows.length)?'checked':'no-confirmed-focus-rule',
 };
}

/** Verify every change of the observation's civil Day Pillar over a short
 * interval, including a clock rollback and a change exactly at the endpoint. */
function relationshipDailyInterval(start,end,selection=null){
 if(start.observation.timeMode!=='entered'||end.observation.timeMode!=='entered')return null;
 const from=Date.parse(start.observation.utc),to=Date.parse(end.observation.utc);
 if(!(to>from)||to-from>72*3600000)return null;
 const {zone,dayRule}=start.observation,clock={zone,dayRule};
 if([from,to].map(ms=>civilClockAt(ms,zone).date).some(date=>date<'1901-01-01'||date>'2099-12-31'))return null;
 const at=ms=>ilunPillarAtInstant(ms,clock);
 if(at(from).pillar!==start.layers.ilun.pillar||at(to).pillar!==end.layers.ilun.pillar)return null;
 const events=observedIlunCutovers(clock,from,to);
 const boundaries=[from,...events.map(e=>Date.parse(e.utc)),to],spans=[];
 const forPillar=pillar=>{
  if(!selection)return null;
  const {cue:{axis,aPosition,bPosition,ruleId},cross}=selection;
  const period={pillar};
  return {
   a:relationshipPeriodContext(axis,aPosition,cross.left,cross.right,ruleId,period),
   b:relationshipPeriodContext(axis,bPosition,cross.right,cross.left,ruleId,period),
  };
 };
 let seen=start.layers.ilun.pillar;
 for(let i=0;i<boundaries.length-1;i++){
  const a=boundaries[i],b=boundaries[i+1];
  if(!Number.isFinite(a)||!Number.isFinite(b)||a>b)return null;
  const pillar=at(a);
  if(i&&at(a-1).pillar!==seen)return null;
  if(a===b){
   if(a!==to||pillar.pillar!==end.layers.ilun.pillar)return null;
   continue;
  }
  if(at(b-1).pillar!==pillar.pillar)return null;
  seen=pillar.pillar;
  const period={pillar};
  const evidence=forPillar(pillar);
  spans.push({startUtc:new Date(a).toISOString(),endExclusiveUtc:new Date(b).toISOString(),elapsedMs:b-a,evidence,periods:{ilun:period}});
 }
 if(spans.reduce((ms,span)=>ms+span.elapsedMs,0)!==to-from)return null;
 // Only report clock adjustments already verified to change the day pillar.
 // A cutover at the final instant is shown, but receives no elapsed credit.
 const clockChanges=events.filter(mark=>mark.kind==='clock-change').map(mark=>{
  const ms=Date.parse(mark.utc),before=at(ms-1),after=at(ms);
  const a=forPillar(before),b=forPillar(after);
  return {utc:mark.utc,direction:civilClockAt(ms,zone).offsetSeconds<civilClockAt(ms-1,zone).offsetSeconds?'back':'ahead',
   beforePillar:before.pillar,afterPillar:after.pillar,endpoint:ms===to,
   ...(selection?{byPerson:Object.fromEntries(['a','b'].map(side=>[side,{before:a[side],after:b[side]}]))}:{})};
 });
 return {startUtc:start.observation.utc,endUtc:end.observation.utc,spans,clockChanges};
}

function observedRelationshipSolarIntervals(first,second,{cue,cross,analysis},lens=null){
 const levels=['seun','wolun'];
 const endpoint=frame=>Object.fromEntries(levels.map(level=>[level,frame.layers[level].pillar]));
 const frame=checkedSolarInterval(solarTimingAtInstant,{
  startUtc:first.observation.utc,endUtc:second.observation.utc,
  entered:first.observation.timeMode==='entered'&&second.observation.timeMode==='entered',
  firstPillars:endpoint(first),lastPillars:endpoint(second),
 });
 if(frame.status!=='checked')return frame;
 const {axis,aPosition,bPosition,ruleId}=cue;
 const exact='same-sign-and-rule';
 const supported=new Set([exact,'same-rule-different-sign','different-rule','no-supported-match']);
 const totals=Object.fromEntries(levels.map(level=>[level,{both:0,aOnly:0,bOnly:0,neither:0}]));
 const cueFor=period=>({pillar:period.pillar.pillar,
  a:relationshipPeriodContext(axis,aPosition,cross.left,cross.right,ruleId,period),
  b:relationshipPeriodContext(axis,bPosition,cross.right,cross.left,ruleId,period),
 });
 const spans=[];
 for(const {periods,...span} of frame.spans){
  const evidence={};
  for(const level of levels){
   const pair=cueFor(periods[level]),{a,b}=pair;
   if(!supported.has(a.status)||!supported.has(b.status))return {status:'withheld',reason:'cue-evidence-unavailable',
    startUtc:frame.startUtc,endUtc:frame.endUtc,maxDays:frame.maxDays};
   totals[level][a.status===exact?(b.status===exact?'both':'aOnly'):(b.status===exact?'bOnly':'neither')]+=span.elapsedMs;
   evidence[level]=pair;
  }
  spans.push({...span,evidence});
 }
 // Preserve the exact cutover evidence even when no time is spent in the
 // incoming period. Report only the horizons that actually change here.
 const events=frame.events.map(({utc,changed,before,after})=>({utc,changed,endpoint:utc===frame.endUtc,
  evidence:Object.fromEntries(changed.map(level=>[level,{before:cueFor(before[level]),after:cueFor(after[level])}])),
 }));
 const checkedMs=spans.reduce((ms,span)=>ms+span.elapsedMs,0);
 const context=lens==null?null:contextualRelationshipCoverage(frame,relationshipQuestionEvidence(analysis.pairs,lens));
 return {...frame,spans,events,checkedMs,totals,...(context?{context}:{})};
}

/** Use the same independently checked short calendar for every confirmed
 * natal pair in the selected question. Do not substitute the demo cue's
 * signs, count coincident scales twice or add an unchecked personal decade. */
function contextualRelationshipShortFrame(solar,daily){
 const aligned=solarAndDaily(solar,daily);
 if(!aligned)return null;
 const spans=aligned.map(({startUtc,endExclusiveUtc,elapsedMs})=>{
  const within=row=>row.startUtc<=startUtc&&endExclusiveUtc<=row.endExclusiveUtc;
  const s=solar.spans.find(within),d=daily.spans.find(within);
  const clock=solarTimingAtInstant(Date.parse(startUtc));
  const periods=Object.fromEntries(['seun','wolun'].map(level=>
   [level,clock[level]?.pillar?.pillar===s?.evidence[level]?.pillar?clock[level]:null]));
  periods.ilun=d?.periods.ilun;
  return {startUtc,endExclusiveUtc,elapsedMs,periods};
 });
 const levels=['seun','wolun','ilun'];
 if(spans.some(row=>levels.some(level=>!row.periods[level]?.pillar)))return null;
 return {spans,startUtc:solar.startUtc,endUtc:solar.endUtc,checkedMs:solar.checkedMs,levels};
}

function contextualRelationshipFrameResult({spans,startUtc,endUtc,checkedMs,levels},focus,scope,retainRolePeriods=false,repeats=null){
 const out=contextualRelationshipCoverage({spans},focus,levels,repeats);
 return {...out,startUtc,endUtc,checkedMs,scales:levels,...(scope?{scope}:{}),
  ...(retainRolePeriods?{rolePeriods:spans.map(({startUtc,endExclusiveUtc,periods})=>({startUtc,endExclusiveUtc,periods}))}:{})};
}

export const RELATIONSHIP_CONDITIONAL_TIMING_PROFILE='jeong-conditional-relationship-timing@1';

function checkedSharedCalendar(first,second){
 if(!first?.date||!second?.date||!first.zone||!second.zone)
  throw RangeError('Choose both observation dates and their time zone.');
 const points=[first,second].map(x=>({...x,dayRule:x.dayRule??'midnight'}));
 if(points[0].zone!==points[1].zone||points[0].dayRule!==points[1].dayRule)
  throw RangeError('Use the same observation time zone and day boundary for the two dates.');
 const levels=['seun','wolun','ilun'];
 const ends=points.map(o=>{
  const timing=timingAt({...o,allowPartialSolarRange:true});
  return {observation:{utc:timing.observationUtc,zone:timing.zone,dayRule:o.dayRule,timeMode:timing.timeMode},
   layers:Object.fromEntries(levels.map(level=>[level,{pillar:timing[level]?.pillar?.pillar??null}]))};
 });
 const [a,b]=ends,from=Date.parse(a.observation.utc),to=Date.parse(b.observation.utc);
 if(from>to)throw RangeError('Choose the earlier observation first.');
 const entered=ends.every(e=>e.observation.timeMode==='entered');
 if(!entered)return {reason:'observation-time-not-entered'};
 if(!(to>from&&to-from<=72*3600000))return {reason:to===from?'no-elapsed-time':'span-too-long'};
 const solarLevels=['seun','wolun'];
 const endpoint=({layers})=>Object.fromEntries(solarLevels.map(k=>[k,layers[k].pillar]));
 const solar=checkedSolarInterval(solarTimingAtInstant,{startUtc:a.observation.utc,endUtc:b.observation.utc,
  entered,firstPillars:endpoint(a),lastPillars:endpoint(b)});
 if(solar.status!=='checked')return {reason:solar.reason};
 const daily=relationshipDailyInterval(a,b);
 const union=solarAndDaily(solar,daily);
 if(!union)return {reason:'daily-path-not-checked'};
 const spans=union.map(({evidence,...row})=>{
  const contains=x=>x.startUtc<=row.startUtc&&row.endExclusiveUtc<=x.endExclusiveUtc;
  return {...row,periods:{...solar.spans.find(contains)?.periods,...daily.spans.find(contains)?.periods}};
 });
 if(spans.some(row=>levels.some(level=>!row.periods[level]?.pillar))||
   spans.reduce((sum,row)=>sum+row.elapsedMs,0)!==to-from)return {reason:'interval-evidence-disagrees'};
 return {frame:{startUtc:solar.startUtc,endUtc:solar.endUtc,checkedMs:to-from,levels,spans}};
}

// Project a whole candidate's common evidence without importing a
// different candidate, collapsing different signs, or bridging empty time.
function sharedConditionalWitness(intervals){
 const key=p=>JSON.stringify([p.axis,p.aPosition,p.bPosition,p.left,p.right]);
 const result=[];
 for(const {startUtc,endExclusiveUtc,sharedPairs} of intervals){
  if(!sharedPairs.length)continue;
  const pairs=[...new Map(sharedPairs.map(p=>[key(p),p])).entries()]
   .sort(([a],[b])=>a<b?-1:a>b?1:0);
  const signature=JSON.stringify(pairs.map(([k])=>k));
  const last=result.at(-1);
  if(last?.signature===signature&&last.endExclusiveUtc===startUtc)last.endExclusiveUtc=endExclusiveUtc;
  else result.push({signature,startUtc,endExclusiveUtc,pairs:pairs.map(([,p])=>p)});
 }
 return result.map(({signature,...row})=>row);
}

/** Enumerate complete natal chart pairs only once and preserve each pair
 * across the whole calendar. A count describes feasible distinct charts,
 * not clock likelihood, a score, or a selected birth time. */
export function compareConditionalRelationshipTiming(birthA,birthB,{first,second,lens='communication',rolePair=null}={}){
 if(!Object.hasOwn(lenses,lens))throw RangeError('Choose a supported relationship context.');
 const profile=RELATIONSHIP_CONDITIONAL_TIMING_PROFILE;
 const base={profile,lens,scales:['seun','wolun','ilun'],daeun:'not-evaluated'};
 const a=relationshipChart(birthA),b=relationshipChart(birthB);
 if(a.clock.status==='resolved'&&b.clock.status==='resolved')return {...base,status:'already-checked'};
 const blockers=[],chartKey=rows=>rows.map(({stem,branch})=>stem.stem+' '+branch.branch).join('/');
 const distinct=rows=>rows&&[...new Map(rows.map(chart=>[chartKey(chart),chart])).values()];
 const firstCharts=distinct(fullChartCandidates(birthA,a,'A',blockers));
 const secondCharts=distinct(fullChartCandidates(birthB,b,'B',blockers));
 if(!firstCharts?.length||!secondCharts?.length)
  return {...base,status:'clock-coverage-unavailable',blockers};
 const cases=firstCharts.length*secondCharts.length;
 if(cases>1024)return {...base,status:'candidate-coverage-limit'};
 const {frame,reason}=checkedSharedCalendar(first,second);
 if(!frame)return {...base,status:'calendar-unavailable',reason};
 const known=['year','month','day','hour'];
 const selected=rolePair?.axis==='branch'&&known.includes(rolePair.aPosition)&&known.includes(rolePair.bPosition)?
  {axis:'branch',aPosition:rolePair.aPosition,bPosition:rolePair.bPosition}:null;
 const grouped=new Map(),agreement=conditionalRelationshipTimeline(frame);
 // Only a transient catalogue lookup is shared across chart pairings. The
 // position, observed source, and chart pairing are still evaluated fresh.
 const indexedRules=new Map();
 const repeats=(axis,natal,observed,id)=>{
  const key=axis+':'+natal+' '+observed;
  let ids=indexedRules.get(key);
  if(!ids){
   ids=new Set(relationshipPeriodRules(axis,natal,observed).map(rule=>rule.id));
   indexedRules.set(key,ids);
  }
  return ids.has(id);
 };
 const roles=selected?conditionalRolePaths(frame,selected):null;
 if(!agreement)return {...base,status:'calendar-unavailable',reason:'interval-evidence-disagrees'};
 for(const x of firstCharts)for(const y of secondCharts){
  const focus=relationshipQuestionEvidence(relationshipVisiblePairs(x,y),lens);
  const view=relationshipReadingBalance(contextualRelationshipFrameResult(frame,focus,'calendar-only',!!roles,repeats),
   roles?{a:x.find(p=>p.position==='day')?.stem?.stem,b:y.find(p=>p.position==='day')?.stem?.stem}:null,selected);
  if(view?.status!=='checked-evidence'||view.someNatalRoutesUnconfirmed||view.exactPairAlignment.totals.unresolved)
   return {...base,status:'candidate-evidence-unavailable'};
  const totals=view.exactPairAlignment.totals,key=JSON.stringify(totals);
  const intervals=view.intervals.map(({startUtc,endExclusiveUtc,elapsedMs,pairAlignment})=>({
   startUtc,endExclusiveUtc,elapsedMs,...pairAlignment,
  }));
  // Calendar source detail affects the timeline only. An optional role
  // selection must not change the base candidate totals or pattern witnesses.
  const calendarPaths=intervals.map((interval,i)=>({...interval,
   sharedSources:view.intervals[i].sourceTrace.details.filter(source=>source.status==='checked'),
  }));
  if(!agreement.add(calendarPaths))return {...base,status:'candidate-evidence-unavailable'};
  if(roles&&!roles.add(view))return {...base,status:'candidate-evidence-unavailable'};
  const trace=JSON.stringify(intervals);
  const record=grouped.get(key)??{totals,cases:0,traceKeys:new Set(),witnesses:[],sharedKeys:new Set(),sharedWitnesses:[]};
  if(record.witnesses.length<2&&!record.traceKeys.has(trace))
   record.witnesses.push({a:chartKey(x),b:chartKey(y),intervals});
  record.traceKeys.add(trace);
  const shared=sharedConditionalWitness(intervals);
  if(shared.length){
   const sharedKey=JSON.stringify(shared);
   if(record.sharedWitnesses.length<2&&!record.sharedKeys.has(sharedKey))record.sharedWitnesses.push(shared);
   record.sharedKeys.add(sharedKey);
  }
  record.cases++;
  grouped.set(key,record);
 }
 const patterns=[...grouped.values()].map(({traceKeys,sharedKeys,...row})=>({...row,distinctTraces:traceKeys.size,
  distinctSharedTraces:sharedKeys.size}));
 const timeline=agreement.finish(cases);
 if(!timeline)return {...base,status:'candidate-evidence-unavailable'};
 return {...base,status:patterns.length===1?'shared-pattern':'conditional-patterns',cases,
  counts:{a:firstCharts.length,b:secondCharts.length},elapsedMs:frame.checkedMs,startUtc:frame.startUtc,endUtc:frame.endUtc,patterns,timeline,
  ...(roles?{roleEvidence:roles.finish(cases)}:{})};
}

/** Two verified personal decades supplement the calendar only if both are
 * available for the entire short interval. Leave the calendar-only result
 * intact when a person declines a direction or enters/leaves model coverage. */
function contextualRelationshipJointShortCoverage(frame,decades,joint,models,focus){
 if(!frame||!joint||joint.uncheckedMs!==0||joint.checkedMs!==frame.checkedMs||!decades?.concurrent?.length)return null;
 const from=Date.parse(frame.startUtc),to=Date.parse(frame.endUtc);
 const intervals=decades.concurrent;
 const changes=[...new Set([
  from,to,
  ...frame.spans.flatMap(span=>[Date.parse(span.startUtc),Date.parse(span.endExclusiveUtc)]),
  ...intervals.flatMap(span=>[Date.parse(span.startUtc),Date.parse(span.endExclusiveUtc)]),
 ])].sort((a,b)=>a-b);
 if(changes[0]!==from||changes.at(-1)!==to||changes.some(n=>!Number.isFinite(n)))return null;
 const spans=[];
 for(let j=1;j<changes.length;j++){
  const start=changes[j-1],end=changes[j];
  const contains=span=>Date.parse(span.startUtc)<=start&&end<=Date.parse(span.endExclusiveUtc);
  const calendar=frame.spans.find(contains),personal=intervals.find(contains);
  if(!calendar||!personal||!(start<end))return null;
  const daeun={};
  for(const side of ['a','b']){
   const first=models[side].at(new Date(start).toISOString()),last=models[side].at(new Date(end-1).toISOString()),expected=personal.periods[side];
   if([first,last].some(row=>row.status!=='active'||row.order!==expected.order||row.pillar?.pillar!==expected.pillar))return null;
   daeun[side]=first;
  }
  spans.push({startUtc:new Date(start).toISOString(),endExclusiveUtc:new Date(end).toISOString(),
   elapsedMs:end-start,periods:{...calendar.periods,daeun}});
 }
 if(spans.reduce((sum,row)=>sum+row.elapsedMs,0)!==frame.checkedMs)return null;
 return contextualRelationshipFrameResult({...frame,spans,levels:['daeun',...frame.levels]},focus,'with-both-personal-decades',true);
}

/** Supplement the checked calendar without requiring both personal cycles
 * to cover the entire interval. Each person's verified windows are clipped
 * independently; a missing window can never serve as a negative. */
function contextualRelationshipPartialDecades(calendar,models){
 if(!calendar||calendar.status!=='checked')return null;
 const {startUtc,endUtc,checkedMs,scales,lens,profile}=calendar;
 const people=['a','b'];
 const coverage=Object.fromEntries(people.map(side=>[side,checkedOneDecadeSpans(
  models?.[side],startUtc,endUtc,()=> 'no-supported-match',
 ).reduce((sum,window)=>sum+window.to-window.from,0)]));
 const active=people.filter(side=>coverage[side]>0);
 if(!active.length||active.every(side=>coverage[side]===checkedMs)&&active.length===2)return null;
 const staggered=active.length===2;
 const exact='same-sign-and-rule';
 const blocks=calendar.blocks.map(block=>({...block,rows:block.rows.flatMap(row=>{
  const {axis,aPosition,bPosition,left,right,rule}=row;
  const personal=Object.fromEntries(active.map(side=>{
   const isA=side==='a';
   return [side,checkedOneDecadeSpans(models[side],startUtc,endUtc,period=>
    relationshipPeriodContext(axis,isA?aPosition:bPosition,isA?left:right,isA?right:left,rule.id,period).status)];
  }));
  // If validation of the evidence disagrees with the independently verified
  // calendar window, omit the row instead of turning it into unknown time.
  if(active.some(side=>personal[side].reduce((sum,window)=>sum+window.to-window.from,0)!==coverage[side])||
     !active.some(side=>personal[side].some(window=>window.match)))return [];
  const clock=row.events.map(({startUtc,endExclusiveUtc,origins})=>({startUtc,endExclusiveUtc,evidence:Object.fromEntries(scales.map(level=>
   [level,Object.fromEntries(people.map(person=>[person,{status:origins[person].includes(level)?exact:'no-supported-match'}]))]))}));
  const overlap=partialRelationshipOverlap(clock,personal,startUtc,endUtc);
  if(!overlap)return [];
  const addsEvidence=overlap.spans.some(span=>active.some(side=>span.byPerson[side].sources.length===1&&
   span.byPerson[side].sources[0]==='daeun'));
  return addsEvidence?[{axis,aPosition,bPosition,left,right,rule,...overlap,
   ...(staggered?{scope:'staggered-decades-with-solar-and-daily-periods'}:{})}]:[];
 })})).filter(block=>block.rows.length);
 if(!blocks.length)return null;
 return {scope:staggered?'question-with-staggered-personal-decades':'question-with-one-personal-decade',
  status:'checked',startUtc,endUtc,checkedMs,scales:['daeun',...scales],lens,profile,blocks,
  ...(staggered?{verifiedDecadeMilliseconds:coverage}:{verifiedPerson:active[0]})};
}

// Classify a single checked path from the first side to the second.
// A gap is specific to this exact Ilun cue, not to other running periods.
function checkedIlunSideChange(spans,shift,firstUtc,secondUtc){
 if(!spans?.length||spans[0].startUtc!==firstUtc||spans.at(-1).endExclusiveUtc!==secondUtc)return null;
 let previous=firstUtc;
 const pieces=[];
 for(const span of spans){
  if(span.startUtc!==previous||Date.parse(span.endExclusiveUtc)<=Date.parse(span.startUtc))return null;
  const sides=['a','b'].filter(person=>span.origins[person]?.includes('ilun'));
  if(sides.length>1)return null;
  pieces.push({side:sides[0]??null,utc:span.startUtc});
  previous=span.endExclusiveUtc;
 }
 // A clock rollback can create more than one verified switch. Establish
 // each from adjacent fully checked slices, never from the endpoints alone.
 if(pieces[0].side===shift.first&&pieces.at(-1).side===shift.second&&pieces.every(p=>p.side)){
  const switches=pieces.flatMap(({side,utc},i)=>i&&side!==pieces[i-1].side?
   [{first:pieces[i-1].side,second:side,utc}]:[]);
  if(switches.length>1)return {checkedIlunSwitches:switches};
 }
 let cutoff=null,gapStart=null;
 for(const {side,utc} of pieces){
  if(cutoff){if(side!==shift.second)return null;}
  else if(side===shift.second){if(utc===firstUtc)return null;cutoff=utc;}
  else if(!side){if(utc===firstUtc)return null;gapStart??=utc;}
  else if(side!==shift.first||gapStart)return null;
 }
 if(gapStart){
  const endUtc=cutoff??secondUtc;
  return {checkedIlunGap:{...shift,startUtc:gapStart,endUtc,elapsedMs:Date.parse(endUtc)-Date.parse(gapStart),
   resumesAtFinalObservation:cutoff===null}};
 }
 if(cutoff)return {checkedIlunHandoff:{...shift,utc:cutoff}};
 // The checked path is half-open. A new match at its closing instant
 // does not contribute elapsed time for the second side.
 return {checkedIlunFinalObservation:{...shift,utc:secondUtc}};
}

/** Revisit the selected relationship question, not just the manually
 * selected example cue. Separate each person's natal sign and running decade. */
function relationshipQuestionProgression(lens,before,after,prepared,original,shortElapsed){
 if(lens==null)return null;
 const focus=relationshipQuestionEvidence(prepared.analysis.pairs,lens);
 const endpoints=[before,after].map((frame,i)=>{
  const o=frame.observation;
  const shared=timingAt({date:original[i].date,time:original[i].time??'',zone:o.zone,dayRule:o.dayRule,
   fold:original[i].fold??'',allowPartialSolarRange:true});
  if(shared.observationUtc!==o.utc)return null;
  const decades=prepared.daeunDirections?prepared.getDecades():null;
  const personal=decades?{a:decades.a.at(o.utc),b:decades.b.at(o.utc)}:null;
  return {shared,personal};
 });
 if(endpoints.some(x=>!x))return {lens,blocks:[],status:'clock-disagrees'};
 const exact='same-sign-and-rule',similar='same-rule-different-sign';
 const blocks=focus.blocks.map(block=>{
  const rows=block.evidence.flatMap(item=>item.rules.flatMap(rule=>{
   const {axis,aPosition,bPosition,left,right}=item;
   const levels=(prepared.daeunDirections?observationScales:['seun','wolun','ilun']).map(level=>{
    const periodFor=(end,person)=>level==='daeun'?(end.personal?.[person]?.status==='active'?end.personal[person]:null):end.shared[level];
    const sides=Object.fromEntries(['a','b'].map(person=>{
     const [position,natal,other]=person==='a'?[aPosition,left,right]:[bPosition,right,left];
     const [first,second]=endpoints.map(end=>relationshipPeriodContext(axis,position,natal,other,rule.id,periodFor(end,person)));
     const status=[first,second].some(row=>row.status==='period-unavailable')?'withheld':
      first.status===exact&&second.status!==exact?'exact-ended':first.status!==exact&&second.status===exact?'exact-appeared':
      first.status===exact?'exact-retained':first.status===similar||second.status===similar?'different-sign-evidence':'no-exact-repeat';
     const alternate=first.status===similar||second.status===similar;
     const alternateTransition=!alternate||status==='withheld'?null:
      first.status===similar&&second.status===exact?'alternate-to-exact':
      first.status===exact&&second.status===similar?'exact-to-alternate':
      first.status!==similar?'appeared':second.status!==similar?'ended':
      'retained';
     // At the endpoint without the selected rule, distinguish another
     // checked rule from no supported match. This also applies when only
     // an alternate sign, not the exact natal pair, supplied the rule.
     const edge=status==='exact-ended'||alternateTransition==='ended'?'second':
      status==='exact-appeared'||alternateTransition==='appeared'?'first':null;
     const checked=edge==='first'?first:edge==='second'?second:null;
     const checkedChange=['different-rule','no-supported-match'].includes(checked?.status)?
      {edge,state:checked.status,rules:checked.rules}:null;
     return [person,{status,first,second,...(alternateTransition?{alternateTransition}:{}),
      ...(checkedChange?{checkedChange}:{})}];
    }));
    // Compare the same rule and positions at two entered observations.
    // A change in which chart matches says nothing about unobserved time.
    let exactEndpointSideShift=null;
    if(endpoints.every(end=>end.shared.timeMode==='entered')){
     const people=['a','b'];
     const exactSides=side=>people.filter(person=>sides[person][side].status===exact);
     const known=people.every(person=>sides[person].status!=='withheld');
     const start=exactSides('first'),end=exactSides('second');
     if(known&&start.length===1&&end.length===1&&start[0]!==end[0])
      exactEndpointSideShift={first:start[0],second:end[0]};
    }
    const checkedRow=axis==='branch'&&level==='ilun'&&exactEndpointSideShift?shortElapsed?.blocks.find(row=>row.id===block.id)
     ?.rows.find(row=>row.axis===axis&&row.aPosition===aPosition&&row.bPosition===bPosition&&
      row.left===left&&row.right===right&&row.rule.id===rule.id):null;
    const verifiedChange=checkedRow?checkedIlunSideChange(checkedRow.sourceSpans,exactEndpointSideShift,
     before.observation.utc,after.observation.utc):null;
    return {level,...sides,...(exactEndpointSideShift?{exactEndpointSideShift}:{}),...verifiedChange};
   });
   return [{axis,aPosition,bPosition,left,right,rule:{id:rule.id,label:rule.label},levels}];
  }));
  const pairsWithoutTimedRows=block.evidence.filter(item=>!item.rules.length)
   .map(({aPosition,bPosition,axis,left,right,status})=>({aPosition,bPosition,axis,left,right,status}));
  return {id:block.id,label:block.label,rows,pairsWithoutTimedRows,
   unconfirmed:pairsWithoutTimedRows.filter(x=>x.status==='unconfirmed').length};
 });
 return {lens,blocks,status:blocks.some(block=>block.rows.length)?'checked':'no-confirmed-focus-rule'};
}

export const RELATIONSHIP_OBSERVATION_COMPARISON_PROFILE='jeong-relationship-observation-comparison@1';

/** Keep each side attached to its own confirmed position across two shared clocks. */
export function compareRelationshipTimingObservations(birthA,birthB,{first,second,contextLens=null,...cue}={}){
 const prepared=prepareRelationshipTiming(birthA,birthB,cue);
 const a=evaluateRelationshipTiming(prepared,first);
 const profile=RELATIONSHIP_OBSERVATION_COMPARISON_PROFILE;
 const base={profile,cue:a.cue};
 if(a.status!=='compared')return {...base,status:a.status,before:null,after:null,layers:null};
 const b=evaluateRelationshipTiming(prepared,second);
 if(a.observation.zone!==b.observation.zone||a.observation.dayRule!==b.observation.dayRule)
  throw RangeError('Use the same observation time zone and day boundary for the two dates.');
 if(Date.parse(a.observation.utc)>Date.parse(b.observation.utc))throw RangeError('Choose the earlier observation first.');
 const exact='same-sign-and-rule',similar='same-rule-different-sign';
 const personDelta=(x,y)=>{
  const key=rules=>JSON.stringify((rules??[]).map(rule=>rule.id));
  const changed=x.observed!==y.observed||key(x.rules)!==key(y.rules);
  let status='unchanged';
  if([x.status,y.status].includes('period-unavailable'))status='withheld';
  else if(x.status===exact&&y.status!==exact)status='exact-match-ended';
  else if(x.status!==exact&&y.status===exact)status='exact-match-appeared';
  else if(y.status===similar&&x.status!==similar)status='same-rule-other-sign-appeared';
  else if(x.status===similar&&y.status!==similar)status='same-rule-other-sign-ended';
  else if(changed)status='observed-evidence-changed';
  return {status,before:x,after:y};
 };
 const layers=Object.fromEntries(Object.entries(a.layers).map(([level,left])=>{
  const right=b.layers[level];
  const prevailing=(row,status)=>['a','b'].filter(person=>row[person].status===status);
  const before=prevailing(left,exact),after=prevailing(right,exact);
  const checked=[left.a,left.b,right.a,right.b].every(row=>row.status!=='period-unavailable');
  const moved=checked&&before.length===1&&after.length===1&&before[0]!==after[0];
  const coverage=checked?'compared':'partial';
  const roleChanges=Object.fromEntries(['a','b'].map(person=>[person,
   compareObservedCueRoles(a.cueRoleTiming[level][person],b.cueRoleTiming[level][person])]));
  return [level,{coverage,a:personDelta(left.a,right.a),b:personDelta(left.b,right.b),roleChanges,
   jointRoleChange:compareObservedRolesBetweenPeople(a.roleBetweenPeople[level],b.roleBetweenPeople[level]),
   exactBothSides:{before,after,scope:moved?'switches-confirmed-side':checked?'no-confirmed-switch':'not-fully-checked'},
   periods:level==='daeun'?{before:left.periods,after:right.periods}:null}];
 }));
 let daeunBoundaries=null;
 if(layers.daeun){
  const models=prepared.getDecades();
  const path=compareRelationshipDaeunBoundaries(layers.daeun.periods.before,layers.daeun.periods.after,a.observation.utc,b.observation.utc,models);
  daeunBoundaries=withSharedDaeunCueEvidence(path,prepared,models);
 }
 const solarIntervals=observedRelationshipSolarIntervals(a,b,prepared,contextLens);
 const daily=solarIntervals.status==='checked'?relationshipDailyInterval(a,b,prepared):null;
 const dailyWithoutSolar=solarIntervals.reason==='solar-period-out-of-range'?relationshipDailyInterval(a,b,prepared):null;
 const dailyOnlyPeriodEvidence=relationshipDailyOnlyEvidence(dailyWithoutSolar);
 const shortFrame=contextLens!=null&&daily?contextualRelationshipShortFrame(solarIntervals,daily):null;
 const shortFocus=shortFrame?relationshipQuestionEvidence(prepared.analysis.pairs,contextLens):null;
 const questionShortElapsed=shortFrame?contextualRelationshipFrameResult(shortFrame,shortFocus,null,true):null;
 const jointDailyPeriodEvidence=daily?relationshipJointPeriodEvidence(daeunBoundaries,solarIntervals,daily):null;
 const questionShortJointElapsed=shortFrame&&jointDailyPeriodEvidence?.uncheckedMs===0?
  contextualRelationshipJointShortCoverage(shortFrame,daeunBoundaries,jointDailyPeriodEvidence,prepared.getDecades(),shortFocus):null;
 const partiallyCoveredQuestion=questionShortElapsed&&!questionShortJointElapsed&&layers.daeun?
  contextualRelationshipPartialDecades(questionShortElapsed,prepared.getDecades()):null;
 const questionShortOneDecadeElapsed=partiallyCoveredQuestion?.scope==='question-with-one-personal-decade'?partiallyCoveredQuestion:null;
 const questionShortStaggeredDecades=partiallyCoveredQuestion?.scope==='question-with-staggered-personal-decades'?partiallyCoveredQuestion:null;
 const solarDailyPeriodEvidence=daily&&!jointDailyPeriodEvidence?relationshipSolarDailyEvidence(solarIntervals,daily):null;
 let singleDecadeDailyEvidence=null,singleDecadeSolarEvidence=null,staggeredDecadeSolarEvidence=null,staggeredDecadeDailyEvidence=null;
 const longSolar=solarIntervals.status==='checked'&&!daily&&solarIntervals.checkedMs>72*3600000;
 const partialJointDaily=Boolean(jointDailyPeriodEvidence?.uncheckedMs>0);
 if((solarDailyPeriodEvidence||longSolar||partialJointDaily)&&layers.daeun){
  const models=prepared.getDecades();
  const {cue:{axis,aPosition,bPosition,ruleId},cross}=prepared;
  const {startUtc,endUtc}=solarIntervals;
  const sides=Object.fromEntries(['a','b'].map(p=>[p,checkedOneDecadeSpans(models[p],startUtc,endUtc,period=>
   relationshipPeriodContext(axis,p==='a'?aPosition:bPosition,p==='a'?cross.left:cross.right,p==='a'?cross.right:cross.left,ruleId,period).status)]));
  if(Boolean(sides.a.length)!==Boolean(sides.b.length)){
   if(daily)singleDecadeDailyEvidence=partialRelationshipOverlap(solarAndDaily(solarIntervals,daily),sides,startUtc,endUtc);
   else singleDecadeSolarEvidence=partialRelationshipOverlap(solarIntervals.spans,sides,startUtc,endUtc,{includeDay:false});
  }else if((longSolar||partialJointDaily)&&sides.a.length&&sides.b.length){
   // Each chart can enter independently: use exactly the covered spans, not
   // an all-period guarantee or a negative outside the decade windows.
   const coverage=['a','b'].map(person=>sides[person].reduce((sum,row)=>sum+row.to-row.from,0));
   if(coverage.some(ms=>ms<solarIntervals.checkedMs)){
    if(partialJointDaily){
     const evidence=partialRelationshipOverlap(solarAndDaily(solarIntervals,daily),sides,startUtc,endUtc);
     if(evidence)staggeredDecadeDailyEvidence={...evidence,scope:'staggered-decades-with-solar-and-daily-periods'};
    }else{
     const evidence=partialRelationshipOverlap(solarIntervals.spans,sides,startUtc,endUtc,{includeDay:false});
     if(evidence)staggeredDecadeSolarEvidence={...evidence,scope:'staggered-decades-with-solar-periods'};
    }
   }
  }
 }
 return {...base,status:'compared',before:a.observation,after:b.observation,layers,cueCoverage:{before:a.cueCoverage,after:b.cueCoverage},exactScaleAlignment:{before:a.exactScaleAlignment,after:b.exactScaleAlignment},daeunBoundaries,solarIntervals,jointPeriodEvidence:relationshipJointPeriodEvidence(daeunBoundaries,solarIntervals),
  questionReadingBalance:relationshipReadingBalance(questionShortJointElapsed??questionShortElapsed,{
   a:prepared.analysis.roles.aFromB.anchor,b:prepared.analysis.roles.bFromA.anchor}),
  jointDailyPeriodEvidence,dailyClockChanges:(daily??dailyWithoutSolar)?.clockChanges??null,solarDailyPeriodEvidence,dailyOnlyPeriodEvidence,singleDecadeDailyEvidence,singleDecadeSolarEvidence,staggeredDecadeSolarEvidence,staggeredDecadeDailyEvidence,questionShortElapsed,questionShortJointElapsed,questionShortOneDecadeElapsed,questionShortStaggeredDecades,questionProgression:relationshipQuestionProgression(contextLens,a,b,prepared,[first,second],questionShortElapsed),cueRoleTiming:{before:a.cueRoleTiming,after:b.cueRoleTiming}};
}

export {relationshipNamedRoleRoutes,prepareRelationshipNamedRoleCandidates,queryRelationshipNamedRoleCandidates,queryRelationshipNamedRoleConjunction,relationshipNamedRoleConditionOptions} from './relationship-named-role-routes.mjs';

// Enumerate only genuine complete whole-candidate charts for each input.
// Recorded-minute solar boundaries are not silently given a representative
// instant, and every confirmed sign is rechecked by the prepared index.
export function prepareRelationshipNamedRoleBirthDomain(root,a,b){
 const candidates={};let recordedMinute=false;
 try{for(const [person,birth] of [['a',a],['b',b]]){
  if(birth?.birthTime){const r=chart(birth);recordedMinute||=!!birthSolarMinuteBoundary(r.birthClock);candidates[person]=r.pillars?[r.pillars]:[];}
  else candidates[person]=natalClockCoverageFor(birth).charts;
 }}catch{return {status:'withheld',reason:'inconsistent-or-unavailable-whole-candidate-domain'};}
 return prepareNamedDomain(root,candidates,{recordedMinute});
}

export {prepareRelationshipSharedRoleWindow} from './relationship-shared-role-window.mjs';
