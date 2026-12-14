import {NATAL_INTERACTION_PROFILE,natalInteractionRulesFor} from './natal-interactions.mjs';

export const DAILY_SIGNAL_PROFILE='jeong-ilun-visible-activation@1';
const positions=['year','month','day','hour'];
const axes=['stem','branch'];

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
 return {profile:DAILY_SIGNAL_PROFILE,ruleProfile:NATAL_INTERACTION_PROFILE,...summarizeDailyChecks(checks),checks};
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
    changedAtBoth.push({position,axis,changedRules,a:evidence(row),b:evidence(other)});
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

/** Pair both observations with the same candidate chart, never independent extrema. */
export function dailyDifferenceAcrossClocks(coverage,a,b){
 if(!coverage?.charts?.length||!a?.stem||!a?.branch||!b?.stem||!b?.branch)return null;
 const values=new Set();
 for(const natal of coverage.charts){
  const before=dailySignalFor(natal,a).score,after=dailySignalFor(natal,b).score;
  if(before===null||after===null)return null;
  values.add(after-before);
 }
 return {profile:'jeong-ilun-clock-sensitivity@1',
  possibleDifferences:[...values].sort((x,y)=>x-y),
  distinctCharts:coverage.charts.length,clockBasis:coverage.clockBasis,
  validClockLabels:coverage.validLabels,clockOccurrences:coverage.occurrences};
}
