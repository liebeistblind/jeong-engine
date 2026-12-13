import test from 'node:test';
import assert from 'node:assert/strict';
import { chart } from './index.mjs';
import { normalizeBirthFields } from './birth-fields.mjs';

test('compact and separated birth fields produce the same chart', () => {
  const compact = normalizeBirthFields(' 19860423 ', '0040');
  const separated = normalizeBirthFields('1986-04-23', '00:40');
  assert.deepEqual(compact, separated);
  assert.deepEqual(chart(compact), chart(separated));
});

test('unknown and invalid inputs do not become guessed dates or times', () => {
  assert.equal(chart(normalizeBirthFields('19940318', '')).pillars.hour, null);
  assert.throws(() => normalizeBirthFields('19943', '0040'), /YYYYMMDD/);
  assert.throws(() => normalizeBirthFields('19940318', '040'), /HHMM/);
  assert.throws(() => chart(normalizeBirthFields('19860230', '0040')), /does not exist/);
  assert.throws(() => chart(normalizeBirthFields('19940318', '2400')), /24-hour/);
});
