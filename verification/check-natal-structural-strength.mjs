import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
import {strengthBand} from '../packages/pillars-core/natal-structural-strength.mjs';
const run=spawnSync('lean',['--run','StructuralStrengthSpectrum.lean'],{cwd:fileURLToPath(new URL('.',import.meta.url)),encoding:'utf8'});
if(run.error)throw run.error;assert.equal(run.status,0,run.stderr||run.stdout);
const rows=run.stdout.trim().split(/\r?\n/);assert.equal(rows.length,661);
const seen=new Set(),grades=['sin-yak','so-yak','so-gang','jung-gang','sin-wang'];
for(const line of rows){const [n,g,m]=line.split(',').map(Number);assert.ok(n>=-330&&n<=330&&!seen.has(n));seen.add(n);assert.deepEqual(strengthBand(n),{grade:grades[g],middleBand:!!m});}
console.log('Lean and Pillars Core agree on all 661 proposed structural strength numerators and middle-band boundaries.');
