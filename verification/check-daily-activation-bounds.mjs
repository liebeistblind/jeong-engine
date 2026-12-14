import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {summarizeDailyChecks} from '../packages/pillars-core/daily-signal.mjs';

const cwd=fileURLToPath(new URL('.',import.meta.url));
const proof=spawnSync('lean',['--run','DailyActivationBounds.lean'],{cwd,encoding:'utf8',timeout:60000});
if(proof.error)throw proof.error;
assert.equal(proof.status,0,proof.stderr||proof.stdout);
const rows=proof.stdout.trim().split(/\r?\n/);
assert.equal(rows.length,3**8);
const tags=['withheld','no-supported-match','active'];
for(const [i,line] of rows.entries()){
 const [encoded,hits,unknown]=line.split(',').map(Number);
 assert.equal(encoded,i);
 const checks=Array.from({length:8},(_,index)=>({status:tags[Math.floor(i/3**index)%3]}));
 const r=summarizeDailyChecks(checks);
 assert.deepEqual(r,{
  status:unknown===0?'complete':unknown===8?'withheld':'partial',
  score:unknown===0?hits:null,confirmed:8-unknown,activated:hits,possible:8,
  possibleScoreRange:unknown>0&&unknown<8?{min:hits,max:hits+unknown}:null,
 },String(i));
}
console.log('Lean and the daily summary agree for all 6,561 abstract eight-check states.');
console.log('The proof bounds every Boolean completion; it does not assign birth signs or predict a daily outcome.');
