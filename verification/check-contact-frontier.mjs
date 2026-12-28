import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const r=spawnSync('lean',['--run',fileURLToPath(new URL('./ContactFrontier.lean',import.meta.url))],{encoding:'utf8',timeout:90000,maxBuffer:1e6});assert.equal(r.status,0,r.stderr+'\n'+r.stdout);
const rows=r.stdout.trim().split('\n'),results=new Map();assert.equal(rows.length,27);
for(const line of rows){const [a,b,c,code]=line.split(' ').map(Number),arr=[a,b,c],expected=arr.every(x=>x===1)?3:arr.every(x=>x>=1)?1:arr.every(x=>x<=1)?2:4;assert.equal(code,expected);results.set(arr.join('/'),code);}
const counts=[1,2,3,4].map(code=>[...results.values()].filter(x=>x===code).length);assert.deepEqual(counts,[7,7,1,12]);
for(const [key,code] of results){const flip=key.split('/').map(x=>2-Number(x)).join('/');assert.equal(results.get(flip),code===1?2:code===2?1:code);}console.log({checked:27,left:7,right:7,tie:1,tradeoff:12});
