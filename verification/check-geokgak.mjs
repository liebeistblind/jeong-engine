import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {geokgakMatch,GEOKGAK_PROFILE} from '../packages/pillars-core/index.mjs';
const run=spawnSync('lean',['--run','Geokgak.lean'],{cwd:fileURLToPath(new URL('.',import.meta.url)),encoding:'utf8'});
if(run.error)throw run.error;assert.equal(run.status,0,run.stderr||run.stdout);
assert.equal(GEOKGAK_PROFILE,'kr-day-branch-geokgak@1');
const branches=['Ja','Chuk','In','Myo','Jin','Sa','O','Mi','Sin','Yu','Sul','Hae'];
const rows=run.stdout.trim().split(/\r?\n/);assert.equal(rows.length,144);const seen=new Set();
for(const row of rows){const [a,b,v]=row.split(',').map(Number);assert.ok(a>=0&&a<12&&b>=0&&b<12);const key=a+'/'+b;assert.ok(!seen.has(key));seen.add(key);assert.equal(geokgakMatch(branches[a],branches[b]).matched,v===1);}
assert.equal(geokgakMatch(null,'Ja').matched,null);assert.equal(geokgakMatch('Ja',null).matched,null);
console.log('Lean and Pillars Core agree on all 144 directed Geokgak branch pairs.');
