// Private research: deduplicate exact identities without joining charts or elapsed slots.
// Validate/copy immutable internal index at preparation. Bounds are prototype limits.
import {queryConditionalDurationConjunction} from './timing-conditional-duration-conjunction.mjs';
const withheld=reason=>({status:'withheld',reason});
const validInt=x=>Number.isSafeInteger(x)&&x>0;
const validText=(x,max=512)=>typeof x==='string'&&x.length>0&&x.length<=max;
const maxCandidates=64,maxSlices=1024,maxKeys=16384;
const validateDuration=(ds,elapsed)=>Array.isArray(ds)&&ds.length>0&&ds.length<=maxSlices&&Array.from(ds).every(validInt)&&ds.reduce((a,b)=>a+b,0)===elapsed;
function validateMask(m,n){
 if(typeof m!=='string'||!m.length||m.length>Math.ceil(n/4)||!/^[1-9a-f][0-9a-f]*$/.test(m))return false;
 return BigInt('0x'+m)<(1n<<BigInt(n));
}
function sameDurations(a,b){return a.length===b.length&&a.every((v,i)=>v===b[i]);}
function checkedBase(index,status){return index?.status===status&&validInt(index.elapsedMs)&&Array.isArray(index.cases)&&index.cases.length>0&&index.cases.length<=maxCandidates&&Array.from(index.cases).every(c=>c&&validText(c.basis)&&validText(c.dayStem,32)&&validateDuration(c.durations,index.elapsedMs)&&sameDurations(c.durations,index.cases[0].durations))&&new Set(index.cases.map(c=>c.basis)).size===index.cases.length;}
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x)}return x;};
export function compactCandidatePathIndex(index){
 if(!checkedBase(index,'prepared-conditional-role-duration-index')||index.cases.some(c=>!c.masks||typeof c.masks!=='object'||Array.isArray(c.masks)||Object.keys(c.masks).length>maxKeys||Object.entries(c.masks).some(([key,mask])=>!validText(key)||!validateMask(mask,c.durations.length))))return withheld('invalid-index');
 const keys=[...new Set(index.cases.flatMap(c=>Object.keys(c.masks)))].sort();if(!keys.length||keys.length>maxKeys)return withheld('invalid-path-roster');
 const ids=new Map(keys.map((s,i)=>[s,i]));
 const cases=index.cases.map(c=>{const entries=Object.entries(c.masks).map(([key,mask])=>[ids.get(key),mask]).sort((a,b)=>a[0]-b[0]);return {basis:c.basis,dayStem:c.dayStem,durations:c.durations.slice(),pathIds:entries.map(x=>x[0]),masks:entries.map(x=>x[1])};});
 return freeze({status:'shared-path-dictionary',elapsedMs:index.elapsedMs,keys,cases});
}
export function prepareCompactCandidateLookup(input){
 if(!checkedBase(input,'shared-path-dictionary')||!Array.isArray(input.keys)||!input.keys.length||input.keys.length>maxKeys||Array.from(input.keys).some((k,i)=>!validText(k)||(i&&k<=input.keys[i-1])))return withheld('invalid-index');
 const had=new Set();
 for(const c of input.cases){
  if(!Array.isArray(c.pathIds)||!Array.isArray(c.masks)||c.pathIds.length!==c.masks.length||c.pathIds.length>input.keys.length||Array.from(c.pathIds).some((id,i)=>!Number.isSafeInteger(id)||id<0||id>=input.keys.length||(i&&id<=c.pathIds[i-1]))||Array.from(c.masks).some(m=>!validateMask(m,c.durations.length)))return withheld('invalid-path-mask');
  for(const id of c.pathIds)had.add(id);
 }
 if(had.size!==input.keys.length)return withheld('uncovered-path-roster');
 // Never retain caller-mutated array references or substitute distinct timelines.
 const compact=freeze({status:input.status,elapsedMs:input.elapsedMs,keys:input.keys.slice(),cases:input.cases.map(c=>({basis:c.basis,dayStem:c.dayStem,durations:c.durations.slice(),pathIds:c.pathIds.slice(),masks:c.masks.slice()}))});
 const ids=new Map(compact.keys.map((k,i)=>[k,i]));
 function lookup(c,id){let lo=0,hi=c.pathIds.length;while(lo<hi){const m=(lo+hi)>>1;if(c.pathIds[m]<id)lo=m+1;else hi=m}return c.pathIds[lo]===id?c.masks[lo]:undefined;}
 return Object.freeze({status:'prepared-shared-path-dictionary',query(conditions,minimumJointMs,minimumContinuousMs){
  if(!Array.isArray(conditions)||conditions.length<2||conditions.length>6||Array.from(conditions).some(c=>!c||!validText(c.path)||!validInt(c.minimumMs)||c.minimumMs>compact.elapsedMs))return withheld('invalid-condition-domain');
  if(conditions.some(c=>!ids.has(c.path)))return withheld('exact-path-unavailable');
  const cases=compact.cases.map(c=>({basis:c.basis,dayStem:c.dayStem,durations:c.durations,masks:Object.fromEntries(conditions.flatMap(x=>{const mask=lookup(c,ids.get(x.path));return mask===undefined?[]:[[x.path,mask]]}))}));
  return queryConditionalDurationConjunction({status:'prepared-conditional-role-duration-index',elapsedMs:compact.elapsedMs,cases},conditions,minimumJointMs,minimumContinuousMs);
 }});
}
