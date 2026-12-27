// Reuse the checked physical calendar domain. Preserve the existing public
// stem-only observation shape and the actual (not selected reference) Daeun.
import {resolveTimingPhysicalDomain,isTimingPhysicalDomain} from './timing-physical-domain.mjs';
import {prepareTimingStemAllocation,TIMING_STEM_ALLOCATION_PROFILE} from './timing-stem-allocation.mjs';
export {queryTimingStemAllocation,TIMING_STEM_ALLOCATION_PROFILE} from './timing-stem-allocation.mjs';
const withheld=reason=>({profile:TIMING_STEM_ALLOCATION_PROFILE,status:'withheld',reason,candidates:[]});
export function timingStemAllocationFor(birth,observation,options={}){
 const basis=resolveTimingPhysicalDomain(birth,observation,options);
 if(basis.status!=='checked')return withheld(basis.reason);
 return timingStemAllocationFromPhysicalDomain(basis);
}
export function timingStemAllocationFromPhysicalDomain(basis){
 if(!isTimingPhysicalDomain(basis))return withheld('trusted-physical-domain-required');
 const {charts,observed,unavailable,inactive,observationUtc,timeMode}=basis;
 return prepareTimingStemAllocation({charts,observed:Object.fromEntries(Object.entries(observed).map(([k,p])=>[k,p.stem])),unavailable,inactive,observationUtc,timeMode});
}
