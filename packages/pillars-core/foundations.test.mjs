import test from 'node:test';
import assert from 'node:assert/strict';
import { chart } from './index.mjs';
test('published Gap study keeps the visible counts equal across two different seasons', () => {
  const read = birthDate => chart({ birthDate, birthTime: '10:10', zone: 'Asia/Seoul', dayRule: 'midnight' });
  const autumn = read('1994-09-25'), spring = read('1995-02-22');
  const labels = result => Object.values(result.pillars).map(p => p.pillar);
  assert.deepEqual(labels(autumn), ['Gap Sul', 'Gye Yu', 'Gap In', 'Gi Sa']);
  assert.deepEqual(labels(spring), ['Eul Hae', 'Mu In', 'Gap Sin', 'Gi Sa']);
  assert.deepEqual(autumn.summary.phases, {Wood:3, Fire:1, Earth:2, Metal:1, Water:1});
  assert.deepEqual(spring.summary.phases, autumn.summary.phases);
});
