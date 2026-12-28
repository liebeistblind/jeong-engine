import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const r=spawnSync('lean',['--run',fileURLToPath(new URL('./BookingDirectionWindow.lean',import.meta.url))],{encoding:'utf8',timeout:90000,maxBuffer:4e6});assert.equal(r.status,0,r.stderr+'\n'+r.stdout);
const rows=r.stdout.trim().split('\n');assert.equal(rows.length,6561);let checked=0,strict=0;
for(const line of rows){const [a,b,lo,hi,clo,chi]=line.split(' ').map(Number);const masks=Array.from({length:4},(_,i)=>[Math.floor(a/3**i)%3,Math.floor(b/3**i)%3]);const lower=masks.map(xs=>xs.every(x=>x===0)),upper=masks.map(xs=>xs.every(x=>x!==1));
 const oracle=flags=>{const sum=flags.reduce((n,x,i)=>n+(x?2**i:0),0);let longest=0;for(let i=0;i<4;i++)for(let j=i;j<4;j++)if(flags.slice(i,j+1).every(Boolean))longest=Math.max(longest,2**(j+1)-2**i);return [sum,longest];};
 const x=oracle(lower),y=oracle(upper);assert.deepEqual([lo,clo],[...x]);assert.deepEqual([hi,chi],[...y]);assert.ok(lo<=hi&&clo<=chi&&clo<=lo&&chi<=hi&&hi<=15);if(lo<hi||clo<chi)strict++;checked++;}
assert.equal(checked,6561);assert.ok(strict>0);console.log({checked,strict});
