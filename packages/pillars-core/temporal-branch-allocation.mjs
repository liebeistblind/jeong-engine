// Timing adapter for the shared physical allocation engine. A selected
// reference period cannot authorize absence; only actual inactive Daeun can.
import {preparePhysicalBranchAllocation} from './physical-branch-allocation.mjs';
const positions=['year','month','day','hour','daeun','seun','wolun','ilun'],groups=['natal','period'];
export function prepareTemporalBranchAllocation(branches,scope='all',{inactive=[]}={}){
 if(!['all','natal','period','cross'].includes(scope))return {status:'withheld',reason:'invalid-scope'};
 if(!Array.isArray(inactive)||inactive.length>1||inactive.some(p=>p!=='daeun'))return {status:'withheld',reason:'invalid-inactive-period-partition'};
 const result=preparePhysicalBranchAllocation(branches,scope,{positions,groups,inactive});
 if(result.status!=='prepared-physical-branch-priority-hypothesis')return result;
 return Object.freeze({...result,status:'prepared-temporal-branch-priority-hypothesis'});
}
