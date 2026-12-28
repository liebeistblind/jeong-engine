import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
const r=spawnSync('lean',[fileURLToPath(new URL('./TimingDirectionProfile.lean',import.meta.url))],{encoding:'utf8',timeout:90000});assert.equal(r.status,0,r.stderr+'\n'+r.stdout);console.log('6 Lean statements on exact directional support and profile-specific duration.');
