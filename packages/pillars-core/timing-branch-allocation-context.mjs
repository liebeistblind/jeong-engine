// Shared timing context. Both modes use the same immutable, calendar-checked
// birth/observation domain. A reference Daeun is never selected automatically.
import {resolveTimingPhysicalDomain,isTimingPhysicalDomain,timingPhysicalDomainInputs} from './timing-physical-domain.mjs';
import {prepareObservedTemporalBranchContextFromPhysicalDomain as observed} from './temporal-branch-observation.mjs';
import {fromPhysicalDomain as conditional} from './temporal-branch-conditional-daeun.mjs';
const scopes=['natal','period','cross','all'],cache=new WeakMap();
const withheld=(reason,extra={})=>({status:'withheld',reason,...extra,countsAreProbabilities:false,actualEffect:'not-established'});
export function prepareTimingBranchAllocationContext(birth,observation,options={}){
 const basis=resolveTimingPhysicalDomain(birth,observation,options);if(basis.status!=='checked')return withheld(basis.reason);
 return prepareTimingBranchAllocationContextFromPhysicalDomain(basis);
}
export function prepareTimingBranchAllocationContextFromPhysicalDomain(basis){
 if(!isTimingPhysicalDomain(basis))return withheld('trusted-physical-domain-required');
 if(cache.has(basis))return cache.get(basis);
 const physical=observed(basis);if(physical.status!=='prepared-temporal-branch-observation')return physical;
 const input=timingPhysicalDomainInputs(basis);
 const admissible=!input.birth.birthTime&&['forward','reverse','birth-rule'].includes(input.direction)&&basis.unavailable.length===1&&basis.unavailable[0]==='daeun'&&!basis.inactive.length;
 let alternative;
 const checkedScope=s=>scopes.includes(s);
 function possible(scope){
  if(!checkedScope(scope)||scope==='natal')return withheld('conditional-period-scope-required');
  if(!admissible)return withheld('conditional-daeun-domain-not-available');
  alternative??=conditional(basis);return alternative;
 }
 const facade=Object.freeze({status:'prepared-timing-branch-allocation-context',
  coverage(){return structuredClone({observationUtc:basis.observationUtc,timeMode:basis.timeMode,observed:physical.observed,unavailable:basis.unavailable,inactive:basis.inactive,natalCandidateCount:physical.candidateCount,
   conditionalDaeunAdmissible:admissible,countsAreProbabilities:false,actualEffect:'not-established'});},
  observedOverview(scope='all'){if(!checkedScope(scope))return withheld('invalid-scope');return physical.overview(scope);},
  observedQuery(ids,scope='all'){if(!checkedScope(scope))return withheld('invalid-scope');return physical.query(ids,scope);},
  conditionalCatalog(scope='all'){const model=possible(scope);return model.status==='prepared-temporal-branch-conditional-daeun'?model.catalog(scope):model;},
  conditionalQuery(questions,scope='all'){const model=possible(scope);return model.status==='prepared-temporal-branch-conditional-daeun'?model.query(questions,scope):model;}
 });
 cache.set(basis,facade);return facade;
}
