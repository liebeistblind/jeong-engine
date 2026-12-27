import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const run=spawnSync('lean',[fileURLToPath(new URL('./RelationshipHaegongScope.lean',import.meta.url))],{encoding:'utf8',timeout:90000});
assert.equal(run.status,0,run.stderr+'\n'+run.stdout);
console.log('Six Lean theorems: physical owner and across-chart scope, disjointness, mirrored ownership and owner-only noble evidence.');
