import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {prepareTimingStemAllocation} from '../packages/pillars-core/timing-stem-allocation.mjs';
import {dayPillarReferenceFor} from '../packages/pillars-core/index.mjs';
const out=spawnSync('lean',['--run',fileURLToPath(new URL('./TimedStemMatching.lean',import.meta.url))],{encoding:'utf8',timeout:90000});assert.equal(out.status,0,out.stderr);
const lines=out.stdout.trim().split('\n');assert.equal(lines.shift(),'all_matchings,764');assert.equal(lines.length,192);
const stems=['Gap','Eul','Byeong','Jeong','Mu','Gi','Gyeong','Sin','Im','Gye'],models=['natal','cross','all'],n=['year','month','day','hour'],p=['daeun','seun','wolun','ilun'];let assignments=0;
for(const [i,line] of lines.entries()){
 const [sample,m,size,count]=line.split(',').map(Number);assert.equal(sample,Math.floor(i/3));assert.equal(m,i%3);
 const labels=Array.from({length:8},(_,j)=>stems[(sample*7+j*3+Math.floor(sample/(j+1))*5+j*j)%10]);
 const natal=Object.fromEntries(n.map((key,j)=>[key,dayPillarReferenceFor(labels[j],stems.indexOf(labels[j])%2?'Chuk':'Ja')]));
 const observed=Object.fromEntries(p.map((key,j)=>[key,labels[j+4]]));
 const view=prepareTimingStemAllocation({charts:[natal],observed,unavailable:[],observationUtc:'2024-02-02T03:00:00.000Z',timeMode:'entered'});
 const actual=view.candidates[0][models[m]].maximum;assert.equal(actual.size,size);assert.equal(actual.assignments.length,count);assignments+=count;
}
console.log(`764 finite physical matchings, 192 model comparisons and ${assignments} maximal allocations agree with the independent Lean oracle.`);
