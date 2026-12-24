import {timingCueLane} from './timing-outlook.mjs';
import {relationshipNatalRoleEcho} from './relationship-natal-role-echo.mjs';
import {tenGodFor} from './index.mjs';

export const RELATIONSHIP_QUESTION_PROFILE='jeong-relationship-question-reading@3';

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
// Directional roles answer a different question from the selected pair's
// structural relation: a person's Day Stem is compared with the other's
// selected target. One missing target does not invalidate the other direction.
function targetRoleContext(row,axis,reference,targetChart,targetPosition,referenceRoster=null){
 const anchor=row?.anchor??null;
 const sign=axis==='stem'?row?.target??null:row?.hiddenRoster?.branch??null;
 const entries=axis==='stem'?(row?.role?[{slot:'visible',stem:row.target,roleId:row.role.id}]:[]):
  (row?.hiddenRoster?.slots??[]).filter(x=>x.role).map(x=>({slot:x.slot,stem:x.stem,roleId:x.role.id}));
 const derived=Boolean(anchor&&sign&&entries.length&&(axis==='stem'||row?.hiddenRoster?.status==='derived'));
 return {reference,targetChart,targetPosition,axis,anchor,sign,
  entries:derived?entries:[],
  ...(derived&&referenceRoster?{natalEcho:entries.map(entry=>({targetSlot:entry.slot,targetStem:entry.stem,targetRoleId:entry.roleId,...relationshipNatalRoleEcho(anchor,entry,referenceRoster)}))}:{}),
  status:derived?'derived':!anchor?'anchor-unconfirmed':!sign?'target-unconfirmed':'role-unconfirmed'};
}

function directionalQuestionContext(rolePositions,aPosition,bPosition,axis,natalRosters){
 return [
  targetRoleContext(rolePositions.aFromB?.[bPosition],axis,'A','B',bPosition,natalRosters?.a),
  targetRoleContext(rolePositions.bFromA?.[aPosition],axis,'B','A',aPosition,natalRosters?.b),
 ];
}

/** Compare the actual two selected pillars, not echoes found elsewhere in
 * either chart. Identical stems and opposite polarities share a phase but
 * are distinct evidence. Each directional Ten God is relative to the
 * recipient's own Day Stem; same role labels do not identify a shared stem. */
export function relationshipPairRoleCorrespondence(roleContext){
 const a=roleContext.find(x=>x.reference==='A'),b=roleContext.find(x=>x.reference==='B');
 if(!a||!b||a.targetChart!=='B'||b.targetChart!=='A'||a.axis!==b.axis)return null;
 const coverage={A:a.status,B:b.status};
 const status=a.status==='derived'&&b.status==='derived'?'checked':
  a.status==='derived'||b.status==='derived'?'partial':'unconfirmed';
 const base={status,coverage,axis:a.axis,aPosition:b.targetPosition,bPosition:a.targetPosition,links:[]};
 if(status!=='checked')return base;
 const links=[];
 // The B-reference row derives the role for A's actual selected stem;
 // the A-reference row derives the role for B's actual selected stem.
 for(const left of b.entries)for(const right of a.entries){
  const exact=left.stem===right.stem;
  if(!exact&&tenGodFor(left.stem,right.stem).relation!=='same-phase')continue;
  links.push({kind:exact?'same-stem':'opposite-polarity',
   a:{slot:left.slot,stem:left.stem,roleInB:left.roleId},b:{slot:right.slot,stem:right.stem,roleInA:right.roleId},
   roleAlignment:left.roleId===right.roleId?'same-role':'different-role'});
 }
 return {...base,links};
}

/** A selected relationship question can refer to the other person's same
 * natal target in multiple pairings. Preserve those question routes without
 * treating them as multiple actual role witnesses; never merge A and B. */
export function relationshipDirectionalQuestionSummary(blocks){
 return ['A','B'].map(reference=>{
  const targets=new Map(),groups=new Map();
  for(const block of blocks)for(const pair of block.evidence){
   const side=pair.roleContext?.find(x=>x.reference===reference);
   if(!side)continue;
   const {targetChart,targetPosition,axis,anchor,sign,status}=side;
   const key=JSON.stringify([targetChart,targetPosition,axis]);
   const route={block:block.id,aPosition:pair.aPosition,bPosition:pair.bPosition};
   const target=targets.get(key)??{targetChart,targetPosition,axis,anchor,sign,status,routes:[]};
   if(!target.routes.some(r=>r.block===route.block&&r.aPosition===route.aPosition&&r.bPosition===route.bPosition))target.routes.push(route);
   targets.set(key,target);
   if(status!=='derived')continue;
   for(const entry of side.entries){
    const id=JSON.stringify([anchor,entry.stem,entry.roleId]),record=groups.get(id)??{anchor,stem:entry.stem,roleId:entry.roleId,witnesses:[]};
    const witness=record.witnesses.find(x=>x.targetChart===targetChart&&x.targetPosition===targetPosition&&x.axis===axis&&x.slot===entry.slot);
    if(witness){
     if(!witness.routes.some(r=>r.block===route.block&&r.aPosition===route.aPosition&&r.bPosition===route.bPosition))witness.routes.push(route);
    }else record.witnesses.push({targetChart,targetPosition,axis,slot:entry.slot,sign,routes:[route]});
    groups.set(id,record);
   }
  }
  const coverage=[...targets.values()],checked=coverage.filter(x=>x.status==='derived').length;
  const roles=[...groups.values()].map(row=>{
   const positions=[...new Set(row.witnesses.map(x=>x.targetPosition))];
   const routeCount=row.witnesses.reduce((n,x)=>n+x.routes.length,0);
   return {...row,positions,routeCount,witnessCount:row.witnesses.length,
    type:positions.length>1?'multiple-positions':row.witnesses.length>1?'multiple-slots-one-position':routeCount>1?'same-witness-reused':'single-witness'};
  });
  return {reference,targetChart:reference==='A'?'B':'A',status:coverage.length&&checked===coverage.length?'checked':checked?'partial':'unconfirmed',coverage,roles};
 });
}

/** Group the reference person's actual natal witnesses, not the incoming
 * targets counted by directionalSummary. A physical reference slot may be
 * exact for one incoming stem and an opposite-polarity counterpart for
 * another. Treat the match type as a property of the link, not the slot. */
export function relationshipReferenceQuestionSummary(blocks,rosters){
 return ['A','B'].map(reference=>{
  const roster=reference==='A'?rosters.a:rosters.b;
  if(!roster)return null;
  const referenceUnchecked=roster.flatMap(row=>[
   ...(!row.visibleChecked?[{position:row.position,axis:'stem'}]:[]),
   ...(!row.hiddenChecked?[{position:row.position,axis:'branch'}]:[]),
  ]);
  const targets=new Map(),witnesses=new Map();
  let anchor=null;
  const routeKey=r=>JSON.stringify([r.block,r.aPosition,r.bPosition]);
  for(const block of blocks)for(const pair of block.evidence){
   const side=pair.roleContext?.find(x=>x.reference===reference);
   if(!side)continue;
   const {targetChart,targetPosition,axis,status}=side;
   if(side.anchor)anchor=side.anchor;
   const targetKey=JSON.stringify([targetChart,targetPosition,axis]);
   const route={block:block.id,aPosition:pair.aPosition,bPosition:pair.bPosition};
   const target=targets.get(targetKey)??{targetChart,targetPosition,axis,status,routes:[]};
   if(!target.routes.some(x=>routeKey(x)===routeKey(route)))target.routes.push(route);
   targets.set(targetKey,target);
   if(status!=='derived')continue;
   for(const echo of side.natalEcho??[])for(const [kind,entries] of [['exact',echo.exact],['counterpart',echo.counterparts]])for(const entry of entries){
    const witnessKey=JSON.stringify([entry.position,entry.slot,entry.stem]);
    const witness=witnesses.get(witnessKey)??{...entry,links:new Map()};
    const linkKey=JSON.stringify([targetChart,targetPosition,axis,echo.targetSlot,echo.targetStem,echo.targetRoleId,kind]);
    const link=witness.links.get(linkKey)??{targetChart,targetPosition,axis,slot:echo.targetSlot,stem:echo.targetStem,roleId:echo.targetRoleId,kind,routes:[]};
    if(!link.routes.some(r=>routeKey(r)===routeKey(route)))link.routes.push(route);
    witness.links.set(linkKey,link);witnesses.set(witnessKey,witness);
   }
  }
  const coverage=[...targets.values()],checked=coverage.filter(x=>x.status==='derived').length;
  const targetUnchecked=coverage.filter(x=>x.status!=='derived');
  const rows=[...witnesses.values()].map(({links,...w})=>{
   const incoming=[...links.values()];
   return {...w,links:incoming,linkCount:incoming.length,routeCount:incoming.reduce((n,x)=>n+x.routes.length,0),
    kinds:[...new Set(incoming.map(x=>x.kind))]};
  });
  return {reference,anchor,targetChart:reference==='A'?'B':'A',
   status:anchor&&checked&&referenceUnchecked.length===0&&!targetUnchecked.length?'checked':anchor&&checked?'partial':'unconfirmed',
   referenceUnchecked,targetUnchecked,witnessCount:rows.length,linkCount:rows.reduce((n,w)=>n+w.linkCount,0),
   routeCount:rows.reduce((n,w)=>n+w.routeCount,0),witnesses:rows};
 }).filter(Boolean);
}

export function relationshipQuestionEvidence(pairs,lens,rolePositions=null,natalRosters=null){
 const profile=Object.hasOwn(routes,lens)?routes[lens]:null;
 if(!profile)throw RangeError('Choose a relationship question.');
 const blocks=profile.map(([a,b,axis,id,label])=>{
  const coordinates=a===b?[[a,b]]:[[a,b],[b,a]];
  const evidence=coordinates.map(([aPosition,bPosition])=>{
   const pair=pairs.find(row=>row.aPosition===aPosition&&row.bPosition===bPosition)?.[axis];
   const roles=rolePositions?directionalQuestionContext(rolePositions,aPosition,bPosition,axis,natalRosters):null;
   const roleContext=roles?{roleContext:roles,pairRoleCorrespondence:relationshipPairRoleCorrespondence(roles)}:{};
   if(!pair||pair.status==='withheld')return {aPosition,bPosition,axis,status:'unconfirmed',left:pair?.left??null,right:pair?.right??null,rules:[],...roleContext};
   const rules=pair.structural.map(({id,label})=>({id,label,lane:timingCueLane(id)}));
   const coordination=rules.some(rule=>rule.lane==='coordination'),adjustment=rules.some(rule=>rule.lane==='adjustment');
   const status=coordination&&adjustment?'mixed':coordination?'coordination':adjustment?'adjustment':rules.length?'other-structural':'no-structural-match';
   return {aPosition,bPosition,axis,status,left:pair.left,right:pair.right,rules,...roleContext};
  });
  return {id,label,evidence};
 });
 return {profile:RELATIONSHIP_QUESTION_PROFILE,lens,blocks,...(rolePositions?{directionalSummary:relationshipDirectionalQuestionSummary(blocks)}:{}),
  ...(rolePositions&&natalRosters?{referenceSummary:relationshipReferenceQuestionSummary(blocks,natalRosters)}:{})};
}
