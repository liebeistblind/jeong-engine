import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
import {namePhaseEvidence} from '../packages/pillars-core/naming-structural-paths.mjs';
const phases=['Wood','Fire','Earth','Metal','Water'];
const file=fileURLToPath(new URL('./JointNamePhasePresence.lean',import.meta.url));
const r=spawnSync(process.env.LEAN??'lean',['--run',file],{encoding:'utf8'});assert.equal(r.status,0,r.stderr+r.stdout);
let count=0;for(const line of r.stdout.trim().split('\n')){const [previous,a,b,x,y]=line.split(' ').map(Number);const entries=phases.filter((_,i)=>previous&(1<<i)).map(phase=>({phase,status:'classified'}));const index=entries.length;entries.push({phase:null,status:'outside-profile'});
 const ev=namePhaseEvidence({sounds:{entries,conditional:{onsets:[{index,phases:[...new Set([a,b])].map(i=>phases[i])}] }}},'sound');assert.equal(ev.declared,previous);assert.deepEqual(ev.masks,[...new Set([x,y])].sort((a,b)=>a-b));count++;}
assert.equal(count,800);console.log('Existing Lean phase-presence proof matches all 800 Naming structural-path phase transitions.');
