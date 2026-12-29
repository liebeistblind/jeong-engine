import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
import {partitionRecordedMinute} from '../packages/pillars-core/recorded-minute-boundaries.mjs';
const run=spawnSync('lean',['--run',fileURLToPath(new URL('./RecordedMinutePartition.lean',import.meta.url))],{encoding:'utf8',timeout:90000,maxBuffer:1e6});
assert.equal(run.status,0,run.stderr+'\n'+run.stdout);
const rows=run.stdout.trim().split('\n');assert.equal(rows.length,9**3*8);
const start=1700000000000,unit=7500,wall=Date.UTC(2024,0,1,12),seen=new Set();
for(const line of rows){const [a,b,c,t,i]=line.split(' ').map(Number);assert.ok(!seen.has([a,b,c,t].join('/')));seen.add([a,b,c,t].join('/'));
 const r=partitionRecordedMinute({start,pillarWall:wall,dayRule:'midnight',solarEdges:[a,b,c].map(s=>start+s*unit)});assert.equal(r.status,'checked-recorded-minute-partition');assert.equal(r.rows.findIndex(s=>s.start<=start+t*unit&&start+t*unit<s.endExclusive),i);}
console.log({finite:rows.length,endpointRule:'half-open',independentProof:true});
