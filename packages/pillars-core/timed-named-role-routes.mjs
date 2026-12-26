// Incoming timing roles: incoming timing roles augment, oppose, or replace physically
// grounded named-role paths. No period mass enters a natal strength model;
// structural paths and narrow counter-roles are not effective outcomes.
import {tenGodFor} from './index.mjs';
import {physicalPeriodWitnesses,compactPeriodRootExposure,restorePeriodRootExposure} from './timing-root-exposure.mjs';
const positions=['year','month','day','hour'],levels=['daeun','seun','wolun','ilun'];
const res=['direct-resource','indirect-resource'],wealth=['direct-wealth','indirect-wealth'],auth=['direct-officer','seven-killings'];
const definitions=[
 ['eating-god-controls-seven-killings',['eating-god'],['seven-killings'],res],
 ['hurting-officer-controls-seven-killings',['hurting-officer'],['seven-killings'],res],
 ['hurting-officer-resource',res,['hurting-officer'],wealth],
 ['direct-officer-resource',['direct-officer'],res,[]],
 ['seven-killings-resource',['seven-killings'],res,[]],
 ['eating-god-generates-wealth',['eating-god'],wealth,[]],
 ['hurting-officer-generates-wealth',['hurting-officer'],wealth,[]],
 ['wealth-generates-authority',wealth,auth,[]]
];
export const TIMED_NAMED_ROLE_DEFINITIONS=Object.freeze(definitions.map(([id,from,to,absence])=>Object.freeze([id,Object.freeze([...from]),Object.freeze([...to]),Object.freeze([...absence])])));
const withheld=reason=>({status:'withheld',reason,mechanisms:[]}),equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const scope=(source,target)=>source.kind==='natal'?target.kind==='natal'?'natal':'natal-to-period':target.kind==='natal'?'period-to-natal':source.position===target.position?'same-period':'cross-period';
const status=(specified,ids,unknown)=>!specified?'not-specified':ids.length?'counter-role-observed':unknown.length?'withheld':'checked-absent';
function checked(timing){
 const x=timing?.rootExposure,at=timing?.balanceContext?.at;
 if(!x?.witnesses||!at||!x.pairs||!Array.isArray(x.groups))return null;
 let v;try{v=restorePeriodRootExposure(compactPeriodRootExposure(x),x.witnesses);}catch{return null;}if(!v)return null;
 const w=v.witnesses,natal={},available={};
 for(const p of positions){
  const visible=w[p+'/stem'],branch=w[p+'/branch'],roster=Object.keys(w).filter(id=>id.startsWith(p+'/hidden/'));
  available[p]={visible:!!visible,hidden:!!branch&&roster.length>0};
  for(const id of [p+'/stem',p+'/branch',...roster])if(w[id])natal[id]=w[id];
 }
 for(const l of levels){
  const expected=physicalPeriodWitnesses(l,at[l]),actual=Object.keys(w).filter(id=>id.startsWith(l+'/'));
  if(!expected){if(actual.length)return null;available[l]={visible:false,hidden:false};continue;}
  if(Object.keys(expected).length!==actual.length||Object.entries(expected).some(([id,e])=>!w[id]||Object.entries(e).some(([k,y])=>w[id][k]!==y)))return null;
  available[l]={visible:true,hidden:true};
 }
 return {w,natal,available};
}
const witnessBox=(id,w,day)=>{
 const position=w.position??w.source,kind=positions.includes(position)?'natal':'period';
 return {id,position,kind,axis:w.axis==='stem'?'visible':'hidden',slot:w.axis==='stem'?'visible':w.role??w.slot,
  stem:w.stem,phase:w.element,polarity:w.polarity,branch:w.branch??null,role:tenGodFor(day,w.stem).id};
};
const route=(a,b)=>({key:a.id+'>'+b.id,from:a.id,to:b.id,scope:scope(a,b),sources:[a.position,b.position],sourceAxis:a.axis,targetAxis:b.axis,fromSign:a.stem,toSign:b.stem,fromBranch:a.branch,toBranch:b.branch});
export function timedNamedRoleRoutes(timing){
 const b=checked(timing);if(!b)return withheld('invalid-checked-physical-basis');
 const day=b.w['day/stem'];if(!day)return withheld('day-stem-unconfirmed');
 const witnesses={};for(const [id,w] of Object.entries(b.w)){if(id==='day/stem'||!w.stem)continue;witnesses[id]=witnessBox(id,w,day.stem);}
 const list=Object.values(witnesses),unknownNatal=positions.flatMap(p=>['visible','hidden'].filter(axis=>!(p==='day'&&axis==='visible')&&!b.available[p][axis]).map(axis=>p+'/'+axis)),unknownPeriods=levels.filter(l=>!b.available[l].visible||!b.available[l].hidden);
 const mechanisms=TIMED_NAMED_ROLE_DEFINITIONS.map(([id,from,to,absence])=>{
  const a=list.filter(w=>from.includes(w.role)),z=list.filter(w=>to.includes(w.role)),counter=list.filter(w=>absence.includes(w.role)),pairs=a.flatMap(x=>z.map(y=>route(x,y)));
  const natalCounter=counter.filter(w=>w.kind==='natal').map(w=>w.id),periodCounter=counter.filter(w=>w.kind==='period').map(w=>w.id);
  const scopes=Object.fromEntries(['natal','natal-to-period','period-to-natal','same-period','cross-period'].map(k=>[k,pairs.filter(p=>p.scope===k).length]));
  return {id,sourceRoles:[...from],targetRoles:[...to],absenceRoles:[...absence],pairs,scopes,
   natalCriterion:status(absence.length>0,natalCounter,unknownNatal),periodCounterStatus:status(absence.length>0,periodCounter,unknownPeriods),
   natalCounter,periodCounter,fullPattern:'not-determined'};
 });
 return {status:'observed-timed-named-role-routes',scope:'exact-natal-and-period-witnesses-only',observation:timing.observation,dayStem:day.stem,
  natalBasis:b.natal,availability:b.available,unknownNatal,unknownPeriods,witnesses,mechanisms,natalStrengthAltered:false,preferredElement:null};
}
