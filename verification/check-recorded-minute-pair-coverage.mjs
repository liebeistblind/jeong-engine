import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import {summarizeRecordedMinutePairCoverage as sum} from '../packages/pillars-core/recorded-minute-pair-coverage.mjs';
const r=spawnSync('lean',['--run',fileURLToPath(new URL('./RecordedMinutePairCoverage.lean',import.meta.url))],{encoding:'utf8',timeout:90000,maxBuffer:1e6});assert.equal(r.status,0,r.stderr+'\n'+r.stdout);
const lines=r.stdout.trim().split('\n');assert.equal(lines.length,81);
const names=['Gap Ja|Eul Chuk|Byeong In|Jeong Myo','Mu Jin|Gi Sa|Gyeong O|Sin Mi'],states=['supported','excluded','unresolved'],start=1700000000000,unit=10000,iso=t=>new Date(t).toISOString();
function domain(base,parts){let p=0;return {status:'checked-recorded-minute-domain',elapsedMs:60000,startUtc:iso(base),endExclusiveUtc:iso(base+60000),selectedBirthSecond:null,countsAreProbabilities:false,rows:parts.map(([s,n])=>{const lo=p;p+=n;return {signature:names[s],startUtc:iso(base+lo*unit),endExclusiveUtc:iso(base+p*unit),elapsedMs:(p-lo)*unit};})};}
const a=domain(start,[[0,1],[1,2],[0,3]]),b=domain(start+86400000,[[1,4],[0,2]]),seen=new Set();
for(const line of lines){const values=line.split(' ').map(Number),m=values.slice(0,4);assert.equal(values.length,28);assert.ok(!seen.has(m.join('/')));seen.add(m.join('/'));const cells=m.map((v,i)=>({a:names[Math.floor(i/2)],b:names[i%2],state:states[v]}));const x=sum(a,b,cells);assert.equal(x.status,'checked-recorded-minute-pair-coverage');
 const rows=[...names.map(n=>x.conditionedA.find(z=>z.fixedCounterpartSignature===n)),...names.map(n=>x.conditionedB.find(z=>z.fixedCounterpartSignature===n))];const actual=rows.flatMap(p=>[...states.map(s=>p.totals[s]),...states.map(s=>p.longest[s])]);assert.deepEqual(actual,values.slice(4).map(v=>v*unit));
}
console.log({finitePairMatrices:81,conditionedProjectionChecks:324,independentLean:true});
