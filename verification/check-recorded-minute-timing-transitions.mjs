import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
import {intersectRecordedMinuteDirectedSlices as intersect} from '../packages/pillars-core/recorded-minute-directed-slice-coverage.mjs';
const r=spawnSync('lean',['--run',fileURLToPath(new URL('./RecordedMinuteTimingTransitions.lean',import.meta.url))],{encoding:'utf8',timeout:90000,maxBuffer:1e6});assert.equal(r.status,0,r.stderr+'\n'+r.stdout);
const states=['supported','excluded','unresolved'],start=Date.parse('1994-03-18T00:00:00.000Z'),stamp=n=>new Date(start+n).toISOString(),sig='Gap Ja|Eul Chuk|Byeong In|Jeong Myo';
function slices(ids,edges,side){return ids.map((n,i)=>({sliceId:side+i,signature:sig,state:states[n],startUtc:stamp(edges[i]),endExclusiveUtc:stamp(edges[i+1]),elapsedMs:edges[i+1]-edges[i]}));}
const lines=r.stdout.trim().split('\n');assert.equal(lines.length,729);const seen=new Set();let transitions=0;
for(const x of lines){const v=x.split(' ').map(Number),key=v.slice(0,6).join('/');assert.ok(!seen.has(key));seen.add(key);
 const a=slices(v.slice(0,3),[0,10000,30000,60000],'a'),b=slices(v.slice(3,6),[0,20000,30000,60000],'b'),p=intersect(a,b,stamp(0),stamp(60000));assert.equal(p.status,'checked-directed-slice-minute-intersection');
 const actual=states.flatMap(x=>states.map(y=>p.byTransition[x+'→'+y]??0)),expected=v.slice(6).map(n=>n*10000);assert.deepEqual(actual,expected);assert.equal(actual.reduce((t,n)=>t+n,0),60000);transitions+=actual.length;
 if(actual[0]===0&&actual.slice(0,3).reduce((a,b)=>a+b,0)>0&&[actual[0],actual[3],actual[6]].reduce((a,b)=>a+b,0)>0){assert.equal(p.rows.filter(r=>r.before==='supported'&&r.after==='supported').length,0);}
}
const a=slices([0,1,2],[0,10000,30000,60000],'a'),b=slices([1,0,2],[0,20000,30000,60000],'b');
for(const bad of [[...b.slice(1)],[{...b[0],signature:'Gap Ja|Eul Chuk|Byeong In|Jeong Sa'},...b.slice(1)],[b[0],{...b[1],sliceId:b[0].sliceId},b[2]]])assert.equal(intersect(a,bad,stamp(0),stamp(60000)).status,'withheld');
console.log({finiteEndpointPartitions:lines.length,transitionComparisons:transitions,independentLean:true});
