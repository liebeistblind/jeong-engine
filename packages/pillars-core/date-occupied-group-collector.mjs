// Reuse checked physical group evidence for each exact root record;
// elapsed durations remain owned by the specific occupied slice or alternative.
import {createOccupiedGroupContext} from './date-occupied-group-context.mjs';
const identity=(a,b)=>a===b||JSON.stringify(a)===JSON.stringify(b);
export function createOccupiedGroupCollector(review){
 const context=createOccupiedGroupContext(review);if(!context)return null;
 const records=new Map();
 function compactWindow(window){
  if(window.status!=='compared')return window;
  // Commit a record to the shared dictionary only after the complete
  // underlying window has validated every slice and its physical record.
  const next=new Map();
  for(const slice of window.slices){
   const previous=next.get(slice.recordRef)??records.get(slice.recordRef);
   if(previous&&!identity(previous,slice.groups))return {status:'incompatible-physical-record',groups:[],slices:[]};
   if(!previous)next.set(slice.recordRef,slice.groups);
  }
  for(const [ref,groups] of next)records.set(ref,groups);
  return {...window,slices:window.slices.map(({groups,...slice})=>slice)};
 }
 return {
  row(window){
   const expanded=context.row(window);
   if(expanded.status!=='conditional-clocks')return compactWindow(expanded);
   return {...expanded,alternatives:expanded.alternatives.map(a=>({...a,window:a.window?compactWindow(a.window):null}))};
  },
  evidence(){return {scope:'confirmed-physical-membership-only',records:Object.fromEntries([...records].sort(([a],[b])=>a-b))};},
 };
}
export function restoreOccupiedGroupWindow(window,evidence){
 function restore(w){
  if(w.status!=='compared')return w;
  if(!w.slices.every(s=>Number.isSafeInteger(s.recordRef)&&Array.isArray(evidence?.records?.[s.recordRef])))return {status:'incompatible-physical-record',groups:[],slices:[]};
  return {...w,slices:w.slices.map(s=>({...s,groups:evidence.records[s.recordRef]}))};
 }
 return window.status==='conditional-clocks'?{...window,alternatives:window.alternatives.map(a=>({...a,window:a.window?restore(a.window):null}))}:restore(window);
}
