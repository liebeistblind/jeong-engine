import assert from 'node:assert/strict';
import {edgeContinuityProfiles,longestAtModeledEdge} from '../packages/pillars-core/timing-known-minute-continuity.mjs';
import {exactEdgeFeasibleRanges} from '../packages/pillars-core/timing-known-minute-edge-thresholds.mjs';
let seed=6392026;function rand(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>11)%n;}
let domains=0,points=0,runChecks=0,extremaChecks=0;
function brute(slices,paths,e){
 const elapsed=slices.at(-1).hi;let total=0,run=0,longest=0;
 for(let t=0;t<elapsed;t++){const s=slices.find(x=>x.lo<=t&&t<x.hi),yes=paths.every(k=>(t<e?s.before:s.after).has(k));if(yes){total++;run++;longest=Math.max(longest,run);}else run=0;}
 return {total,longest};
}
for(let i=0;i<4096;i++){
 const keys=Array.from({length:2+rand(5)},(_,i)=>'p'+i),slices=[];let t=0;
 for(let j=0,n=1+rand(7);j<n;j++){const d=1+rand(9);slices.push({lo:t,hi:t+d,before:new Set(keys.filter(()=>rand(2))),after:new Set(keys.filter(()=>rand(2)))});t+=d;}
 const features=[...keys.map(x=>[x]),keys],profiles=features.map(f=>edgeContinuityProfiles(slices,f));
 const conditions=keys.map(path=>({path,minimumMs:1+rand(t)})),joint=1+rand(t),continuous=rand(t+1),ranges=exactEdgeFeasibleRanges(slices,conditions,joint,continuous);
 for(let e=-1;e<=t+1;e++){
  const values=features.map(f=>brute(slices,f,e));
  for(let k=0;k<features.length;k++){assert.equal(longestAtModeledEdge(slices,profiles[k],e),values[k].longest);runChecks++;}
  if(e>=0&&e<=t){const jointValue=values.at(-1),want=values.slice(0,-1).every((x,k)=>x.total>=conditions[k].minimumMs)&&jointValue.total>=joint&&jointValue.longest>=continuous;
   assert.equal(ranges.some(r=>r.lo<=e&&e<=r.hi),want);points++;}
 }
 // Discrete modeled edge alternatives may skip many instants. Extrema
 // must still occur at neighbors of fixed slice boundaries or endpoints.
 const feasible=[...new Set([-1,t+1,...Array.from({length:1+rand(t+1)},()=>rand(t+1))])].sort((a,b)=>a-b);
 const at=new Set([feasible[0],feasible.at(-1)]);
 for(const s of slices)for(const time of [s.lo,s.hi]){const j=feasible.findIndex(x=>x>=time);if(j>=0){at.add(feasible[j]);if(j)at.add(feasible[j-1]);if(feasible[j]===time&&j+1<feasible.length)at.add(feasible[j+1]);}}
 for(let k=0;k<features.length;k++){const all=feasible.map(e=>brute(slices,features[k],e).longest),checked=[...at].map(e=>longestAtModeledEdge(slices,profiles[k],e));assert.equal(Math.min(...all),Math.min(...checked));assert.equal(Math.max(...all),Math.max(...checked));extremaChecks++;}
 domains++;
}
console.log(JSON.stringify({domains,thresholdPoints:points,runChecks,extremaChecks}));
