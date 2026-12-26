import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {stableBookingRunBounds as run} from '../packages/pillars-core/date-known-minute-cohorts.mjs';
const p=spawnSync(process.env.LEAN??'lean',['--run',fileURLToPath(new URL('./StableBookingRunBounds.lean',import.meta.url))],{encoding:'utf8'});
assert.equal(p.status,0,p.stderr+p.stdout);const weights=[1,3,2,4];let parity=0,queries=0;
const stamp=t=>new Date(t).toISOString();
for(const line of p.stdout.trim().split('\n')){
 const [a,b,c,total,longest]=line.split(' ').map(Number),masks=[a,b,c],paths=['A','B','C'];let cursor=0;
 const slices=weights.map((d,i)=>{const lo=cursor;cursor+=d;return {startUtc:stamp(lo),endExclusiveUtc:stamp(cursor),elapsedMs:d,pathKeys:paths.filter((_,k)=>masks[k]&(1<<i))};});
 const q=run(slices,paths);assert.equal(q.totals.at(-1),total);assert.equal(q.longest.at(-1),longest);
 for(const [i,mask] of masks.entries()){
  const chunks=weights.flatMap((w,k)=>Array(w).fill(!!(mask&(1<<k))));const actual=chunks.map(x=>x?'1':'0').join('');
  assert.equal(q.totals[i],chunks.filter(Boolean).length);assert.equal(q.longest[i],Math.max(0,...actual.split('0').map(s=>s.length)));queries++;
 }
 parity++;
}
assert.equal(parity,4096);assert.equal(queries,12288);
console.log('Stable booking run bounds: '+parity+' independent Lean weighted run cases, '+queries+' individual path checks.');
