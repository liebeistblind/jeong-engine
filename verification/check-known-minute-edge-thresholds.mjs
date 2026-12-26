import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {tightenEdgeBounds,exactEdgeFeasibleRanges} from '../packages/pillars-core/timing-known-minute-edge-thresholds.mjs';
const p=spawnSync(process.env.LEAN??'lean',['--run',fileURLToPath(new URL('./KnownMinuteEdgeThresholds.lean',import.meta.url))],{encoding:'utf8'});
assert.equal(p.status,0,p.stderr+p.stdout);
let cases=0;for(const line of p.stdout.trim().split('\n')){const [l,u,o,n,i,m,a,b]=line.split(' ');assert.deepEqual(tightenEdgeBounds(+l,+u,o==='true',n==='true',+i,+m),[+a,+b]);cases++;}assert.equal(cases,4704);
let seed=678;const rand=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return (seed>>>12)%n;};let whole=0;
for(let i=0;i<4096;i++){
 const keys=Array.from({length:2+rand(5)},(_,j)=>'path'+j),m=2+rand(6),s=[];let t=0;
 for(let j=0;j<m;j++){const duration=1+rand(9),before=new Set(keys.filter(()=>rand(2))),after=new Set(keys.filter(()=>rand(2)));s.push({lo:t,hi:t+duration,before,after});t+=duration;}
 const conditions=keys.map(path=>({path,minimumMs:1+rand(t)})),joint=1+rand(t),ranges=exactEdgeFeasibleRanges(s,conditions,joint);
 for(let e=0;e<=t;e++){const ds=keys.map(()=>0);let sum=0;for(const q of s){const b=Math.max(0,Math.min(q.hi-q.lo,e-q.lo)),a=q.hi-q.lo-b;
  for(const [k,key] of keys.entries())ds[k]+=(q.before.has(key)?b:0)+(q.after.has(key)?a:0);sum+=(keys.every(key=>q.before.has(key))?b:0)+(keys.every(key=>q.after.has(key))?a:0);}
  assert.equal(ranges.some(r=>r.lo<=e&&e<=r.hi),ds.every((d,k)=>d>=conditions[k].minimumMs)&&sum>=joint);whole++;
 }
}
console.log('Known recorded-minute edge thresholds: 4,704 Lean parity cases, '+whole+' exhaustive fixed-slice threshold checks.');
