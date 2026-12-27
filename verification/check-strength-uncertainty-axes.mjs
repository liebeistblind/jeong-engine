import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
import {compareAxis} from '../packages/pillars-core/natal-strength-uncertainty.mjs';
const run=spawnSync('lean',['--run','StrengthUncertaintyAxes.lean'],{cwd:fileURLToPath(new URL('.',import.meta.url)),encoding:'utf8'});
if(run.error)throw run.error;assert.equal(run.status,0,run.stderr||run.stdout);
const rows=run.stdout.trim().split(/\r?\n/);assert.equal(rows.length,1555);
const grades=['sin-yak','so-yak','so-gang','jung-gang','sin-wang',null],states=['withheld','single','stable','varies'];const seen=new Set();
for(const line of rows){const [size,n,code]=line.split(',').map(Number);const key=size+'/'+n;assert.ok(!seen.has(key));seen.add(key);
 const xs=Array.from({length:size},(_,i)=>grades[Math.floor(n/6**i)%6]);assert.equal(compareAxis(size,xs).state,states[code]);}
console.log('Lean and Pillars Core agree on 1555 finite observation states, including withheld rather than assumed stability.');
