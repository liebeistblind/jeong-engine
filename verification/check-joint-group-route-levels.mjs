import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
import {combineJointGroupRouteMasks as combine} from '../packages/pillars-core/timing-joint-group-evidence.mjs';
const proof=spawnSync(process.env.LEAN??'lean',['--run',fileURLToPath(new URL('./JointGroupRouteLevels.lean',import.meta.url))],{encoding:'utf8',maxBuffer:16*1024*1024});assert.equal(proof.status,0,proof.stderr);
const rows=proof.stdout.trim().split('\n');const minimal=xs=>[...new Set(xs)].filter(x=>!xs.some(y=>y!==x&&(x&y)===y));
function routes(levels,needs){let current=[0];for(let s=0;s<4;s++)if(needs&(1<<s))current=current.flatMap(m=>levels.flatMap((v,i)=>v===s?[m|(1<<i)]:[]));return minimal(current);}
let comparisons=0,zero=0,shared=0,full=0;
for(const line of rows){const [a,b,c,d,x,y,expect]=line.split(' ').map(Number);const levels=[a,b,c,d],R=routes(levels,x),S=routes(levels,y),joint=combine([R,S]),actual=joint.reduce((n,x)=>n+2**x,0),union=routes(levels,x|y).reduce((n,x)=>n+2**x,0);assert.equal(actual,expect);assert.equal(union,expect);comparisons+=2;if(!joint.length)zero++;else if(x&y)shared++;if(joint.includes(15))full++;}
assert.equal(rows.length,140625);assert.equal(comparisons,281250);assert.ok(zero&&shared&&full);console.log(JSON.stringify({domains:rows.length,comparisons,zero,shared,full},null,2));
