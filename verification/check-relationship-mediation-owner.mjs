import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const r=spawnSync('lean',['--run',fileURLToPath(new URL('./RelationshipMediationOwner.lean',import.meta.url))],{encoding:'utf8',timeout:90000,maxBuffer:4e6});assert.equal(r.status,0,r.stderr+'\n'+r.stdout);
const rows=r.stdout.trim().split('\n');assert.equal(rows.length,512);
let checked=0,samePillar=0,distinct=0;
for(const row of rows){const [r,a,m,b,d,p,q,x,y]=row.split(' ').map(Number),want=+(a===r&&b===r&&m===1-r&&(!d||p!==q));assert.deepEqual([x,y],[want,want]);if(want){checked++;if(p===q)samePillar++;else distinct++;}}
assert.equal(checked,56);assert.equal(samePillar,8);assert.equal(distinct,48);console.log({checked:rows.length,admissible:checked,samePillar,distinct});
