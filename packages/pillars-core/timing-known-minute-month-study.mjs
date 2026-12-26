// Known-recorded-minute counterpart to the conditional unknown-hour study.
// The same actual natal chart is retained. Uncertain Daeun time is excluded
// from confirmed path durations; no birth second is filled in.
import {prepareKnownMinuteMonthlyRoleBasis} from './timing-known-minute-role-basis.mjs';
import {prepareRecordedMinuteVariableEdgeStudy} from './timing-known-minute-variable-edge.mjs';
import {compactCandidatePathIndex,prepareCompactCandidateLookup} from './timing-compact-candidate-path-index.mjs';
const withheld=reason=>Object.freeze({status:'withheld',reason});
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
function daeunPath(k){try{return JSON.parse(k)[2].split('>').some(x=>x.startsWith('daeun/'));}catch{return false;}}
const preparedStudies=new WeakSet();
export const isPreparedTimingKnownMinuteMonthStudy=x=>preparedStudies.has(x);
export function prepareTimingKnownMinuteMonthStudy(birth,first,second,options={}){
 let raw;try{raw=prepareKnownMinuteMonthlyRoleBasis(birth,first,second,options);}catch{return withheld('known-minute-basis-unavailable');}
 if(raw.status!=='checked-known-minute-month')return withheld(raw.reason);
 const durations=raw.slices.map(s=>s.elapsedMs),masks=new Map();if(durations.reduce((a,b)=>a+b,0)!==raw.elapsedMs||raw.coverage.daeun+raw.notActiveDaeunMs+raw.unresolvedDaeunMs!==raw.elapsedMs)return withheld('incomplete-known-minute-basis');
 for(const [i,slice] of raw.slices.entries()){
  if(new Set(slice.pathKeys).size!==slice.pathKeys.length)return withheld('duplicate-physical-path-within-slice');
  const bit=1n<<BigInt(i);for(const k of slice.pathKeys)masks.set(k,(masks.get(k)??0n)|bit);
 }
 const compact=compactCandidatePathIndex({status:'prepared-conditional-role-duration-index',elapsedMs:raw.elapsedMs,cases:[{basis:raw.basis,dayStem:raw.dayStem,durations,masks:Object.fromEntries([...masks].map(([k,v])=>[k,v.toString(16)]))}]});
 if(compact.status!=='shared-path-dictionary')return withheld(compact.reason);
 const lookup=prepareCompactCandidateLookup(compact);
 if(lookup.status!=='prepared-shared-path-dictionary')return withheld(lookup.reason);
 const mechanisms={};for(const key of compact.keys){const [day,mechanism,positions,fromStem,toStem,fromBranch,toBranch]=JSON.parse(key);(mechanisms[mechanism]??=[]).push({key,day,mechanism,positions,fromStem,toStem,fromBranch,toBranch});}
 const modeled=raw.uncertainDaeunMs>0&&raw.uncertainDaeunMs===raw.unresolvedDaeunMs?prepareRecordedMinuteVariableEdgeStudy(birth,first,second,options):null;
 const exactModeled=modeled?.status==='prepared-recorded-minute-variable-edge-study'?modeled:null;
 const study=freeze({modeledEdgeScope:exactModeled?.scope??null,modeledEdgeRange:exactModeled?.edgeRange??null,
  queryModeled(conditions,minimumJointMs,minimumContinuousMs=0){return exactModeled?exactModeled.query(conditions,minimumJointMs,minimumContinuousMs):withheld('single-verified-modeled-edge-required');},
  status:'prepared-known-minute-month-study',scope:'stable-recorded-minute-path-duration',startUtc:raw.startUtc,endExclusiveUtc:raw.endExclusiveUtc,elapsedMs:raw.elapsedMs,periodCoverage:{...raw.coverage},candidateCount:1,mechanisms,uncertainDaeunMs:raw.uncertainDaeunMs,unresolvedDaeunMs:raw.unresolvedDaeunMs,notActiveDaeunMs:raw.notActiveDaeunMs,birthSecondSelected:false,countsAreProbabilities:false,
  query(conditions,minimumJointMs,minimumContinuousMs){
   const result=lookup.query(conditions,minimumJointMs,minimumContinuousMs);if(result.status==='withheld')return result;
   const partial=raw.unresolvedDaeunMs>0&&conditions.some(c=>daeunPath(c.path));
   // A confirmed duration is a lower bound when the required Daeun was not
   // checked throughout. Never present a failed lower-bound threshold as
   // a proof that the modeled alternatives cannot satisfy it.
   if(partial&&!result.jointPossible){
    const uncertain=conditions.map(c=>daeunPath(c.path));
    return {...result,status:'known-minute-duration-unconfirmed',observedJointPossible:false,jointPossible:null,everyCandidateJoint:null,
      individualPossible:result.individualPossible.map((yes,i)=>yes||!uncertain[i]?yes:null),
      sameCandidatePossible:result.sameCandidatePossible?true:null,
      pairs:result.pairs.map(x=>({...x,possible:!x.possible&&(uncertain[x.first]||uncertain[x.second])?null:x.possible})),
      allPairsPossible:result.allPairsPossible?true:null,minimalConflicts:[],
      stableDurationOnly:true,unresolvedDaeunMs:raw.unresolvedDaeunMs,birthSecondSelected:false};
   }
   return {...result,observedJointPossible:result.jointPossible,stableDurationOnly:partial,unresolvedDaeunMs:partial?raw.unresolvedDaeunMs:0,birthSecondSelected:false};
  }});
 preparedStudies.add(study);return study;
}
