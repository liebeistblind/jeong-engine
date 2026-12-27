import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const run=spawnSync(process.env.LEAN??'lean',['--run',fileURLToPath(new URL('./FortuneTernaryBounds.lean',import.meta.url))],{encoding:'utf8',maxBuffer:2*1024*1024});assert.equal(run.status,0,String(run.error??run.stderr??'')+String(run.stdout??'').slice(0,1500));
const ds=[1,2,3];
const measure=bits=>{let total=0,longest=0,run=0;for(let i=0;i<3;i++){if(bits&(1<<i)){run+=ds[i];total+=ds[i];longest=Math.max(longest,run)}else run=0;}return [total,longest]};
let count=0,valid=0,invalid=0,thresholds=0;const states={true:0,false:0,null:0};
for(const line of run.stdout.trim().split('\n')){
 const [a,b,c,d,e,f,g,lo,hi,lrun,hrun]=line.split(' ').map(Number);const x=[a,b,c],y=[d,e,f];
 const l=x.reduce((m,v,i)=>m|(v===2&&y[i]===2?1<<i:0),0),h=g?x.reduce((m,v,i)=>m|(v!==0&&y[i]!==0?1<<i:0),0):0;count++;
 if(l&~h){assert.equal(lo,-1,line);invalid++;continue}
 valid++;const low=measure(l),high=measure(h);assert.deepEqual([low[0],high[0],low[1],high[1]],[lo,hi,lrun,hrun],line);
 for(let cumulative=1;cumulative<=6;cumulative++)for(let continuous=0;continuous<=6;continuous++){
  const state=low[0]>=cumulative&&low[1]>=continuous?true:high[0]<cumulative||high[1]<continuous?false:null;
  const oracle=lo>=cumulative&&lrun>=continuous?true:hi<cumulative||hrun<continuous?false:null;
  assert.equal(state,oracle,line);states[String(state)]++;thresholds++;
 }
}
assert.equal(count,1458);
console.log(JSON.stringify({domains:count,valid,invalid,thresholdComparisons:thresholds,states},null,2));
