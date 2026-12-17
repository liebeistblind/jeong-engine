import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { glossary, languages } from '../docs/timing-locale-catalog.mjs';

assert.deepEqual(languages, ['en', 'ko', 'ja']);
const html = await readFile(new URL('../docs/timing.html', import.meta.url), 'utf8');
const choices = html.match(/<select id="timing-locale">([\s\S]*?)<\/select>/u)?.[1] ?? '';
assert.deepEqual([...choices.matchAll(/<option value="([^"]+)"/gu)].map(match => match[1]), languages);
const required = ['Timing interpretation.', 'Birth chart for timing', 'Calculate timing chart', 'Compare four timing layers', 'Compare timing layers', 'The four pillars', 'Ten Gods', 'Daeun decade sequence', 'Seun annual overlay', 'Wolun solar-month overlay', 'Ilun daily overlay'];
for (const key of required) assert.ok(Object.hasOwn(glossary, key), 'Missing core text: ' + key);
const params = text => [...text.matchAll(/\{\w+\}/gu)].map(match => match[0]).sort();
for (const [english, entry] of Object.entries(glossary)) {
  assert.deepEqual(Object.keys(entry).sort(), ['ja', 'ko'], english);
  for (const [locale, value] of Object.entries(entry)) {
    assert.ok(typeof value === 'string' && value.trim(), english + ': ' + locale);
    assert.deepEqual(params(english), params(value), english + ': ' + locale);
  }
}
console.log('Timing locale check passed for ' + Object.keys(glossary).length + ' phrases.');
const guide = await readFile(new URL('../docs/ilun.html', import.meta.url), 'utf8');
for (const id of ['conditional-ilun-agreement', 'overlap-with-role-factors', 'four-periods-together']) {
  const marker = '<section class="split" id="' + id + '">';
  assert.ok(guide.includes(marker), 'Missing worked example: ' + id);
  const block = guide.split(marker)[1].split('</section>')[0];
  assert.deepEqual([...block.matchAll(/<template data-guide-copy="([^"]+)"/gu)].map(match => match[1]), ['ko', 'ja'], id);
}
