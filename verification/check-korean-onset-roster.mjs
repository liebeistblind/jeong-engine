import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const run=spawnSync('lean',[fileURLToPath(new URL('./KoreanOnsetRoster.lean',import.meta.url))],{encoding:'utf8',timeout:90000});
assert.equal(run.status,0,run.stderr+'\n'+run.stdout);
console.log('Five Lean theorems: Hangul syllable count, onset bounds, phase roster, phase reachability and medial/final invariance.');
