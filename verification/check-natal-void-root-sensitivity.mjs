import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
for(const name of ['VoidRootOmission.lean','VoidStructuralSensitivity.lean']){const run=spawnSync('lean',[fileURLToPath(new URL('./'+name,import.meta.url))],{encoding:'utf8',timeout:90000});assert.equal(run.status,0,run.stderr+'\n'+run.stdout);}
console.log('Eight Lean theorems: physical roster retention, duplicate omission, component and paired bounds, signed removal.');
