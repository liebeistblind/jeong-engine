import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
import {preparePatternContactReserve as prepare} from '../packages/pillars-core/pattern-contact-reserve.mjs';
const files=['PatternCoexistence.lean','PatternContactReserve.lean','PatternSharedAllocation.lean'];
for(const f of files){const x=spawnSync('lean',[fileURLToPath(new URL('./'+f,import.meta.url))],{encoding:'utf8',timeout:90000,maxBuffer:1e6});assert.equal(x.status,0,x.stderr+'\n'+x.stdout);}
const birth=(birthDate,birthTime)=>({birthDate,birthTime,zone:'Asia/Seoul',dayRule:'midnight'});
const a=prepare(birth('1991-10-13','00:10')),q={from:'eating-god',to:'direct-wealth'};
const totals=['all','direct'].map(mode=>a.query({mode,...q}).rows[0].joint);assert.deepEqual(totals,[0,1]);
const m=prepare(birth('1977-06-13','01:10')),raw=m.overview().rows[0];assert.equal(raw.proposal.primary,null);assert.equal(raw.proposal.retained.length,3);
const pair=['direct-officer','seven-killings'].map(from=>m.query({mode:'all',from,to:'indirect-resource'}).rows[0].joint);assert.deepEqual(pair,[0,1]);
const a2=prepare(birth('1971-10-18','05:10')).overview().rows[0].models.all;assert.equal(a2.allocationCount,2);
assert.notDeepEqual(a2.assignments[0].occupied,a2.assignments[1].occupied);
console.log(JSON.stringify({theorems:14,allAdjacent:totals,multiplePair:pair,allocations:2}));
