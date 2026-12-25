import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {accumulateRootDuration} from '../packages/pillars-core/date-root-exposure.mjs';
const cwd=fileURLToPath(new URL('.',import.meta.url)),p=spawnSync('lean',['--run','DateRootExposure.lean'],{cwd,encoding:'utf8'});
if(p.error)throw p.error;assert.equal(p.status,0,p.stderr||p.stdout);
const states=['observed','checked-absent','withheld'],rows=[];
for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(const x of [1,2,3])for(const y of [1,2,3]){
 const q={observed:0,'checked-absent':0,withheld:0};accumulateRootDuration(q,states[a],x);accumulateRootDuration(q,states[b],y);rows.push([a,b,x,y,...states.map(s=>q[s])].join(','));
}
assert.deepEqual(p.stdout.trim().split(/\r?\n/),rows);
console.log('Lean and Pillars Core agree on 81 two-slice physical-evidence duration allocations.');
