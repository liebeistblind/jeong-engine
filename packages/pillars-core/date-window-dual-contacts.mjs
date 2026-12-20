import {DATE_WINDOW_LEVELS} from './date-occupied-rule-duration.mjs';
import {timingCueLane} from './timing-outlook.mjs';

const axes=['stem','branch'];
const states=['same-contact','different-contacts','both-contact-unresolved','coordination-only','adjustment-only','neither','unresolved'];
const pairKey=({natal,observed})=>JSON.stringify([natal,observed]);

function summarizeAxis(slices,axis){
 const totals=Object.fromEntries(states.map(id=>[id,0]));
 const intervals=[];
 let anchor=null;
 for(const {startUtc,endExclusiveUtc,elapsedMs,natalEvidence} of slices){
  const occupied=new Map(),unchecked=[];
  for(const level of DATE_WINDOW_LEVELS){
   const basis=natalEvidence?.[level]?.[axis];
   if(!basis?.natal||!basis.observed||!Array.isArray(basis.matches)){unchecked.push(level);continue;}
   if(anchor!==null&&basis.natal!==anchor)return {status:'anchor-disagrees'};
   anchor=basis.natal;
   const key=pairKey(basis);
   const found=occupied.get(key)??{natal:basis.natal,observed:basis.observed,coordination:[],adjustment:[]};
   for(const rule of basis.matches){
    if(rule.category!=='structural-relation')continue;
    const lane=timingCueLane(rule.id);
    if(!['coordination','adjustment'].includes(lane)||found[lane].some(r=>r.level===level&&r.id===rule.id))continue;
    found[lane].push({id:rule.id,label:rule.label,level});
   }
   occupied.set(key,found);
  }
  const contacts=[...occupied.values()].filter(p=>p.coordination.length||p.adjustment.length);
  const same=contacts.some(p=>p.coordination.length&&p.adjustment.length);
  const support=contacts.some(p=>p.coordination.length),adjustment=contacts.some(p=>p.adjustment.length);
  const state=same?'same-contact':support&&adjustment?(unchecked.length?'both-contact-unresolved':'different-contacts'):
   unchecked.length?'unresolved':support?'coordination-only':adjustment?'adjustment-only':'neither';
  totals[state]+=elapsedMs;
  const row={startUtc,endExclusiveUtc,elapsedMs,state,contacts,unchecked};
  const previous=intervals.at(-1);
  if(previous?.endExclusiveUtc===startUtc&&previous.state===state&&
   JSON.stringify([previous.contacts,previous.unchecked])===JSON.stringify([contacts,unchecked])){
   previous.endExclusiveUtc=endExclusiveUtc;previous.elapsedMs+=elapsedMs;
  }else intervals.push(row);
 }
 return {status:'checked-intersections',natal:anchor,totals,intervals};
}

/** A balanced date window and its time constraints are separate. Partition
 * actual elapsed time once for each stem/branch axis, never combining them. */
export function compareOccupiedDateDualContacts(windows){
 if(!windows)return null;
 const read=window=>{
  if(!window?.slices?.length)return {status:window?.status??'not-checked',elapsedMs:null,axes:null};
  let measured=0,cursor=window.slices[0].startUtc;
  for(const slice of window.slices){
   if(slice.startUtc!==cursor||!Number.isSafeInteger(slice.elapsedMs)||slice.elapsedMs<=0||
    Date.parse(slice.endExclusiveUtc)-Date.parse(slice.startUtc)!==slice.elapsedMs)
    return {status:'interval-evidence-disagrees',elapsedMs:null,axes:null};
   cursor=slice.endExclusiveUtc;measured+=slice.elapsedMs;
  }
  return {status:window.status,elapsedMs:measured,axes:Object.fromEntries(axes.map(axis=>[axis,summarizeAxis(window.slices,axis)]))};
 };
 return {first:read(windows.first),second:read(windows.second)};
}
