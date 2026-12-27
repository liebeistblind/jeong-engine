import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const result=spawnSync('lean',[fileURLToPath(new URL('./WithinMatchingProduct.lean',import.meta.url))],{encoding:'utf8',timeout:90000});
assert.equal(result.status,0,result.stderr+'\n'+result.stdout);
console.log('Four Lean theorems: disjoint within-chart physical rosters and exact maximum product cardinality.');
