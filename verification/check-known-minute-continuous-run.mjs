import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
import {continuousEdgeRange} from '../packages/pillars-core/timing-known-minute-continuity.mjs';
const p=spawnSync(process.env.LEAN??'lean',['--run',fileURLToPath(new URL('./KnownMinuteContinuousRun.lean',import.meta.url))],{encoding:'utf8',maxBuffer:2*1024*1024});assert.equal(p.status,0,p.stderr+p.stdout.slice(0,3000));
let n=0;for(const line of p.stdout.trim().split('\n')){const [old,incoming,d,l,r,b,m,lo,hi]=line.split(' ');assert.deepEqual(continuousEdgeRange(0,+d,{old:old==='true',incoming:incoming==='true',duration:+d,left:+l,right:+r,baseline:+b},+m),[+lo,+hi]);n++;}
assert.equal(n,9600);console.log('Lean independent continuous-run constraint: '+n+' exact interval parity cases.');
