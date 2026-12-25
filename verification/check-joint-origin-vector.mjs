import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {origin} from '../packages/pillars-core/relationship-joint-group-origins.mjs';
const path=fileURLToPath(new URL('./JointOriginVector.lean',import.meta.url));
const r=spawnSync(process.env.LEAN??'lean',['--run',path],{encoding:'utf8'});
assert.equal(r.status,0,r.stderr+r.stdout);
const lines=r.stdout.trim().split('\n');assert.equal(lines.length,64);
const labels=['already-natal','partner-completes','no-completing-triplet'];const pairs=new Set();
for(const row of lines){
 const [a,b,kind]=row.split(' ').map(Number);assert.ok(a>=0&&a<8&&b>=0&&b<8&&labels[kind]);
 assert.equal(origin(a,b),labels[kind]);pairs.add(a+'/'+b);
}
assert.equal(pairs.size,64);
console.log('Four Lean theorems and all 64 three-branch roster pairs agree with the actual joint origin inference.');
