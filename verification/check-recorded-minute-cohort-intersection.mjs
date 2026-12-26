import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {intersectRecordedMinuteCohorts as intersect} from '../packages/pillars-core/date-cohort-intervals.mjs';
const p=spawnSync(process.env.LEAN??'lean',['--run',fileURLToPath(new URL('./RecordedMinuteCohortIntersection.lean',import.meta.url))],{encoding:'utf8'});assert.equal(p.status,0,p.stderr+p.stdout);
let parity=0;for(const line of p.stdout.trim().split('\n')){const [a,b,c,d,lo,hi]=line.split(' ').map(Number);assert.deepEqual(intersect([{lo:a,hi:b}],[{lo:c,hi:d}]),lo<0?[]:[{lo,hi}]);parity++;}assert.equal(parity,1296);
function intervals(mask){const a=[];for(let i=0;i<8;i++)if(mask&(1<<i)){const r=a.at(-1);if(r?.hi===i)r.hi++;else a.push({lo:i,hi:i+1});}return a;}
function bits(rows){let m=0;for(const r of rows)for(let i=r.lo;i<r.hi;i++)m|=1<<i;return m;}
let pairs=0;for(let a=0;a<256;a++)for(let b=0;b<256;b++){assert.equal(bits(intersect(intervals(a),intervals(b))),a&b);pairs++;}
let triple=0;for(let a=0;a<32;a++)for(let b=0;b<32;b++)for(let c=0;c<32;c++){assert.equal(bits(intersect(intersect(intervals(a),intervals(b)),intervals(c))),a&b&c);triple++;}
console.log('Recorded-minute cohort intersection: '+parity+' Lean parity, '+pairs+' exhaustive pair masks, '+triple+' exhaustive three-window masks.');
