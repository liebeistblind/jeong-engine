import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
import {classifyRecordedMinuteDirectionStates as classify} from '../packages/pillars-core/recorded-minute-relationship-direction.mjs';
const r=spawnSync('lean',['--run',fileURLToPath(new URL('./RecordedMinuteDirectionState.lean',import.meta.url))],{encoding:'utf8',timeout:90000,maxBuffer:1e6});assert.equal(r.status,0,r.stderr+'\n'+r.stdout);
const axes=['supports','opposes','neutral','checked-absent','not-directional','withheld'],states=['supported','excluded','unresolved'],lines=r.stdout.trim().split('\n');assert.equal(lines.length,216);const seen=new Set();
for(const x of lines){const v=x.split(' ').map(Number),key=v.slice(0,3).join('/');assert.ok(!seen.has(key));seen.add(key);assert.equal(classify(v.slice(0,3).map(i=>axes[i])),states[v[3]]);}
assert.equal(classify([]),null);assert.equal(classify(['made-up']),null);console.log({finiteTriples:lines.length,independentLean:true});
