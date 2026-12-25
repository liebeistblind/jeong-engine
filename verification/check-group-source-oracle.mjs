// Optional exhaustive abstract source-certificate audit. No birth data or predictions.
import assert from 'node:assert/strict';
import {sourceNecessity} from '../packages/pillars-core/source-necessity.mjs';
const names=['Hae','Myo','Mi','Ja',null],bits=[1,2,4,0,0],positions=['year','month','day','hour'],levels=['daeun','seun','wolun','ilun'];
const pop=Array.from({length:16},(_,x)=>x.toString(2).replaceAll('0','').length);
const mappings=new Map(levels.map((l,i)=>[l,1<<i]));
const routesToMask=routes=>routes.map(r=>r.reduce((m,x)=>m|mappings.get(x.level),0)).sort((a,b)=>a-b);
const maskToLevels=m=>levels.filter((_,i)=>m&(1<<i));
const counts={};
const canComplete=Array.from({length:9},(_,unknown)=>Array.from({length:8},(_,known)=>{
 let possible=new Set([known]);
 for(let i=0;i<unknown;i++)possible=new Set([...possible].flatMap(m=>[m,m|1,m|2,m|4]));
 return possible.has(7);
}));
let samples=0,unknownCases=0,routeCount=0;
const start=performance.now();
for(let number=0;number<5**8;number++){
 let value=number;const digits=Array.from({length:8},()=>{const d=value%5;value=Math.floor(value/5);return d;});
 const natal=Object.fromEntries(positions.map((p,i)=>[p,names[digits[i]]]));
 const periods=Object.fromEntries(levels.map((l,i)=>[l,names[digits[i+4]]]));
 const natalBits=digits.slice(0,4).reduce((a,d)=>a|bits[d],0);
 const unknownNatal=digits.slice(0,4).filter(d=>d===4).length, unknownPeriods=digits.slice(4).filter(d=>d===4).length;
 const valid=Array.from({length:16},(_,m)=>{
  let union=natalBits;
  for(let i=0;i<4;i++)if(m&(1<<i))union|=bits[digits[i+4]];
  return union===7;
 });
 const minimal=valid.flatMap((ok,m)=>ok&&!Array.from({length:4},(_,i)=>i).some(i=>(m&(1<<i))&&valid[m^(1<<i)])?[m]:[]);
 const allBits=digits.reduce((a,d)=>a|bits[d],0);
 const state=natalBits===7?'already-natal':valid[15]?unknownNatal?'observed-with-unresolved-natal-completion':'timing-completion':unknownNatal+unknownPeriods===0?'checked-absent':canComplete[unknownNatal+unknownPeriods][allBits]?'withheld':'bounded-absent';
 const min=minimal.length?Math.min(...minimal.map(m=>pop[m])):null;
 const necessary=natalBits===7?[]:minimal.length&&!unknownNatal?maskToLevels(minimal.reduce((a,b)=>a&b,15)):null;
 const global=natalBits===7?[]:necessary!==null&&!unknownPeriods?necessary:null;
 const singles=natalBits===7?[]:unknownNatal?null:maskToLevels(minimal.filter(m=>pop[m]===1).reduce((a,b)=>a|b,0));
 const observed=sourceNecessity(names.slice(0,3),natal,periods);
 const evidence={natal,periods};
 assert.deepEqual(routesToMask(observed.minimalRoutes),minimal,JSON.stringify(evidence));
 assert.equal(observed.status,state,JSON.stringify(evidence));
 assert.equal(observed.minimumCountAmongChecked,min,JSON.stringify(evidence));
 assert.deepEqual(observed.requiredAmongChecked,necessary);
 assert.deepEqual(observed.requiredAcrossAllLevels,global);
 assert.deepEqual(observed.individuallySufficientAmongChecked,singles);
 assert.equal(observed.unknownNatal.length,unknownNatal);
 assert.equal(observed.uncheckedLevels.length,unknownPeriods);
 samples++;if(unknownNatal||unknownPeriods)unknownCases++;
 routeCount+=minimal.length;counts[state]=(counts[state]??0)+1;
}
assert.equal(samples,390625);
console.log(JSON.stringify({scope:'exhaustive abstract 8-slot group evidence; three distinct target signs, other verified sign or unresolved per slot; exhaustive subset minimality and independent unknown completion reachability; no inferred birth chart',samples,unknownCases,routeCount,counts,wallMs:Math.round(performance.now()-start)},null,2));
