import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const run=spawnSync('lean',[fileURLToPath(new URL('./SampledOccupiedEdges.lean',import.meta.url))],{encoding:'utf8',timeout:90000});
assert.equal(run.status,0,run.stderr+'\n'+run.stdout);
console.log('Four Lean theorems: adjacent duration, exclusive half-open boundary, complete split and same-path duration.');
