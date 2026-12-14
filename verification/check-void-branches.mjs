import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {voidBranchesFor,VOID_BRANCHES_PROFILE} from '../packages/pillars-core/void-branches.mjs';

const cwd=fileURLToPath(new URL('.',import.meta.url));
const proof=spawnSync('lean',['--run','VoidBranches.lean'],{cwd,encoding:'utf8',timeout:60000});
if(proof.error)throw proof.error;
assert.equal(proof.status,0,proof.stderr||proof.stdout);
assert.equal(VOID_BRANCHES_PROFILE,'kr-void-branches-dual-anchor@1');
const rows=proof.stdout.trim().split(/\r?\n/);
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
assert.equal(rows.length,60);
for(let i=0;i<60;i++){
 const s=i%10,b=i%12;
 const got=voidBranchesFor(stems[s],branches[b]);
 const result=[i,s,b,branches.indexOf(got.blockStart.branch),...got.branches.map(x=>branches.indexOf(x.branch))];
 assert.equal(rows[i],result.join(','),stems[s]+'/'+branches[b]);
}
console.log('Gongmang: Lean and the engine agree on the block start and both void branches for all 60 anchors.');
console.log('A void pair is the exact complement of the ten branches consumed in its block.');
