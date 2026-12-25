// A symbolic name phase is not a physical stem/branch or
// a missing branch that can complete a natal group.
import {natalGroupedInteractionsFromPhysical} from './natal-group-context.mjs';
import {namingPhaseRelation} from './naming-review.mjs';
import {exactNamingCandidateKeys} from './naming-grounding.mjs';
const positions=['year','month','day','hour'],key=chart=>positions.every(p=>typeof chart?.[p]==='string')?positions.map(p=>chart[p]).join('|'):null;
function actualGroupBasis(physical){
 const v=natalGroupedInteractionsFromPhysical(physical),groups=[...v.harmony,...v.meeting].map(g=>{
  const roots=g.rootedExposure??g.exposure.witnesses;
  return {id:g.id,phase:g.phase,completeness:g.full??g.complete,signRoles:g.signRoles,participants:g.participants,season:g.season,
   physicalExposure:roots.map(r=>({reference:r.reference,stem:r.stem,exactInside:r.support['exact-stem-root'].participant,samePhaseInside:r.support['same-phase-root'].participant,resourceInside:r.support['resource-support'].participant,withheld:r.support['exact-stem-root'].withheld})),transformation:'not-determined'};
 });
 const ids=new Set(groups.flatMap(g=>g.physicalExposure.flatMap(r=>[r.reference,...r.exactInside,...r.samePhaseInside,...r.resourceInside])));
 return {scope:'physical-natal-groups-only',unknownPositions:positions.filter(p=>!physical.witnesses[p+'/branch']),groups,physicalWitnesses:Object.fromEntries([...ids].filter(id=>physical.witnesses[id]).map(id=>[id,physical.witnesses[id]]))};
}
export function namingGroupBasisFor(natal){
 const physical=natal.groundingBasis;if(!physical?.confirmed)return {status:'withheld',confirmed:null,candidates:null};
 const confirmed=actualGroupBasis(physical.confirmed),expected=physical.candidates,other=natal.balanceBasis?.candidates;
 if(expected===null&&!other)return {status:'checked',confirmed,candidates:null};
 if(!Array.isArray(expected)||!Array.isArray(other)||!exactNamingCandidateKeys(expected.map(x=>key(x.chart)),other.map(x=>key(x.chart))))return {status:'incompatible-natal-basis',confirmed,candidates:null};
 return {status:'checked',confirmed,candidates:expected.map(c=>({chart:c.chart,basis:actualGroupBasis(c.physical)}))};
}
function symbolicChannels(review){
 const alternatives=new Map((review.sounds.conditional?.onsets??[]).map(x=>[x.index,x.phases]));
 const sound=review.sounds.entries.map((r,index)=>({index,part:r.part,syllable:r.syllable,symbol:r.symbol??null,primaryPhase:r.phase,status:r.status,options:r.phase?[{phase:r.phase,status:'declared-primary'}]:(alternatives.get(index)??[]).map(phase=>({phase,status:'experimental-alternative'}))}));
 const meaning=review.meanings.entries.map((r,index)=>({index,part:r.part,label:r.label??null,primaryPhase:r.phase,status:r.status,options:r.phase?[{phase:r.phase,status:'declared-symbolic-meaning'}]:[]}));
 return {sound,meaning};
}
function compareBasis(basis,channels){return {...basis,groups:basis.groups.map(g=>({...g,symbolicRelation:Object.fromEntries(Object.entries(channels).map(([k,v])=>[k,v.map(row=>({...row,options:row.options.map(x=>({...x,relationToGroup:namingPhaseRelation(x.phase,g.phase)}))}))])),nameAddsPhysicalBranch:false,nameAddsPhysicalRoot:false}))};}
export function compareNameToGroupBasis(basis,review){
 if(!basis?.confirmed)return {status:'withheld',confirmed:null,candidates:null};
 const channels=symbolicChannels(review),confirmed=compareBasis(basis.confirmed,channels);
 return {status:basis.status,confirmed,candidates:basis.candidates?.map(c=>({chart:c.chart,...compareBasis(c.basis,channels)}))??null,scope:'symbolic-name-to-existing-natal-groups-only'};
}
