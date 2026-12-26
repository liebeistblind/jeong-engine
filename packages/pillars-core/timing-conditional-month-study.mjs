// The application retains only a compact candidate-path index after preparing
// a bounded, checked calendar interval; detail queries do not retain raw slices.
import {prepareConditionalRoleIndexDirect} from './timing-conditional-occupied-roles.mjs';
import {compactCandidatePathIndex,prepareCompactCandidateLookup} from './timing-compact-candidate-path-index.mjs';
const withheld=reason=>Object.freeze({status:'withheld',reason});
const levels=['daeun','seun','wolun','ilun'];
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const preparedStudies=new WeakSet();
export const isPreparedTimingConditionalMonthStudy=x=>preparedStudies.has(x);
export function prepareTimingConditionalMonthStudy(birth,first,second,options={}){
 const raw=prepareConditionalRoleIndexDirect(birth,first,second,options);
 if(raw.status!=='prepared-conditional-role-duration-index')return withheld(raw.reason);
 if(raw.periodCoverage.daeun!==0||levels.slice(1).some(l=>raw.periodCoverage[l]!==raw.elapsedMs))return withheld('complete-calendar-window-required');
 const compact=compactCandidatePathIndex(raw);
 if(compact.status!=='shared-path-dictionary')return withheld(compact.reason);
 const lookup=prepareCompactCandidateLookup(compact);
 if(lookup.status!=='prepared-shared-path-dictionary')return withheld(lookup.reason);
 const mechanisms={};
 for(const k of compact.keys){const parsed=JSON.parse(k);const [day,mechanism,positions,fromStem,toStem,fromBranch,toBranch]=parsed;
  (mechanisms[mechanism]??=[]).push({key:k,day,positions,fromStem,toStem,fromBranch,toBranch});
 }
 const study=freeze({status:'prepared-conditional-month-study',scope:'same-whole-civil-chart-and-actual-elapsed-time',startUtc:raw.startUtc,endExclusiveUtc:raw.endExclusiveUtc,elapsedMs:raw.elapsedMs,
  periodCoverage:{...raw.periodCoverage},candidateCount:compact.cases.length,mechanisms,selectedBirthClock:null,countsAreProbabilities:false,
  query(conditions,minimumJointMs,minimumContinuousMs){return lookup.query(conditions,minimumJointMs,minimumContinuousMs);}});
 preparedStudies.add(study);return study;
}
