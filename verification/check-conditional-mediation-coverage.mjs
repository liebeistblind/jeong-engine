import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const r=spawnSync('lean',['--run',fileURLToPath(new URL('./ConditionalMediationCoverage.lean',import.meta.url))],{encoding:'utf8',timeout:90000,maxBuffer:4e6});assert.equal(r.status,0,r.stderr+'\n'+r.stdout);
const rows=r.stdout.trim().split('\n');assert.equal(rows.length,576);let sampleOnly=0,both=0;for(const row of rows){const [a,b,ms,n,m,s]=row.split(' ').map(Number),support=a===0&&b===0;
 assert.deepEqual([m,s],support?[ms,n]:[0,0]);assert.ok(m<=(a===0?ms:0)&&m<=(b===0?ms:0));if(!ms&&n&&s){assert.equal(m,0);sampleOnly++;}if(support)both++;}
assert.equal(sampleOnly,7);assert.equal(both,64);console.log({checked:rows.length,supportedCases:both,sampleOnly});
