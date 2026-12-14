import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {twelveStageFor,TWELVE_STAGES_PROFILES} from '../packages/pillars-core/index.mjs';

const cwd=fileURLToPath(new URL('.',import.meta.url));
const replay=spawnSync('lean',['--run','TwelveStages.lean'],{cwd,encoding:'utf8',timeout:60000});
if(replay.error)throw replay.error;
assert.equal(replay.status,0,replay.stderr||replay.stdout);
const rows=replay.stdout.trim().split(/\r?\n/);
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const profiles=['kr-stage-fire-earth@1','kr-stage-water-earth@1'];
assert.deepEqual(Object.values(TWELVE_STAGES_PROFILES),profiles);
assert.equal(rows.length,240);
for(const [p,profile] of profiles.entries()){
 for(const [i,s] of stems.entries())for(const [j,b] of branches.entries()){
  const result=twelveStageFor(s,b,profile);
  const actual=[p===1,i,j,branches.indexOf(result.start),result.direction==='forward',result.step].join(',');
  assert.equal(rows[p*120+i*12+j],actual,profile+' '+s+'/'+b);
 }
}
console.log('Twelve Stages: Lean and the engine agree on anchor, direction and stage index for all 240 cases.');
console.log('The Earth convention shifts Mu and Gi six positions only. No stage predicts an event.');
