import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const run=spawnSync('lean',['--run',fileURLToPath(new URL('./StageContactJoint.lean',import.meta.url))],{encoding:'utf8',timeout:90000,maxBuffer:1e6});assert.equal(run.status,0,run.stderr+'\n'+run.stdout);
const lines=run.stdout.trim().split('\n');assert.equal(lines.length,81);const totals=[0,0,0];
for(const line of lines){const [s,c,a,b,v]=line.split(' ').map(Number),r=[s,c,a,b],expected=r.includes(1)?1:r.every(x=>x===0)?0:2;assert.equal(v,expected);totals[v]++;}
assert.deepEqual(totals,[1,65,15]);console.log({checked:81,supported:totals[0],excluded:totals[1],unresolved:totals[2]});
