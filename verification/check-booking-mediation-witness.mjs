import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const r=spawnSync('lean',['--run',fileURLToPath(new URL('./BookingMediationWitness.lean',import.meta.url))],{encoding:'utf8',timeout:90000,maxBuffer:4e6});assert.equal(r.status,0,r.stderr+'\n'+r.stdout);
const rows=r.stdout.trim().split('\n');assert.equal(rows.length,144);let supported=0,unresolved=0;for(const row of rows){const [pair,source,middle,distinct,same,axis,both,joint]=row.split(' ').map(Number);const b=!pair||(distinct&&same)?1:source===1?1:source===2?2:middle?0:1,w=b===1||axis===1?1:b===0&&axis===0?0:2;
assert.deepEqual([both,joint],[b,w]);if(w===0)supported++;if(w===2)unresolved++;}
assert.equal(supported,3);assert.ok(unresolved>0);console.log({checked:rows.length,supported,unresolved});
