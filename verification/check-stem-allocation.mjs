import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {enumerateStemAllocations} from '../packages/pillars-core/natal-stem-allocation.mjs';
const out=spawnSync('lean',['--run',fileURLToPath(new URL('./StemCombinationMatching.lean',import.meta.url))],{encoding:'utf8',timeout:90000});
assert.equal(out.status,0,out.stderr);
const pairs=[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]],edges=pairs.map(([a,b],i)=>({id:i,mask:(1<<a)|(1<<b),adjacent:b-a===1}));
const masks=a=>a.map(xs=>xs.reduce((n,i)=>n|(1<<i),0)).sort((a,b)=>a-b);
const lines=out.stdout.trim().split('\n');assert.equal(lines.length,64);
let count=0;
for(let i=0;i<lines.length;i++){
 const [g,d,a]=lines[i].split(',');assert.equal(+g,i);
 const graph=edges.filter(e=>i&(1<<e.id));
 const direct=enumerateStemAllocations(graph.filter(e=>e.adjacent)),all=enumerateStemAllocations(graph);
 assert.deepEqual(masks(direct.assignments),d.split(':').map(Number));assert.deepEqual(masks(all.assignments),a.split(':').map(Number));
 count+=direct.assignments.length+all.assignments.length;
}
console.log(`64 finite graphs, 128 model comparisons, ${count} exact optimal allocations agree with Lean.`);
