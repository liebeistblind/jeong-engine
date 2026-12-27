import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const run=spawnSync('lean',[fileURLToPath(new URL('./TimedHaegongScope.lean',import.meta.url))],{encoding:'utf8',timeout:90000});
assert.equal(run.status,0,run.stderr+'\n'+run.stdout);
console.log('Nine Lean theorems: physical pair/trio scopes, missing contact evidence, dual-anchor union and one physical target.');
