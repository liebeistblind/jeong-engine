import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {unionConditionalPathMask} from '../packages/pillars-core/timing-conditional-occupied-roles.mjs';
const p=spawnSync(process.env.LEAN??'lean',['--run',fileURLToPath(new URL('./ConditionalPathMaskAccumulation.lean',import.meta.url))],{encoding:'utf8'});assert.equal(p.status,0,p.stderr+p.stdout);
let n=0;for(const row of p.stdout.trim().split('\n')){const [a,b,c,m]=row.split(' ').map(Number);const actual=[a,b,c].reduce((acc,i)=>unionConditionalPathMask(acc,1n<<BigInt(i)),0n);assert.equal(actual,BigInt(m));n++;}assert.equal(n,512);assert.equal([63,64,129,63].reduce((acc,i)=>unionConditionalPathMask(acc,1n<<BigInt(i)),0n),(1n<<63n)|(1n<<64n)|(1n<<129n));console.log('General Lean direct slice membership theorem and 512 exact JavaScript mask accumulation cases, including repeated-slice identity; high-bit check passed.');
