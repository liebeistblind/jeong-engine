import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const r=spawnSync('lean',['--run',fileURLToPath(new URL('./StageStrengthJoint.lean',import.meta.url))],{encoding:'utf8',timeout:90000,maxBuffer:1e6});assert.equal(r.status,0,r.stderr+'\n'+r.stdout);const lines=r.stdout.trim().split('\n');assert.equal(lines.length,27);
let support=0,exclude=0,unresolved=0;
for(const line of lines){const [a,b,c,v]=line.split(' ').map(Number),xs=[a,b,c],expected=xs.includes(1)?1:xs.every(x=>x===0)?0:2;assert.equal(v,expected);if(v===0)support++;if(v===1)exclude++;if(v===2)unresolved++;}assert.deepEqual([support,exclude,unresolved],[1,19,7]);console.log({checked:27,support,exclude,unresolved});
