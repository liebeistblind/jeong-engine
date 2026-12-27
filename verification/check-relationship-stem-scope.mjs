import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {maximumDisjointPhysicalAssignments} from '../packages/pillars-core/physical-stem-matching.mjs';
const out=spawnSync(process.env.LEAN??'lean',['--run',fileURLToPath(new URL('./RelationshipStemScope.lean',import.meta.url))],{encoding:'utf8',timeout:90000});
assert.equal(out.status,0,out.stderr+'\n'+out.stdout.slice(0,1000));
const lines=out.stdout.trim().split('\n');assert.equal(lines.length,216);
const roster=['A','B'].flatMap(p=>['year','month','day','hour'].map(x=>p+'/'+x));
const sample=i=>i<3?[[0,5,0,5,5,0,5,0],[0,0,0,0,5,5,5,5],[1,6,2,7,1,6,2,7]][i]:Array.from({length:8},(_,j)=>(i*7+j*3+Math.floor(i/(j+1))*5+j*j)%10);
let allocations=0,scopeCompetitions=0;
for(let i=0;i<72;i++){
 const s=sample(i), counts=[];
 for(let mode=0;mode<3;mode++){
  const edges=[];
  for(let a=0;a<8;a++)for(let b=a+1;b<8;b++){
   const cross=(a<4)!==(b<4);
   if((s[a]+5)%10!==s[b]||(mode===0&&!cross)||(mode===1&&cross))continue;
   edges.push({id:String(a*8+b),positions:[roster[a],roster[b]]});
  }
  const actual=maximumDisjointPhysicalAssignments(roster,edges,roster);
  const [si,sm,raw]=lines[3*i+mode].split(',');assert.equal(Number(si),i);assert.equal(Number(sm),mode);
  const ref=raw.split(';').sort(), masks=actual.assignments.map(a=>String(a.reduce((n,k)=>n+(1n<<BigInt(k)),0n))).sort();
  assert.deepEqual(masks,ref);allocations+=masks.length;counts.push(actual.size);
 }
 assert.ok(counts[2]>=Math.max(counts[0],counts[1])&&counts[2]<=counts[0]+counts[1]);
 if(counts[2]<counts[0]+counts[1])scopeCompetitions++;
}
assert.ok(scopeCompetitions>0);
console.log(JSON.stringify({graphs:72,scopeComparisons:216,allocations,scopeCompetitions}));
