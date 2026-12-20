import {NATAL_INTERACTION_PROFILE,natalInteractionRulesFor} from './natal-interactions.mjs';
import {timingCueLane} from './timing-outlook.mjs';

export const DAILY_SIGNAL_PROFILE='jeong-ilun-visible-activation@1';
const positions=['year','month','day','hour'];
const axes=['stem','branch'];
function activeCueGroup(matches){
 const lanes=new Set(matches.map(rule=>timingCueLane(rule.id)));
 const coordination=lanes.has('coordination'),adjustment=lanes.has('adjustment');
 return coordination?(adjustment?'both':'coordinationOnly'):(adjustment?'adjustmentOnly':'otherOnly');
}

/** Summarize known inputs without assigning a value to an unknown check. */
export function summarizeDailyChecks(checks){
 const confirmed=checks.filter(row=>row.status!=='withheld').length;
 const activated=checks.filter(row=>row.status==='active').length;
 const possible=checks.length;
 return {
  status:confirmed===possible?'complete':confirmed?'partial':'withheld',
  score:confirmed===possible?activated:null,confirmed,activated,possible,
  possibleScoreRange:confirmed&&confirmed<possible?{min:activated,max:activated+possible-confirmed}:null};
}

/** One activation per confirmed position and axis, even if several structural rules match it. */
export function dailySignalFor(natal,period){
 const checks=positions.flatMap(position=>axes.map(axis=>{
  const left=natal?.[position]?.[axis]??null,right=period?.[axis]??null;
  if(!left||!right)return {position,axis,natal:left,observed:right,status:'withheld',matches:[]};
  const matches=natalInteractionRulesFor(axis,left,right)
   .filter(rule=>rule.category==='structural-relation'&&rule.id!=='hidden-combination')
   .map(({id,label})=>({id,label}));
  return {position,axis,natal:left,observed:right,status:matches.length?'active':'no-supported-match',matches};
 }));
 const footprint={coordinationOnly:0,adjustmentOnly:0,both:0,otherOnly:0};
 for(const row of checks){
  if(row.status!=='active')continue;
  footprint[activeCueGroup(row.matches)]++;
 }
 return {profile:DAILY_SIGNAL_PROFILE,ruleProfile:NATAL_INTERACTION_PROFILE,...summarizeDailyChecks(checks),footprint,checks};
}

/** Enumerate whole civil-clock candidates without assuming unsettled signs vary independently. */
export function dailyCountsAcrossCivilCandidates(known,candidates,period,{includeExamples=false}={}){
 if(known?.status!=='partial'||!candidates?.length||!period?.stem||!period?.branch)return null;
 const counts=new Set(),examples=includeExamples?new Map():null;
 const withheld=new Set(known.checks.filter(row=>row.status==='withheld').map(row=>row.position+'/'+row.axis));
 for(const candidate of candidates){
  if(known.checks.some(row=>row.natal&&candidate?.[row.position]?.[row.axis]!==row.natal))return null;
  const {score,checks}=dailySignalFor(candidate,period);
  if(score===null)return null;
  counts.add(score);
  if(examples){
   const rows=checks.filter(row=>withheld.has(row.position+'/'+row.axis));
   const key=rows.map(row=>row.natal).join('/');
   const activeSlots=rows.map(row=>row.status==='active'?'1':'0').join('');
   const ruleSignature=rows.map(row=>row.matches.map(rule=>rule.id).sort().join(',')).join('/');
   const pattern=activeSlots+';'+ruleSignature;
   if(!examples.has(score))examples.set(score,new Map());
   const patterns=examples.get(score);
   if(!patterns.has(pattern)||patterns.get(pattern).key>key)patterns.set(pattern,{key,rows,activeSlots,ruleSignature});
  }
 }
 const ordered=[...counts].sort((a,b)=>a-b);
 return {profile:'jeong-ilun-civil-candidate-counts@1',
  clockBasis:'civil',distinctCharts:candidates.length,counts:ordered,
  ...(examples?{examples:ordered.map(count=>{
   const [first,...other]=[...examples.get(count).values()].sort((a,b)=>a.key<b.key?-1:a.key>b.key?1:0);
   const differentSlots=other.find(row=>row.activeSlots!==first.activeSlots);
   const alternative=differentSlots??other.find(row=>row.ruleSignature!==first.ruleSignature);
   return {count,checks:first.rows,...(alternative?{alternative:alternative.rows,
    ...(!differentSlots?{alternativeReason:'same-locations-different-rules'}:{})}:{})};
  })}:{})};
}

/** A change in confirmed matched locations; not a change in the odds of a good outcome. */
export function compareDailySignals(a,b){
 const summary=({score,activated,confirmed,possible,possibleScoreRange})=>({score,activated,confirmed,possible,possibleScoreRange});
 const right=new Map(b.checks.map(row=>[row.position+':'+row.axis,row]));
 const changedAtBoth=[];
 const positions=a.checks.map(row=>{
  const other=right.get(row.position+':'+row.axis);
  const {position,axis}=row;
  if(row.status==='withheld'||!other||other.status==='withheld')return {position,axis,status:'withheld'};
  if(row.natal!==other.natal)return {position,axis,status:'different-natal-sign'};
  const first=row.status==='active',second=other.status==='active';
  if(first&&second){
   const beforeIds=[...new Set(row.matches.map(x=>x.id))].sort();
   const afterIds=[...new Set(other.matches.map(x=>x.id))].sort();
   const changedRules=beforeIds.join('/')!==afterIds.join('/');
   if(changedRules||row.observed!==other.observed){
    const evidence=entry=>({natal:entry.natal,observed:entry.observed,rules:entry.matches});
    const a=activeCueGroup(row.matches),b=activeCueGroup(other.matches);
    changedAtBoth.push({position,axis,changedRules,a:evidence(row),b:evidence(other),
     ...(a===b?{}:{cueGroupChange:{a,b}})});
   }
  }
  return {position,axis,status:first?(second?'at-both':'only-a'):(second?'only-b':'neither')};
 });
 const sharedStates={both:0,onlyA:0,onlyB:0,neither:0};
 for(const row of positions){
  const key=({'at-both':'both','only-a':'onlyA','only-b':'onlyB',neither:'neither'})[row.status];
  if(key)sharedStates[key]++;
 }
 const {both,onlyA,onlyB,neither}=sharedStates;
 const checked=both+onlyA+onlyB+neither;
 const shared=checked?{checked,matchedA:both+onlyA,matchedB:both+onlyB,...sharedStates}:null;
 const delta=a.score===null||b.score===null||checked!==a.possible||checked!==b.possible?null:b.score-a.score;
 return {a:summary(a),b:summary(b),delta,shared,positions,changedAtBoth};
}

function evaluateClockPairs(coverage,a,b,visit){
 if(!coverage?.charts?.length||!a?.stem||!a?.branch||!b?.stem||!b?.branch)return null;
 const values=new Set();
 for(const natal of coverage.charts){
  const before=dailySignalFor(natal,a),after=dailySignalFor(natal,b);
  if(before.score===null||after.score===null)return null;
  values.add(after.score-before.score);
  visit?.(before.checks,after.checks);
 }
 return {profile:'jeong-ilun-clock-sensitivity@1',
  possibleDifferences:[...values].sort((x,y)=>x-y),
  distinctCharts:coverage.charts.length,clockBasis:coverage.clockBasis,
  validClockLabels:coverage.validLabels,clockOccurrences:coverage.occurrences};
}

/** Pair both observations with the same candidate chart, never independent extrema. */
export function dailyDifferenceAcrossClocks(coverage,a,b){
 return evaluateClockPairs(coverage,a,b);
}

const dailyLocationKey=({position,axis})=>position+':'+axis;
const outcomeNames=['neither','only-a','only-b','at-both'];

/** Keep conditional outcomes separate from the confirmed checks and aggregate difference. */
export function dailyDetailsAcrossClocks(coverage,a,b,checksA,checksB,{includeWitnesses=false}={}){
 const aggregate=()=>({clockSensitivity:evaluateClockPairs(coverage,a,b),withheldLocationOutcomes:null});
 if(coverage?.clockBasis!=='civil'||!checksA?.length||!checksB?.length)return aggregate();
 const right=new Map(checksB.map(row=>[dailyLocationKey(row),row]));
 const anchors=new Map(),pending=[];
 for(const row of [...checksA,...checksB]){
  if(!row.natal)continue;
  const key=dailyLocationKey(row);
  if(anchors.has(key)&&anchors.get(key)!==row.natal)return aggregate();
  anchors.set(key,row.natal);
 }
 for(const row of checksA){
  const key=dailyLocationKey(row),other=right.get(key);
  if(!anchors.has(key)&&row.status==='withheld'&&other?.status==='withheld'){
   pending.push({key,position:row.position,axis:row.axis,values:new Set(),witnesses:includeWitnesses?new Map():null,bothDayContrast:null});
  }
 }
 if(!anchors.size||!pending.length)return aggregate();
 let compatible=true;
 const clockSensitivity=evaluateClockPairs(coverage,a,b,(before,after)=>{
  if(!compatible)return;
  const leftRows=new Map(before.map(row=>[dailyLocationKey(row),row]));
  const rightRows=new Map(after.map(row=>[dailyLocationKey(row),row]));
  for(const [key,sign] of anchors){
   if(leftRows.get(key)?.natal!==sign||rightRows.get(key)?.natal!==sign){compatible=false;return;}
  }
  for(const item of pending){
   const {key,values,witnesses}=item;
   const one=leftRows.get(key),two=rightRows.get(key);
   if(!one||!two||one.natal!==two.natal||one.status==='withheld'||two.status==='withheld'){compatible=false;return;}
   const outcome=outcomeNames[(one.status==='active'?1:0)+(two.status==='active'?2:0)];
   values.add(outcome);
   if(witnesses){
    const evidence=row=>({observed:row.observed,rules:row.matches});
    const witness={outcome,natal:one.natal,first:evidence(one),second:evidence(two)};
    if(!witnesses.has(outcome))witnesses.set(outcome,witness);
    else if(outcome==='at-both'&&!item.bothDayContrast){
     // Two clock candidates can match on both days via different rules.
     // Retain one such contrast, not another instance of the same rule pair.
     const basis=example=>['first','second'].map(side=>example[side].rules.map(rule=>rule.id).sort().join(',')).join('/');
     if(basis(witness)!==basis(witnesses.get(outcome)))item.bothDayContrast=witness;
    }
   }
  }
 });
 const withheldLocationOutcomes=clockSensitivity&&compatible?pending.map(({position,axis,values})=>({
  position,axis,possible:outcomeNames.filter(state=>values.has(state)),
 })):null;
 const withheldLocationWitnesses=includeWitnesses&&withheldLocationOutcomes?
  pending.map(({position,axis,witnesses,bothDayContrast})=>({
   position,axis,examples:outcomeNames.flatMap(state=>witnesses.has(state)?[witnesses.get(state)]:[]),
   ...(bothDayContrast?{bothDayContrast}:{}),
  })):null;
 return {clockSensitivity,withheldLocationOutcomes,...(withheldLocationWitnesses?{withheldLocationWitnesses}:{})};
}
