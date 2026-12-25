import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {absentGroupState} from '../packages/pillars-core/date-occupied-group-context.mjs';
const cwd=fileURLToPath(new URL('.',import.meta.url)),run=spawnSync('lean',['--run','GroupSlotBound.lean'],{cwd,encoding:'utf8',maxBuffer:1024*1024});
if(run.error)throw run.error;assert.equal(run.status,0,run.stderr||run.stdout);
const rows=run.stdout.trim().split(/\r?\n/);assert.equal(rows.length,27);const seen=new Set();
for(const r of rows){const [missing,unknown,state]=r.split(' ');assert.ok(['1','2','3'].includes(missing)&&/^[0-8]$/.test(unknown));assert.equal(absentGroupState(+missing,+unknown),state);seen.add(missing+'/'+unknown);}
assert.equal(seen.size,27);console.log('Lean and JavaScript agree on all 27 nonzero missing-sign and unknown-slot bounds; unavailable positions cannot fill more distinct signs than their count.');
