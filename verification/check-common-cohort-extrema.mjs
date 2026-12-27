import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {intersectRecordedMinuteCohorts} from '../packages/pillars-core/date-cohort-intervals.mjs';
import {commonExtremaOrders as choose} from '../packages/pillars-core/date-common-cohort-extrema.mjs';
const proof=spawnSync(process.env.LEAN??'lean',['--run',fileURLToPath(new URL('./CommonCohortExtrema.lean',import.meta.url))],{encoding:'utf8',maxBuffer:4*1024*1024});assert.equal(proof.status,0,proof.stderr+proof.stdout);
const masks=m=>{const rs=[];for(let i=0;i<8;i++)if((m>>i)&1){const p=rs.at(-1);if(p?.hi===i)p.hi=i+1;else rs.push({lo:i,hi:i+1});}return rs;};
const rev=m=>{let n=0;for(let i=0;i<8;i++)if((m>>i)&1)n|=1<<(7-i);return n;};
const bound=xs=>xs.length?[Math.min(...xs),Math.max(...xs)]:[0,0];
let checked=0;
for(const line of proof.stdout.trim().split('\n')){
 const [a,b,yes,amin,amax,bmin,bmax]=line.split(' ').map(Number);
 for(const forward of [false,true]){
  const common=intersectRecordedMinuteCohorts(masks(forward?rev(a):a),masks(forward?rev(b):b));
  const selected=choose(common,[],forward,8);
  assert.equal(!!selected.length,!!yes);
  const old=selected.map(i=>Math.max(0,Math.min(9,i*2-3))),next=selected.map(i=>13-Math.max(5,Math.min(13,i*2)));
  assert.deepEqual(bound(old),[amin,amax]);assert.deepEqual(bound(next),[bmin,bmax]);checked++;
 }
}
assert.equal(checked,131072);


import {edgeContinuityProfiles,longestAtModeledEdge} from '../packages/pillars-core/timing-known-minute-continuity.mjs';
const clocks=[-2,0,1,2,3,5,6,8,9,12,14,16],edges=[0,3,8,12],weights=edges.slice(1).map((x,i)=>x-edges[i]),count=clocks.length;
const critical=[0,count-1];for(const t of edges){for(let i=0;i<count;i++)if(clocks[i]===t){critical.push(i);if(i>0)critical.push(i-1);if(i+1<count)critical.push(i+1);}else if(i>0&&clocks[i-1]<t&&clocks[i]>t){critical.push(i-1,i);}}
function cohortIntervals(bits){const out=[];for(let i=0;i<count;i++)if(bits&(1<<i)){const a=out.at(-1);if(a?.hi===i)a.hi++;else out.push({lo:i,hi:i+1});}return out;}
function metrics(old,next,t){let total=0,longest=0,run=0;for(let i=0;i<weights.length;i++){const d=weights[i],before=Math.max(0,Math.min(d,t-edges[i]));for(const [on,ms] of [[old>>i&1,before],[next>>i&1,d-before]]){if(!ms)continue;if(on){total+=ms;run+=ms;longest=Math.max(longest,run);}else run=0;}}return [total,longest];}
function minmax(xs){return [0,1].flatMap(i=>[Math.min(...xs.map(x=>x[i])),Math.max(...xs.map(x=>x[i]))]);}
let cases=0;for(let old=0;old<8;old++)for(let next=0;next<8;next++){
 const slices=weights.map((_,i)=>({lo:edges[i],hi:edges[i+1],before:new Set(old&(1<<i)?['x']:[]),after:new Set(next&(1<<i)?['x']:[])})),p=edgeContinuityProfiles(slices,['x']);
 for(let bits=1;bits<(1<<count);bits++){
  for(const forward of [false,true]){
   const ranges=cohortIntervals(bits),orders=choose(ranges,critical,forward,count),all=Array.from({length:count},(_,i)=>i).filter(i=>bits&(1<<(forward?count-i-1:i)));
   assert.ok(orders.every(i=>all.includes(i)));
   const expected=minmax(all.map(i=>metrics(old,next,clocks[i]))),actual=minmax(orders.map(i=>metrics(old,next,clocks[i])));
   assert.deepEqual(actual,expected);for(const i of orders)assert.equal(longestAtModeledEdge(slices,p,clocks[i]),metrics(old,next,clocks[i])[1]);cases++;
  }
 }
}
assert.deepEqual(choose([],critical,false,count),[]);assert.equal(choose([{lo:1,hi:3},{lo:2,hi:4}],critical,false,count),null);
console.log('Common-modeled extrema: '+checked+' Lean orientation / exact-intersection cases and '+cases+' independently expanded cumulative and longest-run conditional domains.');
