import {timingCueLane} from './timing-outlook.mjs';
import {tenGodFor} from './index.mjs';

export const READING_NATAL_ROOT_PROFILE='jeong-reading-natal-role-root@1';
const positions=['year','month','day','hour'];

/** The exact Korean hidden-stem roster; never choose a birth-hour candidate. */
export function natalRoleRootRoster(reading){
 const hidden=reading.hiddenStems??reading.confirmedHiddenStems;
 return {
  profile:hidden?.profile??null,
  positions:positions.map(position=>{
   const branch=hidden?.branches?.[position],roster=hidden?.byPillar?.[position];
   return {position,branch:branch??null,stems:branch&&roster?roster.map(({stem,role})=>({stem,role})):null};
  }),
 };
}

/** Exact-stem repetition is a trace, not a measure of strength. A period
 * touching that natal branch and a period merely repeating the stem are distinct. */
export function readingNatalRootContext(roster,stem,period=null){
 const sources=[],unresolved=[],phaseCounterparts=[];
 for(const {position,branch,stems} of roster.positions){
  if(!stems){unresolved.push(position);continue;}
  // The other polarity of the same element is related, but gives a
  // different Ten God. Keep it separate from an exact-stem root.
  for(const row of stems)if(row.stem!==stem&&tenGodFor(stem,row.stem).relation==='same-phase')
   phaseCounterparts.push({position,branch,stem:row.stem,hiddenRole:row.role});
  const matches=stems.filter(row=>row.stem===stem);
  if(!matches.length)continue;
  const observed=period?.positions?.[position]?.branch;
  const hasSameAnchor=!!(observed?.natal===branch&&observed?.observed&&Array.isArray(observed.matches));
  const rules=hasSameAnchor?observed.matches.filter(rule=>rule.category==='structural-relation')
   .map(({id,label})=>({id,label,lane:timingCueLane(id)})):null;
  sources.push({position,branch,roles:matches.map(row=>row.role),...(period?{observed:hasSameAnchor?observed.observed:null,rules}:{} )});
 }
 const month=sources.find(x=>x.position==='month');
 return {profile:READING_NATAL_ROOT_PROFILE,stem,roster:roster.profile,
  status:sources.length?'root-confirmed':unresolved.length?'root-unconfirmed':'no-exact-root-in-checked-chart',
  month:month?(month.roles.includes('principal')?'month-principal':'month-nonprincipal'):
   unresolved.includes('month')?'month-unconfirmed':'no-exact-root-in-month',
  sources,unresolved,phaseCounterparts};
}
