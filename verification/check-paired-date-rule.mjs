import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {dateBranchRuleBucket} from '../packages/pillars-core/date-review.mjs';
const cwd=fileURLToPath(new URL('.',import.meta.url));
const proof=spawnSync('lean',['--run','PairedDateRule.lean'],{cwd,encoding:'utf8',timeout:60000});
if(proof.error)throw proof.error;
assert.equal(proof.status,0,proof.stderr||proof.stdout);
const rows=proof.stdout.trim().split(/\r?\n/u);
assert.equal(rows.length,4);
assert.deepEqual(rows,[false,true].flatMap(first=>[false,true].map(second=>
 [first,second,dateBranchRuleBucket(first,second)].join(','))));
console.log('Lean and JS agree for all four paired-date rule buckets; a shared hit requires one common witness.');
