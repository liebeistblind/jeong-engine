import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const run=spawnSync('lean',[fileURLToPath(new URL('./DateDaeunCoverage.lean',import.meta.url))],{encoding:'utf8',timeout:90000});assert.equal(run.status,0,run.stderr+'\n'+run.stdout);
console.log('Seven Lean statements: explicit inactivity, unmodeled Daeun and conservative occupied duration.');
