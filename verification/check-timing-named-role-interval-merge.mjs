import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import {mergeCheckedTimingIntervals} from '../packages/pillars-core/timing-occupied-named-role-paths.mjs';
const r=spawnSync(process.env.LEAN??'lean',['--run',fileURLToPath(new URL('./TimingNamedRoleIntervalMerge.lean',import.meta.url))],{encoding:'utf8'});assert.equal(r.status,0,r.stderr+r.stdout);
const part=(m,solar=false)=>m===8?null:(()=>{const b=[0,1,2,3,4].filter(i=>i===0||i===4||m&(1<<(i-1)));return b.slice(0,-1).map((lo,i)=>({lo,hi:b[i+1],value:solar?{seun:'S'+i,wolun:'W'+i}:'P'+i}));})();
let n=0;for(const line of r.stdout.trim().split('\n')){const [a,b,c,mask,db,dc]=line.split(' ').map(Number),x=mergeCheckedTimingIntervals(part(a,true),part(b),part(c),0,4),actual=x.slice(1).reduce((m,p)=>m+(1<<(p.lo-1)),0);
 assert.equal(actual,mask);assert.equal(x.reduce((n,p)=>n+p.hi-p.lo,0),4);
 assert.equal(x.reduce((n,p)=>n+(p.checked.ilun===null?0:p.hi-p.lo),0),db);assert.equal(x.reduce((n,p)=>n+(p.checked.daeun===null?0:p.hi-p.lo),0),dc);n++;}
assert.equal(n,648);console.log('Three Lean theorems and 648 exact checked-interval merge cases match JavaScript.');
