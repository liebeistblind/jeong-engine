import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
import {summarizeRecordedMinuteProfiles} from '../packages/pillars-core/recorded-minute-profile-coverage.mjs';
const run=spawnSync('lean',['--run',fileURLToPath(new URL('./RecordedMinuteProfileCoverage.lean',import.meta.url))],{encoding:'utf8',timeout:90000,maxBuffer:1e6});assert.equal(run.status,0,run.stderr+'\n'+run.stdout);
const rows=run.stdout.trim().split('\n');assert.equal(rows.length,3**4);
const names=['Gap Ja|Byeong In|Mu Jin|Gyeong O','Eul Chuk|Jeong Myo|Gi Sa|Sin Mi','Im Sin|Gye Yu|Gap Sul|Byeong Ja','Gi Hae|Gye Sa|Im In|Mu Sul'],states=['supported','excluded','unresolved'],start=1700000000000,unit=7500,iso=t=>new Date(start+t*unit).toISOString();
const d={status:'checked-recorded-minute-domain',elapsedMs:60000,startUtc:iso(0),endExclusiveUtc:iso(8),selectedBirthSecond:null,countsAreProbabilities:false,rows:[0,1,3,6].map((lo,i)=>({signature:names[i],startUtc:iso(lo),endExclusiveUtc:iso([1,3,6,8][i]),elapsedMs:([1,3,6,8][i]-lo)*unit}))},seen=new Set();
for(const line of rows){const x=line.split(' ').map(Number),condition=x.slice(0,4);assert.ok(!seen.has(condition.join('/')));seen.add(condition.join('/'));const cells=condition.map((v,i)=>({signature:names[i],stageProfile:'model-a',strengthProfile:'model-b',state:states[v]}));
 const r=summarizeRecordedMinuteProfiles(d,cells,['model-a'],['model-b']);assert.equal(r.status,'checked-fixed-profile-minute-coverage');const p=r.profiles[0];
 assert.deepEqual([...states.map(s=>p.totals[s]),...states.map(s=>p.longest[s])],x.slice(4).map(n=>n*unit));}
console.log({finite:rows.length,independentProfileDuration:true});
