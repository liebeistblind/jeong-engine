import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {chart, natalInteractionRulesFor, NATAL_INTERACTION_PROFILE} from '../packages/pillars-core/index.mjs';

assert.equal(NATAL_INTERACTION_PROFILE, 'kr-natal-interactions@3');
const cwd = fileURLToPath(new URL('.', import.meta.url));
const result = spawnSync('lean', ['--run', 'BranchRelations.lean'], {cwd, encoding: 'utf8', timeout: 60000});
if (result.error) throw result.error;
assert.equal(result.status, 0, result.stderr || result.stdout);

const branches = 'Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const ids = ['six-harmony', 'six-clash', 'six-harm', 'six-break'];
const rows = result.stdout.trim().split(/\r?\n/).map(row => row.split(','));
assert.equal(rows.length, 144);
for (const [i, a] of branches.entries()) {
  for (const [j, b] of branches.entries()) {
    const hits = natalInteractionRulesFor('branch', a, b).map(rule => rule.id);
    for (const id of ids) {
      assert.ok(hits.filter(hit => hit === id).length <= 1, 'Duplicate ' + id + ' at ' + a + '/' + b);
    }
    assert.deepEqual(rows[i * 12 + j], [String(i), String(j), ...ids.map(id => String(hits.includes(id)))], a + '/' + b);
  }
}

const input = {birthDate: '1994-03-08', birthTime: '16:10', zone: 'Asia/Seoul'};
const dayHour = event => event.kind === 'branch' &&
  event.participants.map(p => p.position).join(' ') === 'day hour';
const events = chart(input).natalInteractions.events.filter(dayHour);
const pair = events.filter(event => ids.includes(event.id));
assert.deepEqual(pair.map(event => event.id).sort(), ['six-break', 'six-harmony']);
assert.ok(pair.every(event => event.participants.map(p => p.sign).join(' ') === 'Sa Sin'));
assert.ok(pair.every(event => event.status === 'detected-only'));
const unknown = chart({...input, birthTime: ''}).natalInteractions;
assert.deepEqual(unknown.unknownPositions, ['hour']);
assert.ok(unknown.events.every(event => event.participants.every(p => p.position !== 'hour')));
console.log('Lean and Pillars Core agree on four relations for all 144 ordered branch pairs.');
console.log('The chart retains both Sa-Sin detections, and makes no hour claims if the hour is unknown.');
