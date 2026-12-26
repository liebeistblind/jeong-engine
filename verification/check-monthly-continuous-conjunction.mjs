import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import {queryConditionalDurationConjunction} from '../packages/pillars-core/timing-conditional-duration-conjunction.mjs';
const run=spawnSync(process.env.LEAN??'lean',['--run',fileURLToPath(new URL('./MonthlyContinuousConjunction.lean',import.meta.url))],{encoding:'utf8',maxBuffer:1024*1024});
assert.equal(run.status,0,String(run.error??run.stderr??'')+String(run.stdout??'').slice(0,1000));let n=0,checks=0;
for(const line of run.stdout.trim().split('\n')){
 const [a,b,c,total,longest,la,lb,lc]=line.split(' ').map(Number);
 const idx={status:'prepared-conditional-role-duration-index',elapsedMs:25,cases:[{basis:'abstract',dayStem:'Gap',durations:[2,5,7,11],masks:{a:a.toString(16),b:b.toString(16),c:c.toString(16)}}]},req=['a','b','c'].map(path=>({path,minimumMs:1}));
 for(const threshold of new Set([0,longest,Math.min(25,longest+1)])){
  const q=queryConditionalDurationConjunction(idx,req,1,threshold);
  assert.equal(q.rows[0].overlapMs,total,line);assert.equal(q.rows[0].overlapContinuousMs,longest,line);assert.deepEqual(q.rows[0].individualContinuousMs,[la,lb,lc],line);assert.equal(q.jointPossible,total>=1&&longest>=threshold,line);checks++;
 }
 const legacy=queryConditionalDurationConjunction(idx,req,1);assert.equal(legacy.rows[0].overlapMs,total);assert.equal(Object.hasOwn(legacy.rows[0],'overlapContinuousMs'),false);n++;
}
assert.equal(n,4096);console.log('Independent Lean interval enumeration: '+n+' weighted three-path cases; '+checks+' continuous threshold checks and legacy output parity.');
