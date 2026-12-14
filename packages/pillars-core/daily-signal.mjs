import {NATAL_INTERACTION_PROFILE,natalInteractionRulesFor} from './natal-interactions.mjs';

export const DAILY_SIGNAL_PROFILE='jeong-ilun-visible-activation@1';
const positions=['year','month','day','hour'];
const axes=['stem','branch'];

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
 const confirmed=checks.filter(row=>row.status!=='withheld').length;
 const activated=checks.filter(row=>row.status==='active').length;
 const possible=checks.length;
 return {profile:DAILY_SIGNAL_PROFILE,ruleProfile:NATAL_INTERACTION_PROFILE,
  status:confirmed===possible?'complete':confirmed?'partial':'withheld',
  score:confirmed===possible?activated:null,confirmed,activated,possible,
  possibleScoreRange:confirmed&&confirmed<possible?{min:activated,max:activated+possible-confirmed}:null,checks};
}
