import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {classifyVector} from '../packages/pillars-core/natal-climate-vector.mjs';
import {CLIMATE_VECTOR_PROFILE} from '../packages/pillars-core/index.mjs';
const cwd=fileURLToPath(new URL('.',import.meta.url));
const run=spawnSync('lean',['--run','NatalClimateVector.lean'],{cwd,encoding:'utf8'});
if(run.error)throw run.error;assert.equal(run.status,0,run.stderr||run.stdout);
assert.equal(CLIMATE_VECTOR_PROFILE,'jeong-climate-vector-beta@1');
const rows=run.stdout.trim().split(/\r?\n/);
assert.equal(rows.length,441);
const visited=new Set();
for(const row of rows){
 const [T,M,d,band]=row.split(',').map(Number);
 assert.ok(T>=-10&&T<=10&&M>=-10&&M<=10);
 const key=T+'/'+M;assert.ok(!visited.has(key));visited.add(key);
 const actual=classifyVector(T,M);
 assert.deepEqual(actual,{T,M,distance:d,band:['mild','elevated','extreme'][band]});
}
console.log('Lean and Pillars Core agree on 441 proposed joint climate vectors; direction and absence are retained.');
