import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const r=spawnSync('lean',['--run',fileURLToPath(new URL('./TimingMediationDirection.lean',import.meta.url))],{encoding:'utf8',timeout:90000,maxBuffer:4e6});assert.equal(r.status,0,r.stderr+'\n'+r.stdout);
const rows=r.stdout.trim().split('\n');assert.equal(rows.length,1225);
let supported=0,excluded=0,unresolved=0;
const state=(b,d)=>[0,2,3].includes(b)||[1,2,5,6].includes(d)?1:b===4&&d===0?0:2;
for(const row of rows){const [b,d,x,y,a,z,j]=row.split(' ').map(Number),A=state(b,d),B=state(x,y),J=A===1||B===1?1:A===0&&B===0?0:2;assert.deepEqual([a,z,j],[A,B,J]);if(J===0)supported++;else if(J===1)excluded++;else unresolved++;}
assert.ok(supported>0&&excluded>0&&unresolved>0);console.log({checked:rows.length,supported,excluded,unresolved});
