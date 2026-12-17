import { readdir, readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import test from 'node:test';
import { glossary } from '../../docs/timing-locale-catalog.mjs';

const docs = new URL('../../docs/', import.meta.url);
const expected = ['calculator', 'timing', 'relationship', 'date-selection', 'naming', 'theory', 'library'];
const english = ['Calculator', 'Timing', 'Relationship', 'Date selection', 'Naming', 'Theory', 'Library'];

test('main menu exposes Timing consistently with at most one current page', async () => {
  let count = 0;
  for (const file of await readdir(docs)) {
    if (!file.endsWith('.html')) continue;
    const html = await readFile(new URL(file, docs), 'utf8');
    const main = [...html.matchAll(/<nav aria-label="Main">([\s\S]*?)<\/nav>/gu)];
    if (!main.length) continue;
    count++;
    assert.equal(main.length, 1, file);
    const anchors = [...main[0][1].matchAll(/<a href="([^"]+)"([^>]*)>([^<]+)<\/a>/gu)];
    assert.deepEqual(anchors.map((a) => a[1]), expected.map((page) => page + '.html'), file);
    assert.deepEqual(anchors.map((a) => a[3]), english, file);
    const active = anchors.filter((a) => /aria-current="page"/u.test(a[2])).map((a) => a[1]);
    assert.ok(active.length <= 1, file);
    if (expected.includes(file.replace(/\.html$/u, ''))) assert.deepEqual(active, [file], file);
  }
  assert.ok(count >= 69, 'all public sections must be checked');
});

test('localized Timing menus have the same accessible labels in both translated languages', () => {
  for (const label of ['Main', ...english]) {
    for (const lang of ['ko', 'ja']) assert.ok(glossary[label]?.[lang]?.trim(), label + ': ' + lang);
  }
});
