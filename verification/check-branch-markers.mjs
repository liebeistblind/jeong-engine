import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {twelveSpiritFor,TWELVE_SPIRITS_PROFILE} from '../packages/pillars-core/twelve-spirits.mjs';

const cwd=fileURLToPath(new URL('.',import.meta.url));
const proof=spawnSync('lean',['--run','BranchMarkers.lean'],{cwd,encoding:'utf8',timeout:60000});
if(proof.error)throw proof.error;
assert.equal(proof.status,0,proof.stderr||proof.stdout);
assert.equal(TWELVE_SPIRITS_PROFILE,'kr-branch-markers@1');
const reference=proof.stdout.trim().split(/\r?\n/);
assert.equal(reference.length,144);
const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
for(const [i,a] of branches.entries())for(const [j,b] of branches.entries()){
 const row=twelveSpiritFor(a,b);
 const actual=[i,j,branches.indexOf(row.start),row.step].join(',');
 assert.equal(reference[i*12+j],actual,a+'/'+b);
}
console.log('Twelve Branch Markers: Lean and the engine agree on opening branch and marker index for all 144 pairs.');
console.log('Anchor positions in a shared harmony group give the same row. This is not the Twelve Stages rule.');
