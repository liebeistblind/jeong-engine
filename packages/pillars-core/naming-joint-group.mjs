// Private prototype: symbolic relations to two physically anchored group contexts,
// using the SAME whole chart and a consistent option per name occurrence.
import {namingPhaseRelation} from './naming-review.mjs';
import {namingGroupCandidateByChart} from './naming-group-compact.mjs';
import {NATAL_INTERACTION_RULES} from './natal-interactions.mjs';
const phases=['Wood','Fire','Earth','Metal','Water'];
const relations=['same-phase','forward-generation','reverse-generation','forward-restraint','reverse-restraint'];
const bit=p=>1<<phases.indexOf(p);
const phaseNames=m=>phases.filter(p=>m&bit(p));
const groupId=g=>g.id+'/'+g.phase;
const withheld=reason=>({status:'withheld',reason});
function actualRows(view,groupPhase,channel){
 const rows=view.symbolicByPhase?.[groupPhase]?.[channel];if(!Array.isArray(rows))return null;
 const out=[];
 for(const [index,r] of rows.entries()){
  if(r.index!==index||!Array.isArray(r.options)||new Set(r.options.map(o=>o.phase)).size!==r.options.length
    ||r.options.some(o=>!phases.includes(o.phase)||o.relationToGroup!==namingPhaseRelation(o.phase,groupPhase)))return null;
  if(r.primaryPhase!=null&&(r.options.length!==1||r.options[0].phase!==r.primaryPhase))return null;
  if(r.primaryPhase==null&&r.options.some(o=>o.status!=='experimental-alternative'))return null;
  out.push({index:r.index,part:r.part,status:r.status,primaryPhase:r.primaryPhase??null,options:r.options.map(o=>({phase:o.phase,status:o.status}))});
 }
 return out;
}
export function namePhaseMasks(rows){
 let masks=new Set([0]),fixedMask=0;
 for(const r of rows){
  if(r.primaryPhase)fixedMask|=bit(r.primaryPhase);
  if(!r.options.length)continue;
  masks=new Set([...masks].flatMap(m=>r.options.map(o=>m|bit(o.phase))));
 }
 const unresolved=rows.filter(r=>!r.options.length&&r.status!=='no-consonant-onset').map(r=>r.index);
 return {masks:[...masks].sort((a,b)=>a-b),fixedMask,unresolved};
}
export function jointNameGroupCondition(context,{chart=null,first,second,channel='sound',firstRelation,secondRelation}={}){
 if(context?.status!=='checked'||context.nameAddsPhysicalBranch!==false||context.nameAddsPhysicalRoot!==false)return withheld('group-basis-unavailable');
 if(first===second||!['sound','meaning'].includes(channel)||!relations.includes(firstRelation)||!relations.includes(secondRelation))return withheld('unsupported-query');
 const basis=chart?namingGroupCandidateByChart(context,chart)?.basis:context.confirmed;
 if(!basis||!Array.isArray(basis.groups)||!Array.isArray(basis.unknownPositions))return withheld('whole-chart-unavailable');
 const a=basis.groups.filter(g=>groupId(g)===first),b=basis.groups.filter(g=>groupId(g)===second);
 if(a.length!==1||b.length!==1)return withheld('two-physically-anchored-group-contexts-required');
 // In four natal positions two distinct complete three-branch rosters cannot
 // coexist when their union has more than four distinct signs. A group with
 // two known roles is a checked partial context, never a completed group.
 const contextState=g=>{
  if(!g.signRoles||!g.participants||Object.keys(g.signRoles).length!==3)return null;
  const canonical=NATAL_INTERACTION_RULES.find(r=>r.id===g.id&&r.associatedPhase===g.phase),expectedRoles=g.id==='three-harmony'?['growth','king','storage']:['opening','center','turning'];
  if(!canonical||!expectedRoles.every((role,i)=>g.signRoles[role]===canonical.signs[i]&&Array.isArray(g.participants[role]))||Object.keys(g.participants).length!==3)return null;
  if(expectedRoles.some(role=>g.participants[role].some(p=>basis.unknownPositions.includes(p))))return null;
  if(chart&&!expectedRoles.every(role=>g.participants[role].every(p=>chart[p]?.split(' ').at(-1)===g.signRoles[role])))return null;
  const present=Object.keys(g.signRoles).filter(role=>Array.isArray(g.participants[role])&&g.participants[role].length);
  const members=present.flatMap(role=>g.participants[role]);
  if(present.length<2||new Set(Object.values(g.signRoles)).size!==3||new Set(members).size!==members.length)return null;
  if(members.some(p=>!['year','month','day','hour'].includes(p)))return null;
  const expected=present.length===3?'observed':basis.unknownPositions.length>=3-present.length?'withheld':'checked-absent';
  return g.completeness===expected?{completeness:g.completeness,confirmedRoles:present,missingRoles:Object.keys(g.signRoles).filter(role=>!present.includes(role)),positions:Object.fromEntries(present.flatMap(role=>g.participants[role].map(p=>[p,g.signRoles[role]])))}:null;
 };
 const aState=contextState(a[0]),bState=contextState(b[0]);
 if(!aState||!bState)return withheld('invalid-physical-context');
 const sharedPositions=Object.keys(aState.positions).filter(p=>bState.positions[p]!=null);
 if(sharedPositions.some(p=>aState.positions[p]!==bState.positions[p]))return withheld('conflicting-natal-group-contexts');
 if(aState.completeness==='observed'&&bState.completeness==='observed'&&new Set([...Object.values(a[0].signRoles),...Object.values(b[0].signRoles)]).size>4)return withheld('incompatible-complete-group-membership');
 const left=actualRows(context,a[0].phase,channel),right=actualRows(context,b[0].phase,channel);
 if(!left||!right||JSON.stringify(left)!==JSON.stringify(right))return withheld('incompatible-symbolic-occurrences');
 const {masks,fixedMask,unresolved}=namePhaseMasks(left);
 const test=(m,g,r)=>phaseNames(m).some(p=>namingPhaseRelation(p,g.phase)===r);
 const possibleA=masks.some(m=>test(m,a[0],firstRelation)),possibleB=masks.some(m=>test(m,b[0],secondRelation));
 const together=masks.filter(m=>test(m,a[0],firstRelation)&&test(m,b[0],secondRelation));
 const declared=test(fixedMask,a[0],firstRelation)&&test(fixedMask,b[0],secondRelation);
 const status=declared?'declared':together.length===masks.length?'all-declared-hypotheses':together.length?'some-declared-hypotheses':unresolved.length?'unconfirmed':possibleA&&possibleB?'separate-only':'not-observed';
 return {status,scope:'symbolic-name-channel-same-whole-chart-and-consistent-occurrence-options',first,second,channel,firstRelation,secondRelation,
  firstContext:aState,secondContext:bState,sharedPositions,firstPossible:possibleA,secondPossible:possibleB,togetherPossible:together.length>0,unresolvedOccurrences:unresolved,
  supportingPhaseSets:together.map(phaseNames),distinctPhasePresenceStates:masks.length,
  nameAddsPhysicalBranch:false,nameAddsPhysicalRoot:false,transformation:'not-determined'};
}
