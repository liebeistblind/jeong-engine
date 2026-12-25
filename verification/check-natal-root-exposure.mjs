import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {tenGodFor} from '../packages/pillars-core/index.mjs';
import {directionalRootKind,directExposureKind} from '../packages/pillars-core/natal-root-exposure.mjs';
const cwd=fileURLToPath(new URL('.',import.meta.url));
const proof=spawnSync('lean',['--run','NatalRootExposure.lean'],{cwd,encoding:'utf8'});
if(proof.error)throw proof.error;assert.equal(proof.status,0,proof.stderr||proof.stdout);
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const known=stems.map(s=>tenGodFor(s,s).day);known.push(null);
const root=['no-match','withheld','exact-stem-root','same-phase-root','resource-support'];
const exposure=['no-match','withheld','exact-stem-exposure','same-phase-exposure'];
const rows=[];
for(let a=0;a<known.length;a++)for(let b=0;b<known.length;b++){
 rows.push([a,b,root.indexOf(directionalRootKind(known[a],known[b],true)),exposure.indexOf(directExposureKind(known[a],known[b]))].join(','));
}
assert.deepEqual(proof.stdout.trim().split(/\r?\n/),rows);
console.log('Lean and Pillars Core agree on 121 physical stem pairs including unresolved stems, exact roots, counterparts and directed resource support.');
