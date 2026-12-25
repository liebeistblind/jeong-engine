// Project distinct group membership through already checked
// booking intervals. No new calendar times and no selected repeated clock.
import {NATAL_INTERACTION_RULES} from './natal-interactions.mjs';
import {physicalPeriodWitnesses} from './timing-root-exposure.mjs';
import {observedBranchAssignments} from './timing-branch-routes.mjs';
const levels=['daeun','seun','wolun','ilun'],positions=['year','month','day','hour'];
const groups=NATAL_INTERACTION_RULES.filter(x=>['three-harmony','seasonal-meeting'].includes(x.id));
const states=['natal-complete','timing-completion','observed-with-unresolved-natal-completion','withheld','bounded-absent','checked-absent'];
const canonical=x=>JSON.stringify(Object.entries(x).sort(([a],[b])=>a.localeCompare(b)));
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const groupKey=r=>r.id+'/'+r.associatedPhase;
export function absentGroupState(unfilled,unknown){return !unknown?'checked-absent':unfilled>unknown?'bounded-absent':'withheld';}
export function createOccupiedGroupContext(review){
 const root=review.rootExposureEvidence,dict=review.balanceEvidence;
 if(!root?.natalWitnesses||!Array.isArray(root.records)||!Array.isArray(dict?.periods))return null;
 const natal=Object.fromEntries(positions.map(p=>[p,root.natalWitnesses[p+'/branch']?.branch??null]));
 const knownNatal=new Set(Object.values(natal).filter(Boolean)),unknownNatal=positions.filter(p=>!natal[p]);
 const relevant=groups.filter(g=>g.signs.some(s=>knownNatal.has(s))),memo=new Map();
 function checkedRecord(slice){
  if(!Number.isSafeInteger(slice.recordRef)||!Array.isArray(slice.originalPeriodRefs)||slice.originalPeriodRefs.length!==4)return null;
  const record=root.records[slice.recordRef];if(!record||!same(record.periodRefs,slice.originalPeriodRefs)||!record.witnessRefs)return null;
  if(memo.has(slice.recordRef))return memo.get(slice.recordRef);
  if(record.periodRefs.some(i=>!Number.isSafeInteger(i)||!dict.periods[i]))return null;
  const available={},witnesses={};for(const [i,l] of levels.entries()){
   const at=dict.periods[record.periodRefs[i]],w=physicalPeriodWitnesses(l,at);if(!w)continue;
   Object.assign(witnesses,w);const branch=Object.values(w).find(x=>x.axis==='branch')?.branch;if(!branch)return null;available[l]=branch;
  }
  if(canonical(witnesses)!==canonical(record.witnessRefs))return null;
  const unknownLevels=levels.filter(l=>!available[l]);
  const views=relevant.map(g=>{
   const missing=g.signs.filter(s=>!knownNatal.has(s));
   const routes=observedBranchAssignments(g.signs,knownNatal,available);
   let state;
   if(!missing.length)state='natal-complete';
   else if(routes.length)state=unknownNatal.length?'observed-with-unresolved-natal-completion':'timing-completion';
   else {
    const unknownSlots=unknownNatal.length+unknownLevels.length,unfilled=missing.filter(sign=>!Object.values(available).includes(sign));
    state=absentGroupState(unfilled.length,unknownSlots);
   }
   return {key:groupKey(g),id:g.id,phase:g.associatedPhase,signs:g.signs,state,unfilledSigns:missing.filter(sign=>!Object.values(available).includes(sign)),unknownSlots:unknownNatal.length+unknownLevels.length,natalMembers:g.signs.map(sign=>({sign,positions:positions.filter(p=>natal[p]===sign)})),unknownNatal,unknownLevels,routes:routes.filter(r=>r.length)};
  });memo.set(slice.recordRef,views);return views;
 }
 function window(w){
  if(w?.status!=='compared')return {status:w?.status??'unconfirmed',groups:[],slices:[]};
  let cursor=Date.parse(w.startUtc);const start=cursor,end=Date.parse(w.endExclusiveUtc);
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||end<=start||end-start!==w.elapsedMs||!w.slices?.length)return {status:'unconfirmed',groups:[],slices:[]};
  const calculations=[];for(const s of w.slices){const a=Date.parse(s.startUtc),b=Date.parse(s.endExclusiveUtc);if(a!==cursor||b<=a||b-a!==s.elapsedMs||!Number.isSafeInteger(s.elapsedMs)||s.elapsedMs<=0)return {status:'unconfirmed',groups:[],slices:[]};const view=checkedRecord(s);if(!view)return {status:'incompatible-physical-record',groups:[],slices:[]};calculations.push({startUtc:s.startUtc,endExclusiveUtc:s.endExclusiveUtc,elapsedMs:s.elapsedMs,recordRef:s.recordRef,groups:view});cursor=b;}
  if(cursor!==end)return {status:'unconfirmed',groups:[],slices:[]};
  const totals=new Map();for(const g of relevant)totals.set(groupKey(g),{id:g.id,phase:g.associatedPhase,signs:g.signs,durations:Object.fromEntries(states.map(k=>[k,0])),routes:new Map()});
  for(const s of calculations)for(const view of s.groups){const t=totals.get(view.key);t.durations[view.state]+=s.elapsedMs;for(const route of view.routes){const k=JSON.stringify(route);if(!t.routes.has(k))t.routes.set(k,{route,elapsedMs:0});t.routes.get(k).elapsedMs+=s.elapsedMs;}}
  return {status:'compared',scope:'confirmed-physical-membership-only',elapsedMs:w.elapsedMs,groups:[...totals.values()].map(({routes,...g})=>({...g,routes:[...routes.values()]})),slices:calculations};
 }
 return {row(w){if(w?.status==='conditional-clocks')return {status:'conditional-clocks',selected:null,alternatives:w.alternatives.map(a=>({id:a.id,status:a.status,window:a.status==='calendar-checked'&&a.window?window(a.window):null}))};return window(w);}};
}
