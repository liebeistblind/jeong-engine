// Conservative structural bounds on missing Daeun evidence. The actual observed
// path masks are retained; unconfirmed slices are not a chosen birth instant.
// Each compatible upper slice may be possible independently, not necessarily
// with the same unrecorded birth second throughout the interval.
import {dayPillarReferenceFor,hiddenStemsFor} from './index.mjs';
const known=new Set(['seun','wolun','ilun']);
function describe(key){const [,,positions,from,to,ba,bb]=JSON.parse(key);return positions.split('>').map((p,i)=>{const [level,axis,slot]=p.split('/');return {level,axis,slot,stem:i?to:from,branch:i?bb:ba}})}
function coherent(ep){let stem=null,branch=null;for(const e of ep)if(e.level==='daeun'){if(e.axis==='stem'){if(stem&&stem!==e.stem)return false;stem=e.stem;}else if(e.axis==='branch'){if(branch&&branch!==e.branch)return false;branch=e.branch;if(!hiddenStemsFor(branch).some(x=>x.role===e.slot&&x.stem===e.stem))return false;}else return false;}return !stem||!branch||Boolean(dayPillarReferenceFor(stem,branch));}
const checkedMatches=(c,e)=>{const p=c[e.level];if(typeof p!=='string')return false;const [stem,branch]=p.split(' ');return e.axis==='stem'?stem===e.stem:branch===e.branch&&hiddenStemsFor(branch).some(h=>h.role===e.slot&&h.stem===e.stem);};
export function prepareKnownMinuteStructuralBounds(raw,observedMasks){
 if(raw?.status!=='checked-known-minute-month'||!Array.isArray(raw.slices)||!(observedMasks instanceof Map))return null;
 const durations=raw.slices.map(s=>s.elapsedMs),elapsed=raw.elapsedMs,observed=new Map(observedMasks),missing=[];
 if(!durations.length||durations.some(x=>!Number.isSafeInteger(x)||x<=0)||durations.reduce((a,b)=>a+b,0)!==elapsed)return null;
 for(const [i,s] of raw.slices.entries()){
  const bit=1n<<BigInt(i);
  if(!['stable','before-first','before-birth'].includes(s.daeunStatus))missing.push({bit,checked:Object.fromEntries([...known].map(k=>[k,s.checked[k]]))});
 }
 const allBits=(1n<<BigInt(durations.length))-1n,cache=new Map();
 if([...observed].some(([key,mask])=>typeof key!=='string'||typeof mask!=='bigint'||mask<=0n||mask>allBits))return null;
 const pathInfo=key=>{
  if(cache.has(key)){const value=cache.get(key);cache.delete(key);cache.set(key,value);return value;}
  const ep=describe(key),lower=observed.get(key)??0n,uses=ep.some(e=>e.level==='daeun');let upper=lower;
  if(uses&&coherent(ep))for(const row of missing)if(ep.filter(e=>known.has(e.level)).every(e=>checkedMatches(row.checked,e)))upper|=row.bit;
  const v={ep,lower,upper};if(cache.size>=128)cache.delete(cache.keys().next().value);cache.set(key,v);return v;
 };
 return Object.freeze({query(conditions,minimumJoint,minimumContinuous=0){
  const threshold=x=>Number.isSafeInteger(x)&&x>0&&x<=elapsed;
  if(!Array.isArray(conditions)||conditions.length<2||conditions.length>6||!threshold(minimumJoint)||!Number.isSafeInteger(minimumContinuous)||minimumContinuous<0||minimumContinuous>elapsed||conditions.some(x=>!x||!observed.has(x.path)||!threshold(x.minimumMs))||new Set(conditions.map(x=>x.path)).size!==conditions.length)return null;
  const n=conditions.length,all=(1<<n)-1,p=conditions.map(x=>pathInfo(x.path)),memo=new Map();
  const measure=mask=>{if(memo.has(mask))return memo.get(mask);let total=0,longest=0,run=0;for(let i=0;i<durations.length;i++){if(mask&(1n<<BigInt(i))){total+=durations[i];run+=durations[i];longest=Math.max(longest,run)}else run=0;}const m={total,longest};memo.set(mask,m);return m;};
  const L=p.map(x=>measure(x.lower)),U=p.map(x=>measure(x.upper)),lEnough=L.map((x,i)=>x.total>=conditions[i].minimumMs),uEnough=U.map((x,i)=>x.total>=conditions[i].minimumMs),low=[allBits],high=[allBits],states=[true],subsets=[{subset:0,status:true}];
  for(let s=1;s<=all;s++){
   const b=s&-s,i=31-Math.clz32(b),ids=conditions.flatMap((_,i)=>s&(1<<i)?[i]:[]),ok=coherent(ids.flatMap(i=>p[i].ep));low[s]=low[s^b]&p[i].lower;high[s]=ok?high[s^b]&p[i].upper:0n;
   if(low[s]&~high[s])return null;
   const l=measure(low[s]),h=measure(high[s]);const yes=ids.every(i=>lEnough[i])&&l.total>=minimumJoint&&l.longest>=minimumContinuous,no=ids.some(i=>!uEnough[i])||h.total<minimumJoint||h.longest<minimumContinuous;states[s]=yes?true:no?false:null;subsets.push({subset:s,status:states[s],lower:l,upper:h,coherent:ok});
  }
  const conflicts=[];for(let s=1;s<=all;s++)if(states[s]===false){const members=conditions.flatMap((_,i)=>s&(1<<i)?[i]:[]);if(members.every(i=>states[s^(1<<i)]!==false))conflicts.push(members);}
  return {individual:L.map((x,i)=>({lower:x,upper:U[i],status:lEnough[i]?true:uEnough[i]?null:false})),subsets,conflicts,shared:subsets[all],sameCandidate:lEnough.every(Boolean)?true:uEnough.every(Boolean)?null:false,nullable:true,elapsed};
 },cacheSize:()=>cache.size,paths:observed.size,missingSlices:missing.length});
}
