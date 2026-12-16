import {timingCueLane} from './timing-outlook.mjs';

export const RELATIONSHIP_QUESTION_PROFILE='jeong-relationship-question-reading@2';

// Each context chooses what to inspect. Chart signs, rules and natal
// temperature are unchanged. This is an explicit project interpretation
// policy, not a list of universal requirements for a type of relationship.
const routes={
 partners:[
  ['day','day','branch','shared-commitments','Personal expectations in a close relationship'],
  ['day','hour','branch','personal-space','Personal rhythms and plans for the future'],
 ],
 'partners-dating':[
  ['day','day','stem','dating-exchange','How each person starts a conversation or makes a plan'],
  ['day','month','branch','dating-setting','Personal preferences and the setting in which you meet'],
 ],
 'partners-commitment':[
  ['day','day','branch','commitment-expectations','Private expectations about a shared commitment'],
  ['month','month','branch','commitment-routines','How existing routines fit into a shared plan'],
  ['day','hour','branch','commitment-space','Personal space and plans beyond the immediate decision'],
 ],
 'partners-repair':[
  ['day','day','branch','repair-expectations','Which expectations need to be made explicit'],
  ['day','day','stem','repair-response','How each person responds during the conversation'],
  ['day','hour','stem','repair-follow-through','How an agreed change might be carried out'],
 ],
 collaboration:[
  ['month','month','stem','working-roles','Roles and how work is coordinated'],
  ['day','month','stem','individual-role','How each person acts within the other person’s work rhythm'],
 ],
 family:[
  ['year','year','branch','family-background','Shared or different family expectations'],
  ['year','day','branch','family-personal','Where family expectations meet personal needs'],
 ],
 friends:[
  ['day','day','stem','everyday-friendship','How the two people show up in everyday exchanges'],
  ['month','day','branch','friendship-rhythm','Fit between social rhythms and personal preferences'],
 ],
 care:[
  ['hour','hour','branch','care-routines','Daily care routines and capacity'],
  ['day','hour','stem','care-boundaries','How personal needs meet a care routine'],
 ],
 mentoring:[
  ['month','month','branch','learning-environment','Expectations around the learning environment'],
  ['day','month','stem','feedback-styles','How personal styles meet a learning structure'],
 ],
 communication:[
  ['day','day','stem','communication-style','Direct exchange between the two people'],
  ['day','month','branch','setting','How the context may change the exchange'],
 ],
};
export function relationshipQuestionEvidence(pairs,lens){
 const profile=Object.hasOwn(routes,lens)?routes[lens]:null;
 if(!profile)throw RangeError('Choose a relationship question.');
 const blocks=profile.map(([a,b,axis,id,label])=>{
  const coordinates=a===b?[[a,b]]:[[a,b],[b,a]];
  const evidence=coordinates.map(([aPosition,bPosition])=>{
   const pair=pairs.find(row=>row.aPosition===aPosition&&row.bPosition===bPosition)?.[axis];
   if(!pair||pair.status==='withheld')return {aPosition,bPosition,axis,status:'unconfirmed',left:pair?.left??null,right:pair?.right??null,rules:[]};
   const rules=pair.structural.map(({id,label})=>({id,label,lane:timingCueLane(id)}));
   const coordination=rules.some(rule=>rule.lane==='coordination'),adjustment=rules.some(rule=>rule.lane==='adjustment');
   const status=coordination&&adjustment?'mixed':coordination?'coordination':adjustment?'adjustment':rules.length?'other-structural':'no-structural-match';
   return {aPosition,bPosition,axis,status,left:pair.left,right:pair.right,rules};
  });
  return {id,label,evidence};
 });
 return {profile:RELATIONSHIP_QUESTION_PROFILE,lens,blocks};
}
