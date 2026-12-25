import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {namePhaseMasks} from '../packages/pillars-core/naming-joint-group.mjs';
const phases=['Wood','Fire','Earth','Metal','Water'];
const file=fileURLToPath(new URL('./JointNamePhasePresence.lean', import.meta.url));
const r=spawnSync(process.env.LEAN??'lean',['--run',file],{encoding:'utf8'});
assert.equal(r.status,0,r.stderr+r.stdout);
const lines=r.stdout.trim().split('\n');assert.equal(lines.length,800);
const rows=new Set();
for(const line of lines){
 const [previous,a,b,x,y]=line.split(' ').map(Number);
 assert.ok(previous>=0&&previous<32&&a>=0&&a<5&&b>=0&&b<5);
 const fixed=phases.filter((_,i)=>previous&(1<<i)).map(primaryPhase=>({primaryPhase,options:[{phase:primaryPhase}]}));
 const actual=namePhaseMasks([...fixed,{primaryPhase:null,options:[...new Set([a,b])].map(i=>({phase:phases[i]}))}]);
 assert.equal(actual.fixedMask,previous);
 assert.deepEqual(actual.masks,[...new Set([x,y])].sort((a,b)=>a-b));
 rows.add([previous,a,b].join('/'));
}
assert.equal(rows.size,800);
console.log('Five Lean theorems; all 800 symbolic phase-presence transitions match namePhaseMasks.');
