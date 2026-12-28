import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const r=spawnSync('lean',['--run',fileURLToPath(new URL('./NamingDirectionHypotheses.lean',import.meta.url))],{encoding:'utf8',timeout:90000,maxBuffer:4e6});assert.equal(r.status,0,r.stderr+'\n'+r.stdout);
const rows=r.stdout.trim().split('\n');assert.equal(rows.length,6561);
let cross=0,mixed=0;const aggregate=xs=>xs.every(x=>x===0)?0:xs.every(x=>x===1)?1:2;
for(const row of rows){const [a,b,x,y,z]=row.split(' ').map(Number),A=Array.from({length:4},(_,i)=>Math.floor(a/3**i)%3),B=Array.from({length:4},(_,i)=>Math.floor(b/3**i)%3),J=A.map((s,i)=>s===1||B[i]===1?1:s===0&&B[i]===0?0:2);
 assert.deepEqual([x,y,z],[aggregate(A),aggregate(B),aggregate(J)]);
 if(A.includes(0)&&B.includes(0)&&!J.includes(0))cross++;if(new Set(J).size>1)mixed++;
}
assert.ok(cross>0&&mixed>0);console.log({checked:rows.length,cross,mixed});
