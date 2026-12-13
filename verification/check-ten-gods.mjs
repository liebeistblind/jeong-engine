import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { tenGodFor, TEN_GODS_PROFILE } from '../packages/pillars-core/index.mjs';

const cwd = fileURLToPath(new URL('.', import.meta.url));
const result = spawnSync('lean', ['--run', 'TenGods.lean'], { cwd, encoding: 'utf8' });
if (result.error) throw result.error;
assert.equal(result.status, 0, result.stderr || result.stdout);
assert.equal(TEN_GODS_PROFILE, 'ziping-phase-polarity@1');

const stems = ['Gap', 'Eul', 'Byeong', 'Jeong', 'Mu', 'Gi', 'Gyeong', 'Sin', 'Im', 'Gye'];
const expected = stems.flatMap((a, i) => stems.map((b, j) => {
  const { id, relation, samePolarity } = tenGodFor(a, b);
  return [i, j, id, relation, samePolarity].join(',');
}));
assert.deepEqual(result.stdout.trim().split(/\r?\n/), expected);
console.log('Lean and Pillars Core agree on all 100 ordered Ten Gods pairs.');
