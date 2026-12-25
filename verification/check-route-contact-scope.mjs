import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {routeContactScope} from '../packages/pillars-core/timing-group-grounding.mjs';
const cwd=fileURLToPath(new URL('.',import.meta.url)),p=spawnSync('lean',['--run','RouteContactScope.lean'],{cwd,encoding:'utf8',maxBuffer:1024*1024});
if(p.error)throw p.error;assert.equal(p.status,0,p.stderr||p.stdout);
const rows=p.stdout.trim().split(/\r?\n/);assert.equal(rows.length,16);const observed=new Set();
for(const r of rows){const a=r.split(' ');assert.equal(a.length,5);assert.ok(a.slice(0,4).every(x=>['0','1'].includes(x)));assert.equal(routeContactScope(...a.slice(0,4).map(x=>x==='1'))??'none',a[4]);observed.add(a.slice(0,4).join(''));}assert.equal(observed.size,16);
console.log('Lean and JavaScript agree on all 16 known/selected endpoint combinations; no unknown participant or outside-only pair becomes route evidence.');
