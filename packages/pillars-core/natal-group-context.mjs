// Conditional natal group evidence. A seasonal meeting (방합) is not
// a three-harmony (삼합), and two observed meeting signs are not a half harmony.
// Contacts, seasonal membership and physical support do not decide transformation.
import {seasonalPhaseState} from './seasonal-phase.mjs';
import {NATAL_INTERACTION_RULES,natalInteractionRulesFor} from './natal-interactions.mjs';

const patterns=NATAL_INTERACTION_RULES.filter(r=>r.id==='seasonal-meeting');
const positions=['year','month','day','hour'],signRoles=['opening','center','turning'];
const kinds=['exact-stem-root','same-phase-root','resource-support'];
const harmonyPatterns=NATAL_INTERACTION_RULES.filter(r=>r.id==='three-harmony');
const roleLabels=['growth','king','storage'];
export function harmonyPrerequisites(stems,branches){
 const missingBranches=positions.filter(p=>!branches[p]);
 const missingStems=positions.filter(p=>!stems[p]);
 return harmonyPatterns.flatMap(rule=>{
  const participants=Object.fromEntries(roleLabels.map((role,i)=>[role,positions.filter(p=>branches[p]===rule.signs[i])]));
  const present=roleLabels.filter(role=>participants[role].length);
  // Fewer than two known distinct roles cannot establish a pair.
  if(present.length<2)return [];
  const king=participants.king.length?'observed':missingBranches.length?'withheld':'checked-absent';
  const full=present.length===3?'observed':missingBranches.length>=3-present.length?'withheld':'checked-absent';
  const half=participants.king.length&&present.length>=2?'observed':king==='withheld'?'withheld':'checked-absent';
  const exposed=positions.filter(p=>stems[p]?.element===rule.associatedPhase).map(position=>({position,stem:stems[position].stem}));
  const exposedState=exposed.length?'observed':missingStems.length?'withheld':'checked-absent';
  const contacts=[];
  for(const role of present)for(const p of participants[role])for(const q of positions){
   if(p===q||!branches[q])continue;
   if(natalInteractionRulesFor('branch',branches[p],branches[q]).some(r=>r.id==='six-clash'))contacts.push({role,position:p,sign:branches[p],otherPosition:q,otherSign:branches[q]});
  }
  const kingClashes=contacts.filter(x=>x.role==='king');
  return [{phase:rule.associatedPhase,signRoles:Object.fromEntries(roleLabels.map((role,i)=>[role,rule.signs[i]])),participants,present,king,full,half,
   exposure:{state:exposedState,visible:exposed,dayOnly:exposed.length===1&&exposed[0].position==='day',withheld:missingStems},
   clash:{king:kingClashes,others:contacts.filter(x=>x.role!=='king'),unresolved:missingBranches},
   transformation:'not-determined'}];
 });
}

export function seasonalMeetingObserved(branches){
 const unknown=positions.filter(p=>!branches[p]);
 return patterns.flatMap(rule=>{
  const participants=Object.fromEntries(signRoles.map((k,i)=>[k,positions.filter(p=>branches[p]===rule.signs[i])]));
  const present=signRoles.filter(k=>participants[k].length);
  if(present.length<2)return [];
  const absent=signRoles.filter(k=>!participants[k].length);
  return [{id:'seasonal-meeting',phase:rule.associatedPhase,signRoles:Object.fromEntries(signRoles.map((k,i)=>[k,rule.signs[i]])),
   participants,present,absent,complete:absent.length===0?'observed':unknown.length>=absent.length?'withheld':'checked-absent',
   unresolved:unknown, // Not a half-combination classification.
   observedDistinctSigns:present.length,transformation:'not-determined'}];
 });
}
function sharedGrounding(physical,group){
 const participating=new Set(Object.values(group.participants).flat());
 const month=physical.witnesses['month/branch'];
 const season=month?{status:'checked',branch:month.branch,monthPhase:month.element,state:seasonalPhaseState(month.element,group.phase),
  role:Object.entries(group.participants).find(([,p])=>p.includes('month'))?.[0]??'outside-group'}:{status:'withheld',branch:null,monthPhase:null,state:null,role:null};
 const exposed=physical.roots.flatMap(root=>{
  const ref=physical.witnesses[root.reference];if(ref?.element!==group.phase)return [];
  const contacts=root.byBranch.map(row=>({position:row.position,branch:row.branch,scope:!row.branch?'withheld':participating.has(row.position)?'participant':'outside-group',branchKind:row.branchKind,hidden:row.hidden}));
  const support=Object.fromEntries(kinds.map(kind=>[kind,{
   participant:contacts.filter(c=>c.scope==='participant').flatMap(c=>c.hidden?.filter(r=>r.kind===kind).map(r=>r.id)??[]),
   outside:contacts.filter(c=>c.scope==='outside-group').flatMap(c=>c.hidden?.filter(r=>r.kind===kind).map(r=>r.id)??[]),
   withheld:contacts.filter(c=>!c.hidden).map(c=>c.position)
  }]));
  return [{position:ref.position,stem:ref.stem,reference:root.reference,contacts,support}];
 });
 return {participating,season,exposed};
}
function groupContacts(branches,participating){
  // Enumerate each physical unordered pair once. One pair may retain several
  // structural and symbolic rules; no independent votes or global priority.
  const contacts=[];
  for(let i=0;i<positions.length;i++)for(let j=i+1;j<positions.length;j++){
   const a=positions[i],b=positions[j];
   if(!participating.has(a)&&!participating.has(b)||!branches[a]||!branches[b])continue;
   const rules=natalInteractionRulesFor('branch',branches[a],branches[b]).map(r=>({id:r.id,category:r.category}));
   if(rules.length)contacts.push({positions:[a,b],signs:[branches[a],branches[b]],membership:participating.has(a)&&participating.has(b)?'both-participants':'participant-and-outside',rules});
  }
 return contacts;
}
function seasonalMeetingForPhysical(physical){
 const branches=Object.fromEntries(positions.map(p=>[p,physical.witnesses[p+'/branch']?.branch??null]));
 return seasonalMeetingObserved(branches).map(group=>{
  const {participating,season,exposed}=sharedGrounding(physical,group);
  const contacts=groupContacts(branches,participating);
  const withheldStems=positions.filter(p=>!physical.witnesses[p+'/stem']);
  return {...group,season,exposure:{state:exposed.length?'observed':withheldStems.length?'withheld':'checked-absent',witnesses:exposed,withheldStems},contacts};
 });
}
export function groupOverlaps(harmony,meeting){
 const rows=[]; for(const h of harmony)for(const m of meeting){
  const p=new Set(Object.values(h.participants).flat()),q=new Set(Object.values(m.participants).flat());
  const shared=positions.filter(k=>p.has(k)&&q.has(k));
  if(shared.length)rows.push({threeHarmony:h.phase,seasonalMeeting:m.phase,sharedPositions:shared,threeHarmonyOnly:positions.filter(k=>p.has(k)&&!q.has(k)),
   meetingOnly:positions.filter(k=>q.has(k)&&!p.has(k)),completeStates:[h.full,m.complete],relationship:'shared-branch-witness-not-shared-verdict'});
 }
 return rows;
}
export function natalGroupedInteractionsFromPhysical(physical){
 const stems=Object.fromEntries(positions.map(position=>[position,physical.witnesses[position+'/stem']??null]));
 const branches=Object.fromEntries(positions.map(position=>[position,physical.witnesses[position+'/branch']?.branch??null]));
 const harmony=harmonyPrerequisites(stems,branches).map(group=>{
  const {participating,season,exposed}=sharedGrounding(physical,group);
  return {id:'three-harmony',...group,season,rootedExposure:exposed,contacts:groupContacts(branches,participating)};
 }),meeting=seasonalMeetingForPhysical(physical);
 return {profile:'jeong-natal-group-context@1',harmony,meeting,overlaps:groupOverlaps(harmony,meeting),physicalWitnesses:physical.witnesses};
}


