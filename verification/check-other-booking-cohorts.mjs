import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import assert from 'node:assert/strict';
import {otherRecordedMinuteCohorts as others} from '../packages/pillars-core/date-cohort-intervals.mjs';
const proof=spawnSync(process.env.LEAN??'lean',['--run',fileURLToPath(new URL('./OtherBookingCohorts.lean',import.meta.url))],{encoding:'utf8',maxBuffer:16*1024*1024});assert.equal(proof.status,0,proof.stderr+proof.stdout);
const rows=proof.stdout.trim().split('\n');
const masks=(bits,reverse)=>{const out=[];for(let i=0;i<5;i++)if((bits>>(reverse?4-i:i))&1){const p=out.at(-1);if(p?.hi===i)p.hi++;else out.push({lo:i,hi:i+1});}return out;};
function duration(slot,i){return slot===0?Math.min(7,i*3):slot===1?8-Math.min(8,i*2):i%2===0?i+1:7-i;}
const range=a=>[Math.min(...a),Math.max(...a)];let checks=0,empty=0,zero=0;
for(const line of rows){const values=line.split(' ').map(Number);assert.equal(values.length,8);const [a,b,c,j,lo,hi,cl,ch]=values;for(const reverse of [false,true]){
 const offsets=others([a,b,c].map(m=>masks(m,reverse)),5)[j].flatMap(r=>Array.from({length:r.hi-r.lo},(_,n)=>reverse?4-r.lo-n:r.lo+n));
 const d=offsets.map(i=>duration(j,i)),cont=offsets.map(i=>duration(j,i)-(j===2&&i%2===1?1:0));const got=offsets.length?[...range(d),...range(cont)]:[-1,-1,-1,-1];
 assert.deepEqual(got,[lo,hi,cl,ch]);checks++;if(lo<0)empty++;else if(hi===0)zero++;
}}
assert.equal(checks,196608);assert.ok(empty&&zero);
console.log(JSON.stringify({checks,empty,zero},null,2));
