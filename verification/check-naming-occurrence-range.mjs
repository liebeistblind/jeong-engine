import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {namingOccurrenceRange} from '../packages/pillars-core/naming-distinct-occurrences.mjs';
const run=spawnSync(process.env.LEAN??'lean',['--run',fileURLToPath(new URL('./NamingOccurrenceRange.lean',import.meta.url))],{encoding:'utf8',maxBuffer:2*1024*1024});
assert.equal(run.status,0,String(run.error??run.stderr??'')+String(run.stdout??'').slice(0,2000));
const phases=[1,2,4,8,16];let n=0;
for(const line of run.stdout.trim().split('\n')){
 const [a,b,c,x,y,z,min,max]=line.split(' ').map(Number),needs=[a,b,c],options=[x,y,z],range=namingOccurrenceRange(needs,options);
 assert.deepEqual([range.minimum,range.maximum],[min,max],line);
 for(const [assignment,count] of [[range.minimumAssignment,min],[range.maximumAssignment,max]]){
  assert.equal(assignment.length,options.length);
  assignment.forEach((v,i)=>assert.ok(options[i]===0?v===0:phases.includes(v)&&(options[i]&v)!==0,line));
  assert.equal(phases.reduce((s,p)=>s+Math.min(needs.filter(x=>x===p).length,assignment.filter(x=>x===p).length),0),count,line);
 }
 n++;
}
assert.equal(n,13824);console.log('Independent Lean enumerated explicit name-phase assignments: '+n+' range comparisons and '+(n*2)+' concrete extremum witnesses.');
