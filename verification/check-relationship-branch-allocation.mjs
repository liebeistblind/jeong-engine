import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const run=spawnSync('lean',[fileURLToPath(new URL('./RelationshipBranchAllocation.lean',import.meta.url))],{encoding:'utf8',timeout:90000});assert.equal(run.status,0,run.stderr+'\n'+run.stdout);
console.log('Relationship branch allocation: physical roster uniqueness, mirrors and alias consistency.');
